/* نموذج بنكي — تطبيق لغرض التجربة والتطوير. كل البيانات تجريبية ومحفوظة على الجهاز فقط. */
(function () {
  'use strict';

  // ---------- data ----------
  var KEY = 'bank-concept-state-v1';
  var COLORS = ['#2f5d8a', '#7a4b8a', '#8a6a2f', '#2f8a6a', '#4d3a33', '#5a3a6e', '#2f6e8a', '#8a3a4b'];

  function seed() {
    return {
      name: 'هيثم',
      points: 373,
      accounts: [
        { id: 'cur', name: 'الحساب الجاري', sub: '•••• 4821 · مدى', balance: 9230.5, icon: 'wallet' },
        { id: 'sav', name: 'حساب الادخار', sub: 'هدف: سيارة', balance: 3250, goal: 5100, icon: 'coin' }
      ],
      card: { last4: '2290', balance: 0, frozen: false, show: false },
      txns: [
        { t: 'راتب شهر ديسمبر', d: '1 ديسمبر', a: 1250, e: '💼' },
        { t: 'مطعم البيك', d: '3 ديسمبر', a: -46, e: '🍔' },
        { t: 'محطة وقود', d: '3 ديسمبر', a: -120, e: '⛽' },
        { t: 'سوبرماركت', d: '4 ديسمبر', a: -312.75, e: '🛒' },
        { t: 'تحويل إلى محمد', d: '4 ديسمبر', a: -200, e: '↗️' }
      ],
      bens: [
        { n: 'محمد', i: 'م', c: COLORS[0], iban: 'SA•• •••• 3108' },
        { n: 'عبدالله', i: 'ع', c: COLORS[1], iban: 'SA•• •••• 7742' },
        { n: 'سلطان', i: 'س', c: COLORS[2], iban: 'SA•• •••• 0915' },
        { n: 'فهد', i: 'ف', c: COLORS[3], iban: 'SA•• •••• 5560' },
        { n: 'خالد', i: 'خ', c: COLORS[4], iban: 'SA•• •••• 2281' }
      ],
      bills: [
        { id: 'b1', n: 'فاتورة الكهرباء', e: '⚡', a: 287.4, paid: false },
        { id: 'b2', n: 'فاتورة الجوال', e: '📱', a: 115, paid: false },
        { id: 'b3', n: 'فاتورة المياه', e: '💧', a: 64.2, paid: true }
      ],
      qattas: [
        {
          id: 'q1', title: 'رحلة العلا مع الشباب', target: 5000, days: 4,
          members: [
            { n: 'أنا', c: '#3a4a7a', paid: 0, me: true },
            { n: 'محمد', c: COLORS[0], paid: 715 },
            { n: 'عبدالله', c: COLORS[1], paid: 715 },
            { n: 'سلطان', c: COLORS[2], paid: 715 },
            { n: 'فهد', c: COLORS[3], paid: 400 },
            { n: 'خالد', c: COLORS[4], paid: 0 },
            { n: 'سعد', c: COLORS[5], paid: 855 }
          ]
        }
      ]
    };
  }

  var S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch (e) { S = seed(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  // ---------- helpers ----------
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function money(n) { return Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function total() { return S.accounts.reduce(function (s, a) { return s + a.balance; }, 0) + S.card.balance; }
  function acc(id) { return S.accounts.filter(function (a) { return a.id === id; })[0]; }
  function q(id) { return S.qattas.filter(function (x) { return x.id === id; })[0]; }
  function qSum(x) { return x.members.reduce(function (s, m) { return s + m.paid; }, 0); }
  function share(x) { return Math.ceil(x.target / x.members.length); }
  function today() { return new Date().toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long' }); }

  var I = {
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    send: '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></svg>',
    bill: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
    qr: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v7h-7"/></svg>',
    group: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 1.8 6 5.5"/></svg>',
    wallet: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/></svg>',
    coin: '<svg viewBox="0 0 24 24"><path d="M12 3v18M17 7H9.5a3 3 0 0 0 0 6h5a3 3 0 0 1 0 6H6"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 12 5 5L20 7"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    sliders: '<svg viewBox="0 0 24 24"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 3 4 7v5c0 5 3.5 8 8 9 4.5-1 8-4 8-9V7z"/><path d="m9 12 2 2 4-4"/></svg>',
    bellring: '<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>'
  };

  function back(title) {
    return '<div class="ptitle"><button class="ib" data-back>' + I.back + '</button><h2>' + esc(title) + '</h2></div>';
  }
  function disclaimer() {
    return '<p class="disc">🧪 نسخة للعرض لفريق التقنية<br>⚠️ هذا التطبيق نموذج لغرض التجربة والتطوير فقط، وليس تطبيقاً رسمياً لأي بنك.<br>جميع الأسماء والأرقام والأرصدة بيانات تجريبية.<span class="ver">v' + esc(window.APP_VERSION || '') + ' · KALO</span></p>';
  }
  function qattaCard(x) {
    var sum = qSum(x), pct = Math.min(100, Math.round(sum / x.target * 100));
    var paidCount = x.members.filter(function (m) { return m.paid >= share(x); }).length;
    var avs = x.members.slice(0, 4).map(function (m) { return '<span style="background:' + m.c + '">' + esc(m.n[0]) + '</span>'; }).join('');
    if (x.members.length > 4) avs += '<span style="background:#333a4d">+' + (x.members.length - 4) + '</span>';
    return '<a class="qt" href="#/qatta/' + x.id + '"><div class="h"><b>' + esc(x.title) + '</b><span class="badge' + (pct >= 100 ? ' done' : '') + '">' + (pct >= 100 ? 'مكتملة' : 'نشطة') + '</span></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="m"><span>' + money(sum).replace('.00', '') + ' من ' + money(x.target).replace('.00', '') + ' ر.س</span><span>باقي ' + x.days + ' أيام</span></div>' +
      '<div class="avs">' + avs + '<em>' + paidCount + ' من ' + x.members.length + ' دفعوا</em></div></a>';
  }
  function txnRow(t) {
    return '<div class="acc"><div class="ic" style="font-size:18px">' + t.e + '</div><div class="t"><b>' + esc(t.t) + '</b><small>' + esc(t.d) + '</small></div>' +
      '<div class="v ' + (t.a > 0 ? 'pos' : 'neg') + '">' + (t.a > 0 ? '+' : '') + money(t.a) + '<small>ر.س</small></div></div>';
  }

  // ---------- screens ----------
  var R = {};

  R.home = function () {
    var spent = S.txns.filter(function (t) { return t.a < 0; }).reduce(function (s, t) { return s - t.a; }, 0);
    return '<div class="demo-tag">🧪 نسخة للعرض لفريق التقنية</div>' +
      '<div class="top"><div class="who"><div class="av">' + esc(S.name[0]) + '</div><div><small>' + greet() + '</small><b>' + esc(S.name) + '</b></div></div>' +
      '<div class="ibtns"><button class="ib" data-soon="البحث">' + I.search + '</button><button class="ib" data-notif>' + I.bell + '<span class="dot"></span></button></div></div>' +
      '<div class="hero"><span class="pts">★ ' + S.points + ' نقطة</span>' +
      '<div class="l">' + I.eye + 'الرصيد الإجمالي</div>' +
      '<div class="amt">' + money(total()) + '<span>ر.س</span></div>' +
      '<div class="chg">▲ 1,250 ر.س دخل هذا الشهر</div>' +
      '<div class="qa"><a href="#/transfer"><i>' + I.send + '</i>تحويل</a><a href="#/bills"><i>' + I.bill + '</i>سداد</a>' +
      '<a href="#" data-soon="الدفع بـ QR"><i>' + I.qr + '</i>QR</a><a href="#/money"><i>' + I.group + '</i>قطّة</a></div></div>' +

      '<div class="sec"><h3>حساباتي</h3></div>' +
      S.accounts.map(function (a) {
        var sub = a.goal ? a.sub + ' · ' + Math.min(100, Math.round(a.balance / a.goal * 100)) + '%' : a.sub;
        return '<a class="acc" href="#/account/' + a.id + '"><div class="ic"' + (a.icon === 'coin' ? ' style="color:var(--gd)"' : '') + '>' + I[a.icon] + '</div>' +
          '<div class="t"><b>' + esc(a.name) + '</b><small>' + esc(sub) + '</small></div><div class="v">' + money(a.balance) + '<small>ر.س</small></div></a>';
      }).join('') +

      '<div class="sec"><h3>بطاقاتي</h3><a href="#/cards">الكل</a></div>' + cardHtml() +

      '<div class="sec"><h3>قطّاتي</h3><a href="#/qatta-new">+ قطّة جديدة</a></div>' +
      (S.qattas.length ? qattaCard(S.qattas[0]) : '<p class="empty">ما عندك قطّات حالياً</p>') +

      '<div class="sec"><h3>مصاريفك هذا الشهر</h3><a href="#/money">التفاصيل</a></div>' +
      '<div class="ins"><div><small>المصروف</small><b>' + money(spent).replace('.00', '') + ' ر.س</b>' +
      '<div class="spark"><i style="height:40%"></i><i style="height:65%"></i><i style="height:30%"></i><i style="height:80%"></i><i style="height:55%"></i><i class="on" style="height:90%"></i></div></div>' +
      '<div><small>أكثر بند</small><b>مطاعم</b><small style="color:var(--rd)">▲ 18% عن الشهر الماضي</small></div></div>' +

      '<div class="sec"><h3>لك</h3></div><div class="promo">' +
      promo('🥇', 'ذهب', 'اشترِ من 1 غرام') + promo('🛍️', 'اشترِ الآن وادفع لاحقاً', 'قسّط بسعر الكاش') +
      promo('📱', 'الاتصالات', 'شحن وفواتير الجوال') + promo('🎁', 'ادخار بجوائز', 'ادخر وادخل السحب') +
      promo('🔗', 'المصرفية المفتوحة', 'اربط حساباتك الأخرى') + '</div>' + disclaimer();
  };
  function promo(e, t, s) { return '<button data-soon="' + esc(t) + '"><span class="e">' + e + '</span><b>' + esc(t) + '</b><small>' + esc(s) + '</small></button>'; }
  function greet() { var h = new Date().getHours(); return h < 12 ? 'صباح الخير' : 'مساء الخير'; }
  function cardHtml() {
    var c = S.card;
    return '<div class="card' + (c.frozen ? ' frozen' : '') + '"><div class="ch"><div><small>البطاقة الرقمية</small><b>' + (c.show ? '4532 7810 3365 ' + c.last4 : '•••• ' + c.last4) + '</b></div><span class="vs">VISA</span></div>' +
      '<div class="cf"><div><small>الرصيد المتوفر</small><b>' + money(c.balance) + ' <span>ر.س</span></b></div><button class="topup" data-topup>+ اشحن</button></div>' +
      (c.frozen ? '<div class="fz">🔒 البطاقة مجمّدة</div>' : '') + '</div>';
  }

  R.account = function (id) {
    var a = acc(id) || S.accounts[0];
    var list = a.id === 'cur' ? S.txns.slice().reverse() : [{ t: 'تحويل للادخار', d: '1 ديسمبر', a: 500, e: '🏦' }];
    return back(a.name) + '<div class="hero"><div class="l">الرصيد المتاح</div><div class="amt">' + money(a.balance) + '<span>ر.س</span></div><div class="chg" style="color:#c5d3ff">' + esc(a.sub) + '</div></div>' +
      '<div class="sec"><h3>العمليات</h3></div>' + list.map(txnRow).join('');
  };

  R.cards = function () {
    var c = S.card;
    return back('البطاقات') + cardHtml() +
      '<div class="cardacts"><button data-freeze class="' + (c.frozen ? 'on' : '') + '">' + I.lock + (c.frozen ? 'فك التجميد' : 'تجميد') + '</button>' +
      '<button data-show>' + I.eye + (c.show ? 'إخفاء الرقم' : 'إظهار الرقم') + '</button>' +
      '<button data-topup>' + I.plus + 'شحن</button><button data-soon="حدود الإنفاق">' + I.sliders + 'الحدود</button></div>' +
      '<div class="sec"><h3>بطاقات أخرى</h3></div>' +
      '<div class="card alt"><div class="ch"><div><small>بطاقة مدى</small><b>•••• 4821</b></div><span class="vs" style="font-style:normal;font-size:15px">مدى</span></div><div class="cf"><div><small>مرتبطة بـ</small><b style="font-size:15px">الحساب الجاري</b></div></div></div>';
  };

  var T = { ben: 0, amt: '' };
  R.transfer = function () {
    return back('تحويل') +
      '<div class="ben">' + S.bens.map(function (b, i) {
        return '<button data-ben="' + i + '" class="' + (T.ben === i ? 'on' : '') + '"><span class="a" style="background:' + b.c + '">' + b.i + '</span>' + esc(b.n) + '</button>';
      }).join('') + '</div>' +
      '<div class="field"><label>إلى</label><b style="font-size:15px">' + esc(S.bens[T.ben].n) + '</b> <small style="color:var(--mu);direction:ltr;display:inline-block">' + S.bens[T.ben].iban + '</small></div>' +
      '<div class="bigamt"><input id="amt" inputmode="decimal" placeholder="0" value="' + esc(T.amt) + '"><small>ر.س · المتاح ' + money(acc('cur').balance) + '</small></div>' +
      '<div class="chips">' + [50, 100, 200, 500, 1000].map(function (v) { return '<button class="chip" data-quick="' + v + '">' + v + '</button>'; }).join('') + '</div>' +
      '<div class="field"><label>الغرض (اختياري)</label><input id="note" placeholder="مثلاً: نصيبي من العشاء"></div>' +
      '<button class="btn p" data-dotransfer style="margin-top:8px">تحويل فوري</button>';
  };

  R.bills = function () {
    return back('سداد الفواتير') + S.bills.map(function (b) {
      return '<div class="acc"><div class="ic" style="font-size:18px">' + b.e + '</div><div class="t"><b>' + esc(b.n) + '</b><small>' + (b.paid ? 'مسددة' : 'مستحقة') + '</small></div>' +
        (b.paid ? '<span class="stt ok">مسددة ✓</span>' : '<button class="stt wt" data-paybill="' + b.id + '">سدد ' + money(b.a) + '</button>') + '</div>';
    }).join('');
  };

  R.money = function () {
    var cats = [['🍔', 'مطاعم', 1420, '#FF6B6B'], ['🛒', 'سوبرماركت', 1180, '#5B8CFF'], ['⛽', 'وقود', 640, '#F5C24B'], ['🛍️', 'تسوق', 520, '#2DD4BF'], ['📦', 'أخرى', 360, '#8C95A8']];
    var max = cats[0][2];
    return '<div class="ptitle"><h2>مالي</h2></div>' +
      '<div class="sec" style="margin-top:0"><h3>قطّاتي</h3><a href="#/qatta-new">+ قطّة جديدة</a></div>' +
      (S.qattas.map(qattaCard).join('') || '<p class="empty">ما عندك قطّات حالياً</p>') +
      '<div class="sec"><h3>مصاريف ديسمبر</h3></div><div class="cats">' + cats.map(function (c) {
        return '<div class="row"><span class="e">' + c[0] + '</span><div class="t"><b>' + c[1] + '<span>' + money(c[2]).replace('.00', '') + ' ر.س</span></b><div class="pb"><i style="width:' + Math.round(c[2] / max * 100) + '%;background:' + c[3] + '"></i></div></div></div>';
      }).join('') + '</div>';
  };

  R.qatta = function (id) {
    var x = q(id); if (!x) return R.money();
    var sum = qSum(x), pct = Math.min(100, Math.round(sum / x.target * 100)), sh = share(x);
    var me = x.members.filter(function (m) { return m.me; })[0];
    var mePaid = me && me.paid >= sh;
    return back(x.title) +
      '<div class="qhero"><div class="ring" style="background:conic-gradient(var(--tl) 0 ' + pct + '%, #0b2424 ' + pct + '% 100%)"><div><span><b>' + pct + '%</b><small>' + money(sum).replace('.00', '') + ' من ' + money(x.target).replace('.00', '') + ' ر.س</small></span></div></div>' +
      '<p>نصيب كل واحد ' + sh + ' ر.س · باقي ' + x.days + ' أيام</p>' +
      '<div class="two"><button class="btn t" data-payshare="' + x.id + '"' + (mePaid ? ' disabled' : '') + '>' + (mePaid ? 'دفعت نصيبك ✓' : 'ادفع نصيبي') + '</button><button class="btn s" data-remind="' + x.id + '">ذكّر الباقين</button></div></div>' +
      '<div class="sec"><h3>الأعضاء (' + x.members.length + ')</h3><button data-addmem="' + x.id + '">+ إضافة عضو</button></div>' +
      x.members.map(function (m) {
        var st = m.paid >= sh ? '<span class="stt ok">دفع ✓</span>' : m.paid > 0 ? '<span class="stt wt">باقي ' + (sh - m.paid) + '</span>' : '<span class="stt wt">بانتظار</span>';
        var sub = m.paid >= sh ? 'دفع ' + m.paid + ' ر.س' : m.paid > 0 ? 'دفع جزئي ' + m.paid + ' ر.س' : 'لم يدفع بعد';
        return '<div class="mem"><div class="a" style="background:' + m.c + '">' + esc(m.n[0]) + '</div><div class="t">' + esc(m.n) + '<small>' + sub + '</small></div>' + st + '</div>';
      }).join('') +
      '<div class="sec"><h3>الصرف</h3></div><div class="acc"><div class="ic" style="color:var(--tl)">' + I.shield + '</div><div class="t"><b>الصرف بموافقة الأغلبية</b><small>يتحوّل المبلغ لما يوافق ' + (Math.floor(x.members.length / 2) + 1) + ' من ' + x.members.length + '</small></div></div>' +
      '<button class="btn s" data-delq="' + x.id + '" style="margin-top:14px;color:var(--rd)">حذف القطّة</button>';
  };

  R['qatta-new'] = function () {
    return back('قطّة جديدة') +
      '<div class="field"><label>اسم القطّة</label><input id="qn" placeholder="مثلاً: هدية تخرج سعد"></div>' +
      '<div class="field"><label>المبلغ المستهدف (ر.س)</label><input id="qt" inputmode="numeric" placeholder="3000" style="direction:ltr;text-align:right"></div>' +
      '<div class="field"><label>المدة (أيام)</label><input id="qd" inputmode="numeric" value="7" style="direction:ltr;text-align:right"></div>' +
      '<div class="sec" style="margin-top:14px"><h3>اختر الأعضاء</h3></div><div class="ben" id="qm">' + S.bens.map(function (b, i) {
        return '<button data-pick="' + i + '"><span class="a" style="background:' + b.c + '">' + b.i + '</span>' + esc(b.n) + '</button>';
      }).join('') + '</div>' +
      '<button class="btn t" data-createq>إنشاء القطّة</button>';
  };

  R.services = function () {
    var s = [['💳', 'طلب بطاقة'], ['🏠', 'تمويل عقاري'], ['🚗', 'تمويل سيارة'], ['📈', 'استثمار'], ['🥇', 'ذهب'], ['🛡️', 'تأمين'], ['✈️', 'سفر'], ['📱', 'الاتصالات'], ['🔗', 'المصرفية المفتوحة'], ['🧾', 'كشف حساب'], ['🎧', 'خدمة العملاء'], ['⚙️', 'الإعدادات']];
    return '<div class="ptitle"><h2>الخدمات</h2></div><div class="grid">' + s.map(function (x) {
      return '<button data-soon="' + x[1] + '"><span class="e">' + x[0] + '</span>' + x[1] + '</button>';
    }).join('') + '</div>' +
      '<button class="btn s" data-reset style="margin-top:18px">إعادة ضبط البيانات التجريبية</button>' +
      '<button class="btn s" data-checkupdate style="margin-top:8px">البحث عن تحديث</button>' +
      '<button class="btn s" data-logout style="margin-top:8px;color:var(--rd)">تسجيل الخروج</button>' + disclaimer();
  };

  // ---------- router ----------
  var TAB_OF = { home: 'home', account: 'home', cards: 'cards', transfer: 'transfer', bills: 'home', money: 'money', qatta: 'money', 'qatta-new': 'money', services: 'services' };
  var HIDE_NAV = { transfer: 1, 'qatta-new': 1 };
  var view = $('#view'), nav = $('#nav');

  function render() {
    var parts = (location.hash.replace(/^#\/?/, '') || 'home').split('/');
    var name = R[parts[0]] ? parts[0] : 'home';
    view.innerHTML = R[name](parts[1]);
    view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter');
    view.scrollTop = 0;
    nav.classList.toggle('hide', !!HIDE_NAV[name]);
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
  function sheet(html) {
    var s = $('#sheet'); s.innerHTML = '<div class="in">' + html + '</div>'; s.hidden = false;
  }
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
    if (d.soon) { e.preventDefault(); toast('🧪 «' + esc(d.soon) + '» قريباً — هذا نموذج تجريبي'); return; }
    if ('notif' in d) { toast('🔔 وصلك 715 ر.س من محمد في «' + esc(S.qattas[0] ? S.qattas[0].title : 'قطّة') + '»'); return; }
    if ('freeze' in d) { S.card.frozen = !S.card.frozen; save(); render(); toast(S.card.frozen ? '🔒 تم تجميد البطاقة' : '🔓 تم فك تجميد البطاقة'); return; }
    if ('show' in d) { S.card.show = !S.card.show; save(); render(); return; }
    if ('topup' in d) {
      if (S.card.frozen) { toast('البطاقة مجمّدة — فكّ التجميد أولاً'); return; }
      sheet('<h3>شحن البطاقة الرقمية</h3><p>يُخصم المبلغ من الحساب الجاري.</p><div class="chips">' +
        [100, 250, 500, 1000].map(function (v) { return '<button class="chip" data-dotopup="' + v + '">' + v + ' ر.س</button>'; }).join('') + '</div>');
      return;
    }
    if (d.dotopup) {
      var v = +d.dotopup, c = acc('cur');
      if (c.balance < v) { toast('الرصيد غير كافٍ'); return; }
      c.balance -= v; S.card.balance += v; S.txns.push({ t: 'شحن البطاقة الرقمية', d: today(), a: -v, e: '💳' });
      save(); closeSheet(); render(); toast('✅ تم شحن ' + v + ' ر.س'); return;
    }
    if (d.ben !== undefined) { T.ben = +d.ben; render(); return; }
    if (d.quick) { T.amt = d.quick; $('#amt').value = d.quick; return; }
    if ('dotransfer' in d) {
      var amt = parseFloat(T.amt), b = S.bens[T.ben], cur = acc('cur');
      if (!(amt > 0)) { toast('أدخل المبلغ'); return; }
      if (amt > cur.balance) { toast('الرصيد غير كافٍ'); return; }
      cur.balance -= amt; S.txns.push({ t: 'تحويل إلى ' + b.n, d: today(), a: -amt, e: '↗️' }); save();
      var ref = 'TRX' + Date.now().toString().slice(-8); T.amt = '';
      view.innerHTML = '<div class="done"><div class="ok">' + I.check + '</div><h2>تم التحويل بنجاح</h2><p>وصل المبلغ إلى ' + esc(b.n) + ' فوراً</p>' +
        '<div class="rcpt"><div><span>المبلغ</span><b>' + money(amt) + ' ر.س</b></div><div><span>المستفيد</span><b>' + esc(b.n) + '</b></div><div><span>الرقم المرجعي</span><b style="direction:ltr">' + ref + '</b></div><div><span>التاريخ</span><b>' + today() + '</b></div></div>' +
        '<a class="btn p" href="#/home">تم</a></div>';
      return;
    }
    if (d.paybill) {
      var bl = S.bills.filter(function (x) { return x.id === d.paybill; })[0], cu = acc('cur');
      if (cu.balance < bl.a) { toast('الرصيد غير كافٍ'); return; }
      cu.balance -= bl.a; bl.paid = true; S.txns.push({ t: bl.n, d: today(), a: -bl.a, e: bl.e }); save(); render(); toast('✅ تم سداد ' + esc(bl.n)); return;
    }
    if (d.payshare) {
      var x = q(d.payshare), me = x.members.filter(function (m) { return m.me; })[0], need = share(x) - me.paid, cr = acc('cur');
      if (cr.balance < need) { toast('الرصيد غير كافٍ'); return; }
      cr.balance -= need; me.paid += need; S.txns.push({ t: 'نصيبي في ' + x.title, d: today(), a: -need, e: '👥' }); save(); render(); toast('✅ دفعت نصيبك ' + need + ' ر.س'); return;
    }
    if (d.remind) {
      var xr = q(d.remind), n = xr.members.filter(function (m) { return !m.me && m.paid < share(xr); }).length;
      toast(n ? '📨 تم إرسال تذكير لـ ' + n + ' أعضاء' : 'الكل دفع 🎉'); return;
    }
    if (d.addmem) {
      sheet('<h3>إضافة عضو</h3><div class="field"><label>الاسم</label><input id="mn" placeholder="اسم العضو"></div><button class="btn t" data-doaddmem="' + d.addmem + '">إضافة</button>');
      setTimeout(function () { var i = $('#mn'); if (i) i.focus(); }, 50); return;
    }
    if (d.doaddmem) {
      var nm = ($('#mn').value || '').trim(); if (!nm) { toast('اكتب الاسم'); return; }
      var xq = q(d.doaddmem); xq.members.push({ n: nm, c: COLORS[xq.members.length % COLORS.length], paid: 0 }); save(); closeSheet(); render(); toast('تمت إضافة ' + esc(nm)); return;
    }
    if (d.delq) {
      sheet('<h3>حذف القطّة؟</h3><p>بتنحذف «' + esc(q(d.delq).title) + '» من الجهاز. (بيانات تجريبية)</p><div class="two" style="margin-top:0"><button class="btn s" onclick="appCloseSheet()">إلغاء</button><button class="btn p" style="background:var(--rd)" data-dodelq="' + d.delq + '">حذف</button></div>');
      return;
    }
    if (d.dodelq) { S.qattas = S.qattas.filter(function (x) { return x.id !== d.dodelq; }); save(); closeSheet(); location.hash = '#/money'; return; }
    if (d.pick !== undefined) { el.classList.toggle('on'); return; }
    if ('createq' in d) {
      var title = ($('#qn').value || '').trim(), target = parseInt($('#qt').value, 10), days = parseInt($('#qd').value, 10) || 7;
      var picked = Array.prototype.map.call(document.querySelectorAll('#qm button.on'), function (b) { return S.bens[+b.dataset.pick]; });
      if (!title) { toast('اكتب اسم القطّة'); return; }
      if (!(target > 0)) { toast('أدخل المبلغ المستهدف'); return; }
      if (!picked.length) { toast('اختر عضو واحد على الأقل'); return; }
      var nq = { id: 'q' + Date.now(), title: title, target: target, days: days, members: [{ n: 'أنا', c: '#3a4a7a', paid: 0, me: true }].concat(picked.map(function (b) { return { n: b.n, c: b.c, paid: 0 }; })) };
      S.qattas.unshift(nq); save(); location.hash = '#/qatta/' + nq.id; toast('✅ تم إنشاء القطّة وإرسال الدعوات'); return;
    }
    if ('reset' in d) {
      sheet('<h3>إعادة ضبط البيانات؟</h3><p>ترجع كل الأرصدة والقطّات للبيانات التجريبية الأصلية.</p><div class="two" style="margin-top:0"><button class="btn s" onclick="appCloseSheet()">إلغاء</button><button class="btn p" data-doreset>إعادة ضبط</button></div>');
      return;
    }
    if ('doreset' in d) { S = seed(); save(); closeSheet(); location.hash = '#/home'; render(); toast('تمت إعادة الضبط'); return; }
    if ('logout' in d) { location.hash = '#/home'; if (window.appLock) window.appLock(); return; }
    if ('checkupdate' in d) { if (window.otaCheck) window.otaCheck(true); else toast('التحديث متاح داخل التطبيق فقط'); return; }
  });

  // ---------- first launch notice ----------
  try {
    if (!localStorage.getItem('bank-concept-notice')) {
      sheet('<h3>تطبيق تجريبي 🧪</h3><p>هذا التطبيق نموذج لغرض التجربة والتطوير فقط، وليس تطبيقاً رسمياً لأي بنك. كل الحسابات والأرصدة والأسماء فيه بيانات تجريبية، ولا يتم أي تحويل مالي حقيقي.</p><button class="btn p" data-ack>فهمت</button>');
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

  render();
})();
