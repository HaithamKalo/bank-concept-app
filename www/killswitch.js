/* يعرض شاشة إيقاف تملأ الشاشة وتمنع أي استخدام عندما يكون APP_DISABLED = true.
   يُحدّث عن بُعد عبر OTA: عند إعادة التفعيل يُضبط APP_DISABLED = false. */
(function () {
  'use strict';
  function show() {
    if (document.getElementById('kill')) return;
    var o = document.createElement('div');
    o.id = 'kill';
    o.setAttribute('style', [
      'position:fixed', 'inset:0', 'z-index:2147483647',
      'background:#0E1116', 'color:#F3F5F9',
      'display:flex', 'flex-direction:column', 'align-items:center', 'justify-content:center',
      'text-align:center', 'padding:40px 30px', 'gap:18px',
      'font-family:"IBM Plex Sans Arabic",system-ui,sans-serif',
      'direction:rtl', '-webkit-user-select:none', 'user-select:none'
    ].join(';'));
    o.innerHTML =
      '<div style="width:92px;height:92px;border-radius:28px;background:rgba(255,255,255,.06);display:grid;place-items:center">' +
      '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#9AA3B2" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M6.5 6.5l11 11"/></svg></div>' +
      '<h1 style="font-size:21px;font-weight:700;margin:0">' + (window.APP_DISABLED_TITLE || 'تم إيقاف التطبيق بشكل نهائي') + '</h1>' +
      '<p style="font-size:14px;line-height:1.9;color:#9AA3B2;max-width:300px;margin:0">' + (window.APP_DISABLED_NOTE || '') + '</p>';
    document.body.appendChild(o);
    o.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
  }

  function apply() {
    if (!window.APP_DISABLED) return;
    if (document.body) show();
    else document.addEventListener('DOMContentLoaded', show);
    // امنع القفل/الواجهة من الظهور تحتها
    try { document.documentElement.style.overflow = 'hidden'; } catch (e) {}
  }

  apply();

  // لو وصل تحديث OTA وأعاد التفعيل، تُزال الشاشة عند إعادة التشغيل تلقائياً.
  var Cap = window.Capacitor;
  if (Cap && Cap.Plugins && Cap.Plugins.App) {
    Cap.Plugins.App.addListener('resume', function () {
      if (window.APP_DISABLED && !document.getElementById('kill')) show();
    });
  }
})();
