/* ==========================================================================
   UniQual AI — Account dashboard (real local usage, account, subscription)
   ========================================================================== */
(function () {
  'use strict';

  const UQ = window.UQAuth;
  const session = UQ.getSession();
  if (!session) { location.replace('auth.html?mode=login'); return; }

  const LANG_KEY = 'uq-lang';
  const THEME_KEY = 'uq-theme';
  const USAGE_KEY = 'uq-usage';
  const FREE_LIMIT = 40;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const readLS = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const writeLS = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  let lang = readLS(LANG_KEY) === 'en' ? 'en' : 'ar';
  document.documentElement.dataset.theme = readLS(THEME_KEY) === 'light' ? 'light' : 'dark';

  const L = (ar, en) => ({ ar, en });
  const t = (k) => (CHROME[lang] && CHROME[lang][k]) || k;
  const tr = (o) => (o ? o[lang] || o.ar : '');

  const usageAll = (() => { try { return JSON.parse(readLS(USAGE_KEY) || '{}'); } catch (e) { return {}; } })();
  const u = usageAll[session.email] || { messages: 0, replies: 0, files: 0, chars: 0, days: {}, events: [] };

  const QUALITY_KEY = 'uq-quality';
  const qualityAll = (() => { try { return JSON.parse(readLS(QUALITY_KEY) || '{}'); } catch (e) { return {}; } })();
  const Q = qualityAll[session.email] || { sat: [], kpis: [], actions: [], risks: [], reqs: [], advice: null };
  ['sat', 'kpis', 'actions', 'risks', 'reqs'].forEach((k) => { if (!Array.isArray(Q[k])) Q[k] = []; });
  if (Q.advice && !Array.isArray(Q.advice.recommendations)) Q.advice = null;
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  const saveQuality = () => {
    qualityAll[session.email] = Q;
    try { localStorage.setItem(QUALITY_KEY, JSON.stringify(qualityAll)); } catch (e) {}
    if (UQ && UQ.pushData) UQ.pushData('quality', session.email, Q);
  };
  const logQuality = (label, type) => {
    u.events = [{ t: Date.now(), type: type || 'quality', label: String(label).slice(0, 120) }, ...(u.events || [])].slice(0, 40);
    const day = dayKey(new Date());
    u.days = u.days || {};
    u.days[day] = (u.days[day] || 0) + 1;
    usageAll[session.email] = u;
    try { localStorage.setItem(USAGE_KEY, JSON.stringify(usageAll)); } catch (e) {}
  };
  const userRecord = (UQ.getUsers() || []).find((x) => x.email === session.email) || {};
  const currentPlanId = ['free', 'pro', 'enterprise'].includes(userRecord.plan) ? userRecord.plan : 'free';
  const planLabel = (id) => t(id === 'pro' ? 'planPro' : id === 'enterprise' ? 'planInst' : 'planFree');
  const roleMeta = UQ.roleByKey(session.role);
  const roleName = () => (roleMeta ? (lang === 'en' ? roleMeta.en : roleMeta.ar) : (session.role || t('signedRole')));
  const orgLine = () => UQ.profileSummary(session.profile).join(' · ');

  /* ---------------- chrome strings ---------------- */
  const CHROME = {
    ar: {
      signedRole: 'الدور الحالي', navOverview: 'نظرة عامة', navAccount: 'معلومات الحساب', navSubscription: 'الاشتراك',
      navAi: 'التحليل الذكي', logout: 'تسجيل الخروج', crumb: 'UNIQUAL · WORKSPACE', site: 'الموقع',
      navQuality: 'إدارة الجودة', qualityKicker: 'ISO 21001 · QUALITY CORE', qualityTitle: 'إدارة الجودة',
      qualitySub: 'سجّل مؤشراتك، رضا المستفيدين، المخاطر والإجراءات — كل ما تدخله يُحفظ في حسابك.',
      qualityAutoTitle: 'تُملأ تلقائيًا بالذكاء الاصطناعي',
      qualityAutoNote: 'لا حاجة لإدخال يدوي: أرفق ملفًا (PDF أو DOCX أو CSV) في محادثة المساعد، فيقرأه ويضيف المؤشرات والتقييمات والمخاطر والإجراءات هنا وحده.',
      qualityAutoBtn: 'أرفق ملفًا في المحادثة', manualToggle: 'إدخال يدوي', aiFilled: 'من الذكاء الاصطناعي',
      exportReport: 'تصدير التقرير', qcSurvey: 'SURVEY ANALYTICS', satisfactionTitle: 'رضا المستفيدين',
      satStudents: 'طلبة', satFaculty: 'أساتذة', satStaff: 'موظفون', satBenef: 'مستفيدون', satNotePh: 'ملاحظة قصيرة (اختياري)',
      add: 'إضافة', qcKpi: 'UNIVERSITY KPI', indicatorsTitle: 'مؤشرات الأداء',
      kpiNamePh: 'اسم المؤشر (مثال: تغطية الأدلة)', kpiValuePh: 'القيمة', kpiTargetPh: 'الهدف',
      qcCapa: 'CORRECTIVE ACTIONS', actionsTitle: 'عدم المطابقة والإجراءات', actionPh: 'وصف عدم المطابقة أو الإجراء',
      stOpen: 'مفتوح', stProgress: 'قيد التنفيذ', stClosed: 'مغلق', qcRisk: 'RISK MANAGER', risksTitle: 'المخاطر والفرص',
      riskPh: 'وصف الخطر', low: 'منخفض', mid: 'متوسط', high: 'مرتفع', qcEvidence: 'SMART EVIDENCE',
      coverageTitle2: 'تغطية المتطلبات والأدلة', reqPh: 'متطلب أو بند (مثال: 8.2 توصيف البرامج)',
      coverageText: 'نسبة التغطية', noSat: 'لم تسجّل أي تقييم بعد.', noKpi: 'لم تضف مؤشرات بعد.',
      isoTitle: 'توصيات ISO 19011', isoKicker: 'AUDIT GUIDANCE · ISO 19011', isoApply: 'نسبة التطبيق',
      isoNoAdvice: 'لا توصيات بعد. أرفق ملفًا في المحادثة ليحلّله المساعد ويقترح التحسينات.',
      isoCriteria: 'تقييم معايير التدقيق', isoRecs: 'توصيات للتحسين',
      lvlStrong: 'مطبّق', lvlPartial: 'جزئي', lvlMissing: 'غائب',
      prioHigh: 'عالية', prioMedium: 'متوسطة', prioLow: 'منخفضة', priority: 'الأولوية',
      noAction: 'لا حالات مفتوحة — سجّل أول حالة.', noRisk: 'لا مخاطر مسجّلة.', noReq: 'أضف المتطلبات لتُحسب التغطية.',
      satAvg: 'متوسط الرضا', satCount: 'تقييمات', satNone: '—', evidence: 'الدليل', noEvidence: 'ينقص دليل',
      kOpenActions: 'إجراءات مفتوحة', kRisk: 'أعلى درجة خطر', kCoverage: 'تغطية الأدلة', kSat: 'رضا المستفيدين',
      deleteBtn: 'حذف', qualityEvent: 'سجل الجودة', exportEmpty: 'لا بيانات بعد للتصدير.',
      exportFile: 'uniqual-report', reportTitle: 'تقرير حساب UniQual AI',
      needRating: 'اختر تقييمًا من 1 إلى 5 أولًا.', needTitle: 'أدخل وصفًا قصيرًا أولًا.', needValue: 'أدخل قيمة وهدفًا أكبر من صفر.', saved: 'تم الحفظ',
      heroSub: 'كل رقم هنا مسجّل من استخدامك الفعلي لهذا الحساب على هذا الجهاز.',
      planLabel: 'خطتك الحالية', messagesLabel: 'رسائلك',
      weekKicker: 'آخر 7 أيام', activityTitle: 'نشاطك هذا الأسبوع', recentKicker: 'السجل', recentTitle: 'أحدث النشاط',
      accountKicker: 'ACCOUNT', accountTitle: 'معلومات الحساب', localOnly: 'محلي',
      accountNote: 'كلمة المرور محفوظة كتجزئة SHA-256 مع salt، وكل البيانات في localStorage على هذا المتصفح فقط.',
      subKicker: 'SUBSCRIPTION', subTitle: 'الاشتراك واستخدام المساعد',
      payLockedTitle: 'الدفع غير متاح حاليًا', payLockedSub: 'الاشتراكات معروضة للمعاينة فقط، وسيُفتح الدفع في تحديث قادم.',
      freeUsage: 'استخدامك في الخطة المجانية',
      aiKicker: 'UNIQUAL AI · LIVE', aiTitle: 'تحليل ذكي لاستخدامك', aiSub: 'تحليل مبني على أرقامك الحقيقية: رسائلك، ملفاتك، ونشاطك.',
      aiOnline: 'متصل', aiOffline: 'غير متصل', chipSummary: 'قراءة استخدامي', chipQuality: 'كيف أحسّن جودة أدلتي؟', chipPlan: 'خطة أسبوع',
      aiLabel: 'اسأل عن حسابك', aiPh: 'اسأل عن استخدامك أو خطتك…', aiSend: 'اسأل',
      footNote: 'إحصاءات محلية تُسجَّل من استخدامك · لا تُرسل إلا رسائل المحادثة',
      greeting: 'مرحبًا، {name}', roleFallback: 'عضو',
      kMsg: 'رسائل مرسلة', kReplies: 'ردود المساعد', kFiles: 'ملفات قرأها المساعد', kDays: 'أيام نشاط',
      dayOne: 'نشاط',
      noActivity: 'لا نشاط بعد. ابدأ محادثة من الصفحة الرئيسية لتظهر إحصاءاتك هنا.',
      accName: 'الاسم الكامل', accEmail: 'البريد الإلكتروني', accRole: 'نوع الحساب', accOrg: 'المؤسسة / الكلية',
      accCreated: 'تاريخ إنشاء الحساب', accSession: 'الجلسة', accStorage: 'التخزين', accSecurity: 'حماية كلمة المرور',
      activeNow: 'نشطة الآن', browserLocal: 'localStorage · هذا المتصفح', hashed: 'SHA-256 + salt',
      planFree: 'مجاني', planPro: 'احترافي', planInst: 'مؤسسي', perMonth: '/ شهر', custom: 'حسب الطلب',
      currentPlan: 'خطتك الحالية', choosePlan: 'اشترك الآن', locked: 'الدفع مقفل',
      featFree1: '40 رسالة شهريًا', featFree2: 'حتى 3 ملفات شهريًا', featFree3: 'محرك الجواب المحلي والذكي',
      featPro1: '500 رسالة شهريًا', featPro2: '25 ملفًا حتى 12MB', featPro3: 'تحليل PDF و DOCX', featPro4: 'سياق أطول للمحادثة',
      featInst1: 'رسائل غير محدودة', featInst2: 'فرق وأدوار متعددة', featInst3: 'تقارير استخدام', featInst4: 'دعم ذو أولوية',
      payModalTitle: 'الدفع مقفل حاليًا', payModalSub: 'لا يمكن إتمام الشراء الآن. الاشتراكات معروضة للمعاينة وسيُعلن فتح الدفع لاحقًا.',
      payModalBtn: 'حسنًا، فهمت', mostPopular: 'الأكثر اختيارًا',
      eventFile: 'ملف', eventMsg: 'رسالة', eventReply: 'رد', agoNow: 'الآن', agoMin: 'قبل {n} د', agoHour: 'قبل {n} س', agoDay: 'قبل {n} ي',
      aiThinking: 'يقرأ أرقامك…', aiError: 'تعذّر الاتصال بمحرك الذكاء. حاول مرة أخرى.',
      promptSummary: 'حلّل استخدامي في UniQual AI في 3 نقاط: رسائل: {m}، ردود: {r}، ملفات: {f}، أيام نشاط: {d}.',
      promptQuality: 'لدي {f} ملفات و{m} رسائل في منصة جودة جامعية. أعطني 4 خطوات عملية لتحسين جودة الأدلة التي أرفعها.',
      promptPlan7: 'اقترح خطة أسبوع من 5 مهام لتحسين استخدامي للمساعد وأدلتي، بناءً على: {m} رسالة و{f} ملف.',
    },
    en: {
      signedRole: 'Current role', navOverview: 'Overview', navAccount: 'Account info', navSubscription: 'Subscription',
      navAi: 'AI analysis', logout: 'Sign out', crumb: 'UNIQUAL · WORKSPACE', site: 'Site',
      navQuality: 'Quality', qualityKicker: 'ISO 21001 · QUALITY CORE', qualityTitle: 'Quality management',
      qualitySub: 'Record indicators, beneficiary satisfaction, risks and actions — everything is saved to your account.',
      qualityAutoTitle: 'Filled automatically by the AI',
      qualityAutoNote: 'No manual entry needed: attach a file (PDF, DOCX or CSV) in the assistant chat, and it reads the file and adds the indicators, ratings, risks and actions here by itself.',
      qualityAutoBtn: 'Attach a file in the chat', manualToggle: 'Manual entry', aiFilled: 'From the AI',
      exportReport: 'Export report', qcSurvey: 'SURVEY ANALYTICS', satisfactionTitle: 'Beneficiary satisfaction',
      satStudents: 'Students', satFaculty: 'Faculty', satStaff: 'Staff', satBenef: 'Beneficiaries', satNotePh: 'Short note (optional)',
      add: 'Add', qcKpi: 'UNIVERSITY KPI', indicatorsTitle: 'Performance indicators',
      kpiNamePh: 'Indicator name (e.g. evidence coverage)', kpiValuePh: 'Value', kpiTargetPh: 'Target',
      qcCapa: 'CORRECTIVE ACTIONS', actionsTitle: 'Nonconformity & actions', actionPh: 'Describe the nonconformity or action',
      stOpen: 'Open', stProgress: 'In progress', stClosed: 'Closed', qcRisk: 'RISK MANAGER', risksTitle: 'Risks & opportunities',
      riskPh: 'Risk description', low: 'Low', mid: 'Medium', high: 'High', qcEvidence: 'SMART EVIDENCE',
      coverageTitle2: 'Requirement & evidence coverage', reqPh: 'Requirement or clause (e.g. 8.2 programme design)',
      coverageText: 'Coverage', noSat: 'No ratings recorded yet.', noKpi: 'No indicators yet.',
      isoTitle: 'ISO 19011 recommendations', isoKicker: 'AUDIT GUIDANCE · ISO 19011', isoApply: 'Application level',
      isoNoAdvice: 'No recommendations yet. Attach a file in the chat and the assistant reads it and suggests improvements.',
      isoCriteria: 'Audit criteria assessment', isoRecs: 'Recommendations for improvement',
      lvlStrong: 'Applied', lvlPartial: 'Partial', lvlMissing: 'Missing',
      prioHigh: 'High', prioMedium: 'Medium', prioLow: 'Low', priority: 'Priority',
      noAction: 'No open cases — record the first one.', noRisk: 'No risks recorded.', noReq: 'Add requirements to compute coverage.',
      satAvg: 'Average rating', satCount: 'ratings', satNone: '—', evidence: 'Evidence', noEvidence: 'Missing evidence',
      kOpenActions: 'Open actions', kRisk: 'Highest risk score', kCoverage: 'Evidence coverage', kSat: 'Beneficiary satisfaction',
      deleteBtn: 'Delete', qualityEvent: 'Quality record', exportEmpty: 'Nothing to export yet.',
      exportFile: 'uniqual-report', reportTitle: 'UniQual AI account report',
      needRating: 'Pick a rating from 1 to 5 first.', needTitle: 'Enter a short description first.', needValue: 'Enter a value and a target above zero.', saved: 'Saved',
      heroSub: 'Every number here is recorded from your real usage of this account on this device.',
      planLabel: 'Current plan', messagesLabel: 'Your messages',
      weekKicker: 'LAST 7 DAYS', activityTitle: 'Your week', recentKicker: 'TIMELINE', recentTitle: 'Recent activity',
      accountKicker: 'ACCOUNT', accountTitle: 'Account information', localOnly: 'Local',
      accountNote: 'Your password is stored as a SHA-256 hash with a salt, and all data lives in localStorage in this browser only.',
      subKicker: 'SUBSCRIPTION', subTitle: 'Subscription & assistant usage',
      payLockedTitle: 'Payments are locked for now', payLockedSub: 'Plans are shown for preview only; checkout will open in a later update.',
      freeUsage: 'Your usage on the free plan',
      aiKicker: 'UNIQUAL AI · LIVE', aiTitle: 'AI analysis of your usage', aiSub: 'Built on your real numbers: messages, files and activity.',
      aiOnline: 'Online', aiOffline: 'Offline', chipSummary: 'Read my usage', chipQuality: 'Improve my evidence', chipPlan: 'One-week plan',
      aiLabel: 'Ask about your account', aiPh: 'Ask about your usage or plan…', aiSend: 'Ask',
      footNote: 'Local stats recorded from your usage · only chat messages leave the browser',
      greeting: 'Hello, {name}', roleFallback: 'Member',
      kMsg: 'Messages sent', kReplies: 'Assistant replies', kFiles: 'Files read by the assistant', kDays: 'Active days',
      dayOne: 'events',
      noActivity: 'No activity yet. Start a conversation on the home page and your stats will appear here.',
      accName: 'Full name', accEmail: 'Email', accRole: 'Account type', accOrg: 'Institution / faculty',
      accCreated: 'Account created', accSession: 'Session', accStorage: 'Storage', accSecurity: 'Password protection',
      activeNow: 'Active now', browserLocal: 'localStorage · this browser', hashed: 'SHA-256 + salt',
      planFree: 'Free', planPro: 'Pro', planInst: 'Institution', perMonth: '/ month', custom: 'On request',
      currentPlan: 'Your current plan', choosePlan: 'Subscribe', locked: 'Payments locked',
      featFree1: '40 messages per month', featFree2: 'Up to 3 files per month', featFree3: 'Local + smart answer engine',
      featPro1: '500 messages per month', featPro2: '25 files up to 12MB', featPro3: 'PDF & DOCX analysis', featPro4: 'Longer chat context',
      featInst1: 'Unlimited messages', featInst2: 'Multiple teams and roles', featInst3: 'Usage reports', featInst4: 'Priority support',
      payModalTitle: 'Payments are locked', payModalSub: 'Checkout is unavailable right now. Plans are a preview and payments will open later.',
      payModalBtn: 'Got it', mostPopular: 'Most popular',
      eventFile: 'File', eventMsg: 'Message', eventReply: 'Reply', agoNow: 'now', agoMin: '{n}m ago', agoHour: '{n}h ago', agoDay: '{n}d ago',
      aiThinking: 'Reading your numbers…', aiError: 'Could not reach the AI engine. Try again.',
      promptSummary: 'Analyse my UniQual AI usage in 3 points: messages: {m}, replies: {r}, files: {f}, active days: {d}.',
      promptQuality: 'I have {f} files and {m} messages in a university quality platform. Give me 4 practical steps to improve the evidence I upload.',
      promptPlan7: 'Suggest a one-week plan of 5 tasks to improve my use of the assistant and my evidence, based on {m} messages and {f} files.',
    },
  };

  const PLANS = [
    { id: 'free', name: L('مجاني', 'Free'), price: L('0 دج', '0 DZD'), period: 'month', featured: false,
      features: [L('40 رسالة شهريًا', '40 messages per month'), L('حتى 3 ملفات شهريًا', 'Up to 3 files per month'), L('محرك الجواب المحلي والذكي', 'Local + smart answer engine')] },
    { id: 'pro', name: L('احترافي', 'Pro'), price: L('1,200 دج', '1,200 DZD'), period: 'month', featured: true,
      features: [L('500 رسالة شهريًا', '500 messages per month'), L('25 ملفًا حتى 12MB', '25 files up to 12MB'), L('تحليل PDF و DOCX', 'PDF & DOCX analysis'), L('سياق أطول للمحادثة', 'Longer chat context')] },
    { id: 'institution', name: L('مؤسسي', 'Institution'), price: L('حسب الطلب', 'On request'), period: 'custom', featured: false,
      features: [L('رسائل غير محدودة', 'Unlimited messages'), L('فرق وأدوار متعددة', 'Multiple teams and roles'), L('تقارير استخدام', 'Usage reports'), L('دعم ذو أولوية', 'Priority support')] },
  ];

  /* ---------------- helpers ---------------- */
  const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase() || 'U';
  const dayKey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const lastDays = () => {
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      out.push({ key: dayKey(d), label: (lang === 'en' ? ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'] : ['أحد','إثن','ثلا','أرب','خمي','جمع','سبت'])[d.getDay()], n: (u.days && u.days[dayKey(d)]) || 0 });
    }
    return out;
  };
  const weekTotal = () => lastDays().reduce((n, d) => n + d.n, 0);
  const activeDays = () => Object.keys(u.days || {}).filter((k) => u.days[k] > 0).length;
  const events = () => (u.events || []).slice(0, 7);

  const ago = (ts) => {
    const diff = Math.max(0, Date.now() - ts);
    const min = Math.floor(diff / 60000);
    if (min < 1) return t('agoNow');
    if (min < 60) return t('agoMin').replace('{n}', min);
    const hr = Math.floor(min / 60);
    if (hr < 24) return t('agoHour').replace('{n}', hr);
    return t('agoDay').replace('{n}', Math.floor(hr / 24));
  };

  const sparkline = (values) => {
    const max = Math.max(...values, 1);
    const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${28 - (v / max) * 24}`).join(' ');
    return `<svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/></svg>`;
  };

  /* ---------------- render ---------------- */
  const renderIdentity = () => {
    const name = session.name || session.email || '';
    $('#dashEyebrow').textContent = roleName();
    $('#dashWelcome').textContent = t('greeting').replace('{name}', name.split(/\s+/)[0]);
    $('#sideRole').textContent = roleName();
    $('#sideOrg').textContent = orgLine() || '—';
    $('#sideName').textContent = name;
    $('#sideMail').textContent = session.email || '';
    $('#sideInitials').textContent = initials(name);
    $('#planBadge').textContent = planLabel(currentPlanId);
    $('#currentPlanPill').textContent = planLabel(currentPlanId);
    $('#messagesBadge').textContent = u.messages || 0;
    $('#usedMsgs').textContent = u.messages || 0;
    $('#freeLimit').textContent = FREE_LIMIT;
    $('#planBar').style.width = Math.min(100, Math.round(((u.messages || 0) / FREE_LIMIT) * 100)) + '%';
  };

  const renderKpis = () => {
    const items = [
      { label: t('kMsg'), v: u.messages || 0, trend: lastDays().map((d) => d.n) },
      { label: t('kReplies'), v: u.replies || 0, trend: lastDays().map((d) => Math.round(d.n * 0.9)) },
      { label: t('kFiles'), v: u.files || 0, trend: lastDays().map((d) => Math.min(d.n, 1)) },
      { label: t('kDays'), v: activeDays(), trend: lastDays().map((d) => (d.n ? 1 : 0)) },
    ];
    const wrap = $('#usageKpis');
    wrap.textContent = '';
    items.forEach((k) => {
      const el = document.createElement('article');
      el.className = 'kpi';
      el.innerHTML = `<div class="kpi-label"></div>
        <div class="kpi-row"><span class="kpi-value"></span></div>`;
      el.querySelector('.kpi-label').textContent = k.label;
      el.querySelector('.kpi-value').textContent = k.v;
      el.insertAdjacentHTML('beforeend', sparkline(k.trend));
      wrap.appendChild(el);
    });
  };

  const renderChart = () => {
    const chart = $('#usageChart');
    const days = lastDays();
    const max = Math.max(...days.map((d) => d.n), 1);
    chart.textContent = '';
    $('#weekTotal').textContent = weekTotal() + ' ' + t('dayOne');
    days.forEach((d) => {
      const col = document.createElement('div');
      col.className = 'bar-col';
      const val = document.createElement('span');
      val.className = 'bar-val';
      val.textContent = d.n;
      const track = document.createElement('div');
      track.className = 'bar-track';
      const fill = document.createElement('i');
      fill.className = 'bar-fill';
      fill.style.height = (d.n ? Math.max(6, Math.round((d.n / max) * 100)) : 2) + '%';
      track.appendChild(fill);
      const label = document.createElement('span');
      label.className = 'bar-label';
      label.textContent = d.label;
      col.append(val, track, label);
      chart.appendChild(col);
    });
  };

  const renderActivity = () => {
    const list = $('#activityList');
    list.textContent = '';
    const ev = events();
    if (!ev.length) {
      const li = document.createElement('li');
      li.className = 'activity-empty';
      li.textContent = t('noActivity');
      list.appendChild(li);
      return;
    }
    ev.forEach((e) => {
      const li = document.createElement('li');
      li.className = 'activity-item';
      const dot = document.createElement('span');
      dot.className = 'act-dot act-' + e.type;
      const body = document.createElement('div');
      body.className = 'act-body';
      const title = document.createElement('span');
      title.className = 'act-title';
      title.textContent = e.type === 'file' ? `${t('eventFile')}: ${e.label}` : e.type === 'reply' ? t('eventReply') : e.type === 'quality' ? `${t('qualityEvent')}: ${e.label}` : `${t('eventMsg')}: ${e.label}`;
      const meta = document.createElement('span');
      meta.className = 'act-meta';
      meta.textContent = ago(e.t);
      body.append(title, meta);
      li.append(dot, body);
      list.appendChild(li);
    });
  };

  const renderAccount = () => {
    const rows = [
      [t('accName'), session.name || '—'],
      [t('accEmail'), session.email || '—'],
      [t('accRole'), roleName()],
      [t('accOrg'), orgLine() || '—'],
      [t('accCreated'), userRecord.createdAt ? new Date(userRecord.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-DZ' : 'en-GB') : '—'],
      [t('accSession'), t('activeNow')],
      [t('accStorage'), t('browserLocal')],
      [t('accSecurity'), t('hashed')],
    ];
    const grid = $('#accountRows');
    grid.textContent = '';
    rows.forEach(([label, value]) => {
      const row = document.createElement('div');
      row.className = 'acc-row';
      const l = document.createElement('span');
      l.className = 'acc-label';
      l.textContent = label;
      const v = document.createElement('strong');
      v.className = 'acc-value';
      v.textContent = value;
      row.append(l, v);
      grid.appendChild(row);
    });
  };

  const renderPlans = () => {
    const grid = $('#planGrid');
    grid.textContent = '';
    PLANS.forEach((plan) => {
      const current = plan.id === currentPlanId;
      const card = document.createElement('article');
      card.className = 'plan' + (plan.featured ? ' featured' : '');
      const top = document.createElement('div');
      top.className = 'plan-top';
      const name = document.createElement('strong');
      name.textContent = tr(plan.name);
      const badge = document.createElement('span');
      badge.className = 'plan-tag' + (current ? ' current' : plan.featured ? ' hot' : '');
      badge.textContent = current ? t('currentPlan') : plan.featured ? t('mostPopular') : t('locked');
      top.append(name, badge);
      const price = document.createElement('div');
      price.className = 'plan-price';
      price.innerHTML = `<b>${tr(plan.price)}</b><span>${plan.period === 'custom' ? '' : t('perMonth')}</span>`;
      const ul = document.createElement('ul');
      ul.className = 'plan-features';
      plan.features.forEach((f) => {
        const li = document.createElement('li');
        li.textContent = tr(f);
        ul.appendChild(li);
      });
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn ' + (current ? 'btn-ghost' : 'btn-primary') + ' btn-sm plan-btn';
      btn.textContent = current ? t('currentPlan') : t('choosePlan');
      btn.disabled = current;
      if (!current) btn.addEventListener('click', () => $('#payDialog').showModal());
      card.append(top, price, ul, btn);
      grid.appendChild(card);
    });
  };

  /* ---------------- quality records ---------------- */
  const satStats = () => {
    if (!Q.sat.length) return { avg: 0, count: 0 };
    return { avg: Q.sat.reduce((n, s) => n + s.rating, 0) / Q.sat.length, count: Q.sat.length };
  };
  const coverageStats = () => {
    const total = Q.reqs.length;
    const covered = Q.reqs.filter((r) => r.evidence).length;
    return { total, covered, pct: total ? Math.round((covered / total) * 100) : 0 };
  };
  const openActions = () => Q.actions.filter((a) => a.status !== 'closed').length;
  const topRisk = () => (Q.risks.length ? Math.max(...Q.risks.map((r) => r.prob * r.impact)) : 0);
  const audienceLabel = (key) => ({ students: t('satStudents'), faculty: t('satFaculty'), staff: t('satStaff'), beneficiaries: t('satBenef') }[key] || key);

  const mkEl = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  const delBtn = (kind, id) => {
    const b = mkEl('button', 'qc-del', '×');
    b.type = 'button';
    b.dataset.kind = kind;
    b.dataset.id = id;
    b.setAttribute('aria-label', t('deleteBtn'));
    return b;
  };
  const emptyItem = (text) => { const li = mkEl('li', 'qc-empty', text); return li; };
  const aiTag = (item) => {
    if (!item || !item.src) return null;
    const tag = mkEl('span', 'qc-src', 'AI');
    tag.title = t('aiFilled') + ' · ' + item.src;
    return tag;
  };

  const renderQuality = () => {
    const kpis = $('#qualKpis');
    kpis.textContent = '';
    const s = satStats();
    const c = coverageStats();
    [
      { label: t('kSat'), value: s.count ? s.avg.toFixed(1) + ' / 5' : '—' },
      { label: t('kCoverage'), value: c.pct + '%' },
      { label: t('kOpenActions'), value: String(openActions()) },
      { label: t('kRisk'), value: topRisk() ? topRisk() + ' / 25' : '—' },
    ].forEach((k) => {
      const box = mkEl('div', 'qual-kpi');
      box.append(mkEl('span', 'mono', k.label), mkEl('strong', '', k.value));
      kpis.appendChild(box);
    });

    $('#satSummary').textContent = s.count ? `${t('satAvg')}: ${s.avg.toFixed(1)} / 5 · ${s.count} ${t('satCount')}` : '';
    const satList = $('#satList');
    satList.textContent = '';
    if (!Q.sat.length) satList.appendChild(emptyItem(t('noSat')));
    Q.sat.slice(0, 6).forEach((item) => {
      const li = mkEl('li', 'qc-item');
      const main = mkEl('div', 'qc-item-main');
      main.append(mkEl('span', 'qc-stars', '★'.repeat(item.rating)), mkEl('span', 'qc-meta', audienceLabel(item.audience)));
      const satTag = aiTag(item);
      if (satTag) main.appendChild(satTag);
      if (item.note) main.appendChild(mkEl('span', 'qc-note', item.note));
      li.append(main, delBtn('sat', item.id));
      satList.appendChild(li);
    });

    const kpiList = $('#kpiList');
    kpiList.textContent = '';
    if (!Q.kpis.length) kpiList.appendChild(emptyItem(t('noKpi')));
    Q.kpis.forEach((item) => {
      const pct = item.target > 0 ? Math.min(100, Math.round((item.value / item.target) * 100)) : 0;
      const li = mkEl('li', 'qc-item qc-block');
      const head = mkEl('div', 'qc-item-head');
      head.append(mkEl('span', 'qc-title', item.name), mkEl('span', 'qc-meta', `${item.value} / ${item.target} · ${pct}%`));
      const kpiTag = aiTag(item);
      if (kpiTag) head.appendChild(kpiTag);
      const bar = mkEl('div', 'module-bar');
      const fill = mkEl('i', '');
      fill.style.width = pct + '%';
      bar.appendChild(fill);
      li.append(head, bar, delBtn('kpis', item.id));
      li.classList.add('has-del');
      kpiList.appendChild(li);
    });

    const actionList = $('#actionList');
    actionList.textContent = '';
    if (!Q.actions.length) actionList.appendChild(emptyItem(t('noAction')));
    Q.actions.forEach((item) => {
      const li = mkEl('li', 'qc-item');
      const main = mkEl('div', 'qc-item-main');
      const status = mkEl('button', 'qc-status st-' + item.status, t(item.status === 'open' ? 'stOpen' : item.status === 'progress' ? 'stProgress' : 'stClosed'));
      status.type = 'button';
      status.dataset.kind = 'actions';
      status.dataset.id = item.id;
      main.append(mkEl('span', 'qc-title', item.title), status);
      const actTag = aiTag(item);
      if (actTag) main.appendChild(actTag);
      li.append(main, delBtn('actions', item.id));
      actionList.appendChild(li);
    });

    const riskList = $('#riskList');
    riskList.textContent = '';
    if (!Q.risks.length) riskList.appendChild(emptyItem(t('noRisk')));
    Q.risks.forEach((item) => {
      const score = item.prob * item.impact;
      const level = score >= 15 ? 'high' : score >= 7 ? 'mid' : 'low';
      const li = mkEl('li', 'qc-item');
      const main = mkEl('div', 'qc-item-main');
      main.append(mkEl('span', 'qc-title', item.title), mkEl('span', 'qc-risk r-' + level, `${score} · ${t(level)}`));
      const riskTag = aiTag(item);
      if (riskTag) main.appendChild(riskTag);
      li.append(main, delBtn('risks', item.id));
      riskList.appendChild(li);
    });

    $('#coveragePct').textContent = c.pct + '%';
    $('#coverageBar').style.width = c.pct + '%';
    const reqList = $('#reqList');
    reqList.textContent = '';
    if (!Q.reqs.length) reqList.appendChild(emptyItem(t('noReq')));
    Q.reqs.forEach((item) => {
      const li = mkEl('li', 'qc-item');
      const main = mkEl('div', 'qc-item-main qc-req');
      const check = mkEl('button', 'qc-check' + (item.evidence ? ' on' : ''), item.evidence ? '✓' : '');
      check.type = 'button';
      check.dataset.kind = 'reqs';
      check.dataset.id = item.id;
      check.setAttribute('aria-pressed', String(!!item.evidence));
      check.setAttribute('aria-label', t(item.evidence ? 'evidence' : 'noEvidence'));
      main.append(check, mkEl('span', 'qc-title', item.name));
      const reqTag = aiTag(item);
      if (reqTag) main.appendChild(reqTag);
      li.append(main, delBtn('reqs', item.id));
      reqList.appendChild(li);
    });
  };

  const renderAdvice = () => {
    const box = $('#isoBody');
    if (!box) return;
    box.textContent = '';
    const adv = Q.advice;
    if (!adv || !Array.isArray(adv.recommendations) || !adv.recommendations.length) {
      box.appendChild(mkEl('p', 'qc-empty', t('isoNoAdvice')));
      return;
    }
    const pct = Math.max(0, Math.min(100, Math.round(Number(adv.application) || 0)));
    const line = mkEl('div', 'coverage-line');
    line.append(mkEl('span', '', t('isoApply')), mkEl('strong', '', pct + '%'));
    const bar = mkEl('div', 'pp-bar');
    const fill = mkEl('i', '');
    fill.style.width = pct + '%';
    bar.appendChild(fill);
    box.append(line, bar);

    if (Array.isArray(adv.criteria) && adv.criteria.length) {
      box.appendChild(mkEl('span', 'mono qc-sub', t('isoCriteria')));
      const ul = mkEl('ul', 'qc-list');
      adv.criteria.forEach((c) => {
        const li = mkEl('li', 'qc-item qc-block');
        const head = mkEl('div', 'qc-item-head');
        head.append(mkEl('span', 'qc-title', c.name), mkEl('span', 'qc-risk r-' + (c.level === 'strong' ? 'low' : c.level === 'partial' ? 'mid' : 'high'), t(c.level === 'strong' ? 'lvlStrong' : c.level === 'partial' ? 'lvlPartial' : 'lvlMissing')));
        li.appendChild(head);
        if (c.note) li.appendChild(mkEl('span', 'qc-note', c.note));
        ul.appendChild(li);
      });
      box.appendChild(ul);
    }

    box.appendChild(mkEl('span', 'mono qc-sub', t('isoRecs')));
    const recs = mkEl('ul', 'qc-list');
    adv.recommendations.forEach((r) => {
      const li = mkEl('li', 'qc-item qc-block');
      const head = mkEl('div', 'qc-item-head');
      head.append(
        mkEl('span', 'qc-title', r.title),
        mkEl('span', 'qc-meta', `${t('priority')}: ${t(r.priority === 'high' ? 'prioHigh' : r.priority === 'low' ? 'prioLow' : 'prioMedium')}`)
      );
      li.appendChild(head);
      if (r.criterion) li.appendChild(mkEl('span', 'qc-meta', r.criterion));
      if (r.why) li.appendChild(mkEl('span', 'qc-note', r.why));
      const tag = aiTag(adv);
      if (tag) head.appendChild(tag);
      recs.appendChild(li);
    });
    box.appendChild(recs);
  };

  const renderStatic = () => {
    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('#langCode').textContent = lang === 'ar' ? 'EN' : 'ع';
    $('#langBtn').setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
    document.title = lang === 'ar' ? 'لوحة التحكم — UniQual AI' : 'Dashboard — UniQual AI';
    const status = $('#aiStatus');
    status.querySelector('span').textContent = t(status.classList.contains('off') ? 'aiOffline' : 'aiOnline');
  };

  const renderAll = () => {
    renderStatic();
    renderIdentity();
    renderKpis();
    renderChart();
    renderActivity();
    renderAccount();
    renderPlans();
    renderQuality();
    renderAdvice();
  };

  /* ---------------- AI ---------------- */
  const aiAnswer = $('#aiAnswer');
  const aiInput = $('#aiInput');
  const aiSend = $('#aiSend');
  let aiBusy = false;

  const statsLine = () => {
    const s = satStats(); const c = coverageStats();
    return `messages ${u.messages || 0}, replies ${u.replies || 0}, files ${u.files || 0}, active days ${activeDays()}, satisfaction ${s.count ? s.avg.toFixed(1) + '/5' : 'n/a'}, evidence coverage ${c.pct}%, open actions ${openActions()}, top risk ${topRisk() || 0}/25`;
  };
  const checkupPrompt = () => (lang === 'en'
    ? `Give me a short quality-assurance check-up for my account. My real usage: ${statsLine()}.`
    : `أعطني قراءة سريعة لحسابي في ضمان الجودة. استخدامي الفعلي: ${statsLine()}.`);

  const promptFor = (kind) => {
    const map = {
      summary: 'promptSummary', quality: 'promptQuality', plan7: 'promptPlan7',
    };
    return t(map[kind] || 'promptSummary')
      .replace('{m}', u.messages || 0).replace('{r}', u.replies || 0)
      .replace('{f}', u.files || 0).replace('{d}', activeDays());
  };

  const renderAnswer = (text) => {
    aiAnswer.hidden = false;
    aiAnswer.textContent = '';
    String(text).replace(/\*\*(.+?)\*\*/g, '$1').split(/\n+/).map((s) => s.trim()).filter(Boolean).forEach((line) => {
      const p = document.createElement('p');
      p.textContent = line.replace(/^[-*•]\s+/, '• ');
      aiAnswer.appendChild(p);
    });
  };
  const renderWaiting = () => {
    aiAnswer.hidden = false;
    aiAnswer.innerHTML = '<span class="ai-wait"><i></i><i></i><i></i> <span class="ai-wait-text"></span></span>';
    aiAnswer.querySelector('.ai-wait-text').textContent = t('aiThinking');
  };
  const renderError = () => {
    aiAnswer.hidden = false;
    aiAnswer.innerHTML = '<span class="ai-err"></span>';
    aiAnswer.querySelector('.ai-err').textContent = t('aiError');
  };

  const ask = async (prompt) => {
    if (aiBusy) return;
    aiBusy = true;
    aiSend.disabled = true;
    renderWaiting();
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: prompt }], lang, role: session.role || '' }),
      });
      if (!res.ok) throw new Error('AI ' + res.status);
      const json = await res.json();
      if (!json.answer) throw new Error('empty');
      renderAnswer(json.answer);
    } catch (e) { renderError(); }
    finally { aiBusy = false; aiSend.disabled = false; }
  };

  $$('.ai-chip').forEach((chip) => chip.addEventListener('click', () => {
    $$('.ai-chip').forEach((c) => c.setAttribute('aria-pressed', 'false'));
    chip.setAttribute('aria-pressed', 'true');
    ask(promptFor(chip.dataset.ask));
  }));

  $('#aiForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = aiInput.value.trim();
    if (!q) return;
    ask(`${q}\n\n${checkupPrompt()}`);
    aiInput.value = '';
  });

  /* ---------------- quality form handlers ---------------- */
  let satRating = 0;
  const toastEl = $('#toast');
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2600);
  };
  const paintStars = () => {
    $$('#satStars .star').forEach((b) => b.classList.toggle('on', Number(b.dataset.v) <= satRating));
  };
  $$('#satStars .star').forEach((b) => b.addEventListener('click', () => {
    satRating = Number(b.dataset.v);
    paintStars();
  }));

  const commit = (logLabel, type) => {
    saveQuality();
    if (logLabel) logQuality(logLabel, type || 'quality');
    renderQuality();
    renderChart();
    renderActivity();
  };

  $('#satForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!satRating) return showToast(t('needRating'));
    Q.sat.unshift({ id: newId(), rating: satRating, audience: $('#satAudience').value, note: $('#satNote').value.trim(), ts: Date.now() });
    commit(`${t('satisfactionTitle')}: ${satRating}/5`, 'quality');
    $('#satNote').value = '';
    satRating = 0;
    paintStars();
    showToast(t('saved'));
  });

  $('#kpiForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#kpiName').value.trim();
    const value = Number($('#kpiValue').value);
    const target = Number($('#kpiTarget').value);
    if (!name) return showToast(t('needTitle'));
    if (!(target > 0) || Number.isNaN(value)) return showToast(t('needValue'));
    Q.kpis.push({ id: newId(), name, value, target });
    commit(`${t('indicatorsTitle')}: ${name}`, 'quality');
    $('#kpiName').value = ''; $('#kpiValue').value = ''; $('#kpiTarget').value = '';
    showToast(t('saved'));
  });

  $('#actionForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = $('#actionTitle').value.trim();
    if (!title) return showToast(t('needTitle'));
    Q.actions.push({ id: newId(), title, status: $('#actionStatus').value });
    commit(`${t('actionsTitle')}: ${title}`, 'quality');
    $('#actionTitle').value = '';
    showToast(t('saved'));
  });

  $('#riskForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = $('#riskTitle').value.trim();
    if (!title) return showToast(t('needTitle'));
    Q.risks.push({ id: newId(), title, prob: Number($('#riskProb').value), impact: Number($('#riskImpact').value) });
    commit(`${t('risksTitle')}: ${title}`, 'quality');
    $('#riskTitle').value = '';
    showToast(t('saved'));
  });

  $('#reqForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#reqName').value.trim();
    if (!name) return showToast(t('needTitle'));
    Q.reqs.push({ id: newId(), name, evidence: false });
    commit(`${t('coverageTitle2')}: ${name}`, 'quality');
    $('#reqName').value = '';
    showToast(t('saved'));
  });

  $('#quality').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-kind][data-id]');
    if (!btn) return;
    const { kind, id } = btn.dataset;
    const arr = Q[kind];
    if (!Array.isArray(arr)) return;
    const i = arr.findIndex((x) => x.id === id);
    if (i < 0) return;
    if (btn.classList.contains('qc-del')) arr.splice(i, 1);
    else if (btn.classList.contains('qc-status')) {
      const st = arr[i].status;
      arr[i].status = st === 'open' ? 'progress' : st === 'progress' ? 'closed' : 'open';
    } else if (btn.classList.contains('qc-check')) arr[i].evidence = !arr[i].evidence;
    else return;
    saveQuality();
    renderQuality();
  });

  $('#exportBtn').addEventListener('click', () => {
    const report = {
      app: 'UniQual AI',
      title: t('reportTitle'),
      generatedAt: new Date().toISOString(),
      account: { name: session.name, email: session.email, role: session.role, org: orgLine() },
      usage: { messages: u.messages || 0, replies: u.replies || 0, files: u.files || 0, activeDays: activeDays() },
      quality: Q,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${t('exportFile')}-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
    showToast(t('saved'));
  });

  /* ---------------- AI-filled records ---------------- */
  const manualToggle = $('#manualToggle');
  if (manualToggle) {
    manualToggle.addEventListener('click', () => {
      const on = manualToggle.getAttribute('aria-pressed') !== 'true';
      manualToggle.setAttribute('aria-pressed', String(on));
      $$('.qc-form').forEach((f) => { f.hidden = !on; });
      manualToggle.textContent = on ? t('manualToggle') + ' ✕' : t('manualToggle');
    });
  }

  const reloadQuality = () => {
    let all = {};
    try { all = JSON.parse(readLS(QUALITY_KEY) || '{}') || {}; } catch (e) { return; }
    const fresh = all[session.email] || {};
    ['sat', 'kpis', 'actions', 'risks', 'reqs'].forEach((k) => {
      Q[k] = Array.isArray(fresh[k]) ? fresh[k] : [];
    });
    Q.advice = fresh.advice && Array.isArray(fresh.advice.recommendations) && fresh.advice.recommendations.length ? fresh.advice : null;
    renderQuality();
    renderAdvice();
    renderActivity();
  };
  window.addEventListener('storage', (e) => {
    if (e.key === QUALITY_KEY) { reloadQuality(); showToast(t('saved')); }
  });

  /* the MongoDB copy is shared across devices: pull it when the page opens */
  const pullDbQuality = async () => {
    if (!UQ || !UQ.pullData) return;
    const remote = await UQ.pullData('quality', session.email);
    if (!remote || typeof remote !== 'object') return;
    let all = {};
    try { all = JSON.parse(readLS(QUALITY_KEY) || '{}') || {}; } catch (e) { all = {}; }
    all[session.email] = remote;
    writeLS(QUALITY_KEY, JSON.stringify(all));
    reloadQuality();
  };
  pullDbQuality();

  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reloadQuality(); });

  /* ---------------- chrome ---------------- */
  $('#themeBtn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    writeLS(THEME_KEY, next);
  });

  $('#langBtn').addEventListener('click', () => {
    lang = lang === 'ar' ? 'en' : 'ar';
    writeLS(LANG_KEY, lang);
    renderAll();
  });

  $('#dashLogout').addEventListener('click', () => {
    UQ.clearSession();
    location.replace('auth.html?mode=login');
  });

  const side = $('#dashSide');
  const scrim = $('#dashScrim');
  const menuBtn = $('#dashMenu');
  const closeSide = () => { side.classList.remove('open'); scrim.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); };
  menuBtn.addEventListener('click', () => {
    if (side.classList.contains('open')) closeSide();
    else { side.classList.add('open'); scrim.hidden = false; menuBtn.setAttribute('aria-expanded', 'true'); }
  });
  scrim.addEventListener('click', closeSide);
  $('#sideClose').addEventListener('click', closeSide);
  $$('.dash-nav-item').forEach((link) => link.addEventListener('click', () => {
    $$('.dash-nav-item').forEach((l) => l.removeAttribute('aria-current'));
    link.setAttribute('aria-current', 'page');
    if (window.innerWidth <= 1000) closeSide();
  }));

  const payDialog = $('#payDialog');
  $('#payClose').addEventListener('click', () => payDialog.close());
  payDialog.addEventListener('click', (e) => { if (e.target === payDialog) payDialog.close(); });

  fetch('/api/ai-status').then((r) => r.json()).then((s) => {
    if (!s.enabled) {
      const el = $('#aiStatus');
      el.classList.add('off');
      el.querySelector('span').textContent = t('aiOffline');
    }
  }).catch(() => {});

  renderAll();
})();
