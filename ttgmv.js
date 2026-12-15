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

  // ---------- ตัวชี้วัด ----------
  // แถว: sp gmv ord imp clk + ตัวเลือก
  const M = {
    gmv: { l: 'ยอดขาย', f: n0, v: r => r.gmv },
    cpa: { l: 'CPA', f: n0, hi: 0, v: r => div(r.sp, r.ord), t: 'ค่า Ads ÷ ออเดอร์' },
    roi: { l: 'ROI', f: n2, hi: 1, v: r => div(r.gmv, r.sp), t: 'ยอดขาย ÷ ค่า Ads ตามที่ TikTok รายงาน (GMV Max เรียก ROI ค่าเดียวกับ ROAS)' },
    pct: { l: '% Ads', f: v => pc(v, 1), hi: 0, v: r => div(r.sp, r.gmv), t: 'ค่า Ads ÷ ยอดขาย' },
    ctr: { l: 'CTR', f: v => pc(v, 2), hi: 1, v: r => div(r.clk, r.imp), t: 'Clicks ÷ Impression' },
    cvr: { l: 'CVR', f: v => pc(v, 2), hi: 1, v: r => div(r.ord, r.clk), t: 'ออเดอร์ ÷ Clicks (TikTok นับออเดอร์จากคนที่ดูแล้วสั่งภายหลังด้วย จึงเกิน 100% ได้)' }
  };
  const MAIN = ['gmv', 'cpa', 'roi', 'pct', 'ctr', 'cvr'];
  const OPT = {
    ord: ['ออเดอร์', r => n0(r.ord)], imp: ['Impression', r => n0(r.imp)], clk: ['Clicks', r => n0(r.clk)],
    cpc: ['CPC', r => n2(div(r.sp, r.clk))], cpm: ['CPM', r => n2(r.imp ? r.sp / r.imp * 1000 : null)], aov: ['ยอดขายต่อออเดอร์', r => n0(div(r.gmv, r.ord))],
    likes: ['Likes', r => n0(r.likes)], follows: ['Follows', r => n0(r.follows)], pv: ['เข้าโปรไฟล์', r => n0(r.pv)],
    camp: ['Campaign', r => r.cr ? '—' : esc(r.camp || '—')], when: ['ช่วงที่ยิง', r => r.d0 ? `${dTh(r.d0)} – ${dTh(r.d1)}` : '—']
  };
  // 1 = ดีกว่า · -1 = แย่กว่า · 0 = ต่างไม่ถึง 3% · null = ไม่ตัดสิน
  function judge(v, b, hi) { if (v == null || b == null || !isFinite(v) || !isFinite(b) || !b) return null; const d = (v - b) / Math.abs(b); if (Math.abs(d) < 0.03) return 0; return (hi ? d > 0 : d < 0) ? 1 : -1; }
  const GB = (txt, v, b, j) => (typeof uiGB === 'function' ? uiGB(txt, j || 0, v > b ? 1 : -1) : txt);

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
      const o = by[k] = by[k] || { cr: 1, grp: true, id: 'cr:' + k, handle: c.handle, dee: false, n: 0, sp: 0, gmv: 0, ord: 0, imp: 0, clk: 0, likes: 0, follows: 0, pv: 0, top: null, d0: null, d1: null };
      if (c.dee) o.dee = true; if (!c.grp) o.grp = false;   // Creator ที่มีแต่แถวรวมคลิปย่อย = ไม่ตัดสินสี
      ['n', 'sp', 'gmv', 'ord', 'imp', 'clk', 'likes', 'follows', 'pv'].forEach(f => { o[f] += c[f] || 0; });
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
      .ttg-hd h2 { margin:0; font-size:15px; font-weight:700; display:flex; gap:6px; align-items:center; }
      .ttg-ctl { display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
      .ttg-q { height:34px; width:240px; padding:0 12px; border:1px solid var(--border); border-radius:var(--r-sm); background:var(--bg2); color:var(--text); font:inherit; font-size:var(--fs-sm); }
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
      #ttgTbl th, #ttgTbl td { text-align:center !important; padding:9px 8px; }
      #ttgTbl th.l, #ttgTbl td.l { text-align:left !important; }
      #ttgTbl th { white-space:normal; line-height:1.3; }
      #ttgTbl th[data-k] { cursor:pointer; user-select:none; }
      #ttgTbl thead th { position:sticky; top:var(--ttk-top, 0px); z-index:6; background:var(--bg2); box-shadow:0 1px 0 var(--border); }
      #ttgTbl tbody tr:hover td { background:var(--bg3); }
      .ttg-clip { display:flex; gap:10px; align-items:center; min-width:220px; }
      .ttg-cr b { font-weight:600; } .ttg-cr small { display:block; color:var(--text3); font-size:11.5px; max-width:240px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .ttg-cr a { color:inherit; text-decoration:none; } .ttg-cr a:hover { text-decoration:underline; }
      .ttg-tag { display:inline-block; margin-left:6px; padding:0 6px; border-radius:5px; background:var(--bg3); color:var(--text3); font-size:11px; font-weight:500; vertical-align:1px; }
      .ttg-cov { position:relative; flex:none; width:36px; height:64px; border-radius:6px; background:var(--bg3); display:flex; align-items:center; justify-content:center; color:var(--text3); font-size:11px; }
      .ttg-cov img { width:100%; height:100%; object-fit:cover; border-radius:6px; display:block; }
      .ttg-pop { display:none; position:absolute; left:46px; top:-60px; width:150px; height:267px; border-radius:10px; overflow:hidden; box-shadow:var(--sh); z-index:30; background:var(--bg3); }
      .ttg-pop img { width:100%; height:100%; object-fit:cover; }
      .ttg-cov:hover .ttg-pop { display:block; }
      .ttg-empty { padding:28px; text-align:center; color:var(--text3); }
    `;
    document.head.appendChild(s);
  }
  function skeleton(root) {
    root.innerHTML = `<div class="ttg-hd"><h2>คลิป GMV Max <span id="ttgInfo"></span></h2>
      <div class="ttg-ctl">
        <div class="ttg-seg" role="group" aria-label="มุมมอง"><button type="button" data-v="clip" onclick="ttGmv.setView('clip')">ดูตามคลิป</button><button type="button" data-v="cr" onclick="ttGmv.setView('cr')">ดูตาม Creator</button></div>
        <input class="ttg-q" id="ttgQ" type="search" placeholder="ค้นหาครีเอเตอร์ / คลิป / Campaign" oninput="ttGmv.search(this.value)">
        <div class="ui-dd ttg-dd" id="ttgSrcDd"><button class="ui-dd-btn" type="button" onclick="ttGmv.dd('ttgSrcDd', event)"><small>แหล่ง</small> <span id="ttgSrcLbl">ทั้งหมด</span></button><div class="ui-dd-menu" id="ttgSrcMenu"></div></div>
        <div class="ui-dd ttg-dd" id="ttgColsDd"><button class="ui-dd-btn" type="button" onclick="ttGmv.dd('ttgColsDd', event)">⚙ Metrics เพิ่มเติม <small id="ttgColsN"></small></button><div class="ui-dd-menu" id="ttgColsMenu"></div></div>
        <button class="btn btn-ghost" type="button" onclick="ttGmv.exportCsv()">⬇ Export CSV</button>
      </div></div>
      <div class="ttg-note" id="ttgNote">&nbsp;</div>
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
    return `<div class="ttg-clip">${thumb(r.cr ? (r.top && r.top.id) : (r.grp ? null : r.id))}<div class="ttg-cr">${top}<small title="${esc(sub)}">${esc(sub || '—')}</small></div></div>`;
  }
  const hay = r => [r.handle, user(r.handle), r.title, r.camp, r.cr ? '' : r.id].filter(Boolean).join(' ').toLowerCase();

  function rowsNow() {
    let list = clips();
    if (src) list = list.filter(c => src === 'deesay' ? c.dee : !c.dee);
    if (view === 'cr') list = creators(list);
    const qq = q.trim().toLowerCase(); if (qq) list = list.filter(r => hay(r).includes(qq));
    const sv = r => sort.k === 'sp' ? r.sp : M[sort.k] ? M[sort.k].v(r) : sort.k === 'ord' ? r.ord : null;
    return list.sort((a, b) => sort.d * ((sv(a) ?? -Infinity) - (sv(b) ?? -Infinity)) || b.sp - a.sp);
  }
  const judged = r => !r.grp && r.imp >= MIN_IMP;
  function cellM(k, r, B) {
    const m = M[k], v = m.v(r); let txt = m.f(v);
    if (k === 'cpa' && !r.ord) txt = '—';
    if (m.hi == null || !B || !judged(r) || (k === 'cpa' && !r.ord)) return `<td>${txt}</td>`;
    const b = m.v(B); return `<td>${GB(txt, v, b, judge(v, b, m.hi))}</td>`;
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
    const B = BASE;
    $('ttgInfo').innerHTML = tip(`คลิปที่ยิง Product GMV Max ในช่วงที่เลือก · ยอดขาย / ออเดอร์ = ที่ TikTok นับให้ Ads รวมยกเลิก / คืน · คลิปที่ค่า Ads ต่ำกว่าเกณฑ์รวมเป็นแถว "รวมคลิปย่อย" ต่อ Creator · เขียว / แดง = ดีกว่า / แย่กว่า baseline (ตัดสินเฉพาะแถวที่ Impression ถึง ${n0(MIN_IMP)})`);
    $('ttgNote').textContent = B ? `เทียบ baseline ${dTh(B.from)} – ${dTh(B.to)}` : 'กำลังโหลด baseline…';
    const list = rowsNow(), ps = pgSize(), pages = Math.max(1, Math.ceil(list.length / ps)); if (page > pages) page = pages;
    const rows = list.slice((page - 1) * ps, page * ps);
    const arrow = k => sort.k === k ? (sort.d < 0 ? ' ▾' : ' ▴') : '';
    const bt = k => M[k].hi == null ? '' : ' ' + tip(`${M[k].t} · baseline ${B ? M[k].f(M[k].v(B)) : '—'}`);
    const ncol = 2 + MAIN.length + opt.length;
    const head = `<thead><tr><th class="l">${view === 'cr' ? 'Creator' : 'ครีเอเตอร์ / คลิป'}</th><th data-k="sp">ค่า Ads${arrow('sp')}</th>${MAIN.map(k => `<th data-k="${k}">${M[k].l}${bt(k)}${arrow(k)}</th>`).join('')}${opt.map(k => `<th${k === 'ord' ? ' data-k="ord"' : ''}>${OPT[k][0]}${k === 'ord' ? arrow('ord') : ''}</th>`).join('')}</tr></thead>`;
    if (!rows.length) { $('ttgTbl').innerHTML = head + `<tbody><tr><td class="ttg-empty" colspan="${ncol}">${q || src ? 'ไม่มีคลิปที่ตรงกับคำค้นหา / ตัวกรอง' : 'ไม่มีคลิป GMV Max ในช่วงนี้'}</td></tr></tbody>`; renderPagerHtml('ttgPager', 1, 1, 'ttGmvGo'); return; }
    const tr = r => `<tr><td class="l">${who(r)}</td><td>${n0(r.sp)}</td>${MAIN.map(k => cellM(k, r, B)).join('')}${opt.map(k => `<td>${OPT[k][1](r)}</td>`).join('')}</tr>`;
    const T = list.reduce((s, r) => { ['sp', 'gmv', 'ord', 'imp', 'clk', 'likes', 'follows', 'pv', 'n'].forEach(f => { s[f] += r[f] || 0; }); return s; }, { cr: 1, sp: 0, gmv: 0, ord: 0, imp: 0, clk: 0, likes: 0, follows: 0, pv: 0, n: 0 });
    const foot = `<tr class="ui-sum"><td class="l">รวม ${n0(list.length)} ${view === 'cr' ? 'Creator' : 'แถว'}</td><td>${n0(T.sp)}</td>${MAIN.map(k => `<td>${k === 'cpa' && !T.ord ? '—' : M[k].f(M[k].v(T))}</td>`).join('')}${opt.map(k => `<td>${k === 'camp' || k === 'when' ? '' : OPT[k][1](T)}</td>`).join('')}</tr>`;
    $('ttgTbl').innerHTML = head + `<tbody>${rows.map(tr).join('')}</tbody><tfoot>${foot}</tfoot>`;
    $('ttgTbl').querySelectorAll('th[data-k]').forEach(th => th.onclick = () => { const k = th.dataset.k; sort = { k, d: sort.k === k ? -sort.d : -1 }; render(); });
    renderPagerHtml('ttgPager', page, pages, 'ttGmvGo');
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
    render();
    try { const b = await loadBase(); if (b) render(); }
    catch (e) { if (BPKEY === key || BKEY !== key) { const n = $('ttgNote'); if (n) n.textContent = 'โหลด baseline ไม่สำเร็จ — ยังไม่แสดงสีดี / ไม่ดี · กดค้นหาใหม่อีกครั้ง'; } }
  }
  function exportCsv() {
    const list = rowsNow(), B = BASE;
    const hd = [view === 'cr' ? 'Creator' : 'ครีเอเตอร์', ...(view === 'cr' ? ['จำนวนคลิป'] : ['รหัสคลิป', 'คลิป', 'Campaign']), 'ค่า Ads', 'ยอดขาย', 'ออเดอร์', 'CPA', 'ROI', '% Ads', 'CTR', 'CVR', 'Impression', 'Clicks'];
    const out = [hd].concat(list.map(r => { const u = user(r.handle); return [u ? '@' + u : r.handle, ...(view === 'cr' ? [r.n] : [r.grp ? '' : r.id, r.title || '', r.camp || '']), Math.round(r.sp), Math.round(r.gmv), r.ord, r.ord ? Math.round(r.sp / r.ord) : '', M.roi.f(M.roi.v(r)).replace(/,/g, ''), M.pct.f(M.pct.v(r)), M.ctr.f(M.ctr.v(r)), M.cvr.f(M.cvr.v(r)), r.imp, r.clk]; }));
    if (B) out.push([], ['baseline ' + B.from + ' ถึง ' + B.to, '', '', '', '', '', '', M.roi.f(M.roi.v(B)), M.pct.f(M.pct.v(B)), M.ctr.f(M.ctr.v(B)), M.cvr.f(M.cvr.v(B))]);
    downloadCSV(out, `tiktok_gmv_max_${view === 'cr' ? 'creator' : 'clip'}_${getDateValue('From')}_${getDateValue('To')}.csv`);
  }

  window.ttGmvGo = p => window.ttGmv && window.ttGmv.go(p);   // ชื่อเดียว (ไม่มีจุด) ให้ setPgSize เรียกได้
  window.ttGmv = {
    render: show, dd, exportCsv,
    setView(v) { view = v; localStorage.setItem('ttgView', v); page = 1; sort = { k: 'sp', d: -1 }; render(); },
    search(v) { q = v; page = 1; render(); },
    setSrc(v) { src = v; page = 1; document.querySelectorAll('.ui-dd.is-open').forEach(x => x.classList.remove('is-open')); render(); },
    toggleCol(k) { opt = opt.includes(k) ? opt.filter(x => x !== k) : opt.concat(k); localStorage.setItem('ttgCols', JSON.stringify(opt)); render(); },
    setBase(d) { baseDays = window.ttBaseDays = d; document.querySelectorAll('.ui-dd.is-open').forEach(x => x.classList.remove('is-open')); BASE = null; show(); },
    go(p) { page = p; render(); }
  };
})();
