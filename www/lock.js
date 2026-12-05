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
    face: '<svg viewBox="0 0 24 24"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M9 9.5v1M15 9.5v1M12 9.5v3.5h-1"/><path d="M9 15.5c1.6 1.4 4.4 1.4 6 0"/></svg>',
    finger: '<svg viewBox="0 0 24 24"><path d="M12 11v3a8 8 0 0 1-1.5 4.7"/><path d="M8.5 9.5A3.5 3.5 0 0 1 15.5 10v2.5a12 12 0 0 1-.8 4.3"/><path d="M6 13v-2.5a6 6 0 0 1 10.5-4"/><path d="M18 11v1.5a15 15 0 0 1-.6 4.3"/><path d="M5 7.5A8.5 8.5 0 0 1 9 3.6"/></svg>',
    del: '<svg viewBox="0 0 24 24"><path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z"/><path d="m12 9 6 6M18 9l-6 6"/></svg>',
    globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>',
    help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/></svg>',
    grid: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>',
    users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.3 3-5.2 6-5.2s5.4 1.9 6 5.2z"/><circle cx="17" cy="9" r="2.5"/><path d="M16 13.8c2.6.2 4.4 1.9 5 5.2h-3"/></svg>',
    avatar: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="#DCE6F5"/><circle cx="24" cy="19" r="8" fill="#7D9CCB"/><path d="M9 41c2-7.5 8-11.5 15-11.5S37 33.5 39 41a24 24 0 0 1-30 0z" fill="#7D9CCB"/></svg>'
  };

  function userName() {
    try { var s = JSON.parse(localStorage.getItem('bank-concept-state-v5')); if (s && s.name) return s.name; } catch (e) {}
    return 'شهد';
  }

  function build() {
    el = document.createElement('div');
    el.className = 'lock';
    el.innerHTML =
      '<div class="lk-bar">' +
      '<span class="lk-pill"><button data-lk-soon="تسجيل مستخدم جديد">' + ICON.users + '</button><button data-lk-soon="الخدمات السريعة">' + ICON.grid + '</button></span>' +
      '<span class="lk-pill"><button data-lk-soon="المساعدة">' + ICON.help + '</button><button data-lk-soon="English">' + ICON.globe + '</button></span>' +
      '</div>' +
      '<div class="lk-av">' + ICON.avatar + '</div>' +
      '<p class="lk-hi">أهلاً بك</p><h1 class="lk-name">' + userName() + '</h1>' +
      '<div class="lk-dots" id="lk-dots">' + new Array(LEN + 1).join('<i></i>') + '</div>' +
      '<p class="lk-msg" id="lk-msg"></p>' +
      '<button class="lk-forgot" data-lk-soon="استعادة رمز الدخول">نسيت رمز الدخول السريع؟</button>' +
      '<div class="lk-pad" id="lk-pad">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button data-k="' + n + '">' + n + '</button>'; }).join('') +
      '<button data-k="bio" class="lk-ico lk-bio" id="lk-mini" aria-label="الدخول بالوجه">' + ICON.face + '</button><button data-k="0">0</button>' +
      '<button data-k="del" class="lk-ico" aria-label="حذف">' + ICON.del + '</button></div>' +
      '<p class="lk-hint">رمز الدخول التجريبي: 12345</p>' +
      '<p class="lk-disc">🧪 نسخة للعرض لفريق التقنية<br>⚠️ تطبيق لغرض التجربة والتطوير فقط — ليس تطبيقاً رسمياً لأي بنك</p>';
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
      if (native) { msg('الدخول بالوجه غير متاح — استخدم رمز الدخول', true); return; }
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
    if (Bio) setTimeout(bio, 350); // نافذة الوجه تفتح تلقائياً
  }
  window.appLock = lock;

  build();

  if (Bio) {
    Bio.isAvailable({ useFallback: false }).then(function (r) {
      if (!r || !r.isAvailable) { Bio = null; el.querySelector('#lk-mini').style.visibility = 'hidden'; return; }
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
