// sales.js — (2026-12-24) หน้าภาพรวมยอดขาย แบบใหม่ (renderOverviewPage): กล่องยอดรวม + กราฟ และตารางเดียวต่อช่องทาง มีแถบผลต่าง + กราฟเล็ก · หน้าภาพรวมรายช่องทางเหมือนเดิม
// sales.js — (2026-11-05) หน้าภาพรวมรายช่องทาง: วางโครงหน้า (แผงตัวเลข / กราฟ / ตาราง) ทันทีที่เปิดหน้า ก่อนรอข้อมูล + ตารางตอนโหลดสูงเท่าครั้งก่อน (จำไว้ในเครื่อง) — กันหน้าเด้ง
// sales.js — (2026-11-02) หน้าตาแบบ C: แผงตัวเลขขอบไล่สี · ป้ายเทียบ ui-chip + ค่าช่วงก่อน · กล่องลอย · แถวรวมล่างสุดเส้นเข้ม · แผงตัวเลขตอนโหลดสูงเท่าของจริง (กันหน้าเด้ง)
// sales.js — (2026-10-21 b) หน้าภาพรวมรายช่องทาง: กลับเป็นกราฟบน ตารางล่าง (ยกเลิกวางคู่กัน)
// sales.js — (2026-10-21 a) Facebook: การ์ด / กราฟ / แถวรวม "ค่า Ads" = Conversion + PR (เท่าหน้า Facebook Ads และหน้าแรก) · ROAS คิดจาก Conversion เท่านั้น · PR แยกแถวในตาราง
// sales.js — (2026-10-20 a) หน้าภาพรวมรายช่องทาง: กราฟแนวโน้ม (ซ้าย) + ตารางแยกเพจ / ร้าน / ช่องทาง (ขวา) วางคู่กันใน .ov-row
// sales.js — (2026-10-19 c) แถวย่อย: ไม่มีเส้นคั่น · พื้นเทาอ่อนทั้งกลุ่ม · เส้นนำสายบาง ๆ แบบผังต้นไม้
// (2026-10-19) ตัวเลขในตารางไม่มีเส้นประแล้ว · แถวย่อยไม่มีพื้นสี (แถบสีช่องทางด้านซ้าย) · ช่วงก่อน 1 ม.ค. 69 ไม่เทียบ
// (2026-10-18) แม่แบบ 1 "ภาพรวมยอดขาย" (รวมหน้าแยกตาม Channel เข้ามาแล้ว) · อ้างอิง Shopee Seller Centre + Facebook Ads Manager
// โหลดจาก dashboard.html (loadSalesJs) · ใช้ตัวช่วยกลางของ dashboard: ensureSalesSummary / salesRows / ensureSalesDone / cmpRange / cancelPending / noteSalesStatus
// ตัวเลขทุกตัวมาจากตารางสรุปยอดขาย (mv_sales_daily ผ่าน sales_summary) แหล่งเดียวกับหน้าแรกและทุกหน้า · ลูกค้านับเฉพาะ Facebook (fb_customers_series / unique_customers)
// (2026-10-18 b) ใช้กับหน้าภาพรวมรายช่องทางด้วย (Facebook / TikTok / Shopee / Lazada — o.hub = true):
//   แผงตัวเลขเพิ่ม ค่า Ads + ROAS · กราฟสลับ "แยกเพจ / ร้าน" · ตารางรายเพจ / ร้าน พร้อมค่า Ads + ROAS
//   ค่า Ads = mv_ad_spend_daily (adRawData ใน dashboard) แหล่งเดียวกับหน้า Ad Performance · แยกเพจ / ร้านตาม sub_channel ชื่อเดียวกับยอดขาย
(function () {
  'use strict';
  const M = {
    rev: { k: 'rev', name: 'ยอดขาย', c: '--accent', tip: 'ยอดขายทุกช่องทาง <b>รวม</b>ตัวแทน / Modern Trade<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน และ CN<br>ป้ายเทียบนับรวมทุกช่องทางเหมือนกัน · แหล่งเดียวกับทุกหน้า (ตารางสรุปยอดขาย)' },
    ord: { k: 'ord', name: 'ออเดอร์', c: '--blue', tip: 'จำนวนออเดอร์ทุกช่องทาง <b>รวม</b>ตัวแทน / Modern Trade<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน และออเดอร์ 0 บาท (เช่น สินค้าสำหรับรีวิว)' },
    aov: { k: 'aov', name: 'AOV', c: '--purple', tip: '<b>AOV (Average Order Value)</b> ยอดขาย ÷ ออเดอร์<br><b>ไม่รวม</b> ตัวแทน / Modern Trade เพราะสั่งซื้อเป็นล็อตใหญ่ และออเดอร์ 0 บาท (เช่น สินค้าสำหรับรีวิว)' },
    cust: { k: 'cust', name: 'ลูกค้า Facebook', c: '--cyan', tip: 'จำนวนหมายเลขโทรศัพท์ที่ไม่ซ้ำ นับเฉพาะ Facebook / Line<br><b>ไม่รวม</b> TikTok / Shopee / Lazada (ไม่เปิดเผยหมายเลขโทรศัพท์) และตัวแทน / Modern Trade' },
    msg: { k: 'msg', name: 'คนทักจาก Meta', c: '--purple', tip: '<b>คนทักจาก Meta</b> จำนวนคนที่เริ่มคุยจาก Ads (Meta นับ) รวมทุกประเภท Ads<br>ตัวเลขเดียวกับการ์ด "ทักแชท" ในหน้า Facebook Ads<br><b>บาท / การทัก</b> = ค่า Ads Facebook ทั้งหมด ÷ จำนวนคนทัก<br>เลือกดูเฉพาะเพจ = ไม่แสดง (ดูรายเพจได้ที่หน้า Facebook Ads)' },
    ads: { k: 'ads', name: 'ค่า Ads', c: '--red', tip: '' },
    roas: { k: 'roas', name: '% ค่า Ads', c: '--green', tip: '<b>% ค่า Ads</b> = ค่า Ads ÷ ยอดขาย (ยิ่งต่ำยิ่งดี) · ตัวเล็กข้าง ๆ คือ <b>ROAS (Return on Ad Spend)</b> = ยอดขาย ÷ ค่า Ads<br><b>ไม่รวม</b> ค่า Ads ที่ไม่ได้ขายของโดยตรง (Facebook PR / KOL)<br>ตัวเลขและเส้นในกราฟนับถึงวันล่าสุดที่ทั้งยอดขายและค่า Ads เข้าครบ' },
    canc: { k: 'canc', name: 'ยกเลิก / คืน', c: '--orange', tip: 'ยอดออเดอร์ที่ยกเลิก / คืน<br><b>ไม่รวม</b> ตัวแทน / Modern Trade<br>% = ยอดยกเลิก ÷ (ยอดขาย + ยอดยกเลิก)<br>Shopee / Lazada: ยอดยกเลิกของเดือนที่ยังไม่ปิด อ้างอิงไฟล์ปิดเดือนของฝ่ายบัญชี' }
  };
  const metList = o => o.hub ? (o.ch === 'Facebook' ? [M.rev, M.ord, M.msg, M.aov, M.ads, M.roas, M.canc, M.cust] : [M.rev, M.ord, M.aov, M.ads, M.roas, M.canc])   /* (2026-11-18) Facebook: คนทักจาก Meta ต่อจากออเดอร์ (ติ๊กดูกราฟได้) · ลูกค้า Facebook ไว้ท้ายสุด */ : [M.rev, M.ord, M.aov, M.cust, M.canc];
  const tipOf = (o, m) => !o.hub ? m.tip
    : m.k === 'rev' ? `ยอดขาย ${esc(o.ch)} ทุก${o.ch === 'Facebook' ? 'เพจขาย' : 'ร้าน'}<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน และ CN${o.ch === 'Facebook' ? ' · เพจที่ไม่ใช่ยอดขาย Deesay (ตัวแทน / Modern Trade / เคลม / รีวิว / ใช้ภายใน / เพจ Fasai)' : ''} · แหล่งเดียวกับทุกหน้า (ตารางสรุปยอดขาย)`   /* (2026-12-08) บอกเพจที่ไม่นับ */
    : m.k === 'ads' ? (o.adsTip || 'ค่า Ads ของช่องทางนี้').replace(/\n/g, '<br>') + '<br>% = ค่า Ads ÷ ยอดขาย'
    : m.k === 'aov' ? '<b>AOV (Average Order Value)</b> ยอดขาย ÷ ออเดอร์<br><b>ไม่รวม</b> ออเดอร์ 0 บาท (เช่น สินค้าสำหรับรีวิว)'
    : m.k === 'ord' ? 'จำนวนออเดอร์<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน และออเดอร์ 0 บาท (เช่น สินค้าสำหรับรีวิว)' : m.tip;
  const CH_ORDER = ['TikTok', 'Shopee', 'Facebook', 'ตัวแทน', 'Modern Trade', 'Lazada'];
  const CH_VAR = { TikTok: '--ch-tiktok', Shopee: '--ch-shopee', Facebook: '--ch-facebook', Lazada: '--ch-lazada', 'ตัวแทน': '--ch-dealer', 'Modern Trade': '--ch-mt' };
  const SUB_PAL = ['--accent', '--blue', '--purple', '--cyan', '--green', '--orange', '--pink'];   // สีเพจ / ร้าน (ตรงกันทั้งกราฟและตาราง) · เกิน 7 = รวมเป็น "อื่น ๆ"
  const NOSUB = '(ไม่ระบุ)';
  // สถานะของแต่ละหน้าแยกกัน (ตัวเลขที่เลือก / มุมมองกราฟ / แถวที่กาง)
  const ST = window._ovStates = window._ovStates || {};
  if (window._ovState && !ST.overview) ST.overview = window._ovState;
  const stateOf = o => ST[o.page] = ST[o.page] || { sel: o.hub ? { rev: true, ads: true } : { rev: true, ord: true }, mode: 'metric', cmp: true, open: {} };
  const css = v => getComputedStyle(document.body).getPropertyValue(v).trim() || '#999';
  const num = v => parseFloat(v) || 0;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pct1 = v => (v * 100).toFixed(1) + '%';
  // (2026-11-05) ความสูงแผงตัวเลข (t) และตารางรายเพจ / ร้าน (w · 0 = ไม่มีตาราง เช่น TikTok ร้านเดียว) ครั้งล่าสุด จำไว้ในเครื่อง
  //   โครงตอนโหลดสูงเท่าของจริง ส่วนด้านล่างจึงไม่กระโดด · ยังไม่เคยเปิด = ค่าประมาณของช่องทางนั้น (จอ 1440)
  const LAY_KEY = 'ovLayout_v1';
  const layMem = (() => { try { return JSON.parse(localStorage.getItem(LAY_KEY) || '{}') || {}; } catch (e) { return {}; } })();
  const LAY_DEF = { Facebook: { t: 148, n: 11 }, Shopee: { t: 116, n: 2 }, Lazada: { t: 139, n: 2 }, TikTok: { t: 137, n: 0 } };   // n = จำนวนแถวไม่รวมแถวรวม
  const ROW_H = 45, HEAD_H = 35;   // ความสูงแถว / หัวตาราง (px)
  const layGet = o => { const v = layMem[o.page]; if (v && typeof v === 'object') return v;
    const d = LAY_DEF[o.ch]; return d ? { t: d.t, w: d.n ? HEAD_H + (d.n + 1) * ROW_H : 0 } : null; };
  const laySet = (o, t, w) => { const v = { t: Math.round(t), w: Math.round(w) }, c = layMem[o.page];
    if (c && c.t === v.t && c.w === v.w) return; layMem[o.page] = v; try { localStorage.setItem(LAY_KEY, JSON.stringify(layMem)); } catch (e) {} };
  const roasTxt = (rev, ads) => window.adPctHtml(rev, ads);   // (2026-11-18) % ค่า Ads ตัวหลัก + ROAS ตัวเล็ก
  // (2026-12-11) ชื่อเพจ Facebook จริงแทนชื่อ Sub-channel จากไฟล์ออเดอร์ (window.subLabel ใน dashboard.html) · ค่าที่ใช้กรอง / กดดูที่มายังเป็นชื่อเดิม
  const subLbl = (ch, s) => ch === 'Facebook' && window.subLabel ? window.subLabel(s) : s;
  // (2026-11-02) ป้ายเทียบแบบเดียวกับหน้าแรก: เขียว = ดีขึ้น · แดง = แย่ลง · เทา = เปลี่ยนไม่ถึง 3% · inv = ยิ่งมากยิ่งไม่ดี (ค่า Ads)
  // (2026-11-18) ตัวเลขยอดขาย / ออเดอร์ / ค่า Ads ในตาราง กดดูที่มาได้ (แผงกลาง traceSales / traceAds ของ dashboard.html)
  const tS = (v, ch, from, to, sub, mode) => v ? `<span class="pl-trace" data-tsales="${esc(ch || '')}|${from}|${to}||${esc(sub || '')}${mode ? '|' + mode : ''}">${fmt(v)}</span>` : fmt(v);
  const tA = (v, ch, from, to) => v ? `<span class="pl-trace" data-tads="${esc(ch)}|${from}|${to}">${fmt(v)}</span>` : fmt(v);
  const chipOf = (v, inv, tip) => `<span class="ui-chip ${Math.abs(v) < 3 ? '' : ((v > 0) !== !!inv ? 'up' : 'dn')}"${tip ? ` title="${esc(tip)}"` : ''}>${+v.toFixed(1) > 0 ? '▲ ' : +v.toFixed(1) < 0 ? '▼ ' : ''}${Math.abs(v).toFixed(1)}%</span>`;   // (2026-12-15) ▲▼ แบบเดียวกับหน้า Ads (เดิม + / −)
  // id ของชิ้นส่วนในหน้า: หน้าภาพรวมยอดขายใช้ id เดิม · หน้าภาพรวมรายช่องทางเติมชื่อหน้าข้างหน้า (กัน id ซ้ำกันข้ามหน้า)
  const idOf = (o, s) => o.page === 'overview' ? s : o.page + '-' + s;
  const $ = (o, s) => document.getElementById(idOf(o, s));

  function injectCss() {
    if (document.getElementById('ov-css')) return;
    const st = document.createElement('style'); st.id = 'ov-css';
    st.textContent = `
.ov{display:flex;flex-direction:column;gap:16px}
.ov .ui-metrics{grid-template-columns:repeat(auto-fit,minmax(170px,1fr));border:1.5px solid transparent;background:var(--hero,var(--bg2)) padding-box,var(--hero-line,var(--border)) border-box;box-shadow:var(--sh,none);border-radius:14px;overflow:visible}
.ov .ui-metrics .ui-metric{background:transparent;box-shadow:1px 0 0 var(--border);padding:14px 18px 15px}
body.light-theme .ov .ui-metrics .ui-metric{box-shadow:1px 0 0 #EDF0F4}
.ov .ui-metrics .ui-metric:last-child{box-shadow:none;border-radius:0 12px 12px 0}.ov .ui-metrics .ui-metric:first-child{border-radius:12px 0 0 12px}.ov .ui-metrics .ui-metric:first-child::before{border-top-left-radius:12px}
.ov .ui-metrics .ui-metric:hover{background:color-mix(in srgb,var(--bg3) 55%,transparent)}
.ov .ui-metrics .ui-metric-v{font-size:clamp(22px,2vw,30px)}
.ov .ui-metric-d{display:flex;align-items:center;gap:4px 8px;flex-wrap:wrap;margin-top:6px;font-size:13px;color:var(--text3)}
.ov-sk .ui-metric-v{color:var(--text3);opacity:.5}
.ov .ui-metric-d .badge-up,.ov .ui-metric-d .badge-down{font-size:12px;font-weight:600}
.ov-card{background:var(--bg2);border:1px solid var(--panel-line,var(--border));border-radius:var(--r-md,12px);padding:16px 18px;box-shadow:var(--sh,none)}
.ov-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px;margin-bottom:10px}
.ov-head h2{margin:0;font-size:16px;font-weight:700}
.ov-seg{display:inline-flex;padding:3px;border-radius:9px;background:var(--bg3);border:1px solid var(--border)}
.ov-seg button{border:0;border-radius:7px;padding:6px 12px;font:inherit;font-size:13px;cursor:pointer;background:transparent;color:var(--text3)}
.ov-seg button[aria-pressed="true"]{background:var(--bg2);color:var(--text);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.2)}
.ov-seg button[hidden]{display:none}
.ov[data-mode="channel"] .ui-metric.is-on::before{transform:scaleX(0)}
.ov[data-mode="channel"] .ui-metric.is-on .ui-tick{background:transparent;border-color:var(--text3)}
.ov-leg{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;font-size:12px;color:var(--text2)}
.ov-leg i{display:inline-block;width:16px;height:3px;border-radius:2px;margin-right:6px;vertical-align:middle}
.ov-chart{position:relative;height:280px}
.ov-row{display:flex;flex-direction:column;gap:16px}   /* (2026-10-21 b) กราฟบน ตารางล่าง */
.ov-row>.ov-card{min-width:0}
.ov-tbl{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;min-width:860px}
.ov-tbl th{font-size:12px;font-weight:500;color:var(--text3);text-align:right;padding:8px 12px;border-bottom:1px solid var(--border);white-space:nowrap}
.ov-tbl th:first-child,.ov-tbl td:first-child{text-align:left}
.ov-tbl td{padding:10px 12px;text-align:right;border-bottom:1px solid var(--row-border,var(--border));white-space:nowrap}
.ov-tbl tr.ov-tot td{font-weight:700;background:transparent;box-shadow:inset 0 2px 0 var(--tot-line,var(--border));border-bottom:0;padding-top:12px;padding-bottom:12px}
.ov-tbl tr.ov-cv td{font-weight:600;color:var(--text2);box-shadow:inset 0 1px 0 var(--border);border-bottom:0}
.ov-tbl tr.ov-sub td{background:color-mix(in srgb,var(--bg3) 55%,var(--bg2));font-size:13px;color:var(--text2);border-bottom:0;padding-top:7px;padding-bottom:7px}
.ov-tbl tr.ov-sub td:first-child{position:relative;padding-left:62px;max-width:380px;overflow:hidden;text-overflow:ellipsis}
.ov-tbl tr.ov-sub td:first-child::before{content:"";position:absolute;left:37px;top:0;bottom:0;width:1px;background:var(--border)}
.ov-tbl tr.ov-sub.ov-last td:first-child::before{bottom:50%}
.ov-tbl tr.ov-sub td:first-child::after{content:"";position:absolute;left:37px;top:50%;width:12px;height:1px;background:var(--border)}
.ov-tbl tr.ov-sub.ov-last td{border-bottom:1px solid var(--border);padding-bottom:9px}
.ov-tbl tr.ov-open td{border-bottom-color:transparent}
.ov-ch{display:inline-flex;align-items:center;gap:8px;border:0;background:none;padding:0;color:var(--text);font:inherit;font-weight:600;cursor:pointer}
.ov-ch[disabled]{cursor:default;padding-left:20px}
.ov-ch .chev{display:inline-block;width:12px;color:var(--text3);transition:transform .15s}
.ov-ch[aria-expanded="true"] .chev{transform:rotate(90deg)}
.ov-nm{display:inline-flex;align-items:center;gap:8px;max-width:380px}
.ov-nm span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ov-dot{width:10px;height:10px;border-radius:3px;flex:none}
.ov-n{font-weight:400;color:var(--text3);font-size:12px}
.ov-bar{display:block;width:64px;height:4px;border-radius:2px;background:var(--bg3);overflow:hidden;margin:4px 0 0 auto}
.ov-bar i{display:block;height:100%;border-radius:2px}
.ov-pend{color:var(--warn,#FBBF24);font-size:12px}
.ov-mute{color:var(--text3)}
.ov-up{color:var(--green);font-weight:600}.ov-down{color:var(--red);font-weight:600}`;
    document.head.appendChild(st);
  }

  // ===== ช่วงเวลา / ถังข้อมูล (วัน หรือ เดือน) =====
  function buckets(from, to) {
    const days = Math.round((parseDateLocal(to) - parseDateLocal(from)) / 864e5) + 1;
    const monthly = days > 31;   // กฎ: ช่วงไม่เกิน 1 เดือน → รายวันเสมอ · หลายเดือน → รายเดือน
    const list = [];
    if (monthly) { let m = from.slice(0, 7); while (m <= to.slice(0, 7)) { list.push(m); const d = parseDateLocal(m + '-01'); d.setMonth(d.getMonth() + 1); m = fmtDateISO(d).slice(0, 7); } }
    else { let d = from; while (d <= to) { list.push(d); d = dayAdd(d, 1); } }
    return { monthly, list, key: r => monthly ? r.date.slice(0, 7) : r.date };
  }
  // adsRows / capC ใช้เฉพาะหน้าภาพรวมรายช่องทาง: capC = วันล่าสุดที่ทั้งยอดขายและค่า Ads เข้าครบ (ROAS คิดถึงวันนี้เท่านั้น)
  function series(rows, B, adsRows, capC, prRows) {
    const idx = Object.fromEntries(B.list.map((b, i) => [b, i]));
    const z = () => B.list.map(() => 0);
    const o = { rev: z(), ord: z(), rx: z(), ox: z(), canc: z(), ch: {}, sub: {} };
    const withAds = !!adsRows;
    if (withAds) { o.ads = z(); o.revC = z(); o.adsC = z(); }
    rows.forEach(r => { const i = idx[B.key(r)]; if (i == null) return;
      const rv = num(r.net_revenue), od = num(r.net_orders);
      o.rev[i] += rv; o.ord[i] += od; o.canc[i] += num(r.cancelled_revenue);
      if (!isBulkChannel(r.channel)) { o.rx[i] += rv; o.ox[i] += od; }
      (o.ch[r.channel] = o.ch[r.channel] || z())[i] += rv;
      (o.sub[r.sub_channel || NOSUB] = o.sub[r.sub_channel || NOSUB] || z())[i] += rv;
      if (withAds && capC && r.date <= capC) o.revC[i] += rv; });
    o.aov = o.rx.map((v, i) => o.ox[i] ? v / o.ox[i] : null);
    if (withAds) {
      adsRows.forEach(a => { const i = idx[B.key(a)]; if (i == null) return; o.ads[i] += a.ads; if (capC && a.date <= capC) o.adsC[i] += a.ads; });
      o.roas = o.revC.map((v, i) => o.adsC[i] > 0 && v > 0 ? o.adsC[i] / v * 100 : null);   // (2026-11-18) เส้นกราฟ = % ค่า Ads
      (prRows || []).forEach(a => { const i = idx[B.key(a)]; if (i != null) o.ads[i] += a.ads; });   // PR: นับในค่า Ads แต่ไม่นับใน ROAS
    }
    return o;
  }
  const sumOf = (rows, f) => rows.reduce((s, r) => s + num(r[f]), 0);
  const sumAds = rows => rows.reduce((s, a) => s + a.ads, 0);
  const tot = rows => { const x = rows.filter(r => !isBulkChannel(r.channel));
    const rev = sumOf(rows, 'net_revenue'), ord = sumOf(rows, 'net_orders'), cr = sumOf(rows, 'cancelled_revenue'), co = sumOf(rows, 'cancelled_orders');
    const rx = sumOf(x, 'net_revenue'), ox = sumOf(x, 'net_orders');
    return { rev, ord, cr, co, aov: ox ? rx / ox : 0, cpct: rx + cr ? cr / (rx + cr) : 0 }; };   // (2026-12-02) % ยกเลิก: ตัวหาร = ยอดไม่รวมตัวแทน / MT (ไม่มียอดยกเลิก) ตาม ⓘ
  // ค่า Ads ที่ยังเข้าไม่ครบ: วันล่าสุดของแต่ละแหล่ง (ไม่นับแหล่งที่เลิกใช้แล้ว = ไม่มีข้อมูลเกิน 30 วันก่อนวันสุดท้ายของช่วง)
  const SRC_LABEL = { meta: 'Meta', tiktok: 'TikTok Ads', shopee: 'Product / Shop Ads', shopee_manual: 'Brand / Live / Coins', shopee_sheet: 'ชีท Ads', lazada_sheet: 'ชีท Ads' };
  function adsCapOf(adsAll, to) {
    const last = {};
    // (2026-12-03) ชีท Shopee (shopee_sheet) มีข้อมูลแค่บางวัน (ส.ค. 69) — ไม่ใช้ตัดสินว่าวันไหนค่า Ads ครบ (กติกาเดียวกับหน้า Ad Performance / Shopee Ads)
    adsAll.forEach(a => { if (a.source === 'shopee_sheet') return; if (!last[a.source] || a.date > last[a.source]) last[a.source] = a.date; });
    const lim = dayAdd(to, -30);
    const act = Object.entries(last).filter(([, d]) => d >= lim);
    const late = act.filter(([, d]) => d < to).sort((a, b) => a[1] < b[1] ? -1 : 1);
    return { cap: late.length ? late[0][1] : null, late };
  }

  // ===== แผงตัวเลข (กดเลือกเป็นเส้นในกราฟ — ไม่เปิดแผงรายละเอียด) =====
  function tilesHtml(I, c) {
    const { o, S } = I;
    return metList(o).map(m => {
      const on = !!S.sel[m.k], v = c.vals[m.k], d = c.deltas[m.k];
      return `<button type="button" class="ui-metric${on ? ' is-on' : ''}" style="--m:var(${m.c})" data-ovk="${m.k}" aria-pressed="${on}">
        <span class="ui-metric-l"><span class="ui-tick"></span>${m.name}${fbeInfoIcon(idOf(o, 'ov-i-' + m.k), tipOf(o, m))}</span>
        <span class="ui-metric-v" data-fit>${v}</span>
        <span class="ui-metric-d">${d}</span></button>`;
    }).join('') + (o.extraTiles || []).map((x, i) => `<div class="ui-metric is-static">
        <span class="ui-metric-l">${x.name}${x.tip ? fbeInfoIcon(idOf(o, 'ov-i-x' + i), x.tip) : ''}</span>
        <span class="ui-metric-v" data-fit>${x.value}</span><span class="ui-metric-d">${x.sub || ''}</span></div>`).join('');
  }

  // ===== กราฟ =====
  function drawChart(I) {
    const { o, S, ctx } = I;
    if (!ctx || !window.Chart) return;
    const { B, cur, prv, cust, prvCust, capIdx, showPrev, dashAt } = ctx;
    const cv = $(o, 'ovChart'); if (!cv) return;
    if (I.chart) { I.chart.destroy(); I.chart = null; }
    const lbl = B.list.map(b => B.monthly ? MONTHS_TH[parseInt(b.slice(5, 7)) - 1] + ' ' + String(parseInt(b.slice(0, 4)) + 543).slice(2) : dLbl(b));
    const dashFor = k => { const at = dashAt && dashAt[k] != null ? dashAt[k] : capIdx; return c => c.p1DataIndex > at ? [5, 5] : undefined; };
    const ds = [], scales = { x: { grid: { display: false }, ticks: { color: css('--text3'), maxRotation: 0, autoSkip: true, maxTicksLimit: 10 } } };
    const legend = [];
    if (S.mode === 'metric') {
      const data = { rev: cur.rev, ord: cur.ord, aov: cur.aov, cust, canc: cur.canc, ads: cur.ads, roas: cur.roas, msg: cur.msg };
      const pdata = prv ? { rev: prv.rev, ord: prv.ord, aov: prv.aov, cust: prvCust, canc: prv.canc, ads: prv.ads, roas: prv.roas, msg: prv.msg } : {};
      // (2026-11-12) แสดงแกนตัวเลข: ตัวชี้วัดแรกที่เลือก = แกนซ้าย · ตัวที่สอง = แกนขวา (ตัวเลขสีเดียวกับเส้น) · ตัวที่ 3 ขึ้นไปดูค่าได้ตอนชี้
      metList(o).filter(m => S.sel[m.k]).forEach((m, mi) => {
        const col = css(m.c), ax = 'y_' + m.k;
        scales[ax] = { display: mi < 2, position: mi === 1 ? 'right' : 'left', beginAtZero: true, border: { display: false }, grid: { color: css('--grid') || 'rgba(127,127,127,.12)' },
          ticks: { color: col, maxTicksLimit: 6, callback: v => m.k === 'roas' ? (+v).toFixed(0) + '%' : fmt(v) } };
        ds.push({ label: m.name, data: data[m.k] || [], yAxisID: ax, borderColor: col, backgroundColor: col, borderWidth: 2.2, pointRadius: 0, pointHoverRadius: 4, tension: .25, spanGaps: false, segment: { borderDash: dashFor(m.k) }, _k: m.k, _inv: m.k === 'ads' ? null : m.k === 'canc' || m.k === 'roas' });
        if (showPrev && S.cmp && pdata[m.k]) ds.push({ label: 'ช่วงก่อน · ' + m.name, data: pdata[m.k], yAxisID: ax, borderColor: col, borderWidth: 1.3, borderDash: [3, 5], pointRadius: 0, pointHoverRadius: 3, tension: .25, _prev: true, _prevTitles: (ctx.prevLbl || []).map(x => x ? 'เดือนก่อน · ' + x : 'เดือนก่อน'), _opacity: .55, _k: m.k });
        legend.push(`<span><i style="background:var(${m.c})"></i>${m.name}</span>`);
      });
      Object.keys(scales).filter(k => k.startsWith('y_')).forEach((k, i) => { scales[k].grid.display = i === 0; });   // เส้นตารางตามแกนซ้ายแกนเดียว
    } else {
      scales.y = { beginAtZero: true, grid: { color: css('--grid') || 'rgba(127,127,127,.12)' }, ticks: { color: css('--text3'), callback: v => fmt(v) } };
      const lines = o.hub ? ctx.subLines.map(s => [s.name, s.data, s.v]) : CH_ORDER.filter(c => cur.ch[c] && cur.ch[c].some(v => v) && (B.monthly || c !== 'Modern Trade')).map(c => [c, cur.ch[c], CH_VAR[c] || '--text2']);
      lines.forEach(([name, data, v]) => {
        const col = css(v);
        ds.push({ label: name, data, yAxisID: 'y', borderColor: col, backgroundColor: col, borderWidth: 2, pointRadius: 0, pointHoverRadius: 4, tension: .25, segment: { borderDash: dashFor('rev') } });
        legend.push(`<span title="${esc(name)}"><i style="background:var(${v})"></i>${esc(name.length > 28 ? name.slice(0, 27) + '…' : name)}</span>`);
      });
    }
    ds.forEach(d => { if (d._opacity && /^#[0-9a-f]{6}$/i.test(d.borderColor)) d.borderColor += '8C'; });
    $(o, 'ovLegend').innerHTML = legend.join('') + (S.mode === 'metric' && showPrev ? `<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" data-ovcmp ${S.cmp ? 'checked' : ''} style="accent-color:var(--accent);">เส้นประ = เดือนก่อน</label>` : '');
    const cb = $(o, 'ovLegend').querySelector('[data-ovcmp]'); if (cb) cb.onchange = () => { S.cmp = cb.checked; drawChart(I); };
    const vfmt = (k, v) => v == null ? '—' : k === 'roas' ? v.toFixed(1) + '%' + (v > 0 ? ' (ROAS ' + (100 / v).toFixed(2) + 'x)' : '') : fmt(v);
    I.chart = new Chart(cv, { type: 'line', data: { labels: lbl, datasets: ds }, options: {
      responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, animation: false,
      plugins: { legend: { display: false }, tooltip: {
        itemSort: S.mode === 'channel' ? (a, b) => (b.raw || 0) - (a.raw || 0) : undefined,
        callbacks: {
          title: it => { const i = it[0].dataIndex; return lbl[i] + (i > capIdx ? ' · ข้อมูลยังไม่ครบถ้วน' : ''); },
          label: it => { const d = it.dataset; let name = d.label;
            if (d._prev) name = d.label.replace('ช่วงก่อน · ', '');
            return name + ': ' + vfmt(d._k, it.raw); } } } },
      scales } });
  }

  // ===== ช่องเทียบเดือนก่อน / ยกเลิก ของตารางรายเพจ / ร้าน =====
  function cmpOfFn(R) {
    return (ch, s) => { if (R.none || R.noPrev) return { t: '—', cls: '' };
      const cu = sumOf(salesRows(R.cf, R.ct, ch, s), 'net_revenue'), pv = sumOf(salesRows(R.pf, R.pt, ch, s), 'net_revenue');
      if (!pv || pv < cu * 0.1) return { t: '—', cls: '' }; const v = (cu - pv) / pv * 100;
      return { t: chipOf(v), cls: '' }; };
  }
  function cancCellFn(from, to, P) {
    const pendCh = ch => P && P.chs.includes(ch);
    return (ch, s, cr, co, rev) => {
      if (isBulkChannel(ch)) return '<span style="color:var(--text3);">—</span>';
      if (!co && pendCh(ch)) return `<span class="ov-pend">รอไฟล์ปิดเดือน</span>`;
      if (!co) return '0';
      return `${fmt(cr)} · ${pct1(rev + cr ? cr / (rev + cr) : 0)}${pendCh(ch) ? ` <span class="ov-pend">ยังไม่รวม ${P.mon}</span>` : ''}`;
    };
  }
  // ===== ตารางรายเพจ / ร้าน (หน้าภาพรวมรายช่องทาง) — แถว = เพจ / ร้านที่มียอดขายหรือมีค่า Ads ในช่วงนี้ · ผลรวมทุกแถว = แถวรวม = แผงตัวเลข =====
  function subGroups(rowsAll, adsIn) {
    const g = {};
    rowsAll.forEach(r => { const k = r.sub_channel || NOSUB; (g[k] = g[k] || { rows: [], ads: 0 }).rows.push(r); });
    adsIn.forEach(a => { const k = a.subChannel || NOSUB; (g[k] = g[k] || { rows: [], ads: 0 }).ads += a.ads; });
    const keys = Object.keys(g).sort((a, b) => (sumOf(g[b].rows, 'net_revenue') - sumOf(g[a].rows, 'net_revenue')) || (g[b].ads - g[a].ads));
    return { g, keys };
  }
  const subVar = (keys, k) => { const i = keys.indexOf(k); return i >= 0 && i < SUB_PAL.length ? SUB_PAL[i] : '--text3'; };
  function hubTableHtml(I, c) {
    const { o } = I;
    const { from, to, sub, R, P, rowsAll, total, totCmp, adsIn, totAds, SG, pc } = c, totPR = c.totPR || 0, rRo = c.rRo != null ? c.rRo : total.rev, aRo = c.aRo != null ? c.aRo : totAds, prRo = c.prRo != null ? c.prRo : totPR;
    const cmpOf = cmpOfFn(R), cancCell = cancCellFn(from, to, P), ch = o.ch;
    // (2026-12-11) แบบหน้า TikTok: มี PR → แถวรวม 2 แบบ (เฉพาะ Conversion · รวมทั้งหมด) และแถว PR มี % เทียบยอดขายรวม
    const hasPR = totPR > 0, dsh = '<span class="ov-mute">—</span>';
    const cvRow = hasPR ? `<tr class="ov-cv"><td><span class="ov-nm">รวมเฉพาะ Conversion ${window.uiInfo ? window.uiInfo({ t: 'รวมเฉพาะ Conversion', d: 'ค่า Ads ที่ยิงให้เพจขาย เทียบกับยอดขายรวม ' + ch, y: ['Ads Conversion ทุกเพจ'], n: ['Ads PR (boost โพสต์ KOL / เพจอื่น)'], r: [['สูตร', '% ค่า Ads = ค่า Ads Conversion ÷ ยอดขายรวม ' + ch], ['ตรงกับ', 'การ์ด % ค่า Ads ด้านบน']] }) : ''}</span></td><td>${dsh}</td><td>${dsh}</td><td>${dsh}</td><td>${dsh}</td>
      <td>${!sub ? tA(totAds, ch, from, to) : fmt(totAds)}</td><td>${roasTxt(rRo, aRo)}${pc ? pc(null) : ''}</td><td>${dsh}</td><td>${dsh}</td></tr>` : '';
    const totRow = `<tr class="ov-tot"><td>รวม ${esc(ch)}${hasPR ? ' (รวม PR)' : ''}</td><td>${tS(total.rev, ch, from, to, sub)}</td><td>100%</td><td>${tS(total.ord, ch, from, to, sub, 'orders')}</td><td>${total.aov ? fmt(total.aov) : '—'}</td>
      <td>${!sub && !hasPR ? tA(totAds, ch, from, to) : fmt(totAds + totPR)}</td><td>${roasTxt(rRo, aRo + prRo)}${pc && !hasPR ? pc(null) : ''}</td><td class="${totCmp.cls}">${totCmp.t}</td><td>${cancCell(ch, sub, total.cr, total.co, total.rev)}</td></tr>`;
    let h = '';
    SG.keys.forEach(k => {
      // แถว "(ไม่ระบุ)" กดดูที่มา / เทียบช่วงก่อนไม่ได้ (ตัวกรองว่าง = ทั้งช่องทาง)
      const x = SG.g[k], t = tot(x.rows); if (!t.rev && !t.ord && !t.co && !x.ads) return;   // (2026-12-08) ไม่แสดงเพจ / ร้านที่ไม่มียอด ไม่มียกเลิก ไม่มีค่า Ads ในช่วงนี้ (เหมือนตารางหน้าภาพรวมยอดขาย)
      const named = k !== NOSUB && x.rows.length > 0, share = total.rev ? t.rev / total.rev : 0, cm = named ? cmpOf(ch, k) : { t: '—', cls: '' }, v = subVar(SG.keys, k);
      const tr = (val, kind) => named ? tS(val, ch, from, to, k, kind) : (val ? fmt(val) : '<span class="ov-mute">0</span>');
      h += `<tr><td><span class="ov-nm"><span class="ov-dot" style="background:var(${v})"></span><span class="ui-trunc" title="${esc(subLbl(ch, k))}">${esc(subLbl(ch, k))}</span></span></td>
        <td>${tr(t.rev)}</td>
        <td>${pct1(share)}<span class="ov-bar"><i style="width:${(share * 100).toFixed(1)}%;background:var(${v})"></i></span></td>
        <td>${tr(t.ord, 'orders')}</td>
        <td>${t.ord ? fmt(t.rev / t.ord) : '—'}</td>
        <td>${x.ads ? fmt(x.ads) : '<span class="ov-mute">0</span>'}</td><td>${x.ads ? (c.roCap ? roasTxt(sumOf(x.rows.filter(r => r.date <= c.roCap), 'net_revenue'), sumAds(adsIn.filter(a => (a.subChannel || NOSUB) === k && a.date <= c.roCap))) : roasTxt(t.rev, x.ads)) + (named && pc ? pc(k) : '') : '<span class="ov-mute">—</span>'}</td>
        <td class="${cm.cls}">${cm.t}</td><td>${named ? cancCell(ch, k, t.cr, t.co, t.rev) : (t.cr ? fmt(t.cr) : '<span class="ov-mute">—</span>')}</td></tr>`;
    });
    if (hasPR) h += `<tr class="ov-mute"><td><span class="ov-nm">PR (KOL / เพจอื่น) ${window.uiInfo ? window.uiInfo({ t: 'Ads PR', d: 'Ads ที่ไม่ผูกยอดขายกับเพจไหน', y: ['boost โพสต์ KOL', 'Ads ของเพจอื่น / บัญชี PR'], n: ['ยอดขาย (ไม่มีเพจให้จับคู่)'], r: [['สูตร', '% ค่า Ads = ค่า Ads PR ÷ ยอดขายรวม ' + ch]] }) : ''}</span></td><td>—</td><td>—</td><td>—</td><td>—</td><td>${!sub ? tA(totPR, 'Facebook PR', from, to) : fmt(totPR)}</td><td>${window.adPctOf && window.adPctOf(rRo, prRo) != null ? `<span class="ui-adp"><b>${window.adPctOf(rRo, prRo).toFixed(1)}%</b></span>` : '—'}</td><td>—</td><td>—</td></tr>`;
    return h + cvRow + totRow;
  }

  // ===== หน้าภาพรวมยอดขาย (2026-12-24 เมฆเลือกแบบ C) =====
  // กล่องบน: ยอดขายรวม + เฉพาะออนไลน์ | กราฟรายวัน / รายเดือน | ตัวเลข 4 ตัว (กดเพื่อเปลี่ยนเส้นในกราฟ)
  // กล่องล่าง: ตารางเดียวต่อช่องทาง = ยอดขาย + แถบผลต่าง + กราฟเล็ก กางดูเพจ / ร้านในที่เดิม · ผลรวมทุกแถว = แถวรวม = ยอดขายรวมด้านบน
  // หน้าภาพรวมรายช่องทาง (hub) ใช้ shell / tilesHtml / hubTableHtml ด้านล่างเหมือนเดิม
  const OV_METS = ['ord', 'aov', 'cust', 'canc'];
  const PEAKS = 3;   // จำนวนวันที่ยอดสูงสุดที่เขียนตัวเลขกำกับบนกราฟ
  const mdot = c => `<span class="ui-chdot${c === 'TikTok' ? ' ui-tt' : ''}" style="--c:var(${CH_VAR[c] || '--text2'})"></span>`;
  const chipS = (...a) => chipOf(...a).replace('▲ ', '+').replace('▼ ', '−');   // ป้ายแบบเดียวกับหน้าแรก (+ / −)
  const signed = v => (Math.round(v) > 0 ? '+' : Math.round(v) < 0 ? '−' : '') + fmt(Math.abs(v));
  const mLbl = b => MONTHS_TH[parseInt(b.slice(5, 7)) - 1] + ' ' + String(parseInt(b.slice(0, 4)) + 543).slice(2);

  function injectCssOv() {
    if (document.getElementById('ov2-css')) return;
    const st = document.createElement('style'); st.id = 'ov2-css';
    st.textContent = `
.ov2{display:flex;flex-direction:column;gap:16px;font-variant-numeric:tabular-nums}
.ov2 h2{margin:0;font-size:16px;font-weight:700;display:flex;align-items:center;gap:6px}
.ov2-box{background:var(--bg2);border:1px solid var(--panel-line,var(--border));border-radius:6px;box-shadow:var(--sh,none)}
.ov2-sm{font-size:13px;color:var(--text3)}
.ov2-top{display:grid;grid-template-columns:330px minmax(0,1fr)}
.ov2-l{padding:20px 24px;min-width:0}
.ov2-r{padding:20px 24px 12px;min-width:0;border-left:1px solid var(--border)}
.ov2-lb{display:block;font-size:14px;color:var(--text2)}
.ov2-big{display:block;font-size:52px;font-weight:700;line-height:1.15;letter-spacing:-.02em;margin:2px 0 8px;white-space:nowrap}
.ov2-d{display:flex;align-items:center;gap:4px 8px;flex-wrap:wrap;font-size:13px;line-height:1.5;color:var(--text3);min-height:22px}
.ov2-onl{margin-top:16px;padding-top:14px;border-top:1px solid var(--border)}
.ov2-onl b{display:block;font-size:24px;line-height:1.4}
.ov2-h{display:flex;align-items:center;justify-content:space-between;gap:8px 16px;flex-wrap:wrap}
.ov2-chart{position:relative;height:236px;margin-top:10px}
.ov2-nums{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid var(--border)}
.ov2-pick{position:relative;display:flex;flex-direction:column;align-items:flex-start;width:100%;border:0;background:none;padding:0;font:inherit;color:var(--text);text-align:left;cursor:pointer}
.ov2-nums .ov2-pick{padding:14px 22px;border-left:1px solid var(--border)}
.ov2-nums .ov2-pick:first-child{border-left:0}
.ov2-nums .ov2-pick b{display:block;font-size:24px;line-height:1.35}
.ov2-lb .ads-info-wrap{margin-left:4px}
.ov2-pick:hover .ov2-lb{color:var(--text)}
.ov2-pick[aria-disabled="true"]{cursor:default}
body.light-theme .ov2 .ov-pend{color:#92570A}
.ov2-nums .ov2-pick:not([aria-disabled="true"]):hover{background:color-mix(in srgb,var(--bg3) 45%,transparent)}
.ov2-nums .ov2-pick[aria-pressed="true"]::before{content:"";position:absolute;left:0;right:0;top:-1px;height:3px;background:var(--m)}
.ov2-th{padding:20px 24px 14px}
.ov2-wrap{overflow-x:auto}
.ov2-tb{width:100%;min-width:1040px;border-collapse:collapse;table-layout:fixed;font-size:14px}
.ov2-tb th{padding:0 6px 10px;font-size:13px;font-weight:500;color:var(--text3);text-align:center;white-space:nowrap;background:none;border:0;border-bottom:1px solid var(--border)}
.ov2-tb td{height:68px;color:var(--text);padding:0 6px;text-align:center;background:none;border:0;border-bottom:1px solid var(--row-border,var(--border))}
.ov2-tb th:first-child,.ov2-tb td:first-child{text-align:left;padding-left:24px}
.ov2-tb th:last-child,.ov2-tb td:last-child{padding-right:24px}
.ov2-tb small{display:block;font-size:12px;font-weight:400;color:var(--text3)}
.ov2-tb .v{display:block;font-size:18px;font-weight:700;line-height:1.35}
.ov2-tb .ui-chip{margin-top:2px}
.ov2-ch{display:flex;align-items:center;border:0;background:none;padding:0;color:var(--text);font:inherit;font-size:15px;font-weight:700;text-align:left;cursor:pointer}
.ov2-ch[disabled]{cursor:default;color:var(--text)}
.ov2-ch i{flex:none;width:18px;font-style:normal;font-weight:400;color:var(--text3);transition:transform .15s;transform-origin:4px 50%}
.ov2-ch[aria-expanded="true"] i{transform:rotate(90deg)}
.ov2-tb td.z{position:relative;padding:0}
.ov2-tb td.z::before{content:"";position:absolute;left:var(--z);top:0;bottom:0;width:1px;background:var(--text3);opacity:.55}
.ov2-tb td.z i{position:absolute;top:50%;height:26px;margin-top:-13px;background:var(--c)}
.ov2-tb td.z em{position:absolute;top:50%;transform:translateY(-50%);left:calc(var(--z) + 10px);font-style:normal;font-size:12px;line-height:1.35;color:var(--text3);text-align:left}
.ov2-tb svg{display:block;width:100%;height:44px;overflow:visible}
.ov2-tb tr.ov2-open td{border-bottom-color:transparent}
.ov2-tb tr.ov2-sub td{height:54px;font-size:13px;background:color-mix(in srgb,var(--bg3) 55%,var(--bg2))}
.ov2-tb tr.ov2-sub td:first-child{padding-left:56px}
.ov2-nm{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;white-space:normal;line-height:1.45}
.ov2-tb tr.ov2-sub .v{font-size:15px;font-weight:600}
.ov2-tb tr.ov2-sub td.z i{height:14px;margin-top:-7px;opacity:.65}
.ov2-tb tr.ov2-sub svg{height:34px}
.ov2-tb tr.ov2-tot td{height:64px;font-weight:700;border-bottom:0;border-top:2px solid var(--tot-line,var(--border))}
.ov2-sk .ov2-big,.ov2-sk .ov2-onl b,.ov2-sk .ov2-nums b{color:var(--text3);opacity:.5}
@media (max-width:1500px){.ov2-big{font-size:48px}}
@media (max-width:1100px){.ov2-top{grid-template-columns:minmax(0,1fr)}.ov2-r{border-left:0;border-top:1px solid var(--border)}.ov2-nums{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:700px){.ov2-big{font-size:40px}.ov2-nums .ov2-pick{padding:12px 14px}}`;
    document.head.appendChild(st);
  }

  // โครงหน้า (ความสูงเท่าของจริง ก่อนมีข้อมูล)
  function ovShell(o) {
    const pick = (k, cls, inner) => `<button type="button" class="ov2-pick${cls}" data-ovk="${k}" aria-pressed="false" style="--m:var(${M[k].c})">${inner}</button>`;
    const blank = Array.from({ length: 6 }, () => '<tr><td colspan="8">&nbsp;</td></tr>').join('');
    return `<div class="ov2 ov2-sk">
      <section class="ov2-box" aria-label="ยอดขาย"><div class="ov2-top"><div class="ov2-l">${pick('rev', '', `<span class="ov2-lb" id="ovRevL">ยอดขายรวม</span><b class="ov2-big" id="ovRevV">—</b><span class="ov2-d" id="ovRevD">&nbsp;</span>`)}
        <div class="ov2-onl" id="ovOnl"><span class="ov2-lb">เฉพาะออนไลน์</span><b>—</b><span class="ov2-d">&nbsp;</span></div></div>
        <div class="ov2-r"><div class="ov2-h"><h2 id="ovTitle">ยอดขายรายวัน</h2><div class="ov-leg" id="ovLegend"></div></div><div class="ov2-chart"><canvas id="ovChart"></canvas></div></div></div>
        <div class="ov2-nums">${OV_METS.map(k => pick(k, '', `<span class="ov2-lb">${M[k].name}${fbeInfoIcon('ov-i-' + k, tipOf(o, M[k]))}</span><b id="ov-v-${k}">—</b><span class="ov2-d" id="ov-d-${k}">&nbsp;</span>`)).join('')}</div></section>
      <section class="ov2-box" id="ovTblCard"><div class="ov2-h ov2-th"><h2><span id="ovTblH">ยอดขายแยกตามช่องทาง</span> <span id="ovTblI"></span></h2><div class="ov2-h"><span class="ov2-sm" id="ovCmpTxt"></span><button class="btn btn-ghost" type="button" data-ovexport><i class="ui-ic ic-dl"></i> Export</button></div></div>
        <div class="ov2-wrap"><table class="ov2-tb" id="ovTbl" data-no-sort data-no-page><thead id="ovThead"><tr><th>ช่องทาง</th></tr></thead><tbody id="ovTbody">${blank}</tbody></table></div></section></div>`;
  }

  // กราฟเล็กในตาราง: เส้นทึบ = ช่วงนี้ · เส้นประจาง = เดือนก่อน · หลังวันที่ยอดเข้าครบเป็นเส้นประ
  function sparkSvg(cur, prev, cap, v, tip) {
    const W = 100, H = 44, n = cur.length, mx = Math.max(1, ...cur.map(x => x || 0), ...(prev || []).map(x => x || 0)) * 1.05;
    const X = i => n > 1 ? i / (n - 1) * W : W / 2, Y = y => H - 2 - Math.max(0, y) / mx * (H - 4);
    const line = (a, from, to) => { let d = '', pen = false; for (let i = Math.max(0, from); i <= Math.min(n - 1, to); i++) { if (a[i] == null) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${X(i).toFixed(2)} ${Y(a[i]).toFixed(1)}`; pen = true; } return d; };
    const path = (d, s) => d ? `<path d="${d}" fill="none" vector-effect="non-scaling-stroke" stroke-linejoin="round" ${s}/>` : '';
    const last = Math.min(cap, n - 1); let e = last; while (e > 0 && cur[e] == null) e--;
    const body = line(cur, 0, last);
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(tip)}">${prev ? path(line(prev, 0, n - 1), 'stroke="var(--text3)" stroke-width="1.3" stroke-dasharray="3 4" opacity=".75"') : ''}${body && e > 0 && cur.slice(0, e + 1).every(x => x != null) ? `<path d="${body}L${X(e).toFixed(2)} ${H - 2}L0 ${H - 2}Z" fill="var(${v})" opacity=".12"/>` : ''}${path(body, `stroke="var(${v})" stroke-width="2.2"`)}${path(line(cur, last, n - 1), `stroke="var(${v})" stroke-width="2" stroke-dasharray="4 4"`)}</svg>`;
  }

  // ป้ายวันที่ยอดสูงสุดบนกราฟ (วาดบน canvas) — เลือกตำแหน่งรอบจุดที่ไม่ทับป้ายอื่นและทับเส้นน้อยที่สุด
  const peakPlugin = { id: 'ovPeaks', afterDatasetsDraw(ch, _a, opt) {
    const list = opt && opt.list; if (!list || !list.length) return;
    const pts = ch.getDatasetMeta(0).data, g = ch.ctx, ar = ch.chartArea, bg = css('--bg2'), ink = css('--text'), dim = css('--text3');
    // จุดบนเส้นถี่พอให้รู้ว่าป้ายทับเส้นไหม (เส้นช่วงนี้หนักกว่าเส้นเดือนก่อน)
    const lines = ch.data.datasets.map((_, di) => { const q = ch.getDatasetMeta(di).data, pt = []; for (let i = 1; i < q.length; i++) if (!q[i].skip && !q[i - 1].skip) for (let t = 0; t < 1; t += .125) pt.push([q[i - 1].x + (q[i].x - q[i - 1].x) * t, q[i - 1].y + (q[i].y - q[i - 1].y) * t]); return { pt, w: di ? 4 : 5 }; });
    g.save(); g.textBaseline = 'top'; g.lineJoin = 'round';
    const hit = (a, b) => a.x < b.x + b.w + 6 && a.x + a.w + 6 > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    const cand = list.filter(p => pts[p.i]).map(p => { const pt = pts[p.i];
      g.font = '600 13px Sarabun, sans-serif'; const w1 = g.measureText(p.a).width; g.font = '400 12px Sarabun, sans-serif'; const w = Math.max(w1, g.measureText(p.b).width), h = p.b ? 34 : 18, up = pt.y - h - 9;
      return [[pt.x - w / 2, up], [pt.x - 10, up], [pt.x - w + 10, up], [pt.x + 11, pt.y - 9], [pt.x - w - 11, pt.y - 9], [pt.x - w / 2, pt.y + 12]].map(([x, y]) => { const q = { p, pt, x, y, w, h };
        q.c = (x < ar.left + 4 || x + w > ar.right + 6 || y < 0 || y + h > ar.bottom ? 1000 : 0) + lines.reduce((s, l) => s + l.pt.reduce((n, t) => n + (t[0] > x - 3 && t[0] < x + w + 3 && t[1] > y - 2 && t[1] < y + h + 2 ? l.w : 0), 0), 0); return q; }); });
    // ป้ายมีไม่เกิน 3 อัน จุดละ 6 ตำแหน่ง → ลองทุกแบบแล้วเลือกแบบที่ทับน้อยที่สุด (อันที่ยังทับมากไม่เขียน)
    let best = null; const walk = (i, got, c) => { if (best && c >= best.c) return; if (i === cand.length) { best = { c, got }; return; } cand[i].forEach(q => walk(i + 1, [...got, q], c + q.c + (got.some(u => hit(q, u)) ? 500 : 0))); };
    walk(0, [], 0);
    (best ? best.got : []).forEach((q, i, all) => { if (q.c >= 30 || all.slice(0, i).some(u => u.c < 30 && hit(q, u))) return; const { p, pt, x, y } = q;
      g.beginPath(); g.arc(pt.x, pt.y, 4.5, 0, 7); g.fillStyle = bg; g.fill(); g.lineWidth = 2.5; g.strokeStyle = ink; g.stroke();
      const put = (t, yy, font, col) => { if (!t) return; g.font = font; g.lineWidth = 4; g.strokeStyle = bg; g.strokeText(t, x, yy); g.fillStyle = col; g.fillText(t, x, yy); };
      put(p.a, y, '600 13px Sarabun, sans-serif', ink); put(p.b, y + 18, '400 12px Sarabun, sans-serif', dim); });
    g.restore(); } };

  function drawOvChart(I) {
    const { S, ctx } = I, cv = document.getElementById('ovChart'); if (!ctx || !cv || !window.Chart) return;
    const { B, cur, prv, cust, prvCust, capIdx, showPrev, chLines, PW } = ctx, k = ctx.na[S.k] ? 'rev' : S.k || 'rev', m = M[k];   // ตัวเลขที่ช่องทางนี้ไม่มี (เช่น ลูกค้า ของ TikTok) → กลับไปเส้นยอดขาย
    document.querySelectorAll('#ov-root [data-ovk]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.ovk === k); b.setAttribute('aria-disabled', !!ctx.na[b.dataset.ovk]); });
    const lbl = B.list.map(b => B.monthly ? mLbl(b) : dLbl(b));
    document.getElementById('ovTitle').textContent = m.name + (/[A-Za-z]$/.test(m.name) ? ' ' : '') + (B.monthly ? 'รายเดือน' : 'รายวัน') + (ctx.one ? ` (14 วันถึง ${lbl[lbl.length - 1]})` : '');
    const data = k === 'cust' ? cust : cur[k], pdata = prv ? (k === 'cust' ? prvCust : prv[k]) : null, col = css(k === 'rev' ? '--text' : m.c);
    const ds = [{ label: m.name, data: data || [], borderColor: col, backgroundColor: col, borderWidth: 2.4, pointRadius: 0, pointHoverRadius: 4, tension: 0, spanGaps: false, segment: { borderDash: c => c.p1DataIndex > capIdx ? [5, 5] : undefined }, _k: k, _inv: k === 'canc' }];
    if (showPrev && S.cmp && pdata) ds.push({ label: PW + ' · ' + m.name, data: pdata, borderColor: css('--text3'), borderWidth: 1.4, borderDash: [4, 5], pointRadius: 0, pointHoverRadius: 3, tension: 0, _prev: true, _prevTitles: (ctx.prevLbl || []).map(x => x ? PW + ' · ' + x : PW), _k: k });
    // เขียนตัวเลขเฉพาะยอดขายรายวัน: วันที่ยอดสูงกว่าวันก่อนและวันถัดไป และเกินค่าเฉลี่ย 20% พร้อมช่องทางที่ขายมากที่สุดของวันนั้น
    const peaks = [];
    if (k === 'rev' && !B.monthly && data && data.length >= 10) {
      const avg = data.reduce((t, v) => t + (v || 0), 0) / data.length;
      data.map((v, i) => [v || 0, i]).filter(x => x[0] >= avg * 1.2 && x[0] > 0 && x[1] > 0 && x[1] < capIdx && x[0] >= (data[x[1] - 1] || 0) && x[0] >= (data[x[1] + 1] || 0)).sort((a, b) => b[0] - a[0]).some(([v, i]) => {
        if (peaks.every(p => Math.abs(p.i - i) > 1)) { const top = [...chLines].sort((a, b) => (b.d[i] || 0) - (a.d[i] || 0))[0]; peaks.push({ i, a: lbl[i] + ' ' + fmt(v), b: top && chLines.length > 1 ? top.c + ' ' + fmt(top.d[i]) : '' }); }
        return peaks.length >= PEAKS; });
    }
    document.getElementById('ovLegend').innerHTML = showPrev ? `<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" data-ovcmp ${S.cmp ? 'checked' : ''} style="accent-color:var(--accent);">เส้นประ = ${PW}</label>` : '';
    const cb = document.querySelector('#ovLegend [data-ovcmp]'); if (cb) cb.onchange = () => { S.cmp = cb.checked; drawOvChart(I); };
    if (I.chart) I.chart.destroy();
    const oldTip = cv.parentElement.querySelector(':scope > .ui-ctip'); if (oldTip) oldTip.remove();
    I.chart = new Chart(cv, { type: 'line', data: { labels: lbl, datasets: ds }, plugins: [peakPlugin], options: {
      responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, animation: false, layout: { padding: { top: 22, right: 6 } },
      plugins: { legend: { display: false }, ovPeaks: { list: peaks }, tooltip: { callbacks: {
        title: it => { const i = it[0].dataIndex; return lbl[i] + (i > capIdx ? ' · ข้อมูลยังไม่ครบถ้วน' : ''); },
        label: it => it.dataset.label.replace(PW + ' · ', '') + ': ' + (it.raw == null ? '—' : fmt(it.raw)),
        footer: it => { if (k !== 'rev' || chLines.length < 2) return []; const i = it[0].dataIndex; return ['แยกตามช่องทาง'].concat(chLines.map(x => [x.c, x.d[i] || 0]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(x => x[0] + ': ' + fmt(x[1]))); } } } },
      scales: { x: { grid: { display: false }, ticks: { color: css('--text3'), font: { family: 'Sarabun', size: 12 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 10 } },
        y: { beginAtZero: true, border: { display: false }, grid: { color: css('--grid') || 'rgba(127,127,127,.12)' }, ticks: { color: css('--text3'), font: { family: 'Sarabun', size: 12 }, maxTicksLimit: 5, callback: v => fmt(v) } } } } });
  }

  // ตารางช่องทาง: rows = [{ ch, sub?, name, t, cu, pv, ... }] ใช้ทั้งวาดหน้าและ Export
  function ovRows(c) {
    const { from, to, ch, sub, R, noCmp, rowsAll } = c;
    const cr = noCmp ? [] : salesRows(R.cf, R.ct, ch, sub), pr = noCmp ? [] : salesRows(R.pf, R.pt, ch, sub), by = {};
    const add = (list, k) => list.forEach(r => { const g = by[r.channel] = by[r.channel] || { all: [], cu: [], pv: [], subs: {} }, s = r.sub_channel || NOSUB, q = g.subs[s] = g.subs[s] || { all: [], cu: [], pv: [] }; g[k].push(r); q[k].push(r); });
    add(rowsAll, 'all'); add(cr, 'cu'); add(pr, 'pv');
    const mk = (g, x) => { const t = tot(g.all), cu = sumOf(g.cu, 'net_revenue'), pv = sumOf(g.pv, 'net_revenue');
      return { ...x, t, cu, pv, d: cu - pv, has: !!(t.rev || t.ord || t.co || pv), aov: isBulkChannel(x.ch) || !t.ord ? null : t.rev / t.ord }; };
    return Object.keys(by).map(k => { const g = by[k], r = mk(g, { ch: k, name: k });
      r.wait = k === 'Modern Trade' && !r.t.rev && r.pv > 0;   // ห้างส่งยอดเป็นรายเดือน: เดือนนี้ยังไม่มีไฟล์
      r.subs = Object.keys(g.subs).map(s => mk(g.subs[s], { ch: k, sub: s, name: (typeof MT_STORE_NAMES !== 'undefined' && MT_STORE_NAMES[s]) || subLbl(k, s), wait: r.wait })).filter(s => s.has).sort((a, b) => b.t.rev - a.t.rev || b.pv - a.pv);
      r.open = r.subs.length > 1;   // ร้านเดียว = ตัวเลขซ้ำกับแถวช่องทาง ไม่ต้องกาง
      return r; }).filter(r => r.has).sort((a, b) => b.t.rev - a.t.rev || b.pv - a.pv);
  }
  const ovPct = r => !r.pv || r.pv < r.cu * 0.1 ? null : (r.cu - r.pv) / r.pv * 100;   // ช่วงก่อนน้อยกว่า 10% ของช่วงนี้ = ข้อมูลไม่พอเทียบ (กติกาเดียวกับ cmpBadge)

  function ovTableHtml(I, c, rows, total, totCmp) {
    const { S } = I, { from, to, ch, sub, P, noCmp, B, capIdx, vec, vecP, PW } = c;
    const ds = [total.d, ...rows.flatMap(r => [r.d, ...(r.open ? r.subs.map(s => s.d) : [])])], mx = Math.max(1, ...ds), mn = Math.max(0, ...ds.map(d => -d)), sp = mx + mn, z = noCmp ? 0 : mn / sp * 86 + 7;   // เส้นกลาง (%) · เผื่อขอบข้างละ 7%
    const shMax = Math.max(1, ...rows.map(r => r.t.rev));
    const bar = (r, v, isTot) => noCmp ? isTot ? '<td></td>' : `<td class="z" style="--z:4%"><i style="left:4%;width:${(Math.max(0, r.t.rev) / shMax * 92).toFixed(2)}%;--c:var(${v})"></i></td>`
      : `<td class="z" style="--z:${z.toFixed(2)}%">${r.d ? `<i style="left:${(r.d > 0 ? z : z + r.d / sp * 86).toFixed(2)}%;width:max(2px,${(Math.abs(r.d) / sp * 86).toFixed(2)}%);--c:var(${v})${r.wait ? ';opacity:.32' : ''}"></i>` : ''}${r.wait && !r.sub && !isTot && z < 70 ? '<em>รอข้อมูล<br>จากห้าง</em>' : ''}</td>`;
    const chip = r => { const p = ovPct(r); return p == null || r.wait ? '<span class="ui-chip">—</span>' : chipS(p); };
    const canc = (r) => { const pend = P && P.chs.includes(r.ch);
      if (isBulkChannel(r.ch)) return '<span class="ov-mute">—</span>';
      if (!r.t.co) return pend ? '<small>รอไฟล์ปิดเดือน</small>' : '0';
      return `${fmt(r.t.cr)}<small>${pct1(r.t.cr / ((r.t.rev + r.t.cr) || 1))}${pend ? `<br><span class="ov-pend">ยังไม่รวม ${P.mon}</span>` : ''}</small>`; };
    const cells = (r, isTot) => { const v = isTot ? '--text2' : CH_VAR[r.ch] || '--text2', named = !r.sub || r.sub !== NOSUB, s = r.sub && named ? r.sub : sub, tr = (val, mode) => named ? tS(val, isTot ? ch : r.ch, from, to, s, mode) : fmt(val);
      const a = isTot || r.ch === 'Modern Trade' && !B.monthly ? null : vec(r.ch, r.sub), p = a && vecP ? vecP(r.ch, r.sub) : null;
      const mi = a ? a.reduce((b, x, i) => (x || 0) > (a[b] || 0) ? i : b, 0) : 0, tip = a && a[mi] ? `สูงสุด ${B.monthly ? mLbl(B.list[mi]) : dLbl(B.list[mi])} ${fmt(a[mi])}` : 'ไม่มียอดขายในช่วงนี้';
      return `<td>${r.wait ? '<b class="v">—</b>' : `<b class="v">${tr(r.t.rev)}</b><small>${pct1(total.t.rev ? r.t.rev / total.t.rev : 0)}</small>`}</td>${bar(r, v, isTot)}${noCmp ? '' : `<td><b>${signed(r.d)}</b><br>${isTot && !r.wait ? totCmp : chip(r)}</td>`}
        <td${a ? ` data-tip="${esc(tip)}"` : ''}>${a ? sparkSvg(a, p, capIdx, v, r.name + ' ' + tip) : ''}</td><td>${r.wait ? '—' : tr(r.t.ord, 'orders')}</td><td>${r.aov ? fmt(r.aov) : '<span class="ov-mute">—</span>'}</td><td>${isTot && !isBulkChannel(r.ch) ? `${fmt(r.t.cr)}<small>${pct1(r.t.cpct)}</small>` : canc(r)}</td>`; };
    return rows.map(r => { const open = r.open && (S.open[r.ch] != null ? S.open[r.ch] : !!ch), unit = r.ch === 'Facebook' ? 'เพจ' : 'ร้าน';
      return `<tr data-ovch="${esc(r.ch)}"${open ? ' class="ov2-open"' : ''}><td><button type="button" class="ov2-ch" ${r.open ? `aria-expanded="${open}"` : 'disabled'}><i>${r.open ? '›' : ''}</i>${mdot(r.ch)}<span>${esc(r.ch)}${r.open ? `<small>${r.subs.length} ${unit}</small>` : ''}</span></button></td>${cells(r)}</tr>`
        + (r.open ? r.subs.map(s => `<tr class="ov2-sub pg-child" data-ovp="${esc(r.ch)}"${open ? '' : ' style="display:none;"'}><td title="${esc(s.name)}"><span class="ov2-nm">${esc(s.name)}</span></td>${cells(s)}</tr>`).join('') : ''); }).join('')
      + `<tr class="ov2-tot total"><td>รวม${ch ? ' ' + esc(ch) : ''}</td>${cells(total, true)}</tr>`;
  }
  function ovExport(I) {
    const x = I.exp; if (!x) return;
    const n = v => v == null ? '' : Math.round(v), line = (r, a, b) => [a, b, r.wait ? '' : n(r.t.rev), ...(x.noCmp ? [] : [n(r.cu), n(r.pv), n(r.d), ovPct(r) == null || r.wait ? '' : +ovPct(r).toFixed(1)]), r.wait ? '' : r.t.ord, n(r.aov), isBulkChannel(r.ch) ? '' : n(r.t.cr)];
    const out = [['ช่องทาง', 'เพจ / ร้าน', `ยอดขาย ${x.from} ถึง ${x.to}`, ...(x.noCmp ? [] : [`ยอดขายถึง ${x.R.ct}`, `${x.PW} ${x.R.pf} ถึง ${x.R.pt}`, 'ผลต่าง', 'ผลต่าง %']), 'ออเดอร์', 'AOV', 'ยกเลิก / คืน']];
    x.rows.forEach(r => { out.push(line(r, r.ch, '')); if (r.open) r.subs.forEach(s => out.push(line(s, r.ch, s.name))); });
    out.push(line(x.total, 'รวม', ''));
    if (window.XLSX) { try { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(out), 'Sheet1'); XLSX.writeFile(wb, 'sales_overview.xlsx'); return; } catch (e) { console.error('export', e); } }
    downloadCSV(out, 'sales_overview.csv');
  }

  async function renderOverviewPage(o) {
    injectCss(); injectCssOv();
    const { root, from, to, ch, sub, page } = o, el = id => document.getElementById(id);
    const I = root._ov = root._ov || { chart: null, ctx: null };
    I.o = o; const S = I.S = stateOf(o); if (S.cmp == null) S.cmp = true;
    const seq = root._ovSeq = (root._ovSeq || 0) + 1, alive = () => seq === root._ovSeq && currentPage === page;
    if (!root.querySelector('.ov2')) root.innerHTML = ovShell(o);
    if (!root._ovBound) {
      root._ovBound = true;
      root.addEventListener('click', e => {
        const J = root._ov;
        if (e.target.closest('[data-ovexport]')) { ovExport(J); return; }
        const t = e.target.closest('[data-ovk]');
        if (t && !e.target.closest('.ads-info-wrap')) { if (J.ctx && !J.ctx.na[t.dataset.ovk]) { J.S.k = t.dataset.ovk; drawOvChart(J); } return; }
        const b = e.target.closest('.ov2-ch[aria-expanded]'); if (b) { const tr = b.closest('tr'), c2 = tr.dataset.ovch, open = b.getAttribute('aria-expanded') !== 'true';
          J.S.open[c2] = open; b.setAttribute('aria-expanded', open); tr.classList.toggle('ov2-open', open);
          root.querySelectorAll('tr.ov2-sub').forEach(r => { if (r.dataset.ovp === c2) r.style.display = open ? '' : 'none'; }); }
      });
    }
    try { await ensureSalesSummary(from, to, () => { if (alive()) window.renderSalesOverview(o); }); }
    catch (e) { if (window.showError) showError('โหลดยอดขายไม่สำเร็จ: ' + e.message); return; }
    if (!alive()) return;
    await ensureSalesDone();
    if (!alive()) return;

    const rowsAll = salesRows(from, to, ch, sub), R = cmpRange(from, to, ch), P = cancelPending(to, ch), noCmp = !!(R.none || R.noPrev);
    noteSalesStatus(page, R, P);
    const one = from === to, CF = one ? dayAdd(to, -13) : from, B = buckets(CF, to), PW = !B.monthly && prevShiftN(from, to) === 1 ? 'เดือนก่อน' : 'ช่วงก่อน';
    const cRows = noCmp ? [] : salesRows(R.cf, R.ct, ch, sub), pRows = noCmp ? [] : salesRows(R.pf, R.pt, ch, sub), T = tot(rowsAll), cC = tot(cRows), cP = tot(pRows);
    // ป้ายเทียบ: ตัวเลขใหญ่นับถึงวันสุดท้ายที่เลือก แต่เทียบถึงวันที่ยอดเข้าครบ → เขียนยอดของช่วงที่เทียบไว้ข้างป้ายเสมอ
    const chipT = (a, b, Q = R) => { const x = Q.none || Q.noPrev ? { text: '—', tip: Q.tip } : cmpBadge(a, b, Q.tip); return x.text === '—' ? `<span class="ui-chip" title="${esc(x.tip || '')}">—</span>` : chipS((a - b) / b * 100, false, x.tip); };
    const cmpD = (a, b, Q = R) => { const c = chipT(a, b, Q); return Q.none || Q.noPrev ? `<span title="${esc(Q.tip || '')}">${Q.noPrev ? 'ไม่มีข้อมูลช่วงก่อน' : 'รอข้อมูล ' + Q.late.join(' / ')}</span>` : />—</.test(c) ? c : `${c}<span>${Q.ct < to ? `ถึง ${dLbl(Q.ct)} ${fmt(a)}<br>` : ''}${PW} ${fmt(b)}</span>`; };
    const totCmp = chipT(cC.rev, cP.rev);

    root.querySelector('.ov2').classList.remove('ov2-sk');
    const revTip = ch ? `ยอดขายของ ${esc(ch)}<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน และ CN` : M.rev.tip;
    el('ovRevL').innerHTML = (ch ? 'ยอดขาย ' + esc(sub ? subLbl(ch, sub) : ch) : 'ยอดขายรวม') + ' ' + fbeInfoIcon('ov-i-rev', revTip);
    const c0 = { from, to, ch, sub, R, noCmp, rowsAll }, rows = ovRows(c0), mt = rows.find(r => r.wait), waitAll = !!mt && ch === mt.ch, waitTxt = '<span class="ov-pend">รอข้อมูลจากห้าง</span>';
    el('ovRevV').textContent = waitAll ? '—' : fmt(T.rev);
    el('ovRevD').innerHTML = waitAll ? `${waitTxt}<span>${PW} ${fmt(cP.rev)}</span>` : cmpD(cC.rev, cP.rev) + (mt ? `<span class="ov-pend">รอข้อมูล Modern Trade (${PW} ${fmt(mt.pv)})</span>` : '');   // ผลต่างรวมนับ Modern Trade ที่ยังไม่มีไฟล์ = บอกบนหน้าเลย
    const on = l => sumOf(l.filter(r => ONLINE_CHS.includes(r.channel)), 'net_revenue'), onl = el('ovOnl');
    onl.style.display = ch ? 'none' : '';
    if (!ch) onl.innerHTML = `<span class="ov2-lb">เฉพาะออนไลน์ ${fbeInfoIcon('ov-i-onl', '<b>รวม</b> TikTok / Shopee / Facebook / Lazada<br><b>ไม่รวม</b> ตัวแทน และ Modern Trade เพราะสั่งซื้อเป็นล็อตใหญ่ ไม่มีคำสั่งซื้อทุกวัน')}</span><b>${fmt(on(rowsAll))}</b><span class="ov2-d">${cmpD(on(cRows), on(pRows))}</span>`;
    const custOk = !ch || ch === 'Facebook', put = (k, v, d) => { el('ov-v-' + k).textContent = v; el('ov-d-' + k).innerHTML = d; };
    put('ord', waitAll ? '—' : fmt(T.ord), waitAll ? waitTxt : cmpD(cC.ord, cP.ord));
    put('aov', T.aov ? fmt(T.aov) : '—', T.aov ? cmpD(cC.aov, cP.aov) : '<span>ไม่คำนวณ AOV ของช่องทางนี้</span>');
    put('cust', custOk ? '…' : '—', custOk ? '&nbsp;' : '<span title="ช่องทางนี้ไม่เปิดเผยหมายเลขโทรศัพท์">นับเฉพาะ Facebook</span>');
    put('canc', isBulkChannel(ch) ? '—' : fmt(T.cr), isBulkChannel(ch) ? '<span>ไม่มียอดยกเลิกของช่องทางนี้</span>' : `<span>${pct1(T.cpct)} ของยอดก่อนหักยกเลิก</span>${P ? `<span class="ov-pend">ยังไม่รวม ${P.chs.join(' / ')} ${P.mon}</span>` : ''}`);

    // กราฟ: รายวัน (≤ 1 เดือน) / รายเดือน · เส้นประหลังวันที่ยอดเข้าครบ · วันที่ยังไม่มียอดเลยไม่วาดเส้น
    const capIdx = !R.cut ? B.list.length : B.monthly ? B.list.length - 2 : one || !R.none ? B.list.indexOf(R.ct) : -1;
    const src = one ? salesRows(CF, to, ch, sub) : rowsAll, cur = series(src, B);
    const empty = B.list.map((_, i) => !B.monthly && R.cut && !R.none && i > capIdx && !(cur.rev[i] > 0) && !(cur.ord[i] > 0)), hide = a => a.map((v, i) => empty[i] ? null : v);
    ['rev', 'ord', 'aov', 'canc'].forEach(k => { cur[k] = hide(cur[k]); });
    const pr = getPrevPeriodRange(from, to), PL = B.monthly || R.noPrev || one || !pr.from ? [] : prevDayList(from, to), showPrev = PL.some(Boolean);
    const PB = { monthly: false, list: PL.map((d, i) => d || '-' + i), key: r => r.date }, prevRows = showPrev ? salesRows(pr.from, pr.to, ch, sub) : [], noDay = a => a.map((v, i) => PL[i] ? v : null);
    let prv = null; if (showPrev) { prv = series(prevRows, PB); ['rev', 'ord', 'aov', 'canc'].forEach(k => { prv[k] = noDay(prv[k]); }); }
    const pickV = (list, BB, c2, s2) => series(list.filter(r => r.channel === c2 && (!s2 || (r.sub_channel || NOSUB) === s2)), BB).rev;
    const c = { ...c0, P, B, capIdx, PW, vec: (a, b) => hide(pickV(src, B, a, b)), vecP: showPrev ? (a, b) => noDay(pickV(prevRows, PB, a, b)) : null };
    const chLines = ch ? [] : CH_ORDER.filter(x => cur.ch[x]).map(x => ({ c: x, d: cur.ch[x] }));
    if (waitAll) cur.rev = cur.rev.map(() => null);
    I.ctx = { B, cur, prv, cust: null, prvCust: null, capIdx, showPrev, one, PW, na: { cust: !custOk, aov: !T.aov, canc: isBulkChannel(ch) }, chLines, prevLbl: PL.map(d => d ? dLbl(d) : '') };
    drawOvChart(I);

    const total = { wait: waitAll, ch: ch || '', name: 'รวม', t: T, cu: cC.rev, pv: cP.rev, d: cC.rev - cP.rev, aov: T.aov };
    I.exp = { rows, total, from, to, R, PW, noCmp };
    const rng = (a, b) => a === b ? dLbl(a) : `${dLbl(a)} – ${dLbl(b)}`;
    el('ovCmpTxt').textContent = noCmp ? '' : `เทียบ ${rng(R.cf, R.ct)} กับ ${rng(R.pf, R.pt)}`;
    el('ovTblH').textContent = 'ยอดขายแยกตาม' + (ch === 'Facebook' ? 'เพจ' : ch && ch !== 'ตัวแทน' ? 'ร้าน' : 'ช่องทาง');
    el('ovTblI').innerHTML = fbeInfoIcon('ov-i-tbl', (noCmp ? '' : `<b>แถบสี</b> ผลต่างของยอดขายเทียบ${PW} ขวาของเส้นกลาง = เพิ่มขึ้น · ซ้าย = ลดลง<br><b>ผลต่าง</b> นับถึงวันที่ยอดเข้าครบทุกช่องทาง (${dLbl(R.ct)}) · ทุกแถวรวมกัน = แถวรวม<br>`)
      + `<b>กราฟเล็ก</b> ยอดขาย${B.monthly ? 'รายเดือน' : 'รายวัน'} แต่ละแถวใช้สเกลของตัวเอง${showPrev ? ` · เส้นประ = ${PW}` : ''}<br><b>รวม</b> ตัวแทน และ Modern Trade · <b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน และ CN<br><b>Modern Trade</b> ห้างส่งยอดเป็นรายเดือน ระหว่างรอข้อมูล ผลต่างจะแสดงเป็นลดลงเต็มจำนวน<br><b>AOV</b> และ <b>ยกเลิก / คืน</b> ไม่รวมตัวแทน และ Modern Trade`);
    const w = noCmp ? [21, 14, 20, 21, 8, 7, 9] : [17, 11, 19, 10, 21, 7, 6, 9];
    el('ovTbl').querySelectorAll('colgroup').forEach(x => x.remove());
    el('ovTbl').insertAdjacentHTML('afterbegin', `<colgroup>${w.map(x => `<col style="width:${x}%">`).join('')}</colgroup>`);
    el('ovThead').innerHTML = `<tr><th>ช่องทาง</th><th>ยอดขาย / สัดส่วน</th><th>${noCmp ? 'สัดส่วนยอดขาย' : 'ลดลง / เพิ่มขึ้น'}</th>${noCmp ? '' : '<th>ผลต่าง</th>'}<th>ยอดขาย${B.monthly ? 'รายเดือน' : 'รายวัน'}</th><th>ออเดอร์</th><th>AOV</th><th>ยกเลิก / คืน</th></tr>`;
    el('ovTbody').innerHTML = rows.length ? ovTableHtml(I, c, rows, total, totCmp) : `<tr><td colspan="${w.length}" class="empty">ไม่มียอดขายในช่วงนี้</td></tr>`;
    if (window.trWarm) setTimeout(() => window.trWarm(root), 0);

    // ลูกค้า Facebook: ยอดรวม (ไม่ซ้ำทั้งช่วง) + เส้นกราฟ — ขึ้นทีหลังไม่บล็อกส่วนอื่น
    if (custOk) {
      try {
        const RF = cmpRange(from, to, 'Facebook'), noF = RF.none || RF.noPrev;   // เทียบถึงวันที่ยอด Facebook ครบ ไม่ต้องรอช่องทางอื่น
        const [n, nc, np, ser, pser] = await Promise.all([
          fetchUniqueCustomers(from, to, 'Facebook', sub),
          noF ? null : fetchUniqueCustomers(RF.cf, RF.ct, 'Facebook', sub), noF ? null : fetchUniqueCustomers(RF.pf, RF.pt, 'Facebook', sub),
          supaRpc('fb_customers_series', { p_from: CF, p_to: to, p_sub: sub || null, p_month: B.monthly }),
          showPrev ? supaRpc('fb_customers_series', { p_from: pr.from, p_to: pr.to, p_sub: sub || null, p_month: false }) : null]);
        if (!alive()) return;
        put('cust', n || salesRows(from, to, 'Facebook', sub).length ? fmt(n) : '—', cmpD(nc, np, RF));
        const m = Object.fromEntries((ser || []).map(x => [x[0], x[1]]));
        I.ctx.cust = B.list.map((b, i) => !B.monthly && b > RF.ct ? null : (m[b] || 0));
        if (pser) { const pm = Object.fromEntries(pser.map(x => [x[0], x[1]])); I.ctx.prvCust = PL.map(d => d ? (pm[d] || 0) : null); }
        if (S.k === 'cust') drawOvChart(I);
      } catch (e) { if (alive()) put('cust', '—', '&nbsp;'); console.warn('customers', e.message); }
    }
  }

  // ===== โครงหน้า (ภาพรวมรายช่องทาง) =====
  function shell(o) {
    const unit = o.ch === 'Facebook' ? 'เพจ' : 'ร้าน';
    const segAlt = o.hub ? 'แยก' + unit : 'แยกช่องทาง';   // (2026-12-08) กราฟรายวันแยกช่องทางไม่แสดง Modern Trade (ห้างส่งยอดเป็นรายเดือน ลงวันที่ 1)
    const go = o.hub && o.adsPage ? `<button class="btn btn-ghost" type="button" data-ovgo="${o.adsPage}">ดูหน้า ${esc(o.adsName || 'Ads')} →</button>` : '';
    const head = o.hub
      ? `<th>${unit}</th><th>ยอดขาย</th><th title="ยอดขายของแถว ÷ ยอดขายรวม ${esc(o.ch)}">สัดส่วน</th><th>ออเดอร์</th><th title="ยอดขาย ÷ ออเดอร์">AOV</th>
         <th title="ค่า Ads ที่ยิงให้${unit}นั้น · แหล่งเดียวกับหน้า Ad Performance">ค่า Ads</th><th title="% ค่า Ads = ค่า Ads ÷ ยอดขาย ของแถวเดียวกัน (ยิ่งต่ำยิ่งดี) · ROAS = ยอดขาย ÷ ค่า Ads">% ค่า Ads</th><th id="${idOf(o, 'ovCmpTh')}">ยอดขาย เทียบเดือนก่อน</th><th>ยกเลิก / คืน</th>`
      : `<th>ช่องทาง</th><th>ยอดขาย</th><th title="ยอดขายของแถว ÷ ยอดรวมทุกช่องทาง">สัดส่วน</th><th>ออเดอร์</th>
         <th title="ยอดขาย ÷ ออเดอร์ · ตัวแทน / MT ไม่คิด">AOV</th><th id="${idOf(o, 'ovCmpTh')}">ยอดขาย เทียบเดือนก่อน</th><th>ยกเลิก / คืน</th>`;
    const cols = o.hub ? 9 : 7;
    const L = o.hub ? layGet(o) : null, mode = stateOf(o).mode, noTbl = !!(L && L.w === 0);
    return `<div class="ov" data-mode="${mode}">
      <section class="ui-metrics ov-sk" id="${idOf(o, 'ovTiles')}" aria-label="ตัวเลขหลัก"${L ? ` style="min-height:${L.t}px;"` : ''}>${metList(o).map(m => `<div class="ui-metric is-static"><span class="ui-metric-l">${m.name}</span><span class="ui-metric-v">—</span><span class="ui-metric-d">&nbsp;</span></div>`).join('') + (o.extraTiles || []).map(x => `<div class="ui-metric is-static"><span class="ui-metric-l">${x.name}</span><span class="ui-metric-v">—</span><span class="ui-metric-d">&nbsp;</span></div>`).join('')}</section>
      <div class="${o.hub ? 'ov-row' : ''}" style="${o.hub ? '' : 'display:contents;'}"><div class="ov-card"><div class="ov-head"><div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;"><h2>แนวโน้ม<span id="${idOf(o, 'ovGrain')}">รายวัน</span></h2>
        <div class="ov-seg" role="group" aria-label="มุมมองกราฟ"><button type="button" data-ovmode="metric" aria-pressed="${mode === 'metric'}">ตัวเลขที่เลือก</button><button type="button" data-ovmode="channel" aria-pressed="${mode === 'channel'}"${noTbl ? ' hidden' : ''}${o.hub ? '' : ' data-tip="กราฟรายวัน<b>ไม่รวม</b> Modern Trade (ห้างส่งยอดเป็นรายเดือน) · กราฟรายเดือนรวม"'}>${segAlt}</button></div>${go}</div>
        <div class="ov-leg" id="${idOf(o, 'ovLegend')}"></div></div><div class="ov-chart"><canvas id="${idOf(o, 'ovChart')}"></canvas></div></div>
      <div class="ov-card" id="${idOf(o, 'ovTblCard')}" style="padding:16px 0 4px;${noTbl ? 'display:none;' : ''}"><div class="ov-head" style="padding:0 18px;"><h2>${o.hub ? 'แยกตาม' + unit : 'แยกตามช่องทาง'}</h2><button class="btn btn-ghost" type="button" onclick="exportTable('${idOf(o, 'ovTbl')}')"><i class="ui-ic ic-dl"></i> Export</button></div>
        <div style="overflow-x:auto;${L && L.w ? `min-height:${L.w}px;` : ''}"><table class="ov-tbl" id="${idOf(o, 'ovTbl')}" data-no-page><thead><tr>${head}</tr></thead>
          <tbody id="${idOf(o, 'ovTbody')}"><tr><td colspan="${cols}" class="empty">กำลังโหลด...</td></tr></tbody></table></div></div></div></div>`;
  }

  // (2026-12-24) ตัวช่วยกลางให้หน้าที่แยกไฟล์ใช้สูตร / หน้าตาชุดเดียวกัน (fbhub.js)
  window._ovKit = { esc, num, css, pct1, tS, tA, chipS, signed, buckets, series, sumOf, sumAds, tot, adsCapOf, subGroups, sparkSvg, mLbl, NOSUB, peakPlugin, injectCss: () => { injectCss(); injectCssOv(); } };

  // (2026-11-05) วางโครงหน้าอย่างเดียว (ยังไม่มีข้อมูล) — dashboard.html เรียกทันทีที่เปิดหน้าภาพรวมรายช่องทาง ก่อนรอยอดขาย / ค่า Ads
  window.salesOverviewShell = function (o) { injectCss(); if (o && o.root && !o.root.querySelector('.ov')) o.root.innerHTML = shell(o); };

  // ===== หน้า =====
  // o = { root, from, to, ch, sub, page, hub?, skipEnsure?, ads? (แถวค่า Ads ของช่องทาง: date, subChannel, ads, source), adsTip?, adsPage?, adsName?, extraTiles? }
  window.renderSalesOverview = async function (o) {
    if (!o.hub) return renderOverviewPage(o);
    injectCss();
    const { root, from, to, ch, sub, page } = o;
    const I = root._ov = root._ov || { chart: null, ctx: null };
    I.o = o; I.S = stateOf(o);
    const S = I.S;
    const seq = (root._ovSeq = (root._ovSeq || 0) + 1);
    const alive = () => seq === root._ovSeq && currentPage === page;
    if (!root.querySelector('.ov')) root.innerHTML = shell(o);
    // ปุ่มต่าง ๆ ผูกครั้งเดียว (อ่านสถานะล่าสุดจาก root._ov ทุกครั้ง)
    if (!root._ovBound) {
      root._ovBound = true;
      root.addEventListener('click', e => {
        const J = root._ov, T = J.S;
        const t = e.target.closest('[data-ovk]');
        if (t && !e.target.closest('.ads-info-wrap')) { const k = t.dataset.ovk, sel = { ...T.sel, [k]: !T.sel[k] };
          if (Object.values(sel).some(Boolean)) { T.sel = sel; T.mode = 'metric'; t.classList.toggle('is-on', !!sel[k]); t.setAttribute('aria-pressed', !!sel[k]); syncSeg(J); drawChart(J); } return; }
        const m = e.target.closest('[data-ovmode]'); if (m) { T.mode = m.dataset.ovmode; syncSeg(J); drawChart(J); return; }
        const g = e.target.closest('[data-ovgo]'); if (g) { const p = g.dataset.ovgo; showPage(p, null, document.querySelector(`.nav-item[onclick*="'${p}'"]`)); return; }
        const b = e.target.closest('.ov-ch[aria-expanded]'); if (b) { const tr = b.closest('tr'), c2 = tr.dataset.ovch, open = b.getAttribute('aria-expanded') !== 'true';
          T.open[c2] = open; b.setAttribute('aria-expanded', open); tr.classList.toggle('ov-open', open);
          root.querySelectorAll('tr.ov-sub').forEach(r => { if (r.dataset.ovp === c2) r.style.display = open ? '' : 'none'; }); }
      });
    }
    function syncSeg(J) { root.querySelectorAll('[data-ovmode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ovmode === J.S.mode));
      const ov = root.querySelector('.ov'); if (ov) ov.dataset.mode = J.S.mode; }
    syncSeg(I);

    if (!o.skipEnsure) {
      try { await ensureSalesSummary(from, to, () => { if (alive()) window.renderSalesOverview(o); }); }
      catch (e) { if (window.showError) showError('โหลดยอดขายไม่สำเร็จ: ' + e.message); return; }
      if (!alive()) return;
      await ensureSalesDone();
      if (!alive()) return;
    }

    const rowsAll = salesRows(from, to, ch, sub), total = tot(rowsAll);
    const R = cmpRange(from, to, ch), P = cancelPending(to, ch);
    noteSalesStatus(page, R, P);
    const noCmp = R.none || R.noPrev;   // (2026-10-19) noPrev = ช่วงก่อนอยู่ก่อนวันที่ระบบเริ่มมีข้อมูล
    const cC = noCmp ? null : tot(salesRows(R.cf, R.ct, ch, sub)), cP = noCmp ? null : tot(salesRows(R.pf, R.pt, ch, sub));
    // ป้ายเทียบ + ค่าของช่วงก่อน (ตัวเลขเต็ม) · ไม่มีช่วงก่อน / ช่วงก่อนน้อยกว่า 10% ของช่วงนี้ = "—" เหตุผลอยู่ใน tooltip
    const badgeW = (a, b, none, tip, inv, fv) => { if (none) return `<span class="ui-chip" title="${esc(tip)}">—</span>`;
      const x = cmpBadge(a, b, tip); if (x.text === '—') return `<span class="ui-chip" title="${esc(x.tip || '')}">—</span>`;
      return chipOf((a - b) / b * 100, inv, x.tip) + `<span>ช่วงก่อน ${(fv || fmt)(b)}</span>`; };
    // (2026-12-07) ป้ายเทียบนับถึงวันที่ยอดเข้าครบ (R.ct) แต่ตัวเลขใหญ่รวมถึงวันสุดท้ายที่เลือก → บอกบนการ์ดว่านับถึงวันไหน + ยอดของช่วงที่เทียบจริง
    const cutTxt = (at, a, b, fv) => `<span>ถึง ${dLbl(at)}: ${(fv || fmt)(a)} · ช่วงก่อน ${(fv || fmt)(b)}</span>`;
    const badge = (a, b, fv) => { const h = badgeW(a, b, noCmp, R.tip, false, fv); return !noCmp && R.ct && R.ct < to && /ช่วงก่อน /.test(h) ? h.replace(/<span>ช่วงก่อน [^<]*<\/span>$/, cutTxt(R.ct, a, b, fv)) : h; };
    const custOk = !ch || ch === 'Facebook';
    const vals = { rev: fmt(total.rev), ord: fmt(total.ord), aov: total.aov ? fmt(total.aov) : '—', cust: custOk ? '…' : '—', canc: fmt(total.cr) };
    const deltas = { rev: badge(cC && cC.rev, cP && cP.rev), ord: badge(cC && cC.ord, cP && cP.ord), aov: badge(cC && cC.aov, cP && cP.aov),
      cust: custOk ? '&nbsp;' : '<span title="ช่องทางนี้ไม่เปิดเผยหมายเลขโทรศัพท์">นับได้เฉพาะ Facebook</span>',
      canc: `<span>${pct1(total.cpct)} ของยอดก่อนตัดออก</span>${P ? `<span class="ov-pend">ยังไม่รวม ${P.chs.join(' / ')} ${P.mon}</span>` : ''}` };
    const totCmp = (() => { if (noCmp || !cP || !cP.rev || cP.rev < cC.rev * 0.1) return { t: '—', cls: '' }; return { t: chipOf((cC.rev - cP.rev) / cP.rev * 100), cls: '' }; })();

    // ===== ค่า Ads + ROAS (เฉพาะหน้าภาพรวมรายช่องทาง) =====
    let A = null;
    if (o.hub) {
      const adsAll = o.ads || [];
      const adsBy = (f, t) => adsAll.filter(a => a.date >= f && a.date <= t && (!sub || a.subChannel === sub));
      const adsIn = adsBy(from, to), totAds = sumAds(adsIn);
      // PR (Facebook): ไม่มีเพจ → นับเฉพาะตอนไม่ได้เลือกเพจ · อยู่ในค่า Ads รวม ไม่อยู่ใน ROAS
      const prBy = (f, t) => sub ? [] : (o.adsPR || []).filter(a => a.date >= f && a.date <= t);
      const prIn = prBy(from, to), totPR = sumAds(prIn);
      const AC = adsCapOf(adsAll, to);
      const salesCap = R.none ? dayAdd(from, -1) : R.ct;   // วันล่าสุดที่ยอดขายเข้าครบ
      const capC = AC.cap && AC.cap < salesCap ? AC.cap : salesCap;   // วันล่าสุดที่ทั้งยอดขายและค่า Ads เข้าครบ
      const noneA = capC < from || !!R.noPrev, pA = noneA ? null : getPrevPeriodRange(from, capC);
      const tipA = R.noPrev ? R.tip : noneA ? 'ยอดขาย / ค่า Ads ของช่วงนี้ยังเข้าไม่ครบ จึงยังไม่เทียบกับช่วงก่อน'
        : `เทียบ ${dLbl(from)} – ${dLbl(capC)} กับ ${dLbl(pA.from)} – ${dLbl(pA.to)}` + (capC < to ? ` · ไม่นับตั้งแต่ ${dLbl(dayAdd(capC, 1))} เพราะยอดขาย / ค่า Ads ยังเข้าไม่ครบ` : '');
      const aCur = noneA ? 0 : sumAds(adsBy(from, capC)), aPrev = noneA ? 0 : sumAds(adsBy(pA.from, pA.to));
      const rCur = noneA ? 0 : sumOf(salesRows(from, capC, ch, sub), 'net_revenue'), rPrev = noneA ? 0 : sumOf(salesRows(pA.from, pA.to, ch, sub), 'net_revenue');
      vals.ads = fmt(totAds + totPR);
      if (o.ch === 'Facebook') {   // (2026-11-18) คนทักจาก Meta — ชุดเดียวกับการ์ด ทักแชท หน้า Facebook Ads
        const mc = o.msg && !sub ? o.msg.cur.filter(r => r.date >= from && r.date <= to) : null,   /* (2026-12-08) เลือกวันเดียว: ข้อมูลกราฟ 14 วัน การ์ดนับเฉพาะช่วงที่เลือก */ mp = o.msg && !sub ? (o.msg.prev || []) : [], sm = (a, f) => a.reduce((t, r) => t + (+r[f] || 0), 0);
        if (!mc) { vals.msg = '—'; deltas.msg = `<span>${sub ? 'ดูรายเพจได้ที่หน้า Facebook Ads' : (o.msg === null ? 'โหลดไม่สำเร็จ' : '&nbsp;')}</span>`; }
        else { const n = sm(mc, 'msg'), sp = sm(mc, 'spend'), pn = sm(mp, 'msg'); vals.msg = fmt(n);
          deltas.msg = (pn > 0 && !R.noPrev ? chipOf((n - pn) / pn * 100, false, 'เทียบกับช่วงวันเดียวกันของเดือนก่อน · ช่วงก่อน ' + fmt(pn)) : '') + `<span>${n > 0 ? fmt(sp / n) + ' บาท / การทัก' : 'ไม่มีในช่วงนี้'}</span>`; }
      }
      // ใช้ตัวคิดเดียวกับหน้า Ads (roasCapOf): วันล่าสุดที่มีทั้งยอดขายและค่า Ads → ตัวเลขเท่ากันทุกหน้า
      const byD = {}; rowsAll.forEach(r => { (byD[r.date] = byD[r.date] || { date: r.date, rev: 0, ads: 0 }).rev += num(r.net_revenue); });
      adsIn.forEach(a => { (byD[a.date] = byD[a.date] || { date: a.date, rev: 0, ads: 0 }).ads += a.ads; });
      if (AC.cap) Object.values(byD).forEach(d => { if (d.date > AC.cap) d.partial = true; });   // วันที่ค่า Ads บางแหล่งยังไม่เข้า (เช่น Shopee วันนี้มีแค่ Product/Shop Ads) = ยังไม่ครบ
      const RC = window.roasCapOf ? window.roasCapOf(Object.values(byD)) : { cap: '', rev: total.rev, ads: totAds };
      const rRo = RC.cap ? RC.rev : total.rev, aRo = RC.cap ? RC.ads : totAds;
      const adsPct = '';   // (2026-11-18) % อยู่ที่การ์ด % ค่า Ads แล้ว ไม่โชว์ซ้ำ
      const prCur = noneA ? 0 : sumAds(prBy(from, capC)), prPrev = noneA ? 0 : sumAds(prBy(pA.from, pA.to));
      const adsSub = totPR > 0 ? `Conversion ${fmt(totAds)} · PR ${fmt(totPR)}` : adsPct;
      deltas.ads = noneA ? (adsSub ? `<span>${adsSub}</span>` : badgeW(0, 0, true, tipA)) : (adsSub ? badgeW(aCur + prCur, aPrev + prPrev, false, tipA, true).replace(/<span>ช่วงก่อน [^<]*<\/span>$/, '') + `<span>${adsSub}</span>` : badgeW(aCur + prCur, aPrev + prPrev, false, tipA, true));
      if (!noneA && !adsSub && capC < to) deltas.ads = deltas.ads.replace(/<span>ช่วงก่อน [^<]*<\/span>$/, cutTxt(capC, aCur + prCur, aPrev + prPrev));   // ค่า Ads บางแหล่งเข้าช้า → เทียบถึงวันที่เข้าครบ
      // (2026-11-17) ROAS / % ค่า Ads นับถึงวันล่าสุดที่ทั้งยอดขายและค่า Ads เข้าครบ (capC) — ไม่เอายอดขายของวันที่ค่า Ads ยังไม่เข้ามาหาร · เท่ากันทั้งการ์ด แถวรวม และหน้า Ads
      vals.roas = roasTxt(rRo, aRo);
      { const pc = window.adPctOf(rCur, aCur), pp = window.adPctOf(rPrev, aPrev), ok = !noneA && pc != null && pp != null;
        deltas.roas = window.adPctChip(ok ? pc : null, ok ? pp : null, ok ? tipA + ' · % ลดลง = ดีขึ้น' : 'ช่วงนี้หรือช่วงก่อนไม่มีค่า Ads ให้เทียบ') + (ok ? (capC < (RC.cap || to) ? `<span>ถึง ${dLbl(capC)}: ${pc.toFixed(1)}% · ช่วงก่อน ${pp.toFixed(1)}%</span>` : `<span>ช่วงก่อน ${pp.toFixed(1)}% · ${(rPrev / aPrev).toFixed(2)}x</span>`) : ''); }
      // ค่า Ads ที่เข้าช้ากว่ายอดขาย → แจ้งที่ปุ่มสถานะของหน้า (ที่เดียว ไม่ทำแถบในหน้า)
      // (2026-10-19) ค่า Ads แต่ละแหล่งมีถึงวันไหน แจ้งที่ Data Guard ของหน้า (Ads …) ที่เดียว ไม่ซ้ำที่นี่
      if (window.pageNote) window.pageNote(page, 'adsstale', null);
      // (2026-12-15) ป้าย ▲▼ % ค่า Ads รายเพจ / ร้าน เทียบเดือนก่อน — ช่วงเดียวกับการ์ด % ค่า Ads (ถึง capC) · k = null → ทั้งช่องทาง (Conversion)
      const pcRow = noneA ? null : k => { const fa = a => k == null || (a.subChannel || NOSUB) === k;
        const rc = sumOf(salesRows(from, capC, ch, k == null ? sub : k), 'net_revenue'), rp = sumOf(salesRows(pA.from, pA.to, ch, k == null ? sub : k), 'net_revenue');
        const ac = sumAds(adsBy(from, capC).filter(fa)), ap = sumAds(adsBy(pA.from, pA.to).filter(fa));
        const c1 = window.adPctOf(rc, ac), p1 = window.adPctOf(rp, ap); if (c1 == null || p1 == null) return '';
        return '<br>' + window.uiCmp(c1, p1, { dir: -1, pt: true, tip: `% ค่า Ads ${dLbl(from)} – ${dLbl(capC)}: ${c1.toFixed(1)}% · เดือนก่อน (${dLbl(pA.from)} – ${dLbl(pA.to)}): ${p1.toFixed(1)}%` }); };
      A = { pcRow, adsAll, adsBy, adsIn, totAds, prBy, prIn, totPR, prRo: RC.cap ? sumAds(prIn.filter(a => a.date <= RC.cap)) : totPR, AC, capC, rRo, aRo, roCap: RC.cap || null, SG: subGroups(rowsAll, adsIn) };
    }

    $(o, 'ovTiles').innerHTML = tilesHtml(I, { vals, deltas }); $(o, 'ovTiles').classList.remove('ov-sk');
    if (window.trWarm) setTimeout(() => window.trWarm(root), 0);
    const th = $(o, 'ovCmpTh'); if (th) th.title = R.tip || '';
    const tbody = $(o, 'ovTbody');
    if (o.hub) {
      const show = A.SG.keys.length > 1;   // ร้านเดียว (เช่น TikTok) = ซ้ำกับแผงตัวเลข → ไม่แสดงตาราง
      $(o, 'ovTblCard').style.display = show ? '' : 'none';
      tbody.innerHTML = show ? hubTableHtml(I, { from, to, sub, R, P, rowsAll, total, totCmp, adsIn: A.adsIn, totAds: A.totAds, totPR: A.totPR, prRo: A.prRo, SG: A.SG, rRo: A.rRo, aRo: A.aRo, roCap: A.roCap, pc: A.pcRow }) : '';
      const alt = root.querySelector('[data-ovmode="channel"]'); if (alt) alt.hidden = !show;
      if (!show && S.mode === 'channel') { S.mode = 'metric'; syncSeg(I); }
    } else tbody.innerHTML = rowsAll.length ? tableHtml(I, { from, to, ch, sub, R, P, rowsAll, total, totCmp }) : '<tr><td colspan="7" class="empty">ไม่มียอดขายในช่วงนี้</td></tr>';

    // กราฟ: รายวัน (≤ 1 เดือน) / รายเดือน · เส้นประหลังวันที่ยอดเข้าครบล่าสุด · เส้นประจาง = ช่วงก่อนที่ยาวเท่ากัน (เฉพาะรายวัน)
    const one = from === to, CF = one ? dayAdd(to, -13) : from;   // (2026-12-08) หน้าภาพรวมช่องทาง (hub) ด้วย   // (2026-12-08) เลือกวันเดียว: กราฟ 14 วันถึงวันที่เลือก (เหมือนหน้าแรก)
    const B = buckets(CF, to);
    $(o, 'ovGrain').textContent = B.monthly ? 'รายเดือน' : one ? 'รายวัน · 14 วันถึงวันที่เลือก' : 'รายวัน';
    const cur = series(one ? salesRows(CF, to, ch, sub) : rowsAll, B, A && (one ? A.adsBy(CF, to) : A.adsIn), A && A.capC, A && (one ? A.prBy(CF, to) : A.prIn));
    // คนทักจาก Meta รายวัน (จาก o.msg ที่หน้า Facebook ส่งมา) · วันหลังวันล่าสุดที่มีข้อมูล = ไม่วาด
    const msgSer = (rows, BB) => { if (!rows || !rows.length) return null; const ix = Object.fromEntries(BB.list.map((b, i) => [b, i])), a = BB.list.map(() => 0); let last = -1; rows.forEach(r => { const i = ix[BB.key(r)]; if (i == null) return; a[i] += r.msg; if (i > last) last = i; }); return a.map((v, i) => i > last ? null : v); };
    if (o.msg && !sub) cur.msg = msgSer(o.msg.cur, B);
    // ช่วงที่ยอดยังเข้าไม่ครบ = เส้นประ: รายวัน = หลังวันที่ครบล่าสุด · รายเดือน = เดือนสุดท้าย (ยังไม่จบเดือน)
    const capIdx = !R.cut ? B.list.length : R.none ? (one ? B.list.length - 2 : -1) : B.monthly ? B.list.length - 2 : B.list.indexOf(R.ct);
    // (2026-11-17) รายวัน: วันหลังวันที่ยอดเข้าครบล่าสุด ที่ยังไม่มียอดเลย (ยังไม่ได้อัปโหลด / ยังไม่ถึง) ไม่วาดเส้น — เดิมลากเส้นประลงไปที่ 0 ดูเหมือนยอดขายร่วง
    //   วันที่มียอดเข้ามาแล้วบางส่วนยังเป็นเส้นประเหมือนเดิม
    if (!B.monthly && R.cut && !R.none) {
      const empty = B.list.map((_, i) => i > capIdx && !((cur.rev || [])[i] > 0) && !((cur.ord || [])[i] > 0));
      ['rev', 'ord', 'aov', 'canc'].forEach(k => { if (Array.isArray(cur[k])) cur[k] = cur[k].map((v, i) => (empty[i] ? null : v)); });
      [cur.ch, cur.sub].forEach(g => Object.keys(g || {}).forEach(k => { g[k] = g[k].map((v, i) => (empty[i] ? null : v)); }));
    }
    let dashAt = null, subLines = [];
    if (A) {
      // ค่า Ads: รายวัน = ไม่วาดวันที่ยังไม่เข้า · รายเดือน = เดือนสุดท้ายเป็นเส้นประ · ROAS ไม่วาดหลังวันที่ทั้งสองฝั่งเข้าครบ
      if (A.AC.cap && !B.monthly) cur.ads = cur.ads.map((v, i) => B.list[i] > A.AC.cap ? null : v);
      const L = B.list.length;
      dashAt = { ads: B.monthly && A.AC.cap ? L - 2 : L, roas: B.monthly && A.capC < to ? L - 2 : L };
      const top = A.SG.keys.slice(0, SUB_PAL.length), rest = A.SG.keys.slice(SUB_PAL.length);
      subLines = top.map(k => ({ name: subLbl(o.ch, k), data: cur.sub[k] || B.list.map(() => 0), v: subVar(A.SG.keys, k) })).filter(s => s.data.some(v => v));
      if (rest.length) { const d = B.list.map((_, i) => rest.reduce((s, k) => s + ((cur.sub[k] || [])[i] || 0), 0)); if (d.some(v => v)) subLines.push({ name: `อื่น ๆ (${rest.length})`, data: d, v: '--text3' }); }
    }
    let prv = null, prevLbl = null;
    const showPrev = !B.monthly && !R.noPrev && !one;
    if (showPrev) { const pr = getPrevPeriodRange(from, to);
      if (pr && pr.from) { const PL = prevDayList(from, to), PB = { monthly: false, list: PL.map((d, i) => d || '-' + i), key: r => r.date };   // (2026-11-20) เส้นประ = วันเดียวกันของเดือนก่อน จับคู่ทีละวัน
        prv = series(salesRows(pr.from, pr.to, ch, sub), PB, A && A.adsBy(pr.from, pr.to), A && pr.to, A && A.prBy(pr.from, pr.to)); prevLbl = PL.map(d => d ? dLbl(d) : '');
        ['rev', 'ord', 'canc', 'aov', 'ads', 'roas'].forEach(k => { if (prv[k]) prv[k] = prv[k].map((v, i) => PL[i] ? v : null); }); if (o.msg && !sub) prv.msg = msgSer(o.msg.prev, PB); } }
    I.ctx = { B, cur, prv, cust: null, prvCust: null, capIdx, showPrev, prevLbl, dashAt, subLines };
    drawChart(I);
    if (window.UI && UI.fit) UI.fit();
    // (2026-11-05) ข้อมูลมาแล้ว: ปล่อยความสูงที่จองไว้ตอนโหลด แล้วจำความสูงจริงไว้ใช้กับโครงครั้งถัดไป
    if (o.hub) { const ts = $(o, 'ovTiles'), wr = tbody.closest('table').parentElement, card = $(o, 'ovTblCard');
      ts.style.minHeight = ''; wr.style.minHeight = '';
      laySet(o, ts.offsetHeight, card.style.display === 'none' ? 0 : wr.offsetHeight); }

    // ลูกค้า Facebook: ยอดรวม (ไม่ซ้ำทั้งช่วง) + เส้นรายวัน / รายเดือน — ขึ้นทีหลังไม่บล็อกส่วนอื่น
    if (custOk && metList(o).includes(M.cust)) {
      try {
        const [n, nc, np, ser, pser] = await Promise.all([
          fetchUniqueCustomers(from, to, 'Facebook', sub),
          noCmp ? null : fetchUniqueCustomers(R.cf, R.ct, 'Facebook', sub), noCmp ? null : fetchUniqueCustomers(R.pf, R.pt, 'Facebook', sub),
          supaRpc('fb_customers_series', { p_from: CF, p_to: to, p_sub: sub || null, p_month: B.monthly }),
          showPrev && I.ctx.prevLbl ? supaRpc('fb_customers_series', { p_from: getPrevPeriodRange(from, to).from, p_to: getPrevPeriodRange(from, to).to, p_sub: sub || null, p_month: false }) : null]);
        if (!alive()) return;
        const tile = $(o, 'ovTiles').querySelector('[data-ovk="cust"]');
        if (tile) { tile.querySelector('.ui-metric-v').textContent = n || salesRows(from, to, 'Facebook', sub).length ? fmt(n) : '—';   /* (2026-12-08) ยังไม่มีไฟล์ Facebook ของช่วงนี้ = — */ tile.querySelector('.ui-metric-d').innerHTML = noCmp ? '&nbsp;' : badge(nc, np); }
        const m = Object.fromEntries((ser || []).map(x => [x[0], x[1]]));
        I.ctx.cust = B.list.map((b, i) => i > I.ctx.capIdx ? null : (m[b] || 0));
        if (pser) { const pm = Object.fromEntries(pser.map(x => [x[0], x[1]])); I.ctx.prvCust = prevDayList(from, to).map(d => d ? (pm[d] || 0) : null); }
        if (S.sel.cust) drawChart(I);
        if (window.UI && UI.fit) UI.fit();
      } catch (e) { const tile = $(o, 'ovTiles').querySelector('[data-ovk="cust"] .ui-metric-v'); if (tile) tile.textContent = '—'; console.warn('customers', e.message); }
    }
  };
})();
