// fbhub.js — (2026-12-24) หน้าภาพรวม Facebook แบบใหม่
//   กล่องบน: เส้นทาง ค่า Ads → คนทัก → ออเดอร์ → ยอดขาย (ระหว่างขั้น = ต้นทุนต่อการทัก · ออเดอร์ต่อ 100 การทัก · AOV) + % ค่า Ads / ลูกค้า / ยกเลิก
//   กราฟ 2 กราฟ (เงิน | จำนวน) · ตารางเดียวต่อเพจ = ยอดขาย + แถบผลต่าง + กราฟเล็ก + ค่า Ads + คนทัก · Top 20 Promotion / Top 20 สินค้า
// ที่มา: ยอดขาย = mv_sales_daily (salesRows) · ค่า Ads = mv_ad_spend_daily (adRawData) · คนทัก = RPC fb_ads_page (ชุดเดียวกับหน้า Facebook Ads) · Top 20 = RPC promo_top
// สูตร % ค่า Ads / วันตัดยอด ใช้ตัวช่วยเดียวกับหน้าภาพรวมช่องทางอื่น (window._ovKit จาก sales.js) — โหลดหลัง sales.js เสมอ
(function () {
  'use strict';
  const K = window._ovKit, { esc, num, css, pct1, tS, tA, chipS, signed, buckets, series, sumOf, sumAds, tot, adsCapOf, subGroups, sparkSvg, mLbl, NOSUB } = K;
  const CH = 'Facebook', BL = '--ch-facebook', $ = id => document.getElementById('fh-' + id), DASH = '<span class="ov-mute">—</span>', NOCHIP = '<span class="ui-chip">—</span>';
  const S = window._fbHubState = window._fbHubState || { cmp: true, promo: { k: 'rev', d: -1 }, prod: { k: 'rev', d: -1 } };
  const info = (id, h) => fbeInfoIcon('fh-i-' + id, h), nameOf = s => window.subLabel ? window.subLabel(s) : s, nk = s => String(s || '').replace(/[\s-]/g, '');   // nk = เทียบชื่อเพจโดยไม่สนช่องว่าง / ขีด
  const adPct = (rev, ads) => window.adPctOf(rev, ads), adChip = (c, p, tip) => window.adPctChip(c, p, tip).replace('▲ ', '+').replace('▼ ', '−');
  const rng = (a, b) => a === b ? dLbl(a) : `${dLbl(a)} – ${dLbl(b)}`;
  const LISTS = { promo: { t: 'Top 20 Promotion', cols: [['', '#'], ['name', 'Promotion'], ['rev', 'ยอดขาย'], ['chg', 'ผลต่าง'], ['ord', 'ออเดอร์']] }, prod: { t: 'Top 20 สินค้า', cols: [['', '#'], ['name', 'สินค้า'], ['rev', 'ยอดขาย'], ['chg', 'ผลต่าง'], ['qty', 'ชิ้น']] } };

  function injectCss() {
    if (document.getElementById('fh-css')) return;
    const st = document.createElement('style'); st.id = 'fh-css';
    st.textContent = `
.fh-flow{display:grid;grid-template-columns:1fr 150px 1fr 150px 1fr 150px 1.15fr;align-items:end;padding:22px 24px}
.fh-s{min-width:0}.fh-s>b{display:block;font-size:34px;font-weight:700;line-height:1.25;letter-spacing:-.01em;white-space:nowrap}.fh-s.m>b{font-size:42px}.fh .fh-s>b.s{font-size:28px;line-height:1.52}.fh .fh-s.m>b.s{font-size:34px;line-height:1.54}
.fh-s .ov2-d,.fh-k .ov2-d{min-height:42px;align-content:flex-start}.fh-s .ov2-d,.fh-n .ov2-d{align-items:flex-start}
.fh-k{text-align:center;padding-right:10px;font-size:12px;line-height:1.35;color:var(--text3)}.fh-k>b{display:block;font-size:18px;line-height:1.4;color:var(--text)}
.fh-k svg{display:block;width:100%;max-width:118px;height:12px;margin:4px auto}.fh-k .ov2-d{font-size:12px;display:flex;width:100%;flex-flow:column nowrap;align-items:center;gap:2px;min-height:42px}
.fh .ov2-nums{grid-template-columns:repeat(3,minmax(0,1fr))}.fh-n{padding:14px 24px;border-left:1px solid var(--border);min-width:0}.fh-n:first-child{border-left:0}.fh-n>b{display:block;font-size:24px;line-height:1.35}
.fh-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.fh-c{padding:20px 24px 12px;min-width:0}.fh-c .ov2-chart{height:216px}
.fh .ov-leg i.p{height:0;border-top:2px dashed var(--text3);background:none;vertical-align:middle}
.fh-tb{min-width:1160px}.fh-tb th{vertical-align:baseline}.fh-tb td{height:62px}.fh-tb tr.lo td{height:50px;font-size:13px}.fh-tb tr.lo .v{font-size:15px;font-weight:600}.fh-tb .n{font-size:15px;font-weight:700;line-height:1.4}.fh-tb tr.lo .n{font-size:14px;font-weight:500}.fh-tb tr.lo svg{height:28px}.fh-tb tr.lo td.z i{height:18px;margin-top:-9px}
.fh-l{width:100%;border-collapse:collapse;table-layout:fixed;font-size:14px}
.fh-l th{padding:0 6px 10px;font-size:13px;font-weight:500;color:var(--text3);text-align:center;white-space:nowrap;background:none;border:0;border-bottom:1px solid var(--border)}
.fh-l td{height:66px;padding:0 6px;color:var(--text);text-align:center;background:none;border:0;border-bottom:1px solid var(--row-border,var(--border))}
.fh-l th:first-child,.fh-l td:first-child{padding-left:16px}.fh-l th:last-child,.fh-l td:last-child{padding-right:18px}.fh-l th:nth-child(2),.fh-l tbody td:nth-child(2){text-align:left}
.fh-l th button{border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer}.fh-l th button:hover,.fh-l th[aria-sort] button{color:var(--text)}
.fh-l tbody tr[data-k]{cursor:pointer}.fh-l tbody tr[data-k]:hover td{background:color-mix(in srgb,var(--bg3) 45%,transparent)}
.fh-l small{display:block;font-size:12px;line-height:1.35;font-weight:400;color:var(--text3)}.fh-l small.u{color:var(--good)}.fh-l small.d{color:var(--bad)}.fh-l .r{display:block;font-size:15px;line-height:1.3;font-weight:700}
.fh-nm{border:0;background:none;padding:0;font:inherit;font-weight:600;line-height:1.6;padding-top:1px;margin:-1px 0 -2px;color:var(--text);text-align:left;cursor:pointer;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;white-space:normal}
.fh-l small.fh-gf{line-height:1.6}.fh-gf{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fh-v{display:flex;justify-content:space-between;align-items:baseline;padding:0 6px}.fh-v b{font-size:15px}
.fh-b{display:block;position:relative;height:8px;margin:4px 6px 0;background:var(--bg3)}.fh-b i{position:absolute;left:0;top:0;bottom:0;background:var(${BL})}.fh-b u{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:var(--text)}
.fh-l tfoot td{height:58px;font-weight:700;border-bottom:0;border-top:2px solid var(--tot-line,var(--border))}.fh-l tfoot td:first-child{text-align:left;padding-left:24px}
.fh-lg{font-size:13px;color:var(--text3);display:flex;align-items:center;gap:6px 14px}.fh-lg i{display:inline-block;width:16px;height:8px;background:var(${BL});margin-right:6px}.fh-lg u{display:inline-block;width:2px;height:14px;background:var(--text);margin-right:7px;vertical-align:-2px}
.fh.sk .fh-s>b,.fh.sk .fh-n>b,.fh.sk .fh-k>b{color:var(--text3);opacity:.5}
@media (max-width:1300px){.fh-flow{grid-template-columns:1fr 126px 1fr 126px 1fr 126px 1.15fr}.fh-s>b{font-size:30px}.fh-s.m>b{font-size:36px}}
@media (max-width:1100px){.fh-flow{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}.fh-k{text-align:left}.fh-k svg{display:none}.fh-k .ov2-d{flex-flow:row wrap;align-items:baseline}.fh-s.m{grid-column:1/-1}.fh-2{grid-template-columns:minmax(0,1fr)}}
@media (max-width:700px){.fh-flow{padding:16px}.fh-s>b,.fh-s.m>b{font-size:26px}.fh .ov2-nums{grid-template-columns:minmax(0,1fr)}.fh-n{border-left:0;border-top:1px solid var(--border)}.fh-l-w{overflow-x:auto}.fh-l{min-width:520px}}`;
    document.head.appendChild(st);
  }

  const AR = '<svg viewBox="0 0 118 12" aria-hidden="true"><path d="M0 6H112M106 1l6 5-6 5" fill="none" stroke="var(--text3)" stroke-width="1.5"/></svg>';
  const TIP = {
    ads: 'ค่า Ads Facebook ทั้งหมด<br><b>รวม</b> Ads Conversion (Ads ของเพจขาย) และ Ads PR (boost โพสต์ KOL / เพจอื่น / บัญชี PR)<br><b>ไม่รวม</b> Ads ที่ส่งไป Shopee (CPAS)<br>เลือกดูเฉพาะเพจ = เฉพาะ Ads Conversion ของเพจนั้น',
    cpm: '<b>ต้นทุนต่อการทัก</b> = ค่า Ads ÷ คนทักจาก Meta (ยิ่งต่ำยิ่งดี)<br><b>รวม</b> Ads Conversion และ Ads PR · <b>ไม่รวม</b> CPAS<br>เลือกดูเฉพาะเพจ = ค่า Ads Conversion ของเพจ ÷ คนทักจาก Ads ทุกประเภทของเพจนั้น',
    msg: '<b>คนทักจาก Meta</b> จำนวนการเริ่มสนทนาจาก Ads ตามที่ Meta นับ<br><b>รวม</b> Ads ทุกประเภทของ Facebook · <b>ไม่รวม</b> คนที่ทักเองโดยไม่ผ่าน Ads<br>ตัวเลขเดียวกับ "ทักแชท" ในหน้า Facebook Ads',
    rate: '<b>ออเดอร์ต่อ 100 การทัก</b> = ออเดอร์ทั้งหมด ÷ คนทักจาก Meta × 100<br>ออเดอร์<b>รวม</b>ลูกค้าที่ไม่ได้มาจาก Ads (ลูกค้าเดิม / LINE) จึงเป็นค่าประมาณ ใช้ดูแนวโน้ม<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน',
    ord: 'จำนวนออเดอร์ทุกเพจขายและ LINE<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน และออเดอร์ 0 บาท (เช่น สินค้าสำหรับรีวิว)',
    aov: '<b>AOV (Average Order Value)</b> = ยอดขาย ÷ ออเดอร์<br><b>รวม</b> LINE · <b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน',
    rev: 'ยอดขาย Facebook ทุกเพจขาย <b>รวม</b> LINE<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน และเพจที่ไม่ใช่ยอดขาย Deesay (ตัวแทน / Modern Trade / เคลม / รีวิว / ใช้ภายใน / LINE My Shop / เพจ Fasai)<br>แหล่งเดียวกับทุกหน้า',
    pct: '<b>% ค่า Ads</b> = ค่า Ads Conversion ÷ ยอดขาย (ยิ่งต่ำยิ่งดี)<br><b>ROAS (Return on Ad Spend)</b> = ยอดขาย ÷ ค่า Ads Conversion<br><b>ไม่รวม</b> Ads PR · นับถึงวันล่าสุดที่ทั้งยอดขายและค่า Ads เข้าครบ',
    cust: 'จำนวนหมายเลขโทรศัพท์ที่ไม่ซ้ำ <b>รวม</b> Facebook และ LINE · <b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน',
    canc: 'ยอดออเดอร์ที่ยกเลิก / คืน<br>% = ยอดยกเลิก ÷ (ยอดขาย + ยอดยกเลิก)<br>ยอดของเดือนล่าสุดอาจเพิ่มเมื่อบันทึกรับคืนสินค้าภายหลัง'
  };
  const stage = (k, l, cls = '') => `<div class="fh-s ${cls}"><span class="ov2-lb">${l}${info(k, TIP[k])}</span><b id="fh-v-${k}">—</b><span class="ov2-d" id="fh-d-${k}">&nbsp;</span></div>`;
  const link = (k, l) => `<div class="fh-k"><b id="fh-v-${k}">—</b><span>${l}${info(k, TIP[k])}</span>${AR}<span class="ov2-d" id="fh-d-${k}">&nbsp;</span></div>`;
  const numb = (k, l) => `<div class="fh-n"><span class="ov2-lb">${l}${info(k, TIP[k])}</span><b id="fh-v-${k}">—</b><span class="ov2-d" id="fh-d-${k}">&nbsp;</span></div>`;
  const blank = (n, c) => Array.from({ length: n }, () => `<tr><td colspan="${c}">&nbsp;</td></tr>`).join('');
  const listBox = k => `<section class="ov2-box" aria-label="${LISTS[k].t}"><div class="ov2-h ov2-th"><h2>${LISTS[k].t}${info('l' + k, k === 'promo'
    ? '<b>Promotion</b> คือชุดสินค้าที่ลูกค้าสั่งจริงในออเดอร์ · บรรทัดล่าง = ของแถมในชุด<br><b>แถบสี</b> ยอดขายช่วงนี้ · <b>ขีดตั้ง</b> ยอดของช่วงก่อนหน้า · <b>▲▼</b> อันดับที่เปลี่ยน · <b>ใหม่</b> = ไม่มียอดขายในช่วงที่เทียบ<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน<br><b>AOV</b> = ยอดขาย ÷ ออเดอร์ของชุดนั้น · ป้ายเทียบนับถึงวันที่ยอดเข้าครบ<br>กดแถวเพื่อดูแนวโน้ม'
    : '<b>ยอดขายรายสินค้า</b> ออเดอร์ที่ขายสินค้าตัวเดียว = ยอดทั้งออเดอร์ · ออเดอร์ที่ขายหลายตัวเป็นชุด = แบ่งยอดตามสัดส่วนราคาขายปกติของแต่ละตัว ผลรวมทุกสินค้าเท่ากับยอดขายจริง<br><b>ของแถม</b>ในชุดนับยอดเป็น 0 แต่นับจำนวนชิ้น<br><b>แถบสี</b> ยอดขายช่วงนี้ · <b>ขีดตั้ง</b> ยอดของช่วงก่อนหน้า · <b>▲▼</b> อันดับที่เปลี่ยน · <b>ใหม่</b> = ไม่มียอดขายในช่วงที่เทียบ<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน · ป้ายเทียบนับถึงวันที่ยอดเข้าครบ<br>กดหัวคอลัมน์ "ชิ้น" = 20 อันดับตามจำนวนชิ้น · กดแถวเพื่อดูแนวโน้ม')}</h2>
    <div class="ov2-h"><span class="fh-lg" id="fh-lg-${k}"></span><button class="btn btn-ghost" type="button" data-fhx="${k}"><i class="ui-ic ic-dl"></i> Export</button></div></div>
    <div class="fh-l-w"><table class="fh-l" id="fh-${k}" data-no-sort data-no-page><colgroup><col style="width:58px"><col><col style="width:156px"><col style="width:88px"><col style="width:88px"></colgroup><thead></thead><tbody>${blank(20, 5)}</tbody><tfoot><tr><td colspan="5">&nbsp;</td></tr></tfoot></table></div></section>`;
  const TH = ['เพจ', 'ยอดขาย / สัดส่วน', 'ลดลง / เพิ่มขึ้น', 'ผลต่าง', 'ยอดขายรายวัน', 'ค่า Ads', '% ค่า Ads', 'คนทัก', 'ออเดอร์', 'AOV'], THI = { '% ค่า Ads': ['hp', TIP.pct], 'คนทัก': ['hm', '<b>คนทักจาก Meta</b> จำนวนการเริ่มสนทนาจาก Ads ตามที่ Meta นับ<br><b>รวม</b> Ads ทุกประเภทของเพจนั้น · <b>ไม่รวม</b> คนที่ทักเองโดยไม่ผ่าน Ads · LINE ไม่มี Ads จึงไม่มีตัวเลข'], AOV: ['ha', TIP.aov] };

  function shell(root) {
    K.injectCss(); injectCss();
    if (root.querySelector('.fh')) return;
    root.innerHTML = `<div class="ov2 fh sk">
      <section class="ov2-box" aria-label="ตัวเลขหลัก"><div class="fh-flow">${stage('ads', 'ค่า Ads')}${link('cpm', 'ต่อการทัก')}${stage('msg', 'คนทักจาก Meta')}${link('rate', 'ต่อ 100 การทัก')}${stage('ord', 'ออเดอร์')}${link('aov', 'ต่อออเดอร์ (AOV)')}${stage('rev', 'ยอดขาย', 'm')}</div>
        <div class="ov2-nums">${numb('pct', '% ค่า Ads')}${numb('cust', 'ลูกค้า Facebook')}${numb('canc', 'ยกเลิก / คืน')}</div></section>
      <div class="fh-2"><section class="ov2-box fh-c"><div class="ov2-h"><h2>ยอดขายและค่า Ads<span id="fh-g1">รายวัน</span>${info('g1', '<b>ยอดขาย</b> ไม่รวมออเดอร์ที่ยกเลิก / คืน<br><b>ค่า Ads</b> รวม Conversion และ PR · ไม่รวม CPAS<br><b>เส้นประสีจาง</b> ช่วงก่อนหน้า · <b>เส้นประช่วงท้าย</b> วันที่ข้อมูลยังไม่ครบถ้วน')}</h2><div class="ov-leg" id="fh-leg1"></div></div><div class="ov2-chart"><canvas id="fh-c1"></canvas></div></section>
        <section class="ov2-box fh-c"><div class="ov2-h"><h2>คนทักและออเดอร์<span id="fh-g2">รายวัน</span>${info('g2', '<b>คนทักจาก Meta</b> รวม Ads ทุกประเภทของ Facebook<br><b>ออเดอร์</b> ไม่รวมออเดอร์ที่ยกเลิก / คืน<br><b>เส้นประสีจาง</b> ช่วงก่อนหน้า · <b>เส้นประช่วงท้าย</b> วันที่ข้อมูลยังไม่ครบถ้วน')}</h2><div class="ov-leg" id="fh-leg2"></div></div><div class="ov2-chart"><canvas id="fh-c2"></canvas></div></section></div>
      <section class="ov2-box"><div class="ov2-h ov2-th"><h2>ยอดขายแยกตามเพจ <span id="fh-ti"></span></h2><div class="ov2-h"><span class="ov2-sm" id="fh-cmp"></span><button class="btn btn-ghost" type="button" data-fhgo>รายละเอียด Facebook Ads</button><button class="btn btn-ghost" type="button" data-fhx="page"><i class="ui-ic ic-dl"></i> Export</button></div></div>
        <div class="ov2-wrap"><table class="ov2-tb fh-tb" id="fh-page" data-no-sort data-no-page><thead><tr>${TH.map(x => `<th><span>${x}</span>${THI[x] ? info(THI[x][0], THI[x][1]) : ''}</th>`).join('')}</tr></thead><tbody>${blank(11, TH.length)}</tbody></table></div></section>
      <div class="fh-2">${listBox('promo')}${listBox('prod')}</div></div>`;
    if (root._fhBound) return; root._fhBound = true;
    root.addEventListener('click', e => {
      if (e.target.closest('.ads-info-wrap')) return;
      const x = e.target.closest('[data-fhx]'); if (x) { exportX(root._fh, x.dataset.fhx); return; }
      if (e.target.closest('[data-fhgo]')) { showPage('fbads', null, document.querySelector(`.nav-item[onclick*="'fbads'"]`)); return; }
      const s = e.target.closest('[data-fhs]'); if (s) { const [k, c] = s.dataset.fhs.split('|'), q = S[k]; S[k] = q.k === c ? { k: c, d: -q.d } : { k: c, d: c === 'name' ? 1 : -1 }; drawList(root._fh, k); return; }
      const r = e.target.closest('tr[data-k]'); if (r && root._fh) { const k = r.dataset.k; window._ptCtx = { from: root._fh.o.from, to: root._fh.o.to, ch: CH, sub: root._fh.o.sub }; r.closest('table').id === 'fh-promo' ? openPromoTrend(k, promoName(k)) : openProdTrend(k); }
    });
    root.addEventListener('change', e => { if (e.target.matches('[data-fhcmp]')) { S.cmp = e.target.checked; drawCharts(root._fh); } });
  }

  // ===== กราฟ =====
  function drawCharts(I) {
    const C = I && I.ctx; if (!C || !window.Chart) return;
    const lbl = C.B.list.map(b => C.B.monthly ? mLbl(b) : dLbl(b)), mk = (n, lines) => {
      const cv = $('c' + n); if (!cv) return; if (I['chart' + n]) I['chart' + n].destroy();
      const old = cv.parentElement.querySelector(':scope > .ui-ctip'); if (old) old.remove();
      const ds = [];
      lines.filter(l => l.d).forEach(l => { const col = css(l.c);
        ds.push({ label: l.n, data: l.d, borderColor: col, backgroundColor: col, borderWidth: 2.3, pointRadius: 0, pointHoverRadius: 4, tension: 0, spanGaps: false, segment: { borderDash: c => c.p1DataIndex > l.cap ? [5, 5] : undefined }, _k: l.k, _inv: l.inv });
        if (C.showPrev && S.cmp && l.p) ds.push({ label: C.PW + ' · ' + l.n, data: l.p, borderColor: /^#[0-9a-f]{6}$/i.test(col) ? col + '8C' : col, borderWidth: 1.3, borderDash: [3, 5], pointRadius: 0, pointHoverRadius: 3, tension: 0, _prev: true, _k: l.k, _prevTitles: C.PL.map(d => d ? C.PW + ' · ' + dLbl(d) : C.PW) }); });
      $('leg' + n).innerHTML = lines.map(l => l.d ? `<span><i style="background:var(${l.c})"></i>${l.n}</span>` : `<span class="ov-mute">${l.n}: ${l.none}</span>`).join('') + (C.showPrev ? `<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" data-fhcmp ${S.cmp ? 'checked' : ''} style="accent-color:var(--accent);">เส้นประ = ${C.PW}</label>` : '');
      I['chart' + n] = new Chart(cv, { type: 'line', data: { labels: lbl, datasets: ds }, options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, animation: false, layout: { padding: { top: 6, right: 6 } },
        plugins: { legend: { display: false }, tooltip: { itemSort: (a, b) => (b.raw || 0) - (a.raw || 0), callbacks: { title: it => { const i = it[0].dataIndex; return lbl[i] + (i > C.capIdx ? ' · ข้อมูลยังไม่ครบถ้วน' : ''); }, label: it => it.dataset.label.replace(C.PW + ' · ', '') + ': ' + (it.raw == null ? '—' : fmt(it.raw)) } } },
        scales: { x: { grid: { display: false }, ticks: { color: css('--text3'), font: { family: 'Sarabun', size: 12 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 8 } }, y: { beginAtZero: true, border: { display: false }, grid: { color: css('--grid') || 'rgba(127,127,127,.12)' }, ticks: { color: css('--text3'), font: { family: 'Sarabun', size: 12 }, maxTicksLimit: 5, callback: v => fmt(v) } } } } });
    };
    const g = C.B.monthly ? 'รายเดือน' : C.one ? 'ย้อนหลัง 14 วัน' : 'รายวัน'; $('g1').textContent = ' ' + g; $('g2').textContent = g;
    const p = C.prv || {};
    mk(1, [{ k: 'rev', n: 'ยอดขาย', c: BL, d: C.cur.rev, p: p.rev, cap: C.capIdx }, { k: 'ads', n: 'ค่า Ads', c: '--red', d: C.cur.ads, p: p.ads, cap: C.capAds, inv: null }]);
    mk(2, [{ k: 'msg', n: 'คนทักจาก Meta', c: '--purple', d: C.cur.msg, p: p.msg, cap: C.capMsg, none: C.msgTxt }, { k: 'ord', n: 'ออเดอร์', c: '--text', d: C.cur.ord, p: p.ord, cap: C.capIdx }]);
  }

  // ===== Top 20 =====
  // ชื่อชุด: ของที่ขายอยู่บรรทัดบน ของแถม (สถานะ GWP) อยู่บรรทัดล่าง · ชุดที่มีแต่ของแถม = แสดงเป็นของที่ขาย
  const isGift = k => typeof _giftSkus !== 'undefined' && _giftSkus && _giftSkus.has(k);
  const parts = k => k.split('+').map(p => { const m = p.trim().match(/^(.+?)x(\d+)$/i); return m ? { s: m[1].trim(), t: skuToName(m[1].trim()) + (m[2] > 1 ? '\u00a0×\u00a0' + m[2] : '') } : { s: p.trim(), t: p.trim() }; });
  const splitPromo = k => { const a = parts(k), g = a.filter(x => isGift(x.s)); return g.length === a.length ? [a, []] : [a.filter(x => !isGift(x.s)), g]; };
  const promoName = k => parts(k).map(x => x.t).join(' + ');
  const cache = {};
  function loadLists(I) {
    const { from, to, sub } = I.o, R = I.R, noPrev = !!(R.none || R.noPrev), key = [from, to, sub, noPrev ? '' : R.pf + '~' + R.pt + '~' + R.ct].join('|');
    if (I.lkey === key && I.D && cache[key] && Date.now() - cache[key].at < 10 * 60000) { ['promo', 'prod'].forEach(k => drawList(I, k)); return; }
    // เปลี่ยนช่วง: ล้างรายการเดิมก่อน ไม่ให้ตาราง / Export เป็นของช่วงเก่า
    if (I.lkey !== key) { I.D = null; ['promo', 'prod'].forEach(k => { I['x' + k] = null; $(k).tBodies[0].innerHTML = blank(20, 5); $(k).tFoot.innerHTML = '<tr><td colspan="5">&nbsp;</td></tr>'; }); }
    I.lkey = key;
    const q = (t, pv) => supaRpc('promo_top', { p_from: from, p_to: t, p_ch: CH, p_sub: sub || null, p_pfrom: pv ? R.pf : null, p_pto: pv ? R.pt : null }), cut = !noPrev && R.ct < to;
    if (!cache[key] || Date.now() - cache[key].at > 10 * 60000) {
      const c = cache[key] = { at: Date.now(), p: Promise.all([q(to, !noPrev && !cut), cut ? q(R.ct, true) : null]).then(([d, x]) => ({ ...d, cmp: x || null })) };
      c.p.catch(() => { if (cache[key] === c) delete cache[key]; });
    }
    cache[key].p.then(d => { if (I.lkey === key) { I.D = d; ['promo', 'prod'].forEach(k => drawList(I, k)); } }, e => { console.warn('promo_top', e); if (I.lkey === key && !I.D) ['promo', 'prod'].forEach(k => { $(k).tBodies[0].innerHTML = '<tr><td colspan="5" class="empty">โหลดข้อมูลไม่สำเร็จ</td></tr>'; $(k).tFoot.innerHTML = ''; }); });
  }
  // แถวของตาราง: v = ยอดเต็มช่วง · c / p = ยอดของช่วงที่เทียบ (ถึงวันที่ยอดเข้าครบ) กับเดือนก่อน · n / pn = อันดับ
  function listRows(I, k) {
    const D = I.D, src = k === 'promo' ? 'promo' : S.prod.k === 'qty' ? 'prod' : 'prod_rev', base = D[src] || [], cmp = D.cmp ? D.cmp[src] || [] : null;
    const byQty = src === 'prod';
    return base.map((x, i) => { const j = cmp ? cmp.findIndex(y => y.k === x.k) : i, c = cmp ? cmp[j] : x;
      const [a, g] = k === 'promo' ? splitPromo(x.k) : [[{ t: skuToName(x.k) + (isGift(x.k) ? ' (ของแถม)' : '') }], []];
      return { k: x.k, rk: i + 1, name: a.length > 3 ? a.slice(0, 2).map(y => y.t).join(' + ') + ` และอีก ${a.length - 2} รายการ` : a.map(y => y.t).join(' + '), full: a.map(y => y.t).join(' + '), gift: g.map(y => y.t.replace(/แถม(?=$|\u00a0)/, '')).join(', '), v: +x.rev || 0, q: k === 'promo' ? +x.ord || 0 : +x.qty || 0, c: c ? +c.rev || 0 : null, p: c && c.prev_rev != null ? +c.prev_rev : null, cq: c ? +c.qty || 0 : null, pq: c && c.prev_qty != null ? +c.prev_qty : null, n: c ? j + 1 : null, pn: c ? c.prev_rank || null : null, miss: !c,
        isNew: !!c && (byQty ? c.prev_qty == null : c.prev_rev == null) }; });
  }
  const chg = r => r.c == null || !(r.p > 0) || r.p < r.c * .1 ? null : (r.c - r.p) / r.p * 100;
  function drawList(I, k) {
    const T = $(k); if (!T || !I || !I.D) return;
    if (typeof giftSkusReady === 'function' && !giftSkusReady(() => drawList(I, k))) return;
    const q = S[k], cols = LISTS[k].cols, rows = listRows(I, k), noPrev = !!(I.R.none || I.R.noPrev), tot = +I.D.promo_total || 0;
    const val = { name: r => r.name, rev: r => r.v, chg: r => chg(r), ord: r => r.q, qty: r => r.q }[q.k];
    rows.sort((a, b) => { const x = val(a), y = val(b); if (x == null || y == null) return (x == null) - (y == null) || a.rk - b.rk; return (typeof x === 'string' ? x.localeCompare(y, 'th') : x - y) * q.d || a.rk - b.rk; });
    $('lg-' + k).innerHTML = `<span><i></i>${I.mNow}</span>${noPrev ? '' : `<span><u></u>${I.mPrev}</span>`}`;
    T.tHead.innerHTML = `<tr>${cols.map(([c, l]) => `<th${c && q.k === c ? ` aria-sort="${q.d > 0 ? 'ascending' : 'descending'}"` : ''}>${c ? `<button type="button" data-fhs="${k}|${c}">${l} ${q.k === c ? (q.d > 0 ? '▲' : '▼') : '⇅'}</button>` : l}</th>`).join('')}</tr>`;
    const mx = Math.max(1, ...rows.map(r => Math.max(r.v, noPrev ? 0 : r.p || 0)));
    const mv = r => noPrev || r.miss ? '<small>—</small>' : r.isNew ? '<small>ใหม่</small>' : !r.pn || r.pn === r.n ? '<small>—</small>' : `<small class="${r.pn > r.n ? 'u' : 'd'}">${r.pn > r.n ? '▲' : '▼'}${Math.abs(r.pn - r.n)}</small>`;
    const chip = r => { if (noPrev || r.miss) return NOCHIP; if (r.isNew) return '<span class="ui-chip">ใหม่</span>'; const p = chg(r); return p == null ? NOCHIP : chipS(p, false, `${rng(I.R.cf, I.R.ct)}: ${fmt(r.c)} · ${I.mPrev} ${fmt(r.p)}`); };
    const sub = r => k === 'promo' ? (r.q ? 'AOV ' + fmt(r.v / r.q) : '—') : noPrev || r.pq == null || r.cq == null ? '—' : r.cq === r.pq ? '0' : signed(r.cq - r.pq);
    T.tBodies[0].innerHTML = rows.map(r => `<tr data-k="${esc(r.k)}"><td><b class="r">${r.rk}</b>${mv(r)}</td><td><button type="button" class="fh-nm" title="${esc(r.full)}">${esc(r.name)}</button>${k === 'promo' ? r.gift ? `<small class="fh-gf" title="${esc(r.gift)}">แถม ${esc(r.gift)}</small>` : '' : `<small>${esc(r.k)}</small>`}</td>
      <td><span class="fh-v"><b>${fmt(r.v)}</b><small>${pct1(tot ? r.v / tot : 0)}</small></span><span class="fh-b"><i style="width:${(Math.max(0, r.v) / mx * 100).toFixed(1)}%"></i>${!noPrev && r.p > 0 ? `<u style="left:${(r.p / mx * 100).toFixed(1)}%"></u>` : ''}</span></td><td>${chip(r)}</td><td><b>${fmt(r.q)}</b><small>${sub(r)}</small></td></tr>`).join('') || '<tr><td colspan="5" class="empty">ไม่มียอดขายในช่วงนี้</td></tr>';
    const sv = rows.reduce((s, r) => s + r.v, 0);
    T.tFoot.innerHTML = rows.length ? `<tr class="total"><td colspan="2">รวม ${rows.length} อันดับ</td><td><span class="fh-v"><b>${fmt(sv)}</b><small>${pct1(tot ? sv / tot : 0)}</small></span></td><td></td><td>${fmt(rows.reduce((s, r) => s + r.q, 0))}</td></tr>` : '';
    I['x' + k] = rows;
  }

  function exportX(I, k) {
    if (!I) return; const n = v => v == null ? '' : Math.round(v), p1 = v => v == null ? '' : +v.toFixed(1), { from, to } = I.o; let out;
    if (k === 'page') { if (!I.xpage) return; out = I.xpage; }
    else { const rows = I['x' + k]; if (!rows) return;
      out = [['อันดับ', k === 'promo' ? 'Promotion (SKU)' : 'SKU', 'ชื่อสินค้า', ...(k === 'promo' ? ['ของแถม'] : []), `ยอดขาย ${from} ถึง ${to}`, `ยอดขายถึง ${I.R.ct}`, `${I.mPrev} ${I.R.pf || ''} ถึง ${I.R.pt || ''}`, 'ผลต่าง %', k === 'promo' ? 'ออเดอร์' : 'จำนวนชิ้น', ...(k === 'promo' ? ['AOV'] : ['จำนวนชิ้น' + I.mPrev])]]
        .concat(rows.map(r => [r.rk, r.k, r.full, ...(k === 'promo' ? [r.gift] : []), n(r.v), n(r.c), n(r.p), p1(chg(r)), r.q, k === 'promo' ? n(r.q ? r.v / r.q : null) : n(r.pq)])); }
    const file = 'facebook_' + ({ page: 'pages', promo: 'top20_promotion', prod: 'top20_products' })[k];
    if (window.XLSX) { try { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(out), 'Sheet1'); XLSX.writeFile(wb, file + '.xlsx'); return; } catch (e) { console.error('export', e); } }
    downloadCSV(out, file + '.csv');
  }

  // ===== หน้า =====
  // o = { root, from, to, sub, ads, adsPR (แถวค่า Ads: date, subChannel, ads, source), msg: undefined = กำลังโหลด | null = โหลดไม่สำเร็จ | { cur, prev, poCur, poPrev } }
  function render(o) {
    shell(o.root);
    const { root, from, to, sub } = o, PW = !buckets(from, to).monthly && prevShiftN(from, to) === 1 ? 'เดือนก่อน' : 'ช่วงก่อน', I = root._fh = root._fh || {}; I.o = o;
    const seq = I.seq = (I.seq || 0) + 1, alive = () => I.seq === seq && currentPage === 'fbhub';
    root.querySelector('.fh').classList.remove('sk');
    const put = (k, v, d) => { const b = $('v-' + k); b.textContent = v; b.classList.toggle('s', String(v).length > 9); $('d-' + k).innerHTML = d || '&nbsp;'; };
    const rowsAll = salesRows(from, to, CH, sub), T = tot(rowsAll), R = I.R = cmpRange(from, to, CH), P = cancelPending(to, CH), noCmp = !!(R.none || R.noPrev);
    noteSalesStatus('fbhub', R, P);
    const cRows = noCmp ? [] : salesRows(R.cf, R.ct, CH, sub), pRows = noCmp ? [] : salesRows(R.pf, R.pt, CH, sub), cC = tot(cRows), cP = tot(pRows);
    const none = tip => `<span title="${esc(tip || '')}">${R.noPrev ? 'ไม่มีข้อมูล' + PW : 'รอข้อมูลเข้าครบ'}</span>`;
    // ป้ายเทียบ + ยอดของช่วงที่เทียบ · head = ตัวเลขใหญ่: ถ้าช่วงที่เทียบสั้นกว่าให้บอกยอดถึงวันนั้นด้วย
    const cmpD = (a, b, x) => { x = x || {}; const f = x.f || fmt; if (x.none) return none(x.tip || R.tip); const c = cmpBadge(a, b, x.tip || R.tip); if (c.text === '—') return `<span class="ui-chip" title="${esc(c.tip || '')}">—</span>`;
      const v = (a - b) / b * 100, chip = x.neu ? chipS(v, false, c.tip).replace(/ui-chip (up|dn)/, 'ui-chip ') : chipS(v, x.inv, c.tip);
      return `${chip}<span>${x.at && x.head != null && f(x.head) !== f(a) ? `ถึง ${dLbl(x.at)} ${f(a)}<br>` : ''}${PW} ${f(b)}${x.u || ''}</span>`; };

    // ----- ค่า Ads (กติกาเดียวกับหน้าภาพรวมช่องทางอื่น) -----
    const adsBy = (f, t, s = sub) => (o.ads || []).filter(a => a.date >= f && a.date <= t && (!s || a.subChannel === s)), prBy = (f, t) => sub ? [] : (o.adsPR || []).filter(a => a.date >= f && a.date <= t);
    const adsIn = adsBy(from, to), totAds = sumAds(adsIn), totPR = sumAds(prBy(from, to)), AC = adsCapOf(o.ads || [], to), salesCap = R.none ? dayAdd(from, -1) : R.ct, capC = AC.cap && AC.cap < salesCap ? AC.cap : salesCap;
    const noneA = capC < from || !!R.noPrev, pA = noneA ? null : getPrevPeriodRange(from, capC), tipA = noneA ? R.tip || 'ค่า Ads ของช่วงนี้ยังเข้าไม่ครบ' : `เทียบ ${rng(from, capC)} กับ ${rng(pA.from, pA.to)}`;
    const aC = noneA ? 0 : sumAds(adsBy(from, capC)), aP = noneA ? 0 : sumAds(adsBy(pA.from, pA.to)), aCt = noneA ? 0 : aC + sumAds(prBy(from, capC)), aPt = noneA ? 0 : aP + sumAds(prBy(pA.from, pA.to));
    put('ads', fmt(totAds + totPR), cmpD(aCt, aPt, { none: noneA, tip: tipA, neu: true, head: totAds + totPR, at: capC }));
    const byD = {}; rowsAll.forEach(r => { (byD[r.date] = byD[r.date] || { date: r.date, rev: 0, ads: 0 }).rev += num(r.net_revenue); }); adsIn.forEach(a => { (byD[a.date] = byD[a.date] || { date: a.date, rev: 0, ads: 0 }).ads += a.ads; });
    if (AC.cap) Object.values(byD).forEach(d => { if (d.date > AC.cap) d.partial = true; });
    const RC = window.roasCapOf(Object.values(byD)), rRo = RC.cap ? RC.rev : T.rev, aRo = RC.cap ? RC.ads : totAds, pct = adPct(rRo, aRo);
    const rS = (f, t, s) => sumOf(salesRows(f, t, CH, s || sub), 'net_revenue'), pcC = noneA ? null : adPct(rS(from, capC), aC), pcP = noneA ? null : adPct(rS(pA.from, pA.to), aP);
    put('pct', pct == null ? '—' : pct.toFixed(1) + '%', pct == null ? '<span>ไม่มีค่า Ads ในช่วงนี้</span>' : `${pcC != null && pcP != null ? adChip(pcC, pcP, tipA) + `<span>${pcC.toFixed(1) !== pct.toFixed(1) ? `ถึง ${dLbl(capC)} ${pcC.toFixed(1)}% · ` : ''}${PW} ${pcP.toFixed(1)}%</span>` : ''}<span>ROAS ${(rRo / aRo).toFixed(2)}x</span>`);

    // ----- ยอดขาย / ออเดอร์ / ยกเลิก -----
    put('rev', fmt(T.rev), cmpD(cC.rev, cP.rev, { none: noCmp, head: T.rev, at: R.ct }));
    put('ord', fmt(T.ord), cmpD(cC.ord, cP.ord, { none: noCmp, head: T.ord, at: R.ct }));
    put('aov', T.aov ? fmt(T.aov) + ' บาท' : '—', T.aov ? cmpD(cC.aov, cP.aov, { none: noCmp, u: ' บาท' }) : '');
    put('canc', fmt(T.cr), `<span>${pct1(T.cpct)} ของยอดก่อนหักยกเลิก</span>${P ? `<span class="ov-pend">ยังไม่รวม ${P.chs.join(' / ')} ${P.mon}</span>` : ''}`);

    // ----- คนทัก: ทั้งช่องทาง = daily · เลือกเพจ = เฉพาะ Ads ของเพจนั้น -----
    const m = o.msg, pg = sub ? nameOf(sub) : null, mRows = (all, po) => pg ? (po || []).filter(r => nk(r.page) === nk(pg)) : all || [], mCur = m ? mRows(m.cur, m.poCur) : [], mPrev = m ? mRows(m.prev, m.poPrev) : [];
    const sm = (a, f, t) => a.reduce((s, r) => s + (r.date >= f && r.date <= t ? r.msg : 0), 0), lastM = m ? (m.cur || []).reduce((x, r) => r.msg > 0 && r.date > x ? r.date : x, '') : '';
    const capM = lastM && lastM < capC ? lastM : capC, noneM = !m || noneA || capM < from, pM = noneM ? null : getPrevPeriodRange(from, capM), hasM = mCur.length > 0;
    const msgTxt = m === undefined ? 'กำลังโหลด' : m === null ? 'โหลดไม่สำเร็จ' : pg ? 'เพจนี้ไม่มี Ads ในช่วงนี้' : 'ไม่มีในช่วงนี้';
    if (!hasM) { put('msg', m === undefined ? '…' : '—', m === undefined ? '' : `<span>${msgTxt}</span>`); put('cpm', '—'); put('rate', '—'); }
    else {
      const n = sm(mCur, from, to), c = noneM ? 0 : sm(mCur, from, capM), p = noneM ? 0 : sm(mPrev, pM.from, pM.to), tipM = noneM ? tipA : `เทียบ ${rng(from, capM)} กับ ${rng(pM.from, pM.to)}`;
      put('msg', fmt(n), cmpD(c, p, { none: noneM, tip: tipM, head: n, at: capM }));
      // อัตราระหว่างขั้น: ตัวหารและตัวตั้งนับถึงวันเดียวกันเสมอ (capR = วันที่ข้อมูลครบทั้งสองฝั่ง)
      const capR = capM >= from ? capM : to, base = sm(mCur, from, capR), ad = (f, t) => sumAds(adsBy(f, t)) + sumAds(prBy(f, t)), od = (f, t) => sumOf(salesRows(f, t, CH, sub), 'net_orders');
      const cp = base ? ad(from, capR) / base : null, rt = base ? od(from, capR) / base * 100 : null, cpP = p ? ad(pM.from, pM.to) / p : null, rtP = p ? od(pM.from, pM.to) / p * 100 : null, f1 = v => v < 10 ? v.toFixed(1) : fmt(v);
      put('cpm', cp ? f1(cp) + ' บาท' : '—', cp && cpP ? cmpD(cp, cpP, { inv: true, tip: tipM, f: f1, u: ' บาท' }) : ''); put('rate', rt != null ? f1(rt) + ' ออเดอร์' : '—', rt != null && rtP ? cmpD(rt, rtP, { tip: tipM, f: f1, u: ' ออเดอร์' }) : '');
    }

    // ----- กราฟ: ≤ 1 เดือน = รายวัน · เลือกวันเดียว = 14 วันถึงวันที่เลือก · เส้นประหลังวันที่ข้อมูลเข้าครบ -----
    const one = from === to, CF = one ? dayAdd(to, -13) : from, B = buckets(CF, to), L = B.list.length, cur = series(one ? salesRows(CF, to, CH, sub) : rowsAll, B, adsBy(CF, to), capC, prBy(CF, to));
    const capIdx = !R.cut ? L : R.none ? (one ? L - 2 : -1) : B.monthly ? L - 2 : B.list.indexOf(R.ct), hide = a => a.map((v, i) => !B.monthly && R.cut && i > capIdx && !(cur.rev0[i] > 0) && !(cur.ord0[i] > 0) ? null : v);
    cur.rev0 = cur.rev.slice(); cur.ord0 = cur.ord.slice(); cur.rev = hide(cur.rev); cur.ord = hide(cur.ord);
    if (AC.cap && !B.monthly) cur.ads = cur.ads.map((v, i) => B.list[i] > AC.cap ? null : v);
    if (sub && !cur.ads.some(v => v)) cur.ads = null;
    const mSer = (rows, BB, last) => { const a = BB.list.map(() => 0), ix = Object.fromEntries(BB.list.map((b, i) => [b, i])); rows.forEach(r => { const i = ix[BB.key(r)]; if (i != null) a[i] += r.msg; }); return a.map((v, i) => last && !B.monthly && BB.list[i] > last ? null : v); };
    cur.msg = hasM ? mSer(mCur, B, lastM) : null;
    const pr = getPrevPeriodRange(from, to), PL = B.monthly || R.noPrev || one || !pr.from ? [] : prevDayList(from, to), showPrev = PL.some(Boolean), PB = { monthly: false, list: PL.map((d, i) => d || '-' + i), key: r => r.date }, prevRows = showPrev ? salesRows(pr.from, pr.to, CH, sub) : [], noDay = a => a.map((v, i) => PL[i] ? v : null);
    let prv = null; if (showPrev) { prv = series(prevRows, PB, adsBy(pr.from, pr.to), pr.to, prBy(pr.from, pr.to)); ['rev', 'ord', 'ads'].forEach(k => { prv[k] = noDay(prv[k]); }); prv.msg = hasM && mPrev.length ? noDay(mSer(mPrev, PB)) : null; }
    I.ctx = { B, cur, prv, PL, showPrev, one, PW, capIdx, capAds: B.monthly && AC.cap ? L - 2 : L, capMsg: B.monthly && lastM && lastM < to ? L - 2 : L, msgTxt };
    I.mNow = one ? dLbl(from) : 'ช่วงนี้'; I.mPrev = PW;
    drawCharts(I);

    // ----- ตารางรายเพจ: ผลรวมทุกแถว = แถวรวม = ตัวเลขด้านบน -----
    const src = one ? salesRows(CF, to, CH, sub) : rowsAll, g = subGroups([...rowsAll, ...pRows.map(r => ({ sub_channel: r.sub_channel, net_revenue: 0 }))], adsIn), G = s => r => (r.sub_channel || NOSUB) === s;
    const rows = g.keys.map(s => { const t = tot(rowsAll.filter(G(s))), cu = sumOf(cRows.filter(G(s)), 'net_revenue'), pv = sumOf(pRows.filter(G(s)), 'net_revenue'), ads = g.g[s].ads, nm = s === NOSUB ? NOSUB : nameOf(s);
      const q = m ? (m.poCur || []).filter(r => nk(r.page) === nk(nm)) : [], a = f => sumAds(f.filter(x => (x.subChannel || NOSUB) === s)), rv = (l) => sumOf(l.filter(G(s)), 'net_revenue');
      const ro = RC.cap ? adPct(rv(rowsAll.filter(r => r.date <= RC.cap)), a(adsIn.filter(x => x.date <= RC.cap))) : adPct(t.rev, ads);
      return { s, nm, t, cu, pv, d: cu - pv, ads, pct: ads ? ro : null, pc: noneA ? null : adPct(rv(salesRows(from, capC, CH, sub)), a(adsBy(from, capC))), pp: noneA ? null : adPct(rv(salesRows(pA.from, pA.to, CH, sub)), a(adsBy(pA.from, pA.to))),
        msg: q.length ? sm(q, from, to) : null, mc: noneM ? 0 : sm(q, from, capM), mp: noneM ? 0 : sm((m.poPrev || []).filter(r => nk(r.page) === nk(nm)), pM.from, pM.to) }; })
      .filter(r => r.t.rev || r.t.ord || r.t.co || r.pv || r.ads).sort((a, b) => b.t.rev - a.t.rev || b.pv - a.pv);
    const mx = Math.max(0, ...rows.map(r => r.d)), mn = Math.max(0, ...rows.map(r => -r.d)), sp = Math.max(1, mx + mn), z = noCmp ? 4 : mn / sp * 86 + 7, rvMax = Math.max(1, ...rows.map(r => r.t.rev));
    const bar = r => noCmp ? `<td class="z" style="--z:4%"><i style="left:4%;width:${(Math.max(0, r.t.rev) / rvMax * 92).toFixed(2)}%;--c:var(${BL})"></i></td>` : `<td class="z" style="--z:${z.toFixed(2)}%">${r.d ? `<i style="left:${(r.d > 0 ? z : z + r.d / sp * 86).toFixed(2)}%;width:max(2px,${(Math.abs(r.d) / sp * 86).toFixed(2)}%);--c:var(${BL})"></i>` : ''}</td>`;
    const chg2 = (a, b) => !b || b < a * .1 ? NOCHIP : chipS((a - b) / b * 100, false, R.tip), msgP = m && (m.cur || []).length ? sm(m.cur || [], from, to) - rows.reduce((s, r) => s + (r.msg || 0), 0) : null;
    const body = rows.map(r => { const named = r.s !== NOSUB, f = src.filter(G(r.s)), v = hide(series(f, B).rev), pvv = showPrev ? noDay(series(prevRows.filter(G(r.s)), PB).rev) : null, mi = v.reduce((b, x, i) => (x || 0) > (v[b] || 0) ? i : b, 0), tip = v[mi] ? `สูงสุด ${B.monthly ? mLbl(B.list[mi]) : dLbl(B.list[mi])} ${fmt(v[mi])}` : 'ไม่มียอดขายในช่วงนี้';
      const tr = (x, k) => named ? tS(x, CH, from, to, r.s, k) : fmt(x);
      return `<tr${!r.ads && r.t.rev < T.rev * .05 ? ' class="lo"' : ''}><td title="${esc(r.nm)}"><span class="ov2-nm n">${esc(r.nm)}</span></td><td><b class="v">${tr(r.t.rev)}</b><small>${pct1(T.rev ? r.t.rev / T.rev : 0)}</small></td>${bar(r)}<td>${noCmp ? DASH : `<b>${signed(r.d)}</b><br>${chg2(r.cu, r.pv)}`}</td>
        <td data-tip="${esc(tip)}">${sparkSvg(v, pvv, capIdx, BL, r.nm + ' ' + tip)}</td><td>${r.ads ? `<b>${fmt(r.ads)}</b>` : DASH}</td><td>${r.pct == null ? DASH : `<b data-tip="ROAS ${(100 / r.pct).toFixed(2)}x">${r.pct.toFixed(1)}%</b><br>${r.pc != null && r.pp != null ? adChip(r.pc, r.pp, tipA + ` · ${PW} ${r.pp.toFixed(1)}%`) : NOCHIP}`}</td>
        <td>${r.msg == null ? (m === undefined && r.ads ? '…' : DASH) : `${fmt(r.msg)}<br>${noneM ? NOCHIP : chg2(r.mc, r.mp)}`}</td><td>${tr(r.t.ord, 'orders')}</td><td>${r.t.aov ? fmt(r.t.aov) : DASH}</td></tr>`; }).join('');
    const pcPR = RC.cap ? adPct(rRo, sumAds(prBy(from, RC.cap))) : adPct(T.rev, totPR), pcAll = RC.cap ? adPct(rRo, aRo + sumAds(prBy(from, RC.cap))) : adPct(T.rev, totAds + totPR);
    const prRow = totPR > 0 ? `<tr class="lo"><td><span class="n">PR (KOL / เพจอื่น)</span> ${info('pr', '<b>Ads PR</b> คือ Ads ที่ไม่ผูกยอดขายกับเพจขาย<br><b>รวม</b> boost โพสต์ KOL และ Ads ของเพจอื่น และ Ads จากบัญชี PR (บางส่วนยิงให้เพจขายหลัก)<br><b>คนทัก</b> นับเฉพาะ Ads ที่ไม่ได้ยิงจากเพจขายด้านบน คนทักจาก Ads PR ที่ยิงให้เพจขายนับอยู่ในแถวของเพจนั้น')}</td><td>${DASH}</td><td class="z" style="--z:${z.toFixed(2)}%"></td><td>${DASH}</td><td></td><td><b>${tA(totPR, 'Facebook PR', from, to)}</b></td><td>${pcPR == null ? DASH : pcPR.toFixed(1) + '%'}</td><td>${msgP == null || msgP < 0 ? DASH : fmt(msgP)}</td><td>${DASH}</td><td>${DASH}</td></tr>` : '';
    const nAll = hasM ? sm(mCur, from, to) : null;
    $('page').tBodies[0].innerHTML = rows.length ? body + prRow + `<tr class="ov2-tot total"><td>รวม ${esc(pg || CH)}</td><td><b class="v">${tS(T.rev, CH, from, to, sub)}</b></td><td class="z" style="--z:${z.toFixed(2)}%"></td><td>${noCmp ? DASH : `${signed(cC.rev - cP.rev)}<br>${chg2(cC.rev, cP.rev)}`}</td><td></td>
      <td>${totPR ? fmt(totAds + totPR) + `<small>Conversion ${fmt(totAds)}</small>` : sub || !totAds ? fmt(totAds) : tA(totAds, CH, from, to)}</td><td>${pct == null ? DASH : pct.toFixed(1) + '%'}${totPR && pcAll != null ? `<small>รวม PR ${pcAll.toFixed(1)}%</small>` : ''}</td><td>${nAll == null ? DASH : `${fmt(nAll)}<br>${noneM ? NOCHIP : chg2(sm(mCur, from, capM), sm(mPrev, pM.from, pM.to))}`}</td><td>${tS(T.ord, CH, from, to, sub, 'orders')}</td><td>${T.aov ? fmt(T.aov) : DASH}</td></tr>` : `<tr><td colspan="${TH.length}" class="empty">ไม่มียอดขายในช่วงนี้</td></tr>`;
    const tb = $('page'); tb.querySelectorAll('colgroup').forEach(x => x.remove()); tb.insertAdjacentHTML('afterbegin', `<colgroup>${[19, 10.5, 11, 9, 11.5, 11, 9, 7.5, 5.5, 6].map(x => `<col style="width:${x}%">`).join('')}</colgroup>`);
    tb.tHead.rows[0].cells[2].firstChild.textContent = noCmp ? 'สัดส่วนยอดขาย' : 'ลดลง / เพิ่มขึ้น'; tb.tHead.rows[0].cells[4].firstChild.textContent = 'ยอดขาย' + (B.monthly ? 'รายเดือน' : 'รายวัน');
    $('cmp').textContent = noCmp ? '' : `เทียบ ${rng(R.cf, R.ct)} กับ ${rng(R.pf, R.pt)}`;
    $('ti').innerHTML = info('tbl', `${noCmp ? '' : `<b>แถบสี</b> ผลต่างของยอดขายเทียบ${PW} ขวาของเส้นกลาง = เพิ่มขึ้น · ซ้าย = ลดลง (นับถึง ${dLbl(R.ct)} วันที่ยอดเข้าครบ)<br>`}<b>กราฟเล็ก</b> แต่ละแถวใช้สเกลของตัวเอง${showPrev ? ' · เส้นประ = ' + PW : ''}<br><b>ค่า Ads</b> และ <b>% ค่า Ads</b> รายเพจนับเฉพาะ Ads Conversion ที่ยิงให้เพจนั้น<br><b>คนทัก</b> นับจาก Ads ทุกประเภทของเพจนั้น · LINE ไม่มี Ads จึงไม่มีตัวเลข<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน`);
    const n0 = v => v == null ? '' : Math.round(v), n1 = v => v == null ? '' : +v.toFixed(1);
    I.xpage = [['เพจ', `ยอดขาย ${from} ถึง ${to}`, ...(noCmp ? [] : [`ยอดขายถึง ${R.ct}`, `${PW} ${R.pf} ถึง ${R.pt}`, 'ผลต่าง']), 'ค่า Ads', '% ค่า Ads (แถวรวม = รวม PR)', 'คนทัก', 'ออเดอร์', 'AOV', 'ยกเลิก / คืน']]
      .concat(rows.map(r => [r.nm, n0(r.t.rev), ...(noCmp ? [] : [n0(r.cu), n0(r.pv), n0(r.d)]), n0(r.ads), n1(r.pct), n0(r.msg), r.t.ord, n0(r.t.aov || null), n0(r.t.cr)]),
        totPR ? [['PR (KOL / เพจอื่น)', '', ...(noCmp ? [] : ['', '', '']), n0(totPR), n1(pcPR), n0(msgP), '', '', '']] : [], [['รวม', n0(T.rev), ...(noCmp ? [] : [n0(cC.rev), n0(cP.rev), n0(cC.rev - cP.rev)]), n0(totAds + totPR), n1(pcAll), n0(nAll), T.ord, n0(T.aov || null), n0(T.cr)]]);
    if (window.trWarm) setTimeout(() => window.trWarm(root), 0);

    loadLists(I);

    // ----- ลูกค้า: นับหมายเลขไม่ซ้ำทั้งช่วง (ขึ้นทีหลัง ไม่บล็อกส่วนอื่น) -----
    const ck = [from, to, sub, R.ct, R.pf].join('|'), putC = ([n, nc, np]) => put('cust', n || rowsAll.length ? fmt(n) : '—', cmpD(nc, np, { none: noCmp, head: n, at: R.ct }));
    if (I.ck === ck && I.cust) putC(I.cust);
    else {
      put('cust', '…');
      if (I.ck !== ck || !I.cp) { I.ck = ck; I.cust = null; I.cp = Promise.all([fetchUniqueCustomers(from, to, CH, sub), noCmp ? null : fetchUniqueCustomers(R.cf, R.ct, CH, sub), noCmp ? null : fetchUniqueCustomers(R.pf, R.pt, CH, sub)]); }
      const cp = I.cp;
      cp.then(v => { if (I.cp === cp) I.cust = v; if (alive()) putC(v); }, e => { console.warn('customers', e.message); if (I.cp === cp) I.cp = null; if (alive()) put('cust', '—', '<span>โหลดไม่สำเร็จ</span>'); });
    }
  }

  window.FbHub = { shell, render };
})();
