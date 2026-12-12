/* ==========================================================================
   UniQual AI — ISO 19011 automatic checklist, application score and PDF reader
   Everything here runs in the browser and needs no AI call.
   ========================================================================== */
window.UQISO = (function () {
  'use strict';

  /* ISO 19011 audit requirements that are always present in the checklist. */
  const REQS = [
    { key: 'rqProgramme' },
    { key: 'rqObjectives' },
    { key: 'rqCompetence' },
    { key: 'rqEvidence' },
    { key: 'rqFindings' },
    { key: 'rqReport' },
    { key: 'rqFollowup' },
    { key: 'rqRisk' },
    { key: 'rqSatisfaction' },
    { key: 'rqKpi' },
  ];

  const CRITERIA = ['isoC1', 'isoC2', 'isoC3', 'isoC4', 'isoC5', 'isoC6', 'isoC7'];

  const pct = (n) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
  const avg = (list) => (list.length ? pct(list.reduce((s, n) => s + n, 0) / list.length) : 0);

  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  const arr = (v) => (Array.isArray(v) ? v : []);

  /* Auto evidence for each ISO 19011 requirement, read from the records only. */
  const signals = (Q) => {
    const reqs = arr(Q.reqs).filter((r) => r && !r.key);
    const covered = reqs.filter((r) => r.evidence).length;
    return {
      rqProgramme: arr(Q.kpis).length > 0,
      rqObjectives: reqs.length > 0,
      rqCompetence: covered > 0 || arr(Q.kpis).length > 0,
      rqEvidence: covered > 0,
      rqFindings: arr(Q.actions).length > 0,
      rqReport: !!(Q.advice || Q.compare),
      rqFollowup: arr(Q.actions).some((a) => a && a.status === 'closed'),
      rqRisk: arr(Q.risks).length > 0,
      rqSatisfaction: arr(Q.sat).length > 0,
      rqKpi: arr(Q.kpis).length > 0,
    };
  };

  /* Add the ISO checklist to the account and refresh auto evidence. */
  const sync = (Q) => {
    if (!Q || typeof Q !== 'object') return false;
    if (!Array.isArray(Q.reqs)) Q.reqs = [];
    let changed = false;
    const keys = new Set(Q.reqs.map((r) => r && r.key).filter(Boolean));
    REQS.forEach((r) => {
      if (!keys.has(r.key)) {
        Q.reqs.push({ id: newId(), key: r.key, auto: true, evidence: false });
        changed = true;
      }
    });
    const sig = signals(Q);
    Q.reqs.forEach((r) => {
      if (!r || !r.auto || !r.key || !(r.key in sig)) return;
      const next = !!sig[r.key];
      if (r.evidence !== next) { r.evidence = next; changed = true; }
    });
    return changed;
  };

  /* Indices read from the account records (all 0..100). */
  const indices = (Q) => {
    const kpis = arr(Q.kpis);
    const reqs = arr(Q.reqs);
    const actions = arr(Q.actions);
    const risks = arr(Q.risks);
    const sat = arr(Q.sat);

    const kpiScore = kpis.length
      ? avg(kpis.map((k) => (Number(k.target) > 0 ? Math.min(1, (Number(k.value) || 0) / Number(k.target)) * 100 : 0)))
      : 0;
    const coverage = reqs.length ? pct((reqs.filter((r) => r && r.evidence).length / reqs.length) * 100) : 0;
    const satScore = sat.length ? pct((sat.reduce((n, s) => n + (Number(s.rating) || 0), 0) / sat.length / 5) * 100) : 0;
    const closed = actions.filter((a) => a && a.status === 'closed').length;
    const closure = actions.length ? pct((closed / actions.length) * 100) : 0;
    const topRisk = risks.length ? Math.max(...risks.map((r) => (Number(r.prob) || 1) * (Number(r.impact) || 1))) : 0;
    const riskCtl = risks.length ? pct(100 - Math.min(100, topRisk * 4)) : 0;
    const records = sat.length + kpis.length + actions.length + risks.length + reqs.filter((r) => r && r.evidence).length;
    /* Count every uploaded file, so a new upload always moves the score. */
    const srcs = new Set();
    ['sat', 'kpis', 'actions', 'risks', 'reqs'].forEach((k) => arr(Q[k]).forEach((it) => {
      if (it && it.src) srcs.add(String(it.src));
    }));
    const files = Math.max(srcs.size, arr(Q.files).length);
    const depth = pct(100 * (1 - Math.exp(-(records + files * 5) / 12)));
    const analysis = Q.advice || Q.compare ? 100 : 0;

    return { kpiScore, coverage, satScore, closure, riskCtl, depth, analysis };
  };

  /* The seven ISO 19011 criteria, computed locally from the indices. */
  const evaluate = (Q) => {
    const i = indices(Q || {});
    const scores = [
      avg([i.depth, i.kpiScore]),
      avg([i.depth, i.coverage]),
      avg([i.depth, i.closure]),
      avg([i.coverage, i.satScore]),
      avg([i.kpiScore, i.analysis]),
      avg([i.depth, i.analysis]),
      avg([i.closure, i.riskCtl]),
    ];
    const criteria = CRITERIA.map((key, n) => {
      const score = scores[n];
      return { key, score, level: score >= 80 ? 'strong' : score >= 40 ? 'partial' : 'missing' };
    });
    return { application: avg(scores), criteria, indices: i };
  };

  /* PDF / text reader for the report upload card. */
  const MAX_CHARS = 12000;

  const loadPdfJs = () => new Promise((resolve, reject) => {
    if (window.pdfjsLib) return resolve(window.pdfjsLib);
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    s.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      resolve(window.pdfjsLib);
    };
    s.onerror = () => reject(new Error('pdfjs'));
    document.head.appendChild(s);
  });

  const readPdf = async (file) => {
    const lib = await loadPdfJs();
    const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const pages = Math.min(doc.numPages, 8);
    let out = '';
    for (let i = 1; i <= pages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      out += content.items.map((it) => it.str).join(' ') + '\n';
      if (out.length > MAX_CHARS) break;
    }
    return out;
  };

  /* A .docx is a zip: take word/document.xml and strip the tags. */
  const readDocx = async (file) => {
    const buf = new Uint8Array(await file.arrayBuffer());
    const dv = new DataView(buf.buffer);
    let eocd = -1;
    for (let i = buf.length - 22; i >= Math.max(0, buf.length - 66000); i -= 1) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('docx');
    const count = dv.getUint16(eocd + 10, true);
    let p = dv.getUint32(eocd + 16, true);
    let target = null;
    for (let i = 0; i < count; i += 1) {
      const nameLen = dv.getUint16(p + 28, true);
      const extraLen = dv.getUint16(p + 30, true);
      const cmtLen = dv.getUint16(p + 32, true);
      const lho = dv.getUint32(p + 42, true);
      const name = new TextDecoder().decode(buf.subarray(p + 46, p + 46 + nameLen));
      if (name === 'word/document.xml') target = { lho };
      p += 46 + nameLen + extraLen + cmtLen;
    }
    if (!target) throw new Error('docx');
    const lnameLen = dv.getUint16(target.lho + 26, true);
    const lextra = dv.getUint16(target.lho + 28, true);
    const method = dv.getUint16(target.lho + 8, true);
    const csize = dv.getUint32(target.lho + 18, true);
    const dataOff = target.lho + 30 + lnameLen + lextra;
    const raw = buf.subarray(dataOff, dataOff + csize);
    let xml = '';
    if (method === 0) xml = new TextDecoder().decode(raw);
    else {
      const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      xml = await new Response(stream).text();
    }
    const withBreaks = xml
      .replace(/<w:tab[^>]*\/>/g, '\t')
      .replace(/<w:br[^>]*\/>/g, '\n')
      .replace(/<\/w:p>/g, '\n')
      .replace(/<[^>]+>/g, ' ');
    const ta = document.createElement('textarea');
    ta.innerHTML = withBreaks;
    return ta.value;
  };

  const read = async (file) => {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    let text = '';
    if (['txt', 'md', 'csv', 'json', 'html', 'htm', 'xml', 'log', 'rtf'].includes(ext)) text = await file.text();
    else if (ext === 'docx') text = await readDocx(file);
    else if (ext === 'pdf') text = await readPdf(file);
    else throw new Error('unsupported');
    return String(text || '')
      .replace(/\u0000/g, ' ').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n')
      .trim().slice(0, MAX_CHARS);
  };

  return { REQS, CRITERIA, sync, evaluate, indices, signals, read };
})();
