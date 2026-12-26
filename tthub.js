// tthub.js — (2026-12-26) หน้าภาพรวม TikTok แบบใหม่ · โหลดหลัง sales.js และ hublists.js เสมอ (loadTtHubJs ใน dashboard.html)
//   กล่องบน: ยอดขาย + % ค่า Ads | กราฟยอดขายและค่า Ads · แถบตัวเลข · 3 กล่อง Live / วิดีโอ / การ์ดสินค้า (Impression → เข้าชมสินค้า → ออเดอร์)
//   ตารางยอดขายแยกบัญชีร้าน / ครีเอเตอร์ · Live แยกตามเวลาเริ่ม + รายการรอบ Live · Top 20 (hublists.js)
// มุมมอง (ปุ่มบนแถบด้านบน): order = ยอดขายจริง · tiktok = GMV ตามที่ TikTok นับ — โครงหน้าเดียวกัน ต่างที่แหล่งตัวเลข
// ที่มา: ยอดขาย / ออเดอร์รวม = mv_sales_daily (salesRows) · ค่า Ads รวม = mv_ad_spend_daily (adRawData) · แยกช่องทาง = RPC tt_channel_grid, tt_channel_ads · GMV = tt_gmv_view, tt_gmv_target_range
//   Impression / เข้าชม = tiktok_traffic_daily · รอบ Live = tiktok_lives_list
// ออเดอร์แยกช่องทาง: tt_channel_grid นับออเดอร์ตัวอย่างฟรี (0 บาท) ด้วย → หักออกจากบัญชีร้านด้วยจำนวนจาก salesRows (free_sample_orders) ผลรวมทุกแถวจึงเท่าออเดอร์ด้านบน
(function () {
  'use strict';
  const { esc, num, css, pct1, tS, tA, chipS, signed, buckets, series, sumOf, sumAds, tot, adsCapOf, mLbl, peakPlugin, injectCss: baseCss } = window._ovKit;
  const CH = 'TikTok', BL = '--ch-tiktok', OWN = 'deesaythailand', TRAFFIC_START = '2026-04-10', LIVE_START = '2026-04-09', API_START = '2026-10-01', GMV_START = '2026-01-01';
  const DASH = '<span class="ov-mute">—</span>', NOCHIP = '<span class="ui-chip">—</span>', NOADS = '<span class="ov-mute">ไม่มี Ads</span>', INSHOP = '<span class="ov-mute">รวมที่บัญชีร้าน</span>';
  const $ = id => document.getElementById('th-' + id), info = (id, h) => fbeInfoIcon('th-i-' + id, h);
  const S = window._ttHubState = window._ttHubState || { cmp: true, view: 'order', scope: 'own', lv: { k: 'gmv', d: -1, pg: 1, per: 6 } };
  const LS = window.HubLists({ ch: CH, pre: 'th', color: BL, state: S });
  const adPct = (rev, ads) => window.adPctOf(rev, ads), adChip = (c, p, tip) => window.adPctChip(c, p, tip).replace('▲ ', '+').replace('▼ ', '−');
  const rng = (a, b) => a === b ? dLbl(a) : `${dLbl(a)} – ${dLbl(b)}`, minD = (a, b) => a < b ? a : b, maxD = (a, b) => a > b ? a : b;
  const blank = (n, c) => Array.from({ length: n }, () => `<tr><td colspan="${c}">&nbsp;</td></tr>`).join('');
  const bkk = s => new Date(Date.parse(s) + 7 * 3600e3).toISOString();   // เวลาไทย
  const isGmv = () => S.view === 'tiktok';
  const TYP = [['live', 'Live'], ['video', 'วิดีโอ'], ['card', 'การ์ดสินค้า']], GRP = [['sel', 'บัญชีร้าน'], ['aff', 'ครีเอเตอร์']], KEYS = GRP.flatMap(([g]) => TYP.map(([t]) => g + '.' + t));
  const AD_KEY = { 'Live (บัญชีร้าน)': 'sel.live', 'คลิป (บัญชีร้าน)': 'sel.video', 'หน้าสินค้า': 'sel.card', 'คลิป (ครีเอเตอร์)': 'aff.video', 'Ads สร้างการรับรู้': 'aw' };
  const SLOTS = [[6, 9], [9, 12], [12, 15], [15, 18], [18, 21], [21, 6]], hh = h => String(h).padStart(2, '0') + ':00';

  function injectCss() {
    if (document.getElementById('th-css')) return;
    const st = document.createElement('style'); st.id = 'th-css';
    st.textContent = `
.th .ov2-big.s{font-size:40px;line-height:1.38}
.th .ov2-chart{height:236px}.th .ov-leg i.p{height:0}
.th .ov2-nums{grid-template-columns:repeat(var(--n,6),minmax(0,1fr))}.th-n{padding:14px 6px 14px 16px;border-left:1px solid var(--border);min-width:0}.th-n:first-child{border-left:0;padding:14px 0 14px 24px}.th-n>b{display:block;font-size:24px;line-height:1.35;white-space:nowrap}.th-n .ov2-d{min-height:40px;align-content:flex-start}
.th-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.th-b{padding:20px 24px 18px;min-width:0}.th-b>b{display:block;font-size:36px;font-weight:700;line-height:1.2;letter-spacing:-.01em;margin-top:6px}
.th-st{margin-top:16px;padding-top:16px;border-top:1px solid var(--border)}.th-st>div{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto 78px;align-items:baseline;padding:0 0 14px 22px;min-height:42px}.th-st>div.k{min-height:62px}.th-st>div.k:last-child{padding-bottom:0;min-height:48px;align-content:start}
.th-st i{position:absolute;left:0;top:7px;width:9px;height:9px;border-radius:50%;background:var(${BL});z-index:1}.th-st>div:not(:last-child)::before{content:"";position:absolute;left:4px;top:16px;bottom:-7px;width:1px;background:var(--text3);opacity:.6}
.th-st .l{font-size:14px;color:var(--text2)}.th-st b{font-size:18px;line-height:1.3}.th-st>div>span:not(.l){text-align:right}.th-st small{grid-column:1/-1;font-size:13px;line-height:1.5;color:var(--text2)}.th-st em{font-style:normal;color:var(--text3);margin-left:8px}
.th-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.th-2>section{min-width:0}.th-2>section>.ov2-th>h2{min-height:34px;display:flex;align-items:center}
.th-tb td{height:50px}.th-tb .n{font-size:14px;font-weight:500}.th-tb .v{font-size:15px;font-weight:600}.th-tb tr.grp td{height:62px;background:var(--bg3)}.th-tb tr.grp .n{font-size:15px;font-weight:700}.th-tb tr.grp .v{font-size:18px;font-weight:700}
.th-tb tr.grp .ui-chip:not(.up):not(.dn){background:var(--bg2)}.th-tb tr.ov2-tot .v{font-size:18px;font-weight:700}
.th-tb tr.sub td:first-child{padding-left:44px}.th-tb tr.sub td.z i{height:18px;margin-top:-9px;opacity:.6}
.th-lv{min-width:0}.th-lv td{height:44px}.th-lv tr.ov2-tot td{height:62px}.th-tb th{height:30px;vertical-align:middle}.th-tb th .ads-info-wrap{vertical-align:middle}.th-lv td:first-child{white-space:nowrap}.th-lv th button{border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer}.th-lv th button:hover,.th-lv th[aria-sort] button{color:var(--text)}
.th-hr{display:flex;align-items:center;gap:10px}.th-hr i{flex:none;height:10px;background:var(${BL})}.th-hr b{white-space:nowrap}.th-pg{padding:0 24px 14px;min-height:62px}.th-pg .btn{padding:6px 9px;justify-content:center;text-align:center}.th-pg>div>span{white-space:nowrap}.th-pg>div>label{white-space:nowrap}.th-pg>div>span:nth-last-of-type(1){display:none}
.th-lists .fh-b u{box-shadow:0 0 0 1.5px var(--bg2)}
.th.sk .th-n>b,.th.sk .th-b>b,.th.sk .ov2-big,.th.sk .ov2-onl b,.th.sk .th-st b,.th .wait{color:var(--text3);opacity:.5}
@media (max-width:1100px){.th .ov2-nums{grid-template-columns:repeat(3,minmax(0,1fr))}.th-3,.th-2{grid-template-columns:minmax(0,1fr)}}
@media (max-width:700px){.th .ov2-nums{grid-template-columns:repeat(2,minmax(0,1fr))}.th-lv{min-width:520px}}`;
    document.head.appendChild(st);
  }

  const NOFREE = '<b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน และตัวอย่างฟรี (0 บาท)', TT_NOTE = 'ตัวเลขที่ TikTok นับ <b>รวม</b>ออเดอร์ที่ยกเลิก / คืนภายหลัง · TikTok ส่งข้อมูลช้าราว 2 วัน';
  const TIP = {
    order: {
      rev: 'ยอดขาย TikTok ทุกช่องทาง ทั้งบัญชีร้านและครีเอเตอร์<br>' + NOFREE + ' · หักยอดลดหนี้ (CN) ตามบัญชีแล้ว<br>แหล่งเดียวกับทุกหน้า',
      pct: '<b>% ค่า Ads</b> = ค่า Ads ทั้งหมด ÷ ยอดขาย (ยิ่งต่ำยิ่งดี)<br><b>ROAS (Return on Ad Spend)</b> = ยอดขาย ÷ ค่า Ads<br><b>รวม</b> Ads สร้างการรับรู้ · นับถึงวันล่าสุดที่มีทั้งยอดขายและค่า Ads',
      ads: 'ค่า Ads TikTok ทุกบัญชี <b>รวม</b> GMV Max, Ads ปกติ และ Ads สร้างการรับรู้<br><b>ไม่รวม</b> Commission ครีเอเตอร์',
      ord: 'จำนวนออเดอร์ TikTok<br>' + NOFREE,
      aov: '<b>AOV (Average Order Value)</b> = ยอดขาย ÷ ออเดอร์<br>' + NOFREE,
      cv: '<b>% ค่า Ads Conversion</b> = ค่า Ads ที่มุ่งยอดขาย ÷ ยอดขาย (ยิ่งต่ำยิ่งดี)<br><b>ไม่รวม</b> Ads สร้างการรับรู้<br>ใช้ดูประสิทธิภาพของ Ads ที่มุ่งยอดขายโดยตรง',
      canc: 'ยอดออเดอร์ที่ยกเลิก / คืน<br>% = ยอดยกเลิก ÷ (ยอดขาย + ยอดยกเลิก)',
      free: 'ออเดอร์ TikTok ที่ยอดขาย 0 บาท เช่น ตัวอย่างสินค้าที่ส่งให้ครีเอเตอร์<br><b>ไม่รวม</b>ในยอดขาย ออเดอร์ และ AOV'
    },
    tiktok: {
      rev: '<b>GMV (Gross Merchandise Value)</b> ตรงกับ Seller Center<br>' + TT_NOTE, pct: '<b>% ค่า Ads</b> = ค่า Ads ÷ GMV ในช่วงวันเดียวกัน (ยิ่งต่ำยิ่งดี)<br><b>ROAS</b> = GMV ÷ ค่า Ads · <b>รวม</b> Ads สร้างการรับรู้',
      ads: 'ค่า Ads TikTok ทุกบัญชี นับถึงวันเดียวกับ GMV<br><b>รวม</b> Ads สร้างการรับรู้ · <b>ไม่รวม</b> Commission ครีเอเตอร์', ord: 'จำนวนคำสั่งซื้อ · ' + TT_NOTE, items: 'จำนวนชิ้น · ' + TT_NOTE,
      aov: 'GMV ÷ คำสั่งซื้อ · ' + TT_NOTE, ind: '<b>GMV โดยอ้อม</b> ยอดที่ลูกค้าซื้อหลังดู Live / วิดีโอ แต่ไม่ได้ซื้อจากคอนเทนต์นั้นโดยตรง<br><b>รวม</b>อยู่ใน GMV แล้ว'
    }
  };
  const TILES = { order: [['ads', 'ค่า Ads'], ['ord', 'ออเดอร์'], ['aov', 'AOV'], ['cv', '% ค่า Ads Conversion'], ['canc', 'ยกเลิก / คืน'], ['free', 'ตัวอย่างฟรี']], tiktok: [['ads', 'ค่า Ads'], ['ord', 'คำสั่งซื้อ'], ['items', 'สินค้าที่ขายได้'], ['aov', 'AOV'], ['ind', 'GMV โดยอ้อม']] };
  const TH = {
    order: { w: [16.8, 12.6, 16, 11, 11, 10.8, 10.8, 11], c: ['ช่องทาง', 'ยอดขาย / สัดส่วน', 'ลดลง / เพิ่มขึ้น', 'ผลต่าง', 'ค่า Ads', '% ค่า Ads', 'ออเดอร์', 'AOV'], i: { 'ค่า Ads': ['had', 'Ads ของ Live ทั้งหมดแสดงที่บัญชีร้าน <b>รวม</b>แคมเปญ Live ของครีเอเตอร์และ Presenter ซึ่งดูแยกได้ที่หน้า TikTok Ads'], '% ค่า Ads': ['hp', 'ค่า Ads ของช่องทาง ÷ ยอดขายของช่องทาง (ยิ่งต่ำยิ่งดี)<br><b>แถวรวม</b> นับ Ads สร้างการรับรู้ด้วย<br>นับถึงวันล่าสุดที่มีทั้งยอดขายและค่า Ads'], AOV: ['ha', TIP.order.aov] } },
    tiktok: { w: [13, 10.5, 12.5, 10.5, 11, 10, 9, 11.5, 12], c: ['แหล่งที่มา', 'เป้า', 'GMV / สัดส่วน', 'ผลต่าง', 'GMV โดยอ้อม', 'ค่า Ads', '% ค่า Ads', 'ยอดขายจาก Ads', '% ต่อยอดจาก Ads'], i: { 'เป้า': ['ht', 'ตั้งเป้าที่หน้าเป้าหมาย KPI แท็บ TikTok GMV<br><b>เลือกในเดือนเดียว</b> เป้าของเดือนนั้น (แผน + ยอดยกมา) · % = GMV ÷ เป้า นับ<b>เฉพาะ</b>ช่องทางที่ตั้งเป้าไว้<br><b>เลือกหลายเดือน</b> แผนรวมของช่วงนั้น นับถึงวันล่าสุดที่ TikTok ส่งข้อมูล<br><b>เขียว</b> ทันตามจำนวนวันที่ผ่านไป · <b>แดง</b> ช้ากว่าเกิน 10%'], 'GMV โดยอ้อม': ['hi', TIP.tiktok.ind], 'ค่า Ads': ['had', 'Ads ของ Live ทั้งหมดแสดงที่บัญชีร้าน <b>รวม</b>แคมเปญ Live ของครีเอเตอร์และ Presenter ซึ่งดูแยกได้ที่หน้า TikTok Ads'], '% ค่า Ads': ['hp', 'ค่า Ads ÷ GMV (ยิ่งต่ำยิ่งดี)'], 'ยอดขายจาก Ads': ['hr', 'ยอดขายที่ TikTok ระบุว่ามาจาก Ads นับตามเวลาที่สั่งซื้อ <b>รวม</b>ออเดอร์ที่ยกเลิก / คืนภายหลัง และนับยอดทั้งรอบ Live ที่มี Ads<br>จึง<b>มากกว่า</b> GMV ของช่องทางนั้นได้ ไม่ใช่ส่วนหนึ่งของ GMV'], '% ต่อยอดจาก Ads': ['hq', 'ค่า Ads ÷ ยอดขายจาก Ads<br><b>แถวรวมไม่รวม</b> Ads สร้างการรับรู้'] } }
  };
  const STEP = { im: ['Impression', 'จำนวนครั้งที่สินค้าถูกแสดงในช่องทางนี้ ตามที่ TikTok นับ<br><b>รวม</b>ทั้งบัญชีร้านและครีเอเตอร์ · มีข้อมูลตั้งแต่ 10 เม.ย. 69'], pv: ['เข้าชมสินค้า', 'จำนวนครั้งที่เปิดหน้าสินค้า ตามที่ TikTok นับ<br><b>% ของ Impression</b> = เข้าชมสินค้า ÷ Impression (CTR)'], ord: ['ออเดอร์', 'ออเดอร์จริงของช่องทางนี้<br>' + NOFREE + '<br><b>% ของการเข้าชม</b> = ออเดอร์ ÷ เข้าชมสินค้า<br>TikTok แบ่งช่องทางของการเข้าชมกับของออเดอร์คนละวิธี จึงใช้ดูแนวโน้มเทียบช่วงก่อน ไม่ใช่อัตราซื้อที่แท้จริง'], gmv: ['GMV ต่อการเข้าชม', 'GMV ÷ เข้าชมสินค้า<br>ใช้ GMV ที่ TikTok แบ่งช่องทางวิธีเดียวกับการเข้าชม จึง<b>ไม่เท่ากับ</b> GMV ด้านบน ÷ เข้าชมสินค้า'] };
  const steps = () => isGmv() ? ['im', 'pv', 'gmv'] : ['im', 'pv', 'ord'];

  function shell(root) {
    baseCss(); injectCss();
    if (root.querySelector('.th') && root._thView === S.view) return;
    root._thView = S.view; const g = isGmv(), v = S.view, T = TIP[v], H = TH[v], nm = g ? 'GMV' : 'ยอดขาย';
    if (root._th) Object.assign(root._th, { chart: root._th.chart && void root._th.chart.destroy(), lkey: null, D: null });
    root.innerHTML = `<div class="ov2 th sk">
      <section class="ov2-box" aria-label="ตัวเลขหลัก"><div class="ov2-top"><div class="ov2-l"><div><span class="ov2-lb">${nm}${info('rev', T.rev)}</span><b class="ov2-big" id="th-v-rev">—</b><span class="ov2-d" id="th-d-rev">&nbsp;</span></div>
        <div class="ov2-onl"><span class="ov2-lb">% ค่า Ads${info('pct', T.pct)}</span><b id="th-v-pct">—</b><span class="ov2-d" id="th-d-pct">&nbsp;</span></div></div>
        <div class="ov2-r"><div class="ov2-h"><h2>${nm}${g ? ' ' : ''}และค่า Ads<span id="th-g">รายวัน</span>${info('g', `<b>${nm}</b> ${g ? TT_NOTE : 'ไม่รวมออเดอร์ที่ยกเลิก / คืน'}<br><b>ค่า Ads</b> รวม Ads สร้างการรับรู้<br><b>เส้นประสีจาง</b> ช่วงก่อนหน้า · <b>เส้นประช่วงท้าย</b> วันที่ข้อมูลยังไม่ครบถ้วน`)}</h2><div class="ov-leg" id="th-leg"></div></div><div class="ov2-chart"><canvas id="th-c"></canvas></div></div></div>
        <div class="ov2-nums" style="--n:${TILES[v].length}">${TILES[v].map(([k, l]) => `<div class="th-n" id="th-n-${k}"><span class="ov2-lb">${l}${info(k, T[k])}</span><b id="th-v-${k}">—</b><span class="ov2-d" id="th-d-${k}">&nbsp;</span></div>`).join('')}</div></section>
      <div class="th-3">${TYP.map(([t, l]) => `<section class="ov2-box th-b" aria-label="${l}"><div class="ov2-h"><h2>${l}${info('b' + t, `${nm} ${l} <b>รวม</b>บัญชีร้านและครีเอเตอร์${g ? '<br>' + TT_NOTE : '<br>' + NOFREE + '<br>ยอดลดหนี้ (CN) ไม่ระบุช่องทาง จึงไม่ได้หักในกล่องนี้'}${!g && t !== 'live' ? '<br>ส่วนของบัญชีร้านเป็น<b>ค่าประมาณ</b> แบ่งระหว่างวิดีโอกับการ์ดสินค้าตามสัดส่วนที่ TikTok ให้รายวัน' : ''}`)}</h2><span class="ov2-sm" id="th-s-${t}">&nbsp;</span></div><b id="th-v-${t}">—</b><span class="ov2-d" id="th-d-${t}">&nbsp;</span>
        <div class="th-st">${steps().map(k => `<div${k === 'im' ? '' : ' class="k"'}><i></i><span class="l">${STEP[k][0]}${info(t + k, STEP[k][1])}</span><b id="th-v-${t}-${k}">—</b><span id="th-c-${t}-${k}"></span>${k === 'im' ? '' : `<small id="th-r-${t}-${k}">&nbsp;</small>`}</div>`).join('')}</div></section>`).join('')}</div>
      <section class="ov2-box"><div class="ov2-h ov2-th"><h2>${nm}${g ? ' ' : ''}แยกบัญชีร้าน / ครีเอเตอร์ <span id="th-ti"></span></h2><div class="ov2-h"><span class="ov2-sm" id="th-cmp"></span><button class="btn btn-ghost" type="button" data-thgo>รายละเอียด TikTok Ads</button><button class="btn btn-ghost" type="button" data-thx="ch"><i class="ui-ic ic-dl"></i> Export</button></div></div>
        <div class="ov2-wrap"><table class="ov2-tb th-tb" id="th-ch" data-no-sort data-no-page><colgroup>${H.w.map(x => `<col style="width:${x}%">`).join('')}</colgroup><thead><tr>${H.c.map(x => `<th><span>${x}</span>${H.i[x] ? info(H.i[x][0], H.i[x][1]) : ''}</th>`).join('')}</tr></thead><tbody>${blank(10, H.c.length)}</tbody></table></div></section>
      <div class="th-2"><section class="ov2-box"><div class="ov2-h ov2-th"><h2>Live บัญชีร้าน แยกตามเวลาเริ่ม${info('sl', '<b>GMV ต่อชั่วโมง</b> = GMV ของรอบที่เริ่มในช่วงเวลานั้น ÷ ชั่วโมงที่ Live ทั้งหมดของรอบเหล่านั้น<br>GMV ตามที่ TikTok นับต่อรอบ <b>รวม</b>ออเดอร์ที่ยกเลิก / คืนภายหลัง · <b>ไม่รวม</b> Live ของครีเอเตอร์ รอบที่กำลัง Live และรอบที่ไม่ทราบเวลาจบ<br>มีข้อมูลตั้งแต่ 9 เม.ย. 69')}</h2><span class="ov2-sm" id="th-slt">&nbsp;</span></div>
        <div class="ov2-wrap"><table class="ov2-tb th-lv" id="th-sl" data-no-sort data-no-page><colgroup><col style="width:23%"><col style="width:9%"><col style="width:12%"><col style="width:15%"><col><col style="width:16%"></colgroup><thead><tr><th>เวลาเริ่ม</th><th>รอบ</th><th>ชั่วโมง</th><th>GMV</th><th>GMV ต่อชั่วโมง</th><th>ผลต่าง</th></tr></thead><tbody>${blank(7, 6)}</tbody></table></div></section>
        <section class="ov2-box"><div class="ov2-h ov2-th"><h2>รายการรอบ Live${info('lv', 'รอบ Live ที่ขายสินค้าของร้าน ตามที่ TikTok นับ <b>รวม</b>ออเดอร์ที่ยกเลิก / คืนภายหลัง<br><b>ทุกบัญชี</b> รวม Live ของครีเอเตอร์ แสดงไม่เกิน 500 รอบที่ GMV สูงสุด<br>Export มีจำนวนชิ้น คลิกสินค้า CTR และผู้ติดตามใหม่ของแต่ละรอบ')}</h2><div class="ov2-h"><div class="toggle-group" id="th-scope"><button type="button" class="toggle-btn" data-ths="own">บัญชีร้าน</button><button type="button" class="toggle-btn" data-ths="all">ทุกบัญชี</button></div><button class="btn btn-ghost" type="button" data-thx="lv"><i class="ui-ic ic-dl"></i> Export</button></div></div>
        <div class="ov2-wrap"><table class="ov2-tb th-lv" id="th-lv" data-no-sort data-no-page><colgroup><col style="width:25%"><col style="width:11%"><col style="width:15%"><col style="width:22%"><col style="width:13%"><col style="width:14%"></colgroup><thead></thead><tbody>${blank(6, 6)}</tbody></table></div><div class="th-pg" id="thLvPager"></div></section></div>
      <div class="th-2 th-lists">${LS.box('promo')}${LS.box('prod')}</div></div>`;
    if (root._thBound) return; root._thBound = true;
    root.addEventListener('click', e => {
      if (e.target.closest('.ads-info-wrap')) return;
      const I = root._th, x = e.target.closest('[data-thx]'); if (x) { if (I) x.dataset.thx === 'ch' ? I.xch && window.HubLists.save(I.xch, isGmv() ? 'tiktok_gmv' : 'tiktok_channels') : exportLives(I); return; }
      if (e.target.closest('[data-thgo]')) { showPage('ttads', null, document.querySelector(`.nav-item[onclick*="'ttads'"]`)); return; }
      const c = e.target.closest('[data-ths]'); if (c) { if (S.scope !== c.dataset.ths) { S.scope = c.dataset.ths; S.lv.pg = 1; if (I) loadLives(I); } return; }
      const s = e.target.closest('[data-thlv]'); if (s) { const k = s.dataset.thlv, q = S.lv; Object.assign(q, { d: q.k === k ? -q.d : -1, k, pg: 1 }); drawLives(I); return; }
      LS.click(e, I);
    });
    root.addEventListener('change', e => { if (e.target.matches('[data-thcmp]')) { S.cmp = e.target.checked; drawChart(root._th); } });
  }

  // ===== โหลดข้อมูล: คำขอเดียวกันใช้ผลเดิม 10 นาที =====
  const memo = {};
  function rpc(name, a, limit) {
    const k = name + JSON.stringify(a), m = memo[k]; if (m && Date.now() - m.at < 10 * 60000) return m.p;
    const p = supaRpc(name, a, !limit).then(r => { if (r && r.message && r.code) throw new Error(r.message); return r; });
    memo[k] = { at: Date.now(), p }; p.catch(() => { if (memo[k] && memo[k].p === p) delete memo[k]; }); return p;
  }
  const range = (a, b) => ({ p_from: a, p_to: b });
  // ยอดขาย / ออเดอร์ (ไม่นับตัวอย่างฟรี) แยกช่องทาง
  async function grid(f, t) {
    // ก่อน / หลังวันเริ่มใช้ตัวเลขจาก TikTok โดยตรง แบ่งวิดีโอกับการ์ดคนละวิธี → คิดแยกช่วงแล้วบวกกัน
    if (f < API_START && t >= API_START) { const [a, b] = await Promise.all([grid(f, dayAdd(API_START, -1)), grid(API_START, t)]); Object.keys(b).forEach(k => { const q = a[k] || (a[k] = { r: 0, o: 0 }); q.r += b[k].r; q.o += b[k].o; q.est = q.est || b[k].est; }); return a; }
    const o = {}; (await rpc('tt_channel_grid', range(f, t)) || []).forEach(r => { o[r.grp + '.' + r.typ] = { r: num(r.revenue), o: num(r.orders), est: !!r.est }; });
    const g = k => o[k] || (o[k] = { r: 0, o: 0 }), free = sumOf(salesRows(f, t, CH), 'free_sample_orders'); KEYS.forEach(g);
    // ตัวอย่างฟรีอยู่ในกลุ่มการ์ดสินค้าของบัญชีร้าน · ช่วงที่ RPC แบ่งยอดระหว่างวิดีโอกับการ์ด = หักตามสัดส่วนเดียวกัน
    const v = g('sel.video'), c = g('sel.card'), pool = (c.est ? v.o : 0) + c.o, cut = Math.min(free, pool), a = c.est && pool ? Math.round(v.o * cut / pool) : 0;
    v.o -= a; c.o -= cut - a; return o;
  }
  const adsOf = async (f, t) => { const o = {}; (await rpc('tt_channel_ads', range(f, t)) || []).forEach(a => { const k = AD_KEY[a.label]; if (k) o[k] = { c: num(a.ad_cost), r: a.ad_rev == null ? null : num(a.ad_rev) }; }); return o; };
  const gmvOf = V => { const o = { 'sel.live': [V.sel_live_d, V.sel_live_i], 'sel.video': [V.sel_video_d, V.sel_video_i], 'sel.card': [V.sel_card], 'aff.live': [V.aff_live_d, V.aff_live_i], 'aff.video': [V.aff_video_d, V.aff_video_i], 'aff.card': [V.aff_card] }; return Object.fromEntries(KEYS.map(k => [k, { r: num(o[k][0]) + num(o[k][1]), ind: o[k].length > 1 ? num(o[k][1]) : null, o: 0 }])); };
  const traffic = (rows, f, t) => { const o = {}; TYP.forEach(([k]) => { o[k] = { im: 0, pv: 0, g: 0 }; }); (rows || []).forEach(r => { if (r.date >= f && r.date <= t) TYP.forEach(([k]) => { o[k].im += num(r['impr_' + k]); o[k].pv += num(r['pv_' + k]); o[k].g += num(r['gmv_' + k]); }); }); return o; };

  // ===== กราฟ =====
  function drawChart(I) {
    const C = I && I.ctx, cv = $('c'); if (!C || !cv || !window.Chart) return;
    if (I.chart) I.chart.destroy(); const old = cv.parentElement.querySelector(':scope > .ui-ctip'); if (old) old.remove();
    const lbl = C.B.list.map(b => C.B.monthly ? mLbl(b) : dLbl(b)), nm = isGmv() ? 'GMV' : 'ยอดขาย', ds = [], prev = C.prv && S.cmp, fade = c => /^#[0-9a-f]{6}$/i.test(c) ? c : null;
    [{ k: 'rev', n: nm, c: BL, d: C.cur.rev, p: C.prv && C.prv.rev, cap: C.capIdx }, { k: 'ads', n: 'ค่า Ads', c: '--red', d: C.cur.ads, p: C.prv && C.prv.ads, cap: C.capAds, inv: null }].forEach((l, i) => { const col = css(l.c), h = fade(col);
      ds.push({ label: l.n, data: l.d, borderColor: col, backgroundColor: i || !h ? 'transparent' : h + '14', fill: !i && !!h, borderWidth: 2.4, pointRadius: 0, pointHoverRadius: 4, pointHoverBackgroundColor: col, tension: 0, spanGaps: false, segment: { borderDash: c => c.p1DataIndex > l.cap ? [5, 5] : undefined }, _k: l.k, _inv: l.inv, order: i });
      if (prev && l.p) ds.push({ label: C.PW + ' · ' + l.n, data: l.p, borderColor: h ? h + '8C' : col, borderWidth: 1.3, borderDash: [3, 5], pointRadius: 0, pointHoverRadius: 3, tension: 0, _prev: true, _k: l.k, _prevTitles: C.PL.map(d => d ? C.PW + ' · ' + dLbl(d) : C.PW), order: i + 2 }); });
    // ป้ายวันที่ยอดสูงสุด (รายวัน · สูงกว่าค่าเฉลี่ยเกิน 20%)
    const peaks = [], d = C.cur.rev; if (!C.B.monthly && d.length >= 7) { const av = d.reduce((a, b) => a + (b || 0), 0) / d.length, i = d.reduce((b, v, j) => (v || 0) > (d[b] || 0) ? j : b, 0); if (d[i] > av * 1.2 && i <= C.capIdx) peaks.push({ i, a: lbl[i] + ' ' + fmt(d[i]), b: prev && C.prv.rev[i] != null ? C.PS + ' ' + fmt(C.prv.rev[i]) : '' }); }
    $('g').textContent = ' ' + (C.B.monthly ? 'รายเดือน' : C.one ? 'ย้อนหลัง 14 วัน' : 'รายวัน');
    $('leg').innerHTML = `<span><i style="background:var(${BL})"></i>${nm}</span><span><i style="background:var(--red)"></i>ค่า Ads</span>` + (C.prv ? `<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" data-thcmp ${S.cmp ? 'checked' : ''} style="accent-color:var(--accent);">เส้นประ = ${C.PW}</label>` : '');
    I.chart = new Chart(cv, { type: 'line', data: { labels: lbl, datasets: ds }, plugins: [peakPlugin], options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, animation: false, layout: { padding: { top: 22, right: 6 } },
      plugins: { legend: { display: false }, ovPeaks: { list: peaks }, tooltip: { itemSort: (a, b) => (b.raw || 0) - (a.raw || 0), callbacks: { title: it => { const i = it[0].dataIndex; return lbl[i] + (i > C.capIdx ? ' · ข้อมูลยังไม่ครบถ้วน' : ''); }, label: it => it.dataset.label.replace(C.PW + ' · ', '') + ': ' + (it.raw == null ? '—' : fmt(it.raw)) } } },
      scales: { x: { grid: { display: false }, ticks: { color: css('--text3'), font: { family: 'Sarabun', size: 12 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 10 } }, y: { beginAtZero: true, border: { display: false }, grid: { color: css('--grid') || 'rgba(127,127,127,.12)' }, ticks: { color: css('--text3'), font: { family: 'Sarabun', size: 12 }, maxTicksLimit: 5, callback: v => fmt(v) } } } } });
  }

  // ===== หน้า · o = { root, from, to, ads (แถวค่า Ads: date, ads, source), refresh (โหลดยอดขายใหม่ เมื่อยอดรวมไม่เท่าผลรวมช่องทาง) } =====
  function render(o) {
    shell(o.root);
    const { root, from, to } = o, I = root._th = root._th || {}, view = S.view, g = isGmv(), seq = I.seq = (I.seq || 0) + 1, alive = () => I.seq === seq && currentPage === 'tthub' && S.view === view;
    I.o = { from, to, sub: '' }; I.alive = alive; if (typeof ttViewMark === 'function') ttViewMark(view);
    const one = from === to, PR = getPrevPeriodRange(from, to), PM = !buckets(from, to).monthly && prevShiftN(from, to) === 1 ? 'เดือนก่อน' : 'ช่วงก่อน', PW = one && PR.from ? dLbl(PR.from) : PM, sameM = !one && PM === 'เดือนก่อน' && PR.from && PR.from.slice(0, 7) === PR.to.slice(0, 7);
    const PS = sameM ? MONTHS_TH[+PR.from.slice(5, 7) - 1] : PW, R = I.R = cmpRange(from, to, CH), noCmp = !!(R.none || R.noPrev);
    I.mNow = one ? dLbl(from) : 'ช่วงนี้'; I.mPrev = PW; noteSalesStatus('tthub', R, null);
    const none = () => `<span title="${esc(R.tip || '')}">${R.noPrev ? 'ไม่มีข้อมูล' + (one ? ' ' : '') + PW : 'รอข้อมูลเข้าครบ'}</span>`;
    const put = (k, v, d) => { const b = $('v-' + k); if (!b) return; b.textContent = v; b.classList.remove('wait'); if (k === 'rev') b.classList.toggle('s', String(v).length > 9); if (d !== undefined) $('d-' + k).innerHTML = d || '&nbsp;'; };
    // ป้ายเทียบ · ช่วงก่อนน้อยกว่า 10% ของช่วงนี้ = บอกค่าเดิมแทน % (เช่น จาก 32,764)
    const chip = (a, b, x = {}) => { const f = x.f || fmt; if (!(b > 0) || a == null) return NOCHIP; if (b < a * .1) return `<span class="ui-chip${x.neu ? '' : ' up'}" title="${esc(x.tip || R.tip)}">จาก ${f(b)}</span>`; const h = chipS((a - b) / b * 100, false, x.tip || R.tip); return x.neu ? h.replace(/ui-chip (up|dn)/, 'ui-chip ') : h; };
    const cmpD = (a, b, x = {}) => { const f = x.f || fmt; if (x.none) return none(); return `${chip(a, b, x)}<span>${x.at && x.head != null && f(x.head) !== f(a) ? `ถึง ${dLbl(x.at)} ${f(a)}<br>` : ''}${b > 0 ? `${PW} ${f(b)}` : ''}</span>`; };
    const pctD = (c, p, now, at, tip) => c != null && p != null ? `${adChip(c, p, tip)}<span>${now != null && c.toFixed(1) !== now.toFixed(1) ? `ถึง ${dLbl(at)} ${c.toFixed(1)}%<br>` : ''}${PW} ${p.toFixed(1)}%</span>` : noCmp ? none() : '';
    const fail = (e, what) => { console.warn('tthub ' + what, e); if (alive() && window.pageNote) window.pageNote('tthub', 'load-' + what, 'warn', `โหลดข้อมูล${what}ไม่สำเร็จ`, 'กดค้นหาอีกครั้ง'); return null; };
    const okN = what => { if (window.pageNote) window.pageNote('tthub', 'load-' + what, null); };
    const x = { o, I, from, to, one, PR, PW, PS, R, noCmp, none, put, chip, cmpD, pctD, fail, okN, alive };
    root.querySelector('.th').classList.remove('sk');
    // เปลี่ยนช่วง / มุมมอง: ตัวเลขชุดเก่าเป็นสีจางและ Export ไม่ได้จนกว่าชุดใหม่จะมา
    const key = from + '|' + to + '|' + view, late = [...(g ? ['rev', 'pct', 'ads', 'ord', 'items', 'aov', 'ind'] : ['cv']), ...TYP.flatMap(([t]) => [t, ...steps().map(k => t + '-' + k)])];
    if (I.key !== key) { I.key = key; I.xch = null; late.forEach(k => $('v-' + k).classList.add('wait')); ['ch', 'sl'].forEach(k => $(k).tBodies[0].classList.add('wait')); }
    (g ? viewGmv : viewOrder)(x).catch(e => { if (alive()) { fail(e, 'ช่องทาง'); I.xch = null; late.forEach(k => { if (!/-(im|pv)$/.test(k)) k.includes('-') ? put(k, '—') : put(k, '—', ''); }); TYP.forEach(([t]) => { $('s-' + t).textContent = ''; }); $('ch').tBodies[0].classList.remove('wait'); $('ch').tBodies[0].innerHTML = `<tr><td colspan="${TH[view].c.length}" class="empty">โหลดข้อมูลไม่สำเร็จ</td></tr>`; } });
    I.x = x; loadLives(I); LS.load(I);
  }
  const adsIn = (o, f, t) => (o.ads || []).filter(a => a.date >= f && a.date <= t);
  function prevAxis(x, B) { const PL = B.monthly || x.one || !x.PR.from || x.PR.from < SALES_DATA_START ? [] : prevDayList(x.from, x.to); return { PL, on: PL.some(Boolean), B: { monthly: false, list: PL.map((d, i) => d || '-' + i), key: r => r.date }, noDay: a => a.map((v, i) => PL[i] ? v : null) }; }

  // ----- มุมมองยอดขายจริง -----
  async function viewOrder(x) {
    const { o, I, from, to, one, PR, PW, PS, R, noCmp, put, cmpD, pctD, fail, okN, alive } = x, sr = (f, t) => salesRows(f, t, CH), T = tot(sr(from, to)), cC = tot(noCmp ? [] : sr(R.cf, R.ct)), cP = tot(noCmp ? [] : sr(R.pf, R.pt)), free = sumOf(sr(from, to), 'free_sample_orders');
    put('rev', fmt(T.rev), cmpD(cC.rev, cP.rev, { none: noCmp, head: T.rev, at: R.ct }));
    put('ord', fmt(T.ord), cmpD(cC.ord, cP.ord, { none: noCmp, head: T.ord, at: R.ct })); put('aov', T.aov ? fmt(T.aov) : '—', T.aov ? cmpD(cC.aov, cP.aov, { none: noCmp }) : '');
    put('canc', fmt(T.cr), `<span>${pct1(T.cpct)} ของยอดก่อนหักยกเลิก</span>`); put('free', fmt(free), '<span>ไม่รวมในยอดขาย</span>');
    // วันตัดยอดค่า Ads (กติกาเดียวกับหน้าภาพรวมช่องทางอื่น)
    const aIn = adsIn(o, from, to), A = sumAds(aIn), AC = adsCapOf(o.ads || [], to), capS = R.none ? dayAdd(from, -1) : R.ct, capC = AC.cap && AC.cap < capS ? AC.cap : capS, noneA = capC < from || !!R.noPrev, pA = noneA ? null : getPrevPeriodRange(from, capC), tipA = noneA ? '' : `เทียบ ${rng(from, capC)} กับ ${rng(pA.from, pA.to)}`;
    const aC = noneA ? 0 : sumAds(adsIn(o, from, capC)), aP = noneA ? 0 : sumAds(adsIn(o, pA.from, pA.to));
    put('ads', fmt(A), cmpD(aC, aP, { none: noneA, tip: tipA, neu: true, head: A, at: capC }));
    const byD = {}; sr(from, to).forEach(r => { (byD[r.date] = byD[r.date] || { date: r.date, rev: 0, ads: 0 }).rev += num(r.net_revenue); }); aIn.forEach(a => { (byD[a.date] = byD[a.date] || { date: a.date, rev: 0, ads: 0 }).ads += a.ads; });
    if (AC.cap) Object.values(byD).forEach(d => { if (d.date > AC.cap) d.partial = true; });
    const RC = window.roasCapOf(Object.values(byD)), capX = RC.cap || to, rX = RC.cap ? RC.rev : T.rev, aX = RC.cap ? RC.ads : A, pct = adPct(rX, aX), rv = (f, t) => sumOf(sr(f, t), 'net_revenue'), pc = noneA ? null : adPct(rv(from, capC), aC), pp = noneA ? null : adPct(rv(pA.from, pA.to), aP);
    put('pct', pct == null ? '—' : pct.toFixed(1) + '%', pct == null ? '<span>ไม่มีค่า Ads ในช่วงนี้</span>' : pctD(pc, pp, pct, capC, tipA) + `<span style="flex-basis:100%">ROAS ${(rX / aX).toFixed(2)}x</span>`);
    // กราฟ
    const CF = one ? dayAdd(to, -13) : from, B = buckets(CF, to), L = B.list.length, cur = series(sr(CF, to), B, adsIn(o, CF, to), capC, []), capIdx = !R.cut ? L : R.none ? (one ? L - 2 : -1) : B.monthly ? L - 2 : B.list.indexOf(R.ct), P = prevAxis(x, B);
    cur.rev = cur.rev.map((v, i) => !B.monthly && R.cut && i > capIdx && !(v > 0) ? null : v); if (AC.cap && !B.monthly) cur.ads = cur.ads.map((v, i) => B.list[i] > AC.cap ? null : v);
    let prv = null; if (P.on) { prv = series(sr(PR.from, PR.to), P.B, adsIn(o, PR.from, PR.to), PR.to, []); prv = { rev: P.noDay(prv.rev), ads: P.noDay(prv.ads) }; }
    I.ctx = { B, cur, prv, PL: P.PL, one, PW, PS, capIdx, capAds: B.monthly && AC.cap ? Math.min(capIdx, L - 2) : capIdx }; drawChart(I);
    if (window.trWarm) setTimeout(() => window.trWarm(o.root), 0);

    // แยกช่องทาง
    const softAds = p => p.catch(e => { fail(e, 'ค่า Ads'); return null; });
    const [gF, gC, gP, gX, gA, gB, aF, aXr, aCr, aPr, acc] = await Promise.all([grid(from, to), noCmp ? null : grid(from, R.ct), noCmp ? null : grid(R.pf, R.pt), grid(from, capX), noneA ? null : grid(from, capC), noneA ? null : grid(pA.from, pA.to),
      softAds(adsOf(from, to)), softAds(adsOf(from, capX)), noneA ? null : softAds(adsOf(from, capC)), noneA ? null : softAds(adsOf(pA.from, pA.to)), rpc('tt_awareness_accounts', range(from, to)).catch(() => null)]);
    if (!alive()) return; okN('ช่องทาง'); if (aF && aXr && (noneA || aCr && aPr)) okN('ค่า Ads');
    const sumR = Object.values(gF).reduce((s, v) => s + v.r, 0);
    // ยอดขายที่เก็บไว้ในเครื่องเก่ากว่าตารางช่องทาง → โหลดยอดขายใหม่ 1 ครั้ง แล้ววาดใหม่
    if (Math.abs(sumR - T.rev) > 1 && o.refresh && !((I.rf = I.rf || {})[I.key] > Date.now() - 5 * 60000)) { I.rf[I.key] = Date.now(); Object.keys(memo).forEach(k => { if (/^tt_channel/.test(k)) delete memo[k]; }); o.refresh(); return; }
    const aw = a => a && a.aw ? a.aw.c : 0, cv = (r, a, d) => a && d ? adPct(r, a - aw(d)) : null, cvN = aXr ? cv(rX, aX, aXr) : null;
    put('cv', cvN == null ? '—' : cvN.toFixed(1) + '%', cvN == null ? '' : pctD(noneA ? null : cv(rv(from, capC), aC, aCr), noneA ? null : cv(rv(pA.from, pA.to), aP, aPr), cvN, capC, tipA));
    const val = (G, ks, f = 'r') => G ? ks.reduce((s, k) => s + (G[k] ? G[k][f] || 0 : 0), 0) : 0, ad = (a, ks) => a && ks.some(k => a[k] && a[k].c > 0) ? ks.reduce((s, k) => s + (a[k] ? a[k].c : 0), 0) : null;
    const mk = (nm, ks, cls) => { const r = { nm, cls, k: ks.length === 1 ? ks[0] : '', v: val(gF, ks), c: val(gC, ks), p: val(gP, ks), o: val(gF, ks, 'o'), oc: val(gC, ks, 'o'), op: val(gP, ks, 'o'), ad: ad(aF, ks), adC: ad(aCr, ks), adP: ad(aPr, ks) };
      r.d = r.c - r.p; r.pct = adPct(val(gX, ks), ad(aXr, ks) || 0); r.pc = noneA ? null : adPct(val(gA, ks), r.adC || 0); r.pp = noneA ? null : adPct(val(gB, ks), r.adP || 0); return r; };
    TYP.forEach(([t]) => { const r = mk('', ['sel.' + t, 'aff.' + t]); put(t, fmt(r.v), cmpD(r.c, r.p, { none: noCmp, head: r.v, at: R.ct })); $('s-' + t).textContent = T.rev ? pct1(r.v / T.rev) + ' ของยอดขาย' : ''; put(t + '-ord', fmt(r.o)); $(`c-${t}-ord`).innerHTML = noCmp ? '' : x.chip(r.oc, r.op); });
    traffics(x, async (f, t) => { const G = await grid(f, t); return Object.fromEntries(TYP.map(([k]) => [k, G['sel.' + k].o + G['aff.' + k].o])); });
    drawTable(x, GRP.flatMap(([q, l]) => [mk(l, TYP.map(([t]) => q + '.' + t), 'grp'), ...TYP.map(([t, n]) => mk(n, [q + '.' + t], 'sub')).sort((a, b) => b.v - a.v)]), { T, cC, cP, A, pct, pc, pp, aC, aP, noneA, tipA, aw: aF ? { c: aw(aF), cc: aw(aCr), p: aw(aPr), pct: adPct(rX, aw(aXr)), pp: noneA ? null : adPct(rv(pA.from, pA.to), aw(aPr)) } : null, cn: gF['cn.cn'] ? gF['cn.cn'].r : 0, cnd: (gC && gC['cn.cn'] ? gC['cn.cn'].r : 0) - (gP && gP['cn.cn'] ? gP['cn.cn'].r : 0), acc: Array.isArray(acc) ? acc : [], est: gF['sel.card'].est });
  }

  // Impression → เข้าชมสินค้า → ขั้นสุดท้าย (ออเดอร์ หรือ GMV) · last(from, to) = ตัวเลขขั้นสุดท้ายของแต่ละช่องทางในช่วงนั้น
  async function traffics(x, last, capG) {
    const { from, to, PW, PS, R, chip, fail, okN, alive } = x, k3 = steps()[2], st = (t, k, v, c, r) => { x.put(t + '-' + k, v); if (c !== undefined) $(`c-${t}-${k}`).innerHTML = c; if (r !== undefined) $(`r-${t}-${k}`).innerHTML = r || '&nbsp;'; };
    try {
      const rows = to < TRAFFIC_START ? [] : (await rpc('tiktok_traffic_daily', range(from, to)) || []).filter(r => TYP.some(([k]) => num(r['impr_' + k]) > 0)), lastT = rows.reduce((m, r) => maxD(m, r.date), ''), f = maxD(from, TRAFFIC_START);
      if (!lastT) { if (alive()) TYP.forEach(([t]) => { st(t, 'im', '—', NOCHIP); st(t, 'pv', '—', NOCHIP, to < TRAFFIC_START ? 'มีข้อมูลตั้งแต่ 10 เม.ย. 69' : 'ยังไม่มีข้อมูลในช่วงนี้'); if (k3 === 'gmv') st(t, 'gmv', '—', NOCHIP, ''); else $(`r-${t}-ord`).innerHTML = '&nbsp;'; }); return; }
      const cap = [lastT, R.none ? lastT : R.ct, capG || lastT].reduce(minD), p = getPrevPeriodRange(from, cap), hasP = from >= TRAFFIC_START && p.from >= TRAFFIC_START && !R.none && cap >= from;
      const [prow, n, np] = await Promise.all([hasP ? rpc('tiktok_traffic_daily', range(p.from, p.to)) : null, last && cap >= f ? last(f, cap) : null, last && hasP ? last(p.from, p.to) : null]); if (!alive()) return; okN('Impression');
      const C = traffic(rows, f, cap), F = capG ? C : traffic(rows, f, to), since = f > from ? ' · ตั้งแต่ ' + dLbl(f) : '', P = hasP ? traffic(prow, p.from, p.to) : null, tip = hasP ? `เทียบ ${rng(from, cap)} กับ ${rng(p.from, p.to)}` : '', pq = (a, b, d) => b > 0 ? (a / b * 100).toFixed(d) + '%' : null;
      TYP.forEach(([t]) => { const ctr = pq(C[t].pv, C[t].im, 2), ctrP = P && pq(P[t].pv, P[t].im, 2), em = v => v ? `<em>${PS} ${v}</em>` : '';
        st(t, 'im', fmt(F[t].im), P ? chip(C[t].im, P[t].im, { tip }) : ''); st(t, 'pv', fmt(F[t].pv), P ? chip(C[t].pv, P[t].pv, { tip }) : '', ctr ? `${ctr} ของ Impression${since}${em(ctrP)}` : '');
        if (k3 === 'ord') { const a = n && pq(n[t], C[t].pv, 1), b = P && np && pq(np[t], P[t].pv, 1); $(`r-${t}-ord`).innerHTML = a ? `${a} ของการเข้าชม${em(b)}` : '&nbsp;'; }
        else { const a = C[t].pv && C[t].g ? C[t].g / C[t].pv : null, b = P && P[t].pv && P[t].g ? P[t].g / P[t].pv : null, f2 = v => v.toFixed(2); st(t, 'gmv', a == null ? '—' : f2(a), a != null && b != null ? chip(a, b, { tip, f: f2 }) : NOCHIP, b != null ? `<em style="margin:0">${PS} ${f2(b)}</em>` : ''); } });
    } catch (e) { fail(e, 'Impression'); if (alive()) TYP.forEach(([t]) => { st(t, 'im', '—', ''); st(t, 'pv', '—', '', ''); if (k3 === 'gmv') st(t, 'gmv', '—', '', ''); else $(`r-${t}-ord`).innerHTML = '&nbsp;'; }); }
  }

  // ----- ตารางแยกบัญชีร้าน / ครีเอเตอร์ (ยอดขายจริง) -----
  function drawTable(x, rows, m) {
    const { I, from, to, PW, PS, R, noCmp, chip } = x, { T, cC, cP, noneA, tipA } = m, tr2 = $('ch');
    const mx = Math.max(0, ...rows.map(r => r.d)), mn = Math.max(0, ...rows.map(r => -r.d)), sp = Math.max(1, mx + mn), z = noCmp ? 4 : mn / sp * 86 + 7, vm = Math.max(1, ...rows.map(r => r.v)), Z = `--z:${z.toFixed(2)}%;--c:var(${BL})`;
    const bar = r => `<td class="z" style="${Z}">${noCmp ? `<i style="left:4%;width:${(Math.max(0, r.v) / vm * 92).toFixed(2)}%"></i>` : r.d ? `<i style="left:${(r.d > 0 ? z : z + r.d / sp * 86).toFixed(2)}%;width:max(2px,${(Math.abs(r.d) / sp * 86).toFixed(2)}%)"></i>` : ''}</td>`;
    const adT = r => r.ad == null ? `<td>${m.aw ? r.k === 'aff.live' ? INSHOP : NOADS : DASH}</td><td>${DASH}</td>` : `<td><b>${fmt(r.ad)}</b><br>${noneA ? '' : chip(r.adC, r.adP, { neu: true, tip: tipA })}</td><td>${r.pct == null ? DASH : `<b data-tip="ROAS ${(100 / r.pct).toFixed(2)}x">${r.pct.toFixed(1)}%</b><br>${r.pc != null && r.pp != null ? adChip(r.pc, r.pp, `${tipA} · ${PW} ${r.pp.toFixed(1)}%`) : ''}`}</td>`;
    const aov = (r, o, p, q) => `${o ? fmt(r / o) : DASH}${!noCmp && q ? `<small>${`${PS} ${fmt(p / q)}`}</small>` : ''}`;
    const line = r => `<tr class="${r.cls}"><td><span class="n">${r.nm}</span></td><td><b class="v">${fmt(r.v)}</b><small>${pct1(T.rev ? r.v / T.rev : 0)}</small></td>${bar(r)}<td>${noCmp ? DASH : `<b>${signed(r.d)}</b><br>${chip(r.c, r.p)}`}</td>${adT(r)}<td>${fmt(r.o)}<br>${noCmp ? '' : chip(r.oc, r.op)}</td><td>${aov(r.v, r.o, r.p, r.op)}</td></tr>`;
    const acc = m.acc.filter(a => +a.cost), cn = Math.abs(m.cn) > .5 || Math.abs(m.cnd) > .5;
    const awR = m.aw && m.aw.c > 0 ? `<tr><td><span class="n">Ads สร้างการรับรู้</span>${info('aw', `Ads ที่มุ่งการเข้าถึง / การรับชม / Brand <b>ไม่ผูก</b>กับยอดขายของช่องทางใด จึงแยกแถว<br>% = ค่า Ads แถวนี้ ÷ ยอดขายรวม${acc.length ? '<br>' + acc.map(a => `<b>${esc(a.account)}</b> ${fmt(num(a.cost))}`).join('<br>') : ''}`)}</td><td>${DASH}</td><td class="z" style="${Z}"></td><td>${DASH}</td><td><b>${fmt(m.aw.c)}</b><br>${noneA ? '' : chip(m.aw.cc, m.aw.p, { neu: true, tip: tipA })}</td><td>${m.aw.pct == null ? DASH : m.aw.pct.toFixed(1) + '%'}${m.aw.pp != null ? `<small>${`${PS} ${m.aw.pp.toFixed(1)}%`}</small>` : ''}</td><td>${DASH}</td><td>${DASH}</td></tr>` : '';
    const cnR = cn ? `<tr><td><span class="n">ลดหนี้ (CN)</span>${info('cn', 'ยอดลดหนี้ตามบัญชีที่ไม่ระบุช่องทาง หักออกจากยอดขายแล้ว')}</td><td><b class="v">${m.cn < 0 ? '−' : ''}${fmt(Math.abs(m.cn))}</b></td><td class="z" style="${Z}"></td><td>${noCmp ? DASH : `<b>${signed(m.cnd)}</b>`}</td><td>${DASH}</td><td>${DASH}</td><td>${DASH}</td><td>${DASH}</td></tr>` : '';
    tr2.tBodies[0].classList.remove('wait'); tr2.tBodies[0].innerHTML = !T.rev && !m.A && !rows.some(r => r.v || r.p) ? `<tr><td colspan="8" class="empty">ไม่มียอดขายในช่วงนี้</td></tr>` : rows.map(line).join('') + awR + cnR + `<tr class="ov2-tot total"><td>รวม TikTok</td><td><b class="v">${tS(T.rev, CH, from, to, '')}</b></td><td class="z" style="${Z}"></td><td>${noCmp ? DASH : `${signed(cC.rev - cP.rev)}<br>${chip(cC.rev, cP.rev)}`}</td><td>${m.A ? tA(m.A, CH, from, to) : DASH}<br>${noneA ? '' : chip(m.aC, m.aP, { neu: true, tip: tipA })}</td><td>${m.pct == null ? DASH : m.pct.toFixed(1) + '%'}<br>${m.pc != null && m.pp != null ? adChip(m.pc, m.pp, tipA) : ''}</td><td>${tS(T.ord, CH, from, to, '', 'orders')}<br>${noCmp ? '' : chip(cC.ord, cP.ord)}</td><td>${T.aov ? fmt(T.aov) : DASH}${!noCmp && cP.aov ? `<small>${`${PS} ${fmt(cP.aov)}`}</small>` : ''}</td></tr>`;
    tr2.tHead.rows[0].cells[2].firstChild.textContent = noCmp ? 'สัดส่วนยอดขาย' : 'ลดลง / เพิ่มขึ้น'; $('cmp').textContent = noCmp ? '' : `เทียบ ${rng(R.cf, R.ct)} กับ ${rng(R.pf, R.pt)}`;
    $('ti').innerHTML = info('tbl', `<b>ครีเอเตอร์</b> ออเดอร์ที่จ่าย Commission ให้ครีเอเตอร์ · <b>บัญชีร้าน</b> ออเดอร์ที่เหลือทั้งหมด<br>${noCmp ? '' : `<b>แถบสี</b> ผลต่างของยอดขายเทียบ ${PW} ขวาของเส้นกลาง = เพิ่มขึ้น · ซ้าย = ลดลง (นับถึง ${dLbl(R.ct)} วันที่ยอดเข้าครบ)<br>`}${m.est ? '<b>วิดีโอ</b> และ <b>การ์ดสินค้า</b> ของบัญชีร้านเป็น<b>ค่าประมาณ</b> แบ่งตามสัดส่วนที่ TikTok ให้รายวัน ยอดรวมบัญชีร้านเป็นยอดจริง<br>' : ''}${NOFREE}`);
    const n0 = v => v == null ? '' : Math.round(v), n1 = v => v == null ? '' : +v.toFixed(1); let grp = '';
    I.xch = [['กลุ่ม', 'ช่องทาง', `ยอดขาย ${from} ถึง ${to}`, ...(noCmp ? [] : [`ยอดขายถึง ${R.ct}`, `${PW} ${R.pf} ถึง ${R.pt}`, 'ผลต่าง']), 'ค่า Ads', '% ค่า Ads', 'ออเดอร์', 'AOV']].concat(rows.map(r => { if (r.cls === 'grp') grp = r.nm; return [grp, r.cls === 'grp' ? 'รวม' : r.nm, n0(r.v), ...(noCmp ? [] : [n0(r.c), n0(r.p), n0(r.d)]), n0(r.ad), n1(r.pct), r.o, r.o ? n0(r.v / r.o) : '']; }),
      m.aw && m.aw.c > 0 ? [['Ads สร้างการรับรู้', '', '', ...(noCmp ? [] : ['', '', '']), n0(m.aw.c), n1(m.aw.pct), '', '']] : [], cn ? [['ลดหนี้ (CN)', '', n0(m.cn), ...(noCmp ? [] : ['', '', n0(m.cnd)]), '', '', '', '']] : [], [['รวม TikTok', '', n0(T.rev), ...(noCmp ? [] : [n0(cC.rev), n0(cP.rev), n0(cC.rev - cP.rev)]), n0(m.A), n1(m.pct), T.ord, n0(T.aov)]]);
  }

  // ----- มุมมอง GMV ตาม TikTok: ทุกตัวเลขนับถึงวันล่าสุดที่ TikTok ส่งข้อมูล -----
  async function viewGmv(x) {
    const { o, I, from, to, one, PR, PW, PS, put, cmpD, pctD, chip, fail, okN, alive } = x, CF = one ? dayAdd(to, -13) : from;
    const [V, W, tg] = await Promise.all([rpc('tt_gmv_view', range(from, to)), one ? rpc('tt_gmv_view', range(CF, to)) : null, rpc('tt_gmv_target_range', range(from, to)).catch(() => null)]); if (!alive()) return;
    const cap = V && V.latest_date ? minD(V.latest_date, to) : to, has = cap >= from && num(V.gmv) > 0, p = has ? getPrevPeriodRange(from, cap) : null, noP = !has || !p.from || p.from < GMV_START;
    const soft = q => q.catch(e => { fail(e, 'ค่า Ads'); return null; });
    const [Vp, Vd, aF, aP, acc] = await Promise.all([noP ? null : rpc('tt_gmv_view', range(p.from, p.to)), noP || one ? null : rpc('tt_gmv_view', range(PR.from, PR.to)), has ? soft(adsOf(from, cap)) : null, noP ? null : soft(adsOf(p.from, p.to)), has ? rpc('tt_awareness_accounts', range(from, cap)).catch(() => null) : null]); if (!alive()) return; okN('ช่องทาง'); if (aF && (noP || aP)) okN('ค่า Ads');
    const G = gmvOf(V || {}), Q = Vp ? gmvOf(Vp) : null, gv = num(V && V.gmv), gp = Vp ? num(Vp.gmv) : 0, tip = noP ? '' : `เทียบ ${rng(from, cap)} กับ ${rng(p.from, p.to)}`, sumA = a => a ? Object.values(a).reduce((s, v) => s + v.c, 0) : 0, A = sumA(aF), Ap = sumA(aP), n = (k, u) => num(u && u[k]);
    const nd = '<span>ไม่มีข้อมูล' + (one ? ' ' : '') + PW + '</span>', D = (a, b, q = {}) => noP ? nd : cmpD(a, b, { ...q, tip }), pc = adPct(gv, A), pp = noP ? null : adPct(gp, Ap);
    put('rev', has ? fmt(gv) : '—', has ? D(gv, gp) + (cap < to ? `<span style="flex-basis:100%">ข้อมูลถึง ${dLbl(cap)}</span>` : '') : '<span>ยังไม่มีข้อมูลในช่วงนี้</span>'); put('pct', pc == null ? '—' : pc.toFixed(1) + '%', pc == null ? '' : pctD(pc, pp, pc, cap, tip) + `<span style="flex-basis:100%">ROAS ${(gv / A).toFixed(2)}x</span>`);
    put('ads', aF ? fmt(A) : '—', aF ? D(A, Ap, { neu: true }) : ''); const pd = (k, v, q) => has ? put(k, fmt(v), D(v, q)) : put(k, '—', ''); pd('ord', n('orders', V), n('orders', Vp)); pd('items', n('items', V), n('items', Vp));
    const av = u => n('orders', u) ? num(u.gmv) / n('orders', u) : 0, ind = g2 => KEYS.reduce((s, k) => s + (g2 && g2[k].ind || 0), 0); pd('aov', av(V), av(Vp)); pd('ind', ind(G), ind(Q));
    // กราฟ
    const B = buckets(CF, to), P = prevAxis(x, B), rows = u => ((u && u.daily) || []).map(d => ({ date: d.d, net_revenue: d.gmv, channel: CH })), ax = { ...B, key: B.key }, cur = series(rows(W || V), ax, adsIn(o, CF, cap), cap, []), cut = a => a.map((v, i) => !B.monthly && B.list[i] > cap ? null : v);
    cur.rev = cut(cur.rev); cur.ads = cut(cur.ads); let prv = null; if (P.on && Vd) { const s = series(rows(Vd), P.B, adsIn(o, PR.from, PR.to), PR.to, []); prv = { rev: P.noDay(s.rev), ads: P.noDay(s.ads) }; }
    I.ctx = { B, cur, prv, PL: P.PL, one, PW, PS, capIdx: B.monthly && cap < to ? B.list.length - 2 : B.list.length, capAds: B.monthly && cap < to ? B.list.length - 2 : B.list.length }; drawChart(I);
    TYP.forEach(([t]) => { const ks = ['sel.' + t, 'aff.' + t], v = ks.reduce((s, k) => s + G[k].r, 0), q = Q ? ks.reduce((s, k) => s + Q[k].r, 0) : 0; pd(t, v, q); $('s-' + t).textContent = gv ? pct1(v / gv) + ' ของ GMV' : ''; });
    traffics(x, null, has ? cap : null);
    // เป้า: เดือนเดียวตั้งแต่วันที่ 1 = เทียบตามวันที่ผ่านไป · หลายเดือน = แผนรวมถึงวันล่าสุด
    const TT = (tg && tg.t) || {}, month = !tg || tg.mode === 'month', dim = tg ? +tg.days_in_month || 30 : 30, full = month && from.slice(8) === '01' && from.slice(0, 7) === to.slice(0, 7), pace = !month ? 1 : !full || !has ? 0 : Math.min(+cap.slice(8), dim) / dim, tk = { 'aff': +TT.aff || 0, 'sel.live': +TT.sel_live || 0, 'sel.video': +TT.sel_video || 0, 'sel.card': +TT.sel_card || 0 }, tSel = tk['sel.live'] + tk['sel.video'] + tk['sel.card'], vSel = TYP.reduce((a, [t]) => a + (tk['sel.' + t] ? G['sel.' + t].r : 0), 0), vAff = tk.aff ? TYP.reduce((a, [t]) => a + G['aff.' + t].r, 0) : 0;
    const only = TYP.filter(([t]) => tk['sel.' + t]).map(([, l]) => l), tc = (t, v, l) => { if (!(t > 0)) return DASH; const r = v / t; return fmt(t) + (pace > 0 ? `<br><span class="ui-chip ${r >= pace ? 'up' : r < pace * .9 ? 'dn' : ''}" title="ควรได้ ${(pace * 100).toFixed(1)}% ณ ${dLbl(cap)}">${l ? l + ' ' : ''}${(r * 100).toFixed(1)}%</span>` : ''); };
    const row = (nm, ks, cls, t) => { const s = (g2, f) => g2 ? ks.reduce((a, k) => a + (g2[k] ? g2[k][f] || 0 : 0), 0) : 0, hasAd = aF && ks.some(k => aF[k] && aF[k].c > 0), v = s(G, 'r'), q = s(Q, 'r'); return { nm, cls, k: ks.length === 1 ? ks[0] : '', t, v, tv: cls === 'grp' && ks[0].startsWith('sel') ? vSel : v, q, ind: ks.some(k => G[k].ind != null) ? s(G, 'ind') : null, ad: hasAd ? s(aF, 'c') : null, adP: s(aP, 'c'), ar: hasAd ? s(aF, 'r') : null }; };
    const R2 = GRP.flatMap(([q, l]) => [row(l, TYP.map(([t]) => q + '.' + t), 'grp', q === 'aff' ? tk.aff : tSel), ...TYP.map(([t, nm]) => row(nm, [q + '.' + t], 'sub', tk[q + '.' + t] || 0)).sort((a, b) => b.v - a.v)]), awC = aF && aF.aw ? aF.aw.c : 0, awP = aP && aP.aw ? aP.aw.c : 0, tAll = tk.aff + tSel, arT = aF ? Object.values(aF).reduce((s, v) => s + (v.r || 0), 0) : 0;
    const adC = (a, q, v, vq, k) => a == null ? `<td>${aF ? k === 'aff.live' ? INSHOP : NOADS : DASH}</td><td>${DASH}</td>` : `<td><b>${fmt(a)}</b><br>${noP ? '' : chip(a, q, { neu: true, tip })}</td><td>${adPct(v, a) == null ? DASH : `<b data-tip="ROAS ${(v / a).toFixed(2)}x">${adPct(v, a).toFixed(1)}%</b><br>${!noP && adPct(vq, q) != null ? adChip(adPct(v, a), adPct(vq, q), tip) : ''}`}</td>`;
    const tl = r => `<tr class="${r.cls}"><td><span class="n">${r.nm}</span></td><td>${tc(r.t, r.tv, r.cls === 'grp' && r.v !== r.tv && only.length === 1 ? only[0] : '')}</td><td><b class="v">${fmt(r.v)}</b><small>${pct1(gv ? r.v / gv : 0)}</small></td><td>${noP ? DASH : `<b>${signed(r.v - r.q)}</b><br>${chip(r.v, r.q, { tip })}`}</td><td>${r.ind == null ? DASH : fmt(r.ind)}</td>${adC(r.ad, r.adP, r.v, r.q, r.k)}<td>${r.ar ? fmt(r.ar) : DASH}</td><td>${r.ar ? (r.ad / r.ar * 100).toFixed(1) + '%' : DASH}</td></tr>`;
    const ac = (Array.isArray(acc) ? acc : []).filter(a => +a.cost), awR = awC > 0 ? `<tr><td><span class="n">Ads สร้างการรับรู้</span>${info('aw', `Ads ที่มุ่งการเข้าถึง / การรับชม / Brand <b>ไม่ผูก</b>กับยอดขายของช่องทางใด จึงแยกแถว<br>% = ค่า Ads แถวนี้ ÷ GMV รวม${ac.length ? '<br>' + ac.map(a => `<b>${esc(a.account)}</b> ${fmt(num(a.cost))}`).join('<br>') : ''}`)}</td><td>${DASH}</td><td>${DASH}</td><td>${DASH}</td><td>${DASH}</td>${adC(awC, awP, gv, gp)}<td>${DASH}</td><td>${DASH}</td></tr>` : '';
    $('ch').tBodies[0].classList.remove('wait'); $('ch').tBodies[0].innerHTML = !has ? `<tr><td colspan="9" class="empty">ยังไม่มีข้อมูล GMV ในช่วงนี้</td></tr>` : R2.map(tl).join('') + awR + `<tr class="ov2-tot total"><td>รวม TikTok</td><td>${tc(tAll, vSel + vAff)}</td><td><b class="v">${fmt(gv)}</b></td><td>${noP ? DASH : `${signed(gv - gp)}<br>${chip(gv, gp, { tip })}`}</td><td>${fmt(ind(G))}</td>${adC(aF ? A : null, Ap, gv, gp)}<td>${arT ? fmt(arT) : DASH}</td><td>${arT ? ((A - awC) / arT * 100).toFixed(1) + '%' : DASH}</td></tr>`;
    $('cmp').textContent = tip; $('ti').innerHTML = info('tbl', `ตรงกับ Seller Center ส่วนรายละเอียด GMV ตามแหล่งที่มาของคำสั่งซื้อ<br><b>ครีเอเตอร์</b> = Affiliate · <b>บัญชีร้าน</b> = ผู้ขาย<br>${TT_NOTE}<br>ไม่นำไปรวมกับยอดขายช่องทางอื่น`);
    const n0 = v => v == null ? '' : Math.round(v), n1 = v => v == null ? '' : +v.toFixed(1); let grp = '';
    I.xch = !has ? null : [['กลุ่ม', 'แหล่งที่มา', 'เป้า', `GMV ${from} ถึง ${cap}`, noP ? PW : `${PW} ${p.from} ถึง ${p.to}`, 'GMV โดยอ้อม', 'ค่า Ads', '% ค่า Ads', 'ยอดขายจาก Ads', '% ต่อยอดจาก Ads']].concat(R2.map(r => { if (r.cls === 'grp') grp = r.nm; return [grp, r.cls === 'grp' ? 'รวม' : r.nm, n0(r.t || null), n0(r.v), noP ? '' : n0(r.q), n0(r.ind), n0(r.ad), n1(adPct(r.v, r.ad || 0)), n0(r.ar), r.ar ? n1(r.ad / r.ar * 100) : '']; }), awC > 0 ? [['Ads สร้างการรับรู้', '', '', '', '', '', n0(awC), n1(adPct(gv, awC)), '', '']] : [], [['รวม TikTok', '', n0(tAll || null), n0(gv), noP ? '' : n0(gp), n0(ind(G)), n0(A), n1(pc), n0(arT), arT ? n1((A - awC) / arT * 100) : '']]);
  }

  // ===== Live =====
  const okMin = r => r.minutes >= 1 && r.minutes <= 2880, perH = r => okMin(r) ? num(r.gmv) / r.minutes * 60 : null;
  // ไม่มีเวลาจบ: รอบใน 48 ชั่วโมงล่าสุด = กำลัง Live · รอบเก่า = ไม่ทราบเวลาจบ
  const minTxt = r => num(r.minutes) === 0 && r.minutes != null ? '&lt; 1' : Date.now() - Date.parse(r.start_time) < 48 * 3600e3 ? '<span class="ov-mute">กำลัง Live</span>' : '<span class="ov-mute" title="ไม่ทราบเวลาจบ">—</span>';
  async function loadLives(I) {
    const x = I.x, { from, to, R, alive } = x, scope = S.scope, lp = (f, t, own) => t < LIVE_START ? Promise.resolve([]) : rpc('tiktok_lives_list', { ...range(f, t), p_user: own ? OWN : null, p_limit: own ? 100000 : 500 });
    document.querySelectorAll('#th-scope [data-ths]').forEach(b => { b.classList.toggle('active', b.dataset.ths === scope); b.setAttribute('aria-pressed', b.dataset.ths === scope); });
    const lk = from + '|' + to + '|' + scope; if (I.lvk !== lk) { I.lvk = lk; I.lives = null; $('lv').tBodies[0].classList.add('wait'); }
    const hasP = !x.noCmp && from >= LIVE_START && R.pf >= LIVE_START;
    lp(from, to, scope === 'own').then(r => { if (!alive() || S.scope !== scope) return; I.lives = (r || []).map(v => ({ ...v, at: bkk(v.start_time) })); drawLives(I); }, e => { x.fail(e, 'รอบ Live'); if (alive() && S.scope === scope) { I.lives = null; I.lvk = null; $('lv').tBodies[0].classList.remove('wait'); $('lv').tBodies[0].innerHTML = '<tr><td colspan="6" class="empty">โหลดข้อมูลไม่สำเร็จ</td></tr>'; $('lv').tHead.innerHTML = ''; document.getElementById('thLvPager').innerHTML = ''; } });
    try {
      const [a, b] = await Promise.all([lp(from, to, true), hasP ? lp(R.pf, R.pt, true) : null]); if (!alive()) return; x.okN('รอบ Live');
      const agg = (rows, lim) => { const o = SLOTS.map(() => ({ n: 0, m: 0, g: 0 })); (rows || []).filter(okMin).forEach(r => { const t = bkk(r.start_time), h = +t.slice(11, 13); if (lim && t.slice(0, 10) > lim) return; const i = SLOTS.findIndex(([f, e]) => f < e ? h >= f && h < e : h >= f || h < e), s = o[i]; s.n++; s.m += num(r.minutes); s.g += num(r.gmv); }); return o; };
      const F = agg(a), C = agg(a, R.ct), P = b ? agg(b) : null, add = o => o.reduce((s, v) => ({ n: s.n + v.n, m: s.m + v.m, g: s.g + v.g }), { n: 0, m: 0, g: 0 }), ph = s => s.m ? s.g / s.m * 60 : 0, mx = Math.max(1, ...F.map(ph)), T = add(F), ch = (c, p) => P && p.m && c.m ? x.chip(ph(c), ph(p), { tip: `${R.tip || ''} · ${x.PW} ${fmt(ph(p))} (${p.n} รอบ)` }) : NOCHIP, hr = m => fmt(Math.round(m / 60)), hrT = fmt(F.reduce((a, v) => a + Math.round(v.m / 60), 0));
      $('slt').textContent = T.n ? `${fmt(T.n)} รอบ ${hrT} ชั่วโมง` : '';
      $('sl').tBodies[0].classList.remove('wait'); $('sl').tBodies[0].innerHTML = !T.n ? `<tr><td colspan="6" class="empty">${to < LIVE_START ? 'มีข้อมูลตั้งแต่ 9 เม.ย. 69' : 'ไม่มีรอบ Live ในช่วงนี้'}</td></tr>` : F.map((s, i) => `<tr><td>${hh(SLOTS[i][0])}–${hh(SLOTS[i][1])}</td>${s.n ? `<td>${fmt(s.n)}</td><td>${hr(s.m)}</td><td>${fmt(s.g)}</td><td><span class="th-hr"><i style="width:${(ph(s) / mx * 58).toFixed(1)}%"></i><b>${fmt(ph(s))}</b></span></td><td>${ch(C[i], P && P[i])}</td>` : `<td>${DASH}</td><td>${DASH}</td><td>${DASH}</td><td>${DASH}</td><td>${NOCHIP}</td>`}</tr>`).join('') + `<tr class="ov2-tot total"><td>รวม</td><td>${fmt(T.n)}</td><td>${hrT}</td><td>${fmt(T.g)}</td><td>${fmt(ph(T))}</td><td>${ch(add(C), P && add(P))}</td></tr>`;
    } catch (e) { x.fail(e, 'รอบ Live'); if (alive()) { $('sl').tBodies[0].classList.remove('wait'); $('slt').textContent = ''; } if (alive()) $('sl').tBodies[0].innerHTML = '<tr><td colspan="6" class="empty">โหลดข้อมูลไม่สำเร็จ</td></tr>'; }
  }
  const LV = { t: ['เวลาเริ่ม', r => r.at], min: ['นาที', r => okMin(r) ? num(r.minutes) : null], gmv: ['GMV', r => num(r.gmv)], ph: ['GMV ต่อชั่วโมง', perH], cust: ['ผู้ซื้อ', r => num(r.customers)], view: ['ผู้ชม', r => num(r.viewers)] };
  const when = a => `${dLbl(a.slice(0, 10))} <span class="ov-mute">${a.slice(11, 16)}</span>`;
  function livesSorted(I) { const q = S.lv, f = LV[q.k][1]; return I.lives.slice().sort((a, b) => { const x = f(a), y = f(b); if (x == null || y == null) return (x == null) - (y == null); return (x < y ? -1 : x > y ? 1 : 0) * q.d || (a.at < b.at ? 1 : -1); }); }
  function drawLives(I) {
    if (!I || !I.lives) return; const q = S.lv, rows = livesSorted(I), pages = Math.max(1, Math.ceil(rows.length / q.per)), T = $('lv'); q.pg = Math.min(Math.max(1, q.pg), pages);
    T.tHead.innerHTML = `<tr>${Object.entries(LV).map(([k, [l]]) => `<th${q.k === k ? ` aria-sort="${q.d > 0 ? 'ascending' : 'descending'}"` : ''}><button type="button" data-thlv="${k}">${l} ${q.k === k ? (q.d > 0 ? '▲' : '▼') : '⇅'}</button></th>`).join('')}</tr>`;
    const page = rows.slice((q.pg - 1) * q.per, q.pg * q.per), n = v => v == null ? DASH : fmt(num(v));
    T.tBodies[0].classList.remove('wait'); T.tBodies[0].innerHTML = page.map(r => `<tr><td${r.title ? ` title="${esc(r.title)}"` : ''}>${when(r.at)}${S.scope === 'all' ? `<small>@${esc(r.username)}</small>` : ''}</td><td>${okMin(r) ? fmt(r.minutes) : minTxt(r)}</td><td><b>${fmt(num(r.gmv))}</b></td><td>${perH(r) == null ? DASH : fmt(perH(r))}</td><td>${n(r.customers)}</td><td>${n(r.viewers)}</td></tr>`).join('') || `<tr><td colspan="6" class="empty">${I.o.to < LIVE_START ? 'มีข้อมูลตั้งแต่ 9 เม.ย. 69' : 'ไม่มีรอบ Live ในช่วงนี้'}</td></tr>`;
    const el = document.getElementById('thLvPager'); renderPagerHtml('thLvPager', q.pg, pages, 'thGoLive'); if (pages <= 1) el.innerHTML = '';
    const se = el.querySelector('select'); if (se) { se.insertAdjacentHTML('afterbegin', '<option value="6">6</option>'); se.removeAttribute('onchange'); se.value = String(q.per); se.onchange = () => { q.per = +se.value || 6; q.pg = 1; drawLives(I); }; }
  }
  window.thGoLive = p => { const r = document.getElementById('tthub-ov'), I = r && r._th; if (I) { S.lv.pg = p; drawLives(I); } };
  function exportLives(I) {
    if (!I.lives) return;
    window.HubLists.save([['วันที่เริ่ม', 'เวลา', 'บัญชี', 'นาที', 'GMV', 'GMV ต่อชั่วโมง', 'ผู้ซื้อ', 'ชิ้น', 'ผู้ชม', 'คลิกสินค้า', 'CTR %', 'คลิกแล้วสั่งซื้อ %', 'ดูเฉลี่ย (วินาที)', 'ผู้ติดตามใหม่']].concat(livesSorted(I).map(r => [r.at.slice(0, 10), r.at.slice(11, 16), r.username, okMin(r) ? r.minutes : '', Math.round(num(r.gmv)), perH(r) == null ? '' : Math.round(perH(r)), r.customers, r.items_sold, r.viewers, r.product_clicks, r.ctr, r.click_to_order, r.avg_watch_s, r.new_followers].map(v => v == null ? '' : v))), 'tiktok_lives');
  }

  window.TtHub = { shell, render, setView: v => { S.view = v === 'tiktok' ? 'tiktok' : 'order'; } };
})();
