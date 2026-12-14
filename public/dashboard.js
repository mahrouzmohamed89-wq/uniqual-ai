/* ==========================================================================
   UniQual AI — Account dashboard (real local usage, account, subscription)
   ========================================================================== */
(function () {
  'use strict';

  const UQ = window.UQAuth;
  const boot = async () => {
    if (UQ && UQ.loadDbOnly) await UQ.loadDbOnly();
    const dbOnly = !!(UQ && UQ.isDbOnly && UQ.isDbOnly());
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
  const t = (k) => (CHROME[lang] && CHROME[lang][k]) || (UI[lang] && UI[lang][k]) || k;
  const tr = (o) => (o ? o[lang] || o.en || o.ar || '' : '');
  const usageAll = dbOnly ? {} : (() => { try { return JSON.parse(readLS(USAGE_KEY) || '{}'); } catch (e) { return {}; } })();
  const u = usageAll[session.email] || { messages: 0, replies: 0, files: 0, chars: 0, days: {}, events: [] };

  const QUALITY_KEY = 'uq-quality';
  const qualityAll = dbOnly ? {} : (() => { try { return JSON.parse(readLS(QUALITY_KEY) || '{}'); } catch (e) { return {}; } })();
  const Q = qualityAll[session.email] || { sat: [], kpis: [], actions: [], risks: [], reqs: [], advice: null };
  ['sat', 'kpis', 'actions', 'risks', 'reqs'].forEach((k) => { if (!Array.isArray(Q[k])) Q[k] = []; });
  if (Q.advice && !Array.isArray(Q.advice.recommendations)) Q.advice = null;
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  /* The stored copy is read before anything can be written: an empty page
     state must never overwrite the account records. */
  let dbLoaded = false;
  const canSave = () => !dbOnly || dbLoaded;
  const saveQuality = () => {
    if (window.UQISO) window.UQISO.sync(Q);
    qualityAll[session.email] = Q;
    if (!dbOnly) { try { localStorage.setItem(QUALITY_KEY, JSON.stringify(qualityAll)); } catch (e) {} }
    if (UQ && UQ.pushData && canSave()) UQ.pushData('quality', session.email, Q);
  };
  const persistQuality = async () => {
    saveQuality();
    if (!UQ || !UQ.pushData || !canSave()) return false;
    const ok = await UQ.pushData('quality', session.email, Q);
    if (!ok) showToast(t('saveFailed'));
    return ok;
  };
  const logQuality = (label, type) => {
    u.events = [{ t: Date.now(), type: type || 'quality', label: String(label).slice(0, 120) }, ...(u.events || [])].slice(0, 40);
    const day = dayKey(new Date());
    u.days = u.days || {};
    u.days[day] = (u.days[day] || 0) + 1;
    usageAll[session.email] = u;
    if (!dbOnly) { try { localStorage.setItem(USAGE_KEY, JSON.stringify(usageAll)); } catch (e) {} }
    if (UQ && UQ.pushData && canSave()) UQ.pushData('usage', session.email, u);
  };
  const userRecord = ((UQ.getUsers() || []).find((x) => x.email === session.email) || {});
  const currentPlanId = ['free', 'pro', 'enterprise'].includes(userRecord.plan) ? userRecord.plan : 'free';
  const planLabel = (id) => t(id === 'pro' ? 'planPro' : id === 'enterprise' ? 'planInst' : 'planFree');
  const roleMeta = UQ.roleByKey(session.role);
  const roleName = () => (roleMeta ? (roleMeta[lang] || roleMeta.en || roleMeta.ar) : (session.role || t('signedRole')));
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
      uploadTitle: 'رفع تقرير PDF', uploadHint: 'PDF أو DOCX أو TXT أو CSV — يُقرأ ويُملأ وحده', uploadReading: 'جارٍ قراءة التقرير…',
      filesTitle: 'الملفات المحلَّلة', filesCount: 'ملف', filesRecords: 'سجل مستخرج', filesSat: 'تقييم', filesKpi: 'مؤشر', filesReq: 'متطلب', filesAction: 'إجراء', filesRisk: 'خطر',
      uploadOk: 'تمت إضافة نتائج التقرير إلى اللوحة.', uploadFail: 'تعذّرت قراءة هذا التقرير.',
      findingsKicker: 'RESULTS · RISKS · PLAN', findingsTitle: 'النتائج والملاحظات والخطة',
      findingsSub: 'من أحدث ملف: ما توصلت إليه، أسباب المخاطر، الإجراءات والملاحظات، ثم الخطة المقترحة.',
      findingsResults: 'النتائج المتوصل إليها', findingsRisks: 'المخاطر وأسبابها', findingsNotes: 'ملاحظات مهنية', findingsPlan: 'الخطة المقترحة',
      findingsEmpty: 'أرفق ملفًا ليظهر هنا ما توصلت إليه، والمخاطر وأسبابها، والملاحظات، والخطة.',
      findingsWhen: 'المدة', findingsOwner: 'المسؤول', findingsCount: 'المخاطر بأسبابها',
      fdExplain: 'ما معنى هذا الرقم؟',
      fdLegend: 'أخضر: جيد · أصفر: يحتاج متابعة · أحمر: خطر يحتاج تدخلًا',
      fdCoverageShort: 'تغطية الأدلة', fdOpenActions: 'إجراءات مفتوحة',
      fdNotesCount: 'ملاحظات مهنية', fdPlanSteps: 'خطوات الخطة',
      fdTileCoverage: 'متطلبات لها دليل ÷ كل المتطلبات',
      fdTileRisks: 'خطر مسجل من ملفاتك',
      fdTileRisksHigh: '{n} منها مرتفع (15 فأكثر)',
      fdTileActions: 'لم يُغلق أو لم يُتحقق من فعاليته',
      fdTileNotes: 'تعليقات فريق التدقيق',
      fdTilePlan: 'خطوات مرتبة حسب الأولوية',
      fdKpi: 'مؤشر القياس', fdEvidence: 'الدليل',
      fdScoreRule: 'الدرجة = الاحتمال (1–5) × الأثر (1–5)، من 25',
      fdHelpResults: 'هذا القسم يجمع ما استخرجه المساعد من آخر ملف: الخلاصة، وعدد السجلات من كل نوع، ونسبة تغطية الأدلة لكل معيار من معايير ISO 19011. النسبة = عدد المتطلبات التي أمامها دليل ÷ كل المتطلبات.',
      fdHelpSummary: 'الخلاصة جملة واحدة عمّا رُصد في الملف. اقرأها أولًا، ثم انزل إلى المخاطر والملاحظات لترى مصدر كل حكم.',
      fdHelpRisks: 'لكل خطر احتمال (1–5) وأثر (1–5). الدرجة = الاحتمال × الأثر، بحد أقصى 25. من 15 وأعلى: خطر مرتفع يلزمه إجراء فوري. من 7 إلى 14: متوسط يحتاج متابعة. أقل من 7: منخفض يكفي معه المراقبة.',
      fdHelpNotes: 'الملاحظات المهنية هي ما رآه فريق التدقيق: الوصف، والمكان، وما يترتب عليه. تُستخدم كدليل في تقرير التدقيق (ISO 19011 · 6.5).',
      fdHelpPlan: 'الخطة ترتيب زمني للخطوات: ما نفعله، ومن المسؤول، وفي أي مدة، وكيف نقيس النجاح. الخطوات مرتبة من الأعلى أثرًا إلى الأقل.',
      fdRiskMeaning: 'الدرجة {s} من 25 محسوبة من الاحتمال × الأثر؛ راجع «السبب» و«المعالجة» أعلاه.',
      fdMixSat: 'تقييمات الرضا', fdMixKpi: 'مؤشرات الأداء', fdMixActions: 'الإجراءات', fdMixRisks: 'المخاطر', fdMixNotes: 'الملاحظات', fdMixReqs: 'المتطلبات',
      fdCapMix: 'الرسم يبين عدد السجلات من كل نوع. النوع الذي لا يظهر يعني أنه غير مسجل بعد في بياناتك.',
      fdCapCriteria: 'نسبة الأدلة المتوفرة لكل معيار. المتطلب بلا دليل يظهر منخفضًا ويلزمه مستند.',
      fdCapLevels: 'الفئة الأطول هي أولويتك اليوم: عدد المخاطر في كل مستوى خطر.',
      fdRingCoverage: '{d} من {t} متطلبًا لها دليل',
      fdNoSummary: 'لا خلاصة مسجلة بعد.',
      fdNoRisks: 'لا مخاطر مسجلة بعد.',
      fdNoNotes: 'لا ملاحظات مسجلة بعد. ارفع تقرير تدقيق أو اكتب ملاحظة.',
      fdNoPlan: 'لا خطة مقترحة بعد.',
      fdProgress: 'تقدّم الخطة',
      fdPrint: 'طباعة / PDF', fdCopy: 'نسخ الملخص', fdCopied: 'تم نسخ الملخص',
      causeLabel: 'السبب', effectLabel: 'الأثر', treatmentLabel: 'المعالجة', ownerShort: 'المسؤول', dueShort: 'الموعد',
      aiAttach: 'أرفق ملفًا للتحليل', aiAnalysing: 'يقرأ الملف ويحدّث اللوحة…',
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
      saveFailed: 'تعذّر الحفظ في قاعدة البيانات. التغيير محفوظ في هذا الجهاز فقط — أعد المحاولة.',
      heroSub: 'كل رقم هنا مسجّل من استخدامك الفعلي، ومحفوظ في قاعدة البيانات.',
      quickUpload: 'تحليل ملف جديد', quickExport: 'تصدير التقرير', quickCompare: 'قارن بالمعايير', heroRingLabel: 'نسبة التطبيق',
      planLabel: 'خطتك الحالية', messagesLabel: 'رسائلك',
      weekKicker: 'آخر 7 أيام', activityTitle: 'نشاطك هذا الأسبوع', recentKicker: 'السجل', recentTitle: 'أحدث النشاط',
      accountKicker: 'ACCOUNT', accountTitle: 'معلومات الحساب', localOnly: 'MongoDB',
      accountNote: 'كلمة المرور محفوظة كتجزئة SHA-256 مع salt، والحساب وبيانات الجودة محفوظان في قاعدة البيانات ويظهران على كل الأجهزة.',
      subKicker: 'SUBSCRIPTION', subTitle: 'الاشتراك واستخدام المساعد',
      payLockedTitle: 'الدفع غير متاح حاليًا', payLockedSub: 'الاشتراكات معروضة للمعاينة فقط، وسيُفتح الدفع في تحديث قادم.',
      trialTitle: 'التجربة المجانية — الأيام المتبقية: {n}',
      trialSub: 'حسابك مجاني لمدة {d} أيام من تاريخ التسجيل. بعدها يلزم اشتراك، وتفعّله الإدارة بعد الدفع.',
      trialOverTitle: 'انتهت التجربة المجانية',
      trialOverSub: 'الحساب مقفل حتى تُفعّله الإدارة بعد دفع الاشتراك. تواصل مع الإدارة.',
      trialOverBtn: 'عرض الاشتراكات',
      trialPaidTitle: 'اشتراك مفعّل', trialPaidSub: 'فعّلت الإدارة حسابك — شكرًا لاشتراكك.',
      freeUsage: 'استخدامك في الخطة المجانية',
      aiKicker: 'UNIQUAL AI · LIVE', aiTitle: 'تحليل ذكي لاستخدامك', aiSub: 'تحليل مبني على أرقامك الحقيقية: رسائلك، ملفاتك، ونشاطك.',
      aiOnline: 'متصل', aiOffline: 'غير متصل', chipSummary: 'قراءة استخدامي', chipQuality: 'كيف أحسّن جودة أدلتي؟', chipPlan: 'خطة أسبوع',
      aiLabel: 'اسأل عن حسابك', aiPh: 'اسأل عن استخدامك أو خطتك…', aiSend: 'اسأل',
      footNote: 'الإحصاءات محفوظة في قاعدة البيانات · تُرسل رسائل المحادثة فقط للتحليل',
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
      vizKicker: 'VISUAL ANALYTICS', vizTitle: 'لوحة الرسوم البيانية',
      vizSub: 'منحنيات ودوائر ونسب تقرأ حالة الجودة: أين أنت، وما الذي يتغير، وأين الخطر.',
      vzTrend: 'منحنى الرضا عبر الأيام',
      vzTrendNote: 'كل نقطة متوسط تقييمات ذلك اليوم من 5. الخط الصاعد تحسن، والهابط تراجع يحتاج متابعة.',
      vzCriteria: 'منحنى تطبيق معايير ISO 19011',
      vzCriteriaNote: 'كل نقطة نسبة تطبيق معيار من 100. النقطة تحت 40% تعني معيارًا غائبًا يحتاج أدلة وإجراءً.',
      vzKpi: 'منحنى إنجاز المؤشرات مقابل الهدف',
      vzKpiNote: 'النسبة = القيمة ÷ الهدف. 100% بلوغ الهدف، وما دونه فجوة تحتاج خطة.',
      vzActions: 'حالة الإجراءات التصحيحية',
      vzActionsNote: 'نسبة كل حالة من مجموع الإجراءات: المفتوحة حمراء، وقيد التنفيذ صفراء، والمغلقة خضراء.',
      vzRisks: 'توزيع المخاطر على الفئات',
      vzRisksNote: 'نسبة المخاطر المرتفعة (15–25) والمتوسطة (7–14) والمنخفضة (1–6) من كل المخاطر المسجلة.',
      vzRatings: 'توزيع تقييمات الرضا',
      vzRatingsNote: 'نسبة كل درجة من 5 في كل التقييمات. تراكم الدرجات الدنيا إشارة إلى خدمة تحتاج تحسينًا.',
      vzEmpty: 'سجّل بيانات في الأقسام التالية لتظهر الرسوم.',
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
      uploadTitle: 'Upload a PDF report', uploadHint: 'PDF, DOCX, TXT or CSV — read and filled automatically', uploadReading: 'Reading the report…',
      filesTitle: 'Analysed files', filesCount: 'file(s)', filesRecords: 'records extracted', filesSat: 'rating', filesKpi: 'KPI', filesReq: 'requirement', filesAction: 'action', filesRisk: 'risk',
      uploadOk: 'The report results were added to the board.', uploadFail: 'Could not read that report.',
      findingsKicker: 'RESULTS · RISKS · PLAN', findingsTitle: 'Results, risks and plan',
      findingsSub: 'From the latest file: what it reached, the causes of risk, the actions and notes, then the suggested plan.',
      findingsResults: 'Results reached', findingsRisks: 'Risks and their causes', findingsNotes: 'Professional notes', findingsPlan: 'Suggested plan',
      findingsEmpty: 'Attach a file and its results, risk causes, notes and plan appear here.',
      findingsWhen: 'Timing', findingsOwner: 'Owner', findingsCount: 'Risks with a cause',
      fdExplain: 'What does this number mean?',
      fdLegend: 'Green: good · Amber: watch · Red: act now',
      fdCoverageShort: 'Evidence coverage', fdOpenActions: 'Open actions',
      fdNotesCount: 'Professional notes', fdPlanSteps: 'Plan steps',
      fdTileCoverage: 'Requirements with evidence ÷ all requirements',
      fdTileRisks: 'Risks recorded from your files',
      fdTileRisksHigh: '{n} of them are high (15+)',
      fdTileActions: 'Not closed, or effectiveness not verified',
      fdTileNotes: 'Audit team remarks',
      fdTilePlan: 'Steps ordered by priority',
      fdKpi: 'Measure', fdEvidence: 'Evidence',
      fdScoreRule: 'Score = likelihood (1–5) × impact (1–5), out of 25',
      fdHelpResults: 'This block gathers what the assistant found in your latest file: the summary, the number of records of each kind, and the evidence coverage for each ISO 19011 criterion. Coverage = requirements with evidence ÷ all requirements.',
      fdHelpSummary: 'The summary is one sentence on what the file showed. Read it first, then go down to risks and notes to see where each judgement comes from.',
      fdHelpRisks: 'Each risk has a likelihood (1–5) and an impact (1–5). The score is likelihood × impact, up to 25. 15 and above: high, act now. 7 to 14: medium, keep tracking. Below 7: low, monitor.',
      fdHelpNotes: 'Professional notes are what the audit team saw: the description, the place, and the consequence. They serve as evidence in the audit report (ISO 19011 · 6.5).',
      fdHelpPlan: 'The plan is a time order of steps: what we do, who owns it, over which period, and how success is measured. Steps are ordered from the highest impact down.',
      fdRiskMeaning: 'The score {s} of 25 comes from likelihood × impact; read the cause and the treatment above.',
      fdMixSat: 'Satisfaction ratings', fdMixKpi: 'KPIs', fdMixActions: 'Actions', fdMixRisks: 'Risks', fdMixNotes: 'Notes', fdMixReqs: 'Requirements',
      fdCapMix: 'The chart shows how many records of each kind you have. A kind that is missing is not recorded yet.',
      fdCapCriteria: 'Share of evidence present for each criterion. A requirement with no evidence shows low and needs a document.',
      fdCapLevels: 'The longest bar is your priority today: the number of risks at each level.',
      fdRingCoverage: '{d} of {t} requirements have evidence',
      fdNoSummary: 'No summary recorded yet.',
      fdNoRisks: 'No risks recorded yet.',
      fdNoNotes: 'No notes recorded yet. Upload an audit report or write a note.',
      fdNoPlan: 'No plan yet.',
      fdProgress: 'Plan progress',
      fdPrint: 'Print / PDF', fdCopy: 'Copy summary', fdCopied: 'Summary copied',
      causeLabel: 'Cause', effectLabel: 'Effect', treatmentLabel: 'Treatment', ownerShort: 'Owner', dueShort: 'Due',
      aiAttach: 'Attach a file to analyse', aiAnalysing: 'Reading the file and updating the board…',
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
      saveFailed: 'Could not save to the database. The change is kept on this device only — try again.',
      heroSub: 'Every number here comes from your real usage and is stored in the database.',
      quickUpload: 'Analyse a new file', quickExport: 'Export report', quickCompare: 'Compare to the standard', heroRingLabel: 'Application score',
      planLabel: 'Current plan', messagesLabel: 'Your messages',
      weekKicker: 'LAST 7 DAYS', activityTitle: 'Your week', recentKicker: 'TIMELINE', recentTitle: 'Recent activity',
      accountKicker: 'ACCOUNT', accountTitle: 'Account information', localOnly: 'MongoDB',
      accountNote: 'Your password is stored as a SHA-256 hash with a salt. The account and quality data live in the database and appear on every device.',
      subKicker: 'SUBSCRIPTION', subTitle: 'Subscription & assistant usage',
      payLockedTitle: 'Payments are locked for now', payLockedSub: 'Plans are shown for preview only; checkout will open in a later update.',
      trialTitle: 'Free trial: {n} day(s) left',
      trialSub: 'Your account is free for {d} days from sign-up. After that a plan is needed, and the administration activates it after payment.',
      trialOverTitle: 'The free trial has ended',
      trialOverSub: 'The account is locked until the administration activates it after payment. Contact the administration.',
      trialOverBtn: 'See plans',
      trialPaidTitle: 'Subscription active', trialPaidSub: 'The administration activated your account.',
      freeUsage: 'Your usage on the free plan',
      aiKicker: 'UNIQUAL AI · LIVE', aiTitle: 'AI analysis of your usage', aiSub: 'Built on your real numbers: messages, files and activity.',
      aiOnline: 'Online', aiOffline: 'Offline', chipSummary: 'Read my usage', chipQuality: 'Improve my evidence', chipPlan: 'One-week plan',
      aiLabel: 'Ask about your account', aiPh: 'Ask about your usage or plan…', aiSend: 'Ask',
      footNote: 'Stats are stored in the database · only chat messages are sent for analysis',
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
      vizKicker: 'VISUAL ANALYTICS', vizTitle: 'Charts that explain your quality state',
      vizSub: 'Curves, rings and percentages: where you stand, what is moving, and where the risk sits.',
      vzTrend: 'Satisfaction curve by day',
      vzTrendNote: 'Each point is the average rating of that day out of 5. A rising line is progress; a falling line needs follow-up.',
      vzCriteria: 'ISO 19011 criteria curve',
      vzCriteriaNote: 'Each point is the application level of one criterion out of 100. A point under 40% is a missing criterion that needs evidence and an action.',
      vzKpi: 'Indicator achievement curve',
      vzKpiNote: 'The share is value ÷ target. 100% meets the target; below it is a gap that needs a plan.',
      vzActions: 'Corrective action status',
      vzActionsNote: 'Each status as a share of all actions: open in red, in progress in amber, closed in green.',
      vzRisks: 'Risks by level',
      vzRisksNote: 'The share of high risks (15–25), medium (7–14) and low (1–6) among all recorded risks.',
      vzRatings: 'Satisfaction rating spread',
      vzRatingsNote: 'Each rating as a share of all ratings. Many low ratings mean a service that needs work.',
      vzEmpty: 'Record data in the sections below and the charts appear.',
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
      uploadTitle: 'Importer un rapport PDF', uploadHint: 'PDF, DOCX, TXT ou CSV — lu et rempli automatiquement', uploadReading: 'Lecture du rapport…',
      filesTitle: 'Fichiers analysés', filesCount: 'fichier(s)', filesRecords: 'enregistrements extraits', filesSat: 'note', filesKpi: 'indicateur', filesReq: 'exigence', filesAction: 'action', filesRisk: 'risque',
      uploadOk: 'Les résultats du rapport sont ajoutés au tableau.', uploadFail: 'Impossible de lire ce rapport.',
      findingsKicker: 'RÉSULTATS · RISQUES · PLAN', findingsTitle: 'Résultats, risques et plan',
      findingsSub: 'Depuis le dernier fichier : les résultats, les causes des risques, les actions, les notes et le plan proposé.',
      findingsResults: 'Résultats atteints', findingsRisks: 'Risques et causes', findingsNotes: 'Notes professionnelles', findingsPlan: 'Plan proposé',
      findingsEmpty: 'Joignez un fichier : ses résultats, causes de risque, notes et plan s’affichent ici.',
      findingsWhen: 'Délai', findingsOwner: 'Responsable', findingsCount: 'Risques avec cause',
      fdExplain: 'Que veut dire ce chiffre ?',
      fdLegend: 'Vert : bon · Orange : à suivre · Rouge : à traiter',
      fdCoverageShort: 'Couverture des preuves', fdOpenActions: 'Actions ouvertes',
      fdNotesCount: 'Notes professionnelles', fdPlanSteps: 'Étapes du plan',
      fdTileCoverage: 'Exigences avec preuve ÷ toutes les exigences',
      fdTileRisks: 'Risques relevés dans vos fichiers',
      fdTileRisksHigh: '{n} sont élevés (15+)',
      fdTileActions: 'Non clôturées ou efficacité non vérifiée',
      fdTileNotes: 'Remarques de l’équipe d’audit',
      fdTilePlan: 'Étapes classées par priorité',
      fdKpi: 'Mesure', fdEvidence: 'Preuve',
      fdScoreRule: 'Score = probabilité (1–5) × impact (1–5), sur 25',
      fdHelpResults: 'Ce bloc réunit ce que l’assistant a trouvé dans votre dernier fichier : le résumé, le nombre d’enregistrements de chaque type et la couverture des preuves pour chaque critère ISO 19011. Couverture = exigences avec preuve ÷ toutes les exigences.',
      fdHelpSummary: 'Le résumé est une phrase sur ce que montre le fichier. Lisez-le d’abord, puis descendez aux risques et aux notes pour voir l’origine de chaque jugement.',
      fdHelpRisks: 'Chaque risque a une probabilité (1–5) et un impact (1–5). Le score est probabilité × impact, sur 25. 15 et plus : élevé, à traiter. 7 à 14 : moyen, à suivre. Moins de 7 : faible, à surveiller.',
      fdHelpNotes: 'Les notes professionnelles sont ce que l’équipe d’audit a vu : la description, le lieu et la conséquence. Elles servent de preuve dans le rapport d’audit (ISO 19011 · 6.5).',
      fdHelpPlan: 'Le plan ordonne les étapes dans le temps : quoi faire, qui en est responsable, sur quelle période, et comment mesurer la réussite. Les étapes vont du plus fort impact au plus faible.',
      fdRiskMeaning: 'Le score {s} sur 25 vient de probabilité × impact ; lisez la cause et le traitement ci-dessus.',
      fdMixSat: 'Notes de satisfaction', fdMixKpi: 'Indicateurs', fdMixActions: 'Actions', fdMixRisks: 'Risques', fdMixNotes: 'Notes', fdMixReqs: 'Exigences',
      fdCapMix: 'Le graphique montre le nombre d’enregistrements par type. Un type absent n’est pas encore saisi.',
      fdCapCriteria: 'Part des preuves présentes pour chaque critère. Une exigence sans preuve apparaît basse et demande un document.',
      fdCapLevels: 'La barre la plus longue est votre priorité du jour : le nombre de risques par niveau.',
      fdRingCoverage: '{d} exigences sur {t} ont une preuve',
      fdNoSummary: 'Aucun résumé enregistré.',
      fdNoRisks: 'Aucun risque enregistré.',
      fdNoNotes: 'Aucune note enregistrée. Joignez un rapport d’audit ou écrivez une note.',
      fdNoPlan: 'Aucun plan proposé.',
      fdProgress: 'Avancement du plan',
      fdPrint: 'Imprimer / PDF', fdCopy: 'Copier le résumé', fdCopied: 'Résumé copié',
      causeLabel: 'Cause', effectLabel: 'Effet', treatmentLabel: 'Traitement', ownerShort: 'Responsable', dueShort: 'Échéance',
      aiAttach: 'Joindre un fichier à analyser', aiAnalysing: 'Lecture du fichier et mise à jour…',
      isoCriteria: 'Évaluation des critères d’audit', isoRecs: 'Recommandations d’amélioration',
      lvlStrong: 'Appliqué', lvlPartial: 'Partiel', lvlMissing: 'Absent',
      prioHigh: 'Élevée', prioMedium: 'Moyenne', prioLow: 'Faible', priority: 'Priorité',
      noAction: 'Aucun cas ouvert.', noRisk: 'Aucun risque.', noReq: 'Ajoutez des exigences.',
      satAvg: 'Note moyenne', satCount: 'évaluations', satNone: '—', evidence: 'Preuve', noEvidence: 'Preuve manquante',
      kOpenActions: 'Actions ouvertes', kRisk: 'Risque maximal', kCoverage: 'Couverture des preuves', kSat: 'Satisfaction',
      deleteBtn: 'Supprimer', qualityEvent: 'Enregistrement qualité', exportEmpty: 'Rien à exporter.',
      exportFile: 'rapport-uniqual', reportTitle: 'Rapport de compte UniQual AI',
      needRating: 'Choisissez d’abord une note de 1 à 5.', needTitle: 'Entrez une courte description.', needValue: 'Entrez une valeur et une cible.',
      saveFailed: 'Échec de l’enregistrement dans la base. Le changement reste sur cet appareil — réessayez.',
      saved: 'Enregistré',
      heroSub: 'Chaque chiffre vient de votre usage réel et il est enregistré dans la base de données.',
      quickUpload: 'Analyser un fichier', quickExport: 'Exporter le rapport', quickCompare: 'Comparer au référentiel', heroRingLabel: 'Taux d’application',
      planLabel: 'Formule actuelle', messagesLabel: 'Vos messages',
      weekKicker: '7 DERNIERS JOURS', activityTitle: 'Votre semaine', recentKicker: 'HISTORIQUE', recentTitle: 'Activité récente',
      accountKicker: 'COMPTE', accountTitle: 'Informations du compte', localOnly: 'MongoDB',
      accountNote: 'Le mot de passe est stocké en SHA-256 avec un sel. Le compte et les données qualité sont dans la base de données et apparaissent sur chaque appareil.',
      subKicker: 'ABONNEMENT', subTitle: 'Abonnement et usage',
      payLockedTitle: 'Paiement indisponible', payLockedSub: 'Les formules sont montrées à titre d’aperçu.',
      trialTitle: 'Essai gratuit : {n} jour(s) restant(s)',
      trialSub: 'Votre compte est gratuit pendant {d} jours après l’inscription. Ensuite une formule est requise et l’administration l’active après paiement.',
      trialOverTitle: 'L’essai gratuit est terminé',
      trialOverSub: 'Le compte est verrouillé jusqu’à activation par l’administration après paiement.',
      trialOverBtn: 'Voir les formules',
      trialPaidTitle: 'Abonnement actif', trialPaidSub: 'L’administration a activé votre compte.',
      freeUsage: 'Usage de la formule gratuite',
      aiKicker: 'UNIQUAL AI · DIRECT', aiTitle: 'Analyse IA de votre usage', aiSub: 'Basée sur vos chiffres réels.',
      aiOnline: 'En ligne', aiOffline: 'Hors ligne', chipSummary: 'Lire mon usage', chipQuality: 'Améliorer mes preuves', chipPlan: 'Plan d’une semaine',
      aiLabel: 'Demandez sur votre compte', aiPh: 'Question sur votre usage…', aiSend: 'Demander',
      footNote: 'Statistiques enregistrées dans la base · seuls les messages de chat sont analysés',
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
      vizKicker: 'ANALYSE VISUELLE', vizTitle: 'Graphiques de votre état qualité',
      vizSub: 'Courbes, anneaux et pourcentages : où vous êtes, ce qui bouge et où se trouve le risque.',
      vzTrend: 'Courbe de satisfaction par jour',
      vzTrendNote: 'Chaque point est la note moyenne du jour sur 5. Une courbe qui monte est un progrès ; une courbe qui descend demande un suivi.',
      vzCriteria: 'Courbe des critères ISO 19011',
      vzCriteriaNote: 'Chaque point est le niveau d’application d’un critère sur 100. Sous 40 %, le critère est absent et demande des preuves et une action.',
      vzKpi: 'Courbe d’atteinte des indicateurs',
      vzKpiNote: 'La part est valeur ÷ cible. 100 % atteint la cible ; en dessous, il y a un écart à traiter.',
      vzActions: 'État des actions correctives',
      vzActionsNote: 'Chaque état en part du total : ouvertes en rouge, en cours en orange, closes en vert.',
      vzRisks: 'Répartition des risques par niveau',
      vzRisksNote: 'La part des risques élevés (15–25), moyens (7–14) et faibles (1–6) parmi tous les risques enregistrés.',
      vzRatings: 'Répartition des notes de satisfaction',
      vzRatingsNote: 'Chaque note en part de toutes les évaluations. Beaucoup de notes basses signalent un service à améliorer.',
      vzEmpty: 'Enregistrez des données dans les sections ci-dessous pour afficher les graphiques.',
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

  /* ---- professional overview strings ---- */
  const UI = {
    ar: {
      searchPh: 'ابحث في الأدلة والمؤشرات…', alertsTitle: 'التنبيهات',
      gpObjectives: 'أهداف ونطاق التدقيق', gpAudit: 'تنفيذ التدقيق', gpReport: 'التقرير والمتابعة', gpInsight: 'الرضا والمؤشرات',
      gEvidenceSub: 'الأدلة المتوفرة', gOverall: 'مؤشرات عامة', gAvg: 'متوسط التغطية',
      gExpected: 'إجمالي الأدلة المتوقعة', gAvailable: 'الأدلة المتوفرة', gMissing: 'الأدلة الناقصة',
      alertMissing: 'أضف دليلًا لـ {n} متطلبًا ناقصًا.', alertCriteria: '{name} عند {n}% — طبّق خطوات الرفع.',
      alertActions: '{n} إجراء تصحيحي مفتوح يحتاج متابعة.', alertRisk: 'خطر مرتفع ({n}/25) يحتاج خطة معالجة.',
      alertNone: 'لا تنبيهات — بياناتك محدّثة.', gApplied: 'مطبق', gNeeded: 'ينقص دليل',
      qualityHint: 'كل رقم هنا مأخوذ من سجلات حسابك، ويشرح السطر تحت كل سجل معناه وحسابه وما يلزم عمله.',
      whySatGood: 'تقييم {v} من 5: رضا جيد (4–5) — احتفظ بهذا المستوى وراقب أي انخفاض.',
      whySatMid: 'تقييم {v} من 5: رضا متوسط (3) — حدّد سببًا واحدًا للتحسين هذا الشهر.',
      whySatLow: 'تقييم {v} من 5: رضا منخفض (1–2) — يحتاج إجراءً تصحيحيًا عاجلًا وخطة تواصل.',
      whyKpi: 'القيمة {v} مقابل الهدف {t} = إنجاز {p}%. {state}',
      whyKpiOn: 'بلغت الهدف أو تجاوزته، فلا يلزم إجراء.',
      whyKpiBelow: 'الفجوة {gap} نقطة تحت الهدف؛ يلزم إجراء تصحيحي بمسؤول وموعد.',
      whyKpiAbove: 'تجاوز الهدف بـ {gap} نقطة؛ ارفع الهدف أو ثبّت الممارسة.',
      whyActionOpen: 'مفتوح: لم يبدأ التنفيذ — عيّن مسؤولًا وموعدًا وحدّد الدليل المطلوب.',
      whyActionProgress: 'قيد التنفيذ: تحقق من الفعالية قبل الإغلاق وأضف الدليل.',
      whyActionClosed: 'مغلق: احتفظ بدليل الإغلاق ليسنده التدقيق.',
      whyRisk: 'الدرجة {s} من 25 ({band}) = الاحتمال {p} × الأثر {i}. {advice}',
      whyRiskHigh: 'خطر مرتفع: يلزم إجراء فوري ومتابعة أسبوعية.',
      whyRiskMid: 'خطر متوسط: راقبه شهريًا وقلّل الاحتمال أو الأثر.',
      whyRiskLow: 'خطر منخفض: يكفي معه المراقبة الدورية.',
      whyReqOn: 'المتطلب {name} له دليل، ويُحتسب في نسبة التغطية.',
      whyReqOff: 'المتطلب {name} بلا دليل — ارفع المستند وحدّد المسؤول ليُحتسب.',
      whyFile: 'استُخرج من هذا الملف {n} سجلًا: {parts}. كل سجل يظهر في قسمه، ويمكنك تعديله أو حذفه.',
      whySrc: 'من الملف: {src}',
    },
    en: {
      searchPh: 'Search evidence and indicators…', alertsTitle: 'Alerts',
      gpObjectives: 'Audit objectives & scope', gpAudit: 'Audit execution', gpReport: 'Report & follow-up', gpInsight: 'Satisfaction & indicators',
      gEvidenceSub: 'Evidence available', gOverall: 'Overall indicators', gAvg: 'Average coverage',
      gExpected: 'Expected evidence', gAvailable: 'Evidence available', gMissing: 'Missing evidence',
      alertMissing: 'Add evidence for {n} missing requirement(s).', alertCriteria: '{name} at {n}% — apply the steps to raise it.',
      alertActions: '{n} open corrective action(s) need follow-up.', alertRisk: 'High risk ({n}/25) needs a treatment plan.',
      alertNone: 'No alerts — your data is up to date.', gApplied: 'Applied', gNeeded: 'Evidence missing',
      qualityHint: 'Every number here comes from your account records, and the line under each one explains what it means, how it is computed and what to do next.',
      whySatGood: 'Rating {v} of 5: good satisfaction (4–5) — keep this level and watch for a drop.',
      whySatMid: 'Rating {v} of 5: average (3) — pick one cause and improve it this month.',
      whySatLow: 'Rating {v} of 5: low (1–2) — needs a corrective action and a contact plan now.',
      whyKpi: 'Value {v} against target {t} = {p}% achieved. {state}',
      whyKpiOn: 'The target is met, so no action is needed.',
      whyKpiBelow: 'The gap is {gap} points below target; a corrective action with an owner and a date is needed.',
      whyKpiAbove: 'It passes the target by {gap} points; raise the target or hold the practice.',
      whyActionOpen: 'Open: work has not started — set an owner, a date and the evidence needed.',
      whyActionProgress: 'In progress: verify effectiveness before closing, and add the evidence.',
      whyActionClosed: 'Closed: keep the closure evidence so the audit can rely on it.',
      whyRisk: 'Score {s} of 25 ({band}) = likelihood {p} × impact {i}. {advice}',
      whyRiskHigh: 'High risk: act now and review it every week.',
      whyRiskMid: 'Medium risk: review it monthly and lower the likelihood or the impact.',
      whyRiskLow: 'Low risk: periodic monitoring is enough.',
      whyReqOn: 'Requirement {name} has evidence, so it counts in the coverage.',
      whyReqOff: 'Requirement {name} has no evidence — upload the document and set an owner so it counts.',
      whyFile: '{n} records were taken from this file: {parts}. Each record shows in its own section and you can edit or delete it.',
      whySrc: 'From file: {src}',
    },
    fr: {
      searchPh: 'Rechercher preuves et indicateurs…', alertsTitle: 'Alertes',
      gpObjectives: 'Objectifs et périmètre d’audit', gpAudit: 'Réalisation de l’audit', gpReport: 'Rapport et suivi', gpInsight: 'Satisfaction et indicateurs',
      gEvidenceSub: 'Preuves disponibles', gOverall: 'Indicateurs généraux', gAvg: 'Couverture moyenne',
      gExpected: 'Preuves attendues', gAvailable: 'Preuves disponibles', gMissing: 'Preuves manquantes',
      alertMissing: 'Ajoutez une preuve pour {n} exigence(s) manquante(s).', alertCriteria: '{name} à {n} % — appliquez les étapes.',
      alertActions: '{n} action(s) corrective(s) ouverte(s) à suivre.', alertRisk: 'Risque élevé ({n}/25) : plan de traitement requis.',
      alertNone: 'Aucune alerte — vos données sont à jour.', gApplied: 'Appliqué', gNeeded: 'Preuve manquante',
      qualityHint: 'Chaque chiffre vient des enregistrements de votre compte, et la ligne sous chaque élément explique son sens, son calcul et l’action à mener.',
      whySatGood: 'Note {v} sur 5 : satisfaction bonne (4–5) — gardez ce niveau et surveillez toute baisse.',
      whySatMid: 'Note {v} sur 5 : moyenne (3) — choisissez une cause et améliorez-la ce mois-ci.',
      whySatLow: 'Note {v} sur 5 : faible (1–2) — une action corrective et un plan de contact sont nécessaires.',
      whyKpi: 'Valeur {v} pour une cible de {t} = {p} % atteint. {state}',
      whyKpiOn: 'La cible est atteinte, aucune action n’est requise.',
      whyKpiBelow: 'L’écart est de {gap} points sous la cible ; une action corrective avec responsable et échéance est requise.',
      whyKpiAbove: 'La cible est dépassée de {gap} points ; relevez la cible ou maintenez la pratique.',
      whyActionOpen: 'Ouverte : le travail n’a pas commencé — fixez un responsable, une échéance et la preuve attendue.',
      whyActionProgress: 'En cours : vérifiez l’efficacité avant de clôturer et ajoutez la preuve.',
      whyActionClosed: 'Close : gardez la preuve de clôture pour l’audit.',
      whyRisk: 'Score {s} sur 25 ({band}) = probabilité {p} × impact {i}. {advice}',
      whyRiskHigh: 'Risque élevé : agissez maintenant et revoyez chaque semaine.',
      whyRiskMid: 'Risque moyen : revoyez chaque mois et baissez la probabilité ou l’impact.',
      whyRiskLow: 'Risque faible : une surveillance périodique suffit.',
      whyReqOn: 'L’exigence {name} a une preuve, elle compte dans la couverture.',
      whyReqOff: 'L’exigence {name} n’a pas de preuve — importez le document et désignez un responsable.',
      whyFile: '{n} enregistrements tirés de ce fichier : {parts}. Chacun s’affiche dans sa section et reste modifiable.',
      whySrc: 'Fichier : {src}',
    },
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
    const search = $('#dashSearch');
    if (search) search.placeholder = t('searchPh');
    $('#messagesBadge').textContent = u.messages || 0;
    $('#usedMsgs').textContent = u.messages || 0;
    $('#freeLimit').textContent = FREE_LIMIT;
    $('#planBar').style.width = Math.min(100, Math.round(((u.messages || 0) / FREE_LIMIT) * 100)) + '%';
  };

  const renderHero = () => {
    const ring = $('#heroRing');
    const score = Math.max(0, Math.min(100, Math.round(Number(autoEval().application) || 0)));
    if (ring) ring.style.setProperty('--p', score);
    const out = $('#heroScore');
    if (out) out.textContent = score + '%';
    const chip = $('#dbChip');
    if (chip) chip.classList.toggle('is-local', !dbOnly);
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
      [t('accStorage'), dbOnly ? 'MongoDB' : t('browserLocal')],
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

  /* ---- free trial: TRIAL_DAYS free, then the administration activates ---- */
  let trial = null;
  const renderTrial = () => {
    const box = $('#trialBox');
    if (!box) return;
    if (!trial) { box.hidden = true; return; }
    box.hidden = false;
    box.textContent = '';
    box.className = 'trial-box ' + (trial.paid ? 'is-paid' : trial.active ? 'is-active' : 'is-over');
    if (trial.paid) {
      box.append(mkEl('strong', '', t('trialPaidTitle')), mkEl('span', '', t('trialPaidSub')));
      return;
    }
    if (trial.active) {
      box.append(
        mkEl('strong', '', t('trialTitle').replace('{n}', String(trial.daysLeft))),
        mkEl('span', '', t('trialSub').replace('{d}', String(trial.days)))
      );
      return;
    }
    box.append(mkEl('strong', '', t('trialOverTitle')), mkEl('span', '', t('trialOverSub')));
    const more = mkEl('button', 'btn btn-ghost btn-sm', t('trialOverBtn'));
    more.type = 'button';
    more.addEventListener('click', () => { const dlg = $('#payDialog'); if (dlg) dlg.showModal(); });
    box.appendChild(more);
    document.querySelectorAll('.ai-chip').forEach((el) => { el.disabled = true; });
  };
  const loadTrial = async () => {
    try {
      const res = await fetch('/api/auth/trial?email=' + encodeURIComponent(session.email), { cache: 'no-store' });
      const body = await res.json().catch(() => null);
      if (body && body.trial) trial = body.trial;
    } catch (e) { trial = null; }
    renderTrial();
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
  /* A full sentence under a record: what the value means, how it is computed,
     and where it came from. It wraps below the row, never truncates. */
  const whyLine = (text) => {
    if (!text) return null;
    return mkEl('span', 'qc-why', text);
  };
  /* A number pair such as "3.0 / 5" must keep its order inside an Arabic line. */
  const num = (v) => '\u2066' + v + '\u2069';
  /* A file name mixes Arabic and Latin, so let its first letter set the direction. */
  const fname = (v) => '\u2068' + v + '\u2069';
  const srcTail = (item) => (item && item.src ? ' ' + t('whySrc').replace('{src}', fname(String(item.src))) : '');

  /* One row for every analysed file, counted from the records themselves. */
  const fileRows = () => {
    const keys = ['sat', 'kpis', 'actions', 'risks', 'reqs'];
    const rows = new Map();
    keys.forEach((k) => (Q[k] || []).forEach((it) => {
      const name = it && it.src ? String(it.src) : '';
      if (!name) return;
      const row = rows.get(name) || { name, sat: 0, kpis: 0, actions: 0, risks: 0, reqs: 0 };
      row[k] += 1;
      rows.set(name, row);
    }));
    (Array.isArray(Q.files) ? Q.files : []).forEach((f) => {
      if (!f || !f.name) return;
      const row = rows.get(f.name) || { name: f.name, sat: 0, kpis: 0, actions: 0, risks: 0, reqs: 0 };
      keys.forEach((k) => { if (Number(f[k]) > row[k]) row[k] = Number(f[k]); });
      rows.set(f.name, row);
    });
    const sum = (r) => r.sat + r.kpis + r.actions + r.risks + r.reqs;
    return [...rows.values()].sort((a, b) => sum(b) - sum(a));
  };

  const renderFiles = () => {
    const box = $('#qualFiles');
    if (!box) return;
    box.textContent = '';
    const rows = fileRows();
    if (!rows.length) { box.hidden = true; return; }
    box.hidden = false;
    const total = rows.reduce((s, r) => s + r.sat + r.kpis + r.actions + r.risks + r.reqs, 0);
    const head = mkEl('div', 'qf-head');
    head.append(mkEl('span', 'mono', t('filesTitle')), mkEl('span', 'qc-meta', `${rows.length} ${t('filesCount')} · ${total} ${t('filesRecords')}`));
    box.appendChild(head);
    rows.forEach((r) => {
      const row = mkEl('div', 'qf-row');
      const main = mkEl('div', 'qf-main');
      main.append(mkEl('span', 'qf-name', r.name));
      const parts = [];
      if (r.sat) parts.push(`${r.sat} ${t('filesSat')}`);
      if (r.kpis) parts.push(`${r.kpis} ${t('filesKpi')}`);
      if (r.reqs) parts.push(`${r.reqs} ${t('filesReq')}`);
      if (r.actions) parts.push(`${r.actions} ${t('filesAction')}`);
      if (r.risks) parts.push(`${r.risks} ${t('filesRisk')}`);
      main.append(mkEl('span', 'qc-meta', parts.join(' · ')));
      const n = r.sat + r.kpis + r.actions + r.risks + r.reqs;
      const fileWhy = whyLine(t('whyFile')
        .replace('{n}', String(n))
        .replace('{parts}', parts.join(' · ') || '—'));
      if (fileWhy) main.appendChild(fileWhy);
      row.appendChild(main);
      box.appendChild(row);
    });
  };

  const renderQuality = () => {
    const kpis = $('#qualKpis');
    kpis.textContent = '';
    const s = satStats();
    const c = coverageStats();
    [
      { label: t('kSat'), value: s.count ? num(s.avg.toFixed(1) + ' / 5') : '—' },
      { label: t('kCoverage'), value: num(c.pct + '%') },
      { label: t('kOpenActions'), value: num(String(openActions())) },
      { label: t('kRisk'), value: topRisk() ? num(topRisk() + ' / 25') : '—' },
    ].forEach((k) => {
      const box = mkEl('div', 'qual-kpi');
      box.append(mkEl('span', 'mono', k.label), mkEl('strong', '', k.value));
      kpis.appendChild(box);
    });

    $('#satSummary').textContent = s.count ? `${t('satAvg')}: ${num(s.avg.toFixed(1) + ' / 5')} · ${num(String(s.count))} ${t('satCount')}` : '';
    const satList = $('#satList');
    satList.textContent = '';
    if (!Q.sat.length) satList.appendChild(emptyItem(t('noSat')));
    Q.sat.slice(0, 6).forEach((item) => {
      const li = mkEl('li', 'qc-rec');
      const row = mkEl('div', 'qc-item');
      const main = mkEl('div', 'qc-item-main');
      main.append(mkEl('span', 'qc-stars', '★'.repeat(item.rating)), mkEl('span', 'qc-meta', audienceLabel(item.audience)));
      const satTag = aiTag(item);
      if (satTag) main.appendChild(satTag);
      if (item.note) main.appendChild(mkEl('span', 'qc-note', item.note));
      row.append(main, delBtn('sat', item.id));
      li.appendChild(row);
      const rating = Number(item.rating) || 0;
      const band = rating >= 4 ? 'whySatGood' : rating >= 3 ? 'whySatMid' : 'whySatLow';
      const satWhy = whyLine(t(band).replace('{v}', String(rating)) + srcTail(item));
      if (satWhy) li.appendChild(satWhy);
      satList.appendChild(li);
    });

    const kpiList = $('#kpiList');
    kpiList.textContent = '';
    if (!Q.kpis.length) kpiList.appendChild(emptyItem(t('noKpi')));
    Q.kpis.forEach((item) => {
      const pct = item.target > 0 ? Math.min(100, Math.round((item.value / item.target) * 100)) : 0;
      const li = mkEl('li', 'qc-rec');
      const row = mkEl('div', 'qc-item qc-block has-del');
      const head = mkEl('div', 'qc-item-head');
      head.append(mkEl('span', 'qc-title', item.name), mkEl('span', 'qc-meta', num(`${item.value} / ${item.target} · ${pct}%`)));
      const kpiTag = aiTag(item);
      if (kpiTag) head.appendChild(kpiTag);
      const bar = mkEl('div', 'module-bar');
      const fill = mkEl('i', '');
      fill.style.width = pct + '%';
      bar.appendChild(fill);
      row.append(head, bar);
      if (item.note) row.appendChild(mkEl('span', 'qc-note', item.note));
      row.appendChild(delBtn('kpis', item.id));
      li.appendChild(row);
      const value = Number(item.value) || 0;
      const target = Number(item.target) || 0;
      const ach = target > 0 ? Math.round((value / target) * 100) : 0;
      const gap = Math.round(Math.abs(value - target) * 10) / 10;
      const state = value >= target ? t('whyKpiOn') : t('whyKpiBelow').replace('{gap}', String(gap));
      const kpiWhy = whyLine(t('whyKpi')
        .replace('{v}', String(value))
        .replace('{t}', String(target))
        .replace('{p}', String(ach))
        .replace('{state}', state) + srcTail(item));
      if (kpiWhy) li.appendChild(kpiWhy);
      kpiList.appendChild(li);
    });

    const actionList = $('#actionList');
    actionList.textContent = '';
    if (!Q.actions.length) actionList.appendChild(emptyItem(t('noAction')));
    Q.actions.forEach((item) => {
      const li = mkEl('li', 'qc-rec');
      const row = mkEl('div', 'qc-item');
      const main = mkEl('div', 'qc-item-main');
      const status = mkEl('button', 'qc-status st-' + item.status, t(item.status === 'open' ? 'stOpen' : item.status === 'progress' ? 'stProgress' : 'stClosed'));
      status.type = 'button';
      status.dataset.kind = 'actions';
      status.dataset.id = item.id;
      main.append(mkEl('span', 'qc-title', item.title), status);
      const actTag = aiTag(item);
      if (actTag) main.appendChild(actTag);
      const actMeta = [item.owner && `${t('ownerShort')}: ${item.owner}`, item.due && `${t('dueShort')}: ${item.due}`].filter(Boolean).join(' · ');
      if (actMeta) main.appendChild(mkEl('span', 'qc-meta', actMeta));
      if (item.note) main.appendChild(mkEl('span', 'qc-note', item.note));
      row.append(main, delBtn('actions', item.id));
      li.appendChild(row);
      const actWhy = whyLine(t(item.status === 'closed' ? 'whyActionClosed' : item.status === 'progress' ? 'whyActionProgress' : 'whyActionOpen') + srcTail(item));
      if (actWhy) li.appendChild(actWhy);
      actionList.appendChild(li);
    });

    const riskList = $('#riskList');
    riskList.textContent = '';
    if (!Q.risks.length) riskList.appendChild(emptyItem(t('noRisk')));
    Q.risks.forEach((item) => {
      const score = item.prob * item.impact;
      const level = score >= 15 ? 'high' : score >= 7 ? 'mid' : 'low';
      const li = mkEl('li', 'qc-rec');
      const row = mkEl('div', 'qc-item');
      const main = mkEl('div', 'qc-item-main');
      main.append(mkEl('span', 'qc-title', item.title), mkEl('span', 'qc-risk r-' + level, num(`${score} / 25`) + ' · ' + t(level)));
      const riskTag = aiTag(item);
      if (riskTag) main.appendChild(riskTag);
      if (item.cause) main.appendChild(mkEl('span', 'qc-note', `${t('causeLabel')}: ${item.cause}`));
      if (item.effect) main.appendChild(mkEl('span', 'qc-note', `${t('effectLabel')}: ${item.effect}`));
      if (item.treatment) main.appendChild(mkEl('span', 'qc-note fd-treat', `${t('treatmentLabel')}: ${item.treatment}`));
      row.append(main, delBtn('risks', item.id));
      li.appendChild(row);
      const advice = t(level === 'high' ? 'whyRiskHigh' : level === 'mid' ? 'whyRiskMid' : 'whyRiskLow');
      const riskWhy = whyLine(t('whyRisk')
        .replace('{s}', String(score))
        .replace('{band}', t(level))
        .replace('{p}', String(item.prob))
        .replace('{i}', String(item.impact))
        .replace('{advice}', advice) + srcTail(item));
      if (riskWhy) li.appendChild(riskWhy);
      riskList.appendChild(li);
    });

    $('#coveragePct').textContent = c.pct + '%';
    $('#coverageBar').style.width = c.pct + '%';
    const reqList = $('#reqList');
    reqList.textContent = '';
    if (!Q.reqs.length) reqList.appendChild(emptyItem(t('noReq')));
    if (typeof renderScores === 'function') renderScores();
    if (typeof renderSummary === 'function') renderSummary();
    Q.reqs.forEach((item) => {
      const li = mkEl('li', 'qc-rec');
      const row = mkEl('div', 'qc-item');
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
      const pill = mkEl('span', 'qc-pill ' + (item.evidence ? 'ok' : 'miss'), t(item.evidence ? 'gApplied' : 'gNeeded'));
      row.append(main, pill, delBtn('reqs', item.id));
      li.appendChild(row);
      const reqName = item.key ? t(item.key) : item.name;
      const reqWhy = whyLine(t(item.evidence ? 'whyReqOn' : 'whyReqOff').replace('{name}', String(reqName || '')) + srcTail(item));
      if (reqWhy) li.appendChild(reqWhy);
      reqList.appendChild(li);
    });
    renderFiles();
    renderFindings();
  };

  /* ---------- results, risks, notes and plan: numbers, charts, and a full
     explanation under every block ---------- */
  const fdNum = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };
  const fdScore = (r) => Math.max(0, Math.min(25, Math.round(fdNum(r.prob) * fdNum(r.impact))));
  const fdLevel = (score) => (score >= 15 ? 'high' : score >= 7 ? 'mid' : 'low');
  const fdTone = (score) => (score >= 15 ? '#f26d6d' : score >= 7 ? '#f0b429' : '#2ee6c5');

  const fdCoverage = () => {
    const groups = groupStats();
    const total = groups.reduce((n, g) => n + g.total, 0);
    const done = groups.reduce((n, g) => n + g.done, 0);
    return { pct: total ? Math.round((done / total) * 100) : 0, done, total, groups };
  };

  const fdTile = (value, label, sub, tone) => {
    const el = mkEl('div', 'fd-tile' + (tone ? ' is-' + tone : ''));
    el.append(
      mkEl('strong', 'fd-tile-val', String(value)),
      mkEl('span', 'fd-tile-label', label),
      mkEl('span', 'fd-tile-sub', sub)
    );
    return el;
  };

  /* Every block says what the number means, how it is computed and what to do. */
  const fdExplain = (text) => {
    const d = mkEl('details', 'fd-explain');
    d.appendChild(mkEl('summary', '', t('fdExplain')));
    d.appendChild(mkEl('p', '', text));
    return d;
  };

  const fdBlock = (title, count, help) => {
    const sec = mkEl('section', 'fd-sec');
    const head = mkEl('div', 'fd-sec-head');
    head.append(mkEl('span', 'mono qc-sub', title));
    if (count !== '' && count !== undefined) head.appendChild(mkEl('span', 'fd-count', String(count)));
    sec.appendChild(head);
    if (help) sec.appendChild(fdExplain(help));
    const body = mkEl('div', 'fd-sec-body');
    sec.appendChild(body);
    return { sec, body };
  };

  const fdRing = (pct, label, sub) => {
    const wrap = mkEl('div', 'fd-ring-wrap');
    const ring = mkEl('div', 'qo-donut');
    ring.style.setProperty('--p', String(Math.max(0, Math.min(100, Math.round(pct)))));
    const inner = mkEl('div', '');
    inner.append(mkEl('span', '', Math.round(pct) + '%'), mkEl('small', '', label));
    ring.appendChild(inner);
    wrap.append(ring, mkEl('span', 'fd-ring-sub', sub));
    return wrap;
  };

  const fdBars = (rows, cls) => {
    const box = mkEl('div', 'fd-bars' + (cls ? ' ' + cls : ''));
    rows.forEach((r) => {
      const max = Math.max(1, fdNum(r.max) || 100);
      const pct = Math.max(0, Math.min(100, Math.round((fdNum(r.value) / max) * 100)));
      const row = mkEl('div', 'fd-bar-row');
      const head = mkEl('div', 'fd-bar-head');
      head.append(mkEl('span', 'fd-bar-name', r.label), mkEl('span', 'fd-bar-val', r.text));
      const track = mkEl('div', 'fd-bar-track');
      const fill = mkEl('i', '');
      fill.style.width = Math.max(pct, 1.5) + '%';
      fill.style.background = r.color || scoreColor(pct);
      track.appendChild(fill);
      row.append(head, track);
      box.appendChild(row);
    });
    return box;
  };

  const fdLegend = () => mkEl('p', 'fd-legend', t('fdLegend'));

  const fdPlanMeta = (item) =>
    [
      item.when && `${t('findingsWhen')} ${item.when}`,
      item.owner && `${t('findingsOwner')} ${item.owner}`,
      item.kpi && `${t('fdKpi')} ${item.kpi}`,
      item.evidence && `${t('fdEvidence')} ${item.evidence}`,
    ]
      .filter(Boolean)
      .join(' · ');

  const fdTimeline = (plan) => {
    const ol = mkEl('ol', 'fd-timeline');
    plan.forEach((item, i) => {
      const li = mkEl('li', 'fd-tl-item');
      li.appendChild(mkEl('span', 'fd-tl-dot', String(i + 1)));
      const main = mkEl('div', 'fd-tl-main');
      main.appendChild(mkEl('strong', 'fd-tl-step', item.step));
      const meta = fdPlanMeta(item);
      if (meta) main.appendChild(mkEl('span', 'fd-tl-meta', meta));
      li.appendChild(main);
      ol.appendChild(li);
    });
    return ol;
  };

  const fdSummaryText = () => {
    const lines = [];
    if (Q.summary) lines.push(t('findingsResults') + ': ' + Q.summary);
    (Q.risks || []).filter((r) => r && r.title).forEach((r) => {
      const s = fdScore(r);
      lines.push(`• ${r.title} — ${s}/25 (${t(fdLevel(s))})` + (r.cause ? ` · ${t('causeLabel')}: ${r.cause}` : '') + (r.treatment ? ` · ${t('treatmentLabel')}: ${r.treatment}` : ''));
    });
    (Array.isArray(Q.notes) ? Q.notes : []).forEach((n) => { if (n && n.text) lines.push('— ' + n.text); });
    (Array.isArray(Q.plan) ? Q.plan : []).forEach((p, i) => {
      if (!p || !p.step) return;
      const meta = fdPlanMeta(p);
      lines.push(`${i + 1}. ${p.step}` + (meta ? ` — ${meta}` : ''));
    });
    return lines.join('\n');
  };

  const renderFindings = () => {
    const box = $('#findingsBody');
    if (!box) return;
    box.textContent = '';
    const risks = (Q.risks || []).filter((r) => r && (r.title || r.cause || r.treatment));
    const notes = (Array.isArray(Q.notes) ? Q.notes : []).filter((n) => n && n.text);
    const plan = (Array.isArray(Q.plan) ? Q.plan : []).filter((p) => p && p.step);
    if (!Q.summary && !risks.length && !notes.length && !plan.length) {
      box.appendChild(mkEl('p', 'qc-empty', t('findingsEmpty')));
      return;
    }

    const cov = fdCoverage();
    const sorted = risks.slice().sort((a, b) => fdScore(b) - fdScore(a));
    const high = sorted.filter((r) => fdScore(r) >= 15).length;
    const mid = sorted.filter((r) => fdScore(r) >= 7 && fdScore(r) < 15).length;
    const low = sorted.length - high - mid;
    const actions = Q.actions || [];
    const closed = actions.filter((a) => a && a.status === 'closed').length;
    const open = actions.length - closed;

    /* 1 — the five numbers that matter, each with a one-line meaning */
    const tiles = mkEl('div', 'fd-tiles');
    tiles.append(
      fdTile(cov.total ? cov.pct + '%' : '—', t('fdCoverageShort'), t('fdTileCoverage'), cov.pct >= 70 ? 'ok' : cov.pct >= 40 ? 'warn' : 'bad'),
      fdTile(sorted.length, t('findingsRisks'), high ? t('fdTileRisksHigh').replace('{n}', String(high)) : t('fdTileRisks'), high ? 'bad' : ''),
      fdTile(open, t('fdOpenActions'), t('fdTileActions'), open ? 'warn' : 'ok'),
      fdTile(notes.length, t('fdNotesCount'), t('fdTileNotes'), ''),
      fdTile(plan.length, t('fdPlanSteps'), t('fdTilePlan'), '')
    );
    box.appendChild(tiles);
    box.appendChild(fdLegend());

    /* 2 — results */
    const res = fdBlock(t('findingsResults'), '', t('fdHelpResults'));
    if (Q.summary) {
      res.body.appendChild(mkEl('p', 'fd-summary', Q.summary));
      res.body.appendChild(fdExplain(t('fdHelpSummary')));
    } else {
      res.body.appendChild(mkEl('p', 'qc-empty', t('fdNoSummary')));
    }
    const charts = mkEl('div', 'fd-charts');
    charts.appendChild(fdRing(cov.pct, t('fdCoverageShort'), t('fdRingCoverage').replace('{d}', String(cov.done)).replace('{t}', String(cov.total))));
    const mixCounts = [
      { label: t('fdMixSat'), value: (Q.sat || []).length },
      { label: t('fdMixKpi'), value: (Q.kpis || []).length },
      { label: t('fdMixActions'), value: actions.length },
      { label: t('fdMixRisks'), value: sorted.length },
      { label: t('fdMixNotes'), value: notes.length },
      { label: t('fdMixReqs'), value: (Q.reqs || []).length },
    ];
    const mixMax = Math.max(1, ...mixCounts.map((m) => m.value));
    charts.appendChild(fdBars(mixCounts.map((m) => ({ label: m.label, value: m.value, max: mixMax, text: String(m.value) }))));
    res.body.appendChild(charts);
    res.body.appendChild(mkEl('p', 'fd-caption', t('fdCapMix')));
    res.body.appendChild(fdBars(cov.groups.map((g) => ({ label: t(g.key), value: g.pct, max: 100, text: g.pct + '%' }))));
    res.body.appendChild(mkEl('p', 'fd-caption', t('fdCapCriteria')));
    box.appendChild(res.sec);

    /* 3 — risks */
    const riskSec = fdBlock(t('findingsRisks'), sorted.length, t('fdHelpRisks'));
    riskSec.body.appendChild(mkEl('span', 'fd-rule', t('fdScoreRule')));
    if (sorted.length) {
      const levelMax = Math.max(1, high, mid, low);
      const levelChart = fdBars(
        [
          { label: `${t('high')} · 15–25`, value: high, max: levelMax, text: String(high), color: '#f26d6d' },
          { label: `${t('mid')} · 7–14`, value: mid, max: levelMax, text: String(mid), color: '#f0b429' },
          { label: `${t('low')} · 1–6`, value: low, max: levelMax, text: String(low), color: '#2ee6c5' },
        ],
        'is-levels'
      );
      riskSec.body.appendChild(levelChart);
      riskSec.body.appendChild(mkEl('p', 'fd-caption', t('fdCapLevels')));
      const ul = mkEl('ul', 'fd-list');
      sorted.forEach((r) => {
        const score = fdScore(r);
        const li = mkEl('li', 'fd-item');
        const head = mkEl('div', 'fd-head');
        head.append(
          mkEl('span', 'qc-title', r.title || t('findingsRisks')),
          mkEl('span', 'qc-risk r-' + fdLevel(score), num(`${score}/25`) + ' · ' + t(fdLevel(score)))
        );
        li.appendChild(head);
        if (r.cause) li.appendChild(mkEl('span', 'fd-line', `${t('causeLabel')}: ${r.cause}`));
        if (r.effect) li.appendChild(mkEl('span', 'fd-line', `${t('effectLabel')}: ${r.effect}`));
        if (r.treatment) li.appendChild(mkEl('span', 'fd-line fd-treat', `${t('treatmentLabel')}: ${r.treatment}`));
        li.appendChild(mkEl('span', 'fd-meaning', t('fdRiskMeaning').replace('{s}', String(score))));
        ul.appendChild(li);
      });
      riskSec.body.appendChild(ul);
    } else {
      riskSec.body.appendChild(mkEl('p', 'qc-empty', t('fdNoRisks')));
    }
    box.appendChild(riskSec.sec);

    /* 4 — professional notes */
    const noteSec = fdBlock(t('findingsNotes'), notes.length, t('fdHelpNotes'));
    if (notes.length) {
      const ul = mkEl('ul', 'fd-notes-list');
      notes.forEach((n, i) => {
        const li = mkEl('li', 'fd-note-item');
        li.appendChild(mkEl('span', 'fd-note-idx', String(i + 1)));
        const main = mkEl('div', 'fd-note-main');
        main.appendChild(mkEl('p', 'fd-note-text', n.text));
        const meta = [n.source, n.area, n.when, n.clause].filter(Boolean).join(' · ');
        if (meta) main.appendChild(mkEl('span', 'fd-line', meta));
        li.appendChild(main);
        ul.appendChild(li);
      });
      noteSec.body.appendChild(ul);
    } else {
      noteSec.body.appendChild(mkEl('p', 'qc-empty', t('fdNoNotes')));
    }
    box.appendChild(noteSec.sec);

    /* 5 — the plan */
    const planSec = fdBlock(t('findingsPlan'), plan.length, t('fdHelpPlan'));
    if (plan.length) {
      planSec.body.appendChild(fdTimeline(plan));
      const donePct = Math.min(100, Math.round((plan.filter((p) => p.done).length / plan.length) * 100));
      const prog = mkEl('div', 'fd-progress');
      const bar = mkEl('div', 'pp-bar');
      const fill = mkEl('i', '');
      fill.style.width = Math.max(donePct, 2) + '%';
      bar.appendChild(fill);
      prog.append(mkEl('span', 'fd-progress-label', `${t('fdProgress')} · ${donePct}%`), bar);
      planSec.body.appendChild(prog);
    } else {
      planSec.body.appendChild(mkEl('p', 'qc-empty', t('fdNoPlan')));
    }
    box.appendChild(planSec.sec);
  };

  /* Print and copy: two small professional tools for the findings board. */
  const fdPrintBtn = $('#fdPrint');
  if (fdPrintBtn) fdPrintBtn.addEventListener('click', () => window.print());
  const fdCopyBtn = $('#fdCopy');
  if (fdCopyBtn) {
    fdCopyBtn.addEventListener('click', () => {
      const text = fdSummaryText();
      const done = () => {
        fdCopyBtn.textContent = t('fdCopied');
        setTimeout(() => { fdCopyBtn.textContent = t('fdCopy'); }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(() => {});
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
        ta.remove();
      }
    });
  }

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

  /* Professional score cards: one card per ISO 19011 family. */
  const SCORE_GROUPS = [
    { key: 'gpObjectives', icon: 'target', reqs: ['rqObjectives', 'rqProgramme'] },
    { key: 'gpAudit', icon: 'record', reqs: ['rqEvidence', 'rqFindings', 'rqCompetence'] },
    { key: 'gpReport', icon: 'chart', reqs: ['rqReport', 'rqFollowup'] },
    { key: 'gpInsight', icon: 'people', reqs: ['rqSatisfaction', 'rqKpi', 'rqRisk'] },
  ];
  const GROUP_ICONS = {
    target: '<circle cx="12" cy="12" r="7.5" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.6"/>',
    record: '<rect x="5" y="3.5" width="14" height="17" rx="2.5" stroke="currentColor" stroke-width="1.6"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    chart: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    people: '<circle cx="9" cy="9" r="3.2" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 19c.7-3 3-4.6 5.5-4.6s4.8 1.6 5.5 4.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="17" cy="8.5" r="2.4" stroke="currentColor" stroke-width="1.4"/><path d="M15.5 14.2c2.2.2 3.8 1.7 4.4 4.1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
  };
  const groupStats = () => {
    const ev = {};
    Q.reqs.forEach((r) => { if (r && r.key) ev[r.key] = !!r.evidence; });
    return SCORE_GROUPS.map((g) => {
      const done = g.reqs.filter((k) => ev[k]).length;
      return { key: g.key, icon: g.icon, done, total: g.reqs.length, pct: Math.round((done / g.reqs.length) * 100) };
    });
  };

  const renderScores = () => {
    const box = $('#qualScores');
    if (!box) return;
    box.textContent = '';
    groupStats().forEach((g) => {
      const card = mkEl('article', 'score-card');
      const head = mkEl('div', 'score-head');
      const ico = mkEl('span', 'score-ico');
      ico.innerHTML = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">${GROUP_ICONS[g.icon] || ''}</svg>`;
      head.append(ico, mkEl('span', 'score-label', t(g.key)));
      const line = mkEl('div', 'score-line');
      line.append(mkEl('strong', 'score-val', num(g.pct + '%')), mkEl('span', 'score-frac', num(`${g.done}/${g.total}`)));
      const track = mkEl('div', 'score-track');
      const fill = mkEl('i', '');
      fill.style.width = Math.max(2, g.pct) + '%';
      fill.style.background = scoreColor(g.pct);
      track.appendChild(fill);
      card.append(head, line, mkEl('span', 'score-sub', t('gEvidenceSub')), track);
      box.appendChild(card);
    });
  };

  /* Overall indicators (donut + counts) and the alert list. */
  const renderSummary = () => {
    const over = $('#qualOverview');
    const alertsBox = $('#qualAlerts');
    if (!over || !alertsBox) return;
    const groups = groupStats();
    const total = groups.reduce((n, g) => n + g.total, 0);
    const done = groups.reduce((n, g) => n + g.done, 0);
    const pct = total ? Math.round((done / total) * 100) : 0;

    over.textContent = '';
    const head = mkEl('div', 'qo-head');
    head.append(mkEl('h4', '', t('gOverall')), mkEl('span', 'dc-pill', pct + '%'));
    const body = mkEl('div', 'qo-overview');
    const donut = mkEl('div', 'qo-donut');
    donut.style.setProperty('--p', String(pct));
    const inner = mkEl('div', '');
    inner.append(mkEl('span', '', pct + '%'), mkEl('small', '', t('gAvg')));
    donut.appendChild(inner);
    const counts = mkEl('ul', 'qo-counts');
    [['', total, t('gExpected')], ['c-ok', done, t('gAvailable')], ['c-miss', Math.max(0, total - done), t('gMissing')]].forEach(([cls, v, label]) => {
      const li = mkEl('li', cls);
      li.append(mkEl('strong', '', String(v)), mkEl('span', '', label));
      counts.appendChild(li);
    });
    body.append(donut, counts);
    over.append(head, body);

    const missing = Math.max(0, total - done);
    const weak = (autoEval().criteria || []).filter((c) => Number(c.score) < 80).sort((a, b) => a.score - b.score)[0];
    const list = [];
    if (missing) list.push(['', t('alertMissing').replace('{n}', String(missing))]);
    if (weak) list.push(['high', t('alertCriteria').replace('{name}', t(weak.key)).replace('{n}', String(Math.round(Number(weak.score) || 0)))]);
    if (openActions()) list.push(['', t('alertActions').replace('{n}', String(openActions()))]);
    if (topRisk() >= 15) list.push(['high', t('alertRisk').replace('{n}', String(topRisk()))]);

    alertsBox.textContent = '';
    const head2 = mkEl('div', 'qo-head');
    head2.append(mkEl('h4', '', t('alertsTitle')), mkEl('span', 'dc-pill', String(list.length)));
    const ul = mkEl('ul', 'qo-alerts');
    if (!list.length) ul.appendChild(mkEl('li', 'qo-alert ok', t('alertNone')));
    else list.slice(0, 4).forEach(([cls, text]) => ul.appendChild(mkEl('li', ('qo-alert ' + cls).trim(), text)));
    alertsBox.append(head2, ul);

    const bell = $('#bellCount');
    if (bell) { bell.hidden = !list.length; bell.textContent = String(list.length); }
    const bellBtn = $('#dashBell');
    if (bellBtn) bellBtn.setAttribute('aria-label', t('alertsTitle'));
  };

  /* ---------------- moving cards + touch feedback ---------------- */
  const bindTouch = () => {
    $$('.score-card, .qo-card, .ai-insight').forEach((card) => {
      if (card.dataset.touch === '1') return;
      card.dataset.touch = '1';
      card.addEventListener('pointerdown', () => card.classList.add('is-press'), { passive: true });
      const off = () => card.classList.remove('is-press');
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => card.addEventListener(ev, off, { passive: true }));
    });
  };

  /* ---------------- AI brief: a professional read of the numbers ---------------- */
  const INSIGHT_UI = {
    ar: {
      title: 'قراءة ذكية لحالة الجودة', refresh: 'تحديث التحليل', loading: 'يحلّل أرقامك الآن…',
      empty: 'أضف بيانات جودة أو أرفق ملفًا في المحادثة، ثم اطلب التحليل ليقرأ ذكاء UniQual أرقامك الحقيقية.',
      risk: 'أكبر خطر', next: 'الخطوة التالية', fail: 'تعذّر توليد التحليل الآن. أعد المحاولة.',
      quota: 'تم استهلاك حصة الذكاء الاصطناعي لهذا اليوم. يعود التحليل تلقائيًا بعد تجديد الحصة.',
      at: 'توليد ذكاء اصطناعي',
    },
    en: {
      title: 'AI read of your quality state', refresh: 'Refresh analysis', loading: 'Reading your numbers…',
      empty: 'Add quality records or attach a file in the chat, then run the analysis to read your real numbers.',
      risk: 'Top risk', next: 'Next step', fail: 'The analysis could not be generated now. Try again.',
      quota: 'Today’s AI quota is used up. The analysis returns when the quota resets.',
      at: 'AI generated',
    },
    fr: {
      title: 'Lecture IA de votre état qualité', refresh: 'Actualiser l’analyse', loading: 'Lecture de vos chiffres…',
      empty: 'Ajoutez des données qualité ou joignez un fichier dans le chat, puis lancez l’analyse.',
      risk: 'Risque principal', next: 'Prochaine étape', fail: 'L’analyse n’a pas pu être générée. Réessayez.',
      quota: 'Le quota IA du jour est épuisé. L’analyse revient au renouvellement.',
      at: 'Généré par IA',
    },
  };
  const ti = (k) => (INSIGHT_UI[lang] && INSIGHT_UI[lang][k]) || INSIGHT_UI.ar[k] || k;
  const insightBusy = { v: false };
  const qualitySnap = () => ({
    sat: Q.sat, kpis: Q.kpis, actions: Q.actions, risks: Q.risks, reqs: Q.reqs,
    advice: Q.advice ? { criteria: Q.advice.criteria } : null,
  });
  const hasQuality = () => ['sat', 'kpis', 'actions', 'risks', 'reqs'].some((k) => Array.isArray(Q[k]) && Q[k].length);

  const renderInsight = () => {
    const box = $('#aiInsightBody');
    if (!box) return;
    const titleEl = $('#aiInsightTitle');
    if (titleEl) titleEl.textContent = ti('title');
    const btn = $('#aiInsightBtn');
    if (btn && !insightBusy.v) btn.textContent = ti('refresh');
    box.textContent = '';
    const ins = Q.insight && Array.isArray(Q.insight.points) && Q.insight.points.length
      && Q.insight.lang === lang ? Q.insight : null;
    if (!ins) {
      box.appendChild(mkEl('p', 'ai-insight-empty', ti('empty')));
      return;
    }
    if (ins.headline) box.appendChild(mkEl('p', 'ai-insight-head-line', ins.headline));
    if (ins.summary) box.appendChild(mkEl('p', 'ai-insight-summary', ins.summary));
    const ul = mkEl('ul', 'ai-insight-points');
    ins.points.forEach((p) => {
      const li = mkEl('li', 'ai-insight-point');
      li.append(mkEl('strong', '', p.title), mkEl('span', '', p.text));
      ul.appendChild(li);
    });
    box.appendChild(ul);
    const foot = mkEl('div', 'ai-insight-foot');
    if (ins.risk) {
      const tag = mkEl('p', 'ai-insight-tag');
      tag.append(mkEl('b', '', ti('risk') + ': '), document.createTextNode(ins.risk));
      foot.appendChild(tag);
    }
    if (ins.next) {
      const tag = mkEl('p', 'ai-insight-tag next');
      tag.append(mkEl('b', '', ti('next') + ': '), document.createTextNode(ins.next));
      foot.appendChild(tag);
    }
    if (foot.childNodes.length) box.appendChild(foot);
    if (ins.generatedAt) {
      const when = new Date(ins.generatedAt);
      const date = when.toLocaleString(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-GB');
      box.appendChild(mkEl('p', 'ai-insight-at', `${ti('at')} · ${date}`));
    }
    bindTouch();
  };

  const askInsight = async (force) => {
    const box = $('#aiInsightBody');
    const btn = $('#aiInsightBtn');
    if (insightBusy.v) return;
    /* The database copy may still be on its way: read it before analysing. */
    if (dbOnly && !dbLoaded) await pullDbQuality();
    if (!hasQuality()) {
      if (force) showToast(ti('empty'));
      return;
    }
    insightBusy.v = true;
    if (btn) { btn.disabled = true; btn.textContent = ti('loading'); }
    if (box) {
      box.textContent = '';
      const line = mkEl('p', 'ai-insight-empty');
      const dots = mkEl('span', 'ai-insight-loading');
      dots.append(mkEl('i', ''), mkEl('i', ''), mkEl('i', ''));
      line.append(dots, document.createTextNode(' ' + ti('loading')));
      box.appendChild(line);
    }
    try {
      let json = null;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const res = await fetch('/api/ai-insight', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lang, email: session.email || '', quality: qualitySnap() }),
        });
        const body = await res.json().catch(() => null);
        if (res.ok && body && body.data) { json = body; break; }
        if (body && body.error === 'ai_quota') throw new Error('quota');
        if (attempt === 0) await new Promise((r) => setTimeout(r, 1500));
      }
      if (!json || !json.data) throw new Error('bad');
      Q.insight = Object.assign({}, json.data, { lang });
      persistQuality().then(() => {});
      renderInsight();
    } catch (e) {
      /* Keep the last good brief; warn only when there is nothing to show. */
      const why = e && e.message === 'quota' ? ti('quota') : ti('fail');
      if (Q.insight) { renderInsight(); showToast(why); }
      else if (box) { box.textContent = ''; box.appendChild(mkEl('p', 'ai-insight-empty', why)); }
    } finally {
      insightBusy.v = false;
      if (btn) { btn.disabled = false; btn.textContent = ti('refresh'); }
    }
  };

  /* The brief refreshes itself when the numbers change, at most every 12 hours. */
  const maybeInsight = () => {
    if (!hasQuality()) return renderInsight();
    if (Q.insight && Q.insight.lang !== lang) Q.insight = null;
    const at = Q.insight && Q.insight.generatedAt ? new Date(Q.insight.generatedAt).getTime() : 0;
    if (at && Date.now() - at < 12 * 60 * 60 * 1000) return renderInsight();
    askInsight(false);
  };

  const insightBtnEl = $('#aiInsightBtn');
  if (insightBtnEl) insightBtnEl.addEventListener('click', () => askInsight(true));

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
      head.append(mkEl('span', 'qa-bar-name', k.name), mkEl('span', 'qa-bar-val', num(`${k.value} / ${k.target}`)));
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

  /* ---------------- visual analytics: curves, rings and percentages ---------------- */
  const vizNum = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };

  const vizCard = (title, chart, note) => {
    const card = mkEl('article', 'viz-card');
    card.appendChild(mkEl('h5', 'viz-title', title));
    card.appendChild(chart);
    if (note) card.appendChild(mkEl('p', 'viz-note', note));
    return card;
  };

  const vizEmpty = () => mkEl('p', 'viz-empty', t('vzEmpty'));

  /* One curve: grid, area, line, points and labels. */
  const vizLine = (rows, opts) => {
    const o = opts || {};
    const max = Math.max(1, vizNum(o.max) || 100);
    const box = mkEl('div', 'viz-line');
    const W = 340;
    const H = 148;
    const L = 30;
    const R = 10;
    const T = 16;
    const B = 26;
    const n = rows.length;
    const step = n > 1 ? (W - L - R) / (n - 1) : 0;
    const x = (i) => L + step * i;
    const y = (v) => H - B - (Math.max(0, Math.min(max, vizNum(v))) / max) * (H - T - B);
    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': o.label || '' });
    [0, 0.5, 1].forEach((ratio) => {
      const gy = H - B - ratio * (H - T - B);
      svg.appendChild(svgEl('line', {
        x1: L, y1: gy, x2: W - R, y2: gy,
        stroke: 'rgba(148,163,184,0.18)', 'stroke-width': 1,
        'stroke-dasharray': ratio === 0 ? '' : '3 4',
      }));
      const tick = svgEl('text', { x: L - 6, y: gy + 3, 'font-size': 7, 'text-anchor': 'end', fill: 'currentColor', opacity: 0.55 });
      tick.textContent = Math.round(max * ratio) + (o.unit || '');
      svg.appendChild(tick);
    });
    const pts = rows.map((r, i) => [x(i), y(r.value)]);
    const base = H - B;
    const area = `M${L} ${base} ` + pts.map((p) => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + ` L${pts[pts.length - 1][0].toFixed(1)} ${base} Z`;
    svg.appendChild(svgEl('path', { d: area, fill: 'rgba(46,230,197,0.13)', stroke: 'none' }));
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    svg.appendChild(svgEl('path', { d: line, fill: 'none', stroke: '#2ee6c5', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    rows.forEach((r, i) => {
      const [px, py] = pts[i];
      svg.appendChild(svgEl('circle', {
        cx: px, cy: py, r: 3.2,
        fill: o.color ? o.color(r) : '#2ee6c5',
        stroke: '#0b0f14', 'stroke-width': 1.2,
      }));
      if (n <= 8 || i === 0 || i === n - 1) {
        const val = svgEl('text', { x: px, y: py - 7, 'font-size': 7.5, 'font-weight': 600, 'text-anchor': 'middle', fill: 'currentColor', opacity: 0.85 });
        val.textContent = o.fmt ? o.fmt(r.value) : Math.round(vizNum(r.value)) + (o.unit || '');
        svg.appendChild(val);
      }
      const lab = svgEl('text', { x: px, y: H - 8, 'font-size': 7, 'text-anchor': 'middle', fill: 'currentColor', opacity: 0.6 });
      lab.textContent = String(r.label || '');
      svg.appendChild(lab);
    });
    box.appendChild(svg);
    return box;
  };

  /* One ring with a legend that gives the count and the share. */
  const vizDonut = (rows) => {
    const clean = rows.filter((r) => vizNum(r.value) > 0);
    const total = clean.reduce((n, r) => n + vizNum(r.value), 0);
    const wrap = mkEl('div', 'viz-donut-wrap');
    const ring = mkEl('div', 'viz-donut');
    let acc = 0;
    const segs = clean.map((r) => {
      const from = (acc / total) * 100;
      acc += vizNum(r.value);
      const to = (acc / total) * 100;
      return `${r.color} ${from.toFixed(2)}% ${to.toFixed(2)}%`;
    });
    ring.style.background = segs.length
      ? `conic-gradient(${segs.join(', ')})`
      : 'conic-gradient(rgba(148,163,184,0.22) 0 100%)';
    const top = clean.slice().sort((a, b) => vizNum(b.value) - vizNum(a.value))[0];
    const inner = mkEl('div', 'viz-donut-in');
    inner.append(
      mkEl('strong', '', total ? Math.round((vizNum(top.value) / total) * 100) + '%' : '0%'),
      mkEl('small', '', top ? top.label : '')
    );
    ring.appendChild(inner);
    const ul = mkEl('ul', 'viz-legend');
    rows.forEach((r) => {
      const li = mkEl('li');
      const dot = mkEl('i');
      dot.style.background = r.color;
      const pct = total ? Math.round((vizNum(r.value) / total) * 100) : 0;
      li.append(dot, mkEl('span', '', r.label), mkEl('b', '', `\u2066${Math.round(vizNum(r.value))} · ${pct}%\u2069`));
      ul.appendChild(li);
    });
    wrap.append(ring, ul);
    return wrap;
  };

  const drawVisuals = () => {
    const box = $('#qaVisuals');
    if (!box) return;
    box.textContent = '';
    const sat = (Q.sat || []).filter((s) => s && vizNum(s.rating) > 0);
    const actions = (Q.actions || []).filter((a) => a);
    const risks = (Q.risks || []).filter((r) => r).map((r) => Object.assign({}, r, { score: fdScore(r) }));

    /* 1 — satisfaction curve: the average of each day, last eight days with data */
    const byDay = {};
    sat.forEach((s) => {
      const ts = Number(s.ts) || Date.now();
      const key = new Date(ts).toISOString().slice(0, 10);
      byDay[key] = byDay[key] || { sum: 0, n: 0 };
      byDay[key].sum += vizNum(s.rating);
      byDay[key].n += 1;
    });
    const trend = Object.keys(byDay).sort().slice(-8).map((d) => ({
      label: d.slice(5).replace('-', '/'),
      value: byDay[d].sum / byDay[d].n,
    }));
    box.appendChild(trend.length
      ? vizCard(t('vzTrend'), vizLine(trend, {
        max: 5, unit: '/5', label: t('vzTrend'),
        fmt: (v) => (Math.round(v * 10) / 10) + '/5',
        color: (r) => scoreColor((r.value / 5) * 100),
      }), t('vzTrendNote'))
      : vizCard(t('vzTrend'), vizEmpty()));

    /* 2 — ISO 19011 criteria curve, the same scores as the gauge and radar */
    const crit = criteriaScores();
    if (crit.length >= 2) {
      const curve = vizLine(crit.map((c, i) => ({
        label: String(i + 1), value: c.score,
      })), { max: 100, unit: '%', label: t('vzCriteria'), color: (r) => scoreColor(r.value) });
      /* The curve stays readable with numbers; the key names each criterion. */
      const key = mkEl('ul', 'viz-key');
      crit.forEach((c, i) => {
        const li = mkEl('li');
        li.append(mkEl('b', '', String(i + 1)), mkEl('span', '', String(c.name)));
        key.appendChild(li);
      });
      curve.appendChild(key);
      box.appendChild(vizCard(t('vzCriteria'), curve, t('vzCriteriaNote')));
    } else {
      box.appendChild(vizCard(t('vzCriteria'), vizEmpty()));
    }

    /* 3 — KPI achievement curve: value ÷ target as a percentage */
    const kpiSource = (Q.kpis || []).filter((k) => k && vizNum(k.target) > 0).slice(0, 8);
    if (kpiSource.length) {
      const kpiCurve = vizLine(kpiSource.map((k, i) => ({
        label: String(i + 1),
        value: (vizNum(k.value) / vizNum(k.target)) * 100,
      })), {
        max: Math.max(100, Math.ceil(Math.max.apply(null, kpiSource.map((k) => (vizNum(k.value) / vizNum(k.target)) * 100)) / 25) * 25),
        unit: '%', label: t('vzKpi'),
        color: (r) => scoreColor(r.value >= 100 ? 100 : r.value >= 70 ? 70 : 30),
      });
      /* The curve stays readable with numbers; the key gives value, target and share. */
      const kpiKey = mkEl('ul', 'viz-key viz-key-wide');
      kpiSource.forEach((k, i) => {
        const li = mkEl('li');
        li.append(
          mkEl('b', '', String(i + 1)),
          mkEl('span', '', String(k.name || '')),
          mkEl('em', 'viz-key-val', num(`${k.value} / ${k.target}`))
        );
        kpiKey.appendChild(li);
      });
      kpiCurve.appendChild(kpiKey);
      box.appendChild(vizCard(t('vzKpi'), kpiCurve, t('vzKpiNote')));
    } else {
      box.appendChild(vizCard(t('vzKpi'), vizEmpty()));
    }

    /* 4 — action status as shares of all actions */
    const stCount = { open: 0, progress: 0, closed: 0 };
    actions.forEach((a) => { const s = a.status === 'closed' ? 'closed' : a.status === 'progress' ? 'progress' : 'open'; stCount[s] += 1; });
    box.appendChild(actions.length
      ? vizCard(t('vzActions'), vizDonut([
        { label: t('stOpen'), value: stCount.open, color: '#f26d6d' },
        { label: t('stProgress'), value: stCount.progress, color: '#f0b429' },
        { label: t('stClosed'), value: stCount.closed, color: '#2ee6c5' },
      ]), t('vzActionsNote'))
      : vizCard(t('vzActions'), vizEmpty()));

    /* 5 — risk levels as shares of all risks */
    const bands = { high: 0, mid: 0, low: 0 };
    risks.forEach((r) => { bands[fdLevel(r.score)] += 1; });
    box.appendChild(risks.length
      ? vizCard(t('vzRisks'), vizDonut([
        { label: t('high') + ' · 15–25', value: bands.high, color: '#f26d6d' },
        { label: t('mid') + ' · 7–14', value: bands.mid, color: '#f0b429' },
        { label: t('low') + ' · 1–6', value: bands.low, color: '#2ee6c5' },
      ]), t('vzRisksNote'))
      : vizCard(t('vzRisks'), vizEmpty()));

    /* 6 — spread of the satisfaction ratings, 5 down to 1 */
    const ratingRows = [5, 4, 3, 2, 1].map((v) => ({
      label: v + ' ★',
      value: sat.filter((s) => Math.round(vizNum(s.rating)) === v).length,
      color: v >= 4 ? '#2ee6c5' : v === 3 ? '#f0b429' : '#f26d6d',
    }));
    box.appendChild(sat.length
      ? vizCard(t('vzRatings'), vizDonut(ratingRows), t('vzRatingsNote'))
      : vizCard(t('vzRatings'), vizEmpty()));
  };

  const renderAnalytics = () => {
    renderScores();
    drawGauge();
    drawRadar();
    drawKpiBars();
    drawRiskMatrix();
    drawVisuals();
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
    if (dbOnly && !dbLoaded) await pullDbQuality();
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
      persistQuality().then(() => {});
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
    $('#langBtn').setAttribute('aria-label', lang === 'ar' ? 'التبديل إلى الإنجليزية' : lang === 'fr' ? 'Passer à l’arabe' : 'Switch to French');
    document.title = lang === 'ar' ? 'لوحة التحكم — UniQual AI' : lang === 'fr' ? 'Tableau de bord — UniQual AI' : 'Dashboard — UniQual AI';
    const status = $('#aiStatus');
    status.querySelector('span').textContent = t(status.classList.contains('off') ? 'aiOffline' : 'aiOnline');
  };

  const renderAll = () => {
    if (window.UQISO && window.UQISO.sync(Q)) persistQuality().then(() => {});
    renderScores();
    renderStatic();
    renderIdentity();
    renderHero();
    renderKpis();
    renderChart();
    renderActivity();
    renderAccount();
    renderPlans();
    renderQuality();
    renderAdvice();
    renderAnalytics();
    renderCompare();
    maybeInsight();
    bindTouch();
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
        body: JSON.stringify({ messages: [{ role: 'user', content: prompt }], lang, role: session.role || '', email: session.email || '', stream: true }),
      });
      if (!res.ok) throw new Error('AI ' + res.status);
      const type = String(res.headers.get('content-type') || '');
      let answer = '';
      if (type.includes('text/event-stream') && res.body) {
        /* The text shows while the model writes, so the card answers at once. */
        aiAnswer.hidden = false;
        aiAnswer.textContent = '';
        const p = document.createElement('p');
        aiAnswer.appendChild(p);
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = '';
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const parts = buf.split('\n\n');
          buf = parts.pop() || '';
          for (const part of parts) {
            const line = part.split('\n').find((l) => l.trim().startsWith('data:'));
            if (!line) continue;
            let msg = null;
            try { msg = JSON.parse(line.trim().slice(5).trim()); } catch (e) { continue; }
            if (msg.delta) { answer += msg.delta; p.textContent = answer; }
            else if (msg.error && !answer) throw new Error(msg.error);
          }
        }
      } else {
        const json = await res.json();
        answer = json && json.answer ? String(json.answer) : '';
      }
      if (!answer) throw new Error('empty');
      renderAnswer(answer);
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
    persistQuality().then(() => {});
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
    persistQuality().then(() => {});
    renderQuality();
  });

  const compareBtn = $('#compareBtn');
  if (compareBtn) compareBtn.addEventListener('click', askCompare);

  /* ---------------- professional report: printable A4 document (PDF) ---------------- */
  const REPORT_UI = {
    ar: {
      kicker: 'UNIQUAL AI · QUALITY REPORT', title: 'تقرير الجودة والتطبيق',
      sub: 'ISO 21001:2025 · ISO 19011 · تقرير مولّد من بيانات الحساب',
      account: 'بيانات الحساب', org: 'المؤسسة', role: 'نوع الحساب', created: 'تاريخ الإصدار', period: 'الفترة',
      summary: 'الملخص التنفيذي', coverage: 'تغطية الأدلة', satisfaction: 'رضا المستفيدين',
      openActions: 'إجراءات غير مغلقة', isoApply: 'تطبيق ISO 19011',
      insight: 'القراءة الذكية', risk: 'أكبر خطر', next: 'الخطوة التالية',
      criteria: 'تقييم معايير التدقيق', criterion: 'المعيار', level: 'المستوى', note: 'الملاحظة',
      kpis: 'مؤشرات الأداء مقابل الأهداف', kpi: 'المؤشر', value: 'القيمة', target: 'الهدف', ach: 'الإنجاز', state: 'الحالة',
      onTarget: 'ضمن الهدف', below: 'دون الهدف', above: 'فوق الهدف',
      actionsT: 'عدم المطابقة والإجراءات التصحيحية', ref: 'الرقم', action: 'الإجراء', status: 'الحالة',
      risksT: 'سجل المخاطر والفرص', riskT: 'الخطر', prob: 'الاحتمال', impact: 'الأثر', score: 'الدرجة', band: 'التقييم',
      reqsT: 'المتطلبات والأدلة', req: 'المتطلب', evidence: 'الدليل موجود', noEvidence: 'ينقص دليل',
      recsT: 'أولويات التحسين', why: 'السبب', prio: 'الأولوية',
      usage: 'استخدام المنصة', msgs: 'رسائل', files: 'ملفات', days: 'أيام نشاط',
      foot: 'تقرير مولّد تلقائيًا من بيانات هذا الحساب في UniQual AI. الأرقام مأخوذة من السجلات المحفوظة فقط، والتحليل الذكي قابل للمراجعة البشرية قبل الاعتماد.',
      page: 'صفحة', of: 'من', empty: 'لا بيانات مسجّلة في هذا القسم.',
      print: 'طباعة / حفظ PDF', close: 'إغلاق', hint: 'اختر «حفظ ك PDF» في نافذة الطباعة للحصول على الملف.',
    },
    en: {
      kicker: 'UNIQUAL AI · QUALITY REPORT', title: 'Quality and Compliance Report',
      sub: 'ISO 21001:2025 · ISO 19011 · generated from this account’s data',
      account: 'Account', org: 'Organisation', role: 'Account type', created: 'Issued', period: 'Period',
      summary: 'Executive summary', coverage: 'Evidence coverage', satisfaction: 'Beneficiary satisfaction',
      openActions: 'Open actions', isoApply: 'ISO 19011 application',
      insight: 'AI reading', risk: 'Top risk', next: 'Next step',
      criteria: 'Audit criteria assessment', criterion: 'Criterion', level: 'Level', note: 'Note',
      kpis: 'KPIs against targets', kpi: 'Indicator', value: 'Value', target: 'Target', ach: 'Achieved', state: 'Status',
      onTarget: 'On target', below: 'Below target', above: 'Above target',
      actionsT: 'Nonconformities and corrective actions', ref: 'No.', action: 'Action', status: 'Status',
      risksT: 'Risk and opportunity register', riskT: 'Risk', prob: 'Probability', impact: 'Impact', score: 'Score', band: 'Level',
      reqsT: 'Requirements and evidence', req: 'Requirement', evidence: 'Evidence on file', noEvidence: 'Evidence missing',
      recsT: 'Improvement priorities', why: 'Reason', prio: 'Priority',
      usage: 'Platform usage', msgs: 'Messages', files: 'Files', days: 'Active days',
      foot: 'Generated automatically from this account’s data in UniQual AI. Numbers come only from saved records; AI analysis stays subject to human review.',
      page: 'Page', of: 'of', empty: 'No records in this section.',
      print: 'Print / Save as PDF', close: 'Close', hint: 'Choose “Save as PDF” in the print dialog to get the file.',
    },
    fr: {
      kicker: 'UNIQUAL AI · RAPPORT QUALITÉ', title: 'Rapport qualité et conformité',
      sub: 'ISO 21001:2025 · ISO 19011 · généré à partir des données du compte',
      account: 'Compte', org: 'Établissement', role: 'Type de compte', created: 'Émis le', period: 'Période',
      summary: 'Synthèse exécutive', coverage: 'Couverture des preuves', satisfaction: 'Satisfaction des bénéficiaires',
      openActions: 'Actions ouvertes', isoApply: 'Application ISO 19011',
      insight: 'Lecture IA', risk: 'Risque principal', next: 'Prochaine étape',
      criteria: 'Évaluation des critères d’audit', criterion: 'Critère', level: 'Niveau', note: 'Observation',
      kpis: 'Indicateurs face aux cibles', kpi: 'Indicateur', value: 'Valeur', target: 'Cible', ach: 'Atteint', state: 'État',
      onTarget: 'Dans la cible', below: 'Sous la cible', above: 'Au-dessus',
      actionsT: 'Non-conformités et actions correctives', ref: 'N°', action: 'Action', status: 'État',
      risksT: 'Registre des risques', riskT: 'Risque', prob: 'Probabilité', impact: 'Impact', score: 'Score', band: 'Niveau',
      reqsT: 'Exigences et preuves', req: 'Exigence', evidence: 'Preuve disponible', noEvidence: 'Preuve manquante',
      recsT: 'Priorités d’amélioration', why: 'Raison', prio: 'Priorité',
      usage: 'Usage de la plateforme', msgs: 'Messages', files: 'Fichiers', days: 'Jours actifs',
      foot: 'Rapport généré automatiquement depuis les données du compte dans UniQual AI. Les chiffres proviennent des enregistrements sauvegardés ; l’analyse IA reste soumise à revue humaine.',
      page: 'Page', of: 'sur', empty: 'Aucune donnée dans cette section.',
      print: 'Imprimer / PDF', close: 'Fermer', hint: 'Choisissez « Enregistrer au format PDF » dans la boîte d’impression.',
    },
  };
  const reportT = (k) => (REPORT_UI[lang] && REPORT_UI[lang][k]) || REPORT_UI.ar[k] || k;

  const buildReportHTML = () => {
    const esc = (v) => String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const rtl = lang === 'ar';
    const reqs = Q.reqs || [], actions = Q.actions || [], kpis = Q.kpis || [], risks = Q.risks || [], sat = Q.sat || [];
    const covered = reqs.filter((r) => r && r.evidence).length;
    const coverage = reqs.length ? Math.round((covered / reqs.length) * 100) : 0;
    const avgSat = sat.length ? sat.reduce((n, s) => n + (Number(s.rating) || 0), 0) / sat.length : 0;
    const openA = actions.filter((a) => a && a.status !== 'closed').length;
    const closedA = actions.filter((a) => a && a.status === 'closed').length;
    const criteria = (Q.advice && Array.isArray(Q.advice.criteria) && Q.advice.criteria.length)
      ? Q.advice.criteria
      : (Q.compare && Array.isArray(Q.compare.criteria) ? Q.compare.criteria : []);
    const app = Q.advice ? Number(Q.advice.application) || 0
      : Q.compare ? Number(Q.compare.application) || 0 : null;
    const recs = (Q.advice && Q.advice.recommendations) || (Q.compare && Q.compare.priorities) || [];
    const insight = Q.insight && Q.insight.lang === lang && Array.isArray(Q.insight.points) ? Q.insight : null;
    const now = new Date();
    const stamp = (d) => d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : lang === 'fr' ? 'fr-FR' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
    const lvl = { strong: t('lvlStrong'), partial: t('lvlPartial'), missing: t('lvlMissing') };
    const pr = { high: t('prioHigh'), medium: t('prioMedium'), low: t('prioLow') };
    const st = { open: t('stOpen'), progress: t('stProgress'), closed: t('stClosed') };
    const band = (s) => (s >= 15 ? t('high') : s >= 7 ? t('mid') : t('low'));
    const color = (v) => (v >= 70 ? '#0f766e' : v >= 40 ? '#b45309' : '#b91c1c');
    const pct = (v, cl) => `<span class="pill" style="color:${cl};border-color:${cl}">${esc(v)}</span>`;
    const row = (cells) => `<tr>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`;
    const th = (cells) => `<tr>${cells.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>`;
    const emptyRow = (n) => `<tr><td colspan="${n}" class="empty">${esc(reportT('empty'))}</td></tr>`;

    const criteriaRows = criteria.length ? criteria.map((c) => {
      const sc = Number(c.score);
      const lv = c.level || (sc >= 80 ? 'strong' : sc >= 40 ? 'partial' : 'missing');
      return row([esc(c.name), pct(lvl[lv] || lv, color(Number.isFinite(sc) ? sc : 0)), esc(c.note || c.gap || '—')]);
    }).join('') : emptyRow(3);

    const kpiRows = kpis.length ? kpis.map((k) => {
      const value = Number(k.value) || 0, target = Number(k.target) || 0;
      const ach = target > 0 ? Math.round((value / target) * 100) : 0;
      const good = ach >= 100;
      return row([
        esc(k.name),
        `<b>${esc(value)}</b>`,
        esc(target),
        `<span class="bar"><i style="width:${Math.min(100, ach)}%;background:${good ? '#0f766e' : '#b45309'}"></i></span> ${esc(ach)}%`,
        pct(good ? reportT('onTarget') : reportT('below'), good ? '#0f766e' : '#b45309'),
      ]);
    }).join('') : emptyRow(5);

    const actionRows = actions.length ? actions.map((a, i) => {
      const s = a.status || 'open';
      const cl = s === 'closed' ? '#0f766e' : s === 'progress' ? '#b45309' : '#b91c1c';
      return row([`<span class="mono">${String(i + 1).padStart(2, '0')}</span>`, esc(a.title), pct(st[s] || s, cl)]);
    }).join('') : emptyRow(3);

    const riskRows = risks.length ? risks.slice(0, 20).map((r) => {
      const s = (Number(r.prob) || 0) * (Number(r.impact) || 0);
      const cl = s >= 15 ? '#b91c1c' : s >= 7 ? '#b45309' : '#0f766e';
      return row([esc(r.title), esc(r.prob), esc(r.impact), `<b style="color:${cl}">${s}</b>`, pct(band(s), cl)]);
    }).join('') : emptyRow(5);

    const reqRows = reqs.length ? reqs.map((r) => row([
      esc(r.name),
      pct(r.evidence ? reportT('evidence') : reportT('noEvidence'), r.evidence ? '#0f766e' : '#b91c1c'),
    ])).join('') : emptyRow(2);

    const recRows = recs.length ? recs.map((r, i) => row([
      `<span class="mono">${String(i + 1).padStart(2, '0')}</span>`,
      `<b>${esc(r.title)}</b>${r.why ? `<div class="why">${esc(r.why)}</div>` : ''}`,
      pct(pr[r.priority] || pr.medium, r.priority === 'high' ? '#b91c1c' : r.priority === 'low' ? '#0f766e' : '#b45309'),
    ])).join('') : emptyRow(3);

    const insightBlock = insight ? `
      <section class="card accent">
        <h2>${esc(reportT('insight'))}</h2>
        ${insight.headline ? `<p class="lead">${esc(insight.headline)}</p>` : ''}
        <ol class="pts">${insight.points.map((p) => `<li><b>${esc(p.title)}</b>${p.text ? ` — ${esc(p.text)}` : ''}</li>`).join('')}</ol>
        ${insight.risk ? `<p class="kv"><span>${esc(reportT('risk'))}</span>${esc(insight.risk)}</p>` : ''}
        ${insight.next ? `<p class="kv next"><span>${esc(reportT('next'))}</span>${esc(insight.next)}</p>` : ''}
      </section>` : '';

    const satName = { students: t('satStudents'), faculty: t('satFaculty'), staff: t('satStaff'), beneficiaries: t('satBenef') };
    const satLine = sat.length
      ? `<div class="sat">${sat.slice(0, 6).map((s) => `<span class="chip">${esc(satName[s.audience] || s.audience || '')} · ${'★'.repeat(Math.round(Number(s.rating) || 0))}</span>`).join('')}</div>`
      : '';

    return `<!doctype html>
<html lang="${lang}" dir="${rtl ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(reportT('title'))} — UniQual AI</title>
<style>
  @page { size: A4; margin: 14mm 12mm 16mm; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 24px; background: #eef2f5; color: #101a23;
    font-family: "Segoe UI", "Noto Naskh Arabic", "Dubai", Tahoma, Arial, sans-serif; font-size: 12px; line-height: 1.65; }
  .sheet { max-width: 820px; margin: 0 auto; background: #fff; padding: 30px 32px 28px; border-radius: 6px;
    box-shadow: 0 12px 40px rgba(16, 26, 35, .12); }
  .topbar { display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; align-items: center;
    padding: 8px 0 18px; }
  .topbar .hint { font-size: 11px; color: #5b6b78; }
  .topbar button { font: inherit; font-size: 12px; padding: 8px 14px; border-radius: 6px; border: 1px solid #0f766e;
    background: #0f766e; color: #fff; cursor: pointer; }
  .topbar button.ghost { background: #fff; color: #0f766e; }
  header.brand { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px;
    border-bottom: 2px solid #0f766e; padding-bottom: 14px; }
  .logo { font-weight: 800; font-size: 20px; letter-spacing: .04em; color: #0f766e; }
  .logo span { color: #101a23; }
  .kicker { font-family: ui-monospace, Consolas, monospace; font-size: 9.5px; letter-spacing: .18em; color: #5b6b78; text-transform: uppercase; }
  h1 { margin: 6px 0 2px; font-size: 21px; line-height: 1.35; }
  .sub { color: #5b6b78; font-size: 11.5px; }
  .seal { text-align: ${rtl ? 'left' : 'right'}; font-size: 10.5px; color: #5b6b78; }
  .seal b { display: block; color: #101a23; font-size: 12px; }
  .meta { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px 22px; margin: 16px 0 6px; font-size: 11.5px; }
  .meta div { display: flex; gap: 8px; border-bottom: 1px dotted #d3dde5; padding-bottom: 4px; }
  .meta span { color: #5b6b78; min-width: 82px; }
  .cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 16px 0 4px; }
  .stat { border: 1px solid #dbe4ec; border-radius: 6px; padding: 10px 12px; }
  .stat small { display: block; font-size: 9px; letter-spacing: .1em; text-transform: uppercase; color: #5b6b78; }
  .stat b { font-size: 20px; line-height: 1.3; }
  h2 { font-size: 13px; margin: 22px 0 8px; padding-${rtl ? 'right' : 'left'}: 9px;
    border-${rtl ? 'right' : 'left'}: 3px solid #0f766e; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; }
  th { background: #f2f6f9; text-align: ${rtl ? 'right' : 'left'}; font-weight: 700; color: #33475b;
    padding: 7px 9px; border-bottom: 1px solid #cfdae4; }
  td { padding: 6px 9px; border-bottom: 1px solid #e6edf3; vertical-align: top; }
  tr:nth-child(even) td { background: #fafcfd; }
  .mono { font-family: ui-monospace, Consolas, monospace; color: #5b6b78; }
  .pill { display: inline-block; padding: 1px 8px; border: 1px solid; border-radius: 999px; font-size: 10px; white-space: nowrap; }
  .bar { display: inline-block; width: 78px; height: 6px; background: #e6edf3; border-radius: 3px; vertical-align: middle; overflow: hidden; }
  .bar i { display: block; height: 100%; }
  .why { color: #5b6b78; font-size: 10.5px; margin-top: 1px; }
  .empty { color: #8a97a3; text-align: center; font-style: italic; }
  .card.accent { border: 1px solid #cfe3e0; background: #f7fbfa; border-radius: 6px; padding: 4px 14px 12px; margin-top: 18px; }
  .card.accent h2 { margin-top: 12px; }
  .lead { font-weight: 600; color: #0f766e; margin: 2px 0 8px; }
  .pts { margin: 0 0 8px; padding-${rtl ? 'right' : 'left'}: 18px; }
  .pts li { margin-bottom: 4px; }
  .kv { margin: 4px 0; } .kv span { color: #5b6b78; font-weight: 600; }
  .kv.next { border-top: 1px dashed #cfe3e0; padding-top: 6px; }
  .sat { margin-top: 6px; display: flex; gap: 6px; flex-wrap: wrap; }
  .chip { border: 1px solid #dbe4ec; border-radius: 999px; padding: 1px 8px; font-size: 10px; color: #33475b; }
  footer { margin-top: 24px; border-top: 1px solid #dbe4ec; padding-top: 9px; font-size: 10px; color: #5b6b78;
    display: flex; justify-content: space-between; gap: 14px; }
  @media print {
    body { background: #fff; padding: 0; font-size: 10.5px; }
    .sheet { max-width: none; padding: 0; border-radius: 0; box-shadow: none; }
    .topbar { display: none; }
    h2 { break-after: avoid; }
    table { break-inside: auto; } tr { break-inside: avoid; }
    .card.accent { break-inside: avoid; }
  }
</style>
</head>
<body>
<div class="sheet">
  <div class="topbar">
    <span class="hint">${esc(reportT('hint'))}</span>
    <span><button type="button" id="doPrint">${esc(reportT('print'))}</button>
    <button type="button" class="ghost" onclick="window.close()">${esc(reportT('close'))}</button></span>
  </div>
  <header class="brand">
    <div>
      <div class="logo">Uni<span>Qual</span> AI</div>
      <div class="kicker">${esc(reportT('kicker'))}</div>
      <h1>${esc(reportT('title'))}</h1>
      <div class="sub">${esc(reportT('sub'))}</div>
    </div>
    <div class="seal">
      <b>${esc(stamp(now))}</b>
      ${esc(reportT('created'))}<br>
      ${esc(session.email)}
    </div>
  </header>
  <div class="meta">
    <div><span>${esc(reportT('account'))}</span>${esc(session.name || '—')}</div>
    <div><span>${esc(reportT('role'))}</span>${esc(roleName())}</div>
    <div><span>${esc(reportT('org'))}</span>${esc(orgLine() || '—')}</div>
    <div><span>${esc(reportT('period'))}</span>${esc(stamp(new Date(now.getTime() - 1000 * 60 * 60 * 24 * 30)))} — ${esc(stamp(now))}</div>
  </div>
  <div class="cards">
    <div class="stat"><small>${esc(reportT('coverage'))}</small><b style="color:${color(coverage)}">${coverage}%</b> <span class="mono">${covered}/${reqs.length}</span></div>
    <div class="stat"><small>${esc(reportT('satisfaction'))}</small><b>${sat.length ? avgSat.toFixed(1) : '—'}${sat.length ? ' / 5' : ''}</b></div>
    <div class="stat"><small>${esc(reportT('openActions'))}</small><b style="color:${openA ? '#b45309' : '#0f766e'}">${openA}</b> <span class="mono">${actions.length}</span></div>
    <div class="stat"><small>${esc(reportT('isoApply'))}</small><b style="color:${app === null ? '#5b6b78' : color(app)}">${app === null ? '—' : app + '%'}</b></div>
  </div>
  ${satLine}
  ${insightBlock}
  <h2>${esc(reportT('kpis'))}</h2>
  <table>
    <thead>${th([reportT('kpi'), reportT('value'), reportT('target'), reportT('ach'), reportT('state')])}</thead>
    <tbody>${kpiRows}</tbody>
  </table>
  <h2>${esc(reportT('criteria'))}</h2>
  <table>
    <thead>${th([reportT('criterion'), reportT('level'), reportT('note')])}</thead>
    <tbody>${criteriaRows}</tbody>
  </table>
  <h2>${esc(reportT('actionsT'))}</h2>
  <table>
    <thead>${th([reportT('ref'), reportT('action'), reportT('status')])}</thead>
    <tbody>${actionRows}</tbody>
  </table>
  <h2>${esc(reportT('risksT'))}</h2>
  <table>
    <thead>${th([reportT('riskT'), reportT('prob'), reportT('impact'), reportT('score'), reportT('band')])}</thead>
    <tbody>${riskRows}</tbody>
  </table>
  <h2>${esc(reportT('reqsT'))}</h2>
  <table>
    <thead>${th([reportT('req'), reportT('evidence')])}</thead>
    <tbody>${reqRows}</tbody>
  </table>
  <h2>${esc(reportT('recsT'))}</h2>
  <table>
    <thead>${th([reportT('ref'), reportT('action'), reportT('prio')])}</thead>
    <tbody>${recRows}</tbody>
  </table>
  <h2>${esc(reportT('usage'))}</h2>
  <div class="meta">
    <div><span>${esc(reportT('msgs'))}</span>${esc(u.messages || 0)}</div>
    <div><span>${esc(reportT('files'))}</span>${esc(u.files || 0)}</div>
    <div><span>${esc(reportT('days'))}</span>${esc(activeDays())}</div>
    <div><span>UniQual AI</span>v1.0 · ${esc(session.email)}</div>
  </div>
  <footer>
    <span>${esc(reportT('foot'))}</span>
    <span class="mono">UniQual AI</span>
  </footer>
</div>
<script>
document.getElementById('doPrint').addEventListener('click', function () { window.print(); });
window.addEventListener('load', function () { setTimeout(function () { window.print(); }, 350); });
</script>
</body>
</html>`;
  };

  $('#exportBtn').addEventListener('click', () => {
    if (!hasQuality() && !(Q.advice && Q.advice.criteria && Q.advice.criteria.length)) {
      return showToast(t('exportEmpty'));
    }
    const win = window.open('', '_blank');
    if (!win) return showToast(t('exportEmpty'));
    win.document.open();
    win.document.write(buildReportHTML());
    win.document.close();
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
    const counts = { sat: 0, kpis: 0, actions: 0, risks: 0, reqs: 0 };

    if (data.satisfaction && data.satisfaction.rating) {
      Q.sat.unshift({
        id: newId(),
        rating: Math.min(5, Math.max(1, Math.round(Number(data.satisfaction.rating)) || 3)),
        audience: ['students', 'faculty', 'staff', 'beneficiaries'].includes(data.satisfaction.audience) ? data.satisfaction.audience : 'students',
        note: String(data.satisfaction.note || '').slice(0, 90), src, ts: Date.now(),
      });
      n += 1; counts.sat += 1;
    }
    (Array.isArray(data.kpis) ? data.kpis : []).forEach((k) => {
      const name = String(k && k.name || '').trim().slice(0, 60);
      const value = Number(k && k.value);
      if (!name || !Number.isFinite(value)) return;
      const target = Number(k && k.target);
      const note = String(k && k.note || '').slice(0, 90);
      const found = Q.kpis.find((x) => keyOf(x.name) === keyOf(name));
      if (found) { found.value = value; if (target > 0) found.target = target; if (note) found.note = note; found.src = src; }
      else Q.kpis.push({ id: newId(), name, value, target: target > 0 ? target : 100, note, src });
      n += 1; counts.kpis += 1;
    });
    (Array.isArray(data.actions) ? data.actions : []).forEach((a) => {
      const title = String(a && a.title || '').trim().slice(0, 80);
      if (!title) return;
      const status = ['open', 'progress', 'closed'].includes(a && a.status) ? a.status : 'open';
      const extra = {
        owner: String(a && a.owner || '').slice(0, 40),
        due: String(a && a.due || '').slice(0, 40),
        note: String(a && a.note || '').slice(0, 90),
      };
      const found = Q.actions.find((x) => keyOf(x.title) === keyOf(title));
      if (found) { found.status = status; Object.assign(found, extra); found.src = src; }
      else Q.actions.push(Object.assign({ id: newId(), title, status, src }, extra));
      n += 1; counts.actions += 1;
    });
    (Array.isArray(data.risks) ? data.risks : []).forEach((r) => {
      const title = String(r && r.title || '').trim().slice(0, 80);
      if (!title) return;
      const prob = Number(r && r.probability) || 1;
      const impact = Number(r && r.impact) || 1;
      const extra = {
        cause: String(r && r.cause || '').slice(0, 140),
        effect: String(r && r.effect || '').slice(0, 120),
        treatment: String(r && r.treatment || '').slice(0, 140),
      };
      const found = Q.risks.find((x) => keyOf(x.title) === keyOf(title));
      if (found) { found.prob = prob; found.impact = impact; Object.assign(found, extra); found.src = src; }
      else Q.risks.push(Object.assign({ id: newId(), title, prob, impact, src }, extra));
      n += 1; counts.risks += 1;
    });
    (Array.isArray(data.requirements) ? data.requirements : []).forEach((r) => {
      const name = String(r && r.name || '').trim().slice(0, 90);
      if (!name) return;
      const note = String(r && r.note || '').slice(0, 90);
      const found = Q.reqs.find((x) => !x.key && keyOf(x.name) === keyOf(name));
      if (found) { if (r.evidence) found.evidence = true; if (note) found.note = note; found.src = src; }
      else Q.reqs.push({ id: newId(), name, evidence: !!r.evidence, note, src });
      n += 1; counts.reqs += 1;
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

    /* The analysis stays readable after the file is closed. */
    const summary = typeof data.summary === 'string' ? data.summary.trim().slice(0, 320) : '';
    if (summary) Q.summary = summary;
    if (!Array.isArray(Q.notes)) Q.notes = [];
    (Array.isArray(data.notes) ? data.notes : []).forEach((item) => {
      const text = String((item && item.text) || (typeof item === 'string' ? item : '')).trim();
      if (!text) return;
      if (Q.notes.some((x) => keyOf(x.text) === keyOf(text))) return;
      Q.notes.unshift({ id: newId(), text: text.slice(0, 120), src, ts: Date.now() });
      n += 1;
    });
    Q.notes = Q.notes.slice(0, 12);
    if (!Array.isArray(Q.plan)) Q.plan = [];
    (Array.isArray(data.plan) ? data.plan : []).forEach((item) => {
      const step = String(item && item.step || '').trim();
      if (!step) return;
      if (Q.plan.some((x) => keyOf(x.step) === keyOf(step))) return;
      Q.plan.push({
        id: newId(), step: step.slice(0, 90),
        when: String(item && item.when || '').slice(0, 40),
        owner: String(item && item.owner || '').slice(0, 40),
        src,
      });
      n += 1;
    });
    Q.plan = Q.plan.slice(0, 8);
    /* New numbers make the old AI brief stale: it is generated again. */
    if (n) Q.insight = null;

    /* Every uploaded file keeps its own record counts, so the dashboard shows all of them. */
    if (!Array.isArray(Q.files)) Q.files = [];
    const rec = Q.files.find((f) => f && keyOf(f.name) === keyOf(src));
    if (rec) Object.assign(rec, counts, { ts: Date.now() });
    else Q.files.unshift(Object.assign({ id: newId(), name: src, ts: Date.now() }, counts));
    Q.files = Q.files.slice(0, 12);

    Q.sat = Q.sat.slice(0, 20);
    Q.kpis = Q.kpis.slice(0, 20);
    Q.actions = Q.actions.slice(0, 20);
    Q.risks = Q.risks.slice(0, 20);
    Q.reqs = Q.reqs.slice(0, 60);
    return n;
  };

  const pickMsg = (ar, en, fr) => (lang === 'ar' ? ar : lang === 'fr' ? fr : en);
  /* A reading or an AI call must never leave the button stuck in "reading". */
  const withLimit = (promise, ms, reason) => Promise.race([
    promise,
    new Promise((_, reject) => { setTimeout(() => reject(new Error(reason || 'timeout')), ms); }),
  ]);
  /* One path for every upload: the PDF button and the assistant attach button
     both read the file, fill the board and keep a readable analysis. */
  const analyseToBoard = async (file) => {
    const text = await withLimit(window.UQISO.read(file), 60000, 'readTimeout');
    if (!text) throw new Error('empty');
    const res = await withLimit(fetch('/api/ai-extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, name: file.name, lang, email: session.email || '' }),
    }), 120000, 'aiTimeout');
    const json = await res.json().catch(() => null);
    if (!res.ok || !json || !json.data) throw new Error('bad');
    const n = mergeExtract(json.data, file.name);
    if (!n) throw new Error('noData');
    commit(`${t('uploadTitle')}: ${file.name}`, 'quality');
    return { n, data: json.data };
  };

  /* The prompt the assistant answers from: the extracted values, not the raw file. */
  const extractPrompt = (name, data) => {
    const lines = [];
    if (data.summary) lines.push(`${pickMsg('النتائج', 'Results', 'Résultats')}: ${data.summary}`);
    const group = (title, list, fmt) => {
      const items = (Array.isArray(list) ? list : []).slice(0, 5);
      if (items.length) lines.push(`${title}: ` + items.map(fmt).join(' | '));
    };
    group(pickMsg('المؤشرات', 'Indicators', 'Indicateurs'), data.kpis, (k) => `${k.name} ${k.value}/${k.target || 100}`);
    group(pickMsg('المخاطر', 'Risks', 'Risques'), data.risks, (r) => `${r.title}${r.cause ? ` (${r.cause})` : ''} ${r.probability}×${r.impact}`);
    group(pickMsg('الإجراءات', 'Actions', 'Actions'), data.actions, (a) => `${a.title} [${a.status}]`);
    const adv = data.advice;
    if (adv && Array.isArray(adv.criteria) && adv.criteria.length) {
      lines.push(`${pickMsg('المعايير', 'Criteria', 'Critères')}: ` + adv.criteria.map((c) => `${c.name} ${c.level}`).join(' | '));
    }
    return pickMsg(
      `حلّل تقرير «${name}» باحترافية في 4 أقسام قصيرة: (1) أهم 3 نتائج بالأرقام. (2) المخاطر وأسبابها وأثرها. (3) الإجراءات والخطة المقترحة بالمسؤول والمدة. (4) ملاحظتان مهنيتان على جودة الأدلة.\n${lines.join('\n')}`,
      `Analyse the report “${name}” professionally in 4 short parts: (1) the top 3 results with numbers. (2) The risks, their causes and effect. (3) The actions and the plan with owner and timing. (4) Two professional notes on evidence quality.\n${lines.join('\n')}`,
      `Analysez le rapport « ${name} » en 4 parties courtes : (1) les 3 résultats chiffrés. (2) Les risques, leurs causes et effets. (3) Les actions et le plan avec responsable et délai. (4) Deux notes professionnelles sur la qualité des preuves.\n${lines.join('\n')}`);
  };

  let uploadBusy = false;
  const uploadBtn = $('#uploadBtn');
  const uploadFile = $('#uploadFile');
  if (uploadBtn && uploadFile) {
    uploadBtn.addEventListener('click', () => uploadFile.click());
    uploadFile.addEventListener('change', async () => {
      const file = uploadFile.files && uploadFile.files[0];
      uploadFile.value = '';
      if (!file || uploadBusy) return;
      if (file.size > 12 * 1024 * 1024) return showToast(t('uploadFail'));
      uploadBusy = true;
      uploadBtn.disabled = true;
      uploadBtn.textContent = t('uploadReading');
      try {
        await analyseToBoard(file);
        const now = Math.round(Number(autoEval().application) || 0);
        const nFiles = fileRows().length;
        showToast(`${t('uploadOk')} · ${t('isoApply')}: ${now}% · ${nFiles} ${t('filesCount')}`);
      } catch (e) {
        const why = String(e && e.message);
        showToast(why === 'unsupported'
          ? pickMsg('صيغة غير مدعومة — استخدم PDF أو DOCX أو TXT أو CSV.', 'Unsupported format — use PDF, DOCX, TXT or CSV.', 'Format non pris en charge — PDF, DOCX, TXT ou CSV.')
          : why === 'empty'
            ? pickMsg('الملف صورة ممسوحة بلا نص يمكن قراءته. أرفق نسخة نصية منه.', 'The file is a scan without readable text. Upload a text version.', 'Le fichier est un scan sans texte lisible. Joignez une version texte.')
            : why === 'noData'
              ? pickMsg('قُرئ الملف، لكن لم أجد فيه أرقام أو أدلة جودة تُسجَّل.', 'The file was read, but it has no quality numbers or evidence to record.', 'Fichier lu, mais sans chiffres ni preuves qualité à enregistrer.')
              : why === 'readTimeout' || why === 'aiTimeout'
                ? pickMsg('أخذ الملف وقتًا أطول من المسموح. أعد المحاولة أو ارفع ملفًا أصغر.', 'The file took longer than allowed. Try again or upload a smaller file.', 'Le fichier a dépassé le délai. Réessayez ou joignez un fichier plus petit.')
                : t('uploadFail'));
      } finally {
        uploadBusy = false;
        uploadBtn.disabled = false;
        uploadBtn.textContent = t('uploadTitle');
      }
    });
  }

  /* The dashboard assistant also reads files, so both chats do the same job. */
  const aiAttachBtn = $('#aiAttach');
  const aiFileInput = $('#aiFile');
  if (aiAttachBtn && aiFileInput) {
    aiAttachBtn.addEventListener('click', () => aiFileInput.click());
    aiFileInput.addEventListener('change', async () => {
      const file = aiFileInput.files && aiFileInput.files[0];
      aiFileInput.value = '';
      if (!file || aiBusy) return;
      if (file.size > 12 * 1024 * 1024) return showToast(t('uploadFail'));
      aiBusy = true;
      aiSend.disabled = true;
      aiAttachBtn.disabled = true;
      renderWaiting();
      try {
        const r = await analyseToBoard(file);
        const now = Math.round(Number(autoEval().application) || 0);
        showToast(`${t('uploadOk')} · ${t('isoApply')}: ${now}%`);
        aiBusy = false;
        await ask(extractPrompt(file.name, r.data));
      } catch (e) {
        aiBusy = false;
        renderError();
        showToast(t('uploadFail'));
      } finally {
        aiBusy = false;
        aiSend.disabled = false;
        aiAttachBtn.disabled = false;
      }
    });
  }

  const reloadQuality = async () => {
    if (!dbOnly) {
      let all = {};
      try { all = JSON.parse(readLS(QUALITY_KEY) || '{}') || {}; } catch (e) { return; }
      const fresh = all[session.email] || {};
      ['sat', 'kpis', 'actions', 'risks', 'reqs'].forEach((k) => {
        Q[k] = Array.isArray(fresh[k]) ? fresh[k] : [];
      });
      Q.advice = fresh.advice && Array.isArray(fresh.advice.recommendations) && fresh.advice.recommendations.length ? fresh.advice : null;
      Q.compare = fresh.compare && Array.isArray(fresh.compare.criteria) && fresh.compare.criteria.length ? fresh.compare : null;
      Q.summary = fresh.summary || '';
      Q.notes = Array.isArray(fresh.notes) ? fresh.notes : [];
      Q.plan = Array.isArray(fresh.plan) ? fresh.plan : [];
    } else {
      /* The chat writes to MongoDB: pull the fresh copy when this tab comes back. */
      await pullDbQuality();
      return;
    }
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
    /* The read failed: keep the current state and allow no overwrite. */
    if (remote === undefined) { renderAll(); return; }
    if (!remote || typeof remote !== 'object') { dbLoaded = true; renderAll(); return; }
    ['sat', 'kpis', 'actions', 'risks', 'reqs'].forEach((k) => { Q[k] = Array.isArray(remote[k]) ? remote[k] : []; });
    Q.advice = remote.advice || null;
    Q.compare = remote.compare || null;
    Q.insight = remote.insight || null;
    Q.files = Array.isArray(remote.files) ? remote.files : null;
    Q.summary = remote.summary || '';
    Q.notes = Array.isArray(remote.notes) ? remote.notes : [];
    Q.plan = Array.isArray(remote.plan) ? remote.plan : [];
    const usage = await UQ.pullData('usage', session.email);
    if (usage && typeof usage === 'object') {
      u.messages = usage.messages || 0;
      u.replies = usage.replies || 0;
      u.files = usage.files || 0;
      u.chars = usage.chars || 0;
      u.days = usage.days && typeof usage.days === 'object' ? usage.days : {};
      u.events = Array.isArray(usage.events) ? usage.events : [];
    }
    dbLoaded = true;
    renderAll();
  };

  /* A fresh pull on return, but not on every click, so typing is not interrupted. */
  let lastPull = 0;
  const pullQuietly = () => {
    if (Date.now() - lastPull < 20000) return;
    lastPull = Date.now();
    reloadQuality();
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pullQuietly(); });
  window.addEventListener('pageshow', pullQuietly);
  window.addEventListener('focus', pullQuietly);

  /* ---------------- chrome ---------------- */
  $('#themeBtn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    writeLS(THEME_KEY, next);
  });

  $('#langBtn').addEventListener('click', () => {
    lang = lang === 'ar' ? 'en' : lang === 'en' ? 'fr' : 'ar';
    writeLS(LANG_KEY, lang);
    /* The AI brief follows the interface language: generate it again. */
    if (Q.insight) { Q.insight = null; persistQuality().then(() => {}); }
    renderAll();
  });

  /* header tools: search the records, bell jumps to the alerts */
  const searchInput = $('#dashSearch');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      ['#satList', '#kpiList', '#actionList', '#riskList', '#reqList'].forEach((sel) => {
        const list = $(sel);
        if (!list) return;
        Array.from(list.querySelectorAll('.qc-item')).forEach((el) => {
          el.hidden = !!q && !el.textContent.toLowerCase().includes(q);
        });
      });
    });
  }
  /* quick actions in the hero reuse the existing, already-wired buttons */
  const bellBtnTop = $('#dashBell');
  if (bellBtnTop) bellBtnTop.addEventListener('click', () => {
    const target = $('#qualAlerts');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  const quickExport = $('#quickExport');
  if (quickExport) quickExport.addEventListener('click', () => {
    const btn = $('#exportBtn');
    if (btn) btn.click(); else location.hash = '#quality';
  });
  const quickCompare = $('#quickCompare');
  if (quickCompare) quickCompare.addEventListener('click', () => {
    const btn = $('#compareBtn');
    if (btn) { btn.click(); btn.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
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

  /* Read the stored copy first, then draw: the first draw must never save. */
  if (dbOnly) await pullDbQuality();
  await loadTrial();
  renderAll();
  };
  boot();
})();
