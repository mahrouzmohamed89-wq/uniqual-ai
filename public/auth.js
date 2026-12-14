/* ==========================================================================
   UniQual AI — Auth page logic
   Local accounts only: hashed password + session in localStorage.
   ========================================================================== */
(function () {
  'use strict';

  const UQ = window.UQAuth;
  const LANG_KEY = 'uq-lang';
  const THEME_KEY = 'uq-theme';

  const T = {
    ar: {
      pageTitleLogin: 'تسجيل الدخول — UniQual AI',
      pageTitleSignup: 'إنشاء حساب — UniQual AI',
      back: 'رجوع للموقع',
      theme: 'تبديل الوضع الليلي والنهاري',
      kicker: 'LOCAL ACCOUNT',
      badge: 'محلي فقط',
      asideKicker: 'ISO 21001:2025',
      artTitle: 'جودتك، قابلة للإثبات.',
      artSub: 'مساحة واحدة تربط المتطلب بالدليل والقرار، لكل دور في الجامعة.',
      art1: 'لوحة واحدة لكل متطلب ودليل',
      art2: 'أدوار وصلاحيات واضحة',
      art3: 'بيانات تبقى على جهازك',
      tabLogin: 'تسجيل الدخول',
      tabSignup: 'إنشاء حساب',
      titleLogin: 'مرحبًا بعودتك',
      subLogin: 'أدخل بياناتك للمتابعة إلى مساحة الجودة.',
      titleSignup: 'أنشئ حسابك المحلي',
      subSignup: 'دقيقة واحدة، ويُحفظ الحساب في هذا المتصفح فقط.',
      name: 'الاسم الكامل',
      namePh: 'مثال: أميرة بن علي',
      role: 'نوع الحساب',
      rolePh: 'اختر نوع الحساب…',
      roleHint: 'اختر النوع لتظهر المعلومات الإضافية الخاصة به.',
      extraTitle: 'معلومات إضافية',
      email: 'البريد الإلكتروني',
      password: 'كلمة المرور',
      confirm: 'تأكيد كلمة المرور',
      submitLogin: 'دخول',
      submitSignup: 'إنشاء الحساب',
      note: 'يُخزَّن الحساب محليًا في متصفحك فقط، ولا يُرسل إلى أي خادم.',
      errName: 'أدخل اسمًا من حرفين على الأقل.',
      errRole: 'اختر نوع الحساب للمتابعة.',
      errEmail: 'أدخل بريدًا إلكترونيًا صالحًا.',
      errPass: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل.',
      errConfirm: 'كلمتا المرور غير متطابقتين.',
      errExists: 'هذا البريد مسجّل مسبقًا في هذا المتصفح.',
      errCreds: 'البريد أو كلمة المرور غير صحيحة.',
      errBlocked: 'هذا الحساب محجوب من الإدارة. تواصل مع ضمان الجودة.',
      errPending: 'حسابك بانتظار موافقة الإدارة. حاول بعد أن تُقبل الطلب.',
      errRejected: 'رُفض طلب إنشاء حسابك. تواصل مع ضمان الجودة.',
      errTrial: 'انتهت التجربة المجانية (3 أيام). ادفع الاشتراك ثم تواصل مع الإدارة لتفعيل حسابك.',
      errDbOff: 'تعذّر الوصول إلى قاعدة البيانات. لم يُنشأ الحساب — أعد المحاولة.',
      okPending: 'أُنشئ حسابك وأُرسل طلبك إلى الإدارة. الحساب مغلق حتى توافق الإدارة عليه.',
      errGeneric: 'تعذّر حفظ الحساب في هذا المتصفح (التخزين المحلي معطّل؟).',
      errField: 'أدخل {field}.',
      signedInAs: 'أنت مسجّل الدخول باسم',
      continue: 'متابعة للموقع',
      logout: 'تسجيل الخروج',
      switchPromptLogin: 'ليس لديك حساب؟',
      switchPromptSignup: 'لديك حساب بالفعل؟',
      switchLogin: 'تسجيل الدخول',
      switchSignup: 'إنشاء حساب',
      eyeShow: 'إظهار كلمة المرور',
      eyeHide: 'إخفاء كلمة المرور',
    },
    en: {
      pageTitleLogin: 'Sign in — UniQual AI',
      pageTitleSignup: 'Create account — UniQual AI',
      back: 'Back to site',
      theme: 'Toggle dark and light mode',
      kicker: 'LOCAL ACCOUNT',
      badge: 'LOCAL ONLY',
      asideKicker: 'ISO 21001:2025',
      artTitle: 'Quality you can prove.',
      artSub: 'One space linking requirement, evidence and decision — for every role on campus.',
      art1: 'One board for every requirement and proof',
      art2: 'Clear roles and permissions',
      art3: 'Data stays on your device',
      tabLogin: 'Sign in',
      tabSignup: 'Create account',
      titleLogin: 'Welcome back',
      subLogin: 'Enter your details to continue to your quality workspace.',
      titleSignup: 'Create your local account',
      subSignup: 'One minute — the account lives in this browser only.',
      name: 'Full name',
      namePh: 'e.g. Amira Benali',
      role: 'Account type',
      rolePh: 'Choose account type…',
      roleHint: 'Pick a type to reveal the extra details it needs.',
      extraTitle: 'Extra details',
      email: 'Email',
      password: 'Password',
      confirm: 'Confirm password',
      submitLogin: 'Sign in',
      submitSignup: 'Create account',
      note: 'This account is stored locally in your browser only — nothing is sent to a server.',
      errName: 'Enter a name of at least 2 characters.',
      errRole: 'Choose an account type to continue.',
      errEmail: 'Enter a valid email address.',
      errPass: 'Password must be at least 8 characters.',
      errConfirm: 'Passwords do not match.',
      errExists: 'This email is already registered in this browser.',
      errCreds: 'Email or password is incorrect.',
      errBlocked: 'This account has been blocked by the administration.',
      errPending: 'Your account is waiting for administration approval. Try again once it is approved.',
      errRejected: 'Your sign-up request was rejected. Contact the quality office.',
      errTrial: 'The 3-day free trial has ended. Pay the subscription, then contact the administration to activate your account.',
      errDbOff: 'Could not reach the database. The account was not created — try again.',
      okPending: 'Your account was created and your request was sent to the administration. It stays closed until they approve it.',
      errGeneric: 'Could not save the account (local storage unavailable).',
      errField: 'Enter {field}.',
      signedInAs: 'Signed in as',
      continue: 'Continue to site',
      logout: 'Sign out',
      switchPromptLogin: 'No account yet?',
      switchPromptSignup: 'Already have an account?',
      switchLogin: 'Sign in',
      switchSignup: 'Create account',
      eyeShow: 'Show password',
      eyeHide: 'Hide password',
    },
    fr: {
      pageTitleLogin: 'Connexion — UniQual AI',
      pageTitleSignup: 'Créer un compte — UniQual AI',
      back: 'Retour au site',
      theme: 'Changer de thème',
      kicker: 'COMPTE',
      badge: 'SÉCURISÉ',
      asideKicker: 'ISO 21001:2025',
      artTitle: 'Une qualité prouvable.',
      artSub: 'Un espace qui relie exigence, preuve et décision pour chaque rôle.',
      art1: 'Un tableau pour chaque exigence et sa preuve',
      art2: 'Rôles et droits clairs',
      art3: 'Les données restent chez vous',
      tabLogin: 'Connexion',
      tabSignup: 'Créer un compte',
      titleLogin: 'Bon retour',
      subLogin: 'Entrez vos informations pour continuer.',
      titleSignup: 'Créez votre compte',
      subSignup: 'Une minute : le compte est enregistré dans la base et dans ce navigateur.',
      name: 'Nom complet',
      namePh: 'ex. Amira Benali',
      role: 'Type de compte',
      rolePh: 'Choisir un type…',
      roleHint: 'Choisissez un type pour voir les champs utiles.',
      extraTitle: 'Informations',
      email: 'E-mail',
      password: 'Mot de passe',
      confirm: 'Confirmer le mot de passe',
      submitLogin: 'Se connecter',
      submitSignup: 'Créer le compte',
      note: 'Le compte est enregistré dans la base de données et gardé en copie dans ce navigateur.',
      errName: 'Entrez un nom de 2 caractères au moins.',
      errRole: 'Choisissez un type de compte.',
      errEmail: 'Entrez un e-mail valide.',
      errPass: 'Le mot de passe doit faire 8 caractères au moins.',
      errConfirm: 'Les mots de passe ne correspondent pas.',
      errExists: 'Cet e-mail est déjà enregistré.',
      errCreds: 'E-mail ou mot de passe incorrect.',
      errBlocked: 'Ce compte est bloqué par l’administration.',
      errPending: 'Votre compte attend l’approbation de l’administration. Réessayez après validation.',
      errRejected: 'Votre demande de compte a été refusée. Contactez le service qualité.',
      errTrial: 'L’essai gratuit de 3 jours est terminé. Payez l’abonnement, puis contactez l’administration pour activer votre compte.',
      errDbOff: 'Base de données injoignable. Le compte n’a pas été créé — réessayez.',
      okPending: 'Votre compte a été créé et votre demande a été envoyée à l’administration. Il reste fermé jusqu’à son approbation.',
      errGeneric: 'Impossible d’enregistrer le compte (stockage local indisponible).',
      errField: 'Entrez {field}.',
      signedInAs: 'Connecté en tant que',
      continue: 'Continuer vers le site',
      logout: 'Déconnexion',
      switchPromptLogin: 'Pas encore de compte ?',
      switchPromptSignup: 'Déjà un compte ?',
      switchLogin: 'Connexion',
      switchSignup: 'Créer un compte',
      eyeShow: 'Afficher le mot de passe',
      eyeHide: 'Masquer le mot de passe',
    },
  };

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const readLS = (key) => { try { return localStorage.getItem(key); } catch (e) { return null; } };
  const writeLS = (key, value) => { try { localStorage.setItem(key, value); } catch (e) {} };

  const LANG_SEQ = ['ar', 'en', 'fr'];
  let lang = LANG_SEQ.includes(readLS(LANG_KEY)) ? readLS(LANG_KEY) : 'ar';
  const t = (key) => (T[lang] && T[lang][key]) || T.ar[key] || key;

  /* ---- theme ---- */
  const storedTheme = readLS(THEME_KEY);
  document.documentElement.dataset.theme = storedTheme === 'light' ? 'light' : 'dark';
  $('#themeBtn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    writeLS(THEME_KEY, next);
    $('#themeBtn').setAttribute('aria-pressed', String(next === 'light'));
  });

  /* ---- language ---- */
  const langCode = $('#langCode');
  const applyI18n = () => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    langCode.textContent = lang === 'ar' ? 'EN' : lang === 'en' ? 'FR' : 'ع';
    $('#langBtn').setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : lang === 'en' ? 'Passer au français' : 'التبديل إلى العربية');

    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $$('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    $('#asideRoles').textContent = lang === 'ar'
      ? `${UQ.ROLES.length} أدوار · 10 وحدات`
      : lang === 'fr' ? `${UQ.ROLES.length} RÔLES · 10 MODULES` : `${UQ.ROLES.length} ROLES · 10 MODULES`;
    document.title = t(mode === 'signup' ? 'pageTitleSignup' : 'pageTitleLogin');
  };

  /* ---- elements ---- */
  const form = $('#authForm');
  const nameField = $('#nameField');
  const roleField = $('#roleField');
  const roleBlock = $('#roleBlock');
  const roleSelect = $('#authRole');
  const roleFields = $('#roleFields');
  const rfRole = $('#rfRole');
  const emailInput = $('#authEmail');
  const passInput = $('#authPassword');
  const confirmInput = $('#authConfirm');
  const confirmField = $('#confirmField');
  const nameInput = $('#authName');
  const errorBox = $('#authError');
  const submitBtn = $('#authSubmit');
  const heading = $('#authHeading');
  const sub = $('#authSub');
  const eyeBtn = $('#eyeBtn');
  const switchText = $('#switchText');
  const switchBtn = $('#switchBtn');
  const signedIn = $('#signedIn');

  let mode = new URLSearchParams(location.search).get('mode') === 'signup' ? 'signup' : 'login';
  let profileValues = {};
  let errorState = null;
  let noticeState = null;

  const setError = (key, fieldName) => {
    noticeState = null;
    errorBox.classList.remove('is-ok');
    let msg = t(key);
    if (fieldName) {
      const role = UQ.roleByKey(roleSelect.value);
      const field = role && role.fields.find((f) => f.name === fieldName);
      msg = msg.replace('{field}', field ? (lang === 'ar' ? field.ar : field.en) : fieldName);
    }
    errorState = { key, fieldName };
    errorBox.textContent = msg;
    errorBox.hidden = false;
  };
  /* A success note uses the same box with a green style. */
  const setNotice = (key) => {
    noticeState = { key };
    errorState = null;
    errorBox.classList.add('is-ok');
    errorBox.textContent = t(key);
    errorBox.hidden = false;
  };
  const clearError = () => {
    errorState = null;
    noticeState = null;
    errorBox.classList.remove('is-ok');
    errorBox.hidden = true;
    errorBox.textContent = '';
  };

  /* ---- role select + extra fields ---- */
  const renderRoleOptions = () => {
    const current = roleSelect.value;
    roleSelect.textContent = '';
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = t('rolePh');
    roleSelect.appendChild(placeholder);
    UQ.ROLES.forEach((role) => {
      const opt = document.createElement('option');
      opt.value = role.key;
      opt.textContent = lang === 'ar' ? role.ar : role.en;
      roleSelect.appendChild(opt);
    });
    roleSelect.value = UQ.roleByKey(current) ? current : '';
  };

  const renderRoleFields = () => {
    $$('input', roleFields).forEach((input) => { profileValues[input.dataset.field] = input.value; });
    roleFields.textContent = '';
    const role = UQ.roleByKey(roleSelect.value);

    if (!role) {
      roleBlock.hidden = true;
      rfRole.textContent = '—';
      return;
    }

    roleBlock.hidden = false;
    rfRole.textContent = lang === 'ar' ? role.ar : role.en;

    role.fields.forEach((field) => {
      const wrap = document.createElement('div');
      wrap.className = 'afield';

      const label = document.createElement('label');
      label.setAttribute('for', 'rf-' + field.name);
      label.textContent = lang === 'ar' ? field.ar : field.en;

      const input = document.createElement('input');
      input.id = 'rf-' + field.name;
      input.type = 'text';
      input.dir = 'auto';
      input.dataset.field = field.name;
      input.placeholder = lang === 'ar' ? field.phAr : field.phEn;
      if (field.required) input.required = true;
      input.value = profileValues[field.name] || '';
      input.setAttribute('autocomplete', 'off');

      wrap.appendChild(label);
      wrap.appendChild(input);
      roleFields.appendChild(wrap);
    });
  };

  /* ---- mode ---- */
  const syncMode = () => {
    const isSignup = mode === 'signup';
    $$('.auth-tab').forEach((tab) => tab.setAttribute('aria-selected', String(tab.dataset.mode === mode)));
    nameField.hidden = !isSignup;
    roleField.hidden = !isSignup;
    confirmField.hidden = !isSignup;
    nameInput.required = isSignup;
    confirmInput.required = isSignup;
    passInput.setAttribute('autocomplete', isSignup ? 'new-password' : 'current-password');
    heading.textContent = t(isSignup ? 'titleSignup' : 'titleLogin');
    sub.textContent = t(isSignup ? 'subSignup' : 'subLogin');
    submitBtn.textContent = t(isSignup ? 'submitSignup' : 'submitLogin');
    switchText.textContent = t(isSignup ? 'switchPromptSignup' : 'switchPromptLogin');
    switchBtn.textContent = t(isSignup ? 'switchLogin' : 'switchSignup');
    if (!isSignup) {
      roleBlock.hidden = true;
    } else {
      renderRoleFields();
    }
    document.title = t(isSignup ? 'pageTitleSignup' : 'pageTitleLogin');
    clearError();
  };

  const setMode = (next, focus) => {
    mode = next === 'signup' ? 'signup' : 'login';
    syncMode();
    if (focus) {
      const target = mode === 'signup' ? nameInput : emailInput;
      setTimeout(() => target.focus(), 40);
    }
  };

  $$('.auth-tab').forEach((tab) => tab.addEventListener('click', () => setMode(tab.dataset.mode, true)));
  switchBtn.addEventListener('click', () => setMode(mode === 'login' ? 'signup' : 'login', true));

  roleSelect.addEventListener('change', () => { renderRoleFields(); clearError(); });

  /* ---- password eye ---- */
  eyeBtn.addEventListener('click', () => {
    const revealed = passInput.type === 'text';
    passInput.type = revealed ? 'password' : 'text';
    eyeBtn.setAttribute('aria-pressed', String(!revealed));
    eyeBtn.setAttribute('aria-label', t(revealed ? 'eyeShow' : 'eyeHide'));
  });

  /* ---- signed-in banner ---- */
  const renderSignedIn = () => {
    const session = UQ.getSession();
    if (!session) {
      signedIn.hidden = true;
      return;
    }
    signedIn.hidden = false;
    $('#signedInName').textContent = session.name || session.email || '—';
  };
  $('#signOutBtn').addEventListener('click', () => {
    UQ.clearSession();
    renderSignedIn();
  });

  /* ---- submit ---- */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();

    const email = (emailInput.value || '').trim().toLowerCase();
    const password = passInput.value || '';
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

    if (!validEmail) return setError('errEmail');
    if (password.length < 8) return setError('errPass');

    const users = UQ.getUsers();

    if (mode === 'signup') {
      const name = (nameInput.value || '').trim();
      const roleKey = roleSelect.value;
      if (name.length < 2) return setError('errName');
      if (!roleKey) return setError('errRole');

      const role = UQ.roleByKey(roleKey);
      const profile = {};
      $$('input', roleFields).forEach((input) => { profile[input.dataset.field] = input.value.trim(); });

      const missing = role.fields.find((f) => f.required && !profile[f.name]);
      if (missing) return setError('errField', missing.name);

      if (confirmInput.value !== password) return setError('errConfirm');
      if (users.some((u) => u.email === email)) return setError('errExists');

      submitBtn.disabled = true;
      const salt = UQ.randomSalt();
      const hash = await UQ.hashPassword(password, salt);
      const user = {
        id: Date.now().toString(36),
        name,
        email,
        role: roleKey,
        profile,
        salt,
        hash,
        createdAt: new Date().toISOString(),
      };

      /* the account lives in MongoDB; localStorage keeps a cache */
      const remote = await UQ.dbRegister(user);
      submitBtn.disabled = false;
      if (remote && remote.error === 'exists') return setError('errExists');

      if (remote && remote.ok) {
        users.push(Object.assign({}, user, remote.user || {}));
        UQ.saveUsers(users);
      } else {
        /* The database refused or could not be reached: do not create a
           browser-only account, which the admin panel and other devices
           could never see or manage. */
        return setError('errDbOff');
      }
      /* A new account is saved as "pending". An administrator must approve
         it, so no session is opened and the user stays on this page. */
      UQ.clearSession();
      mode = 'login';
      syncMode();
      if (location.search) history.replaceState(null, '', location.pathname);
      emailInput.value = email;
      passInput.value = '';
      confirmInput.value = '';
      setNotice('okPending');
      return;
    }

    /* MongoDB first: the same account works on every device */
    submitBtn.disabled = true;
    const remote = await UQ.dbLookup(email);
    submitBtn.disabled = false;
    const dbDown = !remote || remote.error === 'network' || remote.error === 'bad_response' ||
      (remote && remote.status >= 500);
    if (remote && remote.ok && remote.salt) {
      if (remote.blocked) { submitBtn.disabled = false; return setError('errBlocked'); }
      if (remote.status === 'pending') { submitBtn.disabled = false; return setError('errPending'); }
      if (remote.status === 'rejected') { submitBtn.disabled = false; return setError('errRejected'); }
      if (remote.trial && !remote.trial.active) { submitBtn.disabled = false; return setError('errTrial'); }
      const hash = await UQ.hashPassword(password, remote.salt);
      const login = await UQ.dbLogin(email, hash);
      submitBtn.disabled = false;
      if (login && login.error === 'blocked') return setError('errBlocked');
      if (login && login.error === 'pending') return setError('errPending');
      if (login && login.error === 'rejected') return setError('errRejected');
      if (login && login.error === 'trial_expired') return setError('errTrial');
      if (!login || !login.ok || !login.user) return setError('errCreds');

      const cache = users.filter((u) => u.email !== email);
      cache.push(Object.assign({ salt: remote.salt, hash }, login.user));
      UQ.saveUsers(cache);
      UQ.setSession({
        name: login.user.name || email,
        email,
        role: login.user.role || '',
        profile: login.user.profile || {},
        ts: Date.now(),
      });
      location.assign('index.html');
      return;
    }

    const user = users.find((u) => u.email === email);
    if (!user) return setError(dbDown ? 'errDbOff' : 'errCreds');
    if (user.blocked) return setError('errBlocked');
    if ((user.status || 'approved') === 'pending') return setError('errPending');
    if (user.status === 'rejected') return setError('errRejected');

    const hash = await UQ.hashPassword(password, user.salt);
    submitBtn.disabled = false;
    if (hash !== user.hash) return setError('errCreds');

    UQ.setSession({
      name: user.name,
      email: user.email,
      role: user.role || '',
      profile: user.profile || {},
      ts: Date.now(),
    });
    location.assign('index.html');
  });

  /* ---- language toggle ---- */
  $('#langBtn').addEventListener('click', () => {
    lang = lang === 'ar' ? 'en' : lang === 'en' ? 'fr' : 'ar';
    writeLS(LANG_KEY, lang);
    applyI18n();
    renderRoleOptions();
    syncMode();
    renderSignedIn();
    const revealed = passInput.type === 'text';
    eyeBtn.setAttribute('aria-label', t(revealed ? 'eyeHide' : 'eyeShow'));
    if (noticeState) setNotice(noticeState.key);
    else if (errorState) setError(errorState.key, errorState.fieldName);
  });

  /* ---- init ---- */
  applyI18n();
  renderRoleOptions();
  syncMode();
  renderSignedIn();
  if (mode === 'signup') setTimeout(() => nameInput.focus(), 80);
  else setTimeout(() => emailInput.focus(), 80);
})();
