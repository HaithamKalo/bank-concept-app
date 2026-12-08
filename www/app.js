/* نموذج بنكي — نسخة للعرض لفريق التقنية. تطبيق لغرض التجربة والتطوير، كل البيانات تجريبية ومحفوظة على الجهاز فقط. */
(function () {
  'use strict';

  // ---------- data ----------
  var KEY = 'bank-concept-state-v8';
  var COLORS = ['#2f5d8a', '#7a4b8a', '#8a6a2f', '#2f8a6a', '#4d3a33'];

  function seed() {
    return {
      name: 'شهد',
      fullName: 'شهد محمد عواض الزهراني',
      points: 373,
      hide: false,
      accounts: [
        { id: 'cur', name: 'جاري', no: '4821', balance: 8212644.64 }
      ],
      card: { last4: '2290', balance: 0, frozen: false, show: false },
      txns: [
        { t: 'تحويل وارد', d: '****** · ١٨ نوفمبر', a: 8000000, e: '↙️' },
        { t: 'سوبرماركت', d: '١٩ نوفمبر', a: -1312.75, e: '🛒' },
        { t: 'مطعم', d: '٢١ نوفمبر', a: -450, e: '🍽️' },
        { t: 'محطة وقود', d: '٢٣ نوفمبر', a: -120, e: '⛽' },
        { t: 'إيداع أرباح', d: '٢٥ نوفمبر', a: 12500, e: '💼' },
        { t: 'تحويل إلى محمد', d: '٢٨ نوفمبر', a: -2000, e: '↗️' },
        { t: 'فاتورة الكهرباء', d: '١ ديسمبر', a: -287.40, e: '⚡' },
        { t: 'فاتورة الجوال', d: '٣ ديسمبر', a: -315, e: '📱' },
        { t: 'مشتريات أونلاين', d: '٥ ديسمبر', a: -899, e: '🛍️' },
        { t: 'سحب صراف آلي', d: '٧ ديسمبر', a: -5000, e: '🏧' }
      ],
      bens: [
        { n: 'محمد', i: 'م', c: COLORS[0], iban: 'SA•• •••• 3108' },
        { n: 'عبدالله', i: 'ع', c: COLORS[1], iban: 'SA•• •••• 7742' },
        { n: 'سلطان', i: 'س', c: COLORS[2], iban: 'SA•• •••• 0915' },
        { n: 'فهد', i: 'ف', c: COLORS[3], iban: 'SA•• •••• 5560' },
        { n: 'خالد', i: 'خ', c: COLORS[4], iban: 'SA•• •••• 2281' }
      ],
      bills: [
        { id: 'b1', n: 'فاتورة الكهرباء', e: '⚡', a: 1287.4, paid: false },
        { id: 'b2', n: 'فاتورة الجوال', e: '📱', a: 315, paid: false },
        { id: 'b3', n: 'فاتورة المياه', e: '💧', a: 164.2, paid: true }
      ]
    };
  }

  var S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch (e) { S = seed(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  // ---------- helpers ----------
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function money(n) { return Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function amt(n, cls) {
    if (S.hide) return '<span class="' + (cls || '') + ' am">••••••</span>';
    var p = money(n).split('.');
    return '<span class="' + (cls || '') + ' am"><span class="cur">ر.س</span><span class="n">' + p[0] + '<small>.' + p[1] + '</small></span></span>';
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function total() { return S.accounts.reduce(function (s, a) { return s + a.balance; }, 0) + S.card.balance; }
  function acc(id) { return S.accounts.filter(function (a) { return a.id === id; })[0]; }
  function today() { return new Date().toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long' }); }

  var I = {
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
    headset: '<svg viewBox="0 0 24 24"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="2"/><rect x="17" y="13" width="4" height="6" rx="2"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeoff: '<svg viewBox="0 0 24 24"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
    chart: '<svg viewBox="0 0 24 24"><path d="M5 20V10M10 20V4M15 20v-8M20 20v-5"/></svg>',
    chev: '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
    fwd: '<svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 12 5 5L20 7"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    topup: '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="15" height="11" rx="2"/><circle cx="9.5" cy="11.5" r="2.2"/><path d="M19 14v6M16 17h6"/></svg>',
    sliders: '<svg viewBox="0 0 24 24"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
    logo: '<svg viewBox="0 0 24 24"><path d="M12 3 4 7v5c0 5 3.5 8 8 9 4.5-1 8-4 8-9V7z"/><path d="M12 10v6M9.5 12.5 12 10l2.5 2.5"/></svg>'
  };

  function back(title) {
    return '<div class="ptitle"><button class="ib" data-back>' + I.back + '</button><h2>' + esc(title) + '</h2></div>';
  }
  function disclaimer() {
    return '<p class="disc">🧪 نسخة للعرض لفريق التقنية<br>⚠️ هذا التطبيق نموذج لغرض التجربة والتطوير فقط، وليس تطبيقاً رسمياً لأي بنك.<br>جميع الأسماء والأرقام والأرصدة بيانات تجريبية.<span class="ver">v' + esc(window.APP_VERSION || '') + ' · KALO</span></p>';
  }
  function txnRow(t) {
    return '<div class="row"><div class="ic">' + t.e + '</div><div class="t"><b>' + esc(t.t) + '</b><small>' + esc(t.d) + '</small></div>' +
      '<div class="v ' + (t.a > 0 ? 'pos' : '') + '">' + (t.a > 0 ? '+' : '') + money(t.a) + '<small>ر.س</small></div></div>';
  }
  function madaMark() {
    return '<span class="mada"><i><b style="background:#3aa3dd"></b><b style="background:#84bd3e"></b></i><span>مدى<em>mada</em></span></span>';
  }
  function linkCard(title, link) {
    return '<div class="hc link"><b class="hc-t">' + title + '</b><div class="banks"><span class="more">+5</span><span style="background:#e8e3d8;color:#6b1f1f">ب</span><span style="background:#f2e6c9;color:#c0392b">ر</span><span style="background:#fff;color:#4a1010">ع</span></div>' +
      '<button class="hc-a" data-soon="' + esc(link) + '">' + link + '</button></div>';
  }
  function cardHtml(c) {
    return '<div class="hc vcard' + (c.frozen ? ' frozen' : '') + '"><div class="vc-top"><div><b>البطاقة الرقمية</b><small>' + (c.show ? '4532 7810 3365 ' + c.last4 : c.last4) + '</small></div><span class="visa">VISA</span></div>' +
      '<div class="vc-bot"><div><small>الرصيد المتوفر</small>' + amt(c.balance, 'vc-v') + '</div><button class="vc-btn" data-topup>' + I.topup + '</button></div>' +
      (c.frozen ? '<div class="fz">🔒 البطاقة مجمّدة</div>' : '') + '</div>';
  }

  // ---------- screens ----------
  var R = {};
  var openTx = false;

  R.home = function () {
    var cur = acc('cur');
    var stories = [
      ['الشيك الرقمي', '#3b5bdb', '<svg viewBox="0 0 40 40"><rect x="7" y="11" width="26" height="18" rx="3" fill="#fff" stroke="#3b5bdb" stroke-width="2.4"/><path d="M12 24c2-1 3-3 5-4" stroke="#e03131" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>'],
      ['الجنيه', '#9b6fb0', '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#c9a5d6"/><circle cx="20" cy="20" r="11.5" fill="none" stroke="#8d5fa3" stroke-width="1.4" stroke-dasharray="2 2"/><path d="M14 20h12M20 14v12" stroke="#8d5fa3" stroke-width="1.4"/></svg>'],
      ['ادخار بجوائز', '#2f6be0', '<svg viewBox="0 0 40 40"><rect x="10" y="17" width="20" height="14" rx="2" fill="#4c7dff"/><rect x="8" y="13" width="24" height="5" rx="1.5" fill="#6f95ff"/><path d="M20 13v18" stroke="#fff" stroke-width="2"/><path d="M20 13c-3-5-8-4-7-1s7 1 7 1 6 2 7-1-4-4-7 1" fill="none" stroke="#fff" stroke-width="1.6"/></svg>'],
      ['ذهب', '#d4a72c', '<svg viewBox="0 0 40 40"><path d="M9 28l3-6h7l3 6zM18 28l3-6h7l3 6zM13.5 21l3-6h7l3 6z" fill="#f5c24b" stroke="#c9962a" stroke-width="1"/></svg>'],
      ['مصرفية مفتوحة', '#3b5bdb', '<svg viewBox="0 0 40 40"><rect x="13" y="9" width="19" height="13" rx="2.5" fill="#4c7dff"/><rect x="8" y="18" width="19" height="13" rx="2.5" fill="#40c08a"/><circle cx="13" cy="23" r="2" fill="#fff"/><path d="M17 23h6M11 27h12" stroke="#fff" stroke-width="1.6"/></svg>']
    ];
    return '<header class="hdr">' +
      '<a class="me" href="#/services"><span class="av"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="#cfe0f7"/><circle cx="24" cy="19" r="8" fill="#6f8fc9"/><path d="M9 41c2-7.5 8-11.5 15-11.5S37 33.5 39 41a24 24 0 0 1-30 0z" fill="#6f8fc9"/></svg></span><span class="me-t"><small>نقاطك</small><b class="pts">' + S.points + '</b></span></a>' +
      '<span class="brand">' + I.logo + '</span>' +
      '<span class="pill"><button data-soon="البحث">' + I.search + '</button><button data-soon="خدمة العملاء">' + I.headset + '</button><button data-notif>' + I.bell + '<i class="dot"></i></button></span>' +
      '</header>' +

      '<div class="stories">' + stories.map(function (s) {
        return '<button data-soon="' + s[0] + '"><span class="ring" style="--rc:' + s[1] + '">' + s[2] + '</span>' + s[0] + '</button>';
      }).join('') + '</div>' +

      '<section class="bal"><button class="bal-l" data-hide>' + (S.hide ? I.eyeoff : I.eye) + '<span>الرصيد الإجمالي</span></button>' +
      amt(total(), 'bal-v') +
      '<a class="bal-b" href="#/money">' + I.chart + 'عرض الوضع المالي</a></section>' +

      '<button class="promo-g" data-soon="ادخار بجوائز"><span class="pg-i">' + I.logo + '</span><span><b>ادخار بجوائز</b>ادّخر اليوم، واربح فرصة الفوز بجوائز نقدية أو ذهب.</span></button>' +

      '<div class="sec"><h3>الحسابات</h3><a href="#/account/cur">عرض الكل</a></div>' +
      '<div class="hs">' +
      '<div class="hc hacc"><div class="acc-top"><div>' + amt(cur.balance, 'acc-v') + '<span class="acc-n">' + esc(cur.name) + ' • ' + cur.no + ' <i class="star">★</i></span></div>' + madaMark() + '</div>' +
      '<button class="acc-tx" data-tx>' + (openTx ? 'إخفاء العمليات' : 'اظهار العمليات') + '<span class="' + (openTx ? 'up' : '') + '">' + I.chev + '</span></button>' +
      (openTx ? '<div class="acc-list">' + S.txns.slice(-3).reverse().map(txnRow).join('') + '<a class="acc-all" href="#/account/cur">كل العمليات</a></div>' : '') + '</div>' +
      linkCard('المصرفية المفتوحة', 'اربط حساباتك') + '</div>' +

      '<div class="sec"><h3>البطاقات</h3><a href="#/cards">عرض الكل</a></div>' +
      '<div class="hs">' + cardHtml(S.card) + linkCard('المصرفية المفتوحة', 'اربط بطاقاتك') + '</div>' +

      '<div class="blk"><span class="chip-t">اشترِ الآن وادفع لاحقاً</span>' +
      '<div class="bnpl"><div class="bnpl-art"><span class="t1">buy now<br>pay later</span><span class="t2">اشترِ الحين<br>ادفع بعدين</span></div>' +
      '<div class="bnpl-b"><div><b>قسّط مشترياتك بسعر الكاش وبدون رسوم</b><small>تقدّم بطلبك الآن</small></div><button data-soon="اشترِ الآن وادفع لاحقاً">قدّم الآن</button></div></div></div>' +

      '<div class="blk"><span class="chip-t">الاتصالات</span><p class="blk-p">اشحن رصيد جوالك أو سدد فاتورتك بضغطة</p>' +
      '<div class="ops">' + [['#7b2ff7', 'أ'], ['#00a3e0', 'ب'], ['#e4002b', 'ج'], ['#ffb400', 'د']].map(function (o, i) {
        return '<button data-soon="شحن الجوال"><span style="background:' + o[0] + '">' + o[1] + '</span>مشغّل ' + (i + 1) + '</button>';
      }).join('') + '</div></div>' +
      disclaimer();
  };

  R.account = function (id) {
    var a = acc(id) || S.accounts[0];
    var list = a.id === 'cur' ? S.txns.slice().reverse() : [{ t: 'تحويل للادخار', d: '1 ديسمبر', a: 50000, e: '🏦' }];
    return back('حساب ' + a.name + ' • ' + a.no) +
      '<section class="bal" style="margin-top:4px"><span class="bal-l"><span>الرصيد المتاح</span></span>' + amt(a.balance, 'bal-v') + '</section>' +
      '<div class="sec"><h3>حساباتي</h3></div><div class="list">' + S.accounts.map(function (x) {
        return '<a class="row" href="#/account/' + x.id + '"><div class="ic">🏦</div><div class="t"><b>' + esc(x.name) + '</b><small>•••• ' + x.no + '</small></div><div class="v">' + money(x.balance) + '<small>ر.س</small></div></a>';
      }).join('') + '</div>' +
      '<div class="sec"><h3>العمليات</h3></div><div class="list">' + list.map(txnRow).join('') + '</div>';
  };

  R.cards = function () {
    var c = S.card;
    return back('البطاقات') + '<div class="solo">' + cardHtml(c) + '</div>' +
      '<div class="cardacts"><button data-freeze class="' + (c.frozen ? 'on' : '') + '">' + I.lock + (c.frozen ? 'فك التجميد' : 'تجميد') + '</button>' +
      '<button data-show>' + I.eye + (c.show ? 'إخفاء الرقم' : 'إظهار الرقم') + '</button>' +
      '<button data-topup>' + I.plus + 'شحن</button><button data-soon="حدود الإنفاق">' + I.sliders + 'الحدود</button></div>';
  };

  var T = { ben: 0, amt: '' };
  R.transfer = function () {
    return '<div class="ptitle"><h2>التحويل</h2></div>' +
      '<div class="ben">' + S.bens.map(function (b, i) {
        return '<button data-ben="' + i + '" class="' + (T.ben === i ? 'on' : '') + '"><span class="a" style="background:' + b.c + '">' + b.i + '</span>' + esc(b.n) + '</button>';
      }).join('') + '</div>' +
      '<div class="field"><label>إلى</label><b style="font-size:15px">' + esc(S.bens[T.ben].n) + '</b> <small style="color:var(--mu);direction:ltr;display:inline-block">' + S.bens[T.ben].iban + '</small></div>' +
      '<div class="bigamt"><input id="amt" inputmode="decimal" placeholder="0" value="' + esc(T.amt) + '"><small>ر.س · المتاح ' + money(acc('cur').balance) + '</small></div>' +
      '<div class="chips">' + [1000, 5000, 10000, 50000, 100000].map(function (v) { return '<button class="chip" data-quick="' + v + '">' + v.toLocaleString('en-US') + '</button>'; }).join('') + '</div>' +
      '<div class="field"><label>الغرض (اختياري)</label><input id="note" placeholder="مثلاً: دفعة مشروع"></div>' +
      '<button class="btn p" data-dotransfer style="margin-top:8px">تحويل فوري</button>';
  };

  R.bills = function () {
    return '<div class="ptitle"><h2>المدفوعات</h2></div><div class="list">' + S.bills.map(function (b) {
      return '<div class="row"><div class="ic">' + b.e + '</div><div class="t"><b>' + esc(b.n) + '</b><small>' + (b.paid ? 'مسددة' : 'مستحقة') + '</small></div>' +
        (b.paid ? '<span class="stt ok">مسددة ✓</span>' : '<button class="stt wt" data-paybill="' + b.id + '">سدد ' + money(b.a) + '</button>') + '</div>';
    }).join('') + '</div>';
  };

  R.money = function () {
    var cats = [['🏠', 'عقارات واستثمار', 42000, '#5B8CFF'], ['✈️', 'سفر', 18500, '#2DD4BF'], ['🍽️', 'مطاعم', 6400, '#FF6B6B'], ['🛒', 'سوبرماركت', 5200, '#F5C24B'], ['📦', 'أخرى', 3100, '#8C95A8']];
    var max = cats[0][2];
    return back('الوضع المالي') +
      '<section class="bal" style="margin-top:4px"><span class="bal-l"><span>صافي الثروة</span></span>' + amt(total(), 'bal-v') + '<span class="up-txt">▲ 8,012,500 ر.س وارد آخر ٢٠ يوم</span></section>' +
      '<div class="sec"><h3>مصاريف ديسمبر</h3></div><div class="list">' + cats.map(function (c) {
        return '<div class="row"><span class="ic">' + c[0] + '</span><div class="t"><b class="cb">' + c[1] + '<span>' + money(c[2]).replace('.00', '') + ' ر.س</span></b><div class="pb"><i style="width:' + Math.round(c[2] / max * 100) + '%;background:' + c[3] + '"></i></div></div></div>';
      }).join('') + '</div>';
  };

  R.lifestyle = function () {
    var o = [['✈️', 'خصم 15% على الطيران', 'مع بطاقتك الرقمية'], ['🏨', 'فنادق بأسعار حصرية', 'حتى 25% خصم'], ['🍽️', 'مطاعم مختارة', 'استرداد 10% نقاط'], ['🎬', 'سينما', 'تذكرة مجانية كل شهر'], ['⛽', 'وقود', 'نقاط مضاعفة']];
    return '<div class="ptitle"><h2>أسلوب حياة</h2></div><div class="list">' + o.map(function (x) {
      return '<button class="row" data-soon="' + x[1] + '"><div class="ic">' + x[0] + '</div><div class="t"><b>' + x[1] + '</b><small>' + x[2] + '</small></div><span class="go">' + I.fwd + '</span></button>';
    }).join('') + '</div>';
  };

  R.services = function () {
    var s = [['💳', 'طلب بطاقة'], ['🏠', 'تمويل عقاري'], ['🚗', 'تمويل سيارة'], ['📈', 'استثمار'], ['🥇', 'ذهب'], ['🛡️', 'تأمين'], ['✈️', 'سفر'], ['📱', 'الاتصالات'], ['🔗', 'المصرفية المفتوحة'], ['🧾', 'كشف حساب'], ['🎧', 'خدمة العملاء'], ['⚙️', 'الإعدادات']];
    return '<div class="ptitle"><h2>استكشف</h2></div><div class="grid">' + s.map(function (x) {
      return '<button data-soon="' + x[1] + '"><span class="e">' + x[0] + '</span>' + x[1] + '</button>';
    }).join('') + '</div>' +
      '<a class="btn s" href="#/cards" style="margin-top:18px">إدارة البطاقات</a>' +
      '<button class="btn s" data-reset style="margin-top:8px">إعادة ضبط البيانات التجريبية</button>' +
      '<button class="btn s" data-checkupdate style="margin-top:8px">البحث عن تحديث</button>' +
      '<button class="btn s" data-logout style="margin-top:8px;color:var(--rd)">تسجيل الخروج</button>' + disclaimer();
  };

  // ---------- router ----------
  var TAB_OF = { home: 'home', account: 'home', cards: 'home', money: 'home', transfer: 'transfer', bills: 'bills', lifestyle: 'lifestyle', services: 'services' };
  var view = $('#view'), nav = $('#nav');

  function render(keepScroll) {
    var parts = (location.hash.replace(/^#\/?/, '') || 'home').split('/');
    var name = R[parts[0]] ? parts[0] : 'home';
    var y = view.scrollTop;
    view.innerHTML = R[name](parts[1]);
    if (keepScroll === true) { view.scrollTop = y; } else {
      view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter'); view.scrollTop = 0;
    }
    Array.prototype.forEach.call(nav.querySelectorAll('a[data-tab]'), function (a) { a.classList.toggle('on', a.dataset.tab === TAB_OF[name]); });
    if (name === 'transfer') bindTransfer();
  }
  window.addEventListener('hashchange', render);
  window.appRender = render;

  // ---------- ui ----------
  var toastTimer;
  function toast(html, ms) {
    var t = $('#toast'); t.innerHTML = html; t.hidden = false;
    clearTimeout(toastTimer); if (ms !== 0) toastTimer = setTimeout(function () { t.hidden = true; }, ms || 2400);
  }
  window.appToast = toast;
  function sheet(html) { var s = $('#sheet'); s.innerHTML = '<div class="in">' + html + '</div>'; s.hidden = false; }
  function closeSheet() { $('#sheet').hidden = true; }
  window.appSheet = sheet; window.appCloseSheet = closeSheet;
  $('#sheet').addEventListener('click', function (e) { if (e.target.id === 'sheet') closeSheet(); });

  function bindTransfer() {
    var a = $('#amt');
    a.addEventListener('input', function () { T.amt = a.value.replace(/[^\d.]/g, ''); if (a.value !== T.amt) a.value = T.amt; });
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest('button,a'); if (!el) return;
    var d = el.dataset;
    if ('back' in d) { history.length > 1 ? history.back() : (location.hash = '#/home'); return; }
    if (d.soon) { e.preventDefault(); toast('🧪 «' + esc(d.soon) + '» — متاحة في النسخة الكاملة'); return; }
    if ('notif' in d) { toast('🔔 تم إيداع تحويل وارد 8,000,000 ر.س بتاريخ ١٨ نوفمبر'); return; }
    if ('hide' in d) { S.hide = !S.hide; save(); render(true); return; }
    if ('tx' in d) { openTx = !openTx; render(true); return; }
    if ('freeze' in d) { S.card.frozen = !S.card.frozen; save(); render(true); toast(S.card.frozen ? '🔒 تم تجميد البطاقة' : '🔓 تم فك تجميد البطاقة'); return; }
    if ('show' in d) { S.card.show = !S.card.show; save(); render(true); return; }
    if ('topup' in d) {
      if (S.card.frozen) { toast('البطاقة مجمّدة — فكّ التجميد أولاً'); return; }
      sheet('<h3>شحن البطاقة الرقمية</h3><p>يُخصم المبلغ من الحساب الجاري.</p><div class="chips">' +
        [1000, 5000, 10000, 25000].map(function (v) { return '<button class="chip" data-dotopup="' + v + '">' + v.toLocaleString('en-US') + ' ر.س</button>'; }).join('') + '</div>');
      return;
    }
    if (d.dotopup) {
      var v = +d.dotopup, c = acc('cur');
      if (c.balance < v) { toast('الرصيد غير كافٍ'); return; }
      c.balance -= v; S.card.balance += v; S.txns.push({ t: 'شحن البطاقة الرقمية', d: today(), a: -v, e: '💳' });
      save(); closeSheet(); render(true); toast('✅ تم شحن ' + v.toLocaleString('en-US') + ' ر.س'); return;
    }
    if (d.ben !== undefined) { T.ben = +d.ben; render(true); return; }
    if (d.quick) { T.amt = d.quick; $('#amt').value = d.quick; return; }
    if ('dotransfer' in d) {
      var am = parseFloat(T.amt), b = S.bens[T.ben], cur = acc('cur');
      if (!(am > 0)) { toast('أدخل المبلغ'); return; }
      if (am > cur.balance) { toast('الرصيد غير كافٍ'); return; }
      cur.balance -= am; S.txns.push({ t: 'تحويل إلى ' + b.n, d: today(), a: -am, e: '↗️' }); save();
      var ref = 'TRX' + Date.now().toString().slice(-8); T.amt = '';
      view.innerHTML = '<div class="done"><div class="ok">' + I.check + '</div><h2>تم التحويل بنجاح</h2><p>وصل المبلغ إلى ' + esc(b.n) + ' فوراً</p>' +
        '<div class="rcpt"><div><span>المبلغ</span><b>' + money(am) + ' ر.س</b></div><div><span>المستفيد</span><b>' + esc(b.n) + '</b></div><div><span>الرقم المرجعي</span><b style="direction:ltr">' + ref + '</b></div><div><span>التاريخ</span><b>' + today() + '</b></div></div>' +
        '<a class="btn p" href="#/home">تم</a></div>';
      return;
    }
    if (d.paybill) {
      var bl = S.bills.filter(function (x) { return x.id === d.paybill; })[0], cu = acc('cur');
      if (cu.balance < bl.a) { toast('الرصيد غير كافٍ'); return; }
      cu.balance -= bl.a; bl.paid = true; S.txns.push({ t: bl.n, d: today(), a: -bl.a, e: bl.e }); save(); render(true); toast('✅ تم سداد ' + esc(bl.n)); return;
    }
    if ('reset' in d) {
      sheet('<h3>إعادة ضبط البيانات؟</h3><p>ترجع كل الأرصدة للبيانات التجريبية الأصلية.</p><div class="two" style="margin-top:0"><button class="btn s" onclick="appCloseSheet()">إلغاء</button><button class="btn p" data-doreset>إعادة ضبط</button></div>');
      return;
    }
    if ('doreset' in d) { S = seed(); save(); closeSheet(); location.hash = '#/home'; render(); toast('تمت إعادة الضبط'); return; }
    if ('logout' in d) { location.hash = '#/home'; if (window.appLock) window.appLock(); return; }
    if ('checkupdate' in d) { if (window.otaCheck) window.otaCheck(true); else toast('التحديث متاح داخل التطبيق فقط'); return; }
  });

  // ---------- first launch notice ----------
  try {
    if (!localStorage.getItem('bank-concept-notice')) {
      sheet('<h3>نسخة للعرض لفريق التقنية 🧪</h3><p>هذا التطبيق نموذج لغرض التجربة والتطوير فقط، وليس تطبيقاً رسمياً لأي بنك. كل الحسابات والأرصدة والأسماء فيه بيانات تجريبية، ولا يتم أي تحويل مالي حقيقي.</p><button class="btn p" data-ack>فهمت</button>');
      document.addEventListener('click', function f(e) {
        if (e.target.closest('[data-ack]')) { try { localStorage.setItem('bank-concept-notice', '1'); } catch (x) {} closeSheet(); document.removeEventListener('click', f); }
      });
    }
  } catch (e) {}

  // ---------- android back button ----------
  var Cap = window.Capacitor;
  if (Cap && Cap.Plugins && Cap.Plugins.App) {
    Cap.Plugins.App.addListener('backButton', function () {
      if (!$('#sheet').hidden) { closeSheet(); return; }
      var h = location.hash.replace(/^#\/?/, '') || 'home';
      if (h === 'home') Cap.Plugins.App.exitApp(); else history.back();
    });
  }

  try { if (Cap && Cap.Plugins && Cap.Plugins.SystemBars) Cap.Plugins.SystemBars.setStyle({ style: 'LIGHT' }); } catch (e) {}

  render();
})();
