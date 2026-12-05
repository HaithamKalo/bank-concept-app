/* شاشة الدخول: التعرف على الوجه / البصمة عبر BiometricPrompt، مع رمز مرور احتياطي.
   تظهر عند فتح التطبيق، وعند الرجوع له بعد أكثر من دقيقة في الخلفية. */
(function () {
  'use strict';
  var Cap = window.Capacitor;
  var native = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
  var Bio = native && Cap.Plugins && Cap.Plugins.NativeBiometric;
  var DEMO_PIN = '1234';
  var RELOCK_MS = 60000;

  var el, pin = '', busy = false, kind = 'face', pausedAt = 0;

  var ICON = {
    face: '<svg viewBox="0 0 24 24"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M9 9.5v1M15 9.5v1M12 9.5v3.5h-1"/><path d="M9 15.5c1.6 1.4 4.4 1.4 6 0"/></svg>',
    finger: '<svg viewBox="0 0 24 24"><path d="M12 11v3a8 8 0 0 1-1.5 4.7"/><path d="M8.5 9.5A3.5 3.5 0 0 1 15.5 10v2.5a12 12 0 0 1-.8 4.3"/><path d="M6 13v-2.5a6 6 0 0 1 10.5-4"/><path d="M18 11v1.5a15 15 0 0 1-.6 4.3"/><path d="M5 7.5A8.5 8.5 0 0 1 9 3.6"/></svg>',
    del: '<svg viewBox="0 0 24 24"><path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z"/><path d="m12 9 6 6M18 9l-6 6"/></svg>'
  };

  function build() {
    el = document.createElement('div');
    el.className = 'lock';
    el.innerHTML =
      '<div class="lk-top"><div class="lk-logo"><svg viewBox="0 0 24 24"><path d="M12 3 4 7v5c0 5 3.5 8 8 9 4.5-1 8-4 8-9V7z"/><path d="m9 12 2 2 4-4"/></svg></div>' +
      '<div class="demo-tag">🧪 نسخة للعرض لفريق التقنية</div><h1>مرحباً هيثم</h1><p id="lk-msg">سجّل دخولك للمتابعة</p></div>' +
      '<button class="lk-bio" id="lk-bio"><span class="lk-ring">' + ICON.face + '</span><b id="lk-bio-t">الدخول بالتعرف على الوجه</b></button>' +
      '<div class="lk-dots" id="lk-dots"><i></i><i></i><i></i><i></i></div>' +
      '<div class="lk-pad" id="lk-pad">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button data-k="' + n + '">' + n + '</button>'; }).join('') +
      '<button data-k="bio" class="lk-mini" id="lk-mini">' + ICON.face + '</button><button data-k="0">0</button><button data-k="del" class="lk-mini">' + ICON.del + '</button></div>' +
      '<p class="lk-hint">رمز المرور التجريبي: 1234</p>' +
      '<p class="lk-disc">⚠️ تطبيق لغرض التجربة والتطوير فقط — ليس تطبيقاً رسمياً لأي بنك</p>';
    document.body.appendChild(el);

    el.querySelector('#lk-bio').addEventListener('click', bio);
    el.querySelector('#lk-pad').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || busy) return;
      var k = b.dataset.k;
      if (k === 'bio') return bio();
      if (k === 'del') pin = pin.slice(0, -1);
      else if (pin.length < 4) pin += k;
      dots();
      if (pin.length === 4) setTimeout(checkPin, 120);
    });
  }

  function dots(state) {
    var d = el.querySelector('#lk-dots');
    d.className = 'lk-dots' + (state ? ' ' + state : '');
    Array.prototype.forEach.call(d.children, function (i, idx) { i.classList.toggle('on', idx < pin.length); });
  }

  function msg(t, bad) { var m = el.querySelector('#lk-msg'); m.textContent = t; m.classList.toggle('bad', !!bad); }

  function checkPin() {
    if (pin === DEMO_PIN) return unlock();
    dots('shake'); msg('رمز المرور غير صحيح', true);
    if (navigator.vibrate) navigator.vibrate(120);
    setTimeout(function () { pin = ''; dots(); }, 450);
  }

  function setKind(k) {
    kind = k;
    el.querySelector('#lk-bio .lk-ring').innerHTML = ICON[k];
    el.querySelector('#lk-mini').innerHTML = ICON[k];
    el.querySelector('#lk-bio-t').textContent = k === 'face' ? 'الدخول بالتعرف على الوجه' : 'الدخول بالبصمة';
  }

  function bio() {
    if (busy) return;
    var ring = el.querySelector('.lk-ring');
    if (!Bio) {
      // خارج التطبيق (متصفح) أو نسخة APK قديمة بدون الإضافة: محاكاة للعرض فقط
      if (native) { msg('حدّث التطبيق (APK جديد) لتفعيل الدخول بالوجه — استخدم الرمز', true); return; }
      busy = true; ring.classList.add('scan'); msg('جاري التحقق…');
      setTimeout(function () { busy = false; unlock(); }, 1100);
      return;
    }
    busy = true; ring.classList.add('scan'); msg('انظر إلى الجوال…');
    Bio.verifyIdentity({
      title: 'تسجيل الدخول',
      subtitle: 'نموذج بنكي — تجريبي',
      description: 'استخدم وجهك أو بصمتك للدخول',
      negativeButtonText: 'استخدم الرمز',
      maxAttempts: 3
    }).then(function () {
      busy = false; unlock();
    }).catch(function (e) {
      busy = false; ring.classList.remove('scan');
      var code = e && (e.code || e.errorCode);
      msg(String(code) === '16' ? 'أدخل رمز المرور' : 'تعذّر التحقق — أدخل رمز المرور', String(code) !== '16');
    });
  }

  function unlock() {
    el.querySelector('.lk-ring').classList.remove('scan');
    el.querySelector('.lk-ring').classList.add('ok');
    msg('تم التحقق ✓');
    setTimeout(function () {
      el.classList.add('out');
      setTimeout(function () { el.hidden = true; el.classList.remove('out'); }, 280);
    }, 250);
  }

  function lock() {
    pin = ''; dots(); msg('سجّل دخولك للمتابعة');
    var r = el.querySelector('.lk-ring'); r.classList.remove('ok', 'scan');
    el.hidden = false;
    if (Bio) setTimeout(bio, 350); // يفتح نافذة الوجه تلقائياً
  }
  window.appLock = lock;

  build();

  if (Bio) {
    Bio.isAvailable({ useFallback: false }).then(function (r) {
      if (!r || !r.isAvailable) { Bio = null; el.querySelector('#lk-bio').hidden = true; el.querySelector('#lk-mini').style.visibility = 'hidden'; msg('أدخل رمز المرور'); return; }
      setKind(r.biometryType === 3 || r.biometryType === 1 ? 'finger' : 'face');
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
