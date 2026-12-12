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

  const storedLang = readLS(LANG_KEY);
  let lang = ['ar', 'en', 'fr'].includes(storedLang) ? storedLang : 'ar';
  document.documentElement.dataset.theme = readLS(THEME_KEY) === 'light' ? 'light' : 'dark';

  const L = (ar, en, fr) => ({ ar, en, fr });
  const t = (k) => (CHROME[lang] && CHROME[lang][k]) || k;
  const tr = (o) => (o ? o[lang] || o.en || o.ar : '');
  const usageAll = (() => { try { return JSON.parse(readLS(USAGE_KEY) || '{}'); } catch (e) { return {}; } })();
  const u = usageAll[session.email] || { messages: 0, replies: 0, files: 0, chars: 0, days: {}, events: [] };

  const QUALITY_KEY = 'uq-quality';
  const qualityAll = (() => { try { return JSON.parse(readLS(QUALITY_KEY) || '{}'); } catch (e) { return {}; } })();
  const Q = qualityAll[session.email] || { sat: [], kpis: [], actions: [], risks: [], reqs: [], advice: null };
  ['sat', 'kpis', 'actions', 'risks', 'reqs'].forEach((k) => { if (!Array.isArray(Q[k])) Q[k] = []; });
  if (Q.advice && !Array.isArray(Q.advice.recommendations)) Q.advice = null;
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  const saveQuality = () => {
    if (window.UQISO) window.UQISO.sync(Q);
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
  const roleName = () => (roleMeta ? (lang === 'ar' ? roleMeta.ar : roleMeta.en) : (session.role || t('signedRole')));
  const orgLine = () => UQ.profileSummary(session.profile).join(' · ');

  /* ---------------- chrome strings ---------------- */
  const CHROME = {
    ar: {
      signedRole: 'الدور الحالي', navOverview: 'نظرة عامة', navAccount: 'معلومات الحساب', navSubscription: 'الاشتراك', dashTitle: 'لوحة التحكم',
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
      isoC1: 'برنامج التدقيق', isoC2: 'تنفيذ التدقيق', isoC3: 'كفاءة المدققين', isoC4: 'الأدلة الموضوعية',
      stepsTitle: 'خطوات رفع النسبة حسب المعايير',
      guide1: 'اعتمد برنامج تدقيق يحدد النطاق والمعايير والمواعيد وأضفه إلى السجلات.',
      guide2: 'نفّذ جلسات التدقيق وسجّل النتائج وعدم المطابقة.',
      guide3: 'سجّل مهارات فريق التدقيق واعتماده.',
      guide4: 'أضف دليلًا موضوعيًا لكل متطلب وأشّر «الدليل» بجانبه.',
      guide5: 'أضف مؤشرات أداء بقيمة وهدف ليُحسب مستوى الإنجاز.',
      guide6: 'ارفع تقرير التدقيق أو اضغط «قارن بالمعايير» ليُسجّل التحليل.',
      guide7: 'أغلق الإجراءات التصحيحية بعد التحقق من الفعالية.',
      isoC5: 'النتائج والاستنتاجات', isoC6: 'تقرير التدقيق', isoC7: 'متابعة الإجراءات',
      rqProgramme: '5.4 برنامج التدقيق', rqObjectives: '5.2 أهداف ونطاق التدقيق', rqCompetence: '7 كفاءة فريق التدقيق',
      rqEvidence: '6.4 الأدلة الموضوعية', rqFindings: '6.5 النتائج وعدم المطابقة', rqReport: '6.6 تقرير التدقيق',
      rqFollowup: '6.7 متابعة الإجراءات', rqRisk: '6.1 المخاطر والفرص', rqSatisfaction: '8.2 رضا المستفيدين', rqKpi: '9.1 مؤشرات الأداء',
      isoAutoTitle: 'متطلبات ISO 19011 تُنشأ وتُقيَّم تلقائيًا',
      isoAutoNote: 'القائمة تُبنى وحدها من معايير ISO 19011، وعلامة الدليل ونسبة التطبيق تتحدّث بعد كل إضافة أو تقرير مرفوع.',
      autoTag: 'تلقائي',       isoNoAdvice2: 'التوصيات الذكية تظهر بعد رفع تقرير أو الضغط على «قارن بالمعايير». النسبة أعلاه محسوبة من بياناتك.',
      allStrong: 'كل المعايير فوق 80% — حافظ على الأدلة محدّثة.',
      uploadTitle: 'رفع تقرير PDF', uploadHint: 'PDF أو TXT أو CSV — يُقرأ ويُملأ وحده', uploadReading: 'جارٍ قراءة التقرير…',
      uploadOk: 'تمت إضافة نتائج التقرير إلى اللوحة.', uploadFail: 'تعذّرت قراءة هذا التقرير.',
      qaKicker: 'QUALITY ANALYTICS', qaTitle: 'لوحة تحليل الجودة', qaCompare: 'قارن بالمعايير',
      qaGauge: 'تطبيق ISO 19011', qaRadar: 'المعايير السبعة', qaBars: 'المؤشرات مقابل الهدف',
      qaMatrix: 'مصفوفة المخاطر', qaNoData: 'أرفق ملفًا في المحادثة ليبدأ التحليل.', qaEmpty: 'لا بيانات',
      cmpKicker: 'AI GAP ANALYSIS · ISO 19011', cmpTitle: 'مقارنة النتائج بالمعايير المطلوبة',
      cmpNoData: 'اضغط «قارن بالمعايير» ليقارن الذكاء الاصطناعي نتائجك بما يطلبه ISO 19011.',
      cmpRun: 'جارٍ المقارنة مع المعايير…', cmpError: 'تعذّرت المقارنة. حاول مرة أخرى.',
      cmpRequired: 'المطلوب', cmpCurrent: 'النتيجة الحالية', cmpGap: 'الفجوة', cmpScore: 'الدرجة',
      cmpPriorities: 'أولويات التحسين', cmpImpact: 'الأثر', cmpAt: 'آخر مقارنة',
      cmpNotEnough: 'سجّل بيانات أو ارفع ملفًا قبل المقارنة.',
      cmpSummary: 'الخلاصة', cmpCriteria: 'مقارنة كل معيار',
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
      signedRole: 'Current role', navOverview: 'Overview', navAccount: 'Account info', navSubscription: 'Subscription', dashTitle: 'Dashboard',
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
      isoC1: 'Audit programme', isoC2: 'Audit execution', isoC3: 'Auditor competence', isoC4: 'Objective evidence',
      stepsTitle: 'Steps to raise the score, per criterion',
      guide1: 'Adopt an audit programme with scope, criteria and dates, and record it.',
      guide2: 'Run the audit sessions and record the findings and nonconformities.',
      guide3: 'Record the audit team competence and its approval.',
      guide4: 'Add objective evidence for each requirement and tick its evidence check.',
      guide5: 'Add indicators with a value and a target so completion can be scored.',
      guide6: 'Upload the audit report or press “Compare with criteria” to record the analysis.',
      guide7: 'Close corrective actions after you verify their effectiveness.',
      isoC5: 'Findings and conclusions', isoC6: 'Audit report', isoC7: 'Action follow-up',
      rqProgramme: '5.4 Audit programme', rqObjectives: '5.2 Audit objectives and scope', rqCompetence: '7 Auditor competence',
      rqEvidence: '6.4 Objective evidence', rqFindings: '6.5 Findings and nonconformity', rqReport: '6.6 Audit report',
      rqFollowup: '6.7 Action follow-up', rqRisk: '6.1 Risks and opportunities', rqSatisfaction: '8.2 Beneficiary satisfaction', rqKpi: '9.1 Performance indicators',
      isoAutoTitle: 'ISO 19011 requirements are created and scored automatically',
      isoAutoNote: 'The checklist builds itself from ISO 19011 and the evidence marks and application level update after each entry or uploaded report.',
      autoTag: 'automatic', isoNoAdvice2: 'Smart recommendations appear after you upload a report or press “Compare with the criteria”. The level above comes from your data.',
      allStrong: 'Every criterion is above 80% — keep your evidence current.',
      uploadTitle: 'Upload a PDF report', uploadHint: 'PDF, TXT or CSV — read and filled automatically', uploadReading: 'Reading the report…',
      uploadOk: 'The report results were added to the board.', uploadFail: 'Could not read that report.',
      qaKicker: 'QUALITY ANALYTICS', qaTitle: 'Quality analytics board', qaCompare: 'Compare with the criteria',
      qaGauge: 'ISO 19011 application', qaRadar: 'The seven criteria', qaBars: 'Indicators vs target',
      qaMatrix: 'Risk matrix', qaNoData: 'Attach a file in the chat to start the analysis.', qaEmpty: 'No data',
      cmpKicker: 'AI GAP ANALYSIS · ISO 19011', cmpTitle: 'Results vs the required criteria',
      cmpNoData: 'Press “Compare with the criteria” and the AI compares your results with what ISO 19011 requires.',
      cmpRun: 'Comparing with the criteria…', cmpError: 'Comparison failed. Try again.',
      cmpRequired: 'Required', cmpCurrent: 'Current result', cmpGap: 'Gap', cmpScore: 'Score',
      cmpPriorities: 'Improvement priorities', cmpImpact: 'Impact', cmpAt: 'Last comparison',
      cmpNotEnough: 'Record data or upload a file before comparing.',
      cmpSummary: 'Summary', cmpCriteria: 'Criterion by criterion',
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
    fr: {
      signedRole: 'Rôle actuel', navOverview: 'Vue d’ensemble', navAccount: 'Compte', navSubscription: 'Abonnement', dashTitle: 'Tableau de bord',
      navAi: 'Analyse IA', logout: 'Déconnexion', crumb: 'UNIQUAL · ESPACE', site: 'Site',
      navQuality: 'Qualité', qualityKicker: 'ISO 21001 · CŒUR QUALITÉ', qualityTitle: 'Gestion de la qualité',
      qualitySub: 'Enregistrez vos indicateurs, la satisfaction, les risques et les actions — tout est sauvegardé dans votre compte.',
      qualityAutoTitle: 'Rempli automatiquement par l’IA',
      qualityAutoNote: 'Aucune saisie manuelle : joignez un fichier (PDF, DOCX ou CSV) dans la conversation, l’assistant le lit et ajoute ici les indicateurs, notes, risques et actions.',
      qualityAutoBtn: 'Joindre un fichier', manualToggle: 'Saisie manuelle', aiFilled: 'Depuis l’IA',
      exportReport: 'Exporter le rapport', qcSurvey: 'ANALYSE ENQUÊTE', satisfactionTitle: 'Satisfaction des bénéficiaires',
      satStudents: 'Étudiants', satFaculty: 'Enseignants', satStaff: 'Personnel', satBenef: 'Bénéficiaires', satNotePh: 'Note courte (facultatif)',
      add: 'Ajouter', qcKpi: 'INDICATEUR', indicatorsTitle: 'Indicateurs de performance',
      kpiNamePh: 'Nom de l’indicateur', kpiValuePh: 'Valeur', kpiTargetPh: 'Cible',
      qcCapa: 'ACTIONS CORRECTIVES', actionsTitle: 'Non-conformités et actions', actionPh: 'Décrivez la non-conformité ou l’action',
      stOpen: 'Ouverte', stProgress: 'En cours', stClosed: 'Close', qcRisk: 'GESTION DES RISQUES', risksTitle: 'Risques et opportunités',
      riskPh: 'Description du risque', low: 'Faible', mid: 'Moyen', high: 'Élevé', qcEvidence: 'PREUVES',
      coverageTitle2: 'Couverture des exigences et preuves', reqPh: 'Exigence ou article (ex. 8.2)',
      coverageText: 'Couverture', noSat: 'Aucune évaluation.', noKpi: 'Aucun indicateur.',
      isoTitle: 'Recommandations ISO 19011', isoKicker: 'AUDIT · ISO 19011', isoApply: 'Niveau d’application',
      isoNoAdvice: 'Aucune recommandation. Joignez un fichier pour que l’assistant l’analyse.',
      isoC1: 'Programme d’audit', isoC2: 'Réalisation de l’audit', isoC3: 'Compétence des auditeurs', isoC4: 'Preuves objectives',
      stepsTitle: 'Étapes pour augmenter le score, par critère',
      guide1: 'Adoptez un programme d’audit avec périmètre, critères et dates, et enregistrez-le.',
      guide2: 'Menez les séances d’audit et notez les constats et non-conformités.',
      guide3: 'Enregistrez les compétences de l’équipe d’audit et son approbation.',
      guide4: 'Ajoutez une preuve objective pour chaque exigence et cochez sa case.',
      guide5: 'Ajoutez des indicateurs avec une valeur et une cible.',
      guide6: 'Importez le rapport d’audit ou cliquez sur « Comparer aux critères ».',
      guide7: 'Clôturez les actions correctives après vérification de leur efficacité.',
      isoC5: 'Constats et conclusions', isoC6: 'Rapport d’audit', isoC7: 'Suivi des actions',
      rqProgramme: '5.4 Programme d’audit', rqObjectives: '5.2 Objectifs et périmètre', rqCompetence: '7 Compétence des auditeurs',
      rqEvidence: '6.4 Preuves objectives', rqFindings: '6.5 Constats et non-conformités', rqReport: '6.6 Rapport d’audit',
      rqFollowup: '6.7 Suivi des actions', rqRisk: '6.1 Risques et opportunités', rqSatisfaction: '8.2 Satisfaction', rqKpi: '9.1 Indicateurs',
      isoAutoTitle: 'Les exigences ISO 19011 sont créées et notées automatiquement',
      isoAutoNote: 'La liste se construit seule depuis ISO 19011 ; les preuves et le niveau d’application se mettent à jour après chaque saisie ou rapport.',
      autoTag: 'automatique', isoNoAdvice2: 'Les recommandations arrivent après un rapport ou « Comparer aux critères ». Le niveau ci-dessus vient de vos données.',
      allStrong: 'Tous les critères sont au-dessus de 80 % — gardez les preuves à jour.',
      uploadTitle: 'Importer un rapport PDF', uploadHint: 'PDF, TXT ou CSV — lu et rempli automatiquement', uploadReading: 'Lecture du rapport…',
      uploadOk: 'Les résultats du rapport sont ajoutés au tableau.', uploadFail: 'Impossible de lire ce rapport.',
      isoCriteria: 'Évaluation des critères d’audit', isoRecs: 'Recommandations d’amélioration',
      lvlStrong: 'Appliqué', lvlPartial: 'Partiel', lvlMissing: 'Absent',
      prioHigh: 'Élevée', prioMedium: 'Moyenne', prioLow: 'Faible', priority: 'Priorité',
      noAction: 'Aucun cas ouvert.', noRisk: 'Aucun risque.', noReq: 'Ajoutez des exigences.',
      satAvg: 'Note moyenne', satCount: 'évaluations', satNone: '—', evidence: 'Preuve', noEvidence: 'Preuve manquante',
      kOpenActions: 'Actions ouvertes', kRisk: 'Risque maximal', kCoverage: 'Couverture des preuves', kSat: 'Satisfaction',
      deleteBtn: 'Supprimer', qualityEvent: 'Enregistrement qualité', exportEmpty: 'Rien à exporter.',
      exportFile: 'rapport-uniqual', reportTitle: 'Rapport de compte UniQual AI',
      needRating: 'Choisissez d’abord une note de 1 à 5.', needTitle: 'Entrez une courte description.', needValue: 'Entrez une valeur et une cible.',
      saved: 'Enregistré',
      heroSub: 'Chaque chiffre vient de votre usage réel de ce compte.',
      planLabel: 'Formule actuelle', messagesLabel: 'Vos messages',
      weekKicker: '7 DERNIERS JOURS', activityTitle: 'Votre semaine', recentKicker: 'HISTORIQUE', recentTitle: 'Activité récente',
      accountKicker: 'COMPTE', accountTitle: 'Informations du compte', localOnly: 'Local',
      accountNote: 'Le mot de passe est stocké en SHA-256 avec un sel ; les données restent dans ce navigateur.',
      subKicker: 'ABONNEMENT', subTitle: 'Abonnement et usage',
      payLockedTitle: 'Paiement indisponible', payLockedSub: 'Les formules sont montrées à titre d’aperçu.',
      freeUsage: 'Usage de la formule gratuite',
      aiKicker: 'UNIQUAL AI · DIRECT', aiTitle: 'Analyse IA de votre usage', aiSub: 'Basée sur vos chiffres réels.',
      aiOnline: 'En ligne', aiOffline: 'Hors ligne', chipSummary: 'Lire mon usage', chipQuality: 'Améliorer mes preuves', chipPlan: 'Plan d’une semaine',
      aiLabel: 'Demandez sur votre compte', aiPh: 'Question sur votre usage…', aiSend: 'Demander',
      footNote: 'Statistiques locales · seuls les messages partent du navigateur',
      greeting: 'Bonjour, {name}', roleFallback: 'Membre',
      kMsg: 'Messages envoyés', kReplies: 'Réponses', kFiles: 'Fichiers lus', kDays: 'Jours actifs',
      dayOne: 'événements',
      noActivity: 'Aucune activité. Lancez une conversation depuis l’accueil.',
      accName: 'Nom complet', accEmail: 'E-mail', accRole: 'Type de compte', accOrg: 'Institution / faculté',
      accCreated: 'Créé le', accSession: 'Session', accStorage: 'Stockage', accSecurity: 'Protection',
      activeNow: 'Active', browserLocal: 'localStorage · ce navigateur', hashed: 'SHA-256 + sel',
      planFree: 'Gratuit', planPro: 'Pro', planInst: 'Institution', perMonth: '/ mois', custom: 'Sur devis',
      currentPlan: 'Formule actuelle', choosePlan: 'S’abonner', locked: 'Paiement fermé',
      featFree1: '40 messages par mois', featFree2: '3 fichiers par mois', featFree3: 'Moteur local + IA',
      featPro1: '500 messages par mois', featPro2: '25 fichiers jusqu’à 12 Mo', featPro3: 'Analyse PDF et DOCX', featPro4: 'Contexte plus long',
      featInst1: 'Messages illimités', featInst2: 'Équipes et rôles', featInst3: 'Rapports d’usage', featInst4: 'Support prioritaire',
      payModalTitle: 'Paiement fermé', payModalSub: 'Le paiement ouvrira dans une prochaine version.',
      payModalBtn: 'Compris', mostPopular: 'Le plus choisi',
      eventFile: 'Fichier', eventMsg: 'Message', eventReply: 'Réponse', agoNow: 'maintenant', agoMin: 'il y a {n} min', agoHour: 'il y a {n} h', agoDay: 'il y a {n} j',
      aiThinking: 'Lecture de vos chiffres…', aiError: 'IA injoignable. Réessayez.',
      promptSummary: 'Analyse mon usage UniQual AI en 3 points : messages {m}, réponses {r}, fichiers {f}, jours actifs {d}.',
      promptQuality: 'J’ai {f} fichiers et {m} messages. Donne 4 étapes pour améliorer mes preuves.',
      promptPlan7: 'Propose un plan d’une semaine de 5 tâches, avec {m} messages et {f} fichiers.',
      qaKicker: 'ANALYSE QUALITÉ', qaTitle: 'Tableau d’analyse qualité', qaCompare: 'Comparer aux critères',
      qaGauge: 'Application ISO 19011', qaRadar: 'Les sept critères', qaBars: 'Indicateurs vs cible',
      qaMatrix: 'Matrice des risques', qaNoData: 'Joignez un fichier pour lancer l’analyse.', qaEmpty: 'Aucune donnée',
      cmpKicker: 'ANALYSE D’ÉCARTS · ISO 19011', cmpTitle: 'Résultats vs critères exigés',
      cmpNoData: 'Appuyez sur « Comparer aux critères » : l’IA compare vos résultats à ce qu’exige ISO 19011.',
      cmpRun: 'Comparaison avec les critères…', cmpError: 'Échec de la comparaison. Réessayez.',
      cmpRequired: 'Exigé', cmpCurrent: 'Résultat actuel', cmpGap: 'Écart', cmpScore: 'Score',
      cmpPriorities: 'Priorités d’amélioration', cmpImpact: 'Impact', cmpAt: 'Dernière comparaison',
      cmpNotEnough: 'Enregistrez des données avant de comparer.',
      cmpSummary: 'Synthèse', cmpCriteria: 'Critère par critère',
    },
  };

  const PLANS = [
    { id: 'free', name: L('مجاني', 'Free', 'Gratuit'), price: L('0 دج', '0 DZD', '0 DZD'), period: 'month', featured: false,
      features: [L('40 رسالة شهريًا', '40 messages per month', '40 messages par mois'), L('حتى 3 ملفات شهريًا', 'Up to 3 files per month', '3 fichiers par mois'), L('محرك الجواب المحلي والذكي', 'Local + smart answer engine', 'Moteur local + IA')] },
    { id: 'pro', name: L('احترافي', 'Pro', 'Pro'), price: L('1,200 دج', '1,200 DZD', '1 200 DZD'), period: 'month', featured: true,
      features: [L('500 رسالة شهريًا', '500 messages per month', '500 messages par mois'), L('25 ملفًا حتى 12MB', '25 files up to 12MB', '25 fichiers jusqu’à 12 Mo'), L('تحليل PDF و DOCX', 'PDF & DOCX analysis', 'Analyse PDF et DOCX'), L('سياق أطول للمحادثة', 'Longer chat context', 'Contexte plus long')] },
    { id: 'institution', name: L('مؤسسي', 'Institution', 'Institution'), price: L('حسب الطلب', 'On request', 'Sur devis'), period: 'custom', featured: false,
      features: [L('رسائل غير محدودة', 'Unlimited messages', 'Messages illimités'), L('فرق وأدوار متعددة', 'Multiple teams and roles', 'Équipes et rôles'), L('تقارير استخدام', 'Usage reports', 'Rapports d’usage'), L('دعم ذو أولوية', 'Priority support', 'Support prioritaire')] },
  ];

  /* ---------------- helpers ---------------- */
  const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase() || 'U';
  const dayKey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const lastDays = () => {
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      out.push({ key: dayKey(d), label: (lang === 'en' ? ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'] : lang === 'fr' ? ['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'] : ['أحد','إثن','ثلا','أرب','خمي','جمع','سبت'])[d.getDay()], n: (u.days && u.days[dayKey(d)]) || 0 });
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
    return `<svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
      <polygon points="0,32 ${pts} 100,32" fill="currentColor" opacity="0.12"/>
      <polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
    </svg>`;
  };

  /* ---------------- render ---------------- */
  const renderIdentity = () => {
    const name = session.name || session.email || '';
    $('#dashGreeting').textContent = t('dashTitle');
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
      if (!d.n) fill.classList.add('is-zero');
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
      [t('accCreated'), userRecord.createdAt ? new Date(userRecord.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-GB') : '—'],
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
      main.append(check, mkEl('span', 'qc-title', item.key ? t(item.key) : item.name));
      if (item.auto) { const autoTag = mkEl('span', 'qc-src', t('autoTag')); main.appendChild(autoTag); }
      const reqTag = aiTag(item);
      if (reqTag) main.appendChild(reqTag);
      li.append(main, delBtn('reqs', item.id));
      reqList.appendChild(li);
    });
  };

  const autoEval = () => (window.UQISO ? window.UQISO.evaluate(Q) : { application: 0, criteria: [] });
  const lvlKey = (level) => (level === 'strong' ? 'lvlStrong' : level === 'partial' ? 'lvlPartial' : 'lvlMissing');

  const renderAdvice = () => {
    const box = $('#isoBody');
    if (!box) return;
    box.textContent = '';
    const ev = autoEval();
    const pct = Math.max(0, Math.min(100, Math.round(Number(ev.application) || 0)));
    const line = mkEl('div', 'coverage-line');
    line.append(mkEl('span', '', `${t('isoApply')} · ${t('autoTag')}`), mkEl('strong', '', pct + '%'));
    const bar = mkEl('div', 'pp-bar');
    const fill = mkEl('i', '');
    fill.style.width = pct + '%';
    bar.appendChild(fill);
    box.append(line, bar);

    box.appendChild(mkEl('span', 'mono qc-sub', t('isoCriteria')));
    const ul = mkEl('ul', 'qc-list');
    (ev.criteria || []).forEach((c) => {
      const li = mkEl('li', 'qc-item qc-block');
      const head = mkEl('div', 'qc-item-head');
      head.append(
        mkEl('span', 'qc-title', t(c.key)),
        mkEl('span', 'qc-risk r-' + (c.level === 'strong' ? 'low' : c.level === 'partial' ? 'mid' : 'high'), `${t(lvlKey(c.level))} · ${c.score}%`)
      );
      li.appendChild(head);
      ul.appendChild(li);
    });
    box.appendChild(ul);

    /* Steps to raise the score: one step for each criterion below 80%. */
    const weak = (ev.criteria || []).filter((c) => Number(c.score) < 80).sort((a, b) => a.score - b.score);
    box.appendChild(mkEl('span', 'mono qc-sub', t('stepsTitle')));
    if (!weak.length) {
      box.appendChild(mkEl('p', 'qc-empty', t('allStrong')));
    } else {
      const steps = mkEl('ol', 'qc-list qc-steps');
      weak.forEach((c) => {
        const li = mkEl('li', 'qc-item qc-step');
        const num = String(c.key).replace('isoC', '');
        const head = mkEl('div', 'qc-item-head');
        head.append(
          mkEl('span', 'qc-step-pct', Math.round(Number(c.score) || 0) + '%'),
          mkEl('strong', 'qc-title', t(c.key))
        );
        li.append(head, mkEl('span', 'qc-note', t('guide' + num)));
        steps.appendChild(li);
      });
      box.appendChild(steps);
    }

    const adv = Q.advice && Array.isArray(Q.advice.recommendations) ? Q.advice : null;
    box.appendChild(mkEl('span', 'mono qc-sub', t('isoRecs')));
    if (!adv || !adv.recommendations.length) {
      box.appendChild(mkEl('p', 'qc-empty', t('isoNoAdvice2')));
      return;
    }
    const recs = mkEl('ul', 'qc-list');
    sortByPriority(adv.recommendations).forEach((r, i) => {
      const li = mkEl('li', 'qc-item qc-block rec-' + (r.priority || 'medium'));
      const head = mkEl('div', 'qc-item-head');
      head.append(
        mkEl('span', 'rec-rank', String(i + 1)),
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

  /* ---------------- charts: gauge, radar, KPI bars, risk matrix ---------------- */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs) => {
    const node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach((k) => node.setAttribute(k, attrs[k]));
    return node;
  };
  const emptyChart = (box) => {
    box.textContent = '';
    box.appendChild(mkEl('p', 'qc-empty', t(Q.advice || Q.compare ? 'qaEmpty' : 'qaNoData')));
  };
  const levelScore = { strong: 100, partial: 60, missing: 0 };
  const scoreColor = (v) => (v >= 70 ? '#2ee6c5' : v >= 40 ? '#f0b429' : '#f26d6d');

  /* Compact score cards above the charts: every percentage at a glance. */
  const renderScores = () => {
    const box = $('#qualScores');
    if (!box) return;
    box.textContent = '';
    const ev = autoEval();
    const idx = window.UQISO ? window.UQISO.indices(Q) : { coverage: 0, satScore: 0, closure: 0 };
    const items = [
      [t('isoApply'), Math.round(Number(ev.application) || 0)],
      [t('kCoverage'), Math.round(Number(idx.coverage) || 0)],
      [t('kSat'), Math.round(Number(idx.satScore) || 0)],
      [t('isoC7'), Math.round(Number(idx.closure) || 0)],
    ];
    items.forEach(([label, v]) => {
      const card = mkEl('div', 'score-card');
      const top = mkEl('div', 'score-top');
      top.append(mkEl('span', 'score-label', label), mkEl('span', 'score-val', v + '%'));
      const track = mkEl('div', 'score-track');
      const fill = mkEl('i', '');
      fill.style.width = Math.max(2, v) + '%';
      fill.style.background = scoreColor(v);
      track.appendChild(fill);
      card.append(top, track);
      box.appendChild(card);
    });
  };

  const drawGauge = () => {
    const box = $('#qaGauge');
    if (!box) return;
    box.textContent = '';
    const pct = Math.max(0, Math.min(100, Math.round(Number(autoEval().application) || 0)));
    const r = 52;
    const c = 2 * Math.PI * r;
    const svg = svgEl('svg', { viewBox: '0 0 140 140', role: 'img', 'aria-label': pct + '%' });
    const defs = svgEl('defs');
    const grad = svgEl('linearGradient', { id: 'uqGaugeGrad', x1: '0', y1: '0', x2: '1', y2: '1' });
    grad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': scoreColor(pct) }));
    grad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#2ee6c5' }));
    defs.appendChild(grad);
    svg.appendChild(defs);
    svg.appendChild(svgEl('circle', { cx: 70, cy: 70, r, fill: 'none', stroke: 'rgba(148,163,184,0.18)', 'stroke-width': 13 }));
    svg.appendChild(svgEl('circle', {
      cx: 70, cy: 70, r, fill: 'none', stroke: 'url(#uqGaugeGrad)', 'stroke-width': 13,
      'stroke-linecap': 'round', 'stroke-dasharray': `${(pct / 100) * c} ${c}`,
      transform: 'rotate(-90 70 70)',
    }));
    const label = svgEl('text', { x: 70, y: 72, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 700, fill: 'currentColor' });
    label.textContent = pct + '%';
    const sub = svgEl('text', { x: 70, y: 92, 'text-anchor': 'middle', 'font-size': 10, fill: 'currentColor', opacity: 0.62 });
    sub.textContent = t(pct >= 80 ? 'lvlStrong' : pct >= 40 ? 'lvlPartial' : 'lvlMissing');
    svg.append(label, sub);
    box.appendChild(svg);
  };

  /* The radar uses the same automatic scores as the gauge, so the numbers agree. */
  const criteriaScores = () => (autoEval().criteria || []).map((c) => ({ key: c.key, name: t(c.key), score: c.score }));

  const drawRadar = () => {
    const box = $('#qaRadar');
    if (!box) return;
    box.textContent = '';
    const items = criteriaScores();
    if (items.length < 3) return emptyChart(box);
    const size = 220;
    const cx = size / 2;
    const cy = size / 2;
    const radius = 76;
    const n = items.length;
    const pt = (i, ratio) => {
      const a = (Math.PI * 2 * i) / n - Math.PI / 2;
      return [cx + Math.cos(a) * radius * ratio, cy + Math.sin(a) * radius * ratio];
    };
    const svg = svgEl('svg', { viewBox: `0 0 ${size} ${size}`, role: 'img', 'aria-label': t('qaRadar') });
    [0.25, 0.5, 0.75, 1].forEach((ratio) => {
      const pts = Array.from({ length: n }, (_, i) => pt(i, ratio).join(',')).join(' ');
      svg.appendChild(svgEl('polygon', { points: pts, fill: 'none', stroke: 'rgba(148,163,184,0.22)', 'stroke-width': 1 }));
    });
    const points = items.map((it, i) => pt(i, Math.max(0.05, it.score / 100)).join(',')).join(' ');
    svg.appendChild(svgEl('polygon', { points, fill: 'rgba(46,230,197,0.18)', stroke: '#2ee6c5', 'stroke-width': 2 }));
    items.forEach((it, i) => {
      const [x, y] = pt(i, Math.max(0.05, it.score / 100));
      svg.appendChild(svgEl('circle', { cx: x, cy: y, r: 3, fill: scoreColor(it.score) }));
      const [lx, ly] = pt(i, 1.34);
      const label = svgEl('text', { x: lx, y: ly - 3, 'font-size': 8, fill: 'currentColor', opacity: 0.8, 'text-anchor': 'middle' });
      label.textContent = it.name.length > 16 ? it.name.slice(0, 15) + '…' : it.name;
      const pctLabel = svgEl('text', { x: lx, y: ly + 7, 'font-size': 8, 'font-weight': 600, fill: 'currentColor', 'text-anchor': 'middle' });
      pctLabel.textContent = Math.round(it.score) + '%';
      svg.append(label, pctLabel);
    });
    box.appendChild(svg);
  };

  const drawKpiBars = () => {
    const box = $('#qaBars');
    if (!box) return;
    box.textContent = '';
    if (!Q.kpis.length) return emptyChart(box);
    Q.kpis.slice(0, 6).forEach((k) => {
      const pct = k.target > 0 ? Math.max(0, Math.min(100, Math.round((k.value / k.target) * 100))) : 0;
      const row = mkEl('div', 'qa-bar-row');
      const head = mkEl('div', 'qa-bar-head');
      head.append(mkEl('span', 'qa-bar-name', k.name), mkEl('span', 'qa-bar-val', `${k.value} / ${k.target}`));
      const track = mkEl('div', 'qa-bar-track');
      const fill = mkEl('i', '');
      fill.style.width = pct + '%';
      fill.style.background = scoreColor(pct);
      track.appendChild(fill);
      row.append(head, track);
      box.appendChild(row);
    });
  };

  const drawRiskMatrix = () => {
    const box = $('#qaMatrix');
    if (!box) return;
    box.textContent = '';
    if (!Q.risks.length) return emptyChart(box);
    const grid = mkEl('div', 'qa-mx');
    for (let impact = 5; impact >= 1; impact -= 2) {
      for (let prob = 1; prob <= 5; prob += 2) {
        const cell = mkEl('div', 'qa-mx-cell');
        const score = prob * impact;
        cell.style.setProperty('--tone', score >= 15 ? '#f26d6d' : score >= 7 ? '#f0b429' : '#2ee6c5');
        cell.style.opacity = score >= 15 ? '0.28' : score >= 7 ? '0.18' : '0.1';
        const hits = Q.risks.filter((r) => Number(r.prob) === prob && Number(r.impact) === impact);
        hits.slice(0, 3).forEach((r) => {
          const dot = mkEl('span', 'qa-mx-dot', '');
          dot.title = `${r.title} · ${score}/25`;
          cell.appendChild(dot);
        });
        if (hits.length > 3) cell.appendChild(mkEl('span', 'qa-mx-more', '+' + (hits.length - 3)));
        grid.appendChild(cell);
      }
    }
    const axes = mkEl('div', 'qa-mx-axes');
    axes.innerHTML = `<span>${t('riskPh')}</span><span>P → I</span>`;
    box.append(grid, axes);
  };

  const renderAnalytics = () => {
    renderScores();
    drawGauge();
    drawRadar();
    drawKpiBars();
    drawRiskMatrix();
  };

  /* ---------------- AI comparison: results vs required criteria ---------------- */
  const prLevel = (level) => t(level === 'strong' ? 'lvlStrong' : level === 'partial' ? 'lvlPartial' : 'lvlMissing');
  const priorityRank = { high: 0, medium: 1, low: 2 };
  const sortByPriority = (list) => (Array.isArray(list) ? list.slice() : []).sort((a, b) => (priorityRank[a && a.priority] ?? 1) - (priorityRank[b && b.priority] ?? 1));

  const cmpBusy = { value: false };
  const renderCompare = () => {
    const box = $('#cmpBody');
    if (!box) return;
    box.textContent = '';
    const cmp = Q.compare;
    if (!cmp || !Array.isArray(cmp.criteria) || !cmp.criteria.length) {
      box.appendChild(mkEl('p', 'qc-empty', t('cmpNoData')));
      return;
    }
    const line = mkEl('div', 'coverage-line');
    line.append(mkEl('span', '', t('isoApply')), mkEl('strong', '', Math.round(Number(cmp.application) || 0) + '%'));
    const bar = mkEl('div', 'pp-bar');
    const fill = mkEl('i', '');
    fill.style.width = Math.max(0, Math.min(100, Number(cmp.application) || 0)) + '%';
    bar.appendChild(fill);
    box.append(line, bar);
    if (cmp.summary) box.appendChild(mkEl('p', 'cmp-summary', cmp.summary));

    box.appendChild(mkEl('span', 'mono qc-sub', t('cmpCriteria')));
    const wrap = mkEl('div', 'cmp-table-wrap');
    const table = mkEl('table', 'cmp-table');
    const thead = mkEl('thead');
    const hr = mkEl('tr');
    [t('cmpCriteria'), t('cmpRequired'), t('cmpCurrent'), t('cmpGap'), t('cmpScore')].forEach((h) => hr.appendChild(mkEl('th', '', h)));
    thead.appendChild(hr);
    const tbody = mkEl('tbody');
    cmp.criteria.forEach((c) => {
      const row = mkEl('tr');
      const name = mkEl('td');
      name.append(mkEl('strong', 'qc-title', c.name), mkEl('span', 'qc-risk r-' + (c.level === 'strong' ? 'low' : c.level === 'partial' ? 'mid' : 'high'), prLevel(c.level)));
      row.appendChild(name);
      row.appendChild(mkEl('td', '', c.required || '—'));
      row.appendChild(mkEl('td', '', c.current || '—'));
      row.appendChild(mkEl('td', '', c.gap || '—'));
      const sc = mkEl('td');
      const bar2 = mkEl('div', 'cmp-score-bar');
      const f2 = mkEl('i', '');
      f2.style.width = Math.max(0, Math.min(100, Number(c.score) || 0)) + '%';
      f2.style.background = scoreColor(Number(c.score) || 0);
      bar2.appendChild(f2);
      sc.append(mkEl('span', 'mono', (Number(c.score) || 0) + '%'), bar2);
      row.appendChild(sc);
      tbody.appendChild(row);
    });
    table.append(thead, tbody);
    wrap.appendChild(table);
    box.appendChild(wrap);

    if (Array.isArray(cmp.priorities) && cmp.priorities.length) {
      box.appendChild(mkEl('span', 'mono qc-sub', t('cmpPriorities')));
      const ul = mkEl('ul', 'cmp-prios');
      sortByPriority(cmp.priorities).forEach((p, i) => {
        const li = mkEl('li', 'cmp-prio p-' + (p.priority || 'medium'));
        const head = mkEl('div', 'cmp-prio-head');
        head.append(
          mkEl('span', 'cmp-rank', String(i + 1)),
          mkEl('span', 'qc-title', p.title),
          mkEl('span', 'qc-risk ' + (p.priority === 'high' ? 'r-high' : p.priority === 'low' ? 'r-low' : 'r-mid'), t(p.priority === 'high' ? 'prioHigh' : p.priority === 'low' ? 'prioLow' : 'prioMedium'))
        );
        li.appendChild(head);
        if (p.criterion) li.appendChild(mkEl('span', 'qc-meta', p.criterion));
        if (p.why) li.appendChild(mkEl('span', 'qc-note', p.why));
        if (p.impact) li.appendChild(mkEl('span', 'qc-meta', `${t('cmpImpact')}: ${p.impact}`));
        ul.appendChild(li);
      });
      box.appendChild(ul);
    }
    if (cmp.generatedAt) {
      const when = new Date(cmp.generatedAt);
      box.appendChild(mkEl('p', 'cmp-at', `${t('cmpAt')}: ${when.toLocaleString(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-GB')}`));
    }
  };

  const askCompare = async () => {
    if (cmpBusy.value) return;
    const hasData = ['sat', 'kpis', 'actions', 'risks', 'reqs'].some((k) => Array.isArray(Q[k]) && Q[k].length);
    if (!hasData) return showToast(t('cmpNotEnough'));
    cmpBusy.value = true;
    const btn = $('#compareBtn');
    if (btn) { btn.disabled = true; btn.textContent = t('cmpRun'); }
    const box = $('#cmpBody');
    if (box) { box.textContent = ''; box.appendChild(mkEl('p', 'qc-empty', t('cmpRun'))); }
    try {
      const res = await fetch('/api/ai-compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          quality: {
            sat: Q.sat, kpis: Q.kpis, actions: Q.actions, risks: Q.risks, reqs: Q.reqs,
            advice: Q.advice ? { criteria: Q.advice.criteria } : null,
          },
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json || !json.data) throw new Error('bad');
      Q.compare = json.data;
      saveQuality();
      renderCompare();
      renderAnalytics();
    } catch (e) {
      if (box) { box.textContent = ''; box.appendChild(mkEl('p', 'qc-empty', t('cmpError'))); }
    } finally {
      cmpBusy.value = false;
      if (btn) { btn.disabled = false; btn.textContent = t('qaCompare'); }
    }
  };

  const renderStatic = () => {
    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('#langCode').textContent = lang === 'ar' ? 'EN' : lang === 'en' ? 'FR' : 'ع';
    $('#langBtn').setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : lang === 'en' ? 'Passer au français' : 'التبديل إلى العربية');
    document.title = lang === 'ar' ? 'لوحة التحكم — UniQual AI' : lang === 'fr' ? 'Tableau de bord — UniQual AI' : 'Dashboard — UniQual AI';
    const status = $('#aiStatus');
    status.querySelector('span').textContent = t(status.classList.contains('off') ? 'aiOffline' : 'aiOnline');
  };

  const renderAll = () => {
    if (window.UQISO && window.UQISO.sync(Q)) saveQuality();
    renderScores();
    renderStatic();
    renderIdentity();
    renderKpis();
    renderChart();
    renderActivity();
    renderAccount();
    renderPlans();
    renderQuality();
    renderAdvice();
    renderAnalytics();
    renderCompare();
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
    renderAdvice();
    renderChart();
    renderAnalytics();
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

  const compareBtn = $('#compareBtn');
  if (compareBtn) compareBtn.addEventListener('click', askCompare);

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

  /* ---------------- upload a report (PDF, TXT, CSV) ---------------- */
  const mergeExtract = (data, fileName) => {
    if (!data) return 0;
    const src = String(fileName || '').slice(0, 90);
    const keyOf = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
    let n = 0;

    if (data.satisfaction && data.satisfaction.rating) {
      Q.sat.unshift({
        id: newId(),
        rating: Math.min(5, Math.max(1, Math.round(Number(data.satisfaction.rating)) || 3)),
        audience: ['students', 'faculty', 'staff', 'beneficiaries'].includes(data.satisfaction.audience) ? data.satisfaction.audience : 'students',
        note: String(data.satisfaction.note || '').slice(0, 90), src, ts: Date.now(),
      });
      n += 1;
    }
    (Array.isArray(data.kpis) ? data.kpis : []).forEach((k) => {
      const name = String(k && k.name || '').trim().slice(0, 60);
      const value = Number(k && k.value);
      if (!name || !Number.isFinite(value)) return;
      const target = Number(k && k.target);
      const found = Q.kpis.find((x) => keyOf(x.name) === keyOf(name));
      if (found) { found.value = value; if (target > 0) found.target = target; found.src = src; }
      else Q.kpis.push({ id: newId(), name, value, target: target > 0 ? target : 100, src });
      n += 1;
    });
    (Array.isArray(data.actions) ? data.actions : []).forEach((a) => {
      const title = String(a && a.title || '').trim().slice(0, 80);
      if (!title) return;
      const status = ['open', 'progress', 'closed'].includes(a && a.status) ? a.status : 'open';
      const found = Q.actions.find((x) => keyOf(x.title) === keyOf(title));
      if (found) { found.status = status; found.src = src; }
      else Q.actions.push({ id: newId(), title, status, src });
      n += 1;
    });
    (Array.isArray(data.risks) ? data.risks : []).forEach((r) => {
      const title = String(r && r.title || '').trim().slice(0, 80);
      if (!title) return;
      const prob = Number(r && r.probability) || 1;
      const impact = Number(r && r.impact) || 1;
      const found = Q.risks.find((x) => keyOf(x.title) === keyOf(title));
      if (found) { found.prob = prob; found.impact = impact; found.src = src; }
      else Q.risks.push({ id: newId(), title, prob, impact, src });
      n += 1;
    });
    (Array.isArray(data.requirements) ? data.requirements : []).forEach((r) => {
      const name = String(r && r.name || '').trim().slice(0, 90);
      if (!name) return;
      const found = Q.reqs.find((x) => !x.key && keyOf(x.name) === keyOf(name));
      if (found) { if (r.evidence) found.evidence = true; found.src = src; }
      else Q.reqs.push({ id: newId(), name, evidence: !!r.evidence, src });
      n += 1;
    });
    if (data.advice && ((Array.isArray(data.advice.recommendations) && data.advice.recommendations.length) || (Array.isArray(data.advice.criteria) && data.advice.criteria.length))) {
      Q.advice = {
        application: Math.max(0, Math.min(100, Math.round(Number(data.advice.application) || 0))),
        criteria: (Array.isArray(data.advice.criteria) ? data.advice.criteria : []).map((c) => ({
          name: String(c && c.name || '').slice(0, 60),
          level: ['strong', 'partial', 'missing'].includes(c && c.level) ? c.level : 'missing',
          note: String(c && c.note || '').slice(0, 120),
        })).filter((c) => c.name),
        recommendations: (Array.isArray(data.advice.recommendations) ? data.advice.recommendations : []).map((r) => ({
          title: String(r && r.title || '').slice(0, 90),
          why: String(r && r.why || '').slice(0, 140),
          priority: ['high', 'medium', 'low'].includes(r && r.priority) ? r.priority : 'medium',
          criterion: String(r && r.criterion || '').slice(0, 60),
        })).filter((r) => r.title),
        src, ts: Date.now(),
      };
      n += Q.advice.recommendations.length || 1;
    }

    Q.sat = Q.sat.slice(0, 20);
    Q.kpis = Q.kpis.slice(0, 20);
    Q.actions = Q.actions.slice(0, 20);
    Q.risks = Q.risks.slice(0, 20);
    Q.reqs = Q.reqs.slice(0, 60);
    return n;
  };

  const uploadBtn = $('#uploadBtn');
  const uploadFile = $('#uploadFile');
  if (uploadBtn && uploadFile) {
    uploadBtn.addEventListener('click', () => uploadFile.click());
    uploadFile.addEventListener('change', async () => {
      const file = uploadFile.files && uploadFile.files[0];
      uploadFile.value = '';
      if (!file) return;
      if (file.size > 12 * 1024 * 1024) return showToast(t('uploadFail'));
      const label = uploadBtn.textContent;
      uploadBtn.disabled = true;
      uploadBtn.textContent = t('uploadReading');
      try {
        const text = await window.UQISO.read(file);
        if (!text) throw new Error('empty');
        const res = await fetch('/api/ai-extract', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, name: file.name, lang }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json || !json.data) throw new Error('bad');
        const n = mergeExtract(json.data, file.name);
        if (!n) throw new Error('empty');
        commit(`${t('uploadTitle')}: ${file.name}`, 'quality');
        const now = Math.round(Number(autoEval().application) || 0);
        showToast(`${t('uploadOk')} · ${t('isoApply')}: ${now}%`);
      } catch (e) {
        showToast(t('uploadFail'));
      } finally {
        uploadBtn.disabled = false;
        uploadBtn.textContent = label;
      }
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
    Q.compare = fresh.compare && Array.isArray(fresh.compare.criteria) && fresh.compare.criteria.length ? fresh.compare : null;
    renderQuality();
    renderAdvice();
    renderAnalytics();
    renderCompare();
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
    lang = lang === 'ar' ? 'en' : lang === 'en' ? 'fr' : 'ar';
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
