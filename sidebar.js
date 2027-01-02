// sidebar.js (v20261109b) — หน้าระบบ (อัปโหลด / ตั้งค่า / สุขภาพระบบ): เมนูซ้ายเหลือแค่ "← กลับ Dashboard" + เมนูของหน้านั้น + สลับไปหน้าระบบอื่น (ไม่โชว์เมนู Dashboard ทั้งหมด)
// sidebar.js (v20261109a) — หน้าอัปโหลด: เมนูงานย้ายมาเมนูซ้าย แบ่ง งานประจำวัน / บัญชี (สิ้นเดือน) / เครื่องมือ · Shopee / TikTok / ตัวแทน-MT ไม่อยู่ในงานประจำวัน (แทนแถบปุ่ม 7 ปุ่มบนหน้า) · เมนู "ปิดเดือน" ใต้ ระบบ เข้าได้จากทุกหน้า
// sidebar.js (v20261028b) — เมนูมูลค่าสินค้าคงคลัง · — กันพังเมื่อไม่มีกล่องชื่อผู้ใช้ · — เมนูเป็น <div role="navigation"> แทนแท็ก <nav> (หน้า admin ซ่อนแท็ก nav ทั้งหมดด้วย !important ทำให้เมนูหายทั้งแถบ)
// sidebar.js (v20261026a) — เมนูซ้ายกลาง ใช้ร่วมทุกหน้า: dashboard / upload / admin / health
// วาง <div id="sbMount" data-page="dashboard|upload|admin|health" data-build="v…"></div> แล้วตามด้วย <script src="sidebar.js"></script>
// · ขยาย 208px / ย่อเหลือไอคอน 64px (ปุ่ม « มุมบน · จำค่าไว้ใน localStorage 'sbMini' ใช้ทุกหน้า) · จอแคบกว่า 760px ย่ออัตโนมัติ
// · ตอนย่อ: ชี้ไอคอน = ชื่อเมนู · ชี้กลุ่ม (Facebook / TikTok / Shopee / MT) = เมนูย่อยลอยออกมาให้กด
// · ไอคอนกลุ่มช่องทางใช้สี CI จาก ui.css (--ch-facebook / --ch-tiktok / --ch-shopee / --ch-mt)
// · บน dashboard สร้างโครงเดิมครบ (class / id / onclick="showPage(…)" / navGroup-* / exec-only / id ปุ่มท้ายเมนู)
//   โค้ดเดิมของ dashboard (สิทธิ์ผู้ใช้ · เปลี่ยนหน้า · รีเฟรชข้อมูล · มีอะไรใหม่ · โหมดมืด) จึงทำงานเหมือนเดิม
// · หน้าอื่น: เมนูหน้า dashboard เป็นลิงก์ dashboard.html?page=… · ปุ่มเดิมของหน้า (ธีม / ออกจากระบบ / แท็บ admin) ซ่อนไว้ แล้วให้เมนูนี้กดแทน
(function () {
  const M = document.getElementById('sbMount');
  if (!M) return;
  const PAGE = M.dataset.page || 'dashboard', DASH = PAGE === 'dashboard', WH = PAGE === 'warehouse' || PAGE === 'chat', BUILD = M.dataset.build || '';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const I = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
    chart: '<path d="M3 21h18"/><path d="M6 17v-6"/><path d="M11 17V6"/><path d="M16 17v-4"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/>',
    fb: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>',
    tt: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    bag: '<path d="M6 7h12l1 14H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
    store: '<path d="M3 9l2-5h14l2 5"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/>',
    trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    pulse: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>',
    mega: '<path d="M3 11v2a1 1 0 0 0 1 1h3l6 5V5L7 10H4a1 1 0 0 0-1 1z"/><path d="M17 8a5 5 0 0 1 0 8"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M22 20c0-2.6-1.6-4.6-4-5.5"/>',
    box: '<path d="M12 3l9 5v8l-9 5-9-5V8l9-5z"/><path d="M3 8l9 5 9-5"/><path d="M12 13v8"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
    pct: '<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>',
    brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .9-3 2s1.3 1.7 3 2 3 .9 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v2M12 16v2"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z"/><path d="M9 8h6M9 12h6"/>',
    spark: '<path d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.8L12 3z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z"/>',
    upload: '<path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 20h16"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    heart: '<path d="M20.8 8.6a5 5 0 0 0-8.8-3.2 5 5 0 0 0-8.8 3.2c0 5.4 8.8 11.4 8.8 11.4s8.8-6 8.8-11.4z"/><path d="M3.5 12h4l2-3 3 6 2-3h6"/>',
    ext: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v6H4V6h6"/>',
    back: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    logout: '<path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4"/><path d="M6 12h10"/>',
    collapse: '<path d="M11 6l-6 6 6 6"/><path d="M19 6l-6 6 6 6"/>',
    crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5L3 8z"/>',
    truck: '<path d="M3 6h11v10H3z"/><path d="M14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    chat: '<path d="M21 12a8.5 8.5 0 0 1-12.4 7.6L3 21l1.5-5A8.5 8.5 0 1 1 21 12z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  };
  const svg = k => `<svg class="sb-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k] || ''}</svg>`;

  // ── (2026-12-03) เมนูชุดใหม่: 4 ระบบ (Dashboard / Management / Warehouse / แชท Facebook) สลับที่หัวเมนู · เรื่องระบบอยู่ในปุ่มฟันเฟืองข้างชื่อผู้ใช้ ──
  //   แหล่งเดียวของทุกหน้า · เพิ่มหน้าใหม่ที่นี่ · { sec } = หัวข้อ · { g } = กลุ่มช่องทาง (กางได้) · [id, ชื่อ, ไอคอน, -, โค้ดก่อนเปิดหน้า]
  const QS = new URLSearchParams(location.search), EXEC = DASH && QS.get('app') === 'exec';
  const CTX = EXEC ? 'mgmt' : DASH ? 'dash' : PAGE === 'upload' ? (location.hash === '#delete' ? 'set' : 'dash')
    : (PAGE === 'admin' || PAGE === 'health') ? 'set' : PAGE === 'warehouse' ? 'wh' : PAGE === 'chat' ? 'chat' : 'dash';
  const MENU = [
    { sec: 'ภาพรวม' },
    ['home', 'หน้าแรก', 'home'], ['overview', 'ภาพรวมยอดขาย', 'chart'], ['kpi', 'เป้าหมาย KPI', 'target'], ['office', 'Deesay Office', 'users'],
    { sec: 'ช่องทางขาย' },
    { g: 'fb', label: 'Facebook', icon: 'fb', color: 'var(--ch-facebook)', items: [['fbhub', 'ภาพรวม Facebook'], ['crm', 'CRM'], ['flow', 'เส้นทางซื้อซ้ำ'], ['neverbought', 'ลูกค้าที่ยังไม่ซื้อ'], ['fbengage', 'Engagement รายวัน'], ['fbads', 'Facebook Ads']] },
    { g: 'tt', label: 'TikTok', icon: 'tt', color: 'var(--ch-tiktok)', items: [['tthub', 'ภาพรวม TikTok'], ['ttcontent', 'ผลงานคอนเทนต์'], ['ttads', 'TikTok Ads'], ['prtest', 'PR Performance'], ['livesearch', 'ค้นหา Live'], ['creatorperf', 'Creator Performance']] },
    { g: 'sh', label: 'Shopee / Lazada', icon: 'bag', color: 'var(--ch-shopee)', items: [['shhub', 'ภาพรวม Shopee'], ['shads', 'Shopee Ads'], ['lzhub', 'ภาพรวม Lazada']] },
    { g: 'mt', label: 'Modern Trade', icon: 'store', color: 'var(--ch-mt)', items: [['mthub', 'ภาพรวม Modern Trade', "_mtRetailer='';"]] },
    { sec: 'สินค้า & การตลาด' },
    ['skurev', 'แนวโน้มสินค้า', 'trend'], ['skuanalysis', 'เจาะสินค้า', 'search'], ['mktlive', 'MKT Tracking', 'pulse'], ['adperf', 'Ad Performance', 'mega'], ['kol', 'KOL', 'users'], ['mktcal', 'ปฏิทินการตลาด', 'calendar'],
    { sec: 'สินค้า & สต็อก' },
    ['supply', 'Supply Chain', 'box'], ['products', 'สินค้า & ราคา', 'layers'], ['promo', 'ขอ Promotion', 'pct'],
  ];
  const MGMT = [
    { sec: 'อนุมัติ' },
    ['exec', 'Promotion · อนุมัติ', 'check'], ['execfee', 'ค่าธรรมเนียมช่องทาง', 'receipt'],
    { sec: 'กำไร & ต้นทุน' },
    ['cost', 'Business Insight', 'brief'], ['ordprofit', 'กำไรต่อคำสั่งซื้อ', 'coin'], ['invvalue', 'มูลค่าสินค้าคงคลัง', 'box'],
  ];
  // บัญชี (ท้ายเมนู Dashboard) — หน้า upload: กดแล้วไปกดปุ่มโหมดเดิมของหน้า · หน้าอื่น: ลิงก์ไป upload.html#…
  //   (2026-12-03) อัปไฟล์ออเดอร์รายวัน (Facebook / Lazada) ย้ายไป Warehouse › Upload แล้ว — เมนูนี้เหลือแค่งานบัญชี
  //   ส่งออกต้นทุนวอลเล็ทให้บัญชี = ขั้นหนึ่งในหน้าปิดเดือนอยู่แล้ว (ไม่ทำเมนูซ้ำ)
  const IMPORT = [['modeBtnClose', 'upload.html#close', 'ปิดเดือน', 'lock']];
  // ตั้งค่า (เปิดจากฟันเฟือง) — หน้า admin: แท็บเดิมของหน้า · ที่อื่น: ลิงก์
  //   (2026-12-03) เอา "Ads Facebook → สินค้า" ออกจากเมนู — ค่า Ads ต่อสินค้าใช้ชีททีม Ads (v_fb_ad_product) แล้ว กฎชื่อแคมเปญไม่ถูกใช้คิดเลข · จับคู่รหัสแอด → KOL ไม่เคยมีคนกรอก (ใช้ไฟล์ทีม KOL) · ตาราง fb_kol_map ยังใช้อยู่ (ระบบเติมจากชีท KOL เอง)
  const SETTINGS = [['perms', 'admin.html#perms', 'ผู้ใช้ & สิทธิ์', 'lock', 'admin'],
    ['delete', 'upload.html#delete', 'ลบข้อมูล', 'trash', 'upload'], ['health', 'health.html', 'สถานะระบบ', 'heart', 'admin']];
  const APPS = [['dash', 'Dashboard', 'chart', 'ยอดขาย · การตลาด · Ads · สินค้า', 'dashboard.html'], ['mgmt', 'Management', 'crown', 'อนุมัติ Promotion · กำไร · Business Insight', 'exec.html'],
    ['wh', 'Warehouse', 'truck', 'พิมพ์ใบปะหน้า · จัดส่ง · สต็อกคลัง', 'warehouse.html'], ['chat', 'แชท Facebook', 'chat', 'แชททุกเพจ · สร้างคำสั่งซื้อข้างแชท', 'chat.html']];
  const CTX_NAME = { dash: 'Dashboard', mgmt: 'Management', wh: 'Warehouse', chat: 'แชท Facebook', set: 'ตั้งค่า' };

  // ── สร้างรายการ ──
  const pageItem = (id, label, icon, sub, pre) => {
    const ic = icon ? `<span class="nav-icon">${svg(icon)}</span>` : '';
    const cls = `nav-item${sub ? ' nav-sub' : ''}`;
    return DASH
      ? `<div class="${cls}" onclick="${pre || ''}showPage('${id}',null,this)" data-label="${esc(label)}" data-page="${id}">${ic}<span class="sb-tx">${esc(label)}</span></div>`
      : `<a class="${cls}" href="dashboard.html?page=${id}" data-label="${esc(label)}" data-page="${id}">${ic}<span class="sb-tx">${esc(label)}</span></a>`;
  };
  const sec = t => `<div class="nav-group-label sb-sec">${esc(t)}</div>`;
  const build = L => L.map(m => {
    if (Array.isArray(m)) return pageItem(m[0], m[1], m[2], false, m[4]);
    if (m.sec) return sec(m.sec);
    return `<div class="nav-group-label nav-group-toggle" onclick="${DASH ? `toggleNavGroup('${m.g}')` : `SB.toggle('${m.g}')`}" id="navGroupLabel-${m.g}" data-g="${m.g}" data-label="${esc(m.label)}">`
      + `<span class="nav-icon" style="color:${m.color}">${svg(m.icon)}</span><span class="sb-tx">${esc(m.label)}</span><span class="nav-group-chevron" id="navGroupChevron-${m.g}">▸</span></div>`
      + `<div id="navGroup-${m.g}" class="sb-subs" style="display:none;">${m.items.map(x => pageItem(x[0], x[1], null, true, x[2])).join('')}</div>`;
  }).join('');
  let nav = '';
  if (CTX === 'dash') {
    nav += build(MENU);
    nav += `<div class="sb-imp">${sec('บัญชี')}` + IMPORT.map(([btn, h, l, ic]) => PAGE === 'upload'
      ? `<button type="button" class="nav-item sb-proxy-up" data-btn="${btn}" data-label="${esc(l)}"><span class="nav-icon">${svg(ic)}</span><span class="sb-tx">${esc(l)}</span></button>`
      : `<a class="nav-item" href="${h}" data-label="${esc(l)}" data-sys="upload"><span class="nav-icon">${svg(ic)}</span><span class="sb-tx">${esc(l)}</span></a>`).join('') + '</div>';
  }
  if (CTX === 'mgmt') nav += build(MGMT);
  // หน้า Warehouse / แชท: เมนูงานของหน้า → กดเมนูเดิมที่ซ่อนไว้ (.wh-side a[data-view])
  if (CTX === 'wh' || CTX === 'chat') {
    const ic = { print: 'receipt', summary: 'chart', stock: 'box', history: 'layers', inbox: 'chat', orders: 'receipt', upload: 'upload', bcast: 'spark', move: 'truck', ret: 'back', retsum: 'trend', cod: 'coin' };
    const its = [...document.querySelectorAll('.wh-side a[data-view]')];
    if (its.length) nav += sec(CTX === 'chat' ? 'งาน' : 'งานประจำวัน') + its.map(a => {
      const l = [...a.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim(), tag = a.querySelector('.wh-pill');
      return `<button type="button" class="nav-item sb-proxy-wh" data-view="${esc(a.dataset.view)}" data-label="${esc(l)}"><span class="nav-icon">${svg(ic[a.dataset.view] || 'box')}</span><span class="sb-tx">${esc(l)}</span>${tag ? `<span class="sb-tag">${esc(tag.textContent)}</span>` : ''}</button>`;
    }).join('');
  }
  if (CTX === 'set') {
    nav += sec('ตั้งค่า') + SETTINGS.map(([k, h, l, ic, need]) => {
      const here = (PAGE === 'admin' && k !== 'delete' && k !== 'health') ? `<button type="button" class="nav-item sb-proxy" data-proxy="${k}" data-label="${esc(l)}" data-need="${need}"><span class="nav-icon">${svg(ic)}</span><span class="sb-tx">${esc(l)}</span></button>` : '';
      return here || `<a class="nav-item${(k === 'health' && PAGE === 'health') || (k === 'delete' && PAGE === 'upload') ? ' active' : ''}" href="${h}" data-label="${esc(l)}" data-need="${need}"><span class="nav-icon">${svg(ic)}</span><span class="sb-tx">${esc(l)}</span></a>`;
    }).join('');
  }

  // ── ส่วนล่าง: ผู้ใช้ + ปุ่มฟันเฟือง (มีอะไรใหม่ · ตั้งค่า · สถานะระบบ · รีเฟรช · โหมดมืด / สว่าง · ออกจากระบบ) · สถานะข้อมูล · เวอร์ชัน ──
  const legacy = DASH ? `<span id="authUser" hidden></span><span id="buildTag" hidden>${esc(BUILD)}</span>
      <button type="button" id="themeToggleBtn" hidden></button><button type="button" id="btnRefreshMV" hidden></button>
      <div class="sb-bar" id="refreshMVBarWrap" style="display:none;"><div id="refreshMVBar"></div></div>
      <div id="refreshMVStatus" class="sb-note"></div>
      <div id="bgSyncWrap" style="display:none;"><div id="bgSyncStatus" class="sb-note"></div><div class="sb-bar"><div id="bgSyncBar" style="background:#a78bfa;"></div></div></div>` : '';
  const gi = (id, ic, t, d, extra) => `<button type="button" class="sb-gi" id="${id}"${extra || ''}><span class="sb-gic">${svg(ic)}</span><span class="sb-gt"><b>${esc(t)}</b>${d ? `<small>${esc(d)}</small>` : ''}</span></button>`;
  const html = `<aside class="sb" id="sbAside">
    <div class="sb-h"><button type="button" class="sb-sw" id="sbSw" aria-haspopup="true" aria-expanded="false" data-label="สลับระบบ"><span class="sb-mark">D</span><span class="sb-brand"><small>Deesay</small><b>${esc(CTX_NAME[CTX])}</b></span><span class="sb-cv">▾</span></button>
      <button type="button" class="sb-tg" id="sbToggle" data-label="ย่อ / ขยายเมนู" aria-label="ย่อ / ขยายเมนู">${svg('collapse')}</button></div>
    <div class="sb-pop sb-swpop" id="sbSwPop" hidden><div class="sb-poph">สลับระบบ</div>${APPS.map(([k, t, ic, d, h]) => `<a class="sb-gi sb-app${k === CTX ? ' cur' : ''}" href="${h}" data-app="${k}" style="display:none;"><span class="sb-gic">${svg(ic)}</span><span class="sb-gt"><b>${esc(t)}</b><small>${esc(d)}</small></span>${k === CTX ? '<span class="sb-ck">✓</span>' : ''}</a>`).join('')}</div>
    <div class="nav sb-nav" role="navigation">${nav}</div>
    <div class="sb-ft">
      <div class="sb-usr"><div class="sb-av" id="sbAv">·</div><div class="sb-who"><b id="sbName">—</b><small id="sbRole"></small></div>
        <button type="button" class="sb-ib sb-gear" id="sbGear" aria-haspopup="true" aria-expanded="false" data-label="ระบบ · ตั้งค่า">${svg('gear')}<i class="sb-gdot" id="sbGearDot" hidden></i></button></div>
      <div class="sb-st"><div class="sb-st1"><i class="sb-dot" data-label="เชื่อมต่อฐานข้อมูลแล้ว"></i>${DASH ? '<span class="sb-tx sb-main" id="cacheStatus">เชื่อมต่อแล้ว</span>' : '<span class="sb-tx sb-main" id="lastUpdate">เชื่อมต่อแล้ว</span>'}</div><div class="sb-st2w">${DASH ? '<span class="sb-tx sb-st2" id="lastUpdate"></span>' : ''}${BUILD ? `<span class="sb-ver" data-label="เวอร์ชันของหน้าเว็บ">v${esc(BUILD.replace(/^v/, ''))}</span>` : ''}</div></div>
      ${legacy}
    </div>
    <div class="sb-pop sb-gpop" id="sbGearPop" hidden><div class="sb-poph">ระบบ</div>
      ${gi('sbProf', 'user', 'โปรไฟล์ของฉัน', 'ชื่อ · ธีม · ขนาดตัวอักษร')}
      ${gi('sbWn', 'spark', 'มีอะไรใหม่', 'บันทึกอัปเดตของเว็บ', ' style="display:none;"').replace('</span></button>', '</span><span class="wn-dot" id="wnDot" style="display:none;"></span></button>')}
      ${gi('sbSet', 'sliders', 'ตั้งค่า', 'ผู้ใช้ & สิทธิ์ · ลบข้อมูล', ' style="display:none;"')}
      ${gi('sbHealth', 'heart', 'สถานะระบบ', 'รอบดึงข้อมูล · Data Guard', ' style="display:none;"')}
      <div class="sb-popsep"></div>
      ${DASH ? gi('sbRefresh', 'refresh', 'รีเฟรชข้อมูล Dashboard', '') : ''}
      ${gi('sbTheme', 'moon', 'โหมดมืด / สว่าง', '')}
      ${gi('sbLogout', 'logout', 'ออกจากระบบ', '')}
    </div>
  </aside><div class="sb-fly" id="sbFly"></div>`;

  const css = `
  body.has-sb { --sb-w: 208px; }
  body.has-sb.sb-mini { --sb-w: 64px; }
  body.has-sb:not(.sb-dash) { padding-left: var(--sb-w); transition: padding-left .18s ease; }
  body.has-sb > nav, body.has-sb .side, body.has-sb .wh-side { display: none !important; }   /* เมนูเดิมของหน้า upload / health / admin (ซ่อนไว้ ปุ่มเดิมยังทำงานผ่านเมนูนี้) */
  .sb { position: fixed; top: 0; left: 0; bottom: 0; width: var(--sb-w); background: var(--bg2); border-right: 1px solid var(--border); display: flex; flex-direction: column; z-index: 100; transition: width .18s ease; font-family: 'Sarabun', sans-serif; padding-top: env(safe-area-inset-top, 0px); }
  .sb-h { display: flex; align-items: center; gap: 6px; padding: 10px 10px 10px 10px; border-bottom: 1px solid var(--border); min-height: 58px; }
  .sb-mark { width: 28px; height: 28px; border-radius: 9px; background: var(--accent, #b8862f); color: #fff; display: grid; place-items: center; font-weight: 700; font-size: 16px; flex: none; }
  .sb-brand { min-width: 0; overflow: hidden; white-space: nowrap; text-align: left; line-height: 1.35; } .sb-brand b { display: block; font-size: 14px; overflow: hidden; text-overflow: ellipsis; color: var(--text); } .sb-brand small { display: block; font-size: 11px; color: var(--text3); }
  /* (2026-12-03) ปุ่มสลับระบบ (หัวเมนู) + กล่องลอย สลับระบบ / ฟันเฟือง */
  .sb-sw { flex: 1; min-width: 0; display: flex; align-items: center; gap: 6px; padding: 6px 5px; margin: 0; border: 1px solid var(--border); border-radius: 10px; background: var(--bg2); color: inherit; font: inherit; cursor: pointer; text-align: left; }
  .sb-sw:hover, .sb-sw[aria-expanded="true"] { border-color: var(--accent); } .sb-sw.solo { cursor: default; } .sb-sw.solo:hover { border-color: var(--border); } .sb-sw.solo .sb-cv { display: none; }
  .sb-cv { margin-left: auto; font-size: 11px; color: var(--text3); flex: none; }
  .sb-pop { position: fixed; z-index: 1300; width: 290px; background: var(--bg2); border: 1px solid var(--border); border-radius: 12px; box-shadow: 0 12px 32px rgba(0,0,0,.2); padding: 6px; font-family: 'Sarabun', sans-serif; color: var(--text); }
  .sb-pop[hidden] { display: none; }
  .sb-poph { font-size: 11px; font-weight: 600; color: var(--text3); padding: 6px 10px 4px; }
  .sb-gi { display: flex; align-items: center; gap: 12px; width: 100%; padding: 8px 10px; border: 0; border-radius: 9px; background: none; color: var(--text); font: inherit; text-align: left; text-decoration: none; cursor: pointer; }
  .sb-gi:hover, .sb-gi.cur { background: var(--bg3); }
  .sb-gic { width: 32px; height: 32px; border-radius: 9px; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent-text, var(--accent)); flex: none; } .sb-gic .sb-ic { width: 16px; height: 16px; }
  .sb-gt { min-width: 0; line-height: 1.35; } .sb-gt b { display: block; font-size: 13px; font-weight: 600; } .sb-gt small { display: block; font-size: 12px; color: var(--text3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sb-ck { margin-left: auto; color: var(--accent-text, var(--accent)); font-weight: 700; }
  .sb-gi .wn-dot { margin-left: auto; }
  .sb-popsep { height: 1px; background: var(--border); margin: 6px 4px; }
  .sb-pf-bg { position: fixed; inset: 0; z-index: 400; background: rgba(0,0,0,.45); display: grid; place-items: center; font-family: 'Sarabun', sans-serif; }
  .sb-pf { width: min(420px, calc(100vw - 32px)); background: var(--bg2); color: var(--text); border-radius: 14px; box-shadow: 0 18px 50px rgba(0,0,0,.35); overflow: hidden; }
  .sb-pf-h { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px; border-bottom: 1px solid var(--border); font-size: 16px; font-weight: 700; }
  .sb-pf-h button { border: 0; background: none; color: var(--text3); font-size: 20px; cursor: pointer; }
  .sb-pf-b { padding: 14px 18px; display: flex; flex-direction: column; gap: 14px; }
  .sb-pf-l { font-size: 13px; color: var(--text2); font-weight: 600; margin-bottom: 6px; display: block; }
  .sb-pf-l small { font-weight: 400; color: var(--text3); }
  .sb-pf input:not([type]) { width: 100%; box-sizing: border-box; height: 36px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg3); color: var(--text); font: inherit; font-size: 14px; outline: none; }
  .sb-pf input:not([type]):focus { border-color: var(--accent); }
  .sb-pf-seg { display: flex; gap: 6px; } .sb-pf-seg button { flex: 1; height: 34px; border-radius: 8px; border: 1px solid var(--border); background: none; color: var(--text2); font: inherit; font-size: 13px; cursor: pointer; }
  .sb-pf-seg button.on { border-color: var(--accent); background: var(--accent-soft, rgba(184,134,11,.12)); color: var(--text); font-weight: 600; }
  .sb-pf-f { display: flex; justify-content: flex-end; gap: 8px; padding: 12px 18px; border-top: 1px solid var(--border); }
  .sb-pf-f button { height: 34px; padding: 0 16px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg2); color: var(--text); font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
  .sb-pf-f button.pri { background: var(--accent); border-color: var(--accent); color: #fff; } .sb-pf-f button:disabled { opacity: .6; cursor: default; }
  .sb-pf-err { color: var(--bad, #e5484d); font-size: 13px; min-height: 0; }
  .sb-pf-fz { display: flex; align-items: center; gap: 12px; } .sb-pf-fz input { flex: 1; height: 20px; margin: 0; accent-color: var(--accent); } .sb-pf-fz b { min-width: 46px; text-align: right; font-size: 14px; }
  .sb-pf-auto input { width: 16px; height: 16px; margin: 0; accent-color: var(--accent); flex: none; } .sb-pf-auto { display: flex; align-items: center; gap: 6px; margin-top: 8px; font-size: 13px; color: var(--text2); cursor: pointer; } .sb-pf-auto small { color: var(--text3); }
  .sb-gpop .sb-gi:not([id="sbWn"]):not([id="sbSet"]):not([id="sbHealth"]) .sb-gic { background: none; color: var(--text2); }
  .sb-gear { position: relative; margin-left: auto; } .sb-gear[aria-expanded="true"] { border-color: var(--accent); color: var(--text); }
  .sb-gdot { position: absolute; top: -3px; right: -3px; width: 8px; height: 8px; border-radius: 50%; background: var(--red, #ef4444); border: 2px solid var(--bg2); } .sb-gdot[hidden] { display: none; }
  .sb-tg { margin-left: auto; width: 26px; height: 26px; border-radius: 7px; border: 1px solid var(--border); background: transparent; color: var(--text2); display: grid; place-items: center; cursor: pointer; flex: none; padding: 0; }
  .sb-tg:hover { background: var(--bg3); color: var(--text); } .sb-tg .sb-ic { width: 14px; height: 14px; transition: transform .18s; }
  .sb-nav { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 8px 8px 12px; }
  .sb .sb-nav { display: block; height: auto; border: 0; position: static; top: auto; z-index: auto; background: none; box-shadow: none; backdrop-filter: none; justify-content: normal; align-items: normal; }   /* กัน CSS nav { … } ของแต่ละหน้า */
  .sb .nav-item { display: flex; align-items: center; gap: 10px; width: 100%; padding: 7px 10px; margin: 0; border: 0; border-left: 0; border-radius: 8px; color: var(--text2); background: none; font: inherit; font-size: 13px; font-weight: 500; text-decoration: none; cursor: pointer; text-align: left; position: relative; white-space: nowrap; }
  .sb .nav-item:hover { background: var(--bg3); color: var(--text); }
  .sb .nav-item.active { background: var(--accent-soft); color: var(--text); font-weight: 600; }
  .sb .nav-item.active::before { content: ""; position: absolute; left: -8px; top: 7px; bottom: 7px; width: 3px; border-radius: 0 3px 3px 0; background: var(--accent); }
  .sb .nav-item.nav-sub { padding-left: 10px; font-size: 13px; }
  .sb .sb-subs .nav-item.nav-sub { padding: 5px 8px 5px 38px; font-size: 13px; }
  .sb .nav-icon { display: inline-flex; flex: none; } .sb-ic { width: 18px; height: 18px; flex: none; }
  .sb-tx { overflow: hidden; text-overflow: ellipsis; } .sb .sb-proxy-wh { gap: 8px; padding-left: 9px; padding-right: 7px; }
  .sb .nav-group-label { display: flex; align-items: center; gap: 10px; padding: 7px 10px; margin: 0; border-radius: 8px; font-size: 13px; font-weight: 500; color: var(--text2); white-space: nowrap; }
  .sb .nav-group-toggle { cursor: pointer; } .sb .nav-group-toggle:hover { background: var(--bg3); color: var(--text); }
  .sb .nav-group-chevron { margin-left: auto; font-size: 11px; color: var(--text3); transition: transform .15s; } .sb .nav-group-chevron.open { transform: rotate(90deg); }
  .sb .sb-back { color: var(--text2); border: 1px solid var(--border); margin: 2px 0 6px; }   /* หน้าระบบ: ปุ่มกลับ Dashboard */
  .sb .sb-sec { display: block; margin: 14px 10px 4px; padding: 0; border-top: 0; border-radius: 0; font-size: 11px; font-weight: 600; color: var(--text3); letter-spacing: .02em; }   /* (2026-12-03) หัวข้อเมนูแบบตัวหนังสือ ไม่มีเส้นคั่น */
  .sb .sb-nav > .sb-sec:first-child { margin-top: 4px; }
  .sb .wn-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--red, #ef4444); margin-left: auto; flex: none; }
  .sb-ft { border-top: 1px solid var(--border); padding: 10px; }
  .sb-usr { display: flex; align-items: center; gap: 10px; padding: 6px; }
  .sb-av { width: 32px; height: 32px; border-radius: 50%; background: var(--accent-soft); color: var(--accent); display: grid; place-items: center; font-weight: 700; font-size: 13px; flex: none; border: 1px solid var(--border); }
  .sb-who { min-width: 0; line-height: 1.25; } .sb-who b { display: block; font-size: 13px; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .sb-who small { display: block; font-size: 11px; color: var(--text3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  /* (2026-11-18) กล่องสถานะเดียว: บรรทัดบน = สถานะข้อมูล · บรรทัดล่าง = ข้อมูลถึงวันไหน · เลขเวอร์ชันย้ายไปท้ายแถวปุ่ม */
  .sb-st { margin: 6px 0 10px; padding: 8px 10px; border: 1px solid var(--border); border-radius: 9px; background: var(--bg2); font-size: 12px; color: var(--text3); line-height: 1.35; }
  .sb-st1 { display: flex; align-items: center; gap: 7px; min-width: 0; } .sb-main { font-size: 13px; font-weight: 600; color: var(--text2); white-space: nowrap; }
  .sb-st2 { display: block; padding-left: 14px; margin-top: 1px; white-space: nowrap; } .sb-st2:empty { display: none; }
  .sb-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--green, #16a34a); flex: none; }
  .sb-st2w { display: flex; align-items: baseline; gap: 6px; min-width: 0; } .sb-st2w:empty { display: none; }
  .sb-ver { margin-left: auto; align-self: center; font-size: 11px; color: var(--text3); white-space: nowrap; }
  .sb-note { display: block; font-size: 11px; color: var(--text3); line-height: 1.4; padding: 0 6px; }
  .sb-note:empty { display: none; }
  .sb-bar { height: 4px; background: var(--bg3); border-radius: 3px; overflow: hidden; margin: 4px 6px 6px; } .sb-bar > div { width: 0%; height: 100%; background: var(--accent); transition: width .3s ease; }
  .sb-acts { display: flex; gap: 6px; align-items: center; }
  .sb-ib { flex: none; width: 34px; height: 30px; border-radius: 8px; border: 1px solid var(--border); background: transparent; color: var(--text2); display: grid; place-items: center; cursor: pointer; padding: 0; }
  .sb-ib:hover { background: var(--bg3); color: var(--text); } .sb-ib .sb-ic { width: 16px; height: 16px; }
  .sb-fly { position: fixed; z-index: 1200; display: none; background: var(--bg2); border: 1px solid var(--border); border-radius: 10px; box-shadow: 0 8px 24px rgba(0,0,0,.18); padding: 6px; min-width: 180px; font-family: 'Sarabun', sans-serif; color: var(--text); }
  .sb-fly.tip { min-width: 0; padding: 5px 10px; font-size: 12px; white-space: nowrap; }
  .sb-fly:not(.tip)::before { content: ''; position: absolute; left: -16px; top: -8px; bottom: -8px; width: 16px; }   /* (2026-11-05) สะพานล่องหนระหว่างไอคอนกับเมนูย่อย — เลื่อนเมาส์ข้ามช่องว่างแล้วเมนูไม่หาย */
  .sb-fly .t { font-size: 12px; font-weight: 600; padding: 5px 8px 6px; }
  .sb-fly a, .sb-fly button { display: block; width: 100%; text-align: left; padding: 6px 8px; border: 0; border-radius: 7px; background: none; font: inherit; font-size: 13px; color: var(--text2); text-decoration: none; cursor: pointer; white-space: nowrap; }
  .sb-fly a:hover, .sb-fly button:hover { background: var(--bg3); color: var(--text); }
  .sb .sb-tag { margin-left: auto; font-size: 11px; line-height: 16px; padding: 0 6px; border-radius: 999px; background: var(--warn-bg); color: var(--warn); font-weight: 600; flex: none; }
  body.sb-mini .sb-tag,
  body.sb-mini .sb-brand, body.sb-mini .sb-tx, body.sb-mini .nav-group-chevron, body.sb-mini .sb-subs, body.sb-mini .sb-who, body.sb-mini .sb-ver, body.sb-mini .sb-note { display: none !important; }
  body.sb-mini .sb-h { flex-direction: column; padding: 12px 0 10px; gap: 8px; } body.sb-mini .sb-tg { margin: 0; } body.sb-mini .sb-tg .sb-ic { transform: rotate(180deg); }
  body.sb-mini .sb-nav { padding: 8px 10px 12px; } body.sb-mini .sb .nav-item, body.sb-mini .sb .nav-group-label:not(.sb-sec) { justify-content: center; padding: 9px 0; }
  body.sb-mini .sb .sb-sec { font-size: 0; margin: 10px 4px 6px; padding: 0; }
  body.sb-mini .sb .sb-nav .wn-dot { position: absolute; top: 6px; right: 8px; }
  body.sb-mini .sb-sw { flex: none; border: 0; padding: 0; background: none; } body.sb-mini .sb-cv { display: none; } body.sb-mini .sb-usr { flex-direction: column; gap: 8px; } body.sb-mini .sb-gear { margin: 0; }
  body.sb-mini .sb-usr { justify-content: center; padding: 6px 0; } body.sb-mini .sb-st { border: 0; background: none; padding: 4px 0 8px; margin: 0; } body.sb-mini .sb-st1 { justify-content: center; } body.sb-mini .sb-ib { width: 100%; } body.sb-mini .sb-acts { flex-direction: column; }
  @media (max-width: 760px) { body.has-sb { --sb-w: 64px; } }
  /* (2026-12-09) ขนาดตัวอักษรตามโปรไฟล์ (เล็ก / กลาง / ใหญ่) = ย่อ / ขยายเฉพาะเนื้อหา ไม่รวมเมนูซ้าย · เมนูซ้ายกว้างเท่าเดิม จึงต้องหารระยะเว้นด้วย zoom */
  .sb-zc { zoom: var(--uiz, 1); }
  .main.sb-zc { margin-left: calc(var(--sb-w, 208px) / var(--uiz, 1)); min-height: calc(100vh / var(--uiz, 1)); }`;

  const st = document.createElement('style'); st.id = 'sbStyle'; st.textContent = css; document.head.appendChild(st);
  M.outerHTML = html;
  const B = document.body, mq = window.matchMedia ? matchMedia('(max-width: 760px)') : null;
  // (2026-12-03) โน้ตบุ๊กจอเล็ก (กว้าง ≤ 1366px เช่น MacBook 13") เริ่มแบบเมนูย่อเหลือไอคอน ให้ตาราง / กราฟมีที่พอโดยไม่ต้องย่อตัวหนังสือ · ถ้าเคยกดขยายเองจะจำตามที่เลือก
  const nq = window.matchMedia ? matchMedia('(max-width: 1366px)') : null;
  B.classList.add('has-sb'); if (DASH) B.classList.add('sb-dash');
  // (2026-12-09) ขนาดตัวอักษรทั้งเว็บ: จำตามบัญชี (ui_prefs.font) + จำไว้ในเครื่องให้ใช้ได้ทันทีตอนเปิดหน้า (ไม่ต้องรอโหลดสิทธิ์)
  // ค่าที่เก็บ: 'auto' (ค่าเริ่มต้น · ตามความกว้างจอ) หรือ % 80–120 · ค่าเดิม s / m / l = 90 / 100 / 110
  const FZ = { s: 90, m: 100, l: 110 };
  const autoPct = () => { const w = window.innerWidth || 1440; return w >= 1440 ? 100 : w >= 1280 ? 95 : 90; };   // จอเล็ก = ย่อนิดเดียว (เคยย่อ 90 / 82% ทั้งเว็บแล้วตัวเล็กเกินบน Mac)
  const pctOf = f => f == null || f === '' || f === 'auto' ? autoPct() : FZ[f] || (Number(f) >= 80 && Number(f) <= 120 ? Number(f) : 100);
  let fontPref = 'auto';
  const applyFont = (f, keep) => {
    if (!keep) { fontPref = f == null || f === '' ? 'auto' : f; try { localStorage.setItem('deesay_font', String(fontPref)); } catch (e) {} }
    const z = pctOf(f) / 100;
    document.documentElement.style.setProperty('--uiz', z);
    window.dispatchEvent(new CustomEvent('deesay-zoom', { detail: z }));
    if (document.querySelector('.ch-main')) return;   // หน้าแชทย่อเอง (chat.js · ต้องคิดความกว้างช่องที่ลากด้วย)
    const el = document.querySelector('.main') || document.querySelector('.wh-main') || document.querySelector('body > main') || document.querySelector('main');
    if (el) el.classList.toggle('sb-zc', z !== 1);
  };
  window.deesayZoom = () => pctOf(fontPref) / 100;
  try { applyFont(localStorage.getItem('deesay_font') || 'auto'); } catch (e) {}
  window.addEventListener('resize', () => { if (fontPref === 'auto') applyFont('auto', true); });
  window.addEventListener('deesay-prefs', () => applyFont(((window.Auth && Auth.perm && Auth.perm.prefs) || {}).font));
  // กราฟ Chart.js ในเนื้อหาที่ถูกย่อ / ขยาย: คิดตำแหน่งเมาส์จากขนาดที่เห็นจริง (ตัวเดียวกับ dashboard.html · ลงทะเบียนครั้งเดียว)
  try { if (window.Chart && Chart.register && !(Chart.registry && Chart.registry.plugins.get && Chart.registry.plugins.get('zoomFix'))) Chart.register({ id: 'zoomFix', beforeEvent(chart, args) {
    const e = args.event, n = e && e.native; if (!n) return;
    const p = n.touches && n.touches.length ? n.touches[0] : n.changedTouches && n.changedTouches.length ? n.changedTouches[0] : n;
    if (p.clientX == null) return;
    const r = chart.canvas.getBoundingClientRect(); if (!r.width || !r.height) return;
    const sx = chart.width / r.width, sy = chart.height / r.height; if (Math.abs(sx - 1) < 0.005 && Math.abs(sy - 1) < 0.005) return;
    e.x = (p.clientX - r.left) * sx; e.y = (p.clientY - r.top) * sy;
    if (typeof chart.isPointInArea === 'function') args.inChartArea = chart.isPointInArea(e);
  } }); } catch (e) {}
  const setMini = on => { B.classList.toggle('sb-mini', !!on); };
  const autoMini = () => { let pref = null; try { pref = localStorage.getItem('sbMini'); } catch (x) {} return (mq && mq.matches) || pref === '1' || (pref == null && nq && nq.matches); };
  try { setMini(autoMini()); } catch (e) {}
  [mq, nq].forEach(q => { if (q && q.addEventListener) q.addEventListener('change', () => setMini(autoMini())); });
  const fly = document.getElementById('sbFly'); let flyT = null;
  const hideFly = () => { fly.style.display = 'none'; };
  document.getElementById('sbToggle').onclick = () => {
    const on = !B.classList.contains('sb-mini'); setMini(on); hideFly();
    try { localStorage.setItem('sbMini', on ? '1' : '0'); } catch (e) {}
    setTimeout(() => window.dispatchEvent(new Event('resize')), 200);   // ให้กราฟ / ตารางจัดความกว้างใหม่
  };

  // ── ตอนย่อ: ชี้ไอคอน = ชื่อ · ชี้กลุ่ม = เมนูย่อยลอย (กดแล้วไปกดรายการจริงในเมนู) ──
  const aside = document.getElementById('sbAside');
  const showFor = el => {
    const mini = B.classList.contains('sb-mini'), isBtn = el.matches('.sb-ib, .sb-tg, .sb-dot');
    if (!mini && !isBtn) return;
    if (document.querySelector('.sb-pop:not([hidden])')) return;   // กล่องสลับระบบ / ฟันเฟืองเปิดอยู่ → ไม่ขึ้นป้ายชื่อทับ
    clearTimeout(flyT);
    const r = el.getBoundingClientRect(), g = el.matches('.nav-group-toggle') ? document.getElementById('navGroup-' + el.dataset.g) : null;
    if (g && mini) {
      fly.className = 'sb-fly';
      fly.innerHTML = `<div class="t">${esc(el.dataset.label)}</div>`;
      g.querySelectorAll('.nav-item').forEach(it => { const b = document.createElement('button'); b.type = 'button'; b.textContent = it.dataset.label || it.textContent.trim(); b.onclick = () => { hideFly(); it.click(); }; fly.appendChild(b); });
    } else { fly.className = 'sb-fly tip'; fly.textContent = el.dataset.label || el.textContent.trim(); }
    fly.style.display = 'block'; fly._for = el;
    const top = fly.classList.contains('tip') ? r.top + (r.height - fly.offsetHeight) / 2 : r.top - 6;
    fly.style.left = (r.right + 8) + 'px'; fly.style.top = Math.max(8, Math.min(top, innerHeight - fly.offsetHeight - 8)) + 'px';
  };
  // (2026-11-05) เมนูย่อยเปิดอยู่ แล้วเมาส์ผ่านไอคอนอื่นระหว่างทางไปเมนูย่อย → รอ 300 มิลลิวินาทีก่อนเปลี่ยน (เดิมเปลี่ยนทันที เมนูย่อยหายก่อนเลือกทัน)
  let swT = null;
  aside.addEventListener('mouseover', e => {
    const el = e.target.closest('.nav-item, .nav-group-toggle, .sb-ib, .sb-tg, .sb-dot');
    if (!el || !aside.contains(el) || el.offsetParent === null) return;
    clearTimeout(swT);
    if (fly.style.display === 'block' && !fly.classList.contains('tip') && fly._for !== el) { swT = setTimeout(() => showFor(el), 300); return; }
    showFor(el);
  });
  aside.addEventListener('mouseout', e => { if (!aside.contains(e.relatedTarget) || !e.relatedTarget.closest('.nav-item, .nav-group-toggle, .sb-ib, .sb-tg, .sb-dot')) flyT = setTimeout(hideFly, 350); });
  fly.addEventListener('mouseenter', () => { clearTimeout(flyT); clearTimeout(swT); }); fly.addEventListener('mouseleave', () => { flyT = setTimeout(hideFly, 350); });
  // ตอนย่อ: กดไอคอนกลุ่ม = เปิดเมนูย่อยลอย (ใช้ได้บนจอสัมผัสที่ไม่มีการชี้) แทนการกางกลุ่มในแถบแคบ
  aside.addEventListener('click', e => { const g = e.target.closest('.nav-group-toggle'); if (B.classList.contains('sb-mini') && g) { e.stopPropagation(); showFor(g); } }, true);

  // ── กล่องลอย: สลับระบบ (หัวเมนู) / ระบบ (ฟันเฟือง) · กดข้างนอก / Esc = ปิด ──
  const pops = [['sbSw', 'sbSwPop'], ['sbGear', 'sbGearPop']];
  const closePops = () => pops.forEach(([b, p]) => { document.getElementById(p).hidden = true; document.getElementById(b).setAttribute('aria-expanded', 'false'); });
  const openPop = (b, p) => {
    const btn = document.getElementById(b), pop = document.getElementById(p), was = !pop.hidden;
    closePops(); hideFly(); if (was || btn.classList.contains('solo')) return;
    pop.hidden = false; btn.setAttribute('aria-expanded', 'true');
    const r = btn.getBoundingClientRect(), a = aside.getBoundingClientRect(), mini = B.classList.contains('sb-mini');
    if (b === 'sbSw') { pop.style.left = (mini ? a.right + 8 : r.left) + 'px'; pop.style.top = (mini ? r.top : r.bottom + 6) + 'px'; pop.style.bottom = ''; }
    else { pop.style.left = (mini ? a.right + 8 : a.right - 40) + 'px'; pop.style.top = ''; pop.style.bottom = Math.max(8, innerHeight - r.bottom) + 'px'; }
  };
  pops.forEach(([b, p]) => { document.getElementById(b).onclick = e => { e.stopPropagation(); openPop(b, p); }; document.getElementById(p).addEventListener('click', e => e.stopPropagation()); });
  document.addEventListener('click', closePops); document.addEventListener('keydown', e => { if (e.key === 'Escape') closePops(); });
  window.addEventListener('resize', closePops);
  const pick = ids => ids.map(id => document.getElementById(id)).find(Boolean);
  const toggleThemeNow = () => {
    if (DASH && typeof window.toggleTheme === 'function') return window.toggleTheme();
    const b = pick(['themeBtnSide', 'themeBtn', 'themeToggleBtn']);
    if (b) return b.click();
    const light = B.classList.toggle('light-theme'); try { localStorage.setItem('deesay_theme', light ? 'light' : 'dark'); } catch (e) {}
  };
  // (2026-12-08) ธีม / ขนาดตัวอักษร / ชื่อ จำตามบัญชี (user_profiles.ui_prefs) — เข้าเครื่องไหนก็ได้ค่าเดิม
  const curTheme = () => B.classList.contains('light-theme') ? 'light' : 'dark';
  const setTheme = t => { if (t && t !== curTheme()) toggleThemeNow(); };
  const savePrefs = (prefs, name) => window.Auth && Auth.rpc ? Auth.rpc('my_profile_set', { p_name: name == null ? null : name, p_prefs: prefs || null })
    .then(r => { const p = Auth.perm; if (p && r) { p.prefs = r.prefs || {}; if (r.name) p.name = r.name; } window.dispatchEvent(new CustomEvent('deesay-prefs', { detail: r })); return r; }) : Promise.reject(new Error('ยังไม่ได้เข้าสู่ระบบ'));
  window.deesayPrefs = () => (window.Auth && Auth.perm && Auth.perm.prefs) || {};
  document.getElementById('sbTheme').onclick = () => {
    closePops(); toggleThemeNow();
    setTimeout(() => savePrefs({ theme: curTheme() }).catch(() => {}), 50);
  };
  document.getElementById('sbProf').onclick = () => { closePops(); openProfile(); };
  function openProfile() {
    const p = (window.Auth && Auth.perm) || {}, pr = p.prefs || {};
    const st = { name: p.name || '', theme: curTheme(), font: pr.font == null ? 'auto' : pr.font }, font0 = st.font;
    const pctNow = () => pctOf(st.font);
    const bg = document.createElement('div'); bg.className = 'sb-pf-bg';
    const seg = (k, opts) => `<div class="sb-pf-seg" data-k="${k}">${opts.map(([v, t]) => `<button type="button" data-v="${v}" class="${st[k] === v ? 'on' : ''}">${t}</button>`).join('')}</div>`;
    bg.innerHTML = `<div class="sb-pf" role="dialog" aria-modal="true" aria-label="โปรไฟล์ของฉัน"><div class="sb-pf-h">โปรไฟล์ของฉัน<button type="button" data-x aria-label="ปิด">✕</button></div>
      <div class="sb-pf-b">
        <div><label class="sb-pf-l" for="sbPfName">ชื่อที่แสดง <small>· ขึ้นในแชท / Note / ระบบ (ลูกค้าไม่เห็น)</small></label><input id="sbPfName" maxlength="40" value="${esc(st.name)}" autocomplete="off"></div>
        <div><span class="sb-pf-l">ธีม</span>${seg('theme', [['dark', 'มืด'], ['light', 'สว่าง']])}</div>
        <div><span class="sb-pf-l">ขนาดตัวอักษร <small>· ทุกหน้า (ไม่รวมเมนูซ้าย)</small></span><div class="sb-pf-fz"><input type="range" id="sbPfFz" min="80" max="120" step="5" value="${pctNow()}" aria-label="ขนาดตัวอักษร (%)"><b id="sbPfFzV">${pctNow()}%</b></div>
          <label class="sb-pf-auto"><input type="checkbox" id="sbPfAuto" ${st.font === 'auto' ? 'checked' : ''}> ตามขนาดจออัตโนมัติ <small>(จอนี้ = ${autoPct()}%)</small></label></div>
        <div class="sb-pf-err" id="sbPfErr"></div>
        <small style="color:var(--text3);font-size:12px">${esc(p.email || '')} · จำค่าตามบัญชี เข้าเครื่องไหนก็ได้ค่าเดิม</small>
      </div>
      <div class="sb-pf-f"><button type="button" data-x>ยกเลิก</button><button type="button" class="pri" id="sbPfOk">บันทึก</button></div></div>`;
    document.body.appendChild(bg);
    let saved = false;
    const close = () => { if (!saved) applyFont(font0, true); bg.remove(); document.removeEventListener('keydown', onKey); };   // ยกเลิก = กลับขนาดเดิม
    const fz = bg.querySelector('#sbPfFz'), fzv = bg.querySelector('#sbPfFzV'), au = bg.querySelector('#sbPfAuto');
    fz.addEventListener('input', () => { st.font = Number(fz.value); au.checked = false; fzv.textContent = fz.value + '%'; applyFont(st.font, true); });   // ลากแล้วเห็นทันที
    au.addEventListener('change', () => { st.font = au.checked ? 'auto' : Number(fz.value); if (au.checked) { fz.value = autoPct(); fzv.textContent = autoPct() + '%'; } applyFont(st.font, true); });
    const onKey = e => { if (e.key === 'Escape') close(); }; document.addEventListener('keydown', onKey);
    bg.addEventListener('click', e => {
      if (e.target === bg || e.target.closest('[data-x]')) return close();
      const b = e.target.closest('.sb-pf-seg button'); if (b) { const k = b.parentNode.dataset.k; st[k] = b.dataset.v; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); }
    });
    const ok = bg.querySelector('#sbPfOk'), err = bg.querySelector('#sbPfErr'), inp = bg.querySelector('#sbPfName');
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok.click(); });
    ok.onclick = async () => {
      const name = inp.value.trim(); if (!name) { err.textContent = 'ยังไม่ได้ใส่ชื่อ'; inp.focus(); return; }
      ok.disabled = true; err.textContent = '';
      try {
        const r = await savePrefs({ theme: st.theme, font: st.font }, name === (p.name || '') ? null : name);
        setTheme(st.theme); saved = true; applyFont(st.font);
        if (r && r.name) { const nm = document.getElementById('sbName'), av = document.getElementById('sbAv'); if (nm) nm.textContent = r.name; if (av) av.textContent = (r.name.trim()[0] || '·').toUpperCase(); }
        close();
      } catch (e) { err.textContent = 'บันทึกไม่สำเร็จ: ' + (e.message || e); ok.disabled = false; }
    };
    setTimeout(() => inp.focus(), 0);
  }
  document.getElementById('sbLogout').onclick = () => {
    const b = DASH ? null : pick(['logoutBtnSide', 'logoutBtn']);
    if (b) return b.click();
    if (window.Auth && Auth.signOut) Auth.signOut();
  };
  { const r = document.getElementById('sbRefresh'); if (r) r.onclick = () => { closePops(); if (typeof window.refreshDashboardData === 'function') window.refreshDashboardData(); }; }
  document.getElementById('sbWn').onclick = () => { closePops(); if (typeof window.openWhatsNew === 'function') window.openWhatsNew(false); };
  document.getElementById('sbHealth').onclick = () => { location.href = 'health.html'; };
  // จุดแดง "มีอะไรใหม่" (dashboard ตั้งที่ #wnDot) → แสดงที่ปุ่มฟันเฟืองด้วย
  { const d = document.getElementById('wnDot'), g = document.getElementById('sbGearDot'); const sync = () => { g.hidden = d.style.display === 'none'; }; new MutationObserver(sync).observe(d, { attributes: true, attributeFilter: ['style'] }); }

  // ── upload: เมนูงานของหน้า → กดปุ่มโหมดเดิม · active ตามปุ่มเดิม ──
  const bindUp = () => document.querySelectorAll('.sb-proxy-up').forEach(p => {
    const o = document.getElementById(p.dataset.btn); if (!o) { p.remove(); return; }
    const sync = () => p.classList.toggle('active', o.classList.contains('active'));
    p.onclick = () => { o.click(); try { history.replaceState(null, '', location.pathname + location.search + ({ modeBtnClose: '#close' }[p.dataset.btn] || '')); } catch (e) {} }; sync();
    new MutationObserver(sync).observe(o, { attributes: true, attributeFilter: ['class'] });
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindUp); else bindUp();
  // ── warehouse: เมนูงาน → กดเมนูเดิม · active ตามเมนูเดิม (class on) ──
  document.querySelectorAll('.sb-proxy-wh').forEach(p => {
    const o = document.querySelector(`.wh-side a[data-view="${p.dataset.view}"]`); if (!o) return;
    const sync = () => p.classList.toggle('active', o.classList.contains('on'));
    p.onclick = () => o.click(); sync();
    new MutationObserver(sync).observe(o, { attributes: true, attributeFilter: ['class'] });
  });
  // ── admin: แท็บในเมนูนี้ → กดปุ่มแท็บเดิม · สถานะ active / ซ่อน ตามปุ่มเดิม ──
  document.querySelectorAll('.sb-proxy').forEach(p => {
    const o = document.querySelector(`.side .side-item[data-tab="${p.dataset.proxy}"]`); if (!o) return;
    const sync = () => { p.classList.toggle('active', o.classList.contains('active')); p.style.display = o.style.display === 'none' ? 'none' : ''; };
    p.onclick = () => o.click(); sync();
    new MutationObserver(sync).observe(o, { attributes: true, attributeFilter: ['class', 'style'] });
  });

  // ── ชื่อผู้ใช้ + สิทธิ์ (รอ Auth โหลดสิทธิ์เสร็จ) — ระบบที่เข้าได้ · เมนูนำเข้าข้อมูล / ตั้งค่า ตามสิทธิ์ · หน้าอื่นที่ไม่ใช่ dashboard: ซ่อนหน้าที่ไม่มีสิทธิ์ ──
  let tries = 0;
  const waitPerm = () => {
    const p = window.Auth && Auth.perm;
    if (!p) { if (++tries < 120) setTimeout(waitPerm, 250); return; }
    const name = p.name || String(p.email || '').split('@')[0] || '—';
    const setT = (id, v) => { const x = document.getElementById(id); if (x) x.textContent = v; };   // (2026-10-28) หน้าที่ไม่มีสิทธิ์อาจไม่มีกล่องนี้
    setT('sbName', name);
    applyFont((p.prefs || {}).font);   // (2026-12-09) ขนาดตัวอักษรตามบัญชี
    { const t = p.prefs && p.prefs.theme; if (t && t !== curTheme()) {   // (2026-12-08) ธีมตามบัญชี (เครื่องใหม่ / เปลี่ยนจากเครื่องอื่น)
      if (DASH) { B.classList.toggle('light-theme', t === 'light'); try { localStorage.setItem('deesay_theme', t); } catch (e) {} const tb = document.getElementById('themeToggleBtn'); if (tb) tb.textContent = t === 'light' ? '☀️ โหมดสว่าง' : '🌙 โหมดมืด'; }   // ยังไม่วาดหน้าใหม่ — กราฟที่วาดหลังจากนี้ใช้สีตามธีมเอง
      else setTheme(t);
    } }
    setT('sbRole', p.is_admin ? 'ผู้ดูแลระบบ' : (p.email || 'ผู้ใช้งาน'));
    setT('sbAv', (name.trim()[0] || '·').toUpperCase());
    // ระบบที่เข้าได้ (Auth.apps ตัวเดียวกับหน้าเลือกระบบ) · เข้าได้ระบบเดียว = หัวเมนูเป็นชื่อเฉย ๆ ไม่มีรายการให้สลับ
    const ap = Auth.apps ? Auth.apps(p) : { dash: true };
    const can = { dash: ap.withTools || ap.dash, mgmt: ap.mgmt, wh: ap.wh, chat: ap.chat };
    if (!ap.dash) { const d = document.querySelector('.sb-app[data-app="dash"]'); if (d) d.href = p.is_admin || p.can_upload ? 'upload.html' : 'admin.html'; }   // ไม่มีหน้า Dashboard (มีแต่อัปโหลด / ตั้งค่า)
    let n = 0; document.querySelectorAll('.sb-app').forEach(a => { const ok = !!can[a.dataset.app]; a.style.display = ok ? '' : 'none'; if (ok) n++; });
    { const sw = document.getElementById('sbSw'); if (sw && n < 2 && CTX !== 'set') sw.classList.add('solo'); }   // (2026-12-03) บางหน้าไม่มีหัวสลับแอป
    // สิทธิ์ของเมนูระบบ: admin = ผู้ดูแลระบบ · cfg = ผู้ดูแล / จัดการสินค้า · upload = ผู้ดูแล / อัปโหลด
    const need = { admin: !!p.is_admin, cfg: !!(p.is_admin || p.can_admin), upload: !!(p.is_admin || p.can_upload) };
    document.querySelectorAll('.sb-nav [data-need]').forEach(el => { if (!need[el.dataset.need]) el.remove(); });
    document.querySelectorAll('.sb-nav [data-sys="upload"]').forEach(el => { if (!need.upload) el.remove(); });
    if (!need.upload) document.querySelectorAll('.sb-nav .sb-proxy-up').forEach(el => el.remove());
    { const st = document.getElementById('sbSet'); if (st && (need.admin || need.upload)) { st.style.display = ''; st.onclick = () => { if (need.admin) location.href = 'admin.html'; else if (PAGE === 'upload') { location.hash = '#delete'; location.reload(); } else location.href = 'upload.html#delete'; }; } }
    { const h = document.getElementById('sbHealth'); if (h && need.admin) h.style.display = ''; }
    { const w = document.getElementById('sbWn'); if (w && DASH) w.style.display = ''; }
    if (!DASH) {
      document.querySelectorAll('.sb-nav [data-page]').forEach(el => { if (Auth.canPage && !Auth.canPage(el.dataset.page)) el.remove(); });
      document.querySelectorAll('.sb-nav .sb-subs').forEach(g => { if (!g.querySelector('.nav-item')) { g.previousElementSibling && g.previousElementSibling.remove(); g.remove(); } });
    }
    SB.tidy();
  };
  waitPerm();

  // หัวข้อที่ไม่เหลือรายการใต้หัวข้อ (ไม่มีสิทธิ์ทุกหน้า) → ซ่อนหัวข้อ · dashboard เรียกหลังกรองเมนูตามสิทธิ์ (applyPermissions)
  const tidy = () => document.querySelectorAll('.sb-nav .sb-sec').forEach(h => {
    let el = h.nextElementSibling, has = false;
    while (el && !el.classList.contains('sb-sec')) { if (el.matches('.nav-item, .nav-group-toggle') && el.style.display !== 'none') { has = true; break; } el = el.nextElementSibling; }
    h.style.display = has ? '' : 'none';
  });
  window.SB = { tidy, toggle(k) { const g = document.getElementById('navGroup-' + k), c = document.getElementById('navGroupChevron-' + k); if (!g) return; const open = g.style.display === 'none'; g.style.display = open ? 'block' : 'none'; if (c) c.classList.toggle('open', open); } };
})();
