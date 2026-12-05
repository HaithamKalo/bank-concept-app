/* تحديثات OTA ذاتية الاستضافة عبر GitHub Releases — بدون Expo وبدون خدمة خارجية.
   1) عند كل تشغيل أو رجوع للتطبيق: نقرأ update.json من آخر Release.
   2) إذا الإصدار أحدث: ننزّل bundle.zip ونجهّزه.
   3) يتطبّق فوراً لو ضغط المستخدم «حدّث الآن»، أو تلقائياً أول ما يطلع من التطبيق. */
(function () {
  'use strict';
  var Cap = window.Capacitor;
  var U = Cap && Cap.Plugins && Cap.Plugins.CapacitorUpdater;
  if (!U || !Cap.isNativePlatform || !Cap.isNativePlatform()) return;

  // لازم خلال 10 ثواني، وإلا يرجع التطبيق تلقائياً للنسخة السابقة السليمة
  U.notifyAppReady().catch(function () {});

  var busy = false;

  function newer(a, b) {
    var x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
    for (var i = 0; i < Math.max(x.length, y.length); i++) {
      if ((x[i] || 0) > (y[i] || 0)) return true;
      if ((x[i] || 0) < (y[i] || 0)) return false;
    }
    return false;
  }

  function check(manual) {
    if (busy || !window.OTA_MANIFEST_URL) { if (manual && !window.OTA_MANIFEST_URL) window.appToast('التحديثات غير مفعّلة في هذه النسخة'); return; }
    busy = true;
    if (manual) window.appToast('⏳ جاري البحث عن تحديث…');
    fetch(window.OTA_MANIFEST_URL + '?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (m) {
        if (!m || !m.version || !m.url || !m.checksum || !newer(m.version, window.APP_VERSION)) {
          if (manual) window.appToast('✅ عندك آخر إصدار (v' + window.APP_VERSION + ')');
          return;
        }
        return U.list().then(function (res) {
          var have = (res.bundles || []).filter(function (b) { return b.version === m.version && b.status !== 'error'; })[0];
          return have || U.download({ url: m.url, version: m.version, checksum: m.checksum });
        }).then(function (bundle) {
          console.log('OTA: downloaded ' + m.version + ' id=' + bundle.id);
          return U.next({ id: bundle.id }).then(function () {
            console.log('OTA: next set to ' + m.version);
            window.appToast('🆕 تحديث جديد جاهز (v' + m.version + ')<button id="ota-now">حدّث الآن</button>', 0);
            var b = document.getElementById('ota-now');
            if (b) b.onclick = function () { U.set({ id: bundle.id }); };
          });
        });
      })
      .catch(function (e) {
        if (manual) window.appToast('تعذّر الاتصال بخادم التحديثات');
        console.warn('OTA: check failed, retrying in 20s', e && (e.message || e));
        setTimeout(function () { check(false); }, 20000);
      })
      .then(function () { busy = false; });
  }

  window.otaCheck = check;
  check(false);
  setInterval(function () { check(false); }, 5 * 60 * 1000); // كل 5 دقائق والتطبيق مفتوح
  if (Cap.Plugins.App) {
    Cap.Plugins.App.addListener('resume', function () { check(false); });
  }
})();
