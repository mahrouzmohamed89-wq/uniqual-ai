/* ==========================================================================
   UniQual AI — Account store
   The server tells the browser whether MongoDB is the only store. When it
   is, accounts and user data are not read from or written to localStorage.
   ========================================================================== */
window.UQAuth = (function () {
  const USERS_KEY = 'uq-users';
  const SESSION_KEY = 'uq-session';
  let dbOnly = false;
  let dbOnlyPromise = null;
  /* The server is the source of truth. A network error must never make a
     deployed site fall back to localStorage, so the check retries and then
     treats "no answer" as "database only" on any non-local host. */
  const isLocalHost = () => /^(localhost|127\.0\.0\.1|\[::1\])$/.test(String(location.hostname || ''));
  /* A sleeping free server needs up to a minute to start. Tell the user
     instead of showing a page that looks broken. */
  const showWaking = () => {
    if (typeof document === 'undefined' || !document.body) return;
    if (document.getElementById('uq-waking')) return;
    const d = document.createElement('div');
    d.id = 'uq-waking';
    const lang = (() => { try { const v = localStorage.getItem('uq-lang'); return ['ar', 'en', 'fr'].includes(v) ? v : 'ar'; } catch (e) { return 'ar'; } })();
    d.dir = lang === 'ar' ? 'rtl' : 'ltr';
    d.textContent = lang === 'ar' ? 'جارٍ تشغيل الخادم… دقيقة واحدة كحد أقصى.'
      : lang === 'fr' ? 'Démarrage du serveur… une minute au maximum.' : 'Starting the server… up to one minute.';
    d.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;' +
      'background:#0f172a;color:#fff;font:600 14px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;' +
      'padding:10px 18px;border-radius:999px;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:90vw;text-align:center';
    document.body.appendChild(d);
  };
  const hideWaking = () => {
    if (typeof document === 'undefined') return;
    const el = document.getElementById('uq-waking');
    if (el) el.remove();
  };
  const readConfig = (attempt) => {
    let wakeTimer = null;
    if (attempt === 0 && typeof setTimeout === 'function') wakeTimer = setTimeout(showWaking, 4000);
    return fetch('/api/config', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (wakeTimer) clearTimeout(wakeTimer);
        hideWaking();
        if (!d || typeof d.dbOnly !== 'boolean') throw new Error('bad_config');
        dbOnly = !!d.dbOnly;
        if (dbOnly) clearDbData();
        return dbOnly;
      })
      .catch(() => {
        if (wakeTimer) clearTimeout(wakeTimer);
        if (attempt < 4) {
          return new Promise((ok) => setTimeout(ok, 1500 * (attempt + 1))).then(() => readConfig(attempt + 1));
        }
        hideWaking();
        dbOnly = !isLocalHost();
        if (dbOnly) clearDbData();
        return dbOnly;
      });
  };
  const loadDbOnly = (refresh) => {
    if (!dbOnlyPromise || refresh) dbOnlyPromise = readConfig(0);
    return dbOnlyPromise;
  };
  const isDbOnly = () => dbOnly;
  const usageCache = {};
  const qualityCache = {};
  const clearDbData = () => {
    try { localStorage.removeItem('uq-users'); } catch (e) {}
    try { localStorage.removeItem('uq-quality'); } catch (e) {}
    try { localStorage.removeItem('uq-usage'); } catch (e) {}
    try { localStorage.removeItem('uq-admin-log'); } catch (e) {}
  };
  if (typeof document !== 'undefined') loadDbOnly();

  /* Account types, with the extra profile fields each one needs. */
  const ROLES = [
    {
      key: 'University President',
      ar: 'مدير الجامعة',
      en: 'University President',
      fields: [
        { name: 'university', ar: 'الجامعة', en: 'University', phAr: 'جامعة الجزائر 1', phEn: 'University of Algiers 1', required: true },
        { name: 'adminTitle', ar: 'الصفة الإدارية', en: 'Administrative role', phAr: 'مدير الجامعة', phEn: 'University President' },
      ],
    },
    {
      key: 'Quality Assurance Lead',
      ar: 'مسؤول ضمان الجودة',
      en: 'Quality Assurance Lead',
      fields: [
        { name: 'university', ar: 'الجامعة', en: 'University', phAr: 'جامعة الجزائر 1', phEn: 'University of Algiers 1', required: true },
        { name: 'unit', ar: 'وحدة ضمان الجودة', en: 'Quality unit', phAr: 'مديرية ضمان الجودة', phEn: 'Quality Assurance Directorate', required: true },
      ],
    },
    {
      key: 'Faculty Dean',
      ar: 'عميد الكلية',
      en: 'Faculty Dean',
      fields: [
        { name: 'university', ar: 'الجامعة', en: 'University', phAr: 'جامعة الجزائر 1', phEn: 'University of Algiers 1', required: true },
        { name: 'faculty', ar: 'الكلية', en: 'Faculty', phAr: 'كلية العلوم', phEn: 'Faculty of Sciences', required: true },
      ],
    },
    {
      key: 'Department Head',
      ar: 'رئيس القسم',
      en: 'Department Head',
      fields: [
        { name: 'faculty', ar: 'الكلية', en: 'Faculty', phAr: 'كلية العلوم', phEn: 'Faculty of Sciences', required: true },
        { name: 'department', ar: 'القسم', en: 'Department', phAr: 'قسم الإعلام الآلي', phEn: 'Computer Science Department', required: true },
      ],
    },
    {
      key: 'Faculty Member',
      ar: 'الأستاذ',
      en: 'Faculty Member',
      fields: [
        { name: 'faculty', ar: 'الكلية', en: 'Faculty', phAr: 'كلية العلوم', phEn: 'Faculty of Sciences', required: true },
        { name: 'department', ar: 'القسم', en: 'Department', phAr: 'قسم الإعلام الآلي', phEn: 'Computer Science Department', required: true },
        { name: 'rank', ar: 'الرتبة العلمية', en: 'Academic rank', phAr: 'أستاذ محاضر أ', phEn: 'Senior lecturer (A)', required: true },
      ],
    },
    {
      key: 'Internal Auditor',
      ar: 'المدقق الداخلي',
      en: 'Internal Auditor',
      fields: [
        { name: 'university', ar: 'الجامعة', en: 'University', phAr: 'جامعة الجزائر 1', phEn: 'University of Algiers 1', required: true },
        { name: 'credential', ar: 'رقم/جهة الاعتماد', en: 'Audit credential', phAr: 'ISO 19011 — CERT-2024', phEn: 'ISO 19011 — CERT-2024', required: true },
      ],
    },
    {
      key: 'Student',
      ar: 'الطالب',
      en: 'Student',
      fields: [
        { name: 'faculty', ar: 'الكلية', en: 'Faculty', phAr: 'كلية العلوم', phEn: 'Faculty of Sciences', required: true },
        { name: 'program', ar: 'التخصص', en: 'Programme', phAr: 'ماستر هندسة البرمجيات', phEn: 'MSc Software Engineering', required: true },
        { name: 'studentId', ar: 'رقم التسجيل', en: 'Registration no.', phAr: '202412345', phEn: '202412345', required: true },
      ],
    },
    {
      key: 'IT Administrator',
      ar: 'مدير النظام التقني',
      en: 'IT Administrator',
      fields: [
        { name: 'university', ar: 'الجامعة', en: 'University', phAr: 'جامعة الجزائر 1', phEn: 'University of Algiers 1', required: true },
        { name: 'itUnit', ar: 'الوحدة التقنية', en: 'IT unit', phAr: 'مركز الحساب العلمي', phEn: 'Computing centre', required: true },
      ],
    },
  ];

  const read = (key, fallback) => {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch (e) { return fallback; }
  };
  const write = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  };
  const remove = (key) => { try { localStorage.removeItem(key); } catch (e) {} };

  const toHex = (buf) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');

  const randomSalt = () => {
    if (window.crypto && window.crypto.getRandomValues) {
      const a = new Uint8Array(16);
      window.crypto.getRandomValues(a);
      return toHex(a);
    }
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
  };

  const hashPassword = async (password, salt) => {
    const raw = salt + ':' + password;
    if (window.crypto && window.crypto.subtle) {
      try {
        const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
        return toHex(digest);
      } catch (e) { /* fall through to FNV */ }
    }
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) { h ^= raw.charCodeAt(i); h = Math.imul(h, 16777619); }
    return 'fnv:' + (h >>> 0).toString(16);
  };

  const roleByKey = (key) => ROLES.find((r) => r.key === key) || null;

  const profileSummary = (profile) => {
    if (!profile) return [];
    return ['university', 'faculty', 'department', 'program', 'unit', 'itUnit']
      .map((k) => profile[k])
      .filter((v) => v && String(v).trim());
  };

  /* ---- server sync: accounts and user data live in MongoDB ---- */
  const api = async (pathname, opts) => {
    try {
      const res = await fetch(pathname, Object.assign({
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      }, opts || {}));
      const data = await res.json().catch(() => null);
      if (data && typeof data === 'object') return data;
      return { error: 'bad_response', status: res.status };
    } catch (e) {
      return { error: 'network', status: 0 };
    }
  };
  const dbRegister = (user) => api('/api/auth/register', { method: 'POST', body: JSON.stringify({ user }) });
  const dbLookup = (email) => api('/api/auth/lookup', { method: 'POST', body: JSON.stringify({ email }) });
  const dbLogin = (email, hash) => api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, hash }) });
  const dbUsers = () => api('/api/admin/users');
  /* null = the account has no data yet; undefined = the read failed.
     A failed read must never look like an empty account. */
  const pullData = async (kind, email) => {
    const r = await api(`/api/user-data/${kind}?email=${encodeURIComponent(email)}`);
    if (!r || !r.ok) return undefined;
    return r.value === undefined ? null : r.value;
  };
  const pushData = async (kind, email, value) => {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const r = await api(`/api/user-data/${kind}`, {
        method: 'PUT',
        body: JSON.stringify({ email, value }),
      });
      if (r && r.ok) return true;
      if (r && r.error && r.status && r.status < 500) return false;
      if (attempt === 0) await new Promise((done) => setTimeout(done, 700));
    }
    return false;
  };

  return {
    USERS_KEY,
    SESSION_KEY,
    ROLES,
    dbRegister,
    dbLookup,
    dbLogin,
    dbUsers,
    pullData,
    pushData,
    loadDbOnly,
    refreshDbOnly: () => loadDbOnly(true),
    isDbOnly,
    clearDbData,
    _usageCache: usageCache,
    _qualityCache: qualityCache,
    getUsers: () => (dbOnly ? [] : read(USERS_KEY, [])),
    saveUsers: (users) => (dbOnly ? true : write(USERS_KEY, users)),
    getSession: () => read(SESSION_KEY, null),
    setSession: (session) => write(SESSION_KEY, session),
    clearSession: () => remove(SESSION_KEY),
    randomSalt,
    hashPassword,
    roleByKey,
    profileSummary,
  };
})();
