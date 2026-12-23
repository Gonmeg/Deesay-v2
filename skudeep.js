// skudeep.js (v20261028a) — Facebook มีสรุป 4 ช่อง + กระทบยอดเหมือน TikTok (โครงเดียวกัน แถวสูงเท่ากัน) · คลิปไม่มีชื่อแสดง "คลิป …" · KOL | เซ็ต/Promotion คู่กัน เซ็ตเลือกช่องทางแล้วดูอันดับ (แบ่งหน้า)
// skudeep.js (v20261027a) — การ์ดยอดขายไม่เปิดแผง · มียอดแค่เดือนเดียวกราฟเป็นรายวัน · Facebook/TikTok สูงเท่ากัน · TikTok กระทบยอดค่า Ads + ปกคลิปสำรอง · เซ็ต/Promotion จัดอันดับแยกช่องทาง
// skudeep.js — หน้า "เจาะสินค้า" (v20260930g: คำบนจอใช้ Ads / Live ตามกฎคำยืม)
// (v20261002a: ปรับคำอธิบาย ⓘ / หมายเหตุให้สั้นลง · หัวตาราง KOL สั้นลง)
// (v20261001b: ค่า Ads / ยอดขายของงาน KOL นับตามวันที่ใช้เงิน + ยอดขายถอด VAT เท่าหน้า KOL · การ์ดกำไรระบุว่าเป็นตัวเลขบัญชี)
// (v20261110a: นับออนไลน์ / ทุกช่องทาง ตามแถบบน (ค่าเริ่มออนไลน์ — ยอดลอตตัวแทนไม่บังกราฟ / ไม่ดัน ROAS) · การ์ด 6 ใบพร้อมป้ายเทียบช่วงก่อน (RPC sku_deep_totals)
//   การ์ด Ads ไม่มีรูปในแถว (ชี้ชื่อแล้วรูปขึ้น) · Facebook มียอดขาย (Meta นับ) · คำอธิบายทั้งหมดย้ายเข้า ⓘ · แถวรวมแบบเดียวกับทั้งเว็บ)
// (v20261001a: งาน KOL ใช้ไฟล์งานทีม KOL ตามวันโพสต์ (RPC sku_deep อ่าน mv_kol_plan_jobs) · ใต้ค่าจ้างโชว์สถานะเบิกจ่ายจากฟอร์มเบิกเงิน)
// (v20260930f: ตาราง KOL กระชับ — ไอคอนช่องทาง + ชื่อช่อง + ไอคอนเปิดโพสต์ · ประเภทเป็นป้ายใต้ชื่อ)
// (v20260930e: เปิดหน้าใหม่ไม่เลือกสินค้าค้างไว้ · คลิป TikTok เฉพาะคลิปของสินค้านี้ (คลิปสินค้าอื่นสรุปแยก) · KOL แสดงชื่อช่องก่อนชื่อจริง + ลิงก์โพสต์)
// (v20260930d: เลือกสินค้าที่แถบตัวกรองด้านบน (กดค้นหา) · ตัดเส้นค่าแอดในกราฟ · โปรไม่นับตัวแทน/MT + บอกช่องทาง · ตัดราคาต่อชิ้น / กำไรขั้นบันได · โหลดแบบ skeleton เหมือนหน้าอื่น)
// (v20260930c: กราฟสลับ ยอดขาย / จำนวนชิ้น · tooltip แยกค่าแอดออกจากรายการช่องทาง · ตัวแทน / MT ไม่คิดราคาเฉลี่ย) (v20260930b: ยอดรวมใน tooltip กราฟ · สี/เบอร์รวมเท่ายอดขาย · บอกเดือนที่นับค่าแอด/KOL · ยอดถอด VAT ให้เทียบ MKT Tracking) · เลือกสินค้า 1 ตัว แล้วเห็นทุกอย่างของสินค้านั้นในหน้าเดียว
// ข้อมูล: RPC sku_deep(p_sku, p_from, p_to) ครั้งเดียว (ยอดขาย ช่องทาง ร้าน/เพจ โปร ค่าแอด KOL สี/เบอร์ สต็อก กำไร แอด Facebook คลิป TikTok ลูกค้า)
// ใช้ helper ของ dashboard.html: supaRpc, makeChart, fmt, fmtB, ttcEsc, ttcEscAttr, getDateValue, effGrain, PL_TH_M, VAT_DIV, mtStoreName, fbeInfoIcon, exportTable, thShort, showPage, chartTickColor, chartGridColor
(function () {
  // (2026-10-19) สีช่องทางชุดเดียวทั้งเว็บ (ตัวแปร --ch-* ใน ui.css) · อ่านค่าจริงตอนวาด ให้ใช้ได้ทั้งกราฟและจุดสี
  const CH_VAR = { TikTok: '--ch-tiktok', Facebook: '--ch-facebook', Shopee: '--ch-shopee', Lazada: '--ch-lazada', 'Modern Trade': '--ch-mt', 'ตัวแทน': '--ch-dealer' };
  const CH_COL = new Proxy({}, { get: (_, c) => CH_VAR[c] ? (getComputedStyle(document.body).getPropertyValue(CH_VAR[c]).trim() || undefined) : undefined });
  const CH_ORDER = ['TikTok', 'Facebook', 'Shopee', 'Lazada', 'Modern Trade', 'ตัวแทน'];
  let _prods = null, _data = null, _seq = 0, _top = [], _mode = 'rev';
  const BULK = ['ตัวแทน', 'Modern Trade'];   // สั่งเป็นก้อน — ไม่คิดราคาเฉลี่ย / AOV (กฎเดียวกับทุกหน้า)
  const _open = new Set();
  const esc = s => ttcEsc(s == null ? '' : String(s)), escA = s => ttcEscAttr(s == null ? '' : String(s));
  const money = v => fmt(Math.round(+v || 0));
  const dash = '<span style="color:var(--text3);">—</span>';
  const m0 = v => Math.round(+v || 0) ? money(v) : dash;
  const n0 = v => Math.round(+v || 0) ? fmt(Math.round(+v)) : dash;
  const roas = (a, b) => +b > 0 && +a > 0 ? (a / b).toFixed(2) + 'x' : '—';
  const adp = (a, b, lbl) => +b > 0 && +a > 0 ? window.adPctR(a / b, null, lbl) : '—';   // (2026-11-18) % ค่า Ads ตัวหลัก + ROAS ตัวเล็ก
  const pct = (a, b) => +b ? (a / b * 100).toFixed(1) + '%' : '—';
  const subName = (ch, sc) => !sc ? (ch === 'ตัวแทน' ? 'ตัวแทนทั้งหมด' : 'ไม่ระบุ') : ch === 'Modern Trade' ? mtStoreName(sc) : String(sc).replace(/^\d+\.\s*(FB|Line)\s*-\s*[A-Z]\s*-\s*/i, '').replace(/^\d+\.\s*/, '');
  const card = (title, body, extra, right) => `<div class="card skd-card"${extra || ''}><div class="section-header"><div class="section-title">${title}</div>${right ? `<div class="skd-hd-r">${right}</div>` : ''}</div>${body}</div>`;
  const tipI = (id, html) => fbeInfoIcon(id, html);
  // (2026-11-10) นับ: ออนไลน์ (ค่าเริ่ม) = ไม่รวมตัวแทน / Modern Trade · ทุกช่องทาง = รวม — ตัวเลือกบนแถบบน (ใช้ร่วมกับแนวโน้มสินค้า / MKT Tracking)
  const isAll = () => (document.getElementById('skuScope') || {}).value === 'all';
  const scoped = d => { if (isAll()) return d; const ok = r => !BULK.includes(r.channel); return { ...d, daily: (d.daily || []).filter(ok), subs: (d.subs || []).filter(ok), ads_month: (d.ads_month || []).filter(ok) }; };
  // (2026-11-10) ช่วงก่อน: เลือกเต็มเดือน → เดือนก่อนหน้าเต็มเดือน (แบบแนวโน้มสินค้า / MKT Tracking) · ช่วงอื่น → จำนวนวันเท่ากันถอยหลัง (getPrevPeriodRange)
  const prevRange = (from, to) => {
    const f = new Date(from + 'T00:00:00'), t = new Date(to + 'T00:00:00'), nx = new Date(t); nx.setDate(t.getDate() + 1);
    if (f.getDate() === 1 && nx.getDate() === 1) { const n = (t.getFullYear() - f.getFullYear()) * 12 + t.getMonth() - f.getMonth() + 1;
      return { from: fmtDateISO(new Date(f.getFullYear(), f.getMonth() - n, 1)), to: fmtDateISO(new Date(f.getFullYear(), f.getMonth(), 0)), label: n === 1 ? 'เดือนก่อน' : 'ช่วงก่อน' }; }
    const p = getPrevPeriodRange(from, to); return { from: p.from, to: p.to, label: 'ช่วงก่อน' };
  };
  let _view = null, _prev = null;
  const chipP = (a, b, neutral) => { if (!(+b > 0) || !isFinite(+a)) return ''; const v = (a - b) / b * 100; return `<span class="ui-chip ${neutral || Math.abs(v) < 3 ? '' : v > 0 ? 'up' : 'dn'}">${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}%</span>`; };
  const stat = (l, v) => `<div><span>${l}</span><b>${v}</b></div>`;

  function css() {
    if (document.getElementById('skd-css')) return;
    const st = document.createElement('style'); st.id = 'skd-css';
    st.textContent = `
      #page-skuanalysis .skd-kpis { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:12px; margin-bottom:20px; }
      #page-skuanalysis .skd-ks { display:flex !important; align-items:center; gap:6px; flex-wrap:wrap; min-height:20px; }
      #page-skuanalysis .skd-stats { display:flex; flex-wrap:wrap; margin:2px 0 14px; border:1px solid var(--border); border-radius:10px; }
      #page-skuanalysis .skd-stats > div { flex:1 1 0; min-width:110px; padding:9px 14px; } #page-skuanalysis .skd-stats > div + div { border-left:1px solid var(--border); }
      #page-skuanalysis .skd-stats span { display:block; font-size:11px; color:var(--text3); } #page-skuanalysis .skd-stats b { display:block; font-size:15px; font-weight:700; margin-top:2px; font-variant-numeric:tabular-nums; }
      #page-skuanalysis .skd-stats.sm { margin:0; border:0; } #page-skuanalysis .skd-stats.sm > div { padding:0 14px; min-width:0; } #page-skuanalysis .skd-stats.sm b { font-size:13.5px; }
      #page-skuanalysis .skd-stats.s5 { flex-wrap:nowrap; } #page-skuanalysis .skd-stats.s5 > div { min-width:0; padding:9px 10px; }
      #page-skuanalysis #tblSkdFb .skd-br { display:none; }
      @media (max-width:1700px) { #page-skuanalysis #tblSkdFb .skd-br { display:inline; } #page-skuanalysis #tblSkdFb .ui-adp { display:inline-flex; flex-direction:column; align-items:center; gap:0; } #page-skuanalysis #tblSkdFb .ui-adp > * { margin-left:0 !important; } }
      #page-skuanalysis .skd-ad { font-size:12px; font-weight:600; color:var(--text); text-decoration:none; display:inline-block; max-width:260px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; vertical-align:bottom; }
      #page-skuanalysis .skd-ad[href]:hover { color:var(--accent); } #page-skuanalysis .skd-sub2 { font-size:10.5px; color:var(--text3); margin-top:1px; }
      #page-skuanalysis .skd-hd-r { margin-left:auto; } #page-skuanalysis .skd-hd-r .skd-stats.sm { flex-wrap:nowrap; } #page-skuanalysis .skd-hd-r .skd-stats.sm > div { flex:none; white-space:nowrap; }
      #page-skuanalysis .skd-stats i { display:block; font-size:10.5px; color:var(--text3); font-style:normal; margin-top:1px; }
      #page-skuanalysis .skd-kpis .card { margin:0; }
      #page-skuanalysis .skd-card { margin-bottom:20px; min-width:0; }
      #page-skuanalysis .skd-2 { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:20px; }
      #page-skuanalysis .skd-2 > .skd-card { margin-bottom:20px; }
      #page-skuanalysis .skd-badge { display:inline-block; font-size:11px; padding:3px 9px; border-radius:99px; background:var(--bg3); color:var(--text2); margin-left:6px; }
      #page-skuanalysis .skd-badge.g { background:rgba(34,197,94,.14); color:var(--green); }
      #page-skuanalysis .skd-badge.r { background:rgba(239,68,68,.14); color:var(--red); }
      #page-skuanalysis .skd-badge.o { background:rgba(245,158,11,.16); color:var(--orange); }
      #page-skuanalysis .skd-note { font-size:10.5px; color:var(--text3); margin-top:8px; }
      #page-skuanalysis .skd-eq { align-items:stretch; } #page-skuanalysis .skd-eq > .skd-card { display:flex; flex-direction:column; } #page-skuanalysis .skd-eq > .skd-card > .table-wrap { flex:1; } #page-skuanalysis .skd-eq > .skd-card > .skd-note:last-child { margin-top:auto; padding-top:8px; }
      #page-skuanalysis .skd-thumb.noimg::after { content:attr(data-ini); font-size:15px; font-weight:700; color:var(--text2); }
      #page-skuanalysis .skd-eq table tbody tr { height:54px; }
      #page-skuanalysis .skd-ptabs { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px; } #page-skuanalysis .skd-ptabs button i { display:inline-block; width:8px; height:8px; border-radius:50%; margin-right:6px; } #page-skuanalysis .skd-ptabs button span { font-size:11px; opacity:.8; margin-left:2px; }
      #page-skuanalysis table.skd-pt { width:100%; border-collapse:collapse; font-size:12.5px; } #page-skuanalysis table.skd-pt th { font-size:11px; font-weight:600; color:var(--text3); text-align:left; padding:6px 8px; border-bottom:1px solid var(--border); } #page-skuanalysis table.skd-pt th.num, #page-skuanalysis table.skd-pt td.num { text-align:right; }
      #page-skuanalysis table.skd-pt td { padding:8px; border-bottom:1px solid var(--border); vertical-align:middle; height:44px; box-sizing:border-box; } #page-skuanalysis table.skd-pt .rk { width:28px; color:var(--text3); }
      #page-skuanalysis table.skd-pt .p { font-family:'Sarabun', sans-serif; font-size:11.5px; } #page-skuanalysis table.skd-pt .b { height:3px; border-radius:2px; background:var(--bg3); margin-top:4px; overflow:hidden; max-width:220px; } #page-skuanalysis table.skd-pt .b i { display:block; height:100%; background:var(--text3); }
      #page-skuanalysis .skd-pt-pg { display:flex; align-items:center; justify-content:flex-end; gap:8px; padding-top:8px; font-size:11.5px; color:var(--text3); } #page-skuanalysis .skd-pt-pg button { font:inherit; border:1px solid var(--border); background:var(--bg2); color:var(--text2); border-radius:6px; width:28px; height:26px; cursor:pointer; } #page-skuanalysis .skd-pt-pg button:disabled { opacity:.4; cursor:default; } #page-skuanalysis .skd-pt-pg select { font:inherit; border:1px solid var(--border); background:var(--bg2); color:var(--text); border-radius:6px; height:26px; margin-left:4px; }
      #page-skuanalysis .skd-recon { font-size:12px; color:var(--text2); background:var(--bg3); border-radius:8px; padding:8px 12px; margin-top:10px; line-height:1.6; }
      #page-skuanalysis .skd-lanes { display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:12px; }
      #page-skuanalysis .skd-lane { border:1px solid var(--border); border-radius:10px; padding:10px 12px; min-width:0; }
      #page-skuanalysis .skd-lane-h { display:flex; align-items:center; gap:7px; font-size:13px; font-weight:700; margin-bottom:6px; } #page-skuanalysis .skd-lane-h i { width:9px; height:9px; border-radius:50%; } #page-skuanalysis .skd-lane-h span { margin-left:auto; font-size:12px; font-weight:600; color:var(--text2); }
      #page-skuanalysis .skd-pr { display:grid; grid-template-columns:18px minmax(0,1fr) auto; gap:1px 8px; align-items:center; padding:7px 0; border-top:1px solid var(--border); font-size:12.5px; min-height:52px; box-sizing:border-box; }
      #page-skuanalysis .skd-pr .n { color:var(--text3); font-size:11px; } #page-skuanalysis .skd-pr .p { font-family:'Sarabun', sans-serif; font-size:11.5px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } #page-skuanalysis .skd-pr .v { text-align:right; font-weight:700; }
      #page-skuanalysis .skd-pr .m { grid-column:2; font-size:10.5px; color:var(--text3); } #page-skuanalysis .skd-pr .s { text-align:right; font-size:11px; color:var(--text2); }
      #page-skuanalysis .skd-pr .b { grid-column:2 / 4; height:4px; border-radius:2px; background:var(--bg3); overflow:hidden; } #page-skuanalysis .skd-pr .b i { display:block; height:100%; background:var(--text3); }
      #page-skuanalysis .skd-pr-empty { border-top-color:transparent; }
      #page-skuanalysis .skd-pr-pg { display:flex; align-items:center; justify-content:flex-end; gap:8px; font-size:11px; color:var(--text3); padding-top:6px; } #page-skuanalysis .skd-pr-pg button { font:inherit; border:1px solid var(--border); background:var(--bg2); color:var(--text2); border-radius:6px; width:26px; height:24px; cursor:pointer; } #page-skuanalysis .skd-pr-pg button:disabled { opacity:.4; cursor:default; }
      #page-skuanalysis .skd-thumb { width:40px; height:40px; border-radius:6px; overflow:hidden; background:var(--bg3); flex:0 0 auto; display:block; text-align:center; line-height:40px; }
      #page-skuanalysis td.num, #page-skuanalysis th.num { text-align:right; }
      #page-skuanalysis tr.skd-ch { cursor:pointer; }
      #page-skuanalysis tr.skd-sub td { background:var(--bg2); font-size:12px; }
      #page-skuanalysis tr.skd-sub td:first-child { padding-left:34px; }
      #page-skuanalysis .skd-pick { position:relative; flex:1; min-width:240px; max-width:420px; }
      #page-skuanalysis .skd-list { position:absolute; top:100%; left:0; right:0; margin-top:4px; background:var(--bg2); border:1px solid var(--border); border-radius:10px; max-height:320px; overflow-y:auto; z-index:60; box-shadow:0 12px 32px rgba(0,0,0,.25); }
      #page-skuanalysis .skd-list div { padding:7px 12px; font-size:12.5px; cursor:pointer; }
      #page-skuanalysis .skd-list div:hover { background:var(--bg3); }
      #page-skuanalysis .skd-chip { font-family:inherit; font-size:12px; padding:5px 11px; border-radius:99px; border:1px solid var(--border); background:var(--bg2); color:var(--text2); cursor:pointer; }
      #page-skuanalysis .skd-chip.on { border-color:var(--accent); color:var(--accent); font-weight:600; }
      #page-skuanalysis .skd-pl { display:grid; grid-template-columns:150px 1fr 120px 60px; gap:10px; align-items:center; font-size:12.5px; padding:6px 0; border-bottom:1px solid var(--border); }
      #page-skuanalysis .skd-pl .bar { height:8px; border-radius:4px; background:var(--bg3); overflow:hidden; }
      #page-skuanalysis .skd-pl .bar div { height:100%; border-radius:4px; }
      #page-skuanalysis .skd-minis { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; margin-bottom:12px; }
      #page-skuanalysis .skd-mini, #page-skuanalysis .skd-tile { background:var(--bg3); border-radius:8px; padding:9px 12px; }
      #page-skuanalysis .skd-mini .l, #page-skuanalysis .skd-tile .l { font-size:11px; color:var(--text3); }
      #page-skuanalysis .skd-mini .v { font-size:15px; font-weight:700; margin-top:2px; }
      #page-skuanalysis .skd-cust { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.3fr); gap:28px; align-items:start; }
      #page-skuanalysis .skd-tiles { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; }
      #page-skuanalysis .skd-tile .v { font-size:22px; font-weight:700; margin-top:4px; }
      #page-skuanalysis .skd-tile .s { font-size:10.5px; color:var(--text3); margin-top:2px; }
      #page-skuanalysis .skd-prov { display:grid; grid-template-columns:150px 1fr 70px; gap:10px; align-items:center; font-size:12.5px; padding:5px 0; }
      #page-skuanalysis .skd-prov .b { height:8px; border-radius:4px; background:var(--bg3); overflow:hidden; }
      #page-skuanalysis .skd-prov .b div { height:100%; border-radius:4px; background:#1877f2; }
      #page-skuanalysis .skd-prov .c { text-align:right; font-weight:600; }
      @media (max-width:1100px) { #page-skuanalysis .skd-cust { grid-template-columns:1fr; } }
      @media (max-width:1300px) { #page-skuanalysis .skd-kpis { grid-template-columns:repeat(3,minmax(0,1fr)); } }
      @media (max-width:1100px) { #page-skuanalysis .skd-kpis { grid-template-columns:repeat(2,minmax(0,1fr)); } #page-skuanalysis .skd-2 { grid-template-columns:1fr; } }`;
    document.head.appendChild(st);
  }

  async function loadProducts() {
    if (_prods) return _prods;
    const h = { apikey: window.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + authJwt() };
    const rows = await fetchAllRows(`${window.SUPABASE_URL}/rest/v1/products?select=parent_sku,product_name&parent_sku=not.is.null&order=parent_sku.asc`, h);
    const by = {}; rows.forEach(r => { const k = String(r.parent_sku).trim(); if (k && !by[k]) by[k] = r.product_name || k; });
    _prods = Object.entries(by).map(([sku, name]) => ({ sku, name }));
    return _prods;
  }
  const nameOf = sku => ((_prods || []).find(p => p.sku === sku) || {}).name || (typeof skuToName === 'function' ? skuToName(sku) : sku);

  // ตัวเลือกสินค้าอยู่ที่แถบตัวกรองด้านบน (select#filterSkd) — กดค้นหาแล้วใช้ทั้งหน้า เหมือนตัวกรองอื่น
  function fillSelect() {
    const sel = document.getElementById('filterSkd'); if (!sel || !_prods) return;
    const cur = window._skdSku || sel.value;
    const opt = p => `<option value="${escA(p.sku)}">${esc(p.sku)} · ${esc(p.name)}</option>`;
    const topSet = new Set(_top.map(r => r.parent_sku));
    const top = _top.map(r => _prods.find(p => p.sku === r.parent_sku) || { sku: r.parent_sku, name: nameOf(r.parent_sku) });
    sel.innerHTML = '<option value="">— เลือกสินค้า —</option>' + (top.length ? `<optgroup label="ขายดีในช่วงนี้">${top.map(opt).join('')}</optgroup>` : '')
      + `<optgroup label="สินค้าทั้งหมด">${_prods.filter(p => !topSet.has(p.sku)).map(opt).join('')}</optgroup>`;
    sel.value = cur && [...sel.options].some(o => o.value === cur) ? cur : '';
  }
  function shell() {
    const el = document.getElementById('page-skuanalysis');
    if (!el.dataset.skd) { el.dataset.skd = '1'; el.innerHTML = '<div id="skdBody"></div>'; }
    return el;
  }

  window.skdPick = sku => { window._skdSku = sku; try { localStorage.setItem('skdSku', sku); } catch (e) {} _open.clear(); const sel = document.getElementById('filterSkd'); if (sel) sel.value = sku; render(); };
  window.skdMode = m => { _mode = m; document.querySelectorAll('#skdModeSeg button').forEach(b => b.classList.toggle('active', b.dataset.m === m)); renderChart(); };
  window.skdToggle = ch => { if (_open.has(ch)) _open.delete(ch); else _open.add(ch); renderChannels(); };

  window.renderSkuDeepPage = async function () {
    css(); shell(); skeleton();
    const sel = document.getElementById('filterSkd');
    if (sel && sel.value) window._skdSku = sel.value;   // ค่าที่เลือกในแถบด้านบน (กดค้นหา)
    const from = getDateValue('From'), to = getDateValue('To');
    const [, top] = await Promise.all([loadProducts().catch(() => []), supaRpc('sku_top', { p_from: from, p_to: to, p_channel: null, p_sub: null }, true).catch(() => [])]);
    _top = (Array.isArray(top) ? top : []).filter(r => r.parent_sku).sort((a, b) => (+b.revenue || 0) - (+a.revenue || 0)).slice(0, 8);
    // (v20260930e) ไม่เลือกสินค้าให้เอง — เปิดหน้ามาว่าง รอเลือกที่ช่อง "สินค้า" ด้านบน (ยกเว้นกดมาจากสินค้าในหน้าอื่น)
    fillSelect(); render();
  };
  // โหลดแบบเดียวกับหน้าอื่น: การ์ด skeleton ก่อนข้อมูลมา
  function skeleton() {
    const body = document.getElementById('skdBody'); if (!body) return;
    const sk = w => `<span class="skeleton" style="display:inline-block;width:${w};height:22px;border-radius:4px;"></span>`;
    body.innerHTML = `<div style="margin:0 0 16px;">${sk('260px')}</div><div class="skd-kpis">${Array.from({ length: 6 }, () => `<div class="card"><div class="card-title">&nbsp;</div><div class="kpi-value">${sk('70%')}</div></div>`).join('')}</div>
      <div class="card skd-card"><div class="chart-wrap chart-wrap-lg" style="display:flex;align-items:center;justify-content:center;">${sk('60%')}</div></div>`;
  }

  async function render() {
    const sku = window._skdSku, body = document.getElementById('skdBody'); if (!body) return;
    if (!sku) { body.innerHTML = '<div class="card"><div class="empty">เลือกสินค้าที่ช่อง "สินค้า" ด้านบน แล้วกดค้นหา</div></div>'; return; }
    const from = getDateValue('From'), to = getDateValue('To'), seq = ++_seq;
    skeleton();
    let d;
    // ช่วงก่อนหน้าที่ยาวเท่ากัน (ไว้ทำป้ายเทียบบนการ์ด) — โหลดพร้อมกัน ตัวเลขสรุปอย่างเดียว
    const pr = prevRange(from, to);
    const pP = supaRpc('sku_deep_totals', { p_sku: sku, p_from: pr.from, p_to: pr.to }).catch(() => null);
    try { d = await supaRpc('sku_deep', { p_sku: sku, p_from: from, p_to: to }); }
    catch (e) { body.innerHTML = `<div class="card"><div style="color:var(--red);font-size:12px;">โหลดไม่สำเร็จ: ${esc(e.message)}</div></div>`; return; }
    _prev = await pP; if (_prev) _prev.label = pr.label;
    if (seq !== _seq || currentPage !== 'skuanalysis') return;
    if (!d || d.message) { body.innerHTML = `<div class="card"><div style="color:var(--red);font-size:12px;">โหลดไม่สำเร็จ: ${esc(d && d.message)}</div></div>`; return; }
    // (2026-12-03) สถานะ / พอขาย ใช้สูตรเดียวกับหน้า Supply Chain (supply.js) — ไม่ใช้ค่าจาก mv_replenishment ตรง ๆ
    let sup = null;
    try { await ensureSupplyLib(); sup = await window.supplyStatusOf((d.children || []).map(k => k.sku)); } catch (e) { console.warn('supplyStatusOf', e.message); }
    if (seq !== _seq || currentPage !== 'skuanalysis') return;
    (d.children || []).forEach(k => { k.sup = sup ? sup[String(k.sku).toUpperCase()] || null : undefined; });
    _data = d; draw();
  }

  function draw() {
    const d = (_view = scoped(_data)), body = document.getElementById('skdBody');
    const daily = d.daily || [], kids = d.children || [], pl = d.pl || [];
    const rev = daily.reduce((t, r) => t + (+r.rev || 0), 0), qty = daily.reduce((t, r) => t + (+r.qty || 0), 0);
    const adsBy = {}; (d.ads_month || []).forEach(r => { adsBy[r.channel] = (adsBy[r.channel] || 0) + (+r.ad || 0) + (+r.aa || 0); });
    const ads = Object.values(adsBy).reduce((t, v) => t + v, 0);
    const kol = (d.kol || []).reduce((t, r) => t + (+r.amount || 0), 0);
    const supOk = kids.length && kids.every(r => r.sup !== undefined);
    const onHand = kids.reduce((t, r) => t + (supOk ? (r.sup ? r.sup.stock : 0) : Math.max(0, +r.on_hand || 0)), 0), avgDay = kids.reduce((t, r) => t + (supOk ? (r.sup ? r.sup.avg : 0) : (+r.avg_day || 0)), 0);
    const cover = supOk && avgDay > 0 ? Math.floor(onHand / avgDay) : null;
    const minLt = Math.min(...kids.map(r => +r.lt || 999));
    const abc = ['A', 'B', 'C'].find(x => kids.some(r => r.abc === x));
    // เทรนด์: เดือนล่าสุดที่ครบเดือน เทียบเฉลี่ย 3 เดือนก่อนหน้า
    const byMon = {}; daily.forEach(r => { const m = String(r.d).slice(0, 7); byMon[m] = (byMon[m] || 0) + (+r.rev || 0); });
    const ms = Object.keys(byMon).sort(); const today = fmtDateISO(new Date()).slice(0, 7);   // (2026-10-18) เดือนท้องถิ่น
    const full = ms.filter(m => m < today); let trend = null;
    if (full.length >= 4) { const last = byMon[full[full.length - 1]], prev = full.slice(-4, -1).reduce((t, m) => t + byMon[m], 0) / 3; if (prev > 0) trend = (last - prev) / prev * 100; }
    const badges = (abc ? `<span class="skd-badge${abc === 'A' ? ' g' : ''}">สินค้ากลุ่ม ${abc}</span>` : '')
      + (trend != null ? `<span class="skd-badge ${trend <= -15 ? 'r' : trend >= 15 ? 'g' : ''}">${PL_TH_M(full[full.length - 1])} ${trend >= 0 ? '▲' : '▼'} ${Math.abs(trend).toFixed(0)}% เทียบเฉลี่ย 3 เดือนก่อน</span>` : '')
      + (cover != null ? `<span class="skd-badge ${cover < minLt ? 'r' : cover > 180 ? 'o' : 'g'}">สต็อกพอขาย ~${fmt(cover)} วัน</span>` : '');
    const info = fbeInfoIcon('skd-info-kpi', '<b>นับ: ออนไลน์</b> (แถบบน) = TikTok / Shopee / Facebook / Lazada · <b>ทุกช่องทาง</b> = รวมตัวแทน / Modern Trade<br>ป้าย % = เทียบช่วงก่อนที่ยาวเท่ากัน: เลือกเต็มเดือน = เทียบเดือนก่อนหน้าเต็มเดือน (เลือก 3 เดือน = 3 เดือนก่อนหน้า) · ช่วงอื่น = วันเดียวกันของเดือนก่อน (ค่า Ads / KOL ไม่ใส่สี เพราะเพิ่มขึ้นไม่ได้แปลว่าแย่)<br>ยอดขาย / ชิ้น = ยอดจริงทุกช่องทาง รวม VAT (ตัวเลขถอด VAT อยู่ใต้การ์ด) · MT = ยอดที่ห้างขายออก<br>ค่า Ads = นับทั้งเดือนที่อยู่ในช่วง (เก็บเป็นรายเดือน)<br>ค่า KOL = งบไฟล์ทีม KOL ของงานที่โพสต์ในช่วง (ตรงกับหน้า KOL)<br>ROAS = ยอดขาย ÷ ค่า Ads · MER = ยอดขาย ÷ (ค่า Ads + ค่า KOL)<br>สต็อก = คงเหลือทุกสี/เบอร์ วันนี้ · ป้าย "สต็อกพอขาย" = (สต็อกทุกคลัง + Hold โรงงาน) ÷ ขายเฉลี่ย / วัน สูตรเดียวกับหน้า Supply Chain');
    const kpi = (t, v, ch, sub) => `<div class="card"><div class="card-title">${t}</div><div class="kpi-value">${v}</div><div class="kpi-sub skd-ks">${ch || ''}${sub ? `<span>${sub}</span>` : ''}</div></div>`;
    // ช่วงก่อน (ตามตัวเลือก นับ: ออนไลน์ / ทุกช่องทาง เดียวกัน)
    const P = (() => { const x = _prev || {}, ok = c => isAll() || !BULK.includes(c), o = { rev: 0, qty: 0, ads: 0, kol: +x.kol || 0, label: x.label || 'ช่วงก่อน' };
      Object.entries(x.ch || {}).forEach(([c, v]) => { if (!ok(c)) return; o.rev += +v.rev || 0; o.qty += +v.qty || 0; o.ads += +v.ads || 0; }); return o; })();
    // ค่าแอด เก็บเป็นรายเดือน → นับทั้งเดือนที่อยู่ในช่วง · ค่า KOL (2026-10-01) = งบไฟล์ทีม KOL ตามวันโพสต์ในช่วง
    const dFrom = String(d.from).slice(0, 10), dTo = String(d.to).slice(0, 10);
    const mFrom = dFrom.slice(0, 7), mTo = dTo.slice(0, 7), mLbl = mFrom === mTo ? PL_TH_M(mFrom) : `${PL_TH_M(mFrom)} – ${PL_TH_M(mTo)}`;
    const lastDay = m => { const [y, mm] = m.split('-').map(Number); return `${m}-${String(new Date(y, mm, 0).getDate()).padStart(2, '0')}`; };
    const partial = dFrom !== `${mFrom}-01` || dTo !== lastDay(mTo);
    if (window.pageNote) window.pageNote('skuanalysis', 'partial', partial && ads ? 'warn' : null, `ค่า Ads นับทั้งเดือน ${mLbl}`, '');   // (2026-10-18) ย้ายไปปุ่มสถานะข้อมูล
    const warn = '';
    body.innerHTML = `
      <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:0 0 14px;"><div style="font-size:18px;font-weight:700;">${esc(d.name || nameOf(d.sku))}</div>
        <span style="font-family:'Sarabun',sans-serif;font-size:12px;color:var(--text3);margin-left:4px;">${esc(d.sku)}</span>${badges}</div>${warn}
      <div class="skd-kpis">
        ${kpi('ยอดขาย ' + info, money(rev), chipP(rev, P.rev), P.rev ? `${P.label} ${money(P.rev)}` : `ถอด VAT ${money(rev / VAT_DIV)}`)}
        ${kpi('จำนวนขาย', fmt(Math.round(qty)) + ' ชิ้น', chipP(qty, P.qty), (() => { const r = daily.filter(x => !BULK.includes(x.channel)); const q = r.reduce((t, x) => t + (+x.qty || 0), 0), v = r.reduce((t, x) => t + (+x.rev || 0), 0); return q ? `เฉลี่ย ${fmt(Math.round(v / q))} / ชิ้น` : ''; })())}
        ${kpi('ค่า Ads', m0(ads), chipP(ads, P.ads, true), `${pct(ads, rev)} ของยอดขาย`)}
        ${kpi('ค่า KOL', m0(kol), chipP(kol, P.kol, true), `${fmt(new Set((d.kol || []).filter(x => x.in_range !== false).map(x => x.content_code)).size)} งาน`)}
        ${kpi('% ค่า Ads', adp(rev, ads), window.adPctChip(window.adPctOf(rev, ads), window.adPctOf(P.rev, P.ads)), P.ads && P.rev ? `ก่อน ${(P.ads / P.rev * 100).toFixed(1)}% · ${roas(P.rev, P.ads)}` : '')}
        ${kpi('MER', roas(rev, ads + kol), chipP(ads + kol ? rev / (ads + kol) : NaN, P.ads + P.kol ? P.rev / (P.ads + P.kol) : 0), P.ads + P.kol ? `ก่อน ${roas(P.rev, P.ads + P.kol)}` : '')}
      </div>
      <div class="card skd-card"><div class="section-header"><div class="section-title" id="skdChartTtl">ยอดขาย</div>
        <div class="toggle-group" id="skdModeSeg"><button class="toggle-btn${_mode === 'rev' ? ' active' : ''}" data-m="rev" onclick="skdMode('rev')">ยอดขาย</button><button class="toggle-btn${_mode === 'qty' ? ' active' : ''}" data-m="qty" onclick="skdMode('qty')">จำนวนชิ้น</button></div></div>
        <div class="chart-wrap chart-wrap-lg"><canvas id="chartSkd"></canvas></div></div>
      ${card('ยอดขายตามช่องทาง ' + tipI('skd-i-ch', 'กดแถวช่องทางเพื่อดูร้าน / เพจ / ห้าง<br>ตัวแทน / Modern Trade ไม่คิดราคาต่อชิ้น และไม่คิด ROAS (สั่งเป็นก้อน · ไม่มี Ads ของตัวเอง)<br>ค่า Ads รายช่องทาง = ยิงสินค้านี้ตรง ๆ + ส่วนแบ่ง Ads ทั่วไปของช่องทาง (ชุดเดียวกับ MKT Tracking)'), `<div class="table-wrap"><table id="tblSkdCh" data-no-sort data-no-page><thead><tr><th>ช่องทาง</th><th class="num">ยอดขาย</th><th class="num">สัดส่วน</th><th class="num">ชิ้น</th><th class="num">ออเดอร์</th><th class="num">ราคา / ชิ้น</th><th class="num">ค่า Ads</th><th class="num">% ค่า Ads</th></tr></thead><tbody id="tbodySkdCh"></tbody></table></div>`)}
      <div class="skd-2 skd-eq">${fbAdsCard(d)}${ttCard(d)}</div>
      <div class="skd-2 skd-eq">${kolCard(d)}${promoCard(d)}</div>
      ${kidsCard(d)}
      ${custCard(d)}`;
    renderChart(); renderChannels();
  }

  function renderChart() {
    const d = _view || scoped(_data), daily = d.daily || [], qm = _mode === 'qty', fld = qm ? 'qty' : 'rev';
    let g = effGrain('month'); { const ds = daily.map(r => String(r.d).slice(0, 10)).sort(); if (g !== 'day' && ds.length && (new Date(ds[ds.length - 1]) - new Date(ds[0])) / 864e5 <= 31) g = 'day'; }   // (2026-10-27) มียอดแค่เดือนเดียว → รายวัน
    const key = r => g === 'day' ? String(r.d).slice(0, 10) : String(r.d).slice(0, 7);
    const keys = [...new Set(daily.map(key))].sort();
    const chs = CH_ORDER.filter(c => daily.some(r => r.channel === c)).concat([...new Set(daily.map(r => r.channel))].filter(c => !CH_ORDER.includes(c)));
    const ds = chs.map(c => ({ label: c, data: keys.map(k => daily.filter(r => r.channel === c && key(r) === k).reduce((t, r) => t + (+r[fld] || 0), 0)), borderColor: CH_COL[c] || '#94a3b8', backgroundColor: CH_COL[c] || '#94a3b8', borderWidth: 2, pointRadius: g === 'day' ? 0 : 3, pointHoverRadius: 4, tension: 0.3, fill: false, yAxisID: 'y' }));   // (2026-11-20) กราฟเส้นตามกติกา (เดิมเป็นแท่งซ้อน)
    const tk = { color: chartTickColor(), font: { family: 'Sarabun', size: 10 } };
    const scales = { x: { ticks: { ...tk, maxRotation: 0, autoSkip: true }, grid: { display: false }, border: { display: false } },
      y: { beginAtZero: true, ticks: { ...tk, callback: v => fmtB(v), maxTicksLimit: 6 }, grid: { color: chartGridColor() }, border: { display: false } } };
    const withAds = false;   // (v20260930d) ไม่แสดงค่า Adsในกราฟ — ดูค่า Ads / ROAS ที่การ์ดด้านบนและตารางช่องทาง
    if (withAds) {
      const adsM = {}; (d.ads_month || []).forEach(r => { adsM[r.m] = (adsM[r.m] || 0) + (+r.ad || 0) + (+r.aa || 0); });
      ds.push({ type: 'line', label: 'ค่า Ads', data: keys.map(k => adsM[k] || 0), borderColor: '#c8a96e', backgroundColor: '#c8a96e', borderWidth: 2, pointRadius: 3, tension: 0.3, yAxisID: 'y1', order: -1 });
      scales.y1 = { position: 'right', beginAtZero: true, ticks: { ...tk, callback: v => fmtB(v), maxTicksLimit: 6 }, grid: { display: false }, border: { display: false } };
    }
    const unit = v => qm ? `${fmt(Math.round(v))} ชิ้น` : `${fmt(Math.round(v))}`;
    document.getElementById('skdChartTtl').innerHTML = (qm ? 'จำนวนชิ้น' : 'ยอดขาย') + (g === 'day' ? 'รายวันแยกช่องทาง ' : 'รายเดือนแยกช่องทาง ')
      + tipI('skd-i-chart', (g === 'day' ? 'ช่วงไม่เกิน 1 เดือนแสดงรายวัน' : 'ช่วงเกิน 1 เดือนแสดงรายเดือน') + ' · ยอดขายรวม VAT<br>นับตามตัวเลือก "นับ" บนแถบบน · Modern Trade ลงวันที่ 1 ของเดือน');
    makeChart('chartSkd', 'line', keys.map(k => g === 'day' ? k.slice(8, 10) + '/' + k.slice(5, 7) : PL_TH_M(k)), ds, { scales,
      tooltip: {
        filter: it => it.dataset.yAxisID === 'y',   // รายการในกล่อง = ช่องทางเท่านั้น (ค่า Adsแยกไปบรรทัดล่าง)
        callbacks: { label: it => `${it.dataset.label}: ${unit(it.raw || 0)}`,
          footer: items => { if (!items.length) return '';
            const t = items.reduce((a, i) => a + (+i.raw || 0), 0), lines = [`${qm ? 'จำนวนรวม' : 'ยอดขายรวม'} ${unit(t)}`];
            const adsDs = items[0].chart.data.datasets.find(x => x.yAxisID === 'y1');
            if (adsDs) { const a = +adsDs.data[items[0].dataIndex] || 0; lines.push(`ค่า Adsเดือนนี้ ${fmt(Math.round(a))}${a > 0 ? ` · ROAS ${(t / a).toFixed(2)}x` : ''} (แยกจากยอดขาย)`); }
            return lines; } } } });
  }

  function renderChannels() {
    if (!_data) return; const d = _view || scoped(_data); const tb = document.getElementById('tbodySkdCh'); if (!tb) return;
    const subs = d.subs || [], adsBy = {}; (d.ads_month || []).forEach(r => { adsBy[r.channel] = (adsBy[r.channel] || 0) + (+r.ad || 0) + (+r.aa || 0); });
    const by = {}; subs.forEach(r => { const o = (by[r.channel] = by[r.channel] || { rev: 0, qty: 0, ord: 0, subs: [] }); o.rev += +r.rev || 0; o.qty += +r.qty || 0; o.ord += +r.ord || 0; o.subs.push(r); });
    const tot = Object.values(by).reduce((t, o) => t + o.rev, 0);
    const rows = Object.entries(by).sort((a, b) => b[1].rev - a[1].rev);
    tb.innerHTML = rows.map(([c, o]) => {
      const a = adsBy[c] || 0, open = _open.has(c);
      const main = `<tr class="skd-ch" onclick="skdToggle('${escA(c)}')"><td><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${CH_COL[c] || '#94a3b8'};margin-right:7px;"></span><b>${esc(c)}</b> <span style="color:var(--text3);font-size:10px;">${open ? '▾' : '▸'}</span></td>
        <td class="num"><b>${money(o.rev)}</b></td><td class="num">${pct(o.rev, tot)}</td><td class="num">${n0(o.qty)}</td><td class="num">${c === 'Modern Trade' ? dash : n0(o.ord)}</td>
        <td class="num">${o.qty && !BULK.includes(c) ? money(o.rev / o.qty) : dash}</td><td class="num">${m0(a)}</td><td class="num">${a && !BULK.includes(c) ? adp(o.rev, a) : dash}</td></tr>`;
      const sub = open ? o.subs.sort((x, y) => (+y.rev || 0) - (+x.rev || 0)).map(s => `<tr class="skd-sub"><td>${esc(subName(c, s.sub))}</td><td class="num">${money(s.rev)}</td><td class="num">${pct(+s.rev, o.rev)}</td><td class="num">${n0(s.qty)}</td><td class="num">${c === 'Modern Trade' ? dash : n0(s.ord)}</td><td class="num">${+s.qty && !BULK.includes(c) ? money(s.rev / s.qty) : dash}</td><td></td><td></td></tr>`).join('') : '';
      return main + sub;
    }).join('') + (rows.length ? `<tr class="ui-sum"><td><b>รวม</b></td><td class="num"><b>${money(tot)}</b></td><td class="num">100%</td><td class="num"><b>${n0(rows.reduce((t, [, o]) => t + o.qty, 0))}</b></td><td></td><td></td><td class="num"><b>${m0(Object.values(adsBy).reduce((t, v) => t + v, 0))}</b></td><td></td></tr>` : '<tr><td colspan="8" class="empty">ไม่มียอดขายในช่วงนี้</td></tr>');
  }

  function fbAdsCard(d) {
    // (2026-11-10) ไม่มีรูปในแถว — ชี้ชื่อ Ads แล้วรูปขึ้น · คอลัมน์ ทักแชท · ค่า Ads · ยอดขาย (Meta นับ) · ROAS (Meta นับ) ตามกฎรายการ Ads Facebook · คำอธิบาย / กระทบยอดอยู่ใน ⓘ
    const a = d.fb_ads || [], T = d.fb_total || {};
    // (2026-12-23) CVR = ซื้อ (Meta นับ) ÷ ทักแชท — สูตรเดียวกับ "% ของคนทัก" ในการ์ด ซื้อ (Meta นับ) หน้า Facebook Ads
    const cvr = (buy, chat) => +chat > 0 ? pct(+buy || 0, chat) : dash;
    const rows = a.map(x => { const url = x.post_id ? `https://www.facebook.com/${x.post_id}` : '';
      const nm = `<a class="skd-ad" ${url ? `href="${escA(url)}" target="_blank" rel="noopener"` : ''} ${x.thumbnail_url ? `data-zoom="${escA(x.thumbnail_url)}"` : ''} title="${escA(x.campaign || '')}">${esc(x.name || x.ad_id)}</a>`;
      return `<tr><td>${nm}<div class="skd-sub2">${esc(x.bucket || '')} · ${thShort(x.first_date)}${x.last_date !== x.first_date ? ' – ' + thShort(x.last_date) : ''}</div></td>
        <td class="num"><b>${money(x.spend)}</b></td><td class="num">${n0(x.msg_started)}</td><td class="num">${cvr(x.purchases, x.msg_started)}</td><td class="num">${m0(x.purchase_value)}</td><td class="num">${+x.spend && +x.purchase_value ? adp(x.purchase_value, x.spend) : dash}</td></tr>`; }).join('');
    const topSum = a.reduce((t, x) => t + (+x.spend || 0), 0), restN = (+T.ads || 0) - a.length, restV = (+T.spend || 0) - topSum;
    const head = +T.spend ? `<div class="skd-stats s5">${stat('ค่า Ads', money(T.spend))}${stat('ทักแชท', n0(T.chats))}${stat('CVR', cvr(T.purchases, T.chats))}${stat('ยอดขาย (Meta นับ)', m0(T.pvalue))}${stat('% ค่า Ads (Meta นับ)', +T.pvalue ? adp(T.pvalue, T.spend) : '—')}</div>` : '';
    const tip = tipI('skd-i-fb', `${+T.spend ? `ค่า Ads ${money(T.spend)} = ${a.length} Ads ในตาราง ${money(topSum)}${restN > 0 && restV >= 0.5 ? ` + Ads อื่นอีก ${n0(restN)} ตัว ${money(restV)}` : ''}<br>` : ''}ตาราง = 15 อันดับตามค่า Ads · จับสินค้าจากชื่อ Campaign (ตั้งกฎเพิ่มได้ใน Admin)<br>ยอดขาย / ROAS = ตัวเลขที่ Meta นับ (ยอดขายจริงในระบบดูที่ตารางช่องทาง)<br><b>CVR (Conversion rate)</b> = จำนวนซื้อที่ Meta นับ ÷ จำนวนทักแชท${+T.chats ? ` (${fmt(Math.round(+T.purchases || 0))} ÷ ${fmt(Math.round(+T.chats))})` : ''}<br>ชี้ชื่อ Ads เพื่อดูรูป · กดเพื่อเปิดโพสต์`);
    return card('Facebook Ads ที่ยิงสินค้านี้ ' + tip, head + `<div class="table-wrap"><table id="tblSkdFb"><thead><tr><th>Ads</th><th class="num">ค่า Ads</th><th class="num">ทักแชท</th><th class="num" data-tip="CVR (Conversion rate) = จำนวนซื้อที่ Meta นับ ÷ จำนวนทักแชท จาก Ads นั้น · รวมเฉพาะการซื้อที่ Meta จับได้ ไม่รวมออเดอร์ที่ Meta ไม่เห็น · คนซื้อบางคนไม่ได้เริ่มแชทใหม่ จึงเกิน 100% ได้เมื่อคนทักน้อย">CVR ⓘ</th><th class="num">ยอดขาย <br class="skd-br">(Meta นับ)</th><th class="num">% ค่า Ads <br class="skd-br">(Meta นับ)</th></tr></thead><tbody>${rows || '<tr><td colspan="6" class="empty">ไม่พบ Ads ที่ชื่อ Campaign ผูกกับสินค้านี้</td></tr>'}</tbody></table></div>`);
  }

  function ttCard(d) {
    // (2026-11-10) ไม่มีรูปในแถว — ชี้ชื่อคลิปแล้วปกขึ้น · กระทบยอด / หมายเหตุอยู่ใน ⓘ
    const p = d.tt_product || {}, c = d.tt_clips || [];
    const head = +p.cost ? `<div class="skd-stats">${stat('ค่า Ads GMV Max', money(p.cost))}${stat('ยอดขายจาก Ads', money(p.rev))}${stat('ออเดอร์', fmt(Math.round(+p.orders || 0)))}${stat('% ค่า Ads (TikTok นับ)', adp(p.rev, p.cost, 'ROI'))}</div>` : '';
    const noMeta = x => { const tt = String(x.title ?? '').trim(); return !tt || tt === '0' || /^\d{12,}$/.test(tt); };   // (2026-10-28) TikTok ไม่มีชื่อคลิป / ชื่อช่อง
    const rows = c.map(x => { const url = x.item_id ? `https://www.tiktok.com/@${encodeURIComponent(x.tt_account_name || 'tiktok')}/video/${x.item_id}` : '';
      const nm = `<a class="skd-ad" ${url ? `href="${escA(url)}" target="_blank" rel="noopener"` : ''} ${x.cover_url ? `data-zoom="${escA(x.cover_url)}"` : ''} title="${escA(noMeta(x) ? x.item_id : x.title)}">${noMeta(x) ? 'คลิป ' + esc(x.item_id) : esc(x.title)}</a>`;
      return `<tr><td>${nm}<div class="skd-sub2">${noMeta(x) ? 'ไม่มีข้อมูลชื่อคลิป' : '@' + esc(x.tt_account_name || '—')}</div></td>
        <td class="num"><b>${money(x.cost)}</b></td><td class="num">${m0(x.rev)}</td><td class="num">${n0(x.orders)}</td><td class="num">${adp(x.rev, x.cost, 'ROI')}</td></tr>`; }).join('');
    const o = d.tt_other || {}, mainT = +d.tt_main_total || 0, othT = +o.cost || 0, prodT = +p.cost || 0, rest = prodT - mainT - othT;
    const tip = tipI('skd-i-tt', `${prodT ? `ค่า Ads ${money(prodT)} = คลิปของสินค้านี้ ${money(mainT)}${othT >= 0.5 ? ` + คลิปที่สินค้าอื่นเป็นหลัก ${money(othT)}` : ''}${rest >= 0.5 ? ` + ไม่ระบุคลิป (การ์ดสินค้า / LIVE) ${money(rest)}` : ''}${rest <= -0.5 ? ` · คลิปรวมมากกว่าค่า Ads ของสินค้า ${money(-rest)} (TikTok รายงานรายคลิปกับรายสินค้าไม่ตรงกัน)` : ''}<br>` : ''}ตาราง = คลิป 15 อันดับตามค่า Ads · คลิปที่ขายหลายสินค้านับเป็นของสินค้าที่ใช้ค่า Ads มากที่สุด<br>ตัวเลขจาก TikTok Ads (GMV Max) · ชี้ชื่อคลิปเพื่อดูปก · กดเพื่อเปิดคลิป`);
    return card('TikTok Ads (GMV Max) ของสินค้านี้ ' + tip, head + `<div class="table-wrap"><table id="tblSkdTt"><thead><tr><th>คลิปของสินค้านี้</th><th class="num">ค่า Ads</th><th class="num">ยอดขาย</th><th class="num">ออเดอร์</th><th class="num">% ค่า Ads (TikTok นับ)</th></tr></thead><tbody>${rows || '<tr><td colspan="5" class="empty">ไม่มีคลิปของสินค้านี้ที่ยิง GMV Max</td></tr>'}</tbody></table></div>`);
  }

  function kolCard(d) {
    const k = d.kol || [];
    // (2026-10-01) สถานะเบิกจ่ายจากฟอร์มเบิกเงิน (ดูอย่างเดียว ไม่บวกเข้าค่าจ้าง) · บัญชีลงแล้ว = มีเดือนที่เกิดค่าใช้จ่าย บันทึกบัญชี
    const pay = x => { const s = x.pay_status || 'none', ms = String(x.acct_months || '').split(',').filter(Boolean).map(m => PL_TH_M(m)).join(', ');
      const t = { none: ['ยังไม่กรอกเบิก', 'var(--orange)'], claimed: ['กรอกเบิกแล้ว · รอบัญชี', 'var(--text3)'], partial: ['บัญชีลงบางงวด' + (ms ? ' ' + ms : ''), 'var(--text3)'], acct: ['บัญชีลง ' + ms, 'var(--green)'] }[s] || ['', ''];
      return t[0] && +x.amount ? `<div style="font-size:10px;font-weight:400;color:${t[1]};white-space:nowrap;">${esc(t[0])}</div>` : ''; };
    const disp = x => { try { return typeof kjDisplay === 'function' ? kjDisplay(x) : (x.kol_name || '—'); } catch (e) { return x.kol_name || '—'; } };
    const icon = x => { try { return typeof kjIcons === 'function' ? kjIcons(x.platform || x.plat) : ''; } catch (e) { return ''; } };
    const typeChip = t => { const c = /^conv/i.test(t || '') ? ['rgba(34,197,94,.14)', 'var(--green)', 'Conversion'] : /^pr/i.test(t || '') ? ['rgba(167,139,250,.16)', '#a78bfa', 'PR'] : ['var(--bg3)', 'var(--text3)', t || '—'];
      return `<span style="font-size:10px;font-weight:600;padding:1px 7px;border-radius:99px;background:${c[0]};color:${c[1]};">${esc(c[2])}</span>`; };
    const rows = k.map(x => { const ch = disp(x), real = x.kol_name && x.kol_name !== ch ? x.kol_name : '';
      const name = x.channel_link ? `<a href="${escA(x.channel_link)}" target="_blank" rel="noopener" title="เปิดหน้าช่อง" style="font-weight:600;color:var(--text);">${esc(ch)}</a>` : `<b>${esc(ch)}</b>`;
      const post = x.post_link ? `<a href="${escA(x.post_link)}" target="_blank" rel="noopener" title="เปิดโพสต์งานนี้" style="display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:5px;background:var(--bg3);color:var(--accent);font-size:11px;text-decoration:none;margin-left:4px;">↗</a>` : '';
      return `<tr><td style="white-space:nowrap;">${x.post_date ? esc(new Date(x.post_date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' })) : '—'}${x.in_range === false ? '<div style="font-size:10px;color:var(--orange);">โพสต์ก่อนช่วงนี้</div>' : ''}</td>
        <td><div style="display:flex;align-items:center;gap:2px;min-width:0;">${icon(x)}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:190px;">${name}</span>${post}</div>
          <div style="display:flex;align-items:center;gap:6px;margin-top:3px;">${typeChip(x.kol_type)}${real ? `<span style="font-size:10.5px;color:var(--text3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:170px;">${esc(real)}</span>` : ''}</div></td>
        <td class="num"><b>${money(x.amount)}</b>${pay(x)}</td><td class="num">${m0(x.ads_spend)}</td><td class="num">${m0((+x.sales || 0) / VAT_DIV)}</td></tr>`; }).join('');
    return card('งาน KOL ของสินค้านี้ ' + tipI('skd-i-kol', 'ตรงกับหน้า KOL · ค่าจ้าง = งานที่โพสต์ในช่วง · Ads / ยอดขาย = ที่เกิดในช่วง<br>ใต้ค่าจ้าง = สถานะเบิกจ่าย · กดชื่อเปิดช่อง · ↗ เปิดโพสต์'), `<div class="table-wrap"><table id="tblSkdKol"><thead><tr><th>วันโพสต์</th><th>ช่อง / KOL</th><th class="num">ค่าจ้าง</th><th class="num">ค่า Ads</th><th class="num">ยอดขาย (ถอด VAT)</th></tr></thead><tbody>${rows || '<tr><td colspan="5" class="empty">ไม่มีงาน KOL ในช่วงนี้</td></tr>'}</tbody></table></div>`);
  }

  // (2026-10-28) เซ็ต / Promotion ที่ขายดี: เลือกช่องทาง → ตารางอันดับเซ็ตของช่องทางนั้น (มากไปน้อย) · % = สัดส่วนในยอดขายช่องทางนั้น · ไม่นับตัวแทน / Modern Trade
  let _promoLanes = {}, _promoCh = null, _promoPg = 1, _promoPer = 10;
  function promoTable() {
    const L = _promoLanes[_promoCh]; if (!L) return '';
    const pages = Math.max(1, Math.ceil(L.rows.length / _promoPer)); _promoPg = Math.min(Math.max(1, _promoPg), pages);
    const from = (_promoPg - 1) * _promoPer, rows = L.rows.slice(from, from + _promoPer);
    return `<table class="skd-pt" data-no-sort data-no-page><thead><tr><th class="rk">#</th><th>เซ็ต / Promotion</th><th class="num">ออเดอร์</th><th class="num">ชิ้น</th><th class="num">ยอดขาย</th><th class="num">สัดส่วน</th></tr></thead><tbody>`
      + rows.map((x, i) => { const sh = L.tot > 0 ? x.rev / L.tot * 100 : 0;
          return `<tr><td class="rk">${from + i + 1}</td><td><span class="p" title="${escA(x.promo)}">${esc(x.promo)}</span><div class="b"><i style="width:${Math.max(0, Math.min(100, sh)).toFixed(1)}%"></i></div></td><td class="num">${n0(x.ord)}</td><td class="num">${n0(x.qty)}</td><td class="num"><b>${money(x.rev)}</b></td><td class="num">${sh.toFixed(1)}%</td></tr>`; }).join('')
      + `</tbody></table><div class="skd-pt-pg"><span>${from + 1}–${Math.min(from + _promoPer, L.rows.length)} จาก ${L.rows.length}</span><button type="button" ${_promoPg <= 1 ? 'disabled' : ''} onclick="skdPromoGo(-1)">‹</button><button type="button" ${_promoPg >= pages ? 'disabled' : ''} onclick="skdPromoGo(1)">›</button><label>ต่อหน้า <select onchange="skdPromoPer(this.value)">${[10, 20, 50].map(n => `<option${n === _promoPer ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>`;
  }
  const promoRedraw = () => { const el = document.getElementById('skdPromoBody'); if (el) el.innerHTML = promoTable(); };
  window.skdPromoGo = dir => { _promoPg += dir; promoRedraw(); };
  window.skdPromoPer = n => { _promoPer = +n || 10; _promoPg = 1; promoRedraw(); };
  window.skdPromoCh = c => { _promoCh = c; _promoPg = 1; document.querySelectorAll('#skdPromoTabs [data-ch]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ch === c))); promoRedraw(); };
  function promoCard(d) {
    const pc = d.promos_ch || [], tot = {}; _promoLanes = {}; _promoPg = 1;
    (d.subs || []).forEach(s => { tot[s.channel] = (tot[s.channel] || 0) + (+s.rev || 0); });
    pc.forEach(x => { (_promoLanes[x.channel] = _promoLanes[x.channel] || { rows: [], tot: tot[x.channel] || 0 }).rows.push({ promo: x.promo, rev: +x.rev || 0, qty: +x.qty || 0, ord: +x.ord || 0 }); });
    const chs = Object.keys(_promoLanes).sort((a, b) => (tot[b] || 0) - (tot[a] || 0));
    chs.forEach(c => _promoLanes[c].rows.sort((a, b) => b.rev - a.rev));
    if (!chs.length) return card('เซ็ต / Promotion ที่ขายดี', '<div class="empty">ไม่มียอดขายของสินค้านี้ในช่วงนี้</div>');
    _promoCh = chs[0];
    const tip = fbeInfoIcon('skd-info-promo', 'เลือกช่องทาง แล้วดูอันดับเซ็ต / Promotion ที่ขายดีของช่องทางนั้น · สัดส่วน = ยอดขายของเซ็ต ÷ ยอดขายสินค้านี้ในช่องทางนั้น · ไม่นับตัวแทน / Modern Trade');
    return card('เซ็ต / Promotion ที่ขายดี ' + tip, `<div class="skd-ptabs ui-presets" id="skdPromoTabs" role="group">${chs.map(c => `<button type="button" data-ch="${escA(c)}" aria-pressed="${c === _promoCh}" onclick="skdPromoCh(this.dataset.ch)"><i style="background:${CH_COL[c] || '#94a3b8'};"></i>${esc(c)} <span>${money(tot[c] || 0)}</span></button>`).join('')}</div><div id="skdPromoBody">${promoTable()}</div>`);
  }



  function kidsCard(d) {
    // ยอดราย สี/เบอร์ ใช้สัดส่วนจากของที่ขายจริงราย สี/เบอร์ แล้วปรับให้รวมเท่ากับยอดขาย / ชิ้นของสินค้า (ตัวเลขชุดเดียวกับการ์ดด้านบน)
    const daily = d.daily || [], R = daily.reduce((t, r) => t + (+r.rev || 0), 0), Q = daily.reduce((t, r) => t + (+r.qty || 0), 0);
    const k0 = d.children || [], sr = k0.reduce((t, r) => t + (+r.rev || 0), 0), sq = k0.reduce((t, r) => t + (+r.qty || 0), 0);
    const k = k0.map(r => ({ ...r, rev: sr > 0 ? (+r.rev || 0) / sr * R : 0, qty: sq > 0 ? (+r.qty || 0) / sq * Q : 0 }));
    const rows = k.map(x => `<tr><td><span style="font-family:'Sarabun',sans-serif;font-weight:600;">${esc(x.sku)}</span><div style="font-size:10.5px;color:var(--text3);">${esc(x.name || '')}</div></td>
      <td class="num">${n0(x.qty)}</td><td class="num">${m0(x.rev)}</td><td class="num"><b>${n0(x.on_hand)}</b></td><td class="num">${(x.sup ? x.sup.avg : +x.avg_day) ? (x.sup ? x.sup.avg : +x.avg_day).toFixed(1) : dash}</td>
      <td class="num">${x.sup && x.sup.cover != null ? fmt(x.sup.cover) + ' วัน' : dash}</td>
      <td class="num">${x.next_eta ? `${thShort(x.next_eta)}<div style="font-size:10.5px;color:var(--text3);">${n0(x.next_eta_qty)} ชิ้น</div>` : dash}</td>
      <td>${x.sup ? `<span style="color:${x.sup.key === 'watch' || x.sup.key === 'nosale' ? 'var(--text2)' : x.sup.color};font-weight:600;">${esc(x.sup.label)}</span>` : (x.sup === null ? 'ไม่อยู่ใน Supply Chain' : 'โหลดสถานะไม่สำเร็จ')}</td></tr>`).join('');
    const sumOH = k.reduce((t, r) => t + (+r.on_hand || 0), 0), avgD = k.reduce((t, r) => t + (+r.avg_day || 0), 0), onOrd = k.reduce((t, r) => t + (+r.on_order || 0), 0),
      supOk = k.length && k.every(r => r.sup !== undefined), sStk = k.reduce((t, r) => t + (r.sup ? r.sup.stock : 0), 0), sAvg = k.reduce((t, r) => t + (r.sup ? r.sup.avg : 0), 0), cov = supOk && sAvg > 0 ? Math.floor(sStk / sAvg) : null;
    const right = `<div class="skd-stats sm">${stat('คงเหลือ', n0(sumOH) + ' ชิ้น')}${stat('ขายเฉลี่ย / วัน', (supOk ? sAvg : avgD) ? fmt(Math.round(supOk ? sAvg : avgD)) + ' ชิ้น' : '—')}${stat('พอขาย', cov != null ? '~' + fmt(cov) + ' วัน' : '—')}${stat('ของเข้า', onOrd ? n0(onOrd) + ' ชิ้น' : 'ไม่มี PO ค้าง')}</div>`;
    return card(`สี / เบอร์ และสต็อก ${tipI('skd-i-kids', 'ขาย / ยอดขายราย สี/เบอร์ = แบ่งยอดของสินค้าตามสัดส่วนที่ขายจริงของแต่ละสี/เบอร์ รวมเท่ากับการ์ดด้านบนเสมอ<br>คงเหลือ / ขายเฉลี่ย / สถานะ ณ วันนี้ จาก Supply Chain (ไม่ขึ้นกับช่วงวันที่)<br>พอขาย / สถานะ = สูตรเดียวกับหน้า Supply Chain: (สต็อกทุกคลัง + Hold โรงงาน) ÷ ขายเฉลี่ย / วัน · สถานะนับ PO ที่กำลังผลิต + แผนสั่งของ + รอบประชุม<br>คงเหลือ = ในคลังเท่านั้น ไม่รวม Hold โรงงาน')} <a onclick="showPage('supply')" style="font-size:11px;font-weight:400;margin-left:8px;cursor:pointer;color:var(--accent);">ดูแผนสั่งของใน Supply Chain →</a>`,
      `<div class="table-wrap"><table id="tblSkdKids"><thead><tr><th>SKU</th><th class="num">ขาย (ชิ้น)</th><th class="num">ยอดขาย</th><th class="num">คงเหลือ</th><th class="num">ขาย / วัน</th><th class="num">พอขาย</th><th class="num">ของเข้า</th><th>สถานะ</th></tr></thead><tbody>${rows || '<tr><td colspan="8" class="empty">ไม่มีข้อมูล</td></tr>'}</tbody>${k.length > 1 ? `<tfoot><tr class="ui-sum"><td><b>รวม</b></td><td class="num"><b>${n0(k.reduce((t, r) => t + (+r.qty || 0), 0))}</b></td><td class="num"><b>${m0(k.reduce((t, r) => t + (+r.rev || 0), 0))}</b></td><td class="num"><b>${n0(sumOH)}</b></td><td></td><td></td><td></td><td></td></tr></tfoot>` : ''}</table></div>`, '', right);
  }

  function plCard(d) {
    const p = d.pl || []; if (!p.length) return card('กำไรขั้นบันได · ตามบัญชี (Business Insight)', '<div class="empty">ยังไม่มีข้อมูลบัญชีของช่วงนี้</div>');
    const S = k => p.reduce((t, r) => t + (+r[k] || 0), 0);
    const rev = S('revenue') / VAT_DIV, dir = S('kol_conversion') + S('kol_pr') + S('other_direct') + S('presenter_direct'), ad = S('ads_direct') + S('ads_allocated');
    const cm1 = rev - dir - ad, cm2 = cm1 - S('channel_cost'), cm3 = cm2 - S('brand_cost'), net = cm3 - S('overhead_cost');
    const line = (lbl, v, col) => `<div class="skd-pl"><div>${lbl}</div><div class="bar"><div style="width:${rev > 0 ? Math.max(0, Math.min(100, v / rev * 100)) : 0}%;background:${col};"></div></div><div style="text-align:right;font-weight:600;${v < 0 ? 'color:var(--red);' : ''}">${fmt(Math.round(v))}</div><div style="text-align:right;color:var(--text3);">${pct(v, rev)}</div></div>`;
    const tip = fbeInfoIcon('skd-info-pl', 'ชุดเดียวกับหน้า Business Insight (ยอดขายถอด VAT · ค่าใช้จ่ายจากไฟล์บัญชี)<br><b>CM1</b> = ยอดขาย − ค่าการตลาดตรง − ค่า Ads<br><b>CM2</b> = CM1 − ค่า Platform/ช่องทาง<br>❗ ค่า Live TikTok ปันเฉพาะสินค้าที่ขายใน Live<br><b>CM3</b> = CM2 − ค่าการตลาดที่ปันส่วน<br><b>สุทธิ</b> = CM3 − ค่าบริหาร (ยังไม่หักทุนสินค้า)');
    return card('กำไรขั้นบันได · ตามบัญชี (Business Insight) ' + tip, line('ยอดขาย (ถอด VAT)', rev, '#60a5fa') + line('CM1', cm1, '#22c55e') + line('CM2 ❗', cm2, '#16a34a') + line('CM3', cm3, '#15803d') + line('สุทธิ (ก่อนทุนสินค้า)', net, '#c8a96e')
      + `<div class="skd-note">เดือนที่บัญชียังไม่ปิดจะมีแต่ค่า Ads / KOL ยังไม่มีค่าช่องทาง · <a onclick="showPage('cost')" style="cursor:pointer;color:var(--accent);">ดูใน Business Insight →</a></div>`);
  }

  function custCard(d) {
    const c = d.customers || {}; const b = +c.buyers || 0, r = +c.repeat || 0, prov = c.provinces || [], mx = Math.max(1, ...prov.map(x => +x.n || 0));
    if (!b) return card('ลูกค้า Facebook ที่ซื้อสินค้านี้', '<div class="empty">ไม่มีออเดอร์ Facebook ของสินค้านี้ในช่วงนี้</div>');
    const tile = (l, v, sub) => `<div><span>${l}</span><b>${v}</b>${sub ? `<i>${sub}</i>` : ''}</div>`;   // (2026-11-10) แถวตัวเลขแบบเดียวกับการ์ด Ads
    const bars = prov.map(x => `<div class="skd-prov"><div class="n">${esc(x.province)}</div><div class="b"><div style="width:${(+x.n || 0) / mx * 100}%;"></div></div><div class="c">${fmt(x.n)} คน</div></div>`).join('');
    return card('ลูกค้า Facebook ที่ซื้อสินค้านี้ ' + tipI('skd-i-cust', 'นับจากออเดอร์ Facebook ในระบบ (ไม่รวมยกเลิก / ตีกลับ)<br>ซื้อซ้ำ = คนเดียวกันซื้อสินค้านี้ 2 ออเดอร์ขึ้นไปในช่วงที่เลือก'), `<div class="skd-cust">
      <div class="skd-stats" style="margin:0;align-self:start;">${tile('ลูกค้า', fmt(b), 'เบอร์โทรไม่ซ้ำ')}${tile('ออเดอร์', fmt(+c.orders || 0), `เฉลี่ย ${(((+c.orders || 0) / b) || 0).toFixed(2)} ออเดอร์ / คน`)}${tile('ซื้อซ้ำในช่วงนี้', fmt(r), `${pct(r, b)} ของลูกค้า`)}</div>
      <div><div style="font-size:11.5px;color:var(--text3);margin-bottom:8px;">จังหวัดที่มีลูกค้ามากสุด</div>${bars}</div></div>
`);
  }

  function priceCard(d) {
    const daily = d.daily || [];
    const ms = [...new Set(daily.map(r => String(r.d).slice(0, 7)))].sort();
    if (ms.length < 2) return '';
    const chs = CH_ORDER.filter(c => !BULK.includes(c) && daily.some(r => r.channel === c && +r.qty > 0));   // ตัวแทน / MT สั่งเป็นก้อน ไม่คิดราคาเฉลี่ย
    const cell = (c, m) => { const rr = daily.filter(r => r.channel === c && String(r.d).slice(0, 7) === m); const q = rr.reduce((t, r) => t + (+r.qty || 0), 0), v = rr.reduce((t, r) => t + (+r.rev || 0), 0); return q > 0 ? money(v / q) : dash; };
    return card('ราคาขายจริงต่อชิ้น', `<div class="table-wrap" style="overflow-x:auto;"><table id="tblSkdPrice" data-no-sort><thead><tr><th>ช่องทาง</th>${ms.map(m => `<th class="num">${PL_TH_M(m)}</th>`).join('')}</tr></thead><tbody>${chs.map(c => `<tr><td><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${CH_COL[c]};margin-right:7px;"></span>${esc(c)}</td>${ms.map(m => `<td class="num">${cell(c, m)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="skd-note">ยอดขาย ÷ จำนวนชิ้น ต่อเดือน (หลังแกะจากโปร) — ใช้ดูว่าราคาจริงลดลงเพราะโปรหรือไม่ · ไม่รวมตัวแทน / Modern Trade (สั่งเป็นก้อน)</div>`);
  }
})();
