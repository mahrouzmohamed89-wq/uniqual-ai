/* ==========================================================================
   UniQual AI — Senior management console
   Server-verified login (username + password) + local management of the
   accounts, usage, quality records and audit trail kept in this browser.
   ========================================================================== */
(function () {
  'use strict';

  const UQ = window.UQAuth;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  const USERS_KEY = 'uq-users';
  const USAGE_KEY = 'uq-usage';
  const QUALITY_KEY = 'uq-quality';
  const ADMIN_LOG_KEY = 'uq-admin-log';
  const SESSION_KEY = 'uq-session';
  const LANG_KEY = 'uq-lang';
  const THEME_KEY = 'uq-theme';

  const T = {
    ar: {
      title: 'الإدارة العليا — UniQual AI',
      gateKicker: 'SENIOR MANAGEMENT · SECURE ACCESS',
      gateTitle: 'دخول الإدارة العليا',
      gateSub: 'مساحة محمية لإدارة الموقع والحسابات وسجلات الجودة. الدخول بيوزر وباسورد يتحقق منه الخادم.',
      username: 'اسم المستخدم', usernamePh: 'admin',
      password: 'كلمة المرور', passwordPh: '••••••••',
      showPass: 'إظهار كلمة المرور', hidePass: 'إخفاء كلمة المرور',
      gateSubmit: 'دخول آمن', gateNote: 'HTTP-ONLY SESSION · RATE LIMITED', backSite: 'رجوع للموقع',
      gateLegal: 'هذه اللوحة للإدارة العليا فقط. كل عملية تُسجَّل في سجل التدقيق.',
      roleLabel: 'SENIOR MANAGEMENT', roleName: 'الإدارة العليا',
      navOverview: 'نظرة عامة', navAccounts: 'الحسابات', navQuality: 'الجودة', navLogs: 'سجل النشاط', navBackup: 'النسخ والأمان',
      logout: 'تسجيل الخروج', serverChecking: 'جارٍ فحص الخادم…', crumb: 'UNIQUAL · CONTROL CENTER', envLabel: 'ENV', site: 'الموقع',
      heroKicker: 'CONTROL CENTER', heroTitle: 'إدارة شاملة للمنصة',
      heroSub: 'الحسابات، الاستخدام، الجودة، وسجل كل عملية — في مكان واحد. البيانات المعروضة محفوظة في هذا المتصفح، وحالة الخادم من الخادم مباشرة.',
      refresh: 'تحديث',
      serverKicker: 'SERVER', serverTitle: 'حالة الخادم', rolesKicker: 'DISTRIBUTION', rolesTitle: 'الحسابات حسب النوع',
      recentKicker: 'TIMELINE', recentTitle: 'أحدث النشاط على المنصة', viewAll: 'عرض الكل',
      accountsKicker: 'ACCOUNTS', accountsTitle: 'إدارة الحسابات',
      accountsSub: 'بحث، حجب، حذف، تعيين خطة، وتصفير بيانات حساب — كل إجراء يُسجَّل.',
      searchPh: 'ابحث بالاسم أو البريد…', allRoles: 'كل الأنواع', allStatus: 'كل الحالات',
      stActive: 'نشط', stBlocked: 'محجوب', stPending: 'بانتظار الموافقة', stRejected: 'مرفوض',
      approve: 'موافقة', reject: 'رفض', kPending: 'بانتظار الموافقة',
      cfmApproveT: 'الموافقة على الحساب؟', cfmApproveB: 'سيستطيع {name} تسجيل الدخول بعد الموافقة.',
      cfmRejectT: 'رفض الحساب؟', cfmRejectB: 'لن يستطيع {name} تسجيل الدخول. يمكنك الموافقة عليه لاحقًا.',
      thAccount: 'الحساب', thRole: 'النوع', thJoined: 'الانضمام', thActivity: 'آخر نشاط', thUsage: 'الرسائل / الملفات',
      thPlan: 'الخطة', thStatus: 'الحالة', thActions: 'إجراءات', noAccounts: 'لا حسابات مطابقة.',
      qualityKicker: 'ISO 21001 · QUALITY', qualityTitle: 'الجودة عبر الحسابات',
      qualitySub: 'ملخص رضا المستفيدين، تغطية الأدلة، الإجراءات المفتوحة والمخاطر لكل حساب.',
      thSat: 'الرضا', thCoverage: 'تغطية الأدلة', thOpenActions: 'إجراءات مفتوحة', thRisks: 'المخاطر', thLastNote: 'آخر ملاحظة',
      noQuality: 'لا سجلات جودة بعد.',
      logsKicker: 'AUDIT TRAIL', logsTitle: 'سجل النشاط والتدقيق',
      logsSub: 'كل حدث في المنصة وكل إجراء إداري، مرتبًا زمنيًا وقابلًا للتصدير.',
      exportLogs: 'تصدير السجل', clearAdminLog: 'مسح سجل الإدارة',
      logSearchPh: 'ابحث في السجل…', allAccounts: 'كل الحسابات', allTypes: 'كل الأنواع',
      typeAdmin: 'إجراء إداري', typeMessage: 'رسالة شات', typeReply: 'رد المساعد', typeFile: 'ملف', typeQuality: 'سجل جودة', typeLogin: 'دخول',
      noLogs: 'لا أحداث مطابقة.',
      backupKicker: 'DATA & SECURITY', backupTitle: 'النسخ الاحتياطي والأمان',
      backupSub: 'صدّر نسخة كاملة، استعدها، أو نظّف البيانات — مع سجل لكل عملية.',
      exportTitle: 'تصدير نسخة كاملة', exportSub: 'الحسابات، الاستخدام، سجلات الجودة وسجل الإدارة في ملف JSON واحد.', downloadBackup: 'تنزيل النسخة',
      importTitle: 'استعادة نسخة', importSub: 'اختر ملف نسخة احتياطية. الاستعادة تستبدل البيانات الحالية بعد تأكيد.', chooseFile: 'اختيار ملف…',
      dangerKicker: 'DANGER ZONE', dangerTitle: 'عمليات حساسة',
      wipeUsageLabel: 'تصفير إحصاءات الاستخدام', wipeQualityLabel: 'حذف كل سجلات الجودة', wipeAllLabel: 'حذف كل الحسابات والبيانات نهائيًا', wipe: 'تصفير',
      sessionTitle: 'الجلسة والأمان', factUser: 'مستخدم الإدارة', factSource: 'التحقق', factSourceVal: 'من الخادم (ADMIN_USER / ADMIN_PASS)',
      factCookie: 'الجلسة', factCookieVal: 'كوكي HttpOnly · 8 ساعات · SameSite=Strict', factLimit: 'الحماية', factLimitVal: '5 محاولات دخول / 15 دقيقة لكل عنوان',
      factChange: 'تغيير كلمة المرور', factChangeVal: 'عدّل ADMIN_PASS في ملف .env وأعد تشغيل الخادم',
      footNote: 'كل الإجراءات تُسجَّل محليًا في سجل التدقيق.',
      confirmKicker: 'CONFIRM ACTION', cancel: 'إلغاء', confirm: 'تأكيد',
      loginBad: 'اسم المستخدم أو كلمة المرور غير صحيحة.', loginLocked: 'محاولات كثيرة. أعد المحاولة بعد {m} دقيقة.',
      loginNoCfg: 'لم يُضبط ADMIN_PASS على الخادم.', loginNet: 'تعذّر الوصول إلى الخادم.', loginOk: 'مرحبًا، تم فتح جلسة الإدارة.',
      errUser: 'أدخل اسم المستخدم.', errPass: 'أدخل كلمة المرور.',
      kAccounts: 'الحسابات', kToday: 'نشط اليوم', kMessages: 'الرسائل', kFiles: 'الملفات المقروءة',
      kSat: 'متوسط الرضا', kCoverage: 'تغطية الأدلة', kOpen: 'إجراءات مفتوحة', kRisks: 'المخاطر',
      online: 'متصل', offline: 'غير متصل', uptime: 'مدة التشغيل', aiState: 'المساعد الذكي',
      provider: 'المزود', model: 'الموديل', chatReq: 'طلبات الشات', chatOk: 'نجحت', chatErr: 'فشلت', rateLimit: 'محدودة',
      logins: 'دخول الإدارة', loginFails: 'محاولات فاشلة', node: 'Node', memory: 'الذاكرة', sessions: 'جلسات إدارة نشطة',
      on: 'مفعّل', off: 'معطّل', noData: '—', never: 'لا نشاط',
      planFree: 'مجاني', planPro: 'احترافي', planEnterprise: 'مؤسسي',
      trialLeft: 'التجربة: {n}/3 أيام', trialEnded: 'انتهت التجربة', trialActivate: 'تفعيل بعد الدفع', trialPaidShort: 'مدفوع',
      block: 'حجب', unblock: 'رفع الحجب', reset: 'تصفير', del: 'حذف',
      cfmBlockT: 'حجب الحساب؟', cfmBlockB: 'لن يستطيع {name} تسجيل الدخول حتى ترفع الحجب.',
      cfmUnblockT: 'رفع الحجب؟', cfmUnblockB: 'سيستطيع {name} تسجيل الدخول مجددًا.',
      cfmDelT: 'حذف الحساب نهائيًا؟', cfmDelB: 'سيُحذف حساب {name} وكل إحصاءات استخدامه وسجلات جودته. لا يمكن التراجع.',
      cfmResetT: 'تصفير بيانات الحساب؟', cfmResetB: 'ستُحذف إحصاءات الاستخدام وسجلات الجودة الخاصة بـ {name} فقط.',
      cfmExportT: 'مسح سجل الإدارة؟', cfmExportB: 'سيُحذف سجل إجراءات الإدارة فقط، وتبقى أحداث المستخدمين.',
      cfmUsageT: 'تصفير كل الاستخدام؟', cfmUsageB: 'ستُحذف إحصاءات الاستخدام لكل الحسابات نهائيًا.',
      cfmQualityT: 'حذف كل سجلات الجودة؟', cfmQualityB: 'ستُحذف المؤشرات والرضا والمخاطر والإجراءات لكل الحسابات نهائيًا.',
      cfmAllT: 'حذف كل الحسابات والبيانات؟', cfmAllB: 'ستُحذف كل الحسابات والجلسة والاستخدام والجودة وسجل الإدارة من هذا المتصفح. لا يمكن التراجع.',
      done: 'تم تنفيذ الإجراء.', saved: 'تم الحفظ.', savedLocal: 'تم الحفظ في هذا المتصفح. الخادم لم يقبل التغيير.', exported: 'تم تصدير الملف.', saveError: 'تعذّر الحفظ في المتصفح.',
      badBackup: 'ملف النسخة غير صالح.', importOk: 'تمت استعادة النسخة.', noBackupData: 'لا توجد بيانات للتصدير.',
      eventAccount: 'الحساب', adminAction: 'إجراء إداري',
      actBlock: 'حجب حساب', actUnblock: 'رفع حجب', actPlan: 'تغيير خطة', actDelete: 'حذف حساب', actReset: 'تصفير بيانات حساب',
      actApprove: 'الموافقة على حساب', actReject: 'رفض حساب',
      actImport: 'استعادة نسخة', actWipeUsage: 'تصفير الاستخدام', actWipeQuality: 'حذف سجلات الجودة', actWipeAll: 'حذف كل البيانات',
      actClear: 'مسح سجل الإدارة', actLogin: 'دخول الإدارة', actLogout: 'خروج الإدارة',
      selected: 'المحدد', backupName: 'uniqual-admin-backup', logsName: 'uniqual-audit-log',
      noteNone: 'لا ملاحظات', ratings: 'تقييم', acks: 'سجل',
    },
    en: {
      title: 'Admin console — UniQual AI',
      gateKicker: 'SENIOR MANAGEMENT · SECURE ACCESS',
      gateTitle: 'Senior management sign-in',
      gateSub: 'A protected space to manage the site, accounts and quality records. Credentials are verified by the server.',
      username: 'Username', usernamePh: 'admin',
      password: 'Password', passwordPh: '••••••••',
      showPass: 'Show password', hidePass: 'Hide password',
      gateSubmit: 'Secure sign-in', gateNote: 'HTTP-ONLY SESSION · RATE LIMITED', backSite: 'Back to site',
      gateLegal: 'This console is for senior management only. Every action is written to the audit trail.',
      roleLabel: 'SENIOR MANAGEMENT', roleName: 'Senior management',
      navOverview: 'Overview', navAccounts: 'Accounts', navQuality: 'Quality', navLogs: 'Activity log', navBackup: 'Backup & security',
      logout: 'Sign out', serverChecking: 'Checking server…', crumb: 'UNIQUAL · CONTROL CENTER', envLabel: 'ENV', site: 'Site',
      heroKicker: 'CONTROL CENTER', heroTitle: 'Full platform management',
      heroSub: 'Accounts, usage, quality and an audit trail of every action — in one place. Local data lives in this browser; server status comes live from the server.',
      refresh: 'Refresh',
      serverKicker: 'SERVER', serverTitle: 'Server status', rolesKicker: 'DISTRIBUTION', rolesTitle: 'Accounts by type',
      recentKicker: 'TIMELINE', recentTitle: 'Latest platform activity', viewAll: 'View all',
      accountsKicker: 'ACCOUNTS', accountsTitle: 'Account management',
      accountsSub: 'Search, block, delete, assign a plan and reset an account — every action is logged.',
      searchPh: 'Search by name or email…', allRoles: 'All types', allStatus: 'All statuses',
      stActive: 'Active', stBlocked: 'Blocked', stPending: 'Awaiting approval', stRejected: 'Rejected',
      approve: 'Approve', reject: 'Reject', kPending: 'Awaiting approval',
      cfmApproveT: 'Approve this account?', cfmApproveB: '{name} will be able to sign in after approval.',
      cfmRejectT: 'Reject this account?', cfmRejectB: '{name} will not be able to sign in. You can approve later.',
      thAccount: 'Account', thRole: 'Type', thJoined: 'Joined', thActivity: 'Last activity', thUsage: 'Messages / files',
      thPlan: 'Plan', thStatus: 'Status', thActions: 'Actions', noAccounts: 'No matching accounts.',
      qualityKicker: 'ISO 21001 · QUALITY', qualityTitle: 'Quality across accounts',
      qualitySub: 'Satisfaction, evidence coverage, open actions and risks per account.',
      thSat: 'Satisfaction', thCoverage: 'Evidence coverage', thOpenActions: 'Open actions', thRisks: 'Risks', thLastNote: 'Latest note',
      noQuality: 'No quality records yet.',
      logsKicker: 'AUDIT TRAIL', logsTitle: 'Activity & audit log',
      logsSub: 'Every platform event and admin action, in time order and ready to export.',
      exportLogs: 'Export log', clearAdminLog: 'Clear admin log',
      logSearchPh: 'Search the log…', allAccounts: 'All accounts', allTypes: 'All types',
      typeAdmin: 'Admin action', typeMessage: 'Chat message', typeReply: 'Assistant reply', typeFile: 'File', typeQuality: 'Quality record', typeLogin: 'Sign-in',
      noLogs: 'No matching events.',
      backupKicker: 'DATA & SECURITY', backupTitle: 'Backup & security',
      backupSub: 'Export a full copy, restore it, or clean data — every operation is logged.',
      exportTitle: 'Export a full backup', exportSub: 'Accounts, usage, quality records and admin log in one JSON file.', downloadBackup: 'Download backup',
      importTitle: 'Restore a backup', importSub: 'Choose a backup file. Restoring replaces current data after confirmation.', chooseFile: 'Choose file…',
      dangerKicker: 'DANGER ZONE', dangerTitle: 'Sensitive operations',
      wipeUsageLabel: 'Reset usage statistics', wipeQualityLabel: 'Delete all quality records', wipeAllLabel: 'Delete all accounts and data permanently', wipe: 'Reset',
      sessionTitle: 'Session & security', factUser: 'Admin user', factSource: 'Verification', factSourceVal: 'Server-side (ADMIN_USER / ADMIN_PASS)',
      factCookie: 'Session', factCookieVal: 'HttpOnly cookie · 8 hours · SameSite=Strict', factLimit: 'Throttle', factLimitVal: '5 sign-in attempts / 15 min per address',
      factChange: 'Change password', factChangeVal: 'Edit ADMIN_PASS in .env and restart the server',
      footNote: 'Every action is recorded locally in the audit trail.',
      confirmKicker: 'CONFIRM ACTION', cancel: 'Cancel', confirm: 'Confirm',
      loginBad: 'Username or password is incorrect.', loginLocked: 'Too many attempts. Try again in {m} min.',
      loginNoCfg: 'ADMIN_PASS is not configured on the server.', loginNet: 'Could not reach the server.', loginOk: 'Welcome — admin session opened.',
      errUser: 'Enter the username.', errPass: 'Enter the password.',
      kAccounts: 'Accounts', kToday: 'Active today', kMessages: 'Messages', kFiles: 'Files read',
      kSat: 'Average satisfaction', kCoverage: 'Evidence coverage', kOpen: 'Open actions', kRisks: 'Risks',
      online: 'Online', offline: 'Offline', uptime: 'Uptime', aiState: 'AI assistant',
      provider: 'Provider', model: 'Model', chatReq: 'Chat requests', chatOk: 'Succeeded', chatErr: 'Failed', rateLimit: 'Throttled',
      logins: 'Admin sign-ins', loginFails: 'Failed attempts', node: 'Node', memory: 'Memory', sessions: 'Active admin sessions',
      on: 'Enabled', off: 'Disabled', noData: '—', never: 'No activity',
      planFree: 'Free', planPro: 'Professional', planEnterprise: 'Enterprise',
      trialLeft: 'Trial: {n}/3 days', trialEnded: 'Trial ended', trialActivate: 'Activate after payment', trialPaidShort: 'Paid',
      block: 'Block', unblock: 'Unblock', reset: 'Reset', del: 'Delete',
      cfmBlockT: 'Block this account?', cfmBlockB: '{name} will not be able to sign in until you unblock it.',
      cfmUnblockT: 'Unblock this account?', cfmUnblockB: '{name} will be able to sign in again.',
      cfmDelT: 'Delete the account permanently?', cfmDelB: '{name}, their usage statistics and quality records will be deleted. This cannot be undone.',
      cfmResetT: 'Reset this account data?', cfmResetB: 'Only usage statistics and quality records of {name} will be deleted.',
      cfmExportT: 'Clear the admin log?', cfmExportB: 'Only admin actions are removed; user events stay.',
      cfmUsageT: 'Reset all usage?', cfmUsageB: 'Usage statistics for every account will be permanently deleted.',
      cfmQualityT: 'Delete all quality records?', cfmQualityB: 'Indicators, satisfaction, risks and actions for every account will be permanently deleted.',
      cfmAllT: 'Delete all accounts and data?', cfmAllB: 'All accounts, session, usage, quality and the admin log will be deleted from this browser. This cannot be undone.',
      done: 'Action completed.', saved: 'Saved.', savedLocal: 'Saved in this browser. The server did not accept the change.', exported: 'File exported.', saveError: 'Could not save in this browser.',
      badBackup: 'Invalid backup file.', importOk: 'Backup restored.', noBackupData: 'Nothing to export.',
      eventAccount: 'Account', adminAction: 'Admin action',
      actBlock: 'Account blocked', actUnblock: 'Account unblocked', actPlan: 'Plan changed', actDelete: 'Account deleted', actReset: 'Account data reset',
      actApprove: 'Account approved', actReject: 'Account rejected',
      actImport: 'Backup restored', actWipeUsage: 'Usage reset', actWipeQuality: 'Quality wiped', actWipeAll: 'All data deleted',
      actClear: 'Admin log cleared', actLogin: 'Admin sign-in', actLogout: 'Admin sign-out',
      selected: 'Selected', backupName: 'uniqual-admin-backup', logsName: 'uniqual-audit-log',
      noteNone: 'No notes', ratings: 'rating', acks: 'records',
    },
    fr: {
      title: 'Console d’administration — UniQual AI',
      gateKicker: 'DIRECTION · ACCÈS SÉCURISÉ',
      gateTitle: 'Connexion direction',
      gateSub: 'Espace protégé pour gérer le site, les comptes et les dossiers qualité. Le serveur vérifie les identifiants.',
      username: 'Identifiant', usernamePh: 'admin',
      password: 'Mot de passe', passwordPh: '••••••••',
      showPass: 'Afficher le mot de passe', hidePass: 'Masquer le mot de passe',
      gateSubmit: 'Connexion sécurisée', gateNote: 'SESSION HTTP-ONLY · LIMITÉE', backSite: 'Retour au site',
      gateLegal: 'Console réservée à la direction. Chaque action est enregistrée.',
      roleLabel: 'DIRECTION', roleName: 'Direction',
      navOverview: 'Vue d’ensemble', navAccounts: 'Comptes', navQuality: 'Qualité', navLogs: 'Journal', navBackup: 'Sauvegarde',
      logout: 'Déconnexion', serverChecking: 'Vérification du serveur…', crumb: 'UNIQUAL · CONTRÔLE', envLabel: 'ENV', site: 'Site',
      heroKicker: 'CENTRE DE CONTRÔLE', heroTitle: 'Gestion complète de la plateforme',
      heroSub: 'Comptes, usage, qualité et journal de chaque action — au même endroit. Les comptes et les dossiers qualité viennent de la base de données.',
      refresh: 'Actualiser',
      serverKicker: 'SERVEUR', serverTitle: 'État du serveur', rolesKicker: 'RÉPARTITION', rolesTitle: 'Comptes par type',
      recentKicker: 'HISTORIQUE', recentTitle: 'Activité récente', viewAll: 'Tout voir',
      accountsKicker: 'COMPTES', accountsTitle: 'Gestion des comptes',
      accountsSub: 'Rechercher, bloquer, supprimer, changer de formule — chaque action est enregistrée.',
      searchPh: 'Rechercher par nom ou e-mail…', allRoles: 'Tous les types', allStatus: 'Tous les états',
      stActive: 'Actif', stBlocked: 'Bloqué', stPending: 'En attente d’approbation', stRejected: 'Refusé',
      approve: 'Approuver', reject: 'Refuser', kPending: 'En attente d’approbation',
      cfmApproveT: 'Approuver ce compte ?', cfmApproveB: '{name} pourra se connecter après approbation.',
      cfmRejectT: 'Refuser ce compte ?', cfmRejectB: '{name} ne pourra pas se connecter. Vous pouvez approuver plus tard.',
      thAccount: 'Compte', thRole: 'Type', thJoined: 'Inscription', thActivity: 'Dernière activité', thUsage: 'Messages / fichiers',
      thPlan: 'Formule', thStatus: 'État', thActions: 'Actions', noAccounts: 'Aucun compte.',
      qualityKicker: 'ISO 21001 · QUALITÉ', qualityTitle: 'Qualité par compte',
      qualitySub: 'Satisfaction, couverture des preuves, actions ouvertes et risques, lus dans la base de données.',
      thSat: 'Satisfaction', thCoverage: 'Preuves', thOpenActions: 'Actions ouvertes', thRisks: 'Risques', thLastNote: 'Dernière note',
      noQuality: 'Aucun dossier qualité.',
      logsKicker: 'PISTE D’AUDIT', logsTitle: 'Journal d’activité',
      logsSub: 'Chaque événement et chaque action administrative, dans l’ordre du temps.',
      exportLogs: 'Exporter le journal', clearAdminLog: 'Effacer le journal admin',
      logSearchPh: 'Rechercher dans le journal…', allAccounts: 'Tous les comptes', allTypes: 'Tous les types',
      typeAdmin: 'Action admin', typeMessage: 'Message', typeReply: 'Réponse', typeFile: 'Fichier', typeQuality: 'Dossier qualité', typeLogin: 'Connexion',
      noLogs: 'Aucun événement.',
      backupKicker: 'DONNÉES & SÉCURITÉ', backupTitle: 'Sauvegarde et sécurité',
      backupSub: 'Exportez une copie, restaurez-la ou nettoyez les données.',
      exportTitle: 'Exporter une copie', exportSub: 'Comptes, usage, dossiers qualité et journal dans un seul fichier JSON.', downloadBackup: 'Télécharger',
      importTitle: 'Restaurer', importSub: 'Choisissez un fichier de sauvegarde. La restauration remplace les données après confirmation.', chooseFile: 'Choisir un fichier…',
      dangerKicker: 'ZONE SENSIBLE', dangerTitle: 'Opérations sensibles',
      wipeUsageLabel: 'Remettre à zéro l’usage', wipeQualityLabel: 'Supprimer tous les dossiers qualité', wipeAllLabel: 'Supprimer tous les comptes et données', wipe: 'Zéro',
      sessionTitle: 'Session et sécurité', factUser: 'Compte admin', factSource: 'Vérification', factSourceVal: 'Côté serveur (ADMIN_USER / ADMIN_PASS)',
      factCookie: 'Session', factCookieVal: 'Cookie HttpOnly · 8 heures · SameSite=Strict', factLimit: 'Protection', factLimitVal: '5 essais / 15 min par adresse',
      factChange: 'Changer le mot de passe', factChangeVal: 'Modifiez ADMIN_PASS dans .env puis redémarrez',
      footNote: 'Chaque action est enregistrée dans la piste d’audit.',
      confirmKicker: 'CONFIRMER', cancel: 'Annuler', confirm: 'Confirmer',
      loginBad: 'Identifiant ou mot de passe incorrect.', loginLocked: 'Trop d’essais. Réessayez dans {m} min.',
      loginNoCfg: 'ADMIN_PASS n’est pas configuré.', loginNet: 'Serveur injoignable.', loginOk: 'Bienvenue, session admin ouverte.',
      errUser: 'Entrez l’identifiant.', errPass: 'Entrez le mot de passe.',
      kAccounts: 'Comptes', kToday: 'Actifs aujourd’hui', kMessages: 'Messages', kFiles: 'Fichiers lus',
      kSat: 'Satisfaction moyenne', kCoverage: 'Couverture des preuves', kOpen: 'Actions ouvertes', kRisks: 'Risques',
      online: 'En ligne', offline: 'Hors ligne', uptime: 'Durée de service', aiState: 'Assistant IA',
      provider: 'Fournisseur', model: 'Modèle', chatReq: 'Requêtes', chatOk: 'Réussies', chatErr: 'Échouées', rateLimit: 'Limitées',
      logins: 'Connexions admin', loginFails: 'Échecs', node: 'Node', memory: 'Mémoire', sessions: 'Sessions admin actives',
      on: 'Actif', off: 'Inactif', noData: '—', never: 'Aucune activité',
      planFree: 'Gratuit', planPro: 'Pro', planEnterprise: 'Institution',
      trialLeft: 'Essai : {n}/3 jours', trialEnded: 'Essai terminé', trialActivate: 'Activer après paiement', trialPaidShort: 'Payant',
      block: 'Bloquer', unblock: 'Débloquer', reset: 'Zéro', del: 'Supprimer',
      cfmBlockT: 'Bloquer ce compte ?', cfmBlockB: '{name} ne pourra plus se connecter.',
      cfmUnblockT: 'Débloquer ?', cfmUnblockB: '{name} pourra se connecter de nouveau.',
      cfmDelT: 'Supprimer ce compte ?', cfmDelB: 'Le compte de {name}, son usage et ses dossiers qualité seront supprimés.',
      cfmResetT: 'Remettre à zéro ce compte ?', cfmResetB: 'Seules les données de {name} seront supprimées.',
      cfmExportT: 'Effacer le journal admin ?', cfmExportB: 'Seules les actions admin sont supprimées.',
      cfmUsageT: 'Remettre à zéro l’usage ?', cfmUsageB: 'L’usage de tous les comptes sera supprimé de la base.',
      cfmQualityT: 'Supprimer tous les dossiers qualité ?', cfmQualityB: 'Indicateurs, satisfaction, risques et actions seront supprimés de la base.',
      cfmAllT: 'Supprimer tous les comptes ?', cfmAllB: 'Tous les comptes et toutes les données seront supprimés de la base. Action irréversible.',
      done: 'Action terminée.', saved: 'Enregistré.', savedLocal: 'Enregistré dans ce navigateur. Le serveur a refusé le changement.', exported: 'Fichier exporté.', saveError: 'Impossible d’enregistrer dans ce navigateur.',
      badBackup: 'Fichier de sauvegarde invalide.', importOk: 'Sauvegarde restaurée.', noBackupData: 'Rien à exporter.',
      eventAccount: 'Compte', adminAction: 'Action admin',
      actBlock: 'Compte bloqué', actUnblock: 'Compte débloqué', actPlan: 'Formule changée', actDelete: 'Compte supprimé',       actApprove: 'Compte approuvé', actReject: 'Compte refusé',
      actReset: 'Données remises à zéro',
      actImport: 'Sauvegarde restaurée', actWipeUsage: 'Usage remis à zéro', actWipeQuality: 'Dossiers qualité supprimés', actWipeAll: 'Toutes les données supprimées',
      actClear: 'Journal admin effacé', actLogin: 'Connexion admin', actLogout: 'Déconnexion admin',
      selected: 'Sélection', backupName: 'sauvegarde-uniqual', logsName: 'journal-uniqual',
      noteNone: 'Aucune note', ratings: 'notes', acks: 'dossiers',
    },
  };

  let lang = (() => {
    try {
      const v = localStorage.getItem(LANG_KEY);
      return ['ar', 'en', 'fr'].includes(v) ? v : 'ar';
    } catch (e) { return 'ar'; }
  })();
  let theme = (() => { try { return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'; } catch (e) { return 'dark'; } })();
  const t = (k) => (T[lang] && T[lang][k]) || T.ar[k] || k;

  const readJSON = (key, fallback) => {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch (e) { return fallback; }
  };
  const writeJSON = (key, value) => {
    if (UQ && UQ.isDbOnly && UQ.isDbOnly()) return true;
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  };

  let users = [];
  if (!Array.isArray(users)) users = [];
  let usage = {};
  if (!usage || typeof usage !== 'object') usage = {};
  let quality = {};
  if (!quality || typeof quality !== 'object') quality = {};
  let adminLog = [];
  if (!Array.isArray(adminLog)) adminLog = [];

  const adminName = { value: 'admin' };
  let serverInfo = null;
  let serverOnline = false;
  let dbStats = null;
  let dbUsage = {};

  /* every admin change goes to MongoDB, the local copy is only a cache.
     adminApi returns data on success, null on any server refusal: the caller
     must apply the local change only when this resolves, never before. */
  const adminApi = async (path, opts) => {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const res = await fetch(path, Object.assign({
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        }, opts || {}));
        if (res.status === 401) { showGate(); return null; }
        const data = await res.json().catch(() => null);
        if (res.ok && data) return data;
        /* A server refusal (400/404/500) will come back the same on retry. */
        return null;
      } catch (e) {
        if (attempt) return null;
        await new Promise((r) => setTimeout(r, 600));
      }
    }
    return null;
  };

  /* ---------------- utilities ---------------- */
  const fmtDate = (iso) => {
    if (!iso) return t('noData');
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return t('noData');
    return d.toLocaleDateString(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric' });
  };
  const fmtDateTime = (ts) => {
    if (!ts) return '—';
    return new Date(ts).toLocaleString(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-GB', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };
  const ago = (ts) => {
    if (!ts) return t('never');
    const s = Math.round((Date.now() - ts) / 1000);
    if (s < 60) return lang === 'ar' ? 'الآن' : lang === 'fr' ? 'à l’instant' : 'now';
    const m = Math.round(s / 60);
    if (m < 60) return lang === 'ar' ? `قبل ${m} د` : lang === 'fr' ? `il y a ${m} min` : `${m}m ago`;
    const h = Math.round(m / 60);
    if (h < 24) return lang === 'ar' ? `قبل ${h} س` : lang === 'fr' ? `il y a ${h} h` : `${h}h ago`;
    const d = Math.round(h / 24);
    return lang === 'ar' ? `قبل ${d} يوم` : lang === 'fr' ? `il y a ${d} j` : `${d}d ago`;
  };
  const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const roleName = (key) => {
    const role = UQ && UQ.roleByKey(key);
    return role ? (lang === 'ar' ? role.ar : role.en) : (key || t('noData'));
  };
  const planName = (id) => t(id === 'pro' ? 'planPro' : id === 'enterprise' ? 'planEnterprise' : 'planFree');
  const userUsage = (email) => {
    const u = usage[email];
    const remote = dbUsage[email] || {};
    const base = (u && typeof u === 'object') ? u : {};
    return {
      messages: Math.max(Number(base.messages) || 0, Number(remote.messages) || 0),
      files: Math.max(Number(base.files) || 0, Number(remote.files) || 0),
      events: Array.isArray(base.events) ? base.events : [],
      days: base.days && typeof base.days === 'object' ? base.days : {},
    };
  };
  const userQuality = (email) => {
    const q = quality[email];
    if (!q || typeof q !== 'object') return { sat: [], kpis: [], actions: [], risks: [], reqs: [] };
    return {
      sat: Array.isArray(q.sat) ? q.sat : [],
      kpis: Array.isArray(q.kpis) ? q.kpis : [],
      actions: Array.isArray(q.actions) ? q.actions : [],
      risks: Array.isArray(q.risks) ? q.risks : [],
      reqs: Array.isArray(q.reqs) ? q.reqs : [],
    };
  };
  const lastTs = (email) => {
    const u = userUsage(email);
    const fromEvents = u.events.reduce((m, e) => Math.max(m, Number(e.t) || 0), 0);
    const days = Object.keys(u.days).sort().pop();
    const fromDays = days ? new Date(days + 'T12:00:00').getTime() : 0;
    return Math.max(fromEvents, fromDays);
  };
  const saveUsers = () => { if (!UQ.saveUsers(users)) toast(t('saveError')); };
  const toastEl = $('#admToast');
  let toastTimer = null;
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2800);
  };
  const logAdmin = (action, target, detail) => {
    adminLog.unshift({ t: Date.now(), actor: adminName.value, action, target: target || '', detail: detail || '' });
    adminLog = adminLog.slice(0, 500);
    writeJSON(ADMIN_LOG_KEY, adminLog);
  };
  const ask = (title, body, danger) => new Promise((resolve) => {
    const modal = $('#confirmDialog');
    if (!modal.hidden) return resolve(false);
    const ok = $('#cfmOk');
    const cancel = $('#cfmCancel');
    $('#cfmTitle').textContent = title;
    $('#cfmBody').textContent = body;
    ok.className = 'btn btn-sm ' + (danger === false ? 'btn-primary' : 'btn-danger');
    modal.hidden = false;
    const finish = (value) => {
      modal.hidden = true;
      ok.onclick = null;
      cancel.onclick = null;
      document.removeEventListener('keydown', onKey);
      resolve(value);
    };
    const onKey = (e) => { if (e.key === 'Escape') finish(false); };
    ok.onclick = () => finish(true);
    cancel.onclick = () => finish(false);
    $('#cfmBackdrop').onclick = () => finish(false);
    document.addEventListener('keydown', onKey);
    setTimeout(() => ok.focus(), 20);
  });

  /* ---------------- i18n / theme ---------------- */
  const applyI18n = () => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('title');
    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $$('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    const gateEye = $('#gateEye');
    if (gateEye) {
      const revealed = $('#adminPass').type === 'text';
      gateEye.textContent = revealed ? t('hidePass') : t('showPass');
      gateEye.setAttribute('aria-label', t(revealed ? 'hidePass' : 'showPass'));
    }
    $('#langCode').textContent = lang === 'ar' ? 'EN' : lang === 'en' ? 'FR' : 'ع';
    renderAll();
  };
  const applyTheme = () => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  };
  applyTheme();

  /* ---------------- login ---------------- */
  const gate = $('#adminGate');
  const app = $('#adminApp');
  const loginForm = $('#loginForm');
  const gateError = $('#gateError');
  const gateSubmit = $('#gateSubmit');
  const gateEye = $('#gateEye');

  const showGate = () => { gate.hidden = false; app.hidden = true; };
  const showApp = () => { gate.hidden = true; app.hidden = false; renderAll(); loadServer(); loadDbData(); };

  const setGateError = (msg) => {
    if (!msg) { gateError.hidden = true; gateError.textContent = ''; return; }
    gateError.textContent = msg;
    gateError.hidden = false;
  };

  gateEye.addEventListener('click', () => {
    const pass = $('#adminPass');
    const revealed = pass.type === 'text';
    pass.type = revealed ? 'password' : 'text';
    gateEye.textContent = t(revealed ? 'showPass' : 'hidePass');
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = $('#adminUser').value.trim();
    const password = $('#adminPass').value;
    if (!username) return setGateError(t('errUser'));
    if (!password) return setGateError(t('errPass'));
    setGateError('');
    gateSubmit.disabled = true;
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        adminName.value = data.user || username;
        $('#adminPass').value = '';
        showApp();
        logAdmin('login', '', `admin · ${adminName.value}`);
        toast(t('loginOk'));
      } else if (res.status === 429) {
        const mins = Math.max(1, Math.ceil((data.retryAfter || 900) / 60));
        setGateError(t('loginLocked').replace('{m}', mins));
      } else if (data.error === 'admin_not_configured') {
        setGateError(t('loginNoCfg'));
      } else {
        const remaining = typeof data.remaining === 'number' ? ` (${data.remaining})` : '';
        setGateError(t('loginBad') + remaining);
      }
    } catch (err) {
      setGateError(t('loginNet'));
    } finally {
      gateSubmit.disabled = false;
    }
  });

  $('#admLogout').addEventListener('click', async () => {
    logAdmin('logout', '', '');
    try { await fetch('/api/admin/logout', { method: 'POST' }); } catch (e) {}
    showGate();
  });

  /* ---------------- server status ---------------- */
  const uptime = (sec) => {
    if (!sec && sec !== 0) return '—';
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    if (d) return lang === 'ar' ? `${d} يوم ${h} س` : `${d}d ${h}h`;
    if (h) return `${h}h ${m}m`;
    return `${m}m`;
  };
  const loadServer = async () => {
    try {
      const res = await fetch('/api/admin/server', { headers: { Accept: 'application/json' } });
      if (res.status === 401) { showGate(); return; }
      if (!res.ok) throw new Error('bad');
      serverInfo = await res.json();
      serverOnline = true;
    } catch (e) {
      serverInfo = null;
      serverOnline = false;
    }
    renderServer();
  };

  const renderServer = () => {
    const dot = $('#sideDot');
    const side = $('#sideServer');
    const pill = $('#serverPill');
    const card = $('#serverCard');
    if (!card) return;
    dot.className = 'adm-live-dot ' + (serverOnline ? 'on' : 'off');
    side.textContent = serverOnline ? t('online') : t('offline');
    pill.textContent = serverOnline ? t('online') : t('offline');
    pill.className = 'adm-pill ' + (serverOnline ? 'on' : 'off');
    card.textContent = '';
    if (!serverInfo) {
      const p = document.createElement('div');
      p.className = 'adm-empty';
      p.textContent = t('offline');
      p.style.gridColumn = '1 / -1';
      card.appendChild(p);
      return;
    }
    const s = serverInfo;
    const rows = [
      [t('uptime'), uptime(s.uptimeSec)],
      [t('aiState'), s.ai.enabled ? t('on') : t('off')],
      [t('provider'), s.ai.provider || '—'],
      [t('model'), s.ai.model || '—'],
      [t('chatReq'), `${s.counters.chat} · ${s.counters.chatOk} ✓ · ${s.counters.chatErr} ✕`],
      [t('rateLimit'), String(s.counters.rateLimited)],
      [t('logins'), `${s.counters.loginOk} · ${s.counters.loginFail} ✕`],
      [t('sessions'), String(s.adminSessions)],
      [t('node'), `${s.node} · ${s.memoryMb} MB`],
    ];
    rows.forEach(([label, value]) => {
      const box = document.createElement('div');
      const l = document.createElement('span');
      l.textContent = label;
      const v = document.createElement('strong');
      v.textContent = value;
      v.title = value;
      box.append(l, v);
      card.appendChild(box);
    });
  };

  /* ---------------- overview ---------------- */
  const activeToday = () => {
    const today = dayKey(new Date());
    return users.filter((u) => {
      const us = userUsage(u.email);
      return Number(us.days[today]) > 0 || us.events.some((e) => e.t && dayKey(new Date(e.t)) === today);
    }).length;
  };
  const satAll = () => {
    let sum = 0; let n = 0;
    users.forEach((u) => { userQuality(u.email).sat.forEach((s) => { sum += Number(s.rating) || 0; n += 1; }); });
    return { avg: n ? sum / n : 0, n };
  };
  const coverageAll = () => {
    let total = 0; let covered = 0;
    users.forEach((u) => { const q = userQuality(u.email); total += q.reqs.length; covered += q.reqs.filter((r) => r.evidence).length; });
    return { total, covered, pct: total ? Math.round((covered / total) * 100) : 0 };
  };
  const actionsOpenAll = () => users.reduce((n, u) => n + userQuality(u.email).actions.filter((a) => a.status !== 'closed').length, 0);
  const risksAll = () => users.reduce((n, u) => n + userQuality(u.email).risks.length, 0);

  const buildKpis = (container, items) => {
    container.textContent = '';
    items.forEach((it) => {
      const box = document.createElement('div');
      box.className = 'adm-kpi' + (it.tone ? ' ' + it.tone : '');
      const l = document.createElement('span');
      l.textContent = it.label;
      const v = document.createElement('strong');
      v.textContent = it.value;
      box.append(l, v);
      if (it.note) {
        const n = document.createElement('small');
        n.textContent = it.note;
        box.appendChild(n);
      }
      container.appendChild(box);
    });
  };

  const renderOverview = () => {
    const sat = dbStats ? { avg: dbStats.satisfaction.avg, n: dbStats.satisfaction.count } : satAll();
    const cov = dbStats ? dbStats.coverage : coverageAll();
    const totals = dbStats
      ? { messages: dbStats.messages, files: dbStats.files }
      : users.reduce((acc, u) => {
        const us = userUsage(u.email);
        acc.messages += us.messages;
        acc.files += us.files;
        return acc;
      }, { messages: 0, files: 0 });
    const accountCount = dbStats ? dbStats.users : users.length;
    const blockedCount = dbStats ? dbStats.blocked : users.filter((u) => u.blocked).length;
    const pendingCount = dbStats ? (dbStats.pending || 0) : users.filter((u) => (u.status || 'approved') === 'pending').length;
    buildKpis($('#overviewKpis'), [
      { label: t('kAccounts'), value: String(accountCount), note: `${blockedCount} ${t('stBlocked')}` },
      { label: t('kPending'), value: String(pendingCount), note: t('approve'), tone: pendingCount ? 'warn' : undefined },
      { label: t('kToday'), value: String(activeToday()), note: t('kToday') },
      { label: t('kMessages'), value: String(totals.messages), note: t('kMessages') },
      { label: t('kFiles'), value: String(totals.files), note: t('kFiles') },
      { label: t('kSat'), value: sat.n ? sat.avg.toFixed(1) + ' / 5' : t('noData'), note: `${sat.n} ${t('ratings')}`, tone: 'accent' },
      { label: t('kCoverage'), value: cov.pct + '%', note: `${cov.covered}/${cov.total}`, tone: 'accent' },
      { label: t('kOpen'), value: String(dbStats ? dbStats.openActions : actionsOpenAll()), note: t('kOpen'), tone: 'warn' },
      { label: t('kRisks'), value: String(dbStats ? dbStats.risks : risksAll()), note: t('kRisks'), tone: 'warn' },
    ]);

    const roles = {};
    users.forEach((u) => { const k = u.role || '—'; roles[k] = (roles[k] || 0) + 1; });
    const list = $('#rolesList');
    list.textContent = '';
    const keys = Object.keys(roles).sort((a, b) => roles[b] - roles[a]);
    if (!keys.length) {
      const li = document.createElement('li');
      li.className = 'adm-empty';
      li.textContent = t('noAccounts');
      list.appendChild(li);
    }
    keys.forEach((k) => {
      const li = document.createElement('li');
      const row = document.createElement('div');
      row.className = 'row';
      const name = document.createElement('span');
      name.textContent = roleName(k);
      const count = document.createElement('b');
      count.textContent = String(roles[k]);
      row.append(name, count);
      const track = document.createElement('div');
      track.className = 'track';
      const fill = document.createElement('i');
      fill.style.width = Math.max(6, Math.round((roles[k] / users.length) * 100)) + '%';
      track.appendChild(fill);
      li.append(row, track);
      list.appendChild(li);
    });

    const all = collectEvents().slice(0, 7);
    const tl = $('#recentTimeline');
    tl.textContent = '';
    if (!all.length) {
      const li = document.createElement('li');
      li.className = 'adm-empty';
      li.textContent = t('noLogs');
      tl.appendChild(li);
    }
    all.forEach((e) => tl.appendChild(eventRow(e)));
  };

  /* ---------------- events ---------------- */
  const collectEvents = () => {
    const out = [];
    Object.keys(usage).forEach((email) => {
      const us = userUsage(email);
      us.events.forEach((e) => {
        out.push({ t: Number(e.t) || 0, type: e.type || 'message', label: e.label || '', email, actor: '' });
      });
    });
    adminLog.forEach((e) => {
      out.push({ t: Number(e.t) || 0, type: 'admin', label: e.detail || '', action: e.action, email: e.target || '', actor: e.actor || 'admin' });
    });
    return out.sort((a, b) => b.t - a.t);
  };
  const eventRow = (e) => {
    const li = document.createElement('li');
    const dot = document.createElement('span');
    dot.className = 'adm-dot ' + e.type;
    const body = document.createElement('div');
    body.className = 'adm-log-body';
    const label = document.createElement('span');
    label.className = 'adm-log-label';
    if (e.type === 'admin') label.textContent = `${t('adminAction')} · ${t('act' + e.action.charAt(0).toUpperCase() + e.action.slice(1).replace(/-([a-z])/g, (m, c) => c.toUpperCase())) || e.action}${e.label ? ' — ' + e.label : ''}`;
    else label.textContent = e.label || e.type;
    const meta = document.createElement('span');
    meta.className = 'adm-log-meta';
    const who = document.createElement('span');
    who.textContent = e.type === 'admin' ? (e.actor || 'admin') : (e.email || '—');
    const when = document.createElement('span');
    when.textContent = fmtDateTime(e.t);
    meta.append(who, when);
    body.append(label, meta);
    li.append(dot, body);
    return li;
  };

  /* ---------------- accounts ---------------- */
  const renderAccounts = () => {
    const search = ($('#accSearch').value || '').trim().toLowerCase();
    const roleFilter = $('#accRole').value;
    const statusFilter = $('#accStatus').value;

    const roleSelect = $('#accRole');
    if (roleSelect.options.length === 1 && UQ) {
      UQ.ROLES.forEach((r) => {
        const opt = document.createElement('option');
        opt.value = r.key;
        opt.textContent = lang === 'ar' ? r.ar : r.en;
        roleSelect.appendChild(opt);
      });
    }

    const rows = users.filter((u) => {
      const hay = `${u.name || ''} ${u.email || ''}`.toLowerCase();
      if (search && !hay.includes(search)) return false;
      if (roleFilter && u.role !== roleFilter) return false;
      const status = u.status || 'approved';
      if (statusFilter === 'active' && (u.blocked || status !== 'approved')) return false;
      if (statusFilter === 'blocked' && !u.blocked) return false;
      if (statusFilter === 'pending' && status !== 'pending') return false;
      if (statusFilter === 'rejected' && status !== 'rejected') return false;
      return true;
    }).sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    const body = $('#accountsBody');
    body.textContent = '';
    $('#accountsEmpty').hidden = rows.length > 0;
    $('#navAccCount').textContent = String(users.length);

    rows.forEach((u) => {
      const us = userUsage(u.email);
      const tr = document.createElement('tr');

      const tdAcc = document.createElement('td');
      const cell = document.createElement('div');
      cell.className = 'acc-cell';
      const nm = document.createElement('strong');
      nm.textContent = u.name || '—';
      const em = document.createElement('span');
      em.textContent = u.email || '—';
      cell.append(nm, em);
      tdAcc.appendChild(cell);

      const tdRole = document.createElement('td');
      tdRole.textContent = roleName(u.role);

      const tdJoined = document.createElement('td');
      tdJoined.textContent = fmtDate(u.createdAt);

      const tdLast = document.createElement('td');
      tdLast.textContent = ago(lastTs(u.email));

      const tdUse = document.createElement('td');
      tdUse.textContent = `${us.messages} / ${us.files}`;

      const tdPlan = document.createElement('td');
      const plan = document.createElement('select');
      plan.className = 'adm-plan';
      ['free', 'pro', 'enterprise'].forEach((id) => {
        const o = document.createElement('option');
        o.value = id;
        o.textContent = planName(id);
        if ((u.plan || 'free') === id) o.selected = true;
        plan.appendChild(o);
      });
      plan.addEventListener('change', async () => {
        const previous = u.plan || 'free';
        const next = plan.value;
        const res = await adminApi(`/api/admin/users/${encodeURIComponent(u.email)}`, {
          method: 'PATCH', body: JSON.stringify({ plan: next }),
        });
        if (!res) { toast(t('savedLocal')); return; }
        const idx = users.findIndex((x) => x.email === u.email);
        if (idx >= 0) { users[idx].plan = next; saveUsers(); }
        logAdmin('plan', u.email, planName(next));
        toast(t('saved'));
        renderOverview();
      });
      tdPlan.appendChild(plan);

      /* Trial state, and a one-click activation once payment arrives. */
      const trialInfo = u.trial;
      if (trialInfo && !trialInfo.paid) {
        const note = document.createElement('span');
        note.className = 'adm-trial ' + (trialInfo.active ? 'is-active' : 'is-over');
        note.textContent = trialInfo.active ? t('trialLeft').replace('{n}', String(trialInfo.daysLeft)) : t('trialEnded');
        tdPlan.appendChild(note);
        if (!trialInfo.active) {
          const act = document.createElement('button');
          act.type = 'button';
          act.className = 'adm-trial-act';
          act.textContent = t('trialActivate');
          act.addEventListener('click', () => {
            plan.value = 'pro';
            plan.dispatchEvent(new Event('change'));
          });
          tdPlan.appendChild(act);
        }
      }

      const tdStatus = document.createElement('td');
      const accStatus = u.status || 'approved';
      const badge = document.createElement('span');
      badge.className = 'adm-badge ' + (u.blocked ? 'blocked' : accStatus === 'pending' ? 'pending' : accStatus === 'rejected' ? 'rejected' : 'active');
      badge.textContent = u.blocked ? t('stBlocked') : accStatus === 'pending' ? t('stPending') : accStatus === 'rejected' ? t('stRejected') : t('stActive');
      tdStatus.appendChild(badge);

      const tdAct = document.createElement('td');
      const acts = document.createElement('div');
      acts.className = 'row-actions';

      const setStatus = async (next) => {
        const ok = await ask(
          t(next === 'approved' ? 'cfmApproveT' : 'cfmRejectT'),
          t(next === 'approved' ? 'cfmApproveB' : 'cfmRejectB').replace('{name}', u.name || u.email)
        );
        if (!ok) return;
        const res = await adminApi(`/api/admin/users/${encodeURIComponent(u.email)}`, {
          method: 'PATCH', body: JSON.stringify({ status: next }),
        });
        if (!res) { toast(t('savedLocal')); return; }
        const idx = users.findIndex((x) => x.email === u.email);
        if (idx < 0) return;
        users[idx].status = next;
        saveUsers();
        logAdmin(next === 'approved' ? 'approve' : 'reject', u.email, '');
        renderAccounts();
        renderOverview();
        toast(t('saved'));
      };

      const approveBtn = document.createElement('button');
      approveBtn.type = 'button';
      approveBtn.className = 'mini-btn';
      approveBtn.textContent = t('approve');
      approveBtn.addEventListener('click', () => setStatus('approved'));

      const rejectBtn = document.createElement('button');
      rejectBtn.type = 'button';
      rejectBtn.className = 'mini-btn danger';
      rejectBtn.textContent = t('reject');
      rejectBtn.addEventListener('click', () => setStatus('rejected'));

      const blockBtn = document.createElement('button');
      blockBtn.type = 'button';
      blockBtn.className = 'mini-btn';
      blockBtn.textContent = u.blocked ? t('unblock') : t('block');
      blockBtn.addEventListener('click', async () => {
        const ok = await ask(
          t(u.blocked ? 'cfmUnblockT' : 'cfmBlockT'),
          t(u.blocked ? 'cfmUnblockB' : 'cfmBlockB').replace('{name}', u.name || u.email)
        );
        if (!ok) return;
        const idx = users.findIndex((x) => x.email === u.email);
        if (idx < 0) return;
        const nextBlocked = !users[idx].blocked;
        const res = await adminApi(`/api/admin/users/${encodeURIComponent(u.email)}`, {
          method: 'PATCH', body: JSON.stringify({ blocked: nextBlocked }),
        });
        if (!res) { toast(t('savedLocal')); return; }
        users[idx].blocked = nextBlocked;
        saveUsers();
        logAdmin(nextBlocked ? 'block' : 'unblock', u.email, '');
        renderAccounts();
        renderOverview();
        toast(t('saved'));
      });

      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'mini-btn';
      resetBtn.textContent = t('reset');
      resetBtn.addEventListener('click', async () => {
        const ok = await ask(t('cfmResetT'), t('cfmResetB').replace('{name}', u.name || u.email));
        if (!ok) return;
        const res = await adminApi(`/api/admin/users/${encodeURIComponent(u.email)}/data`, { method: 'DELETE' });
        if (!res) { toast(t('savedLocal')); return; }
        delete usage[u.email];
        delete quality[u.email];
        writeJSON(USAGE_KEY, usage);
        writeJSON(QUALITY_KEY, quality);
        if (dbUsage) delete dbUsage[u.email];
        logAdmin('reset', u.email, '');
        renderAll();
        toast(t('done'));
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'mini-btn danger';
      delBtn.textContent = t('del');
      delBtn.addEventListener('click', async () => {
        const ok = await ask(t('cfmDelT'), t('cfmDelB').replace('{name}', u.name || u.email));
        if (!ok) return;
        const res = await adminApi(`/api/admin/users/${encodeURIComponent(u.email)}`, { method: 'DELETE' });
        if (!res) { toast(t('savedLocal')); return; }
        users = users.filter((x) => x.email !== u.email);
        delete usage[u.email];
        delete quality[u.email];
        if (dbUsage) delete dbUsage[u.email];
        saveUsers();
        writeJSON(USAGE_KEY, usage);
        writeJSON(QUALITY_KEY, quality);
        try {
          const session = readJSON(SESSION_KEY, null);
          if (session && session.email === u.email) localStorage.removeItem(SESSION_KEY);
        } catch (e) {}
        logAdmin('delete', u.email, u.name || '');
        renderAll();
        toast(t('done'));
      });

      if (accStatus !== 'approved') acts.append(approveBtn);
      if (accStatus !== 'rejected') acts.append(rejectBtn);
      acts.append(blockBtn, resetBtn, delBtn);
      tdAct.appendChild(acts);

      tr.append(tdAcc, tdRole, tdJoined, tdLast, tdUse, tdPlan, tdStatus, tdAct);
      body.appendChild(tr);
    });
  };

  /* ---------------- quality ---------------- */
  const renderQuality = () => {
    const sat = satAll();
    const cov = coverageAll();
    buildKpis($('#qualityKpis'), [
      { label: t('kSat'), value: sat.n ? sat.avg.toFixed(1) + ' / 5' : t('noData'), note: `${sat.n} ${t('ratings')}`, tone: 'accent' },
      { label: t('kCoverage'), value: cov.pct + '%', note: `${cov.covered}/${cov.total}` },
      { label: t('kOpen'), value: String(actionsOpenAll()), note: t('kOpen'), tone: 'warn' },
      { label: t('kRisks'), value: String(risksAll()), note: t('kRisks'), tone: 'warn' },
    ]);

    const body = $('#qualityBody');
    body.textContent = '';
    const withData = users.filter((u) => {
      const q = userQuality(u.email);
      return q.sat.length || q.kpis.length || q.actions.length || q.risks.length || q.reqs.length;
    });
    $('#qualityEmpty').hidden = withData.length > 0;

    withData.forEach((u) => {
      const q = userQuality(u.email);
      const tr = document.createElement('tr');
      const avg = q.sat.length ? (q.sat.reduce((n, s) => n + (Number(s.rating) || 0), 0) / q.sat.length) : 0;
      const pct = q.reqs.length ? Math.round((q.reqs.filter((r) => r.evidence).length / q.reqs.length) * 100) : 0;
      const open = q.actions.filter((a) => a.status !== 'closed').length;
      const notes = q.sat.filter((s) => s.note).slice(0, 1).map((s) => s.note).join('');

      const tdAcc = document.createElement('td');
      const cell = document.createElement('div');
      cell.className = 'acc-cell';
      const nm = document.createElement('strong');
      nm.textContent = u.name || '—';
      const em = document.createElement('span');
      em.textContent = u.email || '—';
      cell.append(nm, em);
      tdAcc.appendChild(cell);

      const tdSat = document.createElement('td');
      tdSat.textContent = q.sat.length ? `${avg.toFixed(1)} / 5 · ${q.sat.length}` : t('noData');
      const tdCov = document.createElement('td');
      tdCov.textContent = q.reqs.length ? pct + '%' : t('noData');
      const tdOpen = document.createElement('td');
      tdOpen.textContent = String(open);
      const tdRisk = document.createElement('td');
      tdRisk.textContent = String(q.risks.length);
      const tdNote = document.createElement('td');
      tdNote.textContent = notes || t('noteNone');
      tdNote.title = notes || '';

      tr.append(tdAcc, tdSat, tdCov, tdOpen, tdRisk, tdNote);
      body.appendChild(tr);
    });
  };

  /* ---------------- logs ---------------- */
  const renderLogs = () => {
    const accountSel = $('#logAccount');
    const current = accountSel.value;
    accountSel.textContent = '';
    const optAll = document.createElement('option');
    optAll.value = '';
    optAll.textContent = t('allAccounts');
    accountSel.appendChild(optAll);
    users.forEach((u) => {
      const o = document.createElement('option');
      o.value = u.email;
      o.textContent = u.email;
      accountSel.appendChild(o);
    });
    accountSel.value = users.some((u) => u.email === current) ? current : '';

    const search = ($('#logSearch').value || '').trim().toLowerCase();
    const account = accountSel.value;
    const type = $('#logType').value;

    let list = collectEvents();
    if (account) list = list.filter((e) => e.email === account);
    if (type === 'admin') list = list.filter((e) => e.type === 'admin');
    else if (type === 'login') list = list.filter((e) => e.type === 'admin' && e.action === 'login');
    else if (type) list = list.filter((e) => e.type === type);
    if (search) list = list.filter((e) => `${e.label} ${e.email} ${e.actor} ${e.action || ''}`.toLowerCase().includes(search));

    const ul = $('#logsList');
    ul.textContent = '';
    $('#logsEmpty').hidden = list.length > 0;
    list.slice(0, 150).forEach((e) => ul.appendChild(eventRow(e)));
  };

  $('#exportLogs').addEventListener('click', () => {
    const payload = {
      app: 'UniQual AI',
      kind: 'audit-log',
      generatedAt: new Date().toISOString(),
      adminLog,
      userEvents: collectEvents().filter((e) => e.type !== 'admin'),
    };
    download(`${t('logsName')}-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload, null, 2));
    toast(t('exported'));
  });

  $('#clearAdminLog').addEventListener('click', async () => {
    if (!adminLog.length) return toast(t('noBackupData'));
    const ok = await ask(t('cfmExportT'), t('cfmExportB'));
    if (!ok) return;
    adminLog = [];
    writeJSON(ADMIN_LOG_KEY, adminLog);
    logAdmin('clear', '', '');
    renderAll();
    toast(t('done'));
  });

  /* ---------------- backup ---------------- */
  const download = (name, text) => {
    const blob = new Blob([text], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
  };

  $('#exportAll').addEventListener('click', () => {
    if (!users.length && !Object.keys(usage).length && !Object.keys(quality).length) return toast(t('noBackupData'));
    const payload = {
      app: 'UniQual AI',
      kind: 'admin-backup',
      version: 1,
      generatedAt: new Date().toISOString(),
      users,
      usage,
      quality,
      adminLog,
    };
    download(`${t('backupName')}-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload, null, 2));
    logAdmin('export', '', `${users.length}`);
    toast(t('exported'));
  });

  const toastUi = {
    ar: { importDbOk: 'تمت الاستعادة في قاعدة البيانات أيضًا.' },
    en: { importDbOk: 'Also restored in the database.' },
    fr: { importDbOk: 'Restauré aussi dans la base de données.' },
  };
  const importDbMsg = () => (toastUi[lang] && toastUi[lang].importDbOk) || toastUi.ar.importDbOk;

  $('#importFile').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    let data = null;
    try { data = JSON.parse(await file.text()); } catch (err) { return toast(t('badBackup')); }
    if (!data || !Array.isArray(data.users)) return toast(t('badBackup'));
    const ok = await ask(t('importTitle'), t('importSub'), false);
    if (!ok) return;
    const res = await adminApi('/api/admin/import', {
      method: 'POST',
      body: JSON.stringify({
        users: data.users,
        usage: data.usage && typeof data.usage === 'object' ? data.usage : {},
        quality: data.quality && typeof data.quality === 'object' ? data.quality : {},
      }),
    });
    if (!res) { toast(t('savedLocal')); return; }
    users = data.users;
    usage = data.usage && typeof data.usage === 'object' ? data.usage : {};
    quality = data.quality && typeof data.quality === 'object' ? data.quality : {};
    adminLog = Array.isArray(data.adminLog) ? data.adminLog : adminLog;
    saveUsers();
    writeJSON(USAGE_KEY, usage);
    writeJSON(QUALITY_KEY, quality);
    writeJSON(ADMIN_LOG_KEY, adminLog);
    logAdmin('import', '', `${users.length}`);
    renderAll();
    toast(t('importOk') + ' ' + importDbMsg());
  });

  $$('[data-wipe]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const kind = btn.dataset.wipe;
      const map = {
        usage: ['cfmUsageT', 'cfmUsageB'],
        quality: ['cfmQualityT', 'cfmQualityB'],
        all: ['cfmAllT', 'cfmAllB'],
      }[kind];
      const ok = await ask(t(map[0]), t(map[1]));
      if (!ok) return;
      const res = await adminApi('/api/admin/wipe', { method: 'POST', body: JSON.stringify({ kind }) });
      if (!res) return toast(t('loginNet'));
      if (kind === 'usage' || kind === 'all') {
        usage = {};
        writeJSON(USAGE_KEY, usage);
        logAdmin('wipe-usage', '', '');
      }
      if (kind === 'quality' || kind === 'all') {
        quality = {};
        writeJSON(QUALITY_KEY, quality);
        logAdmin('wipe-quality', '', '');
      }
      if (kind === 'all') {
        users = [];
        saveUsers();
        adminLog = [];
        writeJSON(ADMIN_LOG_KEY, adminLog);
        try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
        logAdmin('wipe-all', '', '');
      }
      renderAll();
      toast(t('done'));
    });
  });

  /* ---------------- render / nav ---------------- */
  const renderAll = () => {
    if (app.hidden) return;
    $('#sideAdmin').textContent = adminName.value;
    const factUser = $('#factUser');
    if (factUser) factUser.textContent = adminName.value;
    renderOverview();
    renderAccounts();
    renderQuality();
    renderLogs();
    renderServer();
    $('#navAccCount').textContent = String(users.length);
  };

  const titles = { overview: 'navOverview', accounts: 'navAccounts', quality: 'navQuality', logs: 'navLogs', backup: 'navBackup' };
  const showSection = (id) => {
    const key = titles[id] ? id : 'overview';
    $$('.adm-section').forEach((s) => { s.hidden = s.id !== key; });
    $$('.adm-nav-item').forEach((a) => {
      if (a.dataset.nav === key) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    $('#pageTitle').textContent = t(titles[key]);
    if (location.hash !== '#' + key) history.replaceState(null, '', '#' + key);
    if (window.innerWidth <= 1000) closeSide();
  };
  $$('.adm-nav-item').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    showSection(a.dataset.nav);
  }));
  window.addEventListener('hashchange', () => showSection(location.hash.replace('#', '')));

  /* sidebar mobile */
  const side = $('#admSide');
  const scrim = $('#admScrim');
  const closeSide = () => {
    side.classList.remove('open');
    scrim.hidden = true;
    $('#admMenu').setAttribute('aria-expanded', 'false');
  };
  $('#admMenu').addEventListener('click', () => {
    const open = !side.classList.contains('open');
    side.classList.toggle('open', open);
    scrim.hidden = !open;
    $('#admMenu').setAttribute('aria-expanded', String(open));
  });
  $('#sideClose').addEventListener('click', closeSide);
  scrim.addEventListener('click', closeSide);

  /* toolbar */
  ['#accSearch', '#accRole', '#accStatus'].forEach((sel) => {
    const el = $(sel);
    el.addEventListener('input', renderAccounts);
    el.addEventListener('change', renderAccounts);
  });
  ['#logSearch', '#logAccount', '#logType'].forEach((sel) => {
    const el = $(sel);
    el.addEventListener('input', renderLogs);
    el.addEventListener('change', renderLogs);
  });

  $('#refreshBtn').addEventListener('click', () => { reloadLocal(); loadServer(); loadDbData(); toast(t('done')); });

  const reloadLocal = () => {
    if (UQ && UQ.isDbOnly && UQ.isDbOnly()) { renderAll(); return; }
    users = UQ.getUsers();
    if (!Array.isArray(users)) users = [];
    usage = readJSON(USAGE_KEY, {});
    quality = readJSON(QUALITY_KEY, {});
    adminLog = readJSON(ADMIN_LOG_KEY, []);
    renderAll();
  };

  /* accounts in MongoDB are the master list */
  const syncDbUsers = async () => {
    if (!UQ || !UQ.dbUsers) return;
    const remote = await UQ.dbUsers();
    if (!remote || !remote.ok || !Array.isArray(remote.users) || !remote.users.length) return;
    if (UQ.isDbOnly && UQ.isDbOnly()) { users = remote.users.slice(); renderAll(); return; }
    const merged = remote.users.slice();
    (UQ.getUsers() || []).forEach((local) => {
      if (!merged.some((r) => r.email === local.email)) merged.push(local);
    });
    UQ.saveUsers(merged);
    reloadLocal();
  };
  syncDbUsers();

  /* quality records and counts come from MongoDB */
  const loadDbData = async () => {
    const list = await adminApi('/api/admin/users');
    if (list && list.ok && Array.isArray(list.users)) {
      if (UQ && UQ.isDbOnly && UQ.isDbOnly()) {
        users = list.users.slice();
      } else {
        /* Keep browser-only accounts visible so block, reset and delete reach them. */
        const merged = list.users.slice();
        const emails = new Set(merged.map((u) => String(u.email || '').toLowerCase()));
        (UQ.getUsers() || []).forEach((local) => {
          const mail = String(local && local.email || '').toLowerCase();
          if (mail && !emails.has(mail)) { merged.push(local); emails.add(mail); }
        });
        users = merged;
        saveUsers();
      }
    }
    const stats = await adminApi('/api/admin/stats');
    if (stats && stats.ok) {
      dbStats = stats;
      dbUsage = stats.usageByEmail && typeof stats.usageByEmail === 'object' ? stats.usageByEmail : {};
    }
    const rows = await adminApi('/api/admin/quality');
    if (rows && rows.ok && Array.isArray(rows.records)) {
      rows.records.forEach((rec) => {
        if (!rec || !rec.email) return;
        const v = rec.value || {};
        quality[rec.email] = {
          sat: Array.isArray(v.sat) ? v.sat : [],
          kpis: Array.isArray(v.kpis) ? v.kpis : [],
          actions: Array.isArray(v.actions) ? v.actions : [],
          risks: Array.isArray(v.risks) ? v.risks : [],
          reqs: Array.isArray(v.reqs) ? v.reqs : [],
          advice: v.advice || null,
        };
      });
      writeJSON(QUALITY_KEY, quality);
    }
    renderAll();
  };

  /* theme + language */
  $('#themeBtn').addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme();
  });
  $('#langBtn').addEventListener('click', () => {
    lang = lang === 'ar' ? 'en' : lang === 'en' ? 'fr' : 'ar';
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    applyI18n();
  });

  window.addEventListener('storage', (e) => {
    if (!app.hidden && e.key && ['uq-users', 'uq-usage', 'uq-quality', 'uq-admin-log'].includes(e.key)) reloadLocal();
  });

  /* boot */
  applyI18n();
  showSection(location.hash.replace('#', '') || 'overview');
  (async () => {
    if (UQ && UQ.loadDbOnly) await UQ.loadDbOnly();
    const dbOnlyNow = !!(UQ && UQ.isDbOnly && UQ.isDbOnly());
    if (!dbOnlyNow) {
      users = UQ ? UQ.getUsers() : readJSON(USERS_KEY, []);
      if (!Array.isArray(users)) users = [];
      usage = readJSON(USAGE_KEY, {});
      if (!usage || typeof usage !== 'object') usage = {};
      quality = readJSON(QUALITY_KEY, {});
      if (!quality || typeof quality !== 'object') quality = {};
      adminLog = readJSON(ADMIN_LOG_KEY, []);
      if (!Array.isArray(adminLog)) adminLog = [];
    }
    try {
      const res = await fetch('/api/admin/me', { headers: { Accept: 'application/json' } });
      if (!res.ok) { showGate(); return; }
      const data = await res.json();
      adminName.value = data.user || 'admin';
      showApp();
    } catch (e) {
      showGate();
    }
  })();
  setInterval(() => { if (!app.hidden) loadServer(); }, 45000);
})();
