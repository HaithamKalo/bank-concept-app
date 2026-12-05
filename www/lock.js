/* شاشة الدخول: رمز دخول سريع من 5 أرقام + التعرف على الوجه / البصمة عبر BiometricPrompt.
   تظهر عند فتح التطبيق، وعند الرجوع له بعد أكثر من دقيقة في الخلفية. */
(function () {
  'use strict';
  var Cap = window.Capacitor;
  var native = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
  var Bio = native && Cap.Plugins && Cap.Plugins.NativeBiometric;
  var DEMO_PIN = '12345';
  var LEN = 5;
  var RELOCK_MS = 60000;

  var el, pin = '', busy = false, pausedAt = 0;

  var ICON = {
    faceid: '<svg viewBox="0 0 24 24"><path d="M4 8V5.6A1.6 1.6 0 0 1 5.6 4H8M16 4h2.4A1.6 1.6 0 0 1 20 5.6V8M20 16v2.4a1.6 1.6 0 0 1-1.6 1.6H16M8 20H5.6A1.6 1.6 0 0 1 4 18.4V16"/><path d="M9 9v1.4M15 9v1.4M12 9.2v3.6h-1"/><path d="M9.4 15.4c1.5 1.2 3.7 1.2 5.2 0"/></svg>',
    finger: '<svg viewBox="0 0 24 24"><path d="M12 11v3a8 8 0 0 1-1.5 4.7"/><path d="M8.5 9.5A3.5 3.5 0 0 1 15.5 10v2.5a12 12 0 0 1-.8 4.3"/><path d="M6 13v-2.5a6 6 0 0 1 10.5-4"/><path d="M18 11v1.5a15 15 0 0 1-.6 4.3"/><path d="M5 7.5A8.5 8.5 0 0 1 9 3.6"/></svg>',
    del: '<svg viewBox="0 0 24 24"><path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z"/><path d="m12 9 6 6M18 9l-6 6"/></svg>',
    globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>',
    warn: '<svg viewBox="0 0 24 24"><path d="M10.3 4.2 2.6 17.6A2 2 0 0 0 4.3 20.6h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4M12 17h.01"/></svg>',
    grid: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>',
    users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.3 3-5.2 6-5.2s5.4 1.9 6 5.2z"/><circle cx="17" cy="9" r="2.5"/><path d="M16 13.8c2.6.2 4.4 1.9 5 5.2h-3"/></svg>',
    avatar: '<svg viewBox="0 0 48 48"><defs><clipPath id="c"><circle cx="24" cy="24" r="24"/></clipPath></defs><g clip-path="url(#c)"><rect width="48" height="48" fill="#D9E4F2"/><path d="M14 48v-3c0-5 4.5-8 10-8s10 3 10 8v3z" fill="#4C7DBE"/><path d="M18 30h12v8a6 6 0 0 1-12 0z" fill="#F0C9A8"/><path d="M15 20c0-6 4-9.5 9-9.5s9 3.5 9 9.5c0 5-3 9-9 9s-9-4-9-9z" fill="#F0C9A8"/><path d="M15 21c-.5-7 3.5-11 9-11s9.5 4 9 11c-1-3-2.3-4.6-3.5-5.4-2 .9-9 1.2-11 .2-1 .7-2.5 2-3.5 5.2z" fill="#5A3B22"/><path d="M15.5 20.5c-.4 3 .6 6 2.3 8.2.6-2.4.4-5.3-.3-7.8zM32.5 20.5c.4 3-.6 6-2.3 8.2-.6-2.4-.4-5.3.3-7.8z" fill="#5A3B22"/><path d="M18 31c1.5 2 10.5 2 12 0v2.5c-2 1.8-10 1.8-12 0z" fill="#5A3B22"/></g></svg>'
  };

  function userName() {
    try { var s = JSON.parse(localStorage.getItem('bank-concept-state-v6')); if (s && s.fullName) return s.fullName; } catch (e) {}
    return 'شهد محمد عبدالله الزهراني';
  }

  function build() {
    el = document.createElement('div');
    el.className = 'lock';
    el.innerHTML =
      '<div class="lk-bar">' +
      '<span class="lk-pill"><button data-lk-soon="تسجيل مستخدم جديد">' + ICON.users + '</button><button data-lk-soon="الخدمات السريعة">' + ICON.grid + '</button></span>' +
      '<span class="lk-pill"><button data-lk-soon="تنبيهات">' + ICON.warn + '</button><button data-lk-soon="English">' + ICON.globe + '</button></span>' +
      '</div>' +
      '<div class="lk-av">' + ICON.avatar + '</div>' +
      '<p class="lk-hi">أهلاً بك</p><h1 class="lk-name">' + userName() + '</h1>' +
      '<div class="lk-dots" id="lk-dots">' + new Array(LEN + 1).join('<i></i>') + '</div>' +
      '<p class="lk-msg" id="lk-msg"></p>' +
      '<button class="lk-forgot" data-lk-soon="استعادة رمز الدخول">نسيت رمز الدخول السريع؟</button>' +
      '<div class="lk-pad" id="lk-pad">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button data-k="' + n + '">' + n + '</button>'; }).join('') +
      '<button data-k="bio" class="lk-ico lk-bio" id="lk-mini" aria-label="الدخول بالتعرف على الوجه">' + ICON.faceid + '</button><button data-k="0">0</button>' +
      '<button data-k="del" class="lk-ico" aria-label="حذف">' + ICON.del + '</button></div>' +
      '';
    document.body.appendChild(el);

    el.addEventListener('click', function (e) {
      var s = e.target.closest('[data-lk-soon]');
      if (s && window.appToast) window.appToast('🧪 «' + s.dataset.lkSoon + '» — متاحة في النسخة الكاملة');
    });
    el.querySelector('#lk-pad').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || busy) return;
      var k = b.dataset.k;
      if (k === 'bio') return bio();
      if (k === 'del') pin = pin.slice(0, -1);
      else if (pin.length < LEN) pin += k;
      msg('');
      dots();
      if (pin.length === LEN) setTimeout(checkPin, 120);
    });
  }

  function dots(state) {
    var d = el.querySelector('#lk-dots');
    d.className = 'lk-dots' + (state ? ' ' + state : '');
    Array.prototype.forEach.call(d.children, function (i, idx) { i.classList.toggle('on', idx < pin.length); });
  }

  function msg(t, bad) { var m = el.querySelector('#lk-msg'); m.textContent = t || ''; m.classList.toggle('bad', !!bad); }

  function checkPin() {
    if (pin === DEMO_PIN) return unlock();
    dots('shake'); msg('رمز الدخول غير صحيح', true);
    if (navigator.vibrate) navigator.vibrate(120);
    setTimeout(function () { pin = ''; dots(); }, 450);
  }

  function bio() {
    if (busy) return;
    var b = el.querySelector('#lk-mini');
    if (!Bio) {
      if (native) { msg('استخدم رمز الدخول السريع', false); return; }
      busy = true; b.classList.add('scan'); msg('جاري التحقق…');
      setTimeout(function () { busy = false; b.classList.remove('scan'); unlock(); }, 900);
      return;
    }
    busy = true; b.classList.add('scan'); msg('');
    Bio.verifyIdentity({
      title: 'تسجيل الدخول',
      subtitle: 'نموذج بنكي — تجريبي',
      description: 'استخدم وجهك أو بصمتك للدخول',
      negativeButtonText: 'استخدم الرمز',
      maxAttempts: 3
    }).then(function () {
      busy = false; b.classList.remove('scan'); unlock();
    }).catch(function (e) {
      busy = false; b.classList.remove('scan');
      var code = String(e && (e.code || e.errorCode));
      if (code !== '16') msg('تعذّر التحقق — أدخل رمز الدخول', true);
    });
  }

  function unlock() {
    pin = new Array(LEN + 1).join('•'); dots('ok'); msg('');
    setTimeout(function () {
      el.classList.add('out');
      setTimeout(function () { el.hidden = true; el.classList.remove('out'); }, 260);
    }, 180);
  }

  function lock() {
    pin = ''; dots(); msg('');
    el.querySelector('.lk-name').textContent = userName();
    el.hidden = false;
  }
  window.appLock = lock;

  build();

  if (Bio) {
    Bio.isAvailable({ useFallback: false }).then(function (r) {
      if (!r || !r.isAvailable) { Bio = null; return; }
      if (r.biometryType === 3 || r.biometryType === 1) el.querySelector('#lk-mini').innerHTML = ICON.finger;
    }).catch(function () {}).then(lock);
  } else {
    lock();
  }

  if (native && Cap.Plugins.App) {
    Cap.Plugins.App.addListener('pause', function () { if (!busy) pausedAt = Date.now(); });
    Cap.Plugins.App.addListener('resume', function () {
      if (!busy && el.hidden && pausedAt && Date.now() - pausedAt > RELOCK_MS) lock();
      pausedAt = 0;
    });
  }
})();
