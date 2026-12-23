// ttgmv.js (v20261215a) — หน้า TikTok Ads แท็บ GMV Max: ตารางคลิปเดียว (ดูตามคลิป / ดูตาม Creator) แทนตาราง "Creator ที่ยิง Ads" + "รายละเอียดคลิปทั้งหมด"
// ข้อมูลคลิป = ttaByClip (RPC tta_clip_rollup ที่หน้าโหลดอยู่แล้ว) เฉพาะ Campaign ประเภท Product GMV Max + แถว "รวมคลิปย่อย" (ค่า Ads ต่ำกว่าเกณฑ์ รวมต่อ Creator)
// baseline = RPC tt_gmv_clip_base (ผลรวม GMV Max ทุกคลิปในช่วงก่อนวันเริ่ม 3 เดือน / 6 เดือน / 1 ปี · ใช้ค่าเดียวกับแท็บ C-Ads / PR)
//   ดี / ไม่ดี = เทียบ baseline (ต่างไม่ถึง 3% = เท่าเดิม) · ตัดสินเฉพาะแถวที่ Impression ถึง 1,000 และไม่ใช่แถวรวมคลิปย่อย
// ไม่มี Frequency: TikTok ไม่ส่ง Reach ของ GMV Max มาให้
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n0 = v => v == null || !isFinite(v) ? '—' : Math.round(v).toLocaleString('en-US');
  const n2 = v => v == null || !isFinite(v) ? '—' : (+v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pc = (v, d = 2) => v == null || !isFinite(v) ? '—' : (v * 100).toFixed(d) + '%';
  const div = (a, b) => (a == null || b == null || !b) ? null : a / b;
  const tip = t => `<span class="pr-i" data-tip="${esc(t)}">ⓘ</span>`;
  const TH_M = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const dTh = s => { if (!s) return '—'; const [y, m, d] = String(s).split('-').map(Number); return `${d} ${TH_M[m - 1]} ${y + 543}`; };
  const BASES = [[90, '3 เดือนก่อนหน้า'], [180, '6 เดือนก่อนหน้า'], [365, '1 ปีก่อนหน้า']];   // เปิดหน้าใหม่ = 3 เดือนเสมอ (ไม่จำค่า) · ใช้ค่าเดียวกันทุก Funnel (window.ttBaseDays)
  const MIN_IMP = 1000;

  let view = localStorage.getItem('ttgView') === 'cr' ? 'cr' : 'clip', q = '', src = '', page = 1, sort = { k: 'sp', d: -1 };
  let baseDays = 90;
  let opt = JSON.parse(localStorage.getItem('ttgCols') || '[]');
  let BASE = null, BKEY = '';
  const ASKED = new Set();
  let FL = null, FKEY = '', FP = null, FPKEY = '', FERR = '';   // ป้ายรายคลิป (RPC tt_gmv_clip_flags)
  let stF = 'all', openId = null, dMet = 'cpa', dPage = 1;
  let PR = null, PKEY = '', PP = null, PPKEY = '', PERR = '';   // สินค้าของแต่ละคลิป (RPC tt_gmv_clip_products · แหล่งเดียวกับหน้าเจาะสินค้า)
  const DAY = {}, DAYP = {};   // รายวันของคลิปที่กดดู (RPC tt_gmv_clip_daily)

  // ---------- ตัวชี้วัด ----------
  // แถว: sp gmv ord imp clk + ตัวเลือก
  // ค้นหาด้วยชื่อสินค้า: sp gmv ord = เฉพาะสินค้านั้น · full = ยอดทั้งคลิป (ใช้กับ CTR CVR CPC CPM และผลประเมิน เพราะ TikTok ไม่แยก Clicks / Impression ตามสินค้า)
  const all = r => r.full || r;
  const M = {
    gmv: { l: 'ยอดขาย', f: n0, v: r => r.gmv },
    cpa: { l: 'CPA', f: n0, hi: 0, v: r => div(r.sp, r.ord), t: 'ค่า Ads ÷ ออเดอร์' },
    roi: { l: 'ROI', f: n2, hi: 1, v: r => div(r.gmv, r.sp), t: 'ยอดขาย ÷ ค่า Ads ตามที่ TikTok รายงาน (GMV Max เรียก ROI ค่าเดียวกับ ROAS)' },
    pct: { l: '% Ads', f: v => pc(v, 1), hi: 0, v: r => div(r.sp, r.gmv), t: 'ค่า Ads ÷ ยอดขาย' },
    ctr: { l: 'CTR', f: v => pc(v, 2), hi: 1, v: r => div(r.clk, r.imp), t: 'Clicks ÷ Impression' },
    cvr: { l: 'CVR', f: v => pc(v, 2), hi: 1, v: r => div(all(r).ord, r.clk), t: 'ออเดอร์ ÷ Clicks (TikTok นับออเดอร์จากคนที่ดูแล้วสั่งภายหลังด้วย จึงเกิน 100% ได้)' }
  };
  const MAIN = ['gmv', 'cpa', 'roi', 'pct', 'ctr', 'cvr'];
  const OPT = {
    ord: ['ออเดอร์', r => n0(r.ord)], imp: ['Impression', r => n0(r.imp)], clk: ['Clicks', r => n0(r.clk)],
    cpc: ['CPC', r => n2(div(all(r).sp, r.clk))], cpm: ['CPM', r => n2(r.imp ? all(r).sp / r.imp * 1000 : null)], aov: ['ยอดขายต่อออเดอร์', r => n0(div(r.gmv, r.ord))],
    likes: ['Likes', r => n0(r.likes)], follows: ['Follows', r => n0(r.follows)], pv: ['เข้าโปรไฟล์', r => n0(r.pv)],
    camp: ['Campaign', r => r.cr ? '—' : esc(r.camp || '—')], when: ['ช่วงที่ยิง', r => r.d0 ? `${dTh(r.d0)} – ${dTh(r.d1)}` : '—']
  };
  // 1 = ดีกว่า · -1 = แย่กว่า · 0 = ต่างไม่ถึง 3% · null = ไม่ตัดสิน
  function judge(v, b, hi) { if (v == null || b == null || !isFinite(v) || !isFinite(b) || !b) return null; const d = (v - b) / Math.abs(b); if (Math.abs(d) < 0.03) return 0; return (hi ? d > 0 : d < 0) ? 1 : -1; }
  const GB = (txt, v, b, j) => (typeof uiGB === 'function' ? uiGB(txt, j || 0, v > b ? 1 : -1) : txt);

  // ---------- ป้ายผลประเมิน (กฎของผู้ดูแลระบบ 16 ธ.ค. 2569) ----------
  // แย่: ค่า Ads > 2 × Max CPA แต่ไม่มีออเดอร์ · CPA เกิน Max CPA ติดกัน ≥ 5 วัน
  // เริ่มแย่: CPA เกิน Max CPA ติดกัน 3–4 วัน · ROI 7 วันล่าสุดต่ำกว่า 7 วันก่อนหน้า ≥ 20% (ทั้ง 2 ช่วงพ้น Learning)
  // Learning = 7 วันแรกนับจากวันแรกที่คลิปมีค่า Ads (ยังไม่ใช้ 2 กฎหลัง)
  const addD = (s, n) => { const t = new Date(s + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
  const ST = { bad: ['แย่', 'dn', 3], warn: ['เริ่มแย่', 'wn', 2], learn: ['Learning', 'ln', 1], ok: ['ปกติ', 'n', 0] };
  function stOf(r) {
    if (r.cr || r.grp || !FL || !FL.clips) return null;
    const f = FL.clips[r.id]; if (!f) return null;
    const [mx, own, first, last, streak, ref, now] = f, bad = [], warn = [];
    const learn = first && last && last < addD(first, 7);
    if (mx && all(r).sp > 2 * mx && !all(r).ord) bad.push('ใช้ค่า Ads เกิน 2 เท่าของ Max CPA ยังไม่มีออเดอร์');
    if (!learn) {
      if (streak >= 5) bad.push(`CPA เกิน Max CPA ${streak} วันติด`); else if (streak >= 3) warn.push(`CPA เกิน Max CPA ${streak} วันติด`);
      if (ref != null && now != null && ref > 0 && now < ref * 0.8) warn.push(`ROI 7 วันลดลง ${Math.round((1 - now / ref) * 100)}% จาก 7 วันก่อนหน้า (${n2(ref)} → ${n2(now)})`);
    }
    const lv = bad.length ? 'bad' : warn.length ? 'warn' : learn ? 'learn' : 'ok';
    return { lv, why: bad.concat(warn), mx: mx == null ? null : +mx, own, first, last, streak, ref, now, learn };
  }
  async function loadFlags() {
    const key = [getDateValue('From'), getDateValue('To'), baseDays].join('|');
    if (FKEY === key && FL) return FL;
    if (FPKEY === key && FP) return FP;
    const [from, to] = key.split('|');
    FPKEY = key; FP = Auth.rpc('tt_gmv_clip_flags', { p_from: from, p_to: to, p_base_days: baseDays }).then(d => {
      if (!d || typeof d !== 'object' || d.message) throw new Error((d && d.message) || 'tt_gmv_clip_flags');
      if (FPKEY === key) { FL = d; FKEY = key; }
      return FKEY === key ? FL : null;
    }).finally(() => { if (FPKEY === key) FP = null; });
    return FP;
  }

  // ---------- สินค้าของคลิป (ค้นหาด้วยชื่อสินค้า) ----------
  function loadProducts() {
    const from = getDateValue('From'), to = getDateValue('To'), key = from + '|' + to;
    if (PKEY === key && PR) return Promise.resolve(PR);
    if (PPKEY === key && PP) return PP;
    PPKEY = key; PP = Auth.rpc('tt_gmv_clip_products', { p_from: from, p_to: to }).then(d => {
      if (!d || typeof d !== 'object' || !d.clips) throw new Error((d && d.message) || 'tt_gmv_clip_products');
      if (PPKEY === key) { PR = d; PKEY = key; }
      return PKEY === key ? PR : null;
    }).finally(() => { if (PPKEY === key) PP = null; });
    return PP;
  }
  const pName = k => (PR && PR.names[k]) || k;
  const norm = t => String(t || '').toLowerCase().replace(/[\u0e4c\s]/g, '');   // ไม่สนการันต์ / เว้นวรรค (ลิปมาสก์ = ลิปมาส์ก)
  // คำค้น → รหัสสินค้าที่ตรง (พิมพ์รหัสตรงตัว = เฉพาะรหัสนั้น)
  function skuHits(text) {
    const k = norm(text); if (!PR || k.length < 2) return null;
    const ids = Object.keys(PR.names), ex = ids.filter(x => x.toLowerCase() === k), hit = ex.length ? ex : ids.filter(x => norm(x).includes(k) || norm(PR.names[x]).includes(k));
    return hit.length ? new Set(hit) : null;
  }
  // ยอดของคลิปเฉพาะสินค้าที่ค้นหา · นับเมื่อเป็นสินค้าหลักของคลิป หรือสินค้านั้นมียอดขาย / ค่า Ads ถึง 20 ในช่วงที่เลือก
  function pxOf(r, S) {
    const c = S && !r.grp && PR.clips[r.id]; if (!c) return null;
    const o = { sp: 0, gmv: 0, ord: 0, part: false }; let on = S.has(c[0]);
    c[3].forEach(([k, sp, gmv, ord]) => { if (!S.has(k)) return; o.sp += +sp; o.gmv += +gmv; o.ord += +ord; if (+gmv > 0 || +sp >= 20) on = true; });
    o.part = c[1] - o.sp >= 1 || c[2] - o.gmv >= 1;   // คลิปขายสินค้าอื่นด้วย → แสดงยอดทั้งคลิปกำกับ
    return on ? o : null;
  }
  // ชื่อสินค้าใต้ชื่อคลิป: สินค้าหลักก่อน ตามด้วยสินค้าอื่นที่ขายได้
  function pLine(r) {
    const c = PR && !r.cr && !r.grp && PR.clips[r.id]; if (!c) return '';
    const S = skuHits(q), ks = c[3].filter(a => a[0] !== c[0] && +a[2] > 0).sort((a, b) => (S ? S.has(b[0]) - S.has(a[0]) : 0) || b[2] - a[2]).map(a => a[0]); if (c[0]) ks.unshift(c[0]);
    if (!ks.length) return '';
    return `<small class="ttg-pn" title="${esc(ks.map(pName).join(', '))}">สินค้า: ${esc(ks.slice(0, 2).map(pName).join(', '))}${ks.length > 2 ? ` +${ks.length - 2}` : ''}</small>`;
  }

  // ---------- ข้อมูล ----------
  const isGrp = c => /^others:/.test(String(c.item_id || ''));
  function clips() {
    const all = typeof ttaByClip !== 'undefined' ? ttaByClip : [];
    return all.filter(c => c.objective === 'Product GMV Max' || (isGrp(c) && (+c.orders > 0 || +c.purchaseValue > 0))).map(c => ({
      id: String(c.item_id), grp: isGrp(c), n: c.clipCount || 1, handle: c.handle, dee: !!c.isDeesay, camp: c.campaign, title: c.caption,
      sp: +c.spend || 0, gmv: +c.purchaseValue || 0, ord: +c.orders || 0, imp: +c.impressions || 0, clk: +c.clicks || 0,
      likes: +c.likes || 0, follows: +c.follows || 0, pv: +c.profileVisits || 0, d0: c.dateMin, d1: c.dateMax
    }));
  }
  function creators(list) {
    const by = {};
    list.forEach(c => {
      const k = String(c.handle || '').toLowerCase();
      const o = by[k] = by[k] || { cr: 1, grp: true, id: 'cr:' + k, handle: c.handle, dee: false, n: 0, sp: 0, gmv: 0, ord: 0, imp: 0, clk: 0, likes: 0, follows: 0, pv: 0, top: null, d0: null, d1: null, full: { sp: 0, gmv: 0, ord: 0 } };
      if (c.dee) o.dee = true; if (!c.grp) o.grp = false;
      { const st = stOf(c); if (st) { o.nb = (o.nb || 0) + (st.lv === 'bad'); o.nw = (o.nw || 0) + (st.lv === 'warn'); } }   // Creator ที่มีแต่แถวรวมคลิปย่อย = ไม่ตัดสินสี
      ['n', 'sp', 'gmv', 'ord', 'imp', 'clk', 'likes', 'follows', 'pv'].forEach(f => { o[f] += c[f] || 0; });
      if (c.part) o.part = true;
      ['sp', 'gmv', 'ord'].forEach(f => { o.full[f] += all(c)[f]; });
      if (!c.grp && (!o.top || c.sp > o.top.sp)) o.top = c;
      if (c.d0 && (!o.d0 || c.d0 < o.d0)) o.d0 = c.d0; if (c.d1 && (!o.d1 || c.d1 > o.d1)) o.d1 = c.d1;
    });
    return Object.values(by);
  }
  let BP = null, BPKEY = '';   // คำขอ baseline ที่กำลังรอ (ช่วงเดียวกันใช้ซ้ำ ไม่ขอซ้ำ)
  function loadBase() {
    const key = getDateValue('From') + '|' + baseDays;
    if (BKEY === key && BASE) return Promise.resolve(BASE);
    if (BPKEY === key && BP) return BP;
    const from = key.split('|')[0], days = baseDays;
    BPKEY = key; BP = Auth.rpc('tt_gmv_clip_base', { p_from: from, p_base_days: days }).then(d => {
      if (!d || typeof d !== 'object' || d.message) throw new Error((d && d.message) || 'tt_gmv_clip_base');
      if (BPKEY === key) { BASE = { sp: +d.cost || 0, gmv: +d.gmv || 0, ord: +d.orders || 0, imp: +d.imp || 0, clk: +d.clk || 0, from: d.from, to: d.to }; BKEY = key; }
      return BKEY === key ? BASE : null;
    }).finally(() => { if (BPKEY === key) BP = null; });
    return BP;
  }

  // ---------- หน้าตา ----------
  function css() {
    if ($('ttgCss')) return;
    const s = document.createElement('style'); s.id = 'ttgCss';
    s.textContent = `
      .ttg-hd { display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:12px; flex-wrap:wrap; }
      .ttg-hd h2 { margin:0; font-size:16px; font-weight:700; display:flex; gap:6px; align-items:center; }
      .ttg-ctl { display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
      .ttg-q { height:34px; width:290px; padding:0 12px; border:1px solid var(--border); border-radius:var(--r-sm); background:var(--bg2); color:var(--text); font:inherit; font-size:var(--fs-sm); }
      .ttg-q:focus { outline:none; border-color:var(--accent); }
      .ttg-seg { display:inline-flex; border:1px solid var(--border); border-radius:var(--r-sm); overflow:hidden; height:34px; }
      .ttg-seg button { border:none; background:var(--bg2); color:var(--text2); font:inherit; font-size:var(--fs-sm); padding:0 14px; cursor:pointer; }
      .ttg-seg button + button { border-left:1px solid var(--border); }
      .ttg-seg button[aria-pressed="true"] { background:var(--accent-soft); color:var(--accent-text, var(--accent)); font-weight:700; }
      .ttg-dd { position:relative; } .ttg-dd .ui-dd-menu { left:auto; right:0; min-width:220px; }
      .ttg-dd label { display:flex; gap:8px; align-items:center; padding:6px 10px; font-size:var(--fs-sm); cursor:pointer; border-radius:var(--r-sm); }
      .ttg-dd label:hover { background:var(--bg3); }
      .ttg-note { font-size:12px; color:var(--text3); margin:-4px 0 10px; }
      #ttgWrap { overflow:visible; }
      #ttgTbl > * > tr > th, #ttgTbl > * > tr > td { text-align:center !important; padding:9px 8px; }
      #ttgTbl th.l, #ttgTbl td.l { text-align:left !important; }
      #ttgTbl th { white-space:normal; line-height:1.3; }
      #ttgTbl th[data-k] { cursor:pointer; user-select:none; }
      #ttgTbl > thead th { position:sticky; top:var(--ttk-top, 0px); z-index:6; background:var(--bg2); box-shadow:0 1px 0 var(--border); }
      #ttgTbl > tbody > tr.ttg-row:hover > td { background:var(--bg3); } .ttg-dt tbody tr:hover td { background:var(--bg3); }
      .ttg-clip { display:flex; gap:10px; align-items:center; min-width:220px; }
      .ttg-cr b { font-weight:600; } .ttg-cr small { display:block; color:var(--text3); font-size:12px; max-width:240px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .ttg-cr a { color:inherit; text-decoration:none; } .ttg-cr a:hover { text-decoration:underline; }
      .ttg-psum { display:flex; gap:6px 18px; align-items:center; flex-wrap:wrap; padding:9px 14px; margin-bottom:10px; border-radius:var(--r-sm); background:var(--bg3); font-size:13px; color:var(--text2); }
      .ttg-psum[hidden] { display:none; } .ttg-psum b { color:var(--text); }
      .ttg-px { display:block; color:var(--text3); font-size:11px; white-space:nowrap; }
      .ttg-tag { display:inline-block; margin-left:6px; padding:0 6px; border-radius:5px; background:var(--bg3); color:var(--text3); font-size:11px; font-weight:500; vertical-align:1px; }
      .ttg-cov { position:relative; flex:none; width:36px; height:64px; border-radius:6px; background:var(--bg3); display:flex; align-items:center; justify-content:center; color:var(--text3); font-size:11px; }
      .ttg-cov img { width:100%; height:100%; object-fit:cover; border-radius:6px; display:block; }
      .ttg-pop { display:none; position:absolute; left:46px; top:-60px; width:150px; height:267px; border-radius:10px; overflow:hidden; box-shadow:var(--sh); z-index:30; background:var(--bg3); }
      .ttg-pop img { width:100%; height:100%; object-fit:cover; }
      .ttg-cov:hover .ttg-pop { display:block; }
      .ttg-empty { padding:28px; text-align:center; color:var(--text3); }
      .ttg-v { display:inline-block; padding:1px 8px; border-radius:6px; font-size:12px; font-weight:700; white-space:nowrap; }
      .ttg-v.dn { background:var(--dn-bg); color:var(--bad); } .ttg-v.wn { background:var(--bg3); color:var(--warn, #d9a33a); }
      .ttg-v.n { background:var(--bg3); color:var(--text2); } .ttg-v.ln { background:transparent; color:var(--text3); box-shadow:inset 0 0 0 1px var(--border); }
      .ttg-st { width:210px; max-width:210px; white-space:normal !important; } .ttg-st small { display:block; margin-top:3px; color:var(--text2); font-size:12px; line-height:1.45; }
      .ttg-mx small { display:block; color:var(--text3); font-size:11px; }
      #ttgTbl > tbody > tr.ttg-row { cursor:pointer; } #ttgTbl > tbody > tr.ttg-row.is-open > td { background:var(--accent-soft); }
      #ttgTbl > tbody > tr.ttg-exp > td { background:var(--accent-soft); padding:4px 14px 16px; text-align:left !important; }
      .ttg-exp-in { background:var(--bg2); border-radius:var(--r-md, 10px); padding:12px 14px; cursor:default; }
      .ttg-exp-hd { display:flex; align-items:center; gap:8px; flex-wrap:wrap; font-weight:700; font-size:14px; margin-bottom:8px; }
      .ttg-exp-hd small { font-weight:400; color:var(--text2); font-size:12px; }
      .ttg-mets { display:flex; gap:6px; flex-wrap:wrap; }
      .ttg-mets button { height:28px; padding:0 10px; border:1px solid var(--border); border-radius:14px; background:var(--bg2); color:var(--text2); font:inherit; font-size:13px; cursor:pointer; }
      .ttg-mets button[aria-pressed="true"] { background:var(--accent-soft); color:var(--accent-text, var(--accent)); border-color:var(--accent); font-weight:600; }
      .ttg-dt { width:100%; margin-top:12px; } .ttg-dt th, .ttg-dt td { text-align:center !important; padding:7px 8px !important; font-size:12px; }
      .ttg-dt td.l, .ttg-dt th.l { text-align:left !important; } .ttg-dt td.l small { margin-left:6px; color:var(--text3); font-size:11px; }
      .ttg-note2 { font-size:12px; color:var(--text3); margin-top:6px; }

    `;
    document.head.appendChild(s);
  }
  function skeleton(root) {
    root.innerHTML = `<div class="ttg-hd"><h2>คลิป GMV Max <span id="ttgInfo"></span></h2>
      <div class="ttg-ctl">
        <div class="ttg-seg" role="group" aria-label="มุมมอง"><button type="button" data-v="clip" onclick="ttGmv.setView('clip')">ดูตามคลิป</button><button type="button" data-v="cr" onclick="ttGmv.setView('cr')">ดูตาม Creator</button></div>
        <input class="ttg-q" id="ttgQ" type="search" placeholder="ค้นหาสินค้า / ครีเอเตอร์ / คลิป / Campaign" oninput="ttGmv.search(this.value)">
        <div class="ui-dd ttg-dd" id="ttgStDd"><button class="ui-dd-btn" type="button" onclick="ttGmv.dd('ttgStDd', event)"><small>ผลประเมิน</small> <span id="ttgStLbl">ทั้งหมด</span></button><div class="ui-dd-menu" id="ttgStMenu"></div></div>
        <div class="ui-dd ttg-dd" id="ttgSrcDd"><button class="ui-dd-btn" type="button" onclick="ttGmv.dd('ttgSrcDd', event)"><small>แหล่ง</small> <span id="ttgSrcLbl">ทั้งหมด</span></button><div class="ui-dd-menu" id="ttgSrcMenu"></div></div>
        <div class="ui-dd ttg-dd" id="ttgColsDd"><button class="ui-dd-btn" type="button" onclick="ttGmv.dd('ttgColsDd', event)"><i class="ui-ic ic-gear"></i> Metrics เพิ่มเติม <small id="ttgColsN"></small></button><div class="ui-dd-menu" id="ttgColsMenu"></div></div>
        <button class="btn btn-ghost" type="button" onclick="ttGmv.exportCsv()"><i class="ui-ic ic-dl"></i> Export CSV</button>
      </div></div>
      <div class="ttg-note" id="ttgNote">&nbsp;</div>
      <div class="ttg-psum" id="ttgPsum" hidden></div>
      <div class="table-wrap" id="ttgWrap"><table class="ui-table sa-tbl" data-no-page data-no-sort id="ttgTbl"><tbody>${'<tr><td class="ttg-empty">&nbsp;</td></tr>'.repeat(8)}</tbody></table></div><div id="ttgPager"></div>`;
  }
  function baseBar() {
    const g = $('ttBaseGroup'); if (!g) return;
    const cur = BASES.find(b => b[0] === baseDays) || BASES[0];
    g.innerHTML = `<div class="ui-dd" id="ttgBaseDd"><button class="ui-dd-btn" type="button" onclick="ttGmv.dd('ttgBaseDd', event)"><small>Baseline</small> ${cur[1]}</button>
      <div class="ui-dd-menu"><div class="ui-dd-h">เทียบกับค่ารวมของช่วง</div>${BASES.map(b => `<button class="ui-dd-item" type="button" aria-selected="${b[0] === baseDays}" onclick="ttGmv.setBase(${b[0]})">${b[1]}</button>`).join('')}</div></div>
      ${tip('baseline = ผลรวม GMV Max ทุกคลิปในช่วงก่อนวันเริ่มที่เลือก ใช้ตัดสินว่าดี (เขียว) / ไม่ดี (แดง) · ต่างไม่ถึง 3% = เท่าเดิม')}`;
  }
  function dd(id, ev) {
    if (ev) ev.stopPropagation();
    const el = $(id); if (!el) return; const open = !el.classList.contains('is-open');
    document.querySelectorAll('.ui-dd.is-open').forEach(x => x.classList.remove('is-open'));
    if (open) { el.classList.add('is-open'); setTimeout(() => document.addEventListener('click', function h(e) { if (!el.contains(e.target)) { el.classList.remove('is-open'); document.removeEventListener('click', h); } }), 0); }
  }
  function thumb(id) {
    const TM = typeof TTA_THUMBS !== 'undefined' ? TTA_THUMBS : null, t = TM && id && TM[String(id)];
    if (!t || !t.thumb) return `<span class="ttg-cov">▶</span>`;
    return `<span class="ttg-cov"><img src="${esc(t.thumb)}" alt="" loading="lazy"><span class="ttg-pop"><img src="${esc(t.thumb)}" alt=""></span></span>`;
  }
  function user(h) { const n = String(h || '').trim(), HM = typeof TT_HANDLE_MAP !== 'undefined' ? TT_HANDLE_MAP : null; return HM && n ? HM[n.toLowerCase()] : null; }
  function who(r) {
    const n = String(r.handle || '').trim(), u = user(n), unk = !n || n === '(ไม่ทราบชื่อ)', tag = unk ? '' : r.dee ? 'Deesay' : 'KOL';
    const top = `<b>${u ? '@' + esc(u) : unk ? 'ไม่ทราบชื่อช่อง' : esc(n)}</b>${tag ? `<span class="ttg-tag">${tag}</span>` : ''}`;
    const disp = u && u.toLowerCase() !== n.replace(/\s+/g, '').toLowerCase() ? n : '';
    const sub = r.cr ? [disp, `${n0(r.n)} คลิป`].filter(Boolean).join(' · ') : [disp, r.title].filter(Boolean).join(' · ');
    return `<div class="ttg-clip">${thumb(r.cr ? (r.top && r.top.id) : (r.grp ? null : r.id))}<div class="ttg-cr">${top}<small title="${esc(sub)}">${esc(sub || '—')}</small>${pLine(r)}</div></div>`;
  }
  const hay = r => [r.handle, user(r.handle), r.title, r.camp, r.cr ? '' : r.id].filter(Boolean).join(' ').toLowerCase();

  function rowsNow() {
    let list = clips();
    if (src) list = list.filter(c => src === 'deesay' ? c.dee : !c.dee);
    const qq = q.trim().toLowerCase(), S = skuHits(q);
    if (S) list = list.filter(r => {   // คำค้นตรงกับสินค้า = คลิปที่ขายสินค้านั้นเท่านั้น ยอดเฉพาะสินค้านั้น (ไม่ปนกับยอดทั้งคลิป)
      const p = pxOf(r, S); if (!p) return false;
      r.full = { sp: r.sp, gmv: r.gmv, ord: r.ord }; r.part = p.part; r.sp = p.sp; r.gmv = p.gmv; r.ord = p.ord; return true;
    });
    if (view === 'cr') list = creators(list);
    else list.forEach(r => { r.st = stOf(r); });
    if (view !== 'cr' && stF !== 'all') list = list.filter(r => r.st && r.st.lv === stF);
    if (qq && !S) list = list.filter(r => hay(r).includes(qq));
    const sv = r => sort.k === 'sp' ? r.sp : M[sort.k] ? (noAd(r) && /^(cpa|pct|roi)$/.test(sort.k) ? null : M[sort.k].v(r)) : sort.k === 'ord' ? r.ord : sort.k === 'mx' ? (r.st ? r.st.mx : null) : sort.k === 'st' ? (view === 'cr' ? (r.nb || 0) * 1000 + (r.nw || 0) : r.st ? ST[r.st.lv][2] : null) : null;
    return list.sort((a, b) => sort.d * ((sv(a) ?? -Infinity) - (sv(b) ?? -Infinity)) || b.sp - a.sp);
  }
  const judged = r => !r.grp && r.imp >= MIN_IMP;
  const pxSub = (r, k) => r.part && all(r)[k] - r[k] >= 1 ? `<small class="ttg-px">ทั้งคลิป ${n0(r.full[k])}</small>` : '';
  const noAd = r => !!r.part && r.sp < 0.5;   // สินค้าที่ค้นหาขายได้จากคลิปนี้ แต่ TikTok ไม่ได้ใช้ค่า Ads กับสินค้านั้น = ไม่คิด CPA / ROI / % Ads
  function cellM(k, r, B) {
    const m = M[k], v = m.v(r); let txt = m.f(v);
    if (noAd(r) && (k === 'cpa' || k === 'pct' || k === 'roi')) return '<td>—</td>';
    if (k === 'gmv') return `<td>${txt}${pxSub(r, 'gmv')}</td>`;
    if (k === 'cpa' && !r.ord) txt = '—';
    if (m.hi == null || !B || !judged(r) || (k === 'cpa' && !r.ord)) return `<td>${txt}</td>`;
    const b = m.v(B); return `<td>${GB(txt, v, b, judge(v, b, m.hi))}</td>`;
  }
  // แถบสรุปเมื่อคำค้นตรงกับสินค้า: ยอดทุกคลิปของสินค้า = ตัวเลขเดียวกับหน้าเจาะสินค้า
  function psum() {
    const el = $('ttgPsum'); if (!el) return;
    const S = skuHits(q); el.hidden = !S; if (!S) return;
    const ks = [...S].sort((a, b) => PR.totals[b][0] - PR.totals[a][0]), T = ks.reduce((a, k) => a.map((v, i) => v + +PR.totals[k][i]), [0, 0, 0]);
    el.innerHTML = `<span>สินค้า <b title="${esc(ks.map(pName).join(', '))}">${esc(ks.slice(0, 3).map(pName).join(', '))}${ks.length > 3 ? ` +${ks.length - 3}` : ''}</b> ${tip('ยอดเฉพาะสินค้าที่ค้นหา รวมทุกคลิปในช่วงที่เลือก (ไม่ขึ้นกับตัวกรอง แหล่ง / ผลประเมิน) เท่ากับยอดรายคลิปในหน้าเจาะสินค้า · รวม คลิปย่อยที่ไม่ได้แยกแถวในตารางนี้ · ไม่รวม ค่า Ads ที่ TikTok ไม่ระบุคลิป (การ์ดสินค้า / LIVE) และสินค้าอื่นที่คลิปเดียวกันขายได้ · ค่า Ads / ยอดขาย / ออเดอร์ / CPA / ROI / % Ads ในตาราง = เฉพาะสินค้านี้ · CTR / CVR / ผลประเมิน / รายวัน = ทั้งคลิป เพราะ TikTok ไม่แยก Clicks ตามสินค้า')}</span><span>ค่า Ads <b>${n0(T[0])}</b></span><span>ยอดขาย <b>${n0(T[1])}</b></span><span>ออเดอร์ <b>${n0(T[2])}</b></span>`;
  }
  function render() {
    const root = $('ttgRoot'); if (!root) return;
    const tb = document.querySelector('.topbar'); document.documentElement.style.setProperty('--ttk-top', (tb ? tb.offsetHeight : 0) + 'px');
    root.querySelectorAll('.ttg-seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === view ? 'true' : 'false'));
    const SL = { '': 'ทั้งหมด', deesay: 'Deesay', kol: 'KOL' };
    $('ttgSrcLbl').textContent = SL[src];
    $('ttgSrcMenu').innerHTML = Object.keys(SL).map(k => `<button class="ui-dd-item" type="button" aria-selected="${src === k}" onclick="ttGmv.setSrc('${k}')">${SL[k]}</button>`).join('');
    $('ttgColsN').textContent = opt.length || '';
    $('ttgColsMenu').innerHTML = Object.keys(OPT).map(k => `<label><input type="checkbox" ${opt.includes(k) ? 'checked' : ''} onchange="ttGmv.toggleCol('${k}')"> ${OPT[k][0]}</label>`).join('');
    { const all = view === 'cr' ? [] : clips().filter(c => !src || (src === 'deesay' ? c.dee : !c.dee)).map(c => stOf(c)).filter(Boolean), cnt = v => v === 'all' ? all.length : all.filter(x => x.lv === v).length;
      $('ttgStDd').style.display = view === 'cr' ? 'none' : '';
      $('ttgStLbl').textContent = stF === 'all' ? 'ทั้งหมด' : ST[stF][0];
      $('ttgStMenu').innerHTML = ['all', 'bad', 'warn', 'learn', 'ok'].map(v => `<button class="ui-dd-item" type="button" aria-selected="${stF === v}" onclick="ttGmv.setSt('${v}')">${v === 'all' ? 'ทั้งหมด' : ST[v][0]} <small style="margin-left:auto;color:var(--text3)">${FL ? n0(cnt(v)) : ''}</small></button>`).join(''); }
    const B = BASE;
    $('ttgInfo').innerHTML = tip(`คลิปที่ยิง Product GMV Max ในช่วงที่เลือก · ยอดขาย / ออเดอร์ = ที่ TikTok นับให้ Ads รวมยกเลิก / คืน · คลิปที่ค่า Ads ต่ำกว่าเกณฑ์รวมเป็นแถว "รวมคลิปย่อย" ต่อ Creator · เขียว / แดง = ดีกว่า / แย่กว่า baseline (ตัดสินเฉพาะแถวที่ Impression ถึง ${n0(MIN_IMP)})`);
    const ferr = FERR && FERR === [getDateValue('From'), getDateValue('To'), baseDays].join('|');
    $('ttgNote').textContent = (B ? `เทียบ baseline ${dTh(B.from)} – ${dTh(B.to)}` : 'กำลังโหลด baseline…') + (ferr ? ' · โหลดผลประเมินไม่สำเร็จ · กดค้นหาใหม่อีกครั้ง' : '') + (PERR && PERR === getDateValue('From') + '|' + getDateValue('To') ? ' · ค้นหาด้วยชื่อสินค้าไม่ได้ชั่วคราว · กดค้นหาใหม่อีกครั้ง' : '');
    psum();
    const list = rowsNow(), ps = pgSize(), pages = Math.max(1, Math.ceil(list.length / ps)); if (page > pages) page = pages;
    const rows = list.slice((page - 1) * ps, page * ps);
    const arrow = k => sort.k === k ? (sort.d < 0 ? ' ▾' : ' ▴') : '';
    const bt = k => M[k].hi == null ? '' : ' ' + tip(`${M[k].t} · baseline ${B ? M[k].f(M[k].v(B)) : '—'}`);
    const CL = view !== 'cr', ncol = 3 + MAIN.length + opt.length + (CL ? 1 : 0);
    const mxTip = tip(`CPA เฉลี่ยของสินค้าเดียวกัน ช่วง baseline${FL ? ` ${dTh(FL.base_from)} – ${dTh(FL.base_to)}` : ''} · สินค้าที่ช่วง baseline มีออเดอร์ไม่ถึง 30 ใช้ CPA เฉลี่ย GMV Max ทั้งหมด${FL ? ` (${n0(FL.cpa_all)})` : ''}`);
    const stTip = tip('แย่ = ใช้ค่า Ads เกิน 2 เท่าของ Max CPA แต่ยังไม่มีออเดอร์ หรือ CPA เกิน Max CPA ติดกัน 5 วันขึ้นไป · เริ่มแย่ = CPA เกิน Max CPA ติดกัน 3–4 วัน หรือ ROI 7 วันล่าสุดต่ำกว่า 7 วันก่อนหน้าตั้งแต่ 20% · Learning = 7 วันแรกนับจากวันแรกที่คลิปมีค่า Ads · วันที่ไม่มีออเดอร์นับว่าเกินเมื่อค่า Ads ของวันนั้นเกิน Max CPA · กดแถวเพื่อดูรายวัน');
    const head = `<thead><tr><th class="l">${view === 'cr' ? 'Creator' : 'ครีเอเตอร์ / คลิป'}</th><th data-k="sp">ค่า Ads${arrow('sp')}</th>${MAIN.map(k => `<th data-k="${k}">${M[k].l}${bt(k)}${arrow(k)}</th>${k === 'cpa' && CL ? `<th data-k="mx">Max CPA ${mxTip}${arrow('mx')}</th>` : ''}`).join('')}${opt.map(k => `<th${k === 'ord' ? ' data-k="ord"' : ''}>${OPT[k][0]}${k === 'ord' ? arrow('ord') : ''}</th>`).join('')}<th class="l" data-k="st">ผลประเมิน ${stTip}${arrow('st')}</th></tr></thead>`;
    if (!rows.length) { $('ttgTbl').innerHTML = head + `<tbody><tr><td class="ttg-empty" colspan="${ncol}">${CL && stF !== 'all' && !FL ? (ferr ? 'โหลดผลประเมินไม่สำเร็จ' : 'กำลังโหลดผลประเมิน…') : q || src || (CL && stF !== 'all') ? 'ไม่มีคลิปที่ตรงกับคำค้นหา / ตัวกรอง' : 'ไม่มีคลิป GMV Max ในช่วงนี้'}</td></tr></tbody>`; renderPagerHtml('ttgPager', 1, 1, 'ttGmvGo'); return; }
    const mxCell = r => !r.st ? '<td>—</td>' : `<td class="ttg-mx">${n0(r.st.mx)}${r.st.own ? '' : '<small>ค่ารวม</small>'}</td>`;
    const stCell = r => {
      if (!CL) return `<td class="l ttg-st">${r.nb ? `<span class="ttg-v dn">แย่ ${n0(r.nb)} คลิป</span> ` : ''}${r.nw ? `<span class="ttg-v wn">เริ่มแย่ ${n0(r.nw)} คลิป</span>` : ''}${!r.nb && !r.nw ? '<span class="ttg-v n">ไม่มีคลิปแย่</span>' : ''}</td>`;
      if (!r.st) return `<td class="l ttg-st"><span class="ttg-v n">—</span>${r.grp ? '<small>แถวรวมคลิปย่อย ไม่ประเมิน</small>' : ''}</td>`;
      const S = r.st, sub = S.why.length ? S.why.join(' · ') : S.lv === 'learn' ? `ถึง ${dTh(addD(S.first, 6))}` : '';
      return `<td class="l ttg-st"><span class="ttg-v ${ST[S.lv][1]}">${ST[S.lv][0]}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</td>`;
    };
    const canOpen = r => CL && !r.grp;
    const tr = r => `<tr class="${canOpen(r) ? 'ttg-row' : ''}${openId === r.id ? ' is-open' : ''}" data-id="${esc(r.id)}"${canOpen(r) ? ' title="กดเพื่อดูรายวันของคลิปนี้"' : ''}><td class="l">${who(r)}</td><td>${n0(r.sp)}${pxSub(r, 'sp')}</td>${MAIN.map(k => cellM(k, r, B) + (k === 'cpa' && CL ? mxCell(r) : '')).join('')}${opt.map(k => `<td>${OPT[k][1](r)}</td>`).join('')}${stCell(r)}</tr>` +
      (openId === r.id && canOpen(r) ? `<tr class="ttg-exp"><td colspan="${ncol}"><div class="ttg-exp-in" id="ttgExp"><div class="ttg-empty" style="height:420px">กำลังโหลด…</div></div></td></tr>` : '');
    const T = list.reduce((s, r) => { ['sp', 'gmv', 'ord', 'imp', 'clk', 'likes', 'follows', 'pv', 'n'].forEach(f => { s[f] += r[f] || 0; }); ['sp', 'gmv', 'ord'].forEach(f => { s.full[f] += all(r)[f] || 0; }); return s; }, { cr: 1, full: { sp: 0, gmv: 0, ord: 0 }, sp: 0, gmv: 0, ord: 0, imp: 0, clk: 0, likes: 0, follows: 0, pv: 0, n: 0 });
    const foot = `<tr class="ui-sum"><td class="l">รวม ${n0(list.length)} ${view === 'cr' ? 'Creator' : 'แถว'}</td><td>${n0(T.sp)}</td>${MAIN.map(k => `<td>${k === 'cpa' && !T.ord ? '—' : M[k].f(M[k].v(T))}</td>${k === 'cpa' && CL ? '<td></td>' : ''}`).join('')}${opt.map(k => `<td>${k === 'camp' || k === 'when' ? '' : OPT[k][1](T)}</td>`).join('')}<td></td></tr>`;
    $('ttgTbl').innerHTML = head + `<tbody>${rows.map(tr).join('')}</tbody><tfoot>${foot}</tfoot>`;
    $('ttgTbl').querySelectorAll('th[data-k]').forEach(th => th.onclick = () => { const k = th.dataset.k; sort = { k, d: sort.k === k ? -sort.d : -1 }; render(); });
    $('ttgTbl').querySelectorAll('tr.ttg-row').forEach(t => t.onclick = () => { openId = openId === t.dataset.id ? null : t.dataset.id; dPage = 1; render(); });
    renderPagerHtml('ttgPager', page, pages, 'ttGmvGo');
    if (openId) { const r = rows.find(x => x.id === openId && canOpen(x)); if (r) clipDay(r); }
    if (typeof loadTtaThumbs === 'function') {   // ขอรูปปกเฉพาะคลิปที่ยังไม่เคยขอ (ขอครั้งเดียวต่อคลิป กันวนวาดซ้ำ)
      const TM = typeof TTA_THUMBS !== 'undefined' && TTA_THUMBS, ids = rows.map(r => r.cr ? r.top && r.top.id : r.id).filter(id => id && !/^others:/.test(id) && !(TM && TM[id]) && !ASKED.has(id));
      if (ids.length) { ids.forEach(id => ASKED.add(id)); loadTtaThumbs(ids).then(() => { if ($('ttgRoot')) render(); }).catch(() => {}); }
    }
  }
  async function show() {
    css(); const root = $('ttgRoot'); if (!root) return;
    baseDays = window.ttBaseDays || 90;   // ใช้ช่วง baseline เดียวกันทุก Funnel
    if (!root.dataset.ready) { skeleton(root); root.dataset.ready = '1'; window.addEventListener('resize', () => { const tb = document.querySelector('.topbar'); document.documentElement.style.setProperty('--ttk-top', (tb ? tb.offsetHeight : 0) + 'px'); }); }
    baseBar(); page = Math.max(1, page);
    const key = getDateValue('From') + '|' + baseDays; if (BKEY !== key) BASE = null;   // ช่วงเปลี่ยน = ยังไม่ลงสีจนกว่า baseline ใหม่มา
    { const fk = [getDateValue('From'), getDateValue('To'), baseDays].join('|'); if (FKEY !== fk) FL = null; }
    if (PKEY !== getDateValue('From') + '|' + getDateValue('To')) PR = null;
    render();
    { const pk = getDateValue('From') + '|' + getDateValue('To');   // โหลดไม่ได้ = ค้นหาจากชื่อคลิป / ช่อง / Campaign แบบเดิมได้
      loadProducts().then(p => { if (PERR === pk) PERR = ''; if (p) render(); }).catch(e => { console.warn('tt_gmv_clip_products', e.message || e); if (PPKEY === pk) { PERR = pk; render(); } }); }
    { const fk = [getDateValue('From'), getDateValue('To'), baseDays].join('|');
      loadFlags().then(f => { if (FERR === fk) FERR = ''; if (f) render(); }).catch(() => { if (FPKEY === fk) { FERR = fk; render(); } }); }
    try { const b = await loadBase(); if (b) render(); }
    catch (e) { if (BPKEY === key || BKEY !== key) { const n = $('ttgNote'); if (n) n.textContent = 'โหลด baseline ไม่สำเร็จ — ยังไม่แสดงสีดี / ไม่ดี · กดค้นหาใหม่อีกครั้ง'; } }
  }
  // ---------- รายวันของคลิป (กดแถว) ----------
  // ช่วง = ที่เลือกบนแถบบน แต่อย่างน้อย 28 วันย้อนจากวันสุดท้าย · ROI 7 วัน = ยอดขาย 7 วัน ÷ ค่า Ads 7 วัน (ถึงวันนั้น)
  const DM = { cpa: ['CPA', 0], roi7: ['ROI 7 วัน', 1], roi: ['ROI รายวัน', 1], sp: ['ค่า Ads', 0], ord: ['ออเดอร์', 0] };
  async function clipDay(r) {
    const to = getDateValue('To'), f0 = getDateValue('From'), b0 = addD(to, -27), from = f0 < b0 ? f0 : b0, key = [r.id, from, to].join('|');
    let rows = DAY[key];
    if (!rows) {
      try {
        const d = await (DAYP[key] = DAYP[key] || Auth.rpc('tt_gmv_clip_daily', { p_item: r.id, p_from: addD(from, -6), p_to: to }).finally(() => { delete DAYP[key]; }));
        if (!Array.isArray(d)) throw new Error((d && d.message) || 'tt_gmv_clip_daily');
        const g = {}; d.forEach(a => { g[a[0]] = { date: a[0], sp: +a[1] || 0, ord: +a[2] || 0, gmv: +a[3] || 0 }; });
        const all = []; for (let k = addD(from, -6); k <= to; k = addD(k, 1)) all.push(g[k] || { date: k, sp: 0, ord: 0, gmv: 0 });
        all.forEach((x, i) => { const w = all.slice(Math.max(0, i - 6), i + 1), s = w.reduce((a, y) => a + y.sp, 0), v = w.reduce((a, y) => a + y.gmv, 0); x.roi7 = s > 0 ? v / s : null; });
        const lastD = d.reduce((m, a) => a[0] > m ? a[0] : m, '');   // วันท้ายที่ยังไม่มีข้อมูล (เช่น วันนี้) ไม่แสดง
        rows = DAY[key] = all.slice(6).filter(x => !lastD || x.date <= lastD);
      } catch (e) { if ($('ttgExp') && openId === r.id && to === getDateValue('To')) $('ttgExp').innerHTML = `<div class="ttg-empty">โหลดรายวันไม่สำเร็จ: ${esc(e.message || e)}</div>`; return; }
    }
    const box = $('ttgExp'); if (!box || openId !== r.id || to !== getDateValue('To') || f0 !== getDateValue('From')) return;
    const S = stOf(r), mx = S ? S.mx : null, lEnd = S && S.first ? addD(S.first, 6) : null;
    const exceed = x => mx != null && x.sp > 0 && (x.ord ? x.sp / x.ord : x.sp) > mx;
    const head = S ? `<span class="ttg-v ${ST[S.lv][1]}">${ST[S.lv][0]}</span> <small>${esc(S.why.join(' · ') || (S.lv === 'learn' ? `Learning ถึง ${dTh(lEnd)}` : 'ไม่เข้ากฎข้อใด'))} · Max CPA ${n0(mx)} · เริ่มใช้ ${dTh(S.first)}${S.ref != null && S.now != null ? ` · ROI 7 วัน ${n2(S.ref)} → ${n2(S.now)}` : ''}</small>` : '<small>ยังไม่มีผลประเมิน</small>';
    const pill = k => `<button type="button" aria-pressed="${k === dMet}" onclick="event.stopPropagation();ttGmv.dMet('${k}')">${DM[k][0]}</button>`;
    if (!rows.length) { box.innerHTML = '<div class="ttg-empty">ไม่มีค่า Ads ของคลิปนี้ในช่วงที่เลือก</div>'; return; }
    const ps = pgSize(), desc = rows.slice().reverse(), pages = Math.max(1, Math.ceil(desc.length / ps)); if (dPage > pages) dPage = pages;
    const part = desc.slice((dPage - 1) * ps, dPage * ps);
    const cpaTd = x => { if (!x.sp) return '<td>—</td>'; const t = x.ord ? n0(x.sp / x.ord) : 'ไม่มีออเดอร์'; return `<td>${exceed(x) && typeof uiGB === 'function' ? uiGB(t, -1, 1) : t}</td>`; };
    const tbl = `<table class="ui-table sa-tbl ttg-dt" data-no-page data-no-sort><thead><tr><th class="l">วันที่</th><th>ค่า Ads</th><th>ออเดอร์</th><th>ยอดขาย</th><th>CPA</th><th>ROI</th><th>ROI 7 วัน</th></tr></thead><tbody>${part.map(x => `<tr><td class="l">${dTh(x.date)}${lEnd && x.date <= lEnd && x.date >= S.first ? '<small>Learning</small>' : ''}</td><td>${x.sp ? n0(x.sp) : '—'}</td><td>${x.sp || x.ord ? n0(x.ord) : '—'}</td><td>${x.gmv ? n0(x.gmv) : '—'}</td>${cpaTd(x)}<td>${x.sp ? n2(x.gmv / x.sp) : '—'}</td><td>${x.roi7 == null ? '—' : n2(x.roi7)}</td></tr>`).join('')}</tbody></table><div id="ttgDayPager"></div>`;
    box.innerHTML = `<div class="ttg-exp-hd">ผลประเมิน ${head}</div>
      <div class="ttk-hd" style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px"><div class="ttg-mets">${Object.keys(DM).map(pill).join('')}</div><div class="ui-legend" id="ttgExpLg"></div></div>
      <div class="chart-wrap" style="height:220px"><canvas id="ttgExpCh"></canvas></div>
      <div class="ttg-note2">${dTh(rows[0].date)} – ${dTh(rows[rows.length - 1].date)} · ใช้งาน ${n0(rows.filter(x => x.sp > 0).length)} วัน · ตัวแดงในตาราง = CPA ของวันนั้นเกิน Max CPA</div>${tbl}`;
    renderPagerHtml('ttgDayPager', dPage, pages, 'ttGmvDayGo');
    const acc = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#c8a96e', bc = typeof isLightTheme === 'function' && isLightTheme() ? '#8a8aa0' : '#70708a';
    const labels = rows.map(x => `${+x.date.slice(8)}/${+x.date.slice(5, 7)}`);
    const val = x => dMet === 'cpa' ? (x.sp && x.ord ? +(x.sp / x.ord).toFixed(2) : null) : dMet === 'roi7' ? (x.roi7 == null ? null : +x.roi7.toFixed(2)) : dMet === 'roi' ? (x.sp ? +(x.gmv / x.sp).toFixed(2) : null) : dMet === 'sp' ? +x.sp.toFixed(2) : x.ord;
    const ref = dMet === 'cpa' ? mx : null, refL = 'Max CPA';
    const ds = [{ label: DM[dMet][0], data: rows.map(val), borderColor: acc, backgroundColor: acc, spanGaps: true }];
    if (ref != null) ds.push({ label: refL, data: labels.map(() => +(+ref).toFixed(2)), borderColor: bc, backgroundColor: bc, borderDash: [5, 4], borderWidth: 1.5 });
    $('ttgExpLg').innerHTML = `<span style="--c:${acc}"><i></i>${DM[dMet][0]}</span>${ref != null ? `<span style="--c:${bc}"><i style="background:repeating-linear-gradient(90deg,${bc} 0 4px,transparent 4px 7px)"></i>${refL}</span>` : ''}`;
    makeChart('ttgExpCh', 'line', labels, ds, { legend: { display: false }, scales: { y: { ticks: { color: chartTickColor(), font: { family: 'Sarabun', size: 10 }, maxTicksLimit: 5, callback: v => (+v).toLocaleString('en-US') }, grid: { color: chartGridColor() }, border: { display: false } } },
      tooltip: { callbacks: { label: x => `${x.dataset.label}: ${x.parsed.y == null ? '—' : x.parsed.y.toLocaleString('en-US', { maximumFractionDigits: 2 })}` } } });
  }

  function exportCsv() {
    const list = rowsNow(), B = BASE, S = skuHits(q), sn = S ? ` (เฉพาะ ${[...S].map(pName).join(', ')})` : '';
    const hd = [view === 'cr' ? 'Creator' : 'ครีเอเตอร์', ...(view === 'cr' ? ['จำนวนคลิป'] : ['รหัสคลิป', 'คลิป', 'สินค้าหลัก', 'Campaign']), 'ค่า Ads' + sn, 'ยอดขาย' + sn, 'ออเดอร์' + sn, 'CPA', 'ROI', '% Ads', 'CTR', 'CVR', 'Impression', 'Clicks', ...(view === 'cr' ? [] : ['Max CPA', 'ผลประเมิน', 'เหตุผล']), ...(S ? ['ค่า Ads ทั้งคลิป', 'ยอดขายทั้งคลิป', 'ออเดอร์ทั้งคลิป'] : [])];
    const out = [hd].concat(list.map(r => { const u = user(r.handle); return [u ? '@' + u : r.handle, ...(view === 'cr' ? [r.n] : [r.grp ? '' : r.id, r.title || '', PR && PR.clips[r.id] && PR.clips[r.id][0] ? pName(PR.clips[r.id][0]) : '', r.camp || '']), Math.round(r.sp), Math.round(r.gmv), Math.round(r.ord), r.ord && !noAd(r) ? Math.round(r.sp / r.ord) : '', noAd(r) ? '—' : M.roi.f(M.roi.v(r)).replace(/,/g, ''), noAd(r) ? '—' : M.pct.f(M.pct.v(r)), M.ctr.f(M.ctr.v(r)), M.cvr.f(M.cvr.v(r)), r.imp, r.clk, ...(view === 'cr' ? [] : r.st ? [Math.round(r.st.mx), ST[r.st.lv][0], r.st.why.join(' · ')] : ['', '', '']), ...(S ? ['sp', 'gmv', 'ord'].map(f => Math.round(all(r)[f])) : [])]; }));
    if (B) out.push([], ['baseline ' + B.from + ' ถึง ' + B.to, ...Array(hd.indexOf('ROI') - 1).fill(''), M.roi.f(M.roi.v(B)), M.pct.f(M.pct.v(B)), M.ctr.f(M.ctr.v(B)), M.cvr.f(M.cvr.v(B))]);
    downloadCSV(out, `tiktok_gmv_max_${view === 'cr' ? 'creator' : 'clip'}_${getDateValue('From')}_${getDateValue('To')}.csv`);
  }

  window.ttGmvGo = p => window.ttGmv && window.ttGmv.go(p);
  window.ttGmvDayGo = p => window.ttGmv && window.ttGmv.dGo(p);   // ชื่อเดียว (ไม่มีจุด) ให้ setPgSize เรียกได้
  window.ttGmv = {
    render: show, dd, exportCsv,
    setView(v) { view = v; localStorage.setItem('ttgView', v); page = 1; openId = null; sort = { k: 'sp', d: -1 }; render(); },
    search(v) { q = v; page = 1; render(); },
    setSrc(v) { src = v; page = 1; document.querySelectorAll('.ui-dd.is-open').forEach(x => x.classList.remove('is-open')); render(); },
    toggleCol(k) { opt = opt.includes(k) ? opt.filter(x => x !== k) : opt.concat(k); localStorage.setItem('ttgCols', JSON.stringify(opt)); render(); },
    setBase(d) { baseDays = window.ttBaseDays = d; document.querySelectorAll('.ui-dd.is-open').forEach(x => x.classList.remove('is-open')); BASE = null; FL = null; show(); },
    go(p) { page = p; render(); },
    setSt(v) { stF = v; page = 1; document.querySelectorAll('.ui-dd.is-open').forEach(x => x.classList.remove('is-open')); render(); },
    dMet(k) { dMet = k; const r = rowsNow().find(x => x.id === openId); if (r) clipDay(r); },
    dGo(p) { dPage = p; render(); }
  };
})();
