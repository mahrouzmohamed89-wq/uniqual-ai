/* ==========================================================================
   UniQual AI — app.js
   Theme · i18n · chat · evidence graph · roles · palette · motion
   ========================================================================== */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ======================================================================
     1. THEME
     ====================================================================== */
  const root = document.documentElement;
  const themeBtn = $('#themeBtn');
  const footerTheme = $('#footerTheme');
  const THEME_KEY = 'uq-theme';

  const applyTheme = (theme, animate) => {
    const set = () => {
      root.dataset.theme = theme;
      themeBtn.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
      let tl = 'en';
      try { const v = localStorage.getItem('uq-lang'); tl = ['ar', 'en', 'fr'].includes(v) ? v : 'ar'; } catch (e) {}
      themeBtn.setAttribute('aria-label', tl === 'ar'
        ? (theme === 'light' ? 'التبديل إلى الوضع الداكن' : 'التبديل إلى الوضع الفاتح')
        : tl === 'fr'
        ? (theme === 'light' ? 'Passer au thème sombre' : 'Passer au thème clair')
        : (theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'));
    };
    if (animate && document.startViewTransition && !reduceMotion && document.visibilityState === 'visible') {
      document.startViewTransition(set);
    } else set();
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  };

  const storedTheme = (() => { try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; } })();
  const initialTheme = storedTheme === 'light' || storedTheme === 'dark'
    ? storedTheme
    : (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  root.dataset.theme = initialTheme;
  themeBtn.setAttribute('aria-pressed', initialTheme === 'light' ? 'true' : 'false');

  const toggleTheme = () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
  themeBtn.addEventListener('click', toggleTheme);
  if (footerTheme) footerTheme.addEventListener('click', toggleTheme);

  /* ======================================================================
     2. I18N
     ====================================================================== */
  const EN = {
    'a11y.skip': 'Skip to content',
    'nav.idea': 'The idea', 'nav.engine': 'Engine', 'nav.modules': 'Modules',
    'nav.standards': 'Standards', 'nav.roles': 'Roles', 'nav.roadmap': 'Roadmap',
    'nav.cta': 'Request a demo',

    'hero.badge': 'Built on ISO 21001:2025 · informed by ISO 19011',
    'hero.title1': 'University quality,',
    'hero.title2': 'from documents <em class="serif">to decisions.</em>',
    'hero.sub': 'An explainable AI engine that links every quality requirement to its evidence, indicator and owner — surfacing gaps and contradictions, and giving the quality committee a decision that can be audited line by line.',
    'hero.cta1': 'Start accreditation', 'hero.cta2': 'Explore the platform',
    'hero.t1': 'Every result has a source', 'hero.t2': 'Full tenant isolation', 'hero.t3': 'Humans keep the final call',

    'chat.name': 'UniQual Assistant', 'chat.online': 'online · Evidence Engine',
    'chat.mode': 'Smart engine',
    'chat.empty': 'Ask about the standard, evidence, audits or corrective actions.',
    'chat.s1': 'ISO 21001 requirements', 'chat.s2': 'Detect an evidence gap', 'chat.s3': 'Open corrective action',
    'chat.label': 'Type your message', 'chat.ph': 'Ask anything…',
    'chat.mode1': 'Smart engine', 'chat.mode2': 'Speaker', 'chat.mode3': 'Documents',
    'chat.gateTitle': 'Sign in to start the conversation',
    'chat.gateSub': 'The AI assistant is available to registered accounts only — the account is local and free.',
    'chat.mMessages': 'Your messages', 'chat.mFiles': 'Files read', 'chat.mWeek': 'This week',

    'stats.1': 'integrated modules', 'stats.2': 'roles with scoped access',
    'stats.3': 'tables in the data model', 'stats.4': 'explainable decisions',

    'idea.kicker': 'Why UniQual AI',
    'idea.title': 'Quality is not scattered files before a visit.',
    'idea.lede': 'In most institutions the policy sits in a folder, indicators in a spreadsheet, evidence in email, and improvement actions in one person’s memory. The result: weeks of audit prep and decisions with no traceable proof.',
    'idea.cap': 'From a document archive to an institutional quality brain.',
    'idea.c1t': 'Evidence without context', 'idea.c1d': 'Plenty of documents, yet nobody knows which requirement they prove, who owns them, or whether they are still valid.',
    'idea.c2t': 'Gaps discovered too late', 'idea.c2d': 'Nonconformity surfaces on audit day, because nothing connected the indicator to the evidence and the execution log.',
    'idea.c3t': 'Decisions without proof', 'idea.c3d': 'Improvement plans get written and forgotten, with no trace of implementation or verified effectiveness.',

    'engine.kicker': 'The innovation',
    'engine.title': 'Evidence-to-Decision Intelligence',
    'engine.lede': 'The engine does not just answer — it shows how it got there. Four capabilities turn scattered evidence into a documented professional judgement.',
    'engine.graphTag': 'EVIDENCE GRAPH · LIVE', 'engine.hint': 'Hover a node to explore its links',
    'engine.legend1': 'Requirement', 'engine.legend2': 'Evidence', 'engine.legend3': 'Indicator', 'engine.legend4': 'Gap',
    'engine.cap1t': 'Evidence-to-standard network', 'engine.cap1d': 'A knowledge graph linking every requirement to indicators, documents, people and processes — surfacing missing or contradictory links.',
    'engine.cap2t': 'Multi-format evidence parsing', 'engine.cap2d': 'Reads PDFs, tables and minutes, extracts reviewable elements, and ties each one back to its original page.',
    'engine.cap3t': 'Contradiction detection', 'engine.cap3d': 'A report claims a corrective action shipped while the follow-up log shows no effectiveness check — the system raises a reviewer note.',
    'engine.cap4t': 'Explainable intelligence', 'engine.cap4d': 'Every result reveals supporting and missing evidence, its source, and the confidence level — no black box.',

    'modules.kicker': 'The platform',
    'modules.title': 'Ten modules. One complete quality loop.',
    'modules.lede': 'Each module feeds the next: a requirement needs evidence, evidence is measured by an indicator, an indicator may reveal risk, and risk starts a corrective action tracked to closure.',
    'modules.core': 'ENGINE',
    'modules.evidence': 'Analyse evidence, link it to requirements, and expose coverage gaps.',
    'modules.doc': 'Documents, versions, approvals and change history.',
    'modules.map': 'Process, requirement and ownership map.',
    'modules.kpi': 'Track indicators, targets and data sources.',
    'modules.survey': 'Student, faculty and stakeholder survey analytics.',
    'modules.audit': 'Plan audits, run sessions, record findings.',
    'modules.risk': 'Risks, opportunities and their link to objectives.',
    'modules.ca': 'Follow nonconformities through verified effectiveness.',
    'modules.review': 'Management review backed by live data.',
    'modules.assistant': 'A source-grounded assistant for quality leads and auditors, in Arabic and English.',

    'std.kicker': 'Standards foundation',
    'std.title': 'Built on the standard — not on someone’s interpretation.',
    'std.mother': 'Parent standard', 'std.audit': 'Audit guidance', 'std.law': 'Legal frame',
    'std.iso1': 'Educational organizations management systems — 2nd edition, July 2025.',
    'std.iso2': 'Guidelines for auditing management systems — 4th edition, May 2026.',
    'std.iso3': 'Personal data protection in Algeria.',
    'std.tagAxes': '7 axes', 'std.tagModules': '10 modules',
    'std.tag1': 'Audit programmes', 'std.tag2': 'Findings', 'std.tag3': 'Follow-up',
    'std.tag4': 'Access policy', 'std.tag5': 'Encryption', 'std.tag6': 'Audit logs',
    'std.s1t': 'Multi-tenant isolation', 'std.s1d': 'organization_id across tables, enforced in the service layer — not just the UI.',
    'std.s2t': 'Structure-aware permissions', 'std.s2d': 'University, faculty and department scopes, with an audit log for every sensitive action.',
    'std.s3t': 'Privacy by design', 'std.s3d': 'No sensitive documents leave for an external provider without a legal and contractual basis.',

    'roles.kicker': 'Who uses it', 'roles.title': 'Every role its own screen. Every permission its own limit.',
    'roles.live': 'Demo data', 'roles.chart': 'COMPLIANCE TREND',

    'road.kicker': 'The path', 'road.title': 'From a documented concept… to a working platform.',
    'road.p1': 'Phase 1', 'road.t1': 'Specification', 'road.d1': 'Screens, roles, data model, ISO workflows and AI evaluation criteria.',
    'road.s1': 'Partly done',
    'road.p2': 'Phase 2', 'road.t2': 'Focused prototype', 'road.d2': 'Smart Evidence + Audit Manager proving value on one faculty’s data.',
    'road.s2': 'Next step',
    'road.p3': 'Phase 3', 'road.t3': 'Field pilot', 'road.d3': 'Measure linking accuracy and false-alert rate with a real quality team, then scale.',
    'road.s3': 'Planned',

    'cta.kicker': 'Start today', 'cta.title': 'Make your university’s quality provable.',
    'cta.sub': 'A demo on your faculty data, with an initial ISO 21001:2025 gap report.',
    'cta.f1': 'University / institution', 'cta.ph1': 'University of …',
    'cta.f2': 'Institutional email', 'cta.send': 'Request the demo',
    'cta.note': '✓ Request recorded — this is a demo interface.',

    'footer.desc': 'An explainable AI platform for quality management in higher education.',
    'footer.status': 'All systems operational', 'footer.platform': 'Platform',
    'footer.project': 'Project', 'footer.contact': 'Contact', 'footer.request': 'Request a demo',
    'footer.copy': 'a university startup concept.', 'footer.theme': 'Theme', 'footer.lang': 'Français',

    'auth.login': 'Sign in', 'auth.signup': 'Create account', 'auth.kicker': 'LOCAL ACCOUNT',
    'auth.artTitle': 'Quality you can prove.', 'auth.artSub': 'One space linking requirement, evidence and decision.',
    'auth.art1': 'One board for every requirement and proof', 'auth.art2': 'Clear roles and permissions', 'auth.art3': 'Data stays on your device',
    'auth.titleLogin': 'Welcome back', 'auth.subLogin': 'Enter your details to continue to your quality workspace.',
    'auth.name': 'Full name', 'auth.namePh': 'e.g. Amira Benali', 'auth.email': 'Email',
    'auth.password': 'Password', 'auth.confirm': 'Confirm password',
    'auth.submitLogin': 'Sign in',
    'auth.role': 'Account type', 'auth.roleChoose': 'Choose account type…',
    'auth.roleHint': 'Each account type opens a different workspace and permissions.',
    'auth.localNote': 'This account is stored locally in your browser only — nothing is sent to a server.',
    'auth.logout': 'Sign out', 'auth.dashboard': 'Dashboard',
    'palette.ph': 'Search a section or command…', 'palette.nav': 'navigate', 'palette.open': 'open',
    'mock.q': 'How many requirements lack evidence?',
    'mock.a': '6 requirements · 2 need an audit',
  };

  /* French: keys that are not listed fall back to English */
  const FR = {
    'a11y.skip': 'Aller au contenu',
    'nav.idea': 'L’idée', 'nav.engine': 'Moteur', 'nav.modules': 'Modules',
    'nav.standards': 'Normes', 'nav.roles': 'Rôles', 'nav.roadmap': 'Feuille de route',
    'nav.cta': 'Demander une démo',

    'hero.badge': 'Basé sur ISO 21001:2025 · inspiré d’ISO 19011',
    'hero.title1': 'La qualité universitaire,',
    'hero.title2': 'des documents <em class="serif">aux décisions.</em>',
    'hero.sub': 'Un moteur d’IA explicable qui relie chaque exigence qualité à sa preuve, son indicateur et son responsable — il montre les écarts et donne au comité qualité une décision auditable ligne par ligne.',
    'hero.cta1': 'Commencer l’accréditation', 'hero.cta2': 'Découvrir la plateforme',
    'hero.t1': 'Chaque résultat a une source', 'hero.t2': 'Isolation complète des données', 'hero.t3': 'L’humain décide toujours',

    'chat.name': 'Assistant UniQual', 'chat.online': 'en ligne · moteur de preuves',
    'chat.mode': 'Moteur intelligent',
    'chat.empty': 'Posez une question sur la norme, les preuves, les audits ou les actions correctives.',
    'chat.s1': 'Exigences ISO 21001', 'chat.s2': 'Détecter un manque de preuve', 'chat.s3': 'Ouvrir une action corrective',
    'chat.label': 'Écrivez votre message', 'chat.ph': 'Posez votre question…',
    'chat.mode1': 'Moteur intelligent', 'chat.mode2': 'Voix', 'chat.mode3': 'Documents',
    'chat.gateTitle': 'Connectez-vous pour discuter',
    'chat.gateSub': 'L’assistant est réservé aux comptes inscrits — le compte est gratuit.',
    'chat.mMessages': 'Vos messages', 'chat.mFiles': 'Fichiers lus', 'chat.mWeek': 'Cette semaine',

    'stats.1': 'modules intégrés', 'stats.2': 'rôles avec droits limités',
    'stats.3': 'tables dans le modèle', 'stats.4': 'décisions explicables',

    'idea.kicker': 'Pourquoi UniQual AI',
    'idea.title': 'La qualité n’est pas un dossier de fichiers avant une visite.',
    'idea.lede': 'Dans la plupart des institutions, la politique est dans un dossier, les indicateurs dans un tableur, les preuves dans les e-mails et les actions dans la mémoire d’une personne. Résultat : des semaines de préparation et des décisions sans preuve.',
    'idea.cap': 'D’une archive de documents à un cerveau qualité institutionnel.',
    'idea.c1t': 'Des preuves sans contexte', 'idea.c1d': 'Beaucoup de documents, mais personne ne sait quelle exigence ils prouvent ni s’ils sont encore valides.',
    'idea.c2t': 'Des écarts découverts trop tard', 'idea.c2d': 'La non-conformité apparaît le jour de l’audit, faute de lien entre l’indicateur, la preuve et le suivi.',
    'idea.c3t': 'Des décisions sans preuve', 'idea.c3d': 'Les plans d’amélioration s’écrivent puis s’oublient, sans trace de mise en œuvre.',

    'engine.kicker': 'L’innovation',
    'engine.title': 'Intelligence preuve → décision',
    'engine.lede': 'Le moteur ne répond pas seulement : il montre comment il y arrive. Quatre capacités transforment des preuves éparses en jugement documenté.',
    'engine.graphTag': 'GRAPHE DE PREUVES · DIRECT', 'engine.hint': 'Survolez un nœud pour voir ses liens',
    'engine.legend1': 'Exigence', 'engine.legend2': 'Preuve', 'engine.legend3': 'Indicateur', 'engine.legend4': 'Écart',
    'engine.cap1t': 'Réseau preuve ↔ norme', 'engine.cap1d': 'Un graphe qui relie chaque exigence aux indicateurs, documents, personnes et processus.',
    'engine.cap2t': 'Lecture multi-formats', 'engine.cap2d': 'Lit les PDF, tableaux et comptes rendus, extrait les éléments et les rattache à leur page.',
    'engine.cap3t': 'Détection de contradictions', 'engine.cap3d': 'Un rapport annonce une action close alors que le suivi ne montre aucun contrôle d’efficacité.',
    'engine.cap4t': 'IA explicable', 'engine.cap4d': 'Chaque résultat montre les preuves présentes, les preuves manquantes et le niveau de confiance.',

    'modules.kicker': 'La plateforme',
    'modules.title': 'Dix modules. Une boucle qualité complète.',
    'modules.lede': 'Chaque module alimente le suivant : une exigence a besoin d’une preuve, la preuve est mesurée, l’indicateur révèle un risque, le risque ouvre une action suivie jusqu’à la clôture.',
    'modules.core': 'MOTEUR',
    'modules.evidence': 'Analyser les preuves, les relier aux exigences et montrer les manques.',
    'modules.doc': 'Documents, versions, approbations et historique.',
    'modules.map': 'Carte des processus, exigences et responsables.',
    'modules.kpi': 'Suivre les indicateurs, cibles et sources.',
    'modules.survey': 'Analyse des enquêtes étudiants et personnel.',
    'modules.audit': 'Planifier les audits, mener les séances, noter les constats.',
    'modules.risk': 'Risques, opportunités et lien aux objectifs.',
    'modules.ca': 'Suivre les non-conformités jusqu’à l’efficacité vérifiée.',
    'modules.review': 'Revue de direction appuyée sur des données réelles.',
    'modules.assistant': 'Un assistant fondé sur les sources, en arabe, anglais et français.',

    'std.kicker': 'Fondation normative',
    'std.title': 'Bâti sur la norme — pas sur une interprétation.',
    'std.mother': 'Norme mère', 'std.audit': 'Guide d’audit', 'std.law': 'Cadre légal',
    'std.iso1': 'Systèmes de management des organismes d’éducation — 2ᵉ édition, juillet 2025.',
    'std.iso2': 'Lignes directrices pour l’audit des systèmes de management — 4ᵉ édition, mai 2026.',
    'std.iso3': 'Protection des données personnelles en Algérie.',
    'std.tagAxes': '7 axes', 'std.tagModules': '10 modules',
    'std.tag1': 'Programmes d’audit', 'std.tag2': 'Constats', 'std.tag3': 'Suivi',
    'std.tag4': 'Politique d’accès', 'std.tag5': 'Chiffrement', 'std.tag6': 'Journaux d’audit',
    'std.s1t': 'Isolation multi-locataires', 'std.s1d': 'organization_id sur toutes les tables, contrôlé côté service.',
    'std.s2t': 'Droits par structure', 'std.s2d': 'Portées université, faculté et département, avec un journal par action sensible.',
    'std.s3t': 'Confidentialité dès la conception', 'std.s3d': 'Aucun document sensible ne sort sans base légale et contractuelle.',

    'roles.kicker': 'Qui l’utilise', 'roles.title': 'Chaque rôle son écran. Chaque droit sa limite.',
    'roles.live': 'Données de démo', 'roles.chart': 'TENDANCE DE CONFORMITÉ',

    'road.kicker': 'Le chemin', 'road.title': 'D’un concept documenté… à une plateforme qui marche.',
    'road.p1': 'Phase 1', 'road.t1': 'Spécification', 'road.d1': 'Écrans, rôles, modèle de données et critères d’évaluation IA.',
    'road.s1': 'En partie fait',
    'road.p2': 'Phase 2', 'road.t2': 'Prototype ciblé', 'road.d2': 'Preuves intelligentes + gestion d’audit sur les données d’une faculté.',
    'road.s2': 'Prochaine étape',
    'road.p3': 'Phase 3', 'road.t3': 'Pilote terrain', 'road.d3': 'Mesurer la précision et les fausses alertes, puis étendre.',
    'road.s3': 'Prévu',

    'cta.kicker': 'Commencez', 'cta.title': 'Rendez la qualité de votre université prouvable.',
    'cta.sub': 'Une démo sur vos données, avec un premier rapport d’écarts ISO 21001:2025.',
    'cta.f1': 'Université / institution', 'cta.ph1': 'Université de …',
    'cta.f2': 'E-mail institutionnel', 'cta.send': 'Demander la démo',
    'cta.note': '✓ Demande enregistrée — interface de démonstration.',

    'footer.desc': 'Une plateforme d’IA explicable pour la qualité dans l’enseignement supérieur.',
    'footer.status': 'Tous les systèmes fonctionnent', 'footer.platform': 'Plateforme',
    'footer.project': 'Projet', 'footer.contact': 'Contact', 'footer.request': 'Demander une démo',
    'footer.copy': 'un concept de startup universitaire.', 'footer.theme': 'Thème', 'footer.lang': 'العربية',

    'auth.login': 'Connexion', 'auth.signup': 'Créer un compte', 'auth.kicker': 'COMPTE',
    'auth.artTitle': 'Une qualité prouvable.', 'auth.artSub': 'Un espace qui relie exigence, preuve et décision.',
    'auth.art1': 'Un tableau pour chaque exigence et sa preuve', 'auth.art2': 'Rôles et droits clairs', 'auth.art3': 'Les données restent chez vous',
    'auth.titleLogin': 'Bon retour', 'auth.subLogin': 'Entrez vos informations pour continuer.',
    'auth.name': 'Nom complet', 'auth.namePh': 'ex. Amira Benali', 'auth.email': 'E-mail',
    'auth.password': 'Mot de passe', 'auth.confirm': 'Confirmer le mot de passe',
    'auth.submitLogin': 'Se connecter',
    'auth.role': 'Type de compte', 'auth.roleChoose': 'Choisir un type…',
    'auth.roleHint': 'Chaque type de compte ouvre un espace et des droits différents.',
    'auth.localNote': 'Ce compte est enregistré dans la base et gardé en copie dans votre navigateur.',
    'auth.logout': 'Déconnexion', 'auth.dashboard': 'Tableau de bord',
    'palette.ph': 'Chercher une section ou une commande…', 'palette.nav': 'naviguer', 'palette.open': 'ouvrir',
    'mock.q': 'Combien d’exigences manquent de preuve ?',
    'mock.a': '6 exigences · 2 méritent un audit',
  };

  /* Arabic: the source language of the product. */
  const AR = {
    "a11y.skip": "تخطَّ إلى المحتوى",
    "nav.idea": "الفكرة",
    "nav.engine": "المحرك",
    "nav.modules": "الوحدات",
    "nav.standards": "المعايير",
    "nav.roles": "الأدوار",
    "auth.login": "دخول",
    "auth.dashboard": "لوحة التحكم",
    "auth.logout": "تسجيل الخروج",
    "nav.cta": "اطلب عرضًا",
    "nav.roadmap": "الخطة",
    "hero.badge": "مبني على ISO 21001:2025 · مدعوم بـ ISO 19011",
    "hero.title1": "الجودة الجامعية،",
    "hero.title2": "من الوثائق <em class=\"serif\">إلى القرار.</em>",
    "hero.sub": "محرك ذكاء اصطناعي قابل للتفسير يربط كل متطلب جودة بالدليل والمؤشر والمسؤول، يكشف الفجوات والتناقضات، ويمنح لجنة الجودة قرارًا موثّقًا يمكن تدقيقه سطرًا بسطر.",
    "chat.name": "مساعد UniQual",
    "chat.online": "متصل · Evidence Engine",
    "chat.mode": "المحرك الذكي",
    "chat.gateTitle": "سجّل الدخول لبدء المحادثة",
    "chat.gateSub": "المساعد الذكي متاح للحسابات المسجّلة فقط — الحساب محلي ومجاني.",
    "auth.signup": "إنشاء حساب",
    "chat.empty": "اسأل عن المواصفة، الأدلة، التدقيق أو الإجراءات التصحيحية.",
    "chat.s1": "متطلبات ISO 21001",
    "chat.s2": "كشف فجوة الأدلة",
    "chat.s3": "إجراء غير مغلق",
    "chat.label": "اكتب رسالتك",
    "chat.mode1": "المحرك الذكي",
    "chat.mode2": "المتحدث",
    "chat.mode3": "المستندات",
    "chat.mMessages": "رسائلك",
    "chat.mFiles": "ملفات مقروءة",
    "chat.mWeek": "هذا الأسبوع",
    "hero.t1": "كل نتيجة لها مصدر ودليل",
    "hero.t2": "عزل كامل لبيانات كل جامعة",
    "hero.t3": "القرار النهائي يبقى للبشر",
    "stats.1": "وحدات وظيفية متكاملة",
    "stats.2": "أدوار بصلاحيات دقيقة",
    "stats.3": "جدولًا في نموذج البيانات",
    "stats.4": "قرارات قابلة للتفسير",
    "idea.kicker": "لماذا UniQual AI",
    "idea.title": "الجودة ليست ملفات متناثرة قبل الزيارة.",
    "idea.lede": "في معظم المؤسسات تعيش السياسة في مجلد، والمؤشرات في جدول، والأدلة في بريد، وإجراءات التحسين في ذاكرة مسؤول واحد. النتيجة: تدقيق يستهلك أسابيع، وقرارات بلا أثر موثّق.",
    "idea.cap": "من أرشيف وثائق… إلى عقل جودة مؤسسي.",
    "idea.c1t": "أدلة بلا سياق",
    "idea.c1d": "وثائق كثيرة، لكن لا أحد يعرف أي متطلب تُثبت، ولا من المسؤول عنها، ولا إن كانت سارية.",
    "idea.c2t": "فجوات تُكتشف متأخرًا",
    "idea.c2d": "عدم مطابقة يظهر يوم التدقيق فقط، لأن لا أحد ربط المؤشر بالدليل وبسجل التنفيذ.",
    "idea.c3t": "قرارات بلا إثبات",
    "idea.c3d": "خطط تحسين تُكتب ثم تُنسى، فلا يوجد أثر يثبت التنفيذ ولا التحقق من الفعالية.",
    "engine.kicker": "العنصر الابتكاري",
    "engine.title": "Evidence-to-Decision Intelligence",
    "engine.lede": "المحرك لا يكتفي بالإجابة، بل يُظهر كيف وصل إليها. أربع قدرات تعمل معًا لتحويل الأدلة المتناثرة إلى حكم مهني موثّق.",
    "engine.graphTag": "EVIDENCE GRAPH · LIVE",
    "engine.hint": "مرّر على العقد لاستكشاف الروابط",
    "engine.legend1": "متطلب",
    "engine.legend2": "دليل",
    "engine.legend3": "مؤشر",
    "engine.legend4": "فجوة",
    "engine.cap1t": "شبكة ترابط الأدلة والمعايير",
    "engine.cap1d": "رسم معرفي يربط كل متطلب بالمؤشرات والوثائق والأشخاص والعمليات، ويكشف الروابط الناقصة أو المتناقضة.",
    "engine.cap2t": "تحليل الأدلة متعددة الصيغ",
    "engine.cap2d": "قراءة PDF والجداول والمحاضر واستخراج عناصر قابلة للمراجعة مع ربط كل عنصر بصفحه الأصلي.",
    "engine.cap3t": "اكتشاف التناقضات",
    "engine.cap3d": "تقرير يؤكد تنفيذ إجراء تصحيحي بينما سجل المتابعة لا يُظهر التحقق من فعاليته — يرفع النظام ملاحظة للمراجع.",
    "engine.cap4t": "ذكاء قابل للتفسير",
    "engine.cap4d": "كل نتيجة تعرض الأدلة المؤيدة والمفقودة، ومصدر المعلومة، ومستوى الثقة — بلا صندوق أسود.",
    "modules.kicker": "المنصة",
    "modules.title": "عشر وحدات… دورة جودة واحدة مكتملة.",
    "modules.lede": "كل وحدة تُغذّي الأخرى: المتطلب يحتاج دليلًا، والدليل يُقاس بمؤشر، والمؤشر يكشف خطرًا، والخطر يولّد إجراءً يُتابع حتى الإغلاق.",
    "modules.core": "المحرك",
    "modules.evidence": "تحليل الأدلة وربطها بالمتطلبات مع كشف الفجوات وتحديد مستوى التغطية.",
    "modules.doc": "إدارة الوثائق والإصدارات والموافقات وسجل التغيير.",
    "modules.map": "خريطة العمليات والمتطلبات والمسؤوليات.",
    "modules.kpi": "تتبع المؤشرات وأهدافها ومصادر بياناتها.",
    "modules.survey": "تحليل استبيانات الطلبة والأساتذة والمستفيدين.",
    "modules.audit": "تخطيط التدقيق وإدارة الجلسات والنتائج.",
    "modules.risk": "تحليل المخاطر والفرص وربطها بالأهداف.",
    "modules.ca": "متابعة عدم المطابقة حتى التحقق من الفعالية.",
    "modules.review": "دعم مراجعة الإدارة بقرارات مبنية على البيانات.",
    "modules.assistant": "مساعد ذكي لمدير الجودة والمدقق، مسنود بالمصادر، ويجيب بالعربية والإنجليزية.",
    "mock.q": "كم متطلبًا يفتقد دليلًا؟",
    "mock.a": "6 متطلبات · 2 منها تستحق تدقيقًا",
    "std.kicker": "الأساس المعياري",
    "std.title": "مبني على المواصفة… لا على تفسير شخصي لها.",
    "std.mother": "المواصفة الأم",
    "std.iso1": "أنظمة إدارة المؤسسات التعليمية — الطبعة الثانية، يوليو 2025.",
    "std.tagAxes": "7 محاور",
    "std.tagModules": "10 وحدات",
    "std.audit": "مرجع التدقيق",
    "std.iso2": "إرشادات تدقيق أنظمة الإدارة — الطبعة الرابعة، مايو 2026.",
    "std.tag1": "برامج تدقيق",
    "std.tag2": "نتائج",
    "std.tag3": "متابعة",
    "std.law": "الإطار القانوني",
    "std.iso3": "حماية المعطيات ذات الطابع الشخصي في الجزائر.",
    "std.tag4": "سياسة وصول",
    "std.tag5": "تشفير",
    "std.tag6": "سجلات",
    "std.s1t": "عزل متعدد المؤسسات",
    "std.s1d": "organization_id في معظم الجداول، وتحقق على مستوى الخدمة لا الواجهة.",
    "std.s2t": "صلاحيات حسب الهيكل",
    "std.s2d": "فصل على مستوى الجامعة والكلية والقسم، مع سجل لكل عملية حسّاسة.",
    "std.s3t": "حماية من التصميم",
    "std.s3d": "لا تُرسل وثائق حساسة لمزوّد خارجي دون أساس قانوني وتعاقدي.",
    "roles.kicker": "من يستخدمها",
    "roles.title": "لكل دور شاشته… ولكل صلاحية حدّها.",
    "roles.live": "بيانات توضيحية",
    "roles.chart": "COMPLIANCE TREND",
    "road.kicker": "الطريق",
    "road.title": "من تصور موثّق… إلى منصة تعمل.",
    "road.p1": "المرحلة 1",
    "road.t1": "دفتر الشروط",
    "road.d1": "شاشات، أدوار، قاعدة بيانات، سير إجراءات ISO، ومعايير اختبار الذكاء الاصطناعي.",
    "road.s1": "مُنجز جزئيًا",
    "road.p2": "المرحلة 2",
    "road.t2": "نموذج أولي مركّز",
    "road.d2": "وحدة Smart Evidence + Audit Manager تثبت القيمة على بيانات جامعة واحدة.",
    "road.s2": "الخطوة التالية",
    "road.p3": "المرحلة 3",
    "road.t3": "تجربة ميدانية",
    "road.d3": "قياس دقة الربط ومعدل الإنذارات الكاذبة مع فريق جودة حقيقي، ثم التوسع.",
    "road.s3": "قيد التخطيط",
    "cta.kicker": "ابدأ اليوم",
    "cta.title": "اجعل جودة جامعتك قابلة للإثبات.",
    "cta.sub": "عرض تجريبي على بيانات كليتك، مع تقرير فجوات أولي وفق ISO 21001:2025.",
    "cta.f1": "الجامعة / المؤسسة",
    "cta.f2": "البريد المؤسسي",
    "cta.send": "اطلب العرض",
    "cta.note": "✓ تم تسجيل طلبك — هذه واجهة تجريبية.",
    "footer.desc": "منصة ذكاء اصطناعي قابلة للتفسير لإدارة وضمان الجودة في مؤسسات التعليم العالي.",
    "footer.status": "كل الأنظمة تعمل",
    "footer.platform": "المنصة",
    "footer.project": "المشروع",
    "footer.contact": "تواصل",
    "footer.request": "اطلب عرضًا",
    "footer.copy": "تصور مشروع مؤسسة ناشئة جامعية.",
    "footer.theme": "الوضع",
    "footer.lang": "English",
    "palette.nav": "تنقّل",
    "palette.open": "فتح",
  };

  const AR_PH = {
    "chat.ph": "اكتب سؤالك…",
    "cta.ph1": "جامعة …",
    "palette.ph": "ابحث عن قسم أو أمر…",
  };

  const LANG_KEY = 'uq-lang';
  const langBtn = $('#langBtn');
  const langBtnLabel = () => langBtn.setAttribute('aria-label', lang === 'ar'
    ? 'التبديل إلى الإنجليزية'
    : lang === 'fr' ? 'Passer à l’arabe' : 'Switch to French');
  const footerLang = $('#footerLang');
  const langCode = $('#langCode');
  const LANG_SEQ = ['ar', 'en', 'fr'];
  let lang = (() => {
    try {
      const v = localStorage.getItem(LANG_KEY);
      return LANG_SEQ.includes(v) ? v : 'ar';
    } catch (e) { return 'ar'; }
  })();

  const dict = () => (lang === 'ar' ? AR : lang === 'fr' ? FR : EN);
  const t = (key) => (dict()[key] ?? EN[key] ?? key);

  const applyLang = (next, animate) => {
    lang = LANG_SEQ.includes(next) ? next : 'ar';
    const set = () => {
      root.lang = lang;
      root.dir = lang === 'ar' ? 'rtl' : 'ltr';
      $$('[data-i18n]').forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
      $$('[data-i18n-ph]').forEach((el) => {
        const k = el.dataset.i18nPh;
        el.setAttribute('placeholder', (lang === 'ar' ? AR_PH[k] : dict()[k]) || AR_PH[k] || el.getAttribute('placeholder') || '');
      });
      document.title = lang === 'ar'
        ? 'UniQual AI — محرك ذكاء اصطناعي لضمان الجودة الجامعية'
        : lang === 'fr'
        ? 'UniQual AI — une plateforme d’IA pour la qualité universitaire'
        : 'UniQual AI — an AI platform for university quality assurance';
      langBtnLabel();
      if (langCode) langCode.textContent = lang === 'ar' ? 'EN' : lang === 'en' ? 'FR' : 'ع';
      if (themeBtn) themeBtn.setAttribute('aria-label', lang === 'ar' ? 'تبديل الوضع الليلي والنهاري' : lang === 'fr' ? 'Changer de thème' : 'Toggle theme');
      if (footerLang) {
        const span = footerLang.querySelector('[data-i18n]') || footerLang;
        span.textContent = lang === 'ar' ? 'English' : lang === 'en' ? 'Français' : 'العربية';
      }
      renderRoles();
      renderGraph();
      renderPalette();
      renderAuth();
      renderChatAccess();
    };
    if (animate && document.startViewTransition && !reduceMotion && document.visibilityState === 'visible') {
      document.startViewTransition(set);
    } else set();
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
  };

  const toggleLang = () => applyLang(lang === 'ar' ? 'en' : lang === 'en' ? 'fr' : 'ar', true);
  langBtn.addEventListener('click', toggleLang);
  if (footerLang) footerLang.addEventListener('click', toggleLang);

  /* ======================================================================
     3. HEADER / NAV / DRAWER
     ====================================================================== */
  const header = $('#siteHeader');
  const drawer = $('#drawer');
  const menuBtn = $('#menuBtn');
  const scrollProgress = $('#scrollProgress');
  const timeline = $('#timeline');
  const tlProgress = $('#tlProgress');

  function updateTimeline() {
    if (!timeline || !tlProgress) return;
    const r = timeline.getBoundingClientRect();
    const vh = window.innerHeight;
    const total = r.height + vh * 0.4;
    const passed = vh * 0.75 - r.top;
    const p = Math.max(0, Math.min(1, passed / total));
    tlProgress.style.height = (p * 100).toFixed(1) + '%';
  }

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 18);
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    scrollProgress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
    updateTimeline();
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setDrawer = (open) => {
    drawer.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
  };
  menuBtn.addEventListener('click', () => setDrawer(drawer.hidden));
  drawer.addEventListener('click', (e) => { if (e.target.closest('a')) setDrawer(false); });

  // active link spy
  const spySections = $$('main section[id]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        $$('.nav-link').forEach((a) => a.classList.toggle('active', a.dataset.spy === en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spySections.forEach((s) => io.observe(s));
  }

  /* ======================================================================
     4. REVEALS + COUNTERS
     ====================================================================== */
  const revealEls = $$('.reveal');
  revealEls.forEach((el, i) => { el.style.setProperty('--d', (i % 5) * 70 + 'ms'); });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  const counters = $$('[data-count]');
  const animateCounter = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = target.toLocaleString('en-US') + suffix; return; }
    const start = performance.now();
    const dur = 1500;
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('en-US') + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { animateCounter(en.target); co.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => co.observe(el));
  } else counters.forEach(animateCounter);

  /* ======================================================================
     5. POINTER EFFECTS
     ====================================================================== */
  const glow = $('#cursorGlow');
  if (finePointer && !reduceMotion) {
    let gx = innerWidth / 2, gy = innerHeight / 2, cx = gx, cy = gy;
    window.addEventListener('pointermove', (e) => {
      gx = e.clientX; gy = e.clientY;
      glow.classList.add('on');
    }, { passive: true });
    const loop = () => {
      cx += (gx - cx) * 0.12;
      cy += (gy - cy) * 0.12;
      glow.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    document.addEventListener('pointerleave', () => glow.classList.remove('on'));
  }

  // magnetic buttons
  if (finePointer && !reduceMotion) {
    $$('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.18;
        const dy = (e.clientY - r.top - r.height / 2) * 0.28;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  // bento spotlight + gentle tilt
  $$('.tile').forEach((tile) => {
    tile.addEventListener('pointermove', (e) => {
      const r = tile.getBoundingClientRect();
      const px = e.clientX - r.left, py = e.clientY - r.top;
      tile.style.setProperty('--mx', px + 'px');
      tile.style.setProperty('--my', py + 'px');
      if (finePointer && !reduceMotion) {
        const rx = ((py / r.height) - 0.5) * -4;
        const ry = ((px / r.width) - 0.5) * 4;
        tile.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
      }
    });
    tile.addEventListener('pointerleave', () => { tile.style.transform = ''; });
  });

  // hero parallax on floating cards
  const stage = $('.hero-stage');
  if (stage && finePointer && !reduceMotion) {
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      $$('.float-card', stage).forEach((card) => {
        const d = Number(card.dataset.depth) || 20;
        card.style.transform = `translate3d(${(-nx * d).toFixed(1)}px, ${(-ny * d).toFixed(1)}px, 0)`;
      });
    });
  }

  /* ======================================================================
     6. CHAT
     ====================================================================== */
  const chatForm = $('#chatForm');
  const chatInput = $('#chatInput');
  const chatSend = $('#chatSend');
  const chatThread = $('#chatThread');
  const chatEmpty = $('#chatEmpty');
  const chatMic = $('#chatMic');
  const chatAttach = $('#chatAttach');
  const chatFile = $('#chatFile');
  const attachList = $('#attachList');
  const newChatBtn = $('#newChat');
  const chatSuggestions = $('#chatSuggestions');
  const chatMode = $('#chatMode');

  let attachedFiles = []; // [{ name, text, chars }]
  const MAX_FILES = 5;
  const MAX_TOTAL_CHARS = 16000;
  let busy = false;
  const chatHistory = [];
  let aiEnabled = null;
  const USAGE_KEY = 'uq-usage';
  const MAX_FILE_CHARS = 14000;
  const chatGate = $('#chatGate');
  const chatMetrics = $('#chatMetrics');

  const readSession = () => {
    try { return JSON.parse(localStorage.getItem('uq-session') || 'null'); }
    catch (e) { return null; }
  };
  const isDbOnly = () => !!(window.UQAuth && window.UQAuth.isDbOnly && window.UQAuth.isDbOnly());
  const isLogged = () => !!readSession();
  const goAuth = () => { location.href = 'auth.html?mode=login'; };
  const readUsageAll = () => {
    try { return JSON.parse(localStorage.getItem(USAGE_KEY) || '{}'); }
    catch (e) { return {}; }
  };
  const loadUsage = () => {
    const s = readSession();
    if (!s) return null;
    if (isDbOnly()) return (window.UQAuth._usageCache && window.UQAuth._usageCache[s.email]) || { messages: 0, replies: 0, files: 0, chars: 0, days: {}, events: [], plan: 'free' };
    const all = readUsageAll();
    return all[s.email] || { messages: 0, replies: 0, files: 0, chars: 0, days: {}, events: [], plan: 'free' };
  };
  const saveUsage = (u) => {
    const s = readSession();
    if (!s) return;
    if (isDbOnly()) {
      window.UQAuth._usageCache = window.UQAuth._usageCache || {};
      window.UQAuth._usageCache[s.email] = u;
    } else {
      const all = readUsageAll();
      all[s.email] = u;
      try { localStorage.setItem(USAGE_KEY, JSON.stringify(all)); } catch (e) {}
    }
    if (window.UQAuth && window.UQAuth.pushData) window.UQAuth.pushData('usage', s.email, u);
  };
  const todayKey = () => {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  const trackUsage = (type, label, extra) => {
    if (!isLogged()) return;
    const u = loadUsage();
    if (type === 'message') u.messages += 1;
    if (type === 'reply') u.replies += 1;
    if (type === 'file') { u.files += 1; u.chars += (extra && extra.chars) || 0; }
    const day = todayKey();
    u.days[day] = (u.days[day] || 0) + 1;
    u.events = [{ t: Date.now(), type, label: String(label || '').slice(0, 120) }, ...(u.events || [])].slice(0, 40);
    saveUsage(u);
  };
  const weekCount = (u) => {
    if (!u) return 0;
    let n = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      n += u.days[k] || 0;
    }
    return n;
  };
  const renderChatMetrics = () => {
    if (!chatMetrics) return;
    const u = loadUsage();
    chatMetrics.hidden = !u;
    if (!u) return;
    $('#cmMessages').textContent = u.messages;
    $('#cmFiles').textContent = u.files;
    $('#cmWeek').textContent = weekCount(u);
  };
  const renderChatAccess = () => {
    const logged = isLogged();
    if (chatGate) chatGate.hidden = logged;
    if (chatEmpty) chatEmpty.hidden = !logged;
    if (chatInput) {
      chatInput.disabled = !logged;
      chatInput.placeholder = logged
        ? (lang === 'ar' ? 'اكتب سؤالك…' : lang === 'fr' ? 'Posez votre question…' : 'Ask anything…')
        : (lang === 'ar' ? 'سجّل الدخول لبدء المحادثة…' : lang === 'fr' ? 'Connectez-vous pour discuter…' : 'Sign in to start the conversation…');
    }
    [chatAttach, chatMic].forEach((b) => { if (b) b.disabled = !logged; });
    $$('.sugg').forEach((b) => { b.disabled = !logged; });
    if (chatSend) chatSend.disabled = !logged || !chatInput.value.trim();
    renderChatMetrics();
  };

  const stripFileText = (text) => String(text || '').replace(/\u0000/g, ' ').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

  const extractDocx = async (file) => {
    const buf = new Uint8Array(await file.arrayBuffer());
    const dv = new DataView(buf.buffer);
    let eocd = -1;
    for (let i = buf.length - 22; i >= Math.max(0, buf.length - 66000); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('zip');
    const count = dv.getUint16(eocd + 10, true);
    const cdOff = dv.getUint32(eocd + 16, true);
    let p = cdOff;
    let target = null;
    for (let i = 0; i < count; i++) {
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
    if (method === 0) {
      xml = new TextDecoder().decode(raw);
    } else {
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

  const extractPdf = async (file) => {
    const lib = await loadPdfJs();
    const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const pages = Math.min(doc.numPages, 8);
    let out = '';
    for (let i = 1; i <= pages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      out += content.items.map((it) => it.str).join(' ') + '\n';
      if (out.length > MAX_FILE_CHARS) break;
    }
    return out;
  };

  const readFileText = async (file) => {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (['txt', 'md', 'csv', 'json', 'html', 'htm', 'xml', 'log', 'rtf'].includes(ext)) return file.text();
    if (ext === 'docx') return extractDocx(file);
    if (ext === 'pdf') return extractPdf(file);
    throw new Error('unsupported');
  };

  const fileMsg = (ar, en, fr) => (lang === 'ar' ? ar : lang === 'fr' ? fr : en);

  const renderAttachList = () => {
    if (!attachList) return;
    attachList.textContent = '';
    attachList.hidden = attachedFiles.length === 0;
    attachedFiles.forEach((f, i) => {
      const chip = document.createElement('div');
      chip.className = 'attach-chip';
      chip.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 3h7l4 4v14H7z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 3v4h4" stroke="currentColor" stroke-width="1.6"/></svg>';
      const nm = document.createElement('span');
      nm.textContent = f.name;
      const mt = document.createElement('span');
      mt.className = 'attach-meta';
      mt.textContent = f.chars + fileMsg(' حرفًا', ' chars', ' car.');
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.setAttribute('aria-label', fileMsg('إزالة الملف', 'Remove file', 'Retirer le fichier'));
      rm.textContent = '×';
      rm.addEventListener('click', () => { attachedFiles.splice(i, 1); renderAttachList(); });
      chip.append(nm, mt, rm);
      attachList.appendChild(chip);
    });
  };

  /* Several files at once: read them all, then send without typing a message. */
  const addFiles = async (list) => {
    if (!isLogged()) return goAuth();
    const files = Array.from(list || []);
    if (!files.length) return;
    let added = 0;
    for (const file of files) {
      if (!file) continue;
      if (attachedFiles.length >= MAX_FILES) {
        showToast(fileMsg(`الحد الأقصى ${MAX_FILES} ملفات.`, `Up to ${MAX_FILES} files.`, `Maximum ${MAX_FILES} fichiers.`));
        break;
      }
      if (file.size > 12 * 1024 * 1024) {
        showToast(fileMsg('حجم الملف يتجاوز 12 ميغابايت.', 'File is larger than 12 MB.', 'Fichier de plus de 12 Mo.'));
        continue;
      }
      try {
        const text = stripFileText(await readFileText(file));
        if (!text) throw new Error('empty');
        attachedFiles.push({ name: file.name, text: text.slice(0, MAX_FILE_CHARS), chars: text.length });
        added += 1;
        trackUsage('file', file.name, { chars: text.length });
      } catch (err) {
        const unsupported = err.message === 'unsupported';
        showToast(unsupported
          ? fileMsg('صيغة غير مدعومة — استخدم PDF أو DOCX أو TXT أو MD أو CSV أو JSON.', 'Unsupported format — use PDF, DOCX, TXT, MD, CSV or JSON.', 'Format non pris en charge — PDF, DOCX, TXT, MD, CSV ou JSON.')
          : fileMsg('تعذّر قراءة هذا الملف.', 'Could not read that file.', 'Lecture du fichier impossible.'));
      }
    }
    renderAttachList();
    renderChatMetrics();
    if (added && !busy && chatForm) chatForm.requestSubmit();
  };

  const tidyAnswer = (answer) => String(answer)
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^#{1,4}\s*/gm, '')
    .replace(/`([^`]+)`/g, '$1')
    .split(/\r?\n+/).map((p) => p.trim().replace(/^[-*•]\s+/, '• ')).filter(Boolean);

  // Ask the server-side AI proxy (key never reaches the browser).
  // With onDelta the answer is streamed, so it appears as the model writes it.
  const askAI = async (text, onDelta) => {
    const canStream = typeof onDelta === 'function' && typeof ReadableStream !== 'undefined';
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), canStream ? 90000 : 65000);
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: chatHistory.slice(-8),
          lang,
          role: (typeof session !== 'undefined' && session && session.role) || '',
          email: (typeof session !== 'undefined' && session && session.email) || '',
          stream: canStream,
        }),
        signal: controller.signal,
      });
      if (!res.ok) {
        clearTimeout(timer);
        throw new Error('AI ' + res.status);
      }
      const type = String(res.headers.get('content-type') || '');
      let answer = '';
      let streamed = false;

      if (canStream && type.includes('text/event-stream') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = '';
        let failure = null;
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
            if (msg.delta) {
              answer += msg.delta;
              streamed = true;
              onDelta(answer);
            } else if (msg.error && !answer) {
              failure = msg.error;
            }
          }
        }
        if (failure && !answer) throw new Error(failure);
      } else {
        const data = await res.json();
        answer = data && data.answer ? String(data.answer) : '';
      }
      clearTimeout(timer);
      answer = answer.trim();
      if (!answer) throw new Error('AI empty');
      aiEnabled = true;
      return { text: tidyAnswer(answer), src: ['UniQual AI · live'], streamed };
    } catch (err) {
      aiEnabled = false;
      if (window.console) console.warn('[chat] AI unavailable, using local engine:', err.message);
      return null;
    }
  };

  /* ---- file intelligence: the assistant fills the quality dashboard ---- */
  const QUALITY_KEY = 'uq-quality';

  /* MongoDB account copy is the master: pull it before each file merge */
  /* Returns 'ok' (data read), 'empty' (no data yet) or 'fail' (could not read).
     On 'fail' the merge stops, so a lost download never overwrites the account. */
  const syncRemoteQuality = async (email) => {
    if (!email) return 'fail';
    try {
      const res = await fetch(`/api/user-data/quality?email=${encodeURIComponent(email)}`, { cache: 'no-store' });
      if (!res.ok) return 'fail';
      const payload = await res.json().catch(() => null);
      const remote = payload && payload.value;
      if (!remote || typeof remote !== 'object') return 'empty';
      if (isDbOnly()) {
        const cache = window.UQAuth._qualityCache || {};
        cache[email] = remote;
        window.UQAuth._qualityCache = cache;
        return 'ok';
      }
      let all = {};
      try { all = JSON.parse(localStorage.getItem(QUALITY_KEY) || '{}') || {}; } catch (e) { all = {}; }
      all[email] = remote;
      try { localStorage.setItem(QUALITY_KEY, JSON.stringify(all)); } catch (e) {}
      return 'ok';
    } catch (e) { return 'fail'; }
  };
  const dbSave = async (kind, email, value) => {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const res = await fetch(`/api/user-data/${kind}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, value }),
          keepalive: true,
        });
        const payload = await res.json().catch(() => null);
        if (res.ok && payload && payload.ok) return true;
        if (res.status < 500) return false;
      } catch (e) { /* retry below */ }
      if (attempt === 0) await new Promise((r) => setTimeout(r, 700));
    }
    return false;
  };
  const pushRemoteQuality = async (email, value) => {
    if (!email || !value) return false;
    const ok = await dbSave('quality', email, value);
    if (!ok) {
      showToast(fileMsg('تعذّر حفظ النتائج في قاعدة البيانات. أعد المحاولة.', 'Could not save the results in the database. Try again.', 'Impossible d’enregistrer les résultats dans la base. Réessayez.'));
    }
    return ok;
  };
  const qualityKey = (s) => normalize(String(s || '')).replace(/[^a-z0-9\u0600-\u06FF]+/g, ' ').trim();
  const qualityId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  const mergeQuality = async (data, fileName) => {
    const s = readSession();
    if (!s || !s.email || !data) return { filled: 0, records: 0, advice: null, before: 0, after: 0 };
    if (isDbOnly()) {
      const state = await syncRemoteQuality(s.email);
      if (state === 'fail') {
        showToast(fileMsg('تعذّر قراءة نتائج حسابك من قاعدة البيانات، فلم أُضف الملف. أعد المحاولة.', 'Could not read your saved results from the database, so the file was not added. Try again.', 'Lecture des résultats du compte impossible : le fichier n’a pas été ajouté. Réessayez.'));
        return { filled: 0, records: 0, advice: null, failed: 1, before: 0, after: 0 };
      }
    }
    /* The cache is keyed by account, so records never mix between users. */
    const dbCache = (window.UQAuth._qualityCache = window.UQAuth._qualityCache || {});
    const Q = isDbOnly() ? (dbCache[s.email] || {}) : (() => { let all = {}; try { all = JSON.parse(localStorage.getItem(QUALITY_KEY) || '{}') || {}; } catch (e) { all = {}; } return all[s.email] || {}; })();
    ['sat', 'kpis', 'actions', 'risks', 'reqs'].forEach((k) => { if (!Array.isArray(Q[k])) Q[k] = []; });

    let n = 0;
    let records = 0;
    const source = String(fileName || '').slice(0, 90);
    /* A batch answer names the file of each record; single answers use the source. */
    const srcOf = (item) => String((item && item.file) || source).slice(0, 90);
    /* The score before and after the merge shows the user what this file changed. */
    const scoreNow = () => {
      try { return window.UQISO ? Math.round(Number(window.UQISO.evaluate(Q).application) || 0) : 0; } catch (e) { return 0; }
    };
    const before = scoreNow();
    const names = new Set([source]);
    [data.kpis, data.actions, data.risks, data.requirements].forEach((list) => {
      (Array.isArray(list) ? list : []).forEach((it) => names.add(srcOf(it)));
    });

    if (data.satisfaction && data.satisfaction.rating) {
      Q.sat.unshift({
        id: qualityId(),
        rating: Math.min(5, Math.max(1, Math.round(Number(data.satisfaction.rating))) || 3),
        audience: ['students', 'faculty', 'staff', 'beneficiaries'].includes(data.satisfaction.audience) ? data.satisfaction.audience : 'students',
        note: String(data.satisfaction.note || '').slice(0, 90),
        src: source,
        ts: Date.now(),
      });
      n += 1;
      records += 1;
    }

    (Array.isArray(data.kpis) ? data.kpis : []).forEach((item) => {
      const name = String(item && item.name || '').trim().slice(0, 60);
      const value = Number(item && item.value);
      if (!name || !Number.isFinite(value)) return;
      const target = Number(item && item.target);
      const note = String(item && item.note || '').slice(0, 90);
      const key = qualityKey(name);
      const found = Q.kpis.find((x) => qualityKey(x.name) === key);
      if (found) {
        found.value = value;
        if (target > 0) found.target = target;
        if (note) found.note = note;
        found.src = srcOf(item);
      } else {
        Q.kpis.push({ id: qualityId(), name, value, target: target > 0 ? target : 100, note, src: srcOf(item) });
      }
      n += 1;
      records += 1;
    });

    (Array.isArray(data.actions) ? data.actions : []).forEach((item) => {
      const title = String(item && item.title || '').trim().slice(0, 80);
      if (!title) return;
      const status = ['open', 'progress', 'closed'].includes(item && item.status) ? item.status : 'open';
      const owner = String(item && item.owner || '').slice(0, 40);
      const due = String(item && item.due || '').slice(0, 40);
      const note = String(item && item.note || '').slice(0, 90);
      const key = qualityKey(title);
      const found = Q.actions.find((x) => qualityKey(x.title) === key);
      if (found) {
        found.status = status;
        if (owner) found.owner = owner;
        if (due) found.due = due;
        if (note) found.note = note;
        found.src = srcOf(item);
      } else Q.actions.push({ id: qualityId(), title, status, owner, due, note, src: srcOf(item) });
      n += 1;
      records += 1;
    });

    (Array.isArray(data.risks) ? data.risks : []).forEach((item) => {
      const title = String(item && item.title || '').trim().slice(0, 80);
      if (!title) return;
      const prob = Number(item && item.probability) || 1;
      const impact = Number(item && item.impact) || 1;
      const cause = String(item && item.cause || '').slice(0, 140);
      const effect = String(item && item.effect || '').slice(0, 120);
      const treatment = String(item && item.treatment || '').slice(0, 140);
      const key = qualityKey(title);
      const found = Q.risks.find((x) => qualityKey(x.title) === key);
      if (found) {
        found.prob = prob;
        found.impact = impact;
        if (cause) found.cause = cause;
        if (effect) found.effect = effect;
        if (treatment) found.treatment = treatment;
        found.src = srcOf(item);
      } else Q.risks.push({ id: qualityId(), title, prob, impact, cause, effect, treatment, src: srcOf(item) });
      n += 1;
      records += 1;
    });

    (Array.isArray(data.requirements) ? data.requirements : []).forEach((item) => {
      const name = String(item && item.name || '').trim().slice(0, 90);
      if (!name) return;
      const note = String(item && item.note || '').slice(0, 90);
      const key = qualityKey(name);
      const found = Q.reqs.find((x) => qualityKey(x.name) === key);
      if (found) {
        if (item.evidence) found.evidence = true;
        if (note) found.note = note;
        found.src = srcOf(item);
      } else {
        Q.reqs.push({ id: qualityId(), name, evidence: !!item.evidence, note, src: srcOf(item) });
      }
      n += 1;
      records += 1;
    });

    const advice = data.advice &&
      ((Array.isArray(data.advice.recommendations) ? data.advice.recommendations.length : 0) ||
        (Array.isArray(data.advice.criteria) ? data.advice.criteria.length : 0))
      ? {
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
        src: source,
        ts: Date.now(),
      }
      : null;
    if (advice) {
      Q.advice = advice;
      n += advice.recommendations.length;
    }

    /* Results, notes and plan: the analysis stays readable after the file is closed. */
    const summary = typeof data.summary === 'string' ? data.summary.trim().slice(0, 320) : '';
    if (summary) Q.summary = summary;
    if (!Array.isArray(Q.notes)) Q.notes = [];
    (Array.isArray(data.notes) ? data.notes : []).forEach((item) => {
      const text = typeof item === 'string' ? item : String(item && item.text || '');
      if (!text.trim()) return;
      const src = String((item && item.file) || source).slice(0, 90);
      if (Q.notes.some((x) => qualityKey(x.text) === qualityKey(text))) return;
      Q.notes.unshift({ id: qualityId(), text: text.slice(0, 120), src, ts: Date.now() });
      n += 1;
    });
    Q.notes = Q.notes.slice(0, 12);
    if (!Array.isArray(Q.plan)) Q.plan = [];
    (Array.isArray(data.plan) ? data.plan : []).forEach((item) => {
      const step = String(item && item.step || '').trim();
      if (!step) return;
      if (Q.plan.some((x) => qualityKey(x.step) === qualityKey(step))) return;
      Q.plan.push({
        id: qualityId(),
        step: step.slice(0, 90),
        when: String(item && item.when || '').slice(0, 40),
        owner: String(item && item.owner || '').slice(0, 40),
        src: source,
      });
      n += 1;
    });
    Q.plan = Q.plan.slice(0, 8);

    /* The local ISO 19011 score is the reference: it grows with every new file. */
    if (window.UQISO) {
      try {
        window.UQISO.sync(Q);
        const score = window.UQISO.evaluate(Q).application;
        if (advice) { advice.application = score; Q.advice = advice; }
      } catch (e) {}
    }

    if (!n) return { filled: 0, records: 0, advice: null, before, after: before };
    Q.sat = Q.sat.slice(0, 20);
    Q.kpis = Q.kpis.slice(0, 20);
    Q.actions = Q.actions.slice(0, 20);
    Q.risks = Q.risks.slice(0, 20);
    Q.reqs = Q.reqs.slice(0, 50);

    /* One row per analysed file, counted from the records, so the board lists them. */
    if (!Array.isArray(Q.files)) Q.files = [];
    names.forEach((name) => {
      const counts = { sat: 0, kpis: 0, actions: 0, risks: 0, reqs: 0 };
      ['sat', 'kpis', 'actions', 'risks', 'reqs'].forEach((kind) => {
        counts[kind] = Q[kind].filter((it) => it && String(it.src || '') === name).length;
      });
      if (!Object.values(counts).some(Boolean)) return;
      const rec = Q.files.find((f) => f && qualityKey(f.name) === qualityKey(name));
      if (rec) Object.assign(rec, counts, { ts: Date.now() });
      else Q.files.unshift(Object.assign({ id: qualityId(), name, ts: Date.now() }, counts));
    });
    Q.files = Q.files.slice(0, 12);

    if (isDbOnly()) dbCache[s.email] = Q;
    else { let all = {}; try { all = JSON.parse(localStorage.getItem(QUALITY_KEY) || '{}') || {}; } catch (e) { all = {}; } all[s.email] = Q; try { localStorage.setItem(QUALITY_KEY, JSON.stringify(all)); } catch (e) {} }
    const saved = await pushRemoteQuality(s.email, Q);
    trackUsage('quality', source || 'file');
    const after = scoreNow();
    return { filled: n, records, advice, saved, before, after, summary };
  };

  /* A compact text of the extracted results. The assistant answers from this
     instead of the raw file, so each request stays small and answers fast. */
  const fileDigest = (files, result) => {
    const data = (result && result.data) || {};
    const names = (files || []).map((f) => f.name).join(' · ');
    const lines = [`${fileMsg('الملفات', 'Files', 'Fichiers')}: ${names}`];
    if (data.summary) lines.push(`${fileMsg('النتائج', 'Results', 'Résultats')}: ${data.summary}`);
    const group = (title, list, fmt) => {
      const items = (Array.isArray(list) ? list : []).slice(0, 5);
      if (items.length) lines.push(`${title}: ` + items.map(fmt).join(' | '));
    };
    group(fileMsg('المؤشرات', 'Indicators', 'Indicateurs'), data.kpis, (k) => `${k.name} ${k.value}/${k.target || 100}`);
    group(fileMsg('المخاطر', 'Risks', 'Risques'), data.risks, (r) => `${r.title}${r.cause ? ` (${r.cause})` : ''} ${r.probability}×${r.impact}`);
    group(fileMsg('الإجراءات', 'Actions', 'Actions'), data.actions, (a) => `${a.title} [${a.status}]`);
    group(fileMsg('المتطلبات', 'Requirements', 'Exigences'), data.requirements, (r) => `${r.name}${r.evidence ? ' ✓' : ' ✗'}`);
    const adv = data.advice;
    if (adv && Array.isArray(adv.criteria) && adv.criteria.length) {
      lines.push(`${fileMsg('المعايير', 'Criteria', 'Critères')}: ` + adv.criteria.map((c) => `${c.name} ${c.level}`).join(' | '));
    }
    if (adv && Array.isArray(adv.recommendations) && adv.recommendations.length) {
      lines.push(`${fileMsg('التوصيات', 'Recommendations', 'Recommandations')}: ` + adv.recommendations.slice(0, 4).map((r) => r.title).join(' | '));
    }
    return lines.join('\n');
  };

  const analyzeFile = async (file, attempt = 0) => {
    if (!file || !file.text) return { filled: 0, records: 0, advice: null, failed: 1 };
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 200000);
      const res = await fetch('/api/ai-extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: file.text.slice(0, 8000), name: file.name, lang, email: (typeof session !== 'undefined' && session && session.email) || '' }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      /* The service can be busy while several files run: retry once. */
      if (!res.ok && (res.status === 429 || res.status >= 500) && attempt < 1) {
        await sleep(1200);
        return analyzeFile(file, attempt + 1);
      }
      if (!res.ok) return { filled: 0, records: 0, advice: null, failed: 1 };
      const payload = await res.json();
      const merged = await mergeQuality(payload && payload.data, file.name);
      return Object.assign({}, merged, { data: payload && payload.data });
    } catch (e) {
      if (attempt < 1) {
        await sleep(1200);
        return analyzeFile(file, attempt + 1);
      }
      return { filled: 0, records: 0, advice: null, failed: 1 };
    }
  };

  /* Several files at once: one AI call covers them all, so the free-tier token
     budget is respected and the answer comes in a few seconds. If that call
     fails, the files are read one by one as a fallback. */
  const MAX_BATCH_CHARS = 10000;
  const analyzeFiles = async (files) => {
    const list = (files || []).filter((f) => f && f.text);
    if (!list.length) return { filled: 0, records: 0, advice: null, failed: (files || []).length || 1 };

    const perFile = Math.max(1500, Math.floor(MAX_BATCH_CHARS / list.length) - 80);
    let payload = null;
    for (let attempt = 0; attempt < 2 && !payload; attempt += 1) {
      try {
        const res = await fetch('/api/ai-extract-batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            lang,
            email: (typeof session !== 'undefined' && session && session.email) || '',
            files: list.map((f) => ({ name: f.name, text: f.text.slice(0, perFile) })),
          }),
        });
        if (res.ok) {
          payload = await res.json().catch(() => null);
          break;
        }
        if (res.status === 429) { await sleep(5000); continue; }
        if (res.status < 500) break;
      } catch (e) { /* network: retry below */ }
      await sleep(2000);
    }

    if (payload && payload.data) {
      const merged = await mergeQuality(payload.data, list.map((f) => f.name).join(' · '));
      return {
        filled: merged.filled || 0,
        records: merged.records || 0,
        advice: merged.advice || null,
        before: merged.before || 0,
        after: merged.after || 0,
        summary: merged.summary || '',
        data: payload.data,
        failed: 0,
      };
    }

    let records = 0;
    let filled = 0;
    let advice = null;
    let failed = 0;
    const queue = list.slice();
    const worker = async () => {
      while (queue.length) {
        const r = await analyzeFile(queue.shift());
        records += r.records || 0;
        filled += r.filled || 0;
        if (r.advice) advice = r.advice;
        if (r.failed) failed += 1;
      }
    };
    await Promise.all([worker(), worker()]);
    return { filled, records, advice, failed };
  };

  /* ---- ISO 19011 advice shown in the chat after a file is read ---- */
  const LEVEL_AR = { strong: 'مطبّق', partial: 'جزئي', missing: 'غائب' };
  const LEVEL_EN = { strong: 'Applied', partial: 'Partial', missing: 'Missing' };
  const LEVEL_FR = { strong: 'Appliqué', partial: 'Partiel', missing: 'Absent' };
  const PRIO_AR = { high: 'أولوية عالية', medium: 'أولوية متوسطة', low: 'أولوية منخفضة' };
  const PRIO_EN = { high: 'High priority', medium: 'Medium priority', low: 'Low priority' };
  const PRIO_FR = { high: 'Priorité haute', medium: 'Priorité moyenne', low: 'Priorité basse' };
  const LEVELS = () => (lang === 'ar' ? LEVEL_AR : lang === 'fr' ? LEVEL_FR : LEVEL_EN);
  const PRIOS = () => (lang === 'ar' ? PRIO_AR : lang === 'fr' ? PRIO_FR : PRIO_EN);

  const addAdvice = (advice) => {
    if (!advice || !advice.recommendations.length) return;
    const el = document.createElement('div');
    el.className = 'msg ai';
    const inner = document.createElement('div');
    inner.className = 'ai-inner';
    const avatar = document.createElement('span');
    avatar.className = 'ai-avatar';
    avatar.textContent = 'U';
    const body = document.createElement('div');
    body.className = 'ai-body';

    const head = document.createElement('p');
    head.textContent = fileMsg(
      `توصيات ISO 19011 — نسبة التطبيق: ${advice.application}%`,
      `ISO 19011 recommendations — application level: ${advice.application}%`,
      `Recommandations ISO 19011 — score d’application : ${advice.application} %`
    );
    body.appendChild(head);

    if (advice.criteria.length) {
      const crit = document.createElement('p');
      crit.textContent = advice.criteria
        .map((c) => `${c.name}: ${LEVELS()[c.level]}`)
        .join(' · ');
      body.appendChild(crit);
    }

    const stepsTitle = document.createElement('p');
    stepsTitle.textContent = fileMsg('خطوات رفع النسبة:', 'Steps to raise the score:', 'Étapes pour augmenter le score :');
    body.appendChild(stepsTitle);

    advice.recommendations.forEach((r, i) => {
      const p = document.createElement('p');
      const tag = PRIOS()[r.priority] || '';
      p.textContent = `${i + 1}. ${r.title}${r.criterion ? ` (${r.criterion})` : ''}${r.why ? ` — ${r.why}` : ''}${tag ? ` · ${tag}` : ''}`;
      body.appendChild(p);
    });

    const srcWrap = document.createElement('div');
    srcWrap.className = 'ai-sources';
    ['ISO 19011', advice.src || ''].filter(Boolean).forEach((s) => {
      const span = document.createElement('span');
      span.textContent = s;
      srcWrap.appendChild(span);
    });
    body.appendChild(srcWrap);

    inner.append(avatar, body);
    el.appendChild(inner);
    chatThread.appendChild(el);
    scrollThread();
  };

  const normalize = (s) => s.toLowerCase()
    .replace(/[\u064B-\u0652\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[^\w\u0600-\u06FF\s:.-]/g, ' ')
    .replace(/\s+/g, ' ').trim();

  const KB = [
    {
      keys: ['iso', '21001', 'مواصفه', 'معيار', 'شهاده', 'اعتماد', 'standard', 'certif'],
      ar: ['ISO 21001:2025 هي مواصفة أنظمة إدارة المؤسسات التعليمية (الطبعة الثانية، يوليو 2025). لا تمنح تصنيفًا للجامعة ولا تقيس أستاذًا بعينه، بل تُنظّم نظام الإدارة كاملًا: السياق والأطراف المعنية، القيادة والسياسة، التخطيط والمخاطر، الموارد والكفاءات، العمليات التعليمية، تقييم الأداء، والتحسين.', 'في UniQual AI يتحول كل محور إلى وحدة برمجية: المتطلب له مسؤول، ومؤشر، ودليل، ونتيجة تدقيق، وإجراء تحسين — مع أثر قابل للمراجعة.'],
      en: ['ISO 21001:2025 is the management system standard for educational organizations (2nd edition, July 2025). It does not rank a university or grade an individual professor — it structures the whole management system: context, leadership, planning and risk, resources, educational operations, performance evaluation and improvement.', 'In UniQual AI each clause becomes a software module: every requirement has an owner, an indicator, evidence, an audit finding and an improvement action — with a traceable record.'],
      src: ['ISO 21001:2025', '7 axes', 'ISO 19011'],
    },
    {
      keys: ['دليل', 'ادله', 'وثيقه', 'وثائق', 'evidence', 'مستند', 'فجوه', 'ناقص', 'gap'],
      ar: ['محرك Smart Evidence يستخرج من كل وثيقة (PDF، جدول، محضر) عناصر قابلة للمراجعة، ثم يربطها بالمتطلب الذي تخدمه ويحسب درجة التغطية.', 'إذا وُجد متطلب بلا دليل سارٍ، لا يعلن النظام عدم مطابقة آليًا؛ بل يعرض فجوة موثّقة: ما الموجود، وما الناقص، ومن المسؤول عن استكماله.'],
      en: ['Smart Evidence extracts reviewable elements from each document (PDF, spreadsheet, minutes), links them to the requirement they serve, and computes coverage.', 'If a requirement has no valid evidence, the system does not declare nonconformity automatically — it raises a documented gap: what exists, what is missing, and who must complete it.'],
      src: ['Smart Evidence', 'Evidence Graph', 'Source-linked'],
    },
    {
      keys: ['تدقيق', 'مدقق', 'audit', 'زياره', '19011', 'finding'],
      ar: ['وحدة Audit Manager تبني برنامج التدقيق (النطاق، المعايير، الفريق، المواعيد)، وتُسند لكل بند أدلته ومؤشراته مسبقًا بدل جمعها ليلة الزيارة.', 'أثناء الجلسة يسجّل المدقق النتائج والقرار، وكل قرار مرتبط بالدليل الذي استند إليه — ما يجعل التقرير قابلًا للدفاع عنه.'],
      en: ['Audit Manager builds the audit programme (scope, criteria, team, schedule) and pre-assigns evidence and indicators to each clause, instead of collecting them the night before.', 'During the session the auditor records findings and decisions; each decision is bound to the evidence behind it, making the report defensible.'],
      src: ['ISO 19011:2026', 'Audit Manager', 'Audit log'],
    },
    {
      keys: ['اجراء', 'تصحيحي', 'عدم مطابقه', 'ca-', 'مغلق', 'فعاليه', 'corrective', 'nonconform'],
      ar: ['حالة عدم المطابقة تمر بأربع مراحل: تحديد السبب ← خطة الإجراء ← التنفيذ ← التحقق من الفعالية. النظام لا يغلق الحالة قبل تسجيل دليل التحقق.', 'مثال للتناقض: تقرير يقول إن الإجراء نُفّذ بينما سجل المتابعة لا يُظهر فحص الفعالية — يرفع المحرك ملاحظة للمراجع البشري بدل الحكم تلقائيًا.'],
      en: ['A nonconformity has four stages: root cause → action plan → implementation → effectiveness verification. The system will not close it before verification evidence is recorded.', 'Contradiction example: a report claims the action shipped while the follow-up log shows no effectiveness check — the engine raises a note for a human reviewer instead of judging alone.'],
      src: ['Corrective Actions', 'Contradiction detection'],
    },
    {
      keys: ['مؤشر', 'kpi', 'قياس', 'هدف', 'استبيان', 'رضا', 'survey', 'indicator'],
      ar: ['وحدة University KPI تخزّن تعريف كل مؤشر ومعادلة حسابه وفترته ومصدر بياناته وقيمته المستهدفة — فلا يبقى الرقم بلا سياق.', 'استبيانات الطلبة والأساتذة تدخل التحليل نفسه: يقارن النظام الشكاوى المتكررة بالقرارات المتخذة ويبيّن هل يوجد أثر فعلي للتحسين.'],
      en: ['University KPI stores each indicator’s definition, formula, cadence, data source and target — so no number is left without context.', 'Student and faculty surveys feed the same analysis: recurring complaints are compared with the decisions taken to show whether improvement actually happened.'],
      src: ['University KPI', 'Survey Analytics'],
    },
    {
      keys: ['خطر', 'مخاطر', 'risk', 'فرص'],
      ar: ['وحدة Risk Manager تربط كل خطر بهدف ومسؤول وإجراء تخفيف، وتتابع تغيّر درجة الخطورة زمنيًا.', 'الخطر مرتبط بالعملية والمؤشر، ويظهر تلقائيًا في مراجعة الإدارة.'],
      en: ['Risk Manager links each risk to an objective, an owner and a mitigation action, tracking how severity changes over time.', 'Risk is tied to the process and its indicator, and surfaces automatically in management review.'],
      src: ['Risk Manager', 'Management Review'],
    },
    {
      keys: ['امان', 'بيانات', 'خصوصيه', 'عزل', 'جامعه اخري', '18-07', 'قانون', 'security', 'privacy', 'tenant'],
      ar: ['التصميم متعدد المؤسسات (Multi-tenant): بيانات كل جامعة معزولة، وorganization_id في معظم الجداول، والتحقق من الصلاحيات في الخدمة الخلفية لا في الواجهة فقط.', 'الصلاحيات مفصولة حسب الجامعة والكلية والقسم، وكل عملية حسّاسة تُسجَّل في audit_logs، مع مراعاة القانون 18-07 المعدّل بالقانون 25-11 (2025).'],
      en: ['Multi-tenant by design: each university’s data is isolated, organization_id is present across tables, and permission checks happen in the service layer — not just the UI.', 'Permissions are scoped by university, faculty and department; every sensitive action lands in audit_logs, aligned with Law 18-07 as amended by 25-11 (2025).'],
      src: ['RBAC', 'Tenant isolation', 'Law 18-07'],
    },
    {
      keys: ['سعر', 'تسعير', 'اشتراك', 'ترخيص', 'تكلفه', 'شراء', 'b2b', 'price', 'pricing'],
      ar: ['النموذج التجاري B2B / B2G: ترخيص اشتراك سنوي لكل مؤسسة، مع خدمات نشر ومرافقة في الإعداد وأول دورة تدقيق.', 'هذه واجهة تجريبية بلا تسعير معلن — اطلب عرضًا وسنحدد النطاق حسب حجم المؤسسة وعدد الكليات.'],
      en: ['B2B / B2G model: an annual institutional licence, plus deployment and onboarding services for setup and the first audit cycle.', 'This is a demo interface with no public pricing — request a quote and the scope follows the institution size and number of faculties.'],
      src: ['B2B / B2G', 'Deployment services'],
    },
    {
      keys: ['من انت', 'المشروع', 'فكره', 'ما هو', 'uniqual', 'المنصه', 'ميزه', 'مختلف', 'about', 'platform'],
      ar: ['UniQual AI منصة ذكاء اصطناعي قابلة للتفسير لإدارة وضمان الجودة في التعليم العالي. الفرق أنها لا تكتفي بتخزين الوثائق أو الاستبيانات.', 'محرّكها Evidence-to-Decision Intelligence يربط المتطلب بالدليل والمؤشر والمسؤول، يكشف الفجوات والتناقضات، ويعرض الأدلة المؤيدة والناقصة مع مستوى الثقة — والقرار يبقى للمدقق البشري.'],
      en: ['UniQual AI is an explainable AI platform for quality management in higher education — not just another document or survey repository.', 'Its Evidence-to-Decision engine links requirements to evidence, indicators and owners, exposes gaps and contradictions, and always shows supporting and missing evidence with confidence. The decision stays human.'],
      src: ['Evidence-to-Decision', '10 modules', '8 roles'],
    },
    {
      keys: ['كيف ابدا', 'ابدا', 'خطوه', 'استخدام', 'تجربه', 'عرض', 'start', 'demo', 'how'],
      ar: ['ثلاث خطوات: 1) نحدد نطاقًا واقعيًا (كلية أو برنامج واحد). 2) نرفع السياسة والوثائق والمؤشرات الحالية لتقييم الفجوة. 3) نفعّل Smart Evidence و Audit Manager ونقيس النتيجة على أول دورة تحسين.', 'اطلب عرضًا تجريبيًا من القسم أدناه، أو اسألني عن أي وحدة بالتفصيل.'],
      en: ['Three steps: 1) pick a realistic scope (one faculty or programme). 2) Upload current policies, documents and indicators for a gap assessment. 3) Enable Smart Evidence and Audit Manager and measure the first improvement cycle.', 'Request a demo below, or ask me about any module in detail.'],
      src: ['Onboarding', 'Gap assessment'],
    },
  ];

  const fallback = {
    ar: ['أستطيع مساعدتك في متطلبات ISO 21001:2025، ربط الأدلة، التدقيق الداخلي، الإجراءات التصحيحية، المؤشرات، المخاطر، وأمان البيانات.', 'أعد صياغة سؤالك أو اختر أحد الاقتراحات.'],
    en: ['I can help with ISO 21001:2025 requirements, evidence linking, internal audit, corrective actions, indicators, risk and data security.', 'Rephrase your question or pick one of the suggestions.'],
    src: ['UniQual Assistant'],
  };

  const findAnswer = (q) => {
    const n = normalize(q);
    const hit = KB.find((item) => item.keys.some((k) => n.includes(normalize(k))));
    const data = hit || fallback;
    return { text: lang === 'ar' ? data.ar : data.en, src: data.src };
  };

  const scrollThread = () => { chatThread.scrollTop = chatThread.scrollHeight; };

  const addUser = (text) => {
    const el = document.createElement('div');
    el.className = 'msg user';
    el.textContent = text;
    chatThread.appendChild(el);
    scrollThread();
  };

  const addTyping = () => {
    const el = document.createElement('div');
    el.className = 'msg ai';
    el.innerHTML = '<div class="ai-inner"><span class="ai-avatar">U</span><div class="ai-body"><span class="typing"><i></i><i></i><i></i></span></div></div>';
    chatThread.appendChild(el);
    scrollThread();
    return el;
  };

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // Time-based streaming: robust when the tab is backgrounded (rAF resumes and completes).
  const streamAI = (text, src) => new Promise((resolve) => {
    const el = document.createElement('div');
    el.className = 'msg ai';
    el.innerHTML = '<div class="ai-inner"><span class="ai-avatar">U</span><div class="ai-body"></div></div>';
    const body = el.querySelector('.ai-body');
    chatThread.appendChild(el);
    scrollThread();

    const paras = text.map((str) => {
      const p = document.createElement('p');
      body.appendChild(p);
      return p;
    });
    const total = text.reduce((n, str) => n + str.length, 0);
    const duration = reduceMotion ? 0 : Math.min(2000, 14 * total);
    const start = performance.now();

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      const srcWrap = document.createElement('div');
      srcWrap.className = 'ai-sources';
      src.forEach((s) => {
        const span = document.createElement('span');
        span.textContent = s;
        srcWrap.appendChild(span);
      });
      body.appendChild(srcWrap);
      scrollThread();
      resolve();
    };

    if (!duration) {
      text.forEach((str, i) => { paras[i].textContent = str; });
      finish();
      return;
    }

    const paint = () => {
      const progress = Math.min(1, (performance.now() - start) / duration);
      let left = Math.floor(progress * total);
      text.forEach((str, i) => {
        const take = Math.min(str.length, Math.max(0, left));
        paras[i].textContent = str.slice(0, take);
        left -= take;
      });
      scrollThread();
      if (progress >= 1) finish();
    };

    // rAF for smooth frames, interval keeps progress in background tabs.
    const frame = () => { if (done) return; paint(); if (!done) requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
    const timer = setInterval(() => { if (done) { clearInterval(timer); return; } paint(); }, 50);
  });

  if (chatForm) {
    const setChatting = (on) => {
      chatEmpty.hidden = on;
      newChatBtn.hidden = !on;
    };

    chatForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!isLogged()) return goAuth();

      const value = chatInput.value.trim();
      const files = attachedFiles.slice();
      if (!value && !files.length) return;
      if (busy) return;

      const question = value || (files.length > 1
        ? fileMsg('حلّل لي هذه الملفات وحدّث نسبة التطبيق.', 'Analyse these files and update the application score.', 'Analyse ces fichiers et mets à jour le score d’application.')
        : fileMsg('لخّص لي هذا الملف من فضلك.', 'Summarise this file for me.', 'Résume ce fichier pour moi.'));

      busy = true;
      setChatting(true);
      addUser((files.length ? files.map((f) => `📎 ${f.name}`).join('\n') + '\n' : '') + question);
      chatInput.value = '';
      chatSend.disabled = true;
      attachedFiles = [];
      renderAttachList();
      chatFile.value = '';

      trackUsage('message', question);

      /* Read the files first: one extraction call fills the dashboard, then the
         assistant answers from those results. Each call stays small, so the second
         file is as quick as the first and the board always matches the last file. */
      const typing = addTyping();
      let result = null;
      let digest = '';
      if (files.length) {
        showToast(fileMsg(
          `جارٍ تحليل ${files.length} ملف…`,
          `Analysing ${files.length} file(s)…`,
          `Analyse de ${files.length} fichier(s)…`));
        result = await analyzeFiles(files);
        digest = fileDigest(files, result);
      }
      const withFile = files.length
        ? `${question}\n\n[ملفات مرفقة] عدد: ${files.length}\n${digest}\n\n(النتائج أعلاه مستخرجة من الملفات وأضيفت إلى لوحة الجودة. استخدمها فقط، واذكر اسم كل ملف.)`.slice(0, 6000)
        : question;
      chatHistory.push({ role: 'user', content: withFile });
      if (chatHistory.length > 12) chatHistory.splice(0, chatHistory.length - 12);
      /* The live bubble fills while the model writes: no long empty wait. */
      let live = null;
      const onDelta = (full) => {
        if (!live) {
          typing.remove();
          const el = document.createElement('div');
          el.className = 'msg ai';
          el.innerHTML = '<div class="ai-inner"><span class="ai-avatar">U</span><div class="ai-body"><p class="ai-live-p"></p></div></div>';
          live = { el, body: el.querySelector('.ai-body'), p: el.querySelector('.ai-live-p') };
          chatThread.appendChild(el);
        }
        live.p.textContent = full;
        scrollThread();
      };
      const ai = await askAI(question, onDelta);
      if (!ai) await sleep(reduceMotion ? 80 : 320);
      typing.remove();

      if (ai && ai.streamed && live) {
        live.body.textContent = '';
        ai.text.forEach((str) => {
          const p = document.createElement('p');
          p.textContent = str;
          live.body.appendChild(p);
        });
        const srcWrap = document.createElement('div');
        srcWrap.className = 'ai-sources';
        ai.src.forEach((s) => { const span = document.createElement('span'); span.textContent = s; srcWrap.appendChild(span); });
        live.body.appendChild(srcWrap);
        scrollThread();
        chatHistory.push({ role: 'assistant', content: ai.text.join('\n') });
        trackUsage('reply', ai.src.join(' · '));
      } else {
        if (live) { live.el.remove(); live = null; }
        const ans = ai || findAnswer(question);
        await streamAI(ans.text, ans.src);
        chatHistory.push({ role: 'assistant', content: ans.text.join('\n') });
        trackUsage('reply', ans.src.join(' · '));
      }

      if (files.length) {
        result = result || {};
        const records = result.records || 0;
        const recs = result.advice ? result.advice.recommendations.length : 0;
        const note = document.createElement('p');
        note.className = 'msg ai';
        const inner = document.createElement('div');
        inner.className = 'ai-inner';
        const avatar = document.createElement('span');
        avatar.className = 'ai-avatar';
        avatar.textContent = 'U';
        const body = document.createElement('div');
        body.className = 'ai-body';
        const line = document.createElement('p');
        const names = files.map((f) => `«${f.name}»`).join(' · ');
        const advicePct = result.advice ? Math.max(0, Math.min(100, Math.round(Number(result.advice.application) || 0))) : null;
        const after = records && Number.isFinite(Number(result.after)) ? Math.round(Number(result.after)) : advicePct;
        const delta = after !== null ? after - (Number(result.before) || 0) : 0;
        const scoreMsg = after === null ? '' : delta
          ? fileMsg(` نسبة التطبيق الآن ${after}% (${delta > 0 ? '+' : ''}${delta}).`, ` Application score is now ${after}% (${delta > 0 ? '+' : ''}${delta}).`, ` Score d’application : ${after} % (${delta > 0 ? '+' : ''}${delta}).`)
          : fileMsg(` نسبة التطبيق ${after}%.`, ` Application score is ${after}%.`, ` Score d’application : ${after} %.`);
        line.textContent = records
          ? fileMsg(
            `تم تحديث لوحة الجودة من ${names}: ${records} سجلًا جديدًا.${recs ? ` وأُضيفت ${recs} توصية ISO 19011.` : ''}${scoreMsg}`,
            `Quality dashboard updated from ${names}: ${records} new record(s).${recs ? ` ${recs} ISO 19011 recommendation(s) added.` : ''}${scoreMsg}`,
            `Tableau qualité mis à jour depuis ${names} : ${records} nouvel(s) enregistrement(s).${recs ? ` ${recs} recommandation(s) ISO 19011 ajoutée(s).` : ''}${scoreMsg}`)
          : recs
            ? fileMsg(
              `الملف لا يحتوي أرقام جودة تُسجَّل، لكن أضفت ${recs} توصية ISO 19011${after !== null ? ` ونسبة التطبيق الآن ${after}%` : ''}.`,
              `The file has no quality numbers to record, but I added ${recs} ISO 19011 recommendation(s)${after !== null ? ` — application score is now ${after}%` : ''}.`,
              `Le fichier n’a pas de chiffres qualité, mais j’ai ajouté ${recs} recommandation(s) ISO 19011${after !== null ? ` — score d’application : ${after} %` : ''}.`)
            : fileMsg('قُرئ الملف، لكنه لا يحتوي بيانات جودة تُضاف إلى اللوحة.', 'The file is read, but it has no quality data to add to the dashboard.', 'Le fichier est lu, mais il n’a pas de données qualité à ajouter.');
        if (result.failed) {
          line.textContent += fileMsg(
            ` تعذّر تحليل ${result.failed} ملف بعد إعادة المحاولة — أعد إرساله.`,
            ` ${result.failed} file(s) could not be analysed after a retry — send them again.`,
            ` ${result.failed} fichier(s) n’ont pas pu être analysés après une nouvelle tentative — renvoyez-les.`);
        }
        body.appendChild(line);
        if (result.summary) {
          const sum = document.createElement('p');
          sum.className = 'ai-summary';
          sum.textContent = result.summary;
          body.appendChild(sum);
        }
        const more = document.createElement('p');
        more.className = 'ai-link';
        const link = document.createElement('a');
        link.href = 'dashboard.html#quality';
        link.textContent = fileMsg('افتح لوحة تحكم الجودة', 'Open the quality dashboard', 'Ouvrir le tableau qualité');
        more.appendChild(link);
        body.appendChild(more);
        inner.append(avatar, body);
        note.appendChild(inner);
        chatThread.appendChild(note);
        scrollThread();
        if (records || recs) showToast(fileMsg('تم تحديث لوحة الجودة', 'Dashboard updated', 'Tableau qualité mis à jour'));
        addAdvice(result.advice);
      }

      renderChatMetrics();
      busy = false;
      chatSend.disabled = !chatInput.value.trim();
    });

    chatInput.addEventListener('input', () => {
      chatSend.disabled = !chatInput.value.trim();
    });

    chatSuggestions.addEventListener('click', (e) => {
      const btn = e.target.closest('.sugg');
      if (!btn) return;
      chatInput.value = btn.dataset.q;
      chatSend.disabled = false;
      chatForm.requestSubmit();
    });

    newChatBtn.addEventListener('click', () => {
      chatHistory.length = 0;
      attachedFiles = [];
      renderAttachList();
      chatThread.innerHTML = '';
      setChatting(false);
      chatInput.value = '';
      chatSend.disabled = true;
      chatInput.focus();
    });

    chatMic.addEventListener('click', () => {
      if (!isLogged()) return goAuth();
      const on = chatMic.classList.toggle('listening');
      chatMic.setAttribute('aria-pressed', String(on));
      const base = chatInput.getAttribute('placeholder');
      chatInput.placeholder = on ? (lang === 'ar' ? 'أتحدث الآن…' : lang === 'fr' ? 'J’écoute…' : 'Listening…') : base;
      if (on) setTimeout(() => {
        chatMic.classList.remove('listening');
        chatMic.setAttribute('aria-pressed', 'false');
        chatInput.placeholder = base;
      }, 2600);
    });

    chatAttach.addEventListener('click', () => {
      if (!isLogged()) return goAuth();
      chatFile.click();
    });
    chatFile.addEventListener('change', () => {
      const list = chatFile.files ? Array.from(chatFile.files) : [];
      chatFile.value = '';
      if (list.length) addFiles(list);
    });

    chatMode.addEventListener('change', () => {
      const label = chatMode.value;
      const chip = $('.chip-live');
      if (chip) chip.textContent = label;
    });

    renderChatAccess();
    /* MongoDB is the only store: load this account's stats once, so the chat
       panel and the dashboard show the same numbers. */
    (async () => {
      if (!window.UQAuth) return;
      /* Wait for the store mode, so the first check is not done too early. */
      if (window.UQAuth.loadDbOnly) await window.UQAuth.loadDbOnly();
      if (!isDbOnly() || !window.UQAuth.pullData) return;
      const s = readSession();
      if (!s || !s.email) return;
      if (!window.UQAuth._usageCache) window.UQAuth._usageCache = {};
      if (window.UQAuth._usageCache[s.email]) return;
      const remote = await window.UQAuth.pullData('usage', s.email);
      if (remote && typeof remote === 'object') {
        window.UQAuth._usageCache[s.email] = remote;
        renderChatMetrics();
      }
    })();
    window.addEventListener('storage', (e) => {
      if (e.key === 'uq-session' || e.key === USAGE_KEY) renderChatAccess();
    });
  }

  /* ======================================================================
     7. EVIDENCE GRAPH
     ====================================================================== */
  const graph = $('#evidenceGraph');
  const NODES = [
    { id: 'core', x: 320, y: 210, r: 15, type: 'req', ar: 'ISO 21001', en: 'ISO 21001', tar: 'متطلب مركزي يربط 7 محاور جودة.', ten: 'The central requirement linking seven quality axes.' },
    { id: 'leader', x: 196, y: 118, r: 9, type: 'req', ar: 'القيادة', en: 'Leadership', tar: 'سياسة الجودة والمسؤوليات.', ten: 'Quality policy and responsibilities.' },
    { id: 'ops', x: 428, y: 104, r: 9, type: 'req', ar: 'العمليات', en: 'Operations', tar: 'البرامج والتقييم ونتائج التعلم.', ten: 'Programmes, assessment and learning outcomes.' },
    { id: 'improve', x: 330, y: 62, r: 8, type: 'req', ar: 'التحسين', en: 'Improvement', tar: 'التحسين المستمر ودورة PDCA.', ten: 'Continual improvement and the PDCA cycle.' },
    { id: 'policy', x: 96, y: 182, r: 7, type: 'ev', ar: 'سياسة الجودة', en: 'Quality policy', tar: 'وثيقة معتمدة، الإصدار 3.', ten: 'Approved document, version 3.' },
    { id: 'minutes', x: 148, y: 276, r: 8, type: 'ev', ar: 'محضر 12/05', en: 'Minutes 12/05', tar: 'قرار مجلس الكلية بشأن الشكاوى.', ten: 'Faculty council decision on complaints.' },
    { id: 'survey', x: 258, y: 330, r: 8, type: 'ev', ar: 'استبيان 2026', en: 'Survey 2026', tar: '1,240 استجابة، معدل رضا 78%.', ten: '1,240 responses, 78% satisfaction.' },
    { id: 'plan', x: 574, y: 300, r: 7, type: 'ev', ar: 'خطة تدقيق', en: 'Audit plan', tar: 'برنامج التدقيق الداخلي للفصل.', ten: 'Internal audit programme for the term.' },
    { id: 'kpi', x: 402, y: 296, r: 8, type: 'kpi', ar: 'رضا الطلبة', en: 'Student satisfaction', tar: 'مؤشر ربعي، الهدف 85%.', ten: 'Quarterly indicator, target 85%.' },
    { id: 'kpi2', x: 520, y: 118, r: 7, type: 'kpi', ar: 'نسبة الإنجاز', en: 'Completion rate', tar: 'مؤشر سنوي مرتبط بالعمليات.', ten: 'Annual indicator linked to operations.' },
    { id: 'gap', x: 502, y: 214, r: 8, type: 'gap', ar: 'CA-118', en: 'CA-118', tar: 'التحقق من الفعالية غير مسجّل.', ten: 'Effectiveness verification is missing.' },
    { id: 'gap2', x: 232, y: 58, r: 6, type: 'gap', ar: 'دليل ناقص', en: 'Missing evidence', tar: 'لا يوجد دليل سارٍ لمتطلب القيادة.', ten: 'No valid evidence for the leadership clause.' },
  ];
  const EDGES = [
    ['core', 'leader'], ['core', 'ops'], ['core', 'improve'], ['core', 'minutes'],
    ['core', 'survey'], ['core', 'kpi'], ['core', 'gap'], ['leader', 'policy'],
    ['leader', 'gap2'], ['improve', 'gap2'], ['ops', 'kpi2'], ['ops', 'plan'],
    ['kpi', 'gap'], ['survey', 'kpi'], ['minutes', 'survey'], ['plan', 'kpi2'],
    ['policy', 'core'], ['gap', 'plan'],
  ];

  const renderGraph = () => {
    if (!graph) return;
    const NS = 'http://www.w3.org/2000/svg';
    const gE = $('#gEdges', graph);
    const gN = $('#gNodes', graph);
    if (!gE || !gN) return;
    gE.textContent = '';
    gN.textContent = '';
    const byId = {};
    NODES.forEach((n) => { byId[n.id] = n; });

    EDGES.forEach(([a, b], i) => {
      const A = byId[a], B = byId[b];
      if (!A || !B) return;
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', A.x); line.setAttribute('y1', A.y);
      line.setAttribute('x2', B.x); line.setAttribute('y2', B.y);
      line.setAttribute('class', 'g-edge' + (i % 3 === 0 ? ' flow' : ''));
      gE.appendChild(line);
    });

    const colors = { req: 'var(--indigo)', ev: 'var(--teal)', kpi: 'var(--gold)', gap: 'var(--warn)' };

    NODES.forEach((n) => {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'g-node');
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      const name = lang === 'ar' ? n.ar : n.en;
      g.setAttribute('aria-label', name + ' — ' + (lang === 'ar' ? n.tar : n.ten));

      const halo = document.createElementNS(NS, 'circle');
      halo.setAttribute('cx', n.x); halo.setAttribute('cy', n.y); halo.setAttribute('r', n.r + 7);
      halo.setAttribute('fill', 'url(#nodeGlow)');
      halo.setAttribute('opacity', '0.55');

      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', n.x); c.setAttribute('cy', n.y); c.setAttribute('r', n.r);
      c.setAttribute('fill', `color-mix(in oklch, ${colors[n.type]} 26%, transparent)`);
      c.setAttribute('stroke', colors[n.type]);
      c.setAttribute('stroke-width', '1.6');

      const label = document.createElementNS(NS, 'text');
      label.setAttribute('x', n.x);
      label.setAttribute('y', n.y + n.r + 12);
      label.textContent = name;

      g.appendChild(halo); g.appendChild(c); g.appendChild(label);
      gN.appendChild(g);

      const tip = $('#graphTooltip');
      const show = () => {
        if (!tip) return;
        $('#gtType').textContent = (n.type === 'req' ? 'REQUIREMENT' : n.type === 'ev' ? 'EVIDENCE' : n.type === 'kpi' ? 'INDICATOR' : 'GAP');
        $('#gtTitle').textContent = name;
        $('#gtBody').textContent = lang === 'ar' ? n.tar : n.ten;
        tip.hidden = false;
        const rect = graph.getBoundingClientRect();
        const left = (n.x / 640) * rect.width;
        const top = (n.y / 420) * rect.height;
        tip.style.left = Math.max(8, Math.min(rect.width - 230, left + 14)) + 'px';
        tip.style.top = Math.max(8, top - 30) + 'px';
      };
      const hide = () => { if (tip) tip.hidden = true; };
      g.addEventListener('pointerenter', show);
      g.addEventListener('focus', show);
      g.addEventListener('pointerleave', hide);
      g.addEventListener('blur', hide);
    });
  };
  renderGraph();

  /* ======================================================================
     8. ROLES
     ====================================================================== */
  const ROLE_DATA = [
    {
      ar: 'مدير الجامعة', en: 'University President', eye: 'PRESIDENT',
      stats: [['مؤشرات نشطة', 'Active indicators', '86'], ['قرارات معلّقة', 'Pending decisions', '04'], ['جاهزية الاعتماد', 'Accreditation readiness', '87%']],
      tasks: [['مراجعة تقارير الجودة الشهرية', 'Review monthly quality reports'], ['اعتماد خطة التحسين السنوية', 'Approve the annual improvement plan'], ['حسم ملف CA-118', 'Resolve CA-118']],
      bars: [42, 55, 50, 68, 72, 80, 87],
    },
    {
      ar: 'مسؤول ضمان الجودة', en: 'Quality Assurance Lead', eye: 'QUALITY DIRECTOR',
      stats: [['متطلبات مغطاة', 'Requirements covered', '94'], ['أدلة مرتبطة', 'Evidence linked', '1,248'], ['تدقيقات قادمة', 'Upcoming audits', '03']],
      tasks: [['سحب أدلة جديدة من 4 كليات', 'Collect new evidence from 4 faculties'], ['تحديث مصفوفة المطابقة', 'Update the compliance matrix'], ['مراجعة تناقض محضر 12/05', 'Review the 12/05 minutes contradiction']],
      bars: [38, 44, 58, 62, 70, 84, 92],
    },
    {
      ar: 'عميد الكلية', en: 'Faculty Dean', eye: 'DEAN',
      stats: [['مؤشرات الكلية', 'Faculty indicators', '22'], ['فجوات مفتوحة', 'Open gaps', '07'], ['رضا الطلبة', 'Student satisfaction', '78%']],
      tasks: [['مراجعة نتائج استبيان الطلبة', 'Review student survey results'], ['تعيين مسؤول لكل عملية', 'Assign an owner per process'], ['متابعة خطة القسم', 'Track the department plan']],
      bars: [50, 48, 56, 60, 58, 66, 74],
    },
    {
      ar: 'رئيس القسم', en: 'Department Head', eye: 'HEAD OF DEPARTMENT',
      stats: [['مهام مفتوحة', 'Open tasks', '12'], ['أدلة مطلوبة', 'Evidence requested', '09'], ['الالتزام بالآجال', 'On-time delivery', '81%']],
      tasks: [['رفع دليل توصيف المقررات', 'Upload course specification evidence'], ['تحديث مؤشرات القسم', 'Update department indicators'], ['تنفيذ إجراء تصحيحي', 'Execute a corrective action']],
      bars: [40, 52, 49, 63, 60, 72, 81],
    },
    {
      ar: 'الأستاذ', en: 'Faculty Member', eye: 'PROFESSOR',
      stats: [['مهام مسندة', 'Assigned tasks', '05'], ['ملفات مرفوعة', 'Files uploaded', '18'], ['استبيانات مكتملة', 'Surveys done', '4/4']],
      tasks: [['رفع تقرير تقييم المقرر', 'Upload the course assessment report'], ['المشاركة في استبيان الجودة', 'Take the quality survey'], ['تحديث ملف الكفاءات', 'Update the competencies file']],
      bars: [30, 38, 44, 52, 58, 66, 70],
    },
    {
      ar: 'المدقق الداخلي', en: 'Internal Auditor', eye: 'AUDITOR',
      stats: [['بنود مفحوصة', 'Clauses reviewed', '31'], ['نتائج مسجّلة', 'Findings recorded', '11'], ['معدل الإغلاق', 'Closure rate', '64%']],
      tasks: [['تدقيق قسم العلوم', 'Audit the science department'], ['التحقق من فعالية CA-118', 'Verify effectiveness of CA-118'], ['إعداد تقرير التدقيق', 'Draft the audit report']],
      bars: [46, 50, 55, 61, 66, 70, 78],
    },
    {
      ar: 'الطالب', en: 'Student', eye: 'STUDENT',
      stats: [['استبيانات متاحة', 'Open surveys', '02'], ['ملاحظات مقدَّمة', 'Feedback submitted', '06'], ['حالة المتابعة', 'Follow-up status', 'مُعالجة']],
      tasks: [['تقييم جودة التدريس', 'Rate teaching quality'], ['الإبلاغ عن مشكلة خدمية', 'Report a service issue'], ['متابعة رد الكلية', 'Track the faculty response']],
      bars: [20, 34, 40, 48, 54, 62, 68],
    },
    {
      ar: 'مدير النظام التقني', en: 'IT Administrator', eye: 'IT ADMIN',
      stats: [['مستخدمون نشطون', 'Active users', '412'], ['سجلات اليوم', 'Logs today', '3,208'], ['وقت التشغيل', 'Uptime', '99.9%']],
      tasks: [['إدارة الحسابات والصلاحيات', 'Manage accounts and permissions'], ['مراجعة سجلات التدقيق', 'Review audit logs'], ['نسخ احتياطي مشفّر', 'Encrypted backup']],
      bars: [60, 64, 70, 74, 80, 86, 90],
    },
  ];

  let roleIndex = 1;
  const roleTabs = $('#roleTabs');

  const renderRoles = () => {
    if (!roleTabs) return;
    roleTabs.textContent = '';
    ROLE_DATA.forEach((role, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'role-tab';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(i === roleIndex));
      btn.dataset.index = String(i);
      const dot = document.createElement('span');
      dot.className = 'rt-dot';
      btn.appendChild(dot);
      btn.appendChild(document.createTextNode(lang === 'ar' ? role.ar : role.en));
      roleTabs.appendChild(btn);
    });

    const role = ROLE_DATA[roleIndex];
    $('#rdEyebrow').textContent = role.eye;
    $('#rdTitle').textContent = lang === 'ar' ? role.ar : role.en;
    $('#rdPanelTitle').textContent = lang === 'ar' ? 'مهام هذا الأسبوع' : lang === 'fr' ? 'Tâches de la semaine' : 'This week’s tasks';

    const stats = $('#rdStats');
    stats.textContent = '';
    role.stats.forEach(([arL, enL, val]) => {
      const d = document.createElement('div');
      d.className = 'rd-stat';
      const s = document.createElement('span');
      s.textContent = lang === 'ar' ? arL : enL;
      const strong = document.createElement('strong');
      strong.textContent = val;
      d.appendChild(s); d.appendChild(strong);
      stats.appendChild(d);
    });

    const list = $('#rdList');
    list.textContent = '';
    role.tasks.forEach(([arT, enT], i) => {
      const li = document.createElement('li');
      li.textContent = lang === 'ar' ? arT : enT;
      const em = document.createElement('em');
      em.textContent = ['09:00', '11:30', '14:00'][i] || '';
      li.appendChild(em);
      list.appendChild(li);
    });

    const bars = $('#rdBars');
    bars.textContent = '';
    role.bars.forEach((v, i) => {
      const b = document.createElement('i');
      b.style.setProperty('--h', v + '%');
      b.style.animationDelay = i * 40 + 'ms';
      bars.appendChild(b);
    });
  };

  if (roleTabs) {
    roleTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.role-tab');
      if (!btn) return;
      roleIndex = Number(btn.dataset.index);
      renderRoles();
      $('.role-dash').animate?.([], { duration: 1 });
    });
  }
  renderRoles();

  /* ======================================================================
     10. COMMAND PALETTE
     ====================================================================== */
  const palette = $('#palette');
  const paletteInput = $('#paletteInput');
  const paletteList = $('#paletteList');
  let paletteIndex = 0;
  let paletteItems = [];

  const ICONS = {
    section: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 6h16M4 12h16M4 18h10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    theme: '<svg viewBox="0 0 24 24" fill="none"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" stroke="currentColor" stroke-width="1.6"/></svg>',
    lang: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.6"/><path d="M4 12h16M12 4c2.5 2.4 2.5 13.2 0 16M12 4c-2.5 2.4-2.5 13.2 0 16" stroke="currentColor" stroke-width="1.4"/></svg>',
  };

  const paletteSource = () => [
    { key: 'nav.idea', target: '#idea', type: 'section', hint: '01' },
    { key: 'nav.engine', target: '#engine', type: 'section', hint: '02' },
    { key: 'nav.modules', target: '#modules', type: 'section', hint: '03' },
    { key: 'nav.standards', target: '#standards', type: 'section', hint: '04' },
    { key: 'nav.roles', target: '#roles', type: 'section', hint: '05' },
    { key: 'nav.roadmap', target: '#roadmap', type: 'section', hint: '06' },
    { key: 'footer.request', target: '#contact', type: 'section', hint: '07' },
    { key: 'footer.theme', action: 'theme', type: 'theme', hint: '⇧D' },
    { key: 'footer.lang', action: 'lang', type: 'lang', hint: '⇧L' },
  ];

  const renderPalette = () => {
    if (!paletteList) return;
    const q = normalize(paletteInput.value || '');
    const src = paletteSource().filter((item) => !q || normalize(t(item.key)).includes(q));
    paletteItems = src;
    paletteIndex = Math.min(paletteIndex, Math.max(0, src.length - 1));
    paletteList.textContent = '';

    if (!src.length) {
      const empty = document.createElement('li');
      empty.className = 'palette-empty';
      empty.textContent = lang === 'ar' ? 'لا توجد نتائج' : lang === 'fr' ? 'Aucun résultat' : 'No results';
      paletteList.appendChild(empty);
      return;
    }

    src.forEach((item, i) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'palette-item';
      btn.setAttribute('aria-selected', String(i === paletteIndex));
      btn.innerHTML = (ICONS[item.type] || ICONS.section) +
        `<span>${t(item.key)}</span><span class="pi-hint">${item.hint}</span>`;
      btn.addEventListener('click', () => runPaletteItem(item));
      li.appendChild(btn);
      paletteList.appendChild(li);
    });
  };

  const openPalette = () => {
    if (!palette) return;
    paletteInput.value = '';
    paletteIndex = 0;
    renderPalette();
    palette.showModal();
    setTimeout(() => paletteInput.focus(), 40);
  };

  const runPaletteItem = (item) => {
    palette.close();
    if (item.action === 'theme') { toggleTheme(); return; }
    if (item.action === 'lang') { toggleLang(); return; }
    const el = document.querySelector(item.target);
    if (el) el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  $('#paletteBtn').addEventListener('click', openPalette);
  if (palette) {
    palette.addEventListener('click', (e) => { if (e.target === palette) palette.close(); });
    paletteInput.addEventListener('input', () => { paletteIndex = 0; renderPalette(); });
    paletteInput.addEventListener('keydown', (e) => {
      if (!paletteItems.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); paletteIndex = (paletteIndex + 1) % paletteItems.length; renderPalette(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); paletteIndex = (paletteIndex - 1 + paletteItems.length) % paletteItems.length; renderPalette(); }
      if (e.key === 'Enter') { e.preventDefault(); runPaletteItem(paletteItems[paletteIndex]); }
    });
  }

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (palette.open) palette.close(); else openPalette();
    }
    if (e.key === 'Escape' && !drawer.hidden) setDrawer(false);
  });

  /* ======================================================================
     11. CONTACT FORM
     ====================================================================== */
  const contactForm = $('#contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const note = $('#formNote');
      note.hidden = false;
      contactForm.reset();
      setTimeout(() => { note.hidden = true; }, 6000);
    });
  }

  /* ======================================================================
     11b. LOCAL ACCOUNT  (created on auth.html, read here)
     ====================================================================== */
  const AUTH_KEYS = { session: 'uq-session' };
  const readLS = (key, fallback) => {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch (e) { return fallback; }
  };
  const removeLS = (key) => { try { localStorage.removeItem(key); } catch (e) {} };

  const userChip = $('#userChip');
  const userBtn = $('#userBtn');
  const userMenu = $('#userMenu');
  const userMenuRole = $('#userMenuRole');
  const userMenuMeta = $('#userMenuMeta');
  const toastEl = $('#toast');

  let session = readLS(AUTH_KEYS.session, null);
  let toastTimer = null;

  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3200);
  };

  const roleLabel = (key) => {
    const role = ROLE_DATA.find((r) => r.en === key);
    if (!role) return key || '';
    return lang === 'ar' ? role.ar : role.en;
  };

  const profileLine = (profile) => {
    if (!profile) return '';
    return ['university', 'faculty', 'department', 'program', 'unit', 'itUnit', 'credential', 'rank', 'studentId']
      .map((k) => profile[k])
      .filter((v) => v && String(v).trim())
      .slice(0, 2)
      .join(' · ');
  };

  const renderAuth = () => {
    const loggedIn = !!session;
    $$('[data-auth-open]').forEach((b) => { b.hidden = loggedIn; });
    if (userChip) userChip.hidden = !loggedIn;
    if (!loggedIn) {
      if (userMenu) userMenu.hidden = true;
      return;
    }
    const name = session.name || session.email || '';
    const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase() || 'U';
    const elInitials = $('#userInitials');
    const elName = $('#userName');
    if (elInitials) elInitials.textContent = initials.slice(0, 2);
    if (elName) elName.textContent = name.split(/\s+/)[0];
    const mName = $('#userMenuName');
    const mMail = $('#userMenuMail');
    if (mName) mName.textContent = name;
    if (mMail) mMail.textContent = session.email || '';
    if (userMenuRole) userMenuRole.textContent = roleLabel(session.role);

    const meta = profileLine(session.profile);
    if (userMenuMeta) {
      userMenuMeta.textContent = meta;
      userMenuMeta.hidden = !meta;
    }
    if (userBtn) userBtn.title = [roleLabel(session.role), meta].filter(Boolean).join(' · ') || name;
  };

  if (userBtn) {
    const closeMenu = () => {
      if (!userMenu) return;
      userMenu.hidden = true;
      userBtn.setAttribute('aria-expanded', 'false');
    };
    userBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = userMenu.hidden;
      userMenu.hidden = !open;
      userBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', (e) => {
      if (!userMenu.hidden && !e.target.closest('#userChip')) closeMenu();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

    const logoutBtn = $('#logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', () => {
      session = null;
      removeLS(AUTH_KEYS.session);
      closeMenu();
      renderAuth();
      showToast(lang === 'ar' ? 'تم تسجيل الخروج' : lang === 'fr' ? 'Déconnecté' : 'Signed out');
    });
  }

  // A login performed in another tab keeps the header in sync.
  window.addEventListener('storage', (e) => {
    if (e.key === AUTH_KEYS.session) {
      session = readLS(AUTH_KEYS.session, null);
      renderAuth();
    }
  });

  renderAuth();

  /* ======================================================================
     12. INIT LANGUAGE
     ====================================================================== */
  applyLang(lang, false);
})();
