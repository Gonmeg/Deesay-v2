// fbads.js v20261113a — ไอคอนแก้ลิงก์เพจ KOL เป็นเส้น (เดิมเป็นอีโมจิ ฟอนต์ไม่ตรง) · แผงที่มา: คอนเทนต์ชื่อเดียวกันคนละเพจแยกแถว + บอกชื่อเพจ (ฐานข้อมูลยุบตาม เพจ + ชื่อคอนเทนต์)
// fbads.js v20261102b — ตัดการ์ด "กำลังดู" ด้านบน · กล่อง Funnel → % ระหว่างขั้นในแถบ Performance · ตัดตาราง Objective / ตามเพจ / Campaign (ซ่อน) ออก
// fbads.js v20261102a — หน้าตาแบบ C: แถบบน (ยอดขายจริง · ค่า Ads รวม · % ค่า Ads · ROAS) + ส่วน Performance (ตัวเลขที่ Meta นับ) · หมายเหตุใต้กราฟ / ตารางย้ายเข้า ⓘ · ช่องตอนโหลดสูงเท่าของจริง (กันหน้าเด้ง)
// fbads.js v20261015d — ROAS / % ไม่กดขยาย (สูตรอยู่หัวคอลัมน์) · แผงรายละเอียดยุบตามชื่อคอนเทนต์ 20 อันดับ + ทักแชท / ค่า Ads / ยอดขาย Meta / ROAS Meta · ตัดบรรทัดที่มาใต้ชื่อสินค้า
// fbads.js v20261015c — ผูกสินค้าจากชื่อคอนเทนต์อย่างเดียว (ไม่ใช้ชื่อแคมเปญ) · ตารางสินค้ามีทั้งยอดจริงในระบบ และตัวเลขที่ Meta นับ (คำอธิบายที่หัวคอลัมน์)
// fbads.js v20261015b — แผงที่มาแสดงเฉพาะตัวเลขที่กด + รูป Ads · ตารางสินค้า: ยอดขายจริง / ROAS แทนตัวเลขที่ Meta นับ · ที่มา = ชื่อคอนเทนต์
// fbads.js v20261015a — ตัดตาราง ตามเพจ / แคมเปญ (ดูในรายละเอียดรายวันแทน) · ค่า Ads ต่อสินค้าผูกจากชีท Ads ของทีมก่อนชื่อแคมเปญ + แบ่งกลุ่มตามยอดขาย · กดตัวเลขดูที่มา · ตาราง Ads กรองสินค้าได้
// fbads.js v20261009a — ข้อมูลช่วงที่ไม่เปลี่ยนเก็บไว้ในเครื่อง (sigCachedRpc + fb_ads_page_check) ไม่ต้องดาวน์โหลดซ้ำ
// fbads.js v20261002c — คำอธิบาย ⓘ กระชับขึ้น (ไม่มีชื่อตารางในระบบบนหน้าจอ)
// fbads.js v20261002b — คำอธิบาย ⓘ ส่วน KOL สั้นลง
// fbads.js v20261002a — การ์ดค่า Ads รวมบอกส่วนที่เป็น Ads งาน KOL (ชุดเดียวกับหน้า KOL, RPC kol_job) + boost KOL ที่ยังผูกงานไม่ได้ · ตารางเพจบอกส่วน KOL ของแต่ละเพจ
// fbads.js v20261001a — คำบนจอใช้ "Ads" ตามกฎคำยืม (เนื้อหาอื่นเหมือน v20260930b)
// fbads.js — หน้า "Facebook Ads" (Meta Marketing API → fb_ads_daily) — โหลดครั้งแรกที่กดเมนู (เหมือน supply.js) · v20260916h: ตารางรายวันตัดคอลัมน์ค่าแอดซ้ำ · 2 ประเภท Conversion / PR (MT รวมใน PR) ตัด CPAS · ตารางรายวัน Conversion อย่างเดียว · ตัดตัวกรองประเภทบนแถบ (ย้ายไปตารางแอด) · ค่าแอด Facebook = Conversion+PR (CPAS/MT ไม่นับ) · กัน daily_bucket ว่าง · PR ย้ายขึ้นก่อนตารางแอด + metric picker + กราฟเลือก metric · ตารางรายวันเลือก Conversion/รวม · แอดสูงสุด 3,000 · ส่วน PR แยก + แก้ตัวเลือก traffic · แบ่งก้อน Conversion/PR/CPAS/MT (fb_page_map) · ROAS ใช้ Conversion · ตัวกรองก้อน · tooltip ใหม่ · funnel เต็มพื้นที่ · กราฟเงินแกนเดียว · เส้นทึบ · legend สีจริง · funnel ใหม่ · กราฟเงิน (สลับ ยอด / ROAS&%) · กราฟ traffic เลือก 2 เส้น · funnel · ตารางรายวัน (Metrics) · ตัดวงกลมที่วางแอด · ต้อง RPC v2 (SQL 87)
// ข้อมูล: RPC fb_ads_page(p_from, p_to) ครั้งเดียว · ยอดขายจริง = ออเดอร์ Facebook ของเรา (mv_sales_daily) ไม่ใช่ที่ Meta นับ
// ใช้ helper ของ dashboard.html: supaRpc, makeChart, fmt, fmtB, thShort, ttcEsc, ttcEscAttr, exportTable, fbeInfoIcon, COLORS, getDateValue, chartTickColor/chartGridColor, setBgSync
// v20260930b: ยอดเงินแสดงเต็ม (ไม่ย่อ K/M) ยกเว้นตัวเลขบนแกนกราฟ
// v20260930a: ตัวกรอง / ตารางเป็นระดับ "เพจ" แทนบัญชีโฆษณา (บัญชีที่ยิงเพจเดียวกันรวมกัน · boost โพสต์ KOL แยกกลุ่ม) · CPAS → Shopee ย้ายไปหน้า Shopee Ads
(function () {
  let _data = null, _prevData = null, _prevRange = null, _seq = 0, _sortKey = 'spend', _sortDir = 'desc', _adsSortKey = 'spend', _adsSortDir = 'desc', _filterAccount = '', _filterObjective = '', _filterBucket = '';
  const BUCKET_TH = { Conversion: 'Conversion — ยิงให้เพจขาย', PR: 'PR — เพจอื่น / KOL / awareness', CPAS: 'CPAS — ยิงเข้า Shopee' };
  const OBJ_TH = { OUTCOME_SALES: 'ยอดขาย', OUTCOME_ENGAGEMENT: 'การมีส่วนร่วม', OUTCOME_TRAFFIC: 'คลิกเข้าเว็บ', OUTCOME_LEADS: 'ลูกค้าเป้าหมาย', OUTCOME_AWARENESS: 'การรับรู้', OUTCOME_APP_PROMOTION: 'แอป', MESSAGES: 'ข้อความ', CONVERSIONS: 'คอนเวอร์ชัน', LINK_CLICKS: 'คลิกลิงก์', POST_ENGAGEMENT: 'การมีส่วนร่วม', REACH: 'การเข้าถึง', VIDEO_VIEWS: 'ยอดวิว' };
  const obj = o => OBJ_TH[o] || o || '—';
  const money = n => n ? fmt(n) : '—';
  const pct = (a, b) => b ? (a / b * 100).toFixed(2) + '%' : '—';
  const TYPE_TH = { video: 'วิดีโอ', photo: 'ภาพ', album: 'อัลบั้ม', link: 'ลิงก์', unknown: '— ยังไม่ทราบ' };
  const typeTh = t => TYPE_TH[t || 'unknown'] || t;
  const skuName = sku => (typeof skuToName === 'function' ? skuToName(sku) : sku);
  const productLabel = a => !a.parent_skus ? '' : a.parent_skus.length === 1 ? skuName(a.parent_skus[0]) : a._n > 1 ? a.parent_skus.slice(0, 3).map(skuName).join(' / ') + (a.parent_skus.length > 3 ? ` +${a.parent_skus.length - 3}` : '') : `กลุ่ม: ${a.product_keyword} (${a.parent_skus.length} SKU)`;
  const per = (spend, n) => n ? fmt(spend / n) : '—';
  const roasCell = (rev, spend) => { if (!spend) return '<span style="color:var(--text3);">—</span>'; const r = rev / spend; return rev > 0 ? `<span class="ui-adp"><b>${(spend / rev * 100).toFixed(1)}%</b><small>ROAS ${r.toFixed(2)}x</small></span>` : '<span style="color:var(--text3);">—</span>'; };   // (2026-11-18) % ค่า Ads ตัวหลัก + ROAS ตัวเล็ก (ไม่ใส่สี — ยังไม่มีเป้า Facebook)
  const postUrl = p => p ? `https://www.facebook.com/${p}` : '';

  // ---- ตัวชี้วัดทั้งหมดที่ Meta ให้ (เลือก/เรียงได้ด้วย ⚙ Metrics เหมือนหน้า TikTok Ads) ----
  const M = {
    spend:           { label: 'ค่า Ads', default: true, fmt: r => fmt(r.spend), val: r => +r.spend },
    impressions:     { label: 'Impressions', default: true, fmt: r => fmt(r.impressions), val: r => +r.impressions },
    reach:           { label: 'Reach (คนที่เห็น)', default: false, fmt: r => fmt(r.reach), val: r => +r.reach },
    frequency:       { label: 'ความถี่', default: false, fmt: r => +r.reach ? (r.impressions / r.reach).toFixed(2) : '—', val: r => +r.reach ? r.impressions / r.reach : 0 },
    cpm:             { label: 'CPM (บาท/1,000 เห็น)', default: true, fmt: r => +r.impressions ? (r.spend / r.impressions * 1000).toFixed(0) : '—', val: r => +r.impressions ? r.spend / r.impressions * 1000 : 0 },
    clicks:          { label: 'คลิกทั้งหมด', default: false, fmt: r => fmt(r.clicks), val: r => +r.clicks },
    link_clicks:     { label: 'คลิกลิงก์', default: true, fmt: r => fmt(r.link_clicks), val: r => +r.link_clicks },
    ctr:             { label: 'CTR (คลิกลิงก์/เห็น)', default: true, fmt: r => pct(r.link_clicks, r.impressions), val: r => +r.impressions ? r.link_clicks / r.impressions : 0 },
    cpc:             { label: 'CPC (บาท/คลิกลิงก์)', default: false, fmt: r => per(r.spend, r.link_clicks), val: r => +r.link_clicks ? r.spend / r.link_clicks : 0 },
    post_engagement: { label: 'มีส่วนร่วม', default: true, fmt: r => fmt(r.post_engagement), val: r => +r.post_engagement },
    er:              { label: 'ER (มีส่วนร่วม/เห็น)', default: true, fmt: r => pct(r.post_engagement, r.impressions), val: r => +r.impressions ? r.post_engagement / r.impressions : 0 },
    cpe:             { label: 'บาท/การมีส่วนร่วม', default: false, fmt: r => per(r.spend, r.post_engagement), val: r => +r.post_engagement ? r.spend / r.post_engagement : 0 },
    reactions:       { label: 'ไลค์/รีแอค', default: false, fmt: r => fmt(r.reactions), val: r => +r.reactions },
    comments:        { label: 'คอมเมนต์', default: false, fmt: r => fmt(r.comments), val: r => +r.comments },
    shares:          { label: 'แชร์', default: false, fmt: r => fmt(r.shares), val: r => +r.shares },
    saves:           { label: 'เซฟ', default: false, fmt: r => fmt(r.saves), val: r => +r.saves },
    video_3s:        { label: 'ดูวิดีโอ (เริ่มเล่น)', default: false, fmt: r => fmt(r.video_3s), val: r => +r.video_3s },
    thruplay:        { label: 'ThruPlay (ดูจบ/15 วิ)', default: false, fmt: r => fmt(r.thruplay), val: r => +r.thruplay },
    cpv:             { label: 'บาท/ ThruPlay', default: false, fmt: r => per(r.spend, r.thruplay), val: r => +r.thruplay ? r.spend / r.thruplay : 0 },
    msg_started:     { label: 'ทักแชท', default: true, fmt: r => fmt(r.msg_started), val: r => +r.msg_started },
    cost_per_msg:    { label: 'บาท/การทัก', default: true, fmt: r => per(r.spend, r.msg_started), val: r => +r.msg_started ? r.spend / r.msg_started : 0 },
    purchases:       { label: 'ซื้อ (Meta นับ)', default: true, fmt: r => fmt(r.purchases), val: r => +r.purchases },
    // (2026-12-23) CVR ใช้เฉพาะตาราง Ads / โพสต์ที่ยิง · สูตรเดียวกับ "% ของคนทัก" ในการ์ด ซื้อ (Meta นับ) · คนทัก 0 = "—"
    cvr:             { label: 'CVR', default: false, tip: 'CVR (Conversion rate) = จำนวนซื้อที่ Meta นับ ÷ จำนวนทักแชท · รวมทุก Ads ที่ใช้โพสต์เดียวกัน · ไม่รวมออเดอร์ที่ Meta จับไม่ได้ · คนทักน้อยตัวเลขจะแกว่ง และเกิน 100% ได้ เพราะบางคนซื้อโดยไม่ได้เริ่มแชทใหม่', fmt: r => +r.msg_started ? (r.purchases / r.msg_started * 100).toFixed(1) + '%' : '—', val: r => +r.msg_started ? r.purchases / r.msg_started : 0 },
    purchase_value:  { label: 'มูลค่าซื้อ (Meta นับ)', default: false, fmt: r => money(+r.purchase_value), val: r => +r.purchase_value },
    cpa:             { label: 'บาท/การซื้อ (Meta)', default: false, fmt: r => per(r.spend, r.purchases), val: r => +r.purchases ? r.spend / r.purchases : 0 },
    roas_meta:       { label: '% ค่า Ads (Meta นับ)', default: false, fmt: r => +r.spend && +r.purchase_value ? window.adPctR(r.purchase_value / r.spend) : '—', val: r => +r.spend ? r.purchase_value / r.spend : 0 },
    days:            { label: 'จำนวนวันที่รัน', default: false, fmt: r => fmt(r.days ?? 0), val: r => +(r.days ?? 0) },
    period:          { label: 'ช่วงที่รัน', default: true, fmt: r => `<span style="font-family:'Sarabun',sans-serif;font-size:11px;white-space:nowrap;">${thShort(r.first_date)}${r.last_date !== r.first_date ? ' – ' + thShort(r.last_date) : ''}</span>`, val: r => r.first_date || '' }
  };
  const R = {
    revenue: { label: 'ยอดขายจริง Facebook', default: true, fmt: r => money(+r.revenue), val: r => +r.revenue },
    spend_conv: { label: 'ค่า Ads Conversion', default: true, fmt: r => money(+r.spend_conv), val: r => +r.spend_conv || 0 },
    roas:    { label: 'ROAS (ยอดจริง/Conversion)', default: false, fmt: r => +r.spend_conv && +r.revenue ? (r.revenue / r.spend_conv).toFixed(2) + 'x' : '—', val: r => +r.spend_conv ? r.revenue / r.spend_conv : 0 },
    acos:    { label: '% ค่า Ads', default: true, fmt: r => roasCell(+r.revenue, +r.spend_conv), val: r => +r.revenue ? (+r.spend_conv || 0) / r.revenue * 100 : 0 }
  };
  const TRAF_KEYS = ['spend_conv','msg_started','cost_per_msg','link_clicks','ctr','cpc','post_engagement','er','impressions','reach','frequency','cpm','purchases','cpa','thruplay','revenue','roas','acos','spend'];
  const mv = (k, r) => (R[k] ? R[k].val : M[k].val)(r);
  const mlabel = k => (R[k] ? R[k].label : M[k].label);
  let _moneyMode = 'money';
  const grid = () => (typeof isLightTheme === 'function' && isLightTheme()) ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.06)';
  const axis = (color, cb, title) => ({ ticks: { color: color || chartTickColor(), font: { family: 'Sarabun', size: 10 }, callback: cb, maxTicksLimit: 6 }, grid: { color: grid(), drawBorder: false }, border: { display: false }, title: title ? { display: true, text: title, color: color || chartTickColor(), font: { family: 'Sarabun', size: 10 } } : undefined });
  const xaxis = () => ({ ticks: { color: chartTickColor(), font: { family: 'Sarabun', size: 10 }, maxTicksLimit: 14, maxRotation: 0 }, grid: { display: false }, border: { display: false } });
  // legend: ใช้สีเส้นจริง (ไม่ใช่สีพื้นจางๆ) + สัญลักษณ์เป็นเส้น
  const legendOpts = () => ({ position: 'top', align: 'end', labels: { color: (typeof chartLegendColor === 'function' ? chartLegendColor() : chartTickColor()), font: { family: 'Sarabun', size: 11 }, boxWidth: 28, boxHeight: 3, usePointStyle: false,
    generateLabels: chart => Chart.defaults.plugins.legend.labels.generateLabels(chart).filter(l => !chart.data.datasets[l.datasetIndex]._prev).map(l => { const ds = chart.data.datasets[l.datasetIndex]; l.fillStyle = ds.borderColor; l.strokeStyle = ds.borderColor; l.lineWidth = 0; return l; }) } });
  // tooltip: กล่องสะอาด ฟอนต์ Sarabun จุดสีตามเส้น
  const tooltipOpts = callbacks => { const light = typeof isLightTheme === 'function' && isLightTheme(); return {
    backgroundColor: light ? 'rgba(255,255,255,0.97)' : 'rgba(22,22,32,0.96)', titleColor: light ? '#1a1a2e' : '#f0f0f5', bodyColor: light ? '#3a3a55' : '#c8c8d8', footerColor: light ? '#6b6b85' : '#9090a8',
    borderColor: light ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.12)', borderWidth: 1, padding: 10, cornerRadius: 8, caretSize: 6,
    titleFont: { family: 'Sarabun', size: 12, weight: '700' }, bodyFont: { family: 'Sarabun', size: 12 }, footerFont: { family: 'Sarabun', size: 11, weight: '400' },
    usePointStyle: true, boxWidth: 8, boxHeight: 8, boxPadding: 5, titleMarginBottom: 6, bodySpacing: 4, footerMarginTop: 6, callbacks }; };
  const line = (label, data, color, opts) => Object.assign({ label, data, borderColor: color, backgroundColor: color, borderWidth: 1.8, tension: 0.35, pointRadius: 0, pointHoverRadius: 4, fill: false }, opts || {});
  const ORDER = ['spend','impressions','reach','frequency','cpm','clicks','link_clicks','ctr','cpc','post_engagement','er','cpe','reactions','comments','shares','saves','video_3s','thruplay','cpv','msg_started','cost_per_msg','purchases','purchase_value','cpa','roas_meta','days','period'];
  function registerMetrics() {
    if (typeof METRIC_CONFIGS === 'undefined' || typeof metricState === 'undefined') return false;
    if (!METRIC_CONFIGS.fbaCamp) {
      const meta = {}; ORDER.forEach(k => { meta[k] = { label: M[k].label, default: M[k].default }; });
      METRIC_CONFIGS.fbaCamp = { order: [...ORDER], meta };
      // (2026-09-28) ตาราง "แอด / โพสต์ที่ยิง" ค่าเริ่มต้นของทุกคน: ค่าแอด · ทักแชท · บาท/การทัก · ซื้อ · มูลค่าซื้อ · บาท/การซื้อ · ROAS (Meta นับ)
      const ADS_DEF = ['spend','msg_started','cost_per_msg','purchases','cvr','purchase_value','cpa','roas_meta'];
      const ADS_ALL = [...new Set([...ADS_DEF, ...ORDER])];   // ORDER + cvr
      const adsMeta = {}; ADS_ALL.forEach(k => { adsMeta[k] = { label: M[k].label, default: ADS_DEF.includes(k) }; });
      METRIC_CONFIGS.fbaAds = { order: ADS_DEF.concat(ORDER.filter(k => !ADS_DEF.includes(k) && k !== 'days'), ['days']), meta: adsMeta };
      const dmeta = { revenue: { label: R.revenue.label, default: true }, spend_conv: { label: R.spend_conv.label, default: true }, roas: { label: R.roas.label, default: true }, acos: { label: R.acos.label, default: true } };
      ORDER.filter(k => k !== 'spend' && k !== 'days' && k !== 'period').forEach(k => { dmeta[k] = { label: M[k].label, default: ['impressions','reach','cpm','link_clicks','ctr','msg_started','cost_per_msg'].includes(k) }; });   // (2026-09-28) ค่าเริ่มต้นตามที่เมฆกำหนด
      METRIC_CONFIGS.fbaDaily = { order: ['revenue','spend_conv','acos','roas', ...ORDER.filter(k => k !== 'spend' && k !== 'days' && k !== 'period')], meta: dmeta };
      metricState.fbaDaily = { order: [...METRIC_CONFIGS.fbaDaily.order], active: {} }; Object.keys(dmeta).forEach(k => { metricState.fbaDaily.active[k] = !!dmeta[k].default; });
      const prOrder = ['spend','impressions','reach','frequency','cpm','post_engagement','er','cpe','reactions','comments','shares','saves','link_clicks','ctr','cpc','video_3s','thruplay','cpv','msg_started','cost_per_msg'];
      const prMeta = {}; prOrder.forEach(k => { prMeta[k] = { label: M[k].label, default: ['spend','impressions','reach','cpm','post_engagement','er','link_clicks','msg_started'].includes(k) }; });
      METRIC_CONFIGS.fbaPr = { order: prOrder, meta: prMeta };
      metricState.fbaPr = { order: [...prOrder], active: {} }; prOrder.forEach(k => { metricState.fbaPr.active[k] = !!prMeta[k].default; });
      ['fbaCamp', 'fbaAds'].forEach(pg => { metricState[pg] = { order: [...METRIC_CONFIGS[pg].order], active: {} }; METRIC_CONFIGS[pg].order.forEach(k => { metricState[pg].active[k] = !!METRIC_CONFIGS[pg].meta[k].default; }); });
      placeCvr(); if (typeof UIPrefs !== 'undefined' && UIPrefs.ready && UIPrefs.ready.then) UIPrefs.ready.then(placeCvr);
      if (typeof window.applyMetricPrefs === 'function') window.applyMetricPrefs(['fbaCamp', 'fbaAds', 'fbaDaily', 'fbaPr']);   // ใช้คอลัมน์ที่ผู้ใช้บันทึกไว้
      const _rr = window.rerenderPage;
      window.rerenderPage = p => { if (p === 'fbaCamp') renderCampaigns(); else if (p === 'fbaAds') renderAds(); else if (p === 'fbaDaily') renderDailyTable(); else if (p === 'fbaPr') renderPr(); else if (typeof _rr === 'function') _rr(p); };
    }
    return true;
  }
  const cols = pg => (typeof activeCols === 'function' && metricState[pg]) ? activeCols(pg) : ORDER.filter(k => M[k].default);
  function sortInd(tblId, key, dir) { document.querySelectorAll(`#${tblId} .sort-ind`).forEach(x => x.textContent = ''); const th = document.querySelector(`#${tblId} th[data-k="${key}"] .sort-ind`); if (th) th.textContent = dir === 'asc' ? '▲' : '▼'; }
  function bindSort(tblId, onSort) { document.querySelectorAll(`#${tblId} th.sortable-th`).forEach(th => th.onclick = () => onSort(th.dataset.k)); }

  function shell() {
    const el = document.getElementById('page-fbads'); if (!el) return null;
    if (!el.dataset.built) {
      el.dataset.built = '1';
      el.innerHTML = `
        <section id="fba-kpis" class="ui-metrics sa-hero sa-hero3" aria-label="ตัวเลขหลัก"><div class="ui-metric is-static"><span class="ui-metric-l">ยอดขายจริง Facebook</span><span class="ui-metric-v">—</span><span class="sa-md">&nbsp;</span></div><div class="ui-metric is-static"><span class="ui-metric-l">ค่า Ads Facebook รวม</span><span class="ui-metric-v">—</span><span class="sa-md">&nbsp;</span></div><div class="ui-metric is-static"><span class="ui-metric-l">% ค่า Ads</span><span class="ui-metric-v">—</span><span class="sa-md">&nbsp;</span></div></section>
        <div class="card" style="margin-bottom:20px;">
          <div class="section-header" style="flex-wrap:wrap;gap:8px;"><div class="section-title">ค่า Ads vs ยอดขายจริง Facebook <span class="fba-grain">รายวัน</span> <span class="pr-i" style="font-size:11px;color:var(--text3);font-weight:400;" data-tip="ROAS = ยอดขายจริง ÷ ค่า Ads Conversion · % ค่า Ads ต่อยอด = ค่า Ads Conversion ÷ ยอดขายจริง × 100 (ยิ่งต่ำยิ่งดี)<br>ยอดขายจริงคือทั้งช่องทาง Facebook ไม่แยกตามบัญชีโฆษณา · <b>ไม่รวม</b>ค่า Ads PR">ⓘ</span></div>
            <div style="display:flex;align-items:center;gap:12px;">${cmpToggleHtml('fbaCmpRedraw')}<div class="toggle-group" id="fbaMoneyMode"><button class="toggle-btn active" data-m="money">ยอด (บาท)</button><button class="toggle-btn" data-m="ratio">% ค่า Ads & ROAS</button></div></div></div>
          <div class="chart-wrap" style="height:280px;"><canvas id="chartFbaDaily"></canvas></div>
          <div id="fbaDailyTailNote" style="font-size:11px;color:#f59e0b;margin-top:4px;"></div>
        </div>
        <div class="sa-ph" style="margin:4px 0 10px;"><h2>Facebook Ads Performance <span class="sa-scope">ตัวเลขที่ Meta นับ · ตามตัวกรองวันที่ / เพจ / Objective ด้านบน</span> <span class="pr-i" style="font-size:11px;color:var(--text3);font-weight:400;" data-tip="ส่วนนี้ใช้ตัวเลขจาก Meta (ทักแชท · คลิก · ซื้อที่ pixel จับได้)<br>ยอดซื้อที่ Meta นับต่ำกว่าจริง เพราะขายผ่านแชท ใช้ดูแนวโน้มเท่านั้น · ยอดจริงอยู่ในแถบด้านบน">ⓘ</span></h2><span class="ui-cmp-note" id="fba-perf-cmp"></span></div>
        <div id="fba-perf" class="ui-metrics sa-strip2" style="grid-template-columns:repeat(4, minmax(0, 1fr)) !important;"><div class="ui-metric is-static"><span class="ui-metric-l">ทักแชท</span><span class="ui-metric-v">—</span><span class="sa-md">&nbsp;</span></div><div class="ui-metric is-static"><span class="ui-metric-l">คลิกลิงก์</span><span class="ui-metric-v">—</span><span class="sa-md">&nbsp;</span></div><div class="ui-metric is-static"><span class="ui-metric-l">ซื้อ (Meta นับ)</span><span class="ui-metric-v">—</span><span class="sa-md">&nbsp;</span></div><div class="ui-metric is-static"><span class="ui-metric-l">% ค่า Ads (Meta นับ)</span><span class="ui-metric-v">—</span><span class="sa-md">&nbsp;</span></div></div>
        <div class="grid-2" style="margin-bottom:20px;">
          <div class="card" style="grid-column:span 2;">
            <div class="section-header" style="flex-wrap:wrap;gap:8px;"><div class="section-title">Traffic <span class="fba-grain">รายวัน</span> — เลือกดู 2 เส้น</div>
              <div style="display:flex;gap:8px;align-items:center;font-size:11px;color:var(--text3);">ซ้าย <select class="ls-input" id="fbaTrafL" style="width:190px;padding:5px 8px;font-size:12px;"></select> ขวา <select class="ls-input" id="fbaTrafR" style="width:190px;padding:5px 8px;font-size:12px;"></select></div></div>
            <div class="chart-wrap" style="height:240px;"><canvas id="chartFbaTraffic"></canvas></div>
          </div>
        </div>
        <div class="card" style="margin-bottom:20px;"><div class="section-header" style="flex-wrap:wrap;gap:8px;"><div class="section-title">รายงานรายวัน — เฉพาะ Ads Conversion (เพจขาย) <span id="fba-daily-count" style="font-size:11px;font-weight:400;color:var(--text3);"></span> <span class="pr-i" style="font-size:11px;color:var(--text3);font-weight:400;" data-tip="เรียงวันล่าสุดขึ้นก่อน · คลิกตัวเลขที่มีเส้นประ เพื่อดูว่ามาจากเพจ / บัญชี / Campaign ไหน · แถวสุดท้ายคือผลรวมทั้งช่วง<br>ทุก metric = เฉพาะ Ads Conversion (ยิงให้เพจขาย) · <b>ไม่รวม</b>ค่า Ads PR (ดูส่วน PR)<br>ยอดขายจริงมาจากออเดอร์ Facebook ในระบบ (ทั้งช่องทาง)">ⓘ</span></div>
          <div style="display:flex;gap:8px;align-items:center;">
            <div style="position:relative;"><button class="btn btn-ghost" id="fbaDailyMetricsBtn" onclick="toggleMetricsPanel('fbaDaily')"><i class="ui-ic ic-gear"></i> Metrics <span id="fbaDaily-metric-count" style="color:var(--accent);"></span></button>
              <div id="fbaDaily-metrics-panel" class="metrics-panel" style="display:none;"><div style="font-size:11px;color:var(--text3);margin-bottom:8px;font-family:'Sarabun',sans-serif;">ลาก ⠿ เพื่อสลับลำดับ · ติ๊กเพื่อเปิด/ปิด</div><div id="fbaDaily-metrics-checks"></div>
                <div style="display:flex;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid var(--border);"><button class="btn btn-ghost" style="flex:1;justify-content:center;" onclick="resetMetrics('fbaDaily')">ค่าแนะนำ</button><button class="btn btn-ghost" style="flex:1;justify-content:center;" onclick="allMetrics('fbaDaily')">เลือกทั้งหมด</button></div></div></div>
            <button class="btn btn-ghost" onclick="exportTable('tblFbaDaily')"><i class="ui-ic ic-dl"></i> Export CSV</button></div></div>
          <div class="table-wrap" style="overflow-x:auto;"><table id="tblFbaDaily"><thead id="theadFbaDaily"></thead><tbody id="tbodyFbaDaily"></tbody></table></div>
</div>
        <div class="card" style="margin-bottom:20px;border-left:3px solid #a78bfa;">
          <div class="section-header" style="flex-wrap:wrap;gap:8px;"><div class="section-title">PR / KOL — ใช้ต่อวันเท่าไร ได้อะไรกลับมา <span style="font-size:11px;font-weight:400;color:var(--text3);">(ไม่นับใน ROAS)</span> <span class="pr-i" style="font-size:11px;color:var(--text3);font-weight:400;" data-tip="PR = Ads ที่ไม่ได้ยิงให้เพจขาย (boost โพสต์ KOL, เพจอื่น, บัญชี PR, Modern Trade awareness) วัดผลด้วยการเห็น / มีส่วนร่วม ไม่ใช่ยอดขาย<br>เพจ = เพจของโพสต์ที่ Ads ใช้ (ถ้าไม่มีชื่อเพจ ใช้ชื่อ KOL จากชื่อ Ads) · เลือกคอลัมน์ได้ที่ Metrics">ⓘ</span></div>
            <div style="display:flex;gap:8px;align-items:center;"><span style="font-size:11px;color:var(--text3);">กราฟ:</span><select class="ls-input" id="fbaPrMetric" style="width:190px;padding:5px 8px;font-size:12px;"></select>
              <div style="position:relative;"><button class="btn btn-ghost" id="fbaPrMetricsBtn" onclick="toggleMetricsPanel('fbaPr')"><i class="ui-ic ic-gear"></i> Metrics <span id="fbaPr-metric-count" style="color:var(--accent);"></span></button>
                <div id="fbaPr-metrics-panel" class="metrics-panel" style="display:none;"><div style="font-size:11px;color:var(--text3);margin-bottom:8px;font-family:'Sarabun',sans-serif;">ลาก ⠿ เพื่อสลับลำดับ · ติ๊กเพื่อเปิด/ปิด</div><div id="fbaPr-metrics-checks"></div>
                  <div style="display:flex;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid var(--border);"><button class="btn btn-ghost" style="flex:1;justify-content:center;" onclick="resetMetrics('fbaPr')">ค่าแนะนำ</button><button class="btn btn-ghost" style="flex:1;justify-content:center;" onclick="allMetrics('fbaPr')">เลือกทั้งหมด</button></div></div></div>
              <button class="btn btn-ghost" onclick="exportTable('tblFbaPr')"><i class="ui-ic ic-dl"></i> Export CSV</button></div></div>
          <div id="fba-pr-kpis" style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px;"></div>
          <div class="chart-wrap" style="height:220px;"><canvas id="chartFbaPr"></canvas></div>
          <div class="table-wrap" style="margin-top:12px;overflow-x:auto;"><table id="tblFbaPr"><thead id="theadFbaPr"></thead><tbody id="tbodyFbaPr"></tbody></table></div>
        </div>
        <div class="card" style="margin-bottom:20px;"><div class="section-header" style="flex-wrap:wrap;gap:8px;"><div class="section-title">ประเภท Ads ไหนคุ้ม — วิดีโอ / ภาพ / อัลบั้ม <span class="ads-info-wrap" style="position:relative;display:inline-block;"><span onclick="toggleFbeInfo('fba-info-type')" style="cursor:pointer;color:var(--text3);font-size:11px;font-weight:400;">ⓘ</span><div id="fba-info-type" class="ads-info-popover" style="display:none;text-transform:none;letter-spacing:normal;font-family:'Sarabun',sans-serif;position:absolute;top:16px;left:0;background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:10px 12px;font-size:11px;line-height:1.6;white-space:normal;width:320px;z-index:50;box-shadow:0 4px 16px rgba(0,0,0,0.3);color:var(--text2);font-weight:400;">ประเภทมาจากชิ้นงานที่ Meta บอก: วิดีโอ / ภาพเดี่ยว / อัลบั้ม (หลายรูปเลื่อนดู) / ลิงก์<br><br>Ads ที่สร้างจากโพสต์เดิมบนเพจ Meta บอกได้แค่ "วิดีโอ" หรือ "ภาพ" — อัลบั้มจากโพสต์เดิมจึงอาจขึ้นเป็นภาพ · "ยังไม่ทราบ" = Ads เก่าที่ระบบยังไม่ได้อ่านประเภท (ทยอยเติมเอง)<br><br>ทุก Ads ในช่วง ไม่ใช่แค่ 1,500 ตัวที่แสดงในตารางล่าง</div></span></div>
            <button class="btn btn-ghost" onclick="exportTable('tblFbaType')"><i class="ui-ic ic-dl"></i> Export CSV</button></div>
          <div class="table-wrap" style="overflow-x:auto;"><table id="tblFbaType" data-no-page><thead><tr><th>ประเภท</th><th>Ads</th><th>ค่า Ads</th><th>% งบ</th><th>Impressions</th><th>CPM</th><th>คลิกลิงก์</th><th>CTR</th><th>ทักแชท</th><th>บาท/ทัก</th><th>ซื้อ (Meta นับ)</th><th>บาท/ซื้อ</th><th>% ค่า Ads (Meta นับ)</th><th>ดูจบ (ThruPlay)</th></tr></thead><tbody id="tbodyFbaType"></tbody></table></div></div>
        <div class="card" style="margin-bottom:20px;"><div class="section-header" style="flex-wrap:wrap;gap:8px;"><div class="section-title">ค่า Ads ต่อสินค้า <span class="pr-i" style="font-size:11px;color:var(--text3);font-weight:400;" data-tip="ที่มา: ค่า Ads จาก Meta (Conversion + PR) ช่วงวันที่ที่เลือก&#10;ผูกสินค้า: ชื่อคอนเทนต์ (ชื่อ Ads เช่น May26_006) เทียบกับชีท Ads ของทีมว่าเป็นสินค้าอะไร · คอนเทนต์ที่ยังไม่มีในชีท นับเป็น Ads รวม (เพิ่มลงชีทแล้วจะย้ายไปอยู่ที่สินค้าเอง)&#10;Ads ที่ผูกหลายสินค้า (เช่น รวมกันแดด) แบ่งให้แต่ละสินค้าตามยอดขาย Facebook ช่วงเดียวกัน&#10;Ads รวม = ชีทระบุว่า รวม หรือคอนเทนต์ยังไม่มีในชีท → MKT Tracking / Business Insight เฉลี่ยตามยอดขาย&#10;ยอดขายจริง = ออเดอร์ Facebook ของสินค้านั้นในระบบ · คอลัมน์ "Meta นับ" = ตัวเลขจาก Meta ไว้ดูประกอบ (ชี้ที่หัวคอลัมน์ดูคำอธิบาย)&#10;เป็นวิธีเดียวกับ MKT Tracking และ Business Insight · คลิกค่า Ads เพื่อดูรายชื่อ Ads ที่นับ">ⓘ</span></div>
            <button class="btn btn-ghost" onclick="exportTable('tblFbaProduct')"><i class="ui-ic ic-dl"></i> Export CSV</button></div>
          <div class="table-wrap" style="overflow-x:auto;"><table id="tblFbaProduct" data-no-page><thead><tr><th>สินค้า</th><th>แคมเปญ</th><th>Ads</th><th>ค่า Ads</th><th>% งบ</th><th>Impressions</th><th>คลิกลิงก์</th><th>ทักแชท</th><th>บาท/ทัก</th><th data-tip="ยอดขายจริงในระบบเรา: ออเดอร์ Facebook ของสินค้านั้น (ไม่นับยกเลิก / ตีกลับ) ชุดเดียวกับหน้าภาพรวม">ยอดขายจริง ⓘ</th><th data-tip="% ค่า Ads = ค่า Ads ÷ ยอดขายจริงในระบบ (ยิ่งต่ำยิ่งดี) · ตัวเล็ก = ROAS (ยอดขายจริง ÷ ค่า Ads)">% ค่า Ads (ยอดจริง) ⓘ</th><th data-tip="จำนวนที่ Meta นับว่าซื้อ (จาก Pixel / แชท) · ไม่ใช่ออเดอร์จริงในระบบ ไว้ดูประกอบ">ซื้อ (Meta นับ) ⓘ</th><th data-tip="ค่า Ads ÷ จำนวนซื้อที่ Meta นับ">บาท/ซื้อ (Meta) ⓘ</th><th data-tip="มูลค่าซื้อที่ Meta นับ ÷ ค่า Ads · มักไม่ตรงยอดจริงเพราะลูกค้าส่วนใหญ่ปิดการขายในแชท · แสดงเป็น % ค่า Ads (ค่า Ads ÷ มูลค่าที่ Meta นับ) ตัวเล็ก = ROAS">% ค่า Ads (Meta นับ) ⓘ</th></tr></thead><tbody id="tbodyFbaProduct"></tbody></table></div></div>
        <div class="card" style="margin-bottom:20px;"><div class="section-header" style="flex-wrap:wrap;gap:8px;"><div class="section-title">Ads / โพสต์ที่ยิง <span id="fba-ads-count" style="font-size:11px;font-weight:400;color:var(--text3);"></span> <span class="pr-i" style="font-size:11px;color:var(--text3);font-weight:400;" data-tip="ER = มีส่วนร่วม ÷ Impressions · ความถี่ = Impressions ÷ Reach (คนเดิมเห็นกี่ครั้ง)<br>โพสต์ที่ยิงคือโพสต์จริงบนเพจ (ของเราหรือของ KOL) คลิกรูปเพื่อเปิด<br>KOL มาจากท้ายชื่อ Ads ที่ทีมตั้ง (…_KOLs_สินค้า_ชื่อKOL) · ปุ่ม Metrics เลือก / เรียงคอลัมน์ได้ บันทึกเป็น preset ได้">ⓘ</span></div>
          <div style="display:flex;gap:8px;align-items:center;"><select class="ls-input" id="fbaAdsBucket" style="width:190px;padding:6px 10px;font-size:12px;"><option value="">ทุกประเภท Ads</option><option value="Conversion">Conversion — เพจขาย</option><option value="PR">PR — เพจอื่น / KOL</option></select>
            <select class="ls-input" id="fbaAdsKol" style="width:120px;padding:6px 10px;font-size:12px;" title="กรองตาม KOL · เลือก in-house + เรียงค่า Ads = ลิสต์โพสต์ที่ยังไม่ได้ระบุ KOL"><option value="">ทุก KOL</option><option value="kol">มี KOL</option><option value="house">in-house</option><option value="review">ต้องตรวจ</option></select>
            <select class="ls-input" id="fbaAdsType" style="width:130px;padding:6px 10px;font-size:12px;"><option value="">ทุกชิ้นงาน</option><option value="video">วิดีโอ</option><option value="photo">ภาพ</option><option value="album">อัลบั้ม</option><option value="link">ลิงก์</option><option value="unknown">ยังไม่ทราบ</option></select><select class="ls-input" id="fbaAdsProduct" style="width:170px;padding:6px 10px;font-size:12px;"><option value="">ทุกสินค้า</option></select><input type="text" class="ls-input" id="fbaAdsSearch" placeholder="ชื่อ Ads / Campaign / KOL / สินค้า" style="width:220px;padding:6px 10px;font-size:12px;">
            <div style="position:relative;"><button class="btn btn-ghost" id="fbaAdsMetricsBtn" onclick="toggleMetricsPanel('fbaAds')"><i class="ui-ic ic-gear"></i> Metrics <span id="fbaAds-metric-count" style="color:var(--accent);"></span></button>
              <div id="fbaAds-metrics-panel" class="metrics-panel" style="display:none;"><div style="font-size:11px;color:var(--text3);margin-bottom:8px;font-family:'Sarabun',sans-serif;">ลาก ⠿ เพื่อสลับลำดับ · ติ๊กเพื่อเปิด/ปิด</div><div id="fbaAds-metrics-checks"></div>
                <div style="display:flex;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid var(--border);"><button class="btn btn-ghost" style="flex:1;justify-content:center;" onclick="resetMetrics('fbaAds')">ค่าแนะนำ</button><button class="btn btn-ghost" style="flex:1;justify-content:center;" onclick="allMetrics('fbaAds')">เลือกทั้งหมด</button></div></div></div>
            <button class="btn btn-ghost" onclick="exportTable('tblFbaAds')"><i class="ui-ic ic-dl"></i> Export CSV</button></div></div>
          <div class="table-wrap" style="overflow-x:auto;"><table id="tblFbaAds"><thead id="theadFbaAds"></thead><tbody id="tbodyFbaAds"></tbody></table></div>
</div>`;
      document.getElementById('fbaAdsSearch').oninput = () => renderAds();
      document.getElementById('fbaAdsBucket').onchange = () => renderAds();
      document.getElementById('fbaAdsType').onchange = () => renderAds();
      document.getElementById('fbaAdsProduct').onchange = () => renderAds();
      // (2026-10-15) คลิกตัวเลขในตารางรายวัน / ค่า Ads ต่อสินค้า → แผงที่มาของตัวเลข
      el.addEventListener('click', e => { const t = e.target.closest('[data-fbday],[data-fbsku]'); if (!t) return;
        if (t.dataset.fbday) openDayTrace(t.dataset.fbday, t.dataset.fbk); else openProductTrace(t.dataset.fbsku === '__shared' ? null : t.dataset.fbsku); });
      document.getElementById('fbaAdsKol').onchange = () => renderAds();
      const prOpts = ['spend','impressions','reach','post_engagement','er','link_clicks','msg_started','cpm','cpe','thruplay'];
      const prSel = document.getElementById('fbaPrMetric'); prSel.innerHTML = prOpts.map(k => `<option value="${k}">${M[k].label}</option>`).join(''); prSel.value = 'reach'; prSel.onchange = () => renderPr();
      document.querySelectorAll('#fbaMoneyMode .toggle-btn').forEach(bt => bt.onclick = () => { document.querySelectorAll('#fbaMoneyMode .toggle-btn').forEach(x => x.classList.remove('active')); bt.classList.add('active'); _moneyMode = bt.dataset.m; renderMoneyChart(); });
      const trafOpts = TRAF_KEYS.map(k => `<option value="${k}">${mlabel(k)}</option>`).join('');
      const tl = document.getElementById('fbaTrafL'), tr = document.getElementById('fbaTrafR'); tl.innerHTML = trafOpts; tr.innerHTML = trafOpts; tl.value = 'msg_started'; tr.value = 'cost_per_msg';
      tl.onchange = tr.onchange = () => renderTrafficChart();
      window.fbaApplyFilters = () => { _filterAccount = document.getElementById('fbaFilterAccount')?.value || ''; _filterObjective = document.getElementById('fbaFilterObjective')?.value || ''; if (_data) render(); };
    }
    return el;
  }

  async function load() {
    const el = shell(); if (!el) return;
    registerMetrics();
    const seq = ++_seq;
    const from = getDateValue('From'), to = getDateValue('To');
    // (2026-11-02) ระหว่างโหลดใหม่ แถบตัวเลขคงโครงเดิมไว้ (สูงเท่าของจริง) ไม่วาดการ์ดโครงชุดใหม่ → หน้าไม่เด้ง
    try {
      // (2026-10-09) ช่วงที่ข้อมูลไม่เปลี่ยน ใช้ผลที่เก็บไว้ในเครื่อง ไม่ต้องดาวน์โหลดใหม่ (ถามแค่ลายนิ้วมือข้อมูลก่อน)
      const getPage = window.sigCachedRpc ? sigCachedRpc('fb_ads_page', { p_from: from, p_to: to }, 'fb_ads_page_check') : supaRpc('fb_ads_page', { p_from: from, p_to: to });
      const [d] = await Promise.all([getPage, loadKolReview()]);
      if (seq !== _seq) return;
      _data = d; _prevData = null; _prevRange = null;
      // (2026-11-20) เส้นประเดือนก่อน: ดึงช่วงวันเดียวกันของเดือนก่อน ตามหลัง ไม่ให้หน้ารอ
      // (2026-12-15) ใช้กับป้ายเทียบเดือนก่อนบนการ์ดด้วย → โหลดทุกช่วง (เส้นประในกราฟยังวาดเฉพาะช่วงไม่เกิน 31 วัน ตาม prevPairs)
      { const pr = getPrevPeriodRange(from, to);
        if (pr.from && pr.from >= SALES_DATA_START) Promise.all([window.sigCachedRpc ? sigCachedRpc('fb_ads_page', { p_from: pr.from, p_to: pr.to }, 'fb_ads_page_check') : supaRpc('fb_ads_page', { p_from: pr.from, p_to: pr.to }), ensureSalesDone()])
          .then(([x]) => { if (seq !== _seq) return; _prevData = x; _prevRange = pr; render(true); }).catch(e => console.warn('fbads prev', e.message)); }
      // ตัวกรอง
      const accSel = document.getElementById('fbaFilterAccount'), objSel = document.getElementById('fbaFilterObjective');   // อยู่แถบตัวกรองด้านบน (dashboard.html)
      const keep = (sel, values) => { if (!sel) return; const cur = sel.value; sel.innerHTML = sel.options[0].outerHTML + values.map(v => `<option value="${ttcEscAttr(v.value)}">${ttcEsc(v.label)}</option>`).join(''); if ([...sel.options].some(o => o.value === cur)) sel.value = cur; else { sel.value = ''; } };
      if (accSel) {   // (2026-09-30) ระดับเพจ: เพจของเรา แล้วคั่น "แยกไว้" (KOL / เพจอื่น)
        const cur = accSel.value, OTHER = ['KOL (boost โพสต์ KOL)', 'เพจอื่น'];
        const opt = p => `<option value="${ttcEscAttr(p.page)}">${ttcEsc(p.page)} (${fmt(p.spend)})</option>`;
        const pages = d.by_page || [], own = pages.filter(p => !OTHER.includes(p.page)), oth = pages.filter(p => OTHER.includes(p.page));
        accSel.innerHTML = '<option value="">ทุกเพจ</option>' + (own.length ? `<optgroup label="เพจของเรา">${own.map(opt).join('')}</optgroup>` : '') + (oth.length ? `<optgroup label="แยกไว้">${oth.map(opt).join('')}</optgroup>` : '');
        accSel.value = [...accSel.options].some(o => o.value === cur) ? cur : '';
      }
      keep(objSel, (d.by_objective || []).map(o => ({ value: o.objective, label: `${obj(o.objective)} (${fmt(o.spend)})` })));
      _filterAccount = accSel ? accSel.value : ''; _filterObjective = objSel ? objSel.value : '';
      if (document.getElementById('fba-last-sync')) document.getElementById('fba-last-sync').textContent = d.last_sync ? 'ดึงล่าสุด ' + new Date(d.last_sync).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' }) : '';
      render();
    } catch (e) {
      document.getElementById('fba-kpis').innerHTML = `<div class="ui-metric is-static" style="grid-column:1/-1;"><span style="color:var(--red);font-size:12px;">โหลดข้อมูลไม่สำเร็จ: ${ttcEsc(e.message)}</span></div>`;
    }
  }

  function filteredAds() {
    let a = _data.ads || [];
    const bkF = document.getElementById('fbaAdsBucket')?.value || '';
    if (bkF) a = a.filter(x => (x.bucket || '') === bkF);
    if (_filterAccount) a = a.filter(x => (x.page || '') === _filterAccount);   // ตัวกรองเพจ
    if (_filterObjective) a = a.filter(x => (x.objective || 'ไม่ระบุ') === _filterObjective);
    return a;
  }
  function filteredCampaigns() {
    let c = _data.by_campaign || [];
    if (_filterAccount) c = c.filter(x => (x.page || '') === _filterAccount);   // ตัวกรองเพจ
    if (_filterObjective) c = c.filter(x => (x.objective || 'ไม่ระบุ') === _filterObjective);
    return c;
  }


  // (2026-10-30) ทุกตัวเลขตามตัวกรอง: ไม่กรอง = daily เดิม · กรองเพจ/Objective = รวมจาก daily_po (รายวัน × เพจ × Objective)
  // ยอดขาย: กรองเพจ = เฉพาะออเดอร์ของเพจนั้น (จับคู่ชื่อเพจกับช่องทางย่อยของออเดอร์ "NN. FB - X - ชื่อเพจ") · กรอง Objective = แยกไม่ได้ → null
  const fbaEsc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fbaKey = s => String(s || '').toLowerCase().replace(/^\s*\d+\.\s*fb\s*-\s*[a-z]\s*-\s*/i, '').replace(/deesay/g, '').replace(/[^0-9a-z\u0E00-\u0E7F]/g, '');
  const fbaSubMatch = (sub, page) => /(^|[^a-z])fb([^a-z]|$)/i.test(sub) && fbaKey(sub) !== '' && fbaKey(sub) === fbaKey(page);
  function dailyRows(src) {
    const d = src || _data; if (!d) return [];
    if (!_filterAccount && !_filterObjective) return d.daily || [];
    const M = {}, keys = ['spend', 'spend_conv', 'impressions', 'reach', 'clicks', 'link_clicks', 'msg_started', 'purchases', 'purchase_value'];
    (d.daily || []).forEach(r => { M[r.d] = { d: r.d, revenue: 0 }; keys.forEach(k => { M[r.d][k] = 0; }); });
    (d.daily_po || []).forEach(r => { if (_filterAccount && r.page !== _filterAccount) return; if (_filterObjective && (r.objective || 'ไม่ระบุ') !== _filterObjective) return;
      const o = M[r.d] || (M[r.d] = { d: r.d, revenue: 0 }); keys.forEach(k => { o[k] = (+o[k] || 0) + (+r[k] || 0); }); });
    const out = Object.values(M).sort((a, b) => a.d < b.d ? -1 : 1);
    if (_filterObjective) out.forEach(o => { o.revenue = null; });
    else (d.rev_sub || []).forEach(r => { if (!fbaSubMatch(r.sub, _filterAccount)) return; const o = M[r.d]; if (o) o.revenue += +r.rev || 0; });
    return out;
  }
  // (2026-12-15) ยอดของช่วงนี้ (ถึงวันที่ยอดขายและค่า Ads เข้าครบ) กับช่วงวันเดียวกันของเดือนก่อน · ตัวกรองเพจ / Objective เดียวกัน · null = ไม่เทียบ
  function fbaCmp(RC) {
    if (!_prevData || !_prevRange || typeof _salesDone === 'undefined' || !((_salesDone && _salesDone.complete) || {}).Facebook) return null;
    const from = getDateValue('From'), to = getDateValue('To'), R0 = cmpRange(from, to, 'Facebook'); if (R0.none || R0.noPrev) return null;
    const ct = RC && RC.cap && RC.cap < R0.ct ? RC.cap : R0.ct; if (!ct || ct < from) return null;
    const pr = getPrevPeriodRange(from, ct); if (pr.from < _prevRange.from || pr.to > _prevRange.to) return null;
    const sum = (rows, f, t) => { const o = { spend: 0, spend_conv: 0, revenue: 0, msg_started: 0, link_clicks: 0, purchases: 0, purchase_value: 0 };
      rows.forEach(r => { const d = String(r.d).slice(0, 10); if (d < f || d > t) return; Object.keys(o).forEach(k => { o[k] += +r[k] || 0; }); }); return o; };
    return { C: sum(dailyRows(), from, ct), P: sum(dailyRows(_prevData), pr.from, pr.to), R: { cf: from, ct, cut: ct < to, pf: pr.from, pt: pr.to } };
  }
  // prevOnly = ข้อมูลเดือนก่อนมาถึงทีหลัง → เติมแค่ป้ายเทียบ + เส้นประในกราฟ ไม่วาดตารางใหม่ (2026-12-23 เดิมวาดทั้งหน้า ตัวเลขที่กำลังจะกดหายไปชั่วขณะ)
  function render(prevOnly) {
    const d = _data; if (!d) return;
    const filtered = _filterAccount || _filterObjective;
    // KPI: ถ้ากรอง ใช้ผลรวมจากแคมเปญที่กรอง · ไม่กรอง ใช้ daily (มี revenue)
    const camps = filteredCampaigns();
    const T = filtered ? camps.reduce((s, c) => ({ spend: s.spend + +c.spend, impressions: s.impressions + +c.impressions, link_clicks: s.link_clicks + +c.link_clicks, msg_started: s.msg_started + +c.msg_started, purchases: s.purchases + +c.purchases, purchase_value: s.purchase_value + +c.purchase_value }), { spend: 0, impressions: 0, link_clicks: 0, msg_started: 0, purchases: 0, purchase_value: 0 })
      : dailyRows().reduce((s, r) => ({ spend: s.spend + +r.spend, impressions: s.impressions + +r.impressions, link_clicks: s.link_clicks + +r.link_clicks, msg_started: s.msg_started + +r.msg_started, purchases: s.purchases + +r.purchases, purchase_value: s.purchase_value + +r.purchase_value }), { spend: 0, impressions: 0, link_clicks: 0, msg_started: 0, purchases: 0, purchase_value: 0 });
    const rev = dailyRows().reduce((s, r) => s + +r.revenue, 0);
    const conv = dailyRows().reduce((s, r) => s + (+r.spend_conv || 0), 0);
    const bk = {}; (d.by_bucket || []).forEach(b => { bk[b.bucket] = +b.spend; });
    if (filtered) { const fs = dailyRows().reduce((s, r) => s + (+r.spend || 0), 0); bk.Conversion = conv; bk.PR = Math.max(0, fs - conv); }   // (2026-12-02) กรองเพจ / Objective = การ์ดค่า Ads รวมตามตัวกรอง (เดิมเป็นยอดทุกเพจเสมอ)
    const fbSpend = (bk.Conversion || 0) + (bk.PR || 0);
    // (2026-10-02) Ads ที่ผูกกับงานในไฟล์ทีม KOL (แผนที่เดียวกับหน้า KOL → ตัวเลขเท่ากัน) + boost บัญชี/เพจ KOL ที่ยังผูกงานไม่ได้
    const KOLP = 'KOL (boost โพสต์ KOL)', kjPage = (d.kol_job && d.kol_job.by_page) || {}, kjSpend = +((d.kol_job || {}).spend) || 0;
    const boostAll = +(((d.by_page || []).find(p => p.page === KOLP) || {}).spend) || 0, boostFree = Math.max(0, boostAll - (+kjPage[KOLP] || 0));
    const fbaKolNote = a => { const v = +kjPage[a.page] || 0; if (!v && a.page !== KOLP) return '';
      return `<div style="font-size:11px;color:var(--accent);margin-top:2px;">Ads งาน KOL ${fmt(v)}${a.page === KOLP ? ` · ยังผูกงานไม่ได้ ${fmt(Math.max(0, +a.spend - v))}` : ''}</div>`; };
    // (2026-11-02) หน้าตาแบบ C (ชุดเดียวกับ Shopee / TikTok Ads): แถบบน = ยอดจริง · ส่วน Performance = ตัวเลขที่ Meta นับ · ทุก ⓘ บอกรวม / ไม่รวม
    const cell = (label, value, d, inf, color) => `<div class="ui-metric is-static"><span class="ui-metric-l">${label}${inf || ''}</span><span class="ui-metric-v" data-fit${color ? ` style="color:${color};"` : ''}>${value}</span><span class="sa-md">${d}</span></div>`;
    const kolTip = (kjSpend || boostAll) ? `<br><br>ในนี้เป็น Ads งาน KOL ${fmt(kjSpend)} (เท่าหน้า KOL)${boostFree >= 1 ? ` · boost ที่ยังผูกงานไม่ได้ ${fmt(boostFree)}` : ''}` : '';
    // (2026-11-17) ROAS / % ค่า Ads นับถึงวันล่าสุดที่ทั้งยอดขายและค่า Ads เข้าครบ (กติกาเดียวกับหน้าภาพรวม Facebook)
    const RC = window.roasCapOf ? roasCapOf(dailyRows().map(r => ({ date: String(r.d).slice(0, 10), rev: +r.revenue || 0, ads: +r.spend_conv || 0 }))) : { cap: '', rev, ads: conv };
    const rR = RC.cap ? RC.rev : rev, cR = RC.cap ? RC.ads : conv, lastD = dailyRows().reduce((m, r) => { const k = String(r.d).slice(0, 10); return k > m ? k : m; }, '');
    const capNote = RC.cap && RC.cap < lastD ? `<br>นับถึง ${grainDayLabel(RC.cap)} (วันล่าสุดที่ทั้งยอดขายและค่า Ads เข้าครบ)` : '';
    const noRev = !!_filterObjective, pctAds = !noRev && rR > 0 && cR > 0 ? cR / rR * 100 : null;
    // (2026-12-15) ป้ายเทียบช่วงวันเดียวกันของเดือนก่อน (ตามตัวกรองเพจ / Objective เดียวกัน) · นับถึงวันที่ทั้งยอดขายและค่า Ads เข้าครบ
    const X = fbaCmp(RC), xf = v => fmt(Math.round(v)), xp = v => v.toFixed(1) + '%';
    const xChip = (k, dir, pt, f) => { if (!X) return ''; const c = typeof k === 'function' ? k(X.C) : X.C[k], p = typeof k === 'function' ? k(X.P) : X.P[k];
      return c == null || p == null ? '' : window.uiCmp(c, p, { dir, pt, tip: `${dLbl(X.R.cf)} – ${dLbl(X.R.ct)}: ${f(c)} · เดือนก่อน (${dLbl(X.R.pf)} – ${dLbl(X.R.pt)}): ${f(p)}` }); };
    const xMd = (k, dir, pt, f) => { const ch = xChip(k, dir, pt, f); if (!ch) return ''; const p = typeof k === 'function' ? k(X.P) : X.P[k]; return ch + `<span>${X.R.cut ? `ถึง ${dLbl(X.R.ct)} ` : ''}เทียบเดือนก่อน ${f(p)}</span>`; };
    const pcA = o => o.revenue > 0 && o.spend_conv > 0 ? o.spend_conv / o.revenue * 100 : null, pcM = o => o.purchase_value > 0 && o.spend_conv > 0 ? o.spend_conv / o.purchase_value * 100 : null;
    const xn = document.getElementById('fba-perf-cmp'); if (xn) xn.innerHTML = X ? `▲▼ เทียบ ${dLbl(X.R.pf)} – ${dLbl(X.R.pt)}${X.R.cut ? ` · นับถึง ${dLbl(X.R.ct)}` : ''}` : '';
    const roasV = !noRev && cR > 0 ? rR / cR : null;
    document.getElementById('fba-kpis').innerHTML =
      cell('ยอดขายจริง Facebook', noRev ? '—' : fmt(rev), (!noRev && xMd('revenue', 1, false, xf)) || `<span>${noRev ? 'ยอดขายไม่แยกตาม Objective' : _filterAccount ? 'เฉพาะออเดอร์ของเพจนี้' : 'ทุกเพจขาย'}</span>`, fbeInfoIcon('fba-info-rev', 'ออเดอร์ Facebook ในระบบเรา (ขายผ่านแชท) ช่วงเดียวกัน · <b>ไม่รวม</b>ออเดอร์ที่ยกเลิก / คืน และเพจที่ไม่ใช่ยอดขาย Deesay (ตัวแทน / Modern Trade / เคลม / รีวิว / ใช้ภายใน / เพจ Fasai)<br><b>เลือกเพจ</b> = เฉพาะออเดอร์ของเพจนั้น (<b>ไม่รวม</b> Line, Telesales, รีวิว, ส่ง MT)<br><b>เลือก Objective</b> = แยกยอดขายไม่ได้ เพราะไม่รู้ว่าออเดอร์มาจากโฆษณาแบบไหน')) +
      cell('ค่า Ads Facebook รวม', fmt(fbSpend), xMd('spend', 0, false, xf) || `<span>Conversion ${fmt(bk.Conversion || 0)} · PR ${fmt(bk.PR || 0)}</span>`, fbeInfoIcon('fba-info-bk', '<b>รวม</b> 2 ประเภทตามเพจ<br>• Conversion = Ads ที่ยิงให้เพจขาย → ใช้คิด ROAS<br>• PR = ที่เหลือ (boost โพสต์ KOL, เพจอื่น, บัญชี PR, Modern Trade) → ไม่หารยอดขาย ดูส่วน PR ด้านล่าง<br><b>ไม่รวม</b> CPAS (อยู่หน้า Shopee Ads)' + kolTip)) +
      cell('% ค่า Ads', roasV !== null && pctAds !== null ? window.adPctHtml(rR, cR) : '—', (!noRev && xMd(pcA, -1, true, xp)) || `<span>${noRev ? 'ดูเมื่อไม่ได้เลือก Objective' : cR ? `ค่า Ads Conversion ${fmt(conv)} ÷ ยอดขายจริง` : '&nbsp;'}</span>`, fbeInfoIcon('fba-info-pct', '<b>% ค่า Ads</b> = ค่า Ads Conversion ÷ ยอดขายจริง Facebook (ยิ่งต่ำยิ่งดี)<br>ตัวเล็กข้าง ๆ คือ <b>ROAS (Return on Ad Spend)</b> = ยอดขายจริง ÷ ค่า Ads Conversion<br><b>ไม่รวม</b> PR / KOL, Modern Trade · CPAS อยู่หน้า Shopee Ads' + capNote), '');   // (2026-12-08) ยังไม่มีเป้า Facebook → ไม่ใส่สี ให้ตรงหน้าภาพรวม Facebook
    const roasMeta = conv > 0 && T.purchase_value ? T.purchase_value / conv : null;   // (2026-12-08) ใช้ค่า Ads Conversion เหมือนการ์ด % ค่า Ads (PR ไม่หารยอดขาย)
    document.getElementById('fba-perf').innerHTML =
      cell('ทักแชท', fmt(T.msg_started), xChip('msg_started', 1, false, xf) + `<span>${T.link_clicks ? (T.msg_started / T.link_clicks * 100).toFixed(1) + '% ของคนคลิก · ' : ''}${T.msg_started ? fmt(T.spend / T.msg_started) : '—'} / ทัก</span>`, fbeInfoIcon('fba-info-msg', 'จำนวนคนที่เริ่มคุยจาก Ads (Meta นับ) · <b>รวม</b>ทุกประเภท Ads ตามตัวกรอง')) +
      cell('คลิกลิงก์', fmt(T.link_clicks), xChip('link_clicks', 1, false, xf) + `<span>${T.impressions ? (T.link_clicks / T.impressions * 100).toFixed(2) : 0}% ของคนเห็น (${fmtB(T.impressions)}) · ${T.link_clicks ? fmt(T.spend / T.link_clicks) : '—'} / คลิก</span>`, fbeInfoIcon('fba-info-lc', 'คนเห็น (Impressions) → คลิกลิงก์ → ทักแชท → ซื้อ<br>บรรทัดเล็กของแต่ละช่อง = % ที่ไปต่อจากขั้นก่อนหน้า (แทนกล่อง Funnel เดิม)')) +
      cell('ซื้อ (Meta นับ)', fmt(T.purchases), xChip('purchases', 1, false, xf) + `<span>${T.msg_started ? (T.purchases / T.msg_started * 100).toFixed(1) + '% ของคนทัก · ' : ''}มูลค่า ${fmt(T.purchase_value || 0)}</span>`, fbeInfoIcon('fba-info-pur', 'จำนวนซื้อที่ pixel ของ Meta จับได้ — ต่ำกว่าจริงเพราะขายผ่านแชท ใช้ดูแนวโน้มเท่านั้น')) +
      cell('% ค่า Ads (Meta นับ)', roasMeta !== null ? window.adPctR(roasMeta) : '—', xChip(pcM, -1, true, xp) + '<span>ค่า Ads Conversion ÷ มูลค่าที่ Meta นับ</span>', fbeInfoIcon('fba-info-roasm', '<b>% ค่า Ads (Meta นับ)</b> = ค่า Ads Conversion ÷ มูลค่าซื้อที่ Meta นับ (ตามตัวกรอง) · <b>ไม่รวม</b> ค่า Ads PR · ตัวเล็ก = ROAS Meta<br><b>ไม่ใช่</b> ROAS จริง (ROAS จริงใช้ยอดขายจริงในระบบ อยู่ในแถบด้านบน)'));
    if (window.UI && UI.fit) UI.fit();

    const sc = document.getElementById('fba-scope'); if (sc) sc.innerHTML = `กำลังดู: <b>${_filterAccount ? fbaEsc(_filterAccount) : 'ทุกเพจ'}</b> · <b>${_filterObjective ? fbaEsc(_filterObjective) : 'ทุก Objective'}</b>`;
    renderMoneyChart(); renderTrafficChart(); if (prevOnly) return;
    renderDailyTable(); renderPr();
    // (2026-11-02) ตาราง Objective / ตามเพจ / Campaign ตัดออกจากหน้าแล้ว (ช่อง Objective / เพจที่แถบบนบอกค่า Ads ของแต่ละตัวอยู่แล้ว)
    renderTypeProduct(); renderAds();
  }

  // (2026-09-21) วันท้ายที่มีค่าแอดแต่ยอดขายยังไม่อัปโหลด → ตัดออกจากกราฟ ไม่ให้ ROAS / % ค่าแอด พุ่งผิดปกติ
  //   แสดงถึง "วันล่าสุดที่มีข้อมูลครบทั้ง 2 ฝั่ง" แล้วบอกใต้กราฟ
  // (2026-12-03) ช่วงเกิน 1 เดือน = กราฟรายเดือน (กติกาหน้าเว็บ) — รวมรายวันเป็นรายเดือนก่อนวาด
  const isMonthly = () => { const f = getDateValue('From'), t = getDateValue('To'); return Math.round((new Date(t) - new Date(f)) / 864e5) + 1 > 31; };
  function chartRows(rows) {
    if (!isMonthly()) return rows;
    const by = {}, keys = ['spend', 'spend_conv', 'impressions', 'reach', 'clicks', 'link_clicks', 'msg_started', 'purchases', 'purchase_value', 'post_engagement', 'thruplay', 'video_3s'];
    rows.forEach(r => { const m = String(r.d).slice(0, 7), o = by[m] || (by[m] = { d: m, revenue: r.revenue == null ? null : 0 });
      keys.forEach(k => { if (r[k] != null) o[k] = (+o[k] || 0) + (+r[k] || 0); });
      if (r.revenue != null) o.revenue = (+o.revenue || 0) + (+r.revenue || 0); });
    return Object.values(by).sort((a, b) => a.d < b.d ? -1 : 1);
  }
  const lbl = d => String(d).length === 7 ? PL_TH_M(d) : thShort(d);
  // รายเดือน: มีจุดทุกเดือน · เดือนสุดท้ายที่ยังไม่จบ = ช่วงสุดท้ายเป็นเส้นประ (แบบหน้าภาพรวม / Shopee Ads)
  function mDs(ds, n, lastD) {
    // (2026-12-19) รายวัน: วันสุดท้ายเป็นวันนี้ (ยังไม่จบวัน ยอดยังเข้าไม่ครบ) = ช่วงสุดท้ายเป็นเส้นประ — เดิมเส้นทึบดิ่งลงเหมือนยอดตก
    if (!isMonthly()) { if (n > 1 && lastD && String(lastD).slice(0, 10) >= fmtDateISO(new Date())) ds.forEach(d => { if (!d.borderDash) d.segment = { borderDash: c => c.p1DataIndex === n - 1 ? [5, 4] : undefined }; }); return ds; }
    if (n < 2) return ds;
    const to = getDateValue('To'), [yy, mm] = to.slice(0, 7).split('-').map(Number), endM = `${to.slice(0, 7)}-${String(new Date(yy, mm, 0).getDate()).padStart(2, '0')}`, part = to < endM || to >= fmtDateISO(new Date());
    ds.forEach(d => { d.pointRadius = 3; if (part) d.segment = { borderDash: c => c.p1DataIndex === n - 1 ? [5, 4] : undefined }; });
    return ds;
  }
  function completeDaily(daily) {
    let last = daily.length - 1;
    while (last >= 0 && !(+daily[last].revenue > 0)) last--;
    return { rows: daily.slice(0, last + 1), cut: daily.length - 1 - last, lastDate: last >= 0 ? daily[last].d : null };
  }
  // (2026-11-17) วันท้ายที่ค่า Ads ยังไม่เข้า (ยังไม่ถึงรอบดึง / ดึงไม่ได้) ไม่วาดเส้น — เดิมลากเส้นลงไปที่ 0 ดูเหมือนหยุดยิง Ads
  function adsLastIdx(daily) { let i = daily.length - 1; while (i >= 0 && !(+daily[i].spend > 0 || +daily[i].impressions > 0)) i--; return i; }
  // (2026-11-20) แถวของเดือนก่อนที่คู่กับแต่ละวันในกราฟ (ตามตัวกรองเพจ / Objective เดียวกัน) · null = ยังไม่มีข้อมูลเทียบ / ปิดเส้นประ
  function prevPairs(daily) {
    if (!_prevData || !cmpOn() || !daily.length || isMonthly()) return null;
    const from = getDateValue('From'), to = getDateValue('To'); if (!cmpDaily(from, to)) return null;
    const by = {}; dailyRows(_prevData).forEach(r => { by[r.d] = r; });
    const dates = prevPairDates(daily.map(r => r.d), from, to);
    return { dates, rows: dates.map(d => d ? by[d] || null : null) };
  }
  window.fbaCmpRedraw = () => { renderMoneyChart(); renderTrafficChart(); };
  function renderMoneyChart() {
    const cd0 = completeDaily(dailyRows()), cd = Object.assign({}, cd0, { rows: chartRows(cd0.rows) }); const PP = prevPairs(cd.rows);   // (2026-12-03) ตัดวันท้ายที่ยอดขายยังไม่เข้าก่อน แล้วค่อยรวมรายเดือน (กัน % ค่า Ads เดือนล่าสุดเพี้ยน) const PP = prevPairs(cd.rows);
    const withPrev = (ds, specs) => { if (PP) specs.forEach(([i, f, k, inv]) => ds.push(prevLine(ds[i], PP.rows.map(r => r ? f(r) : null), PP.dates, k, inv))); return ds; };
    const daily = cd.rows; const labels = daily.map(r => lbl(r.d)); const la = adsLastIdx(daily);
    const note = document.getElementById('fbaDailyTailNote');
    document.querySelectorAll('.fba-grain').forEach(x => { x.textContent = isMonthly() ? 'รายเดือน' : 'รายวัน'; });
    if (note) note.textContent = cd.cut > 0 ? `แสดงถึง ${thShort(cd.lastDate)} — ${cd.cut} วันล่าสุดยอดขาย Facebook ยังไม่ได้อัปโหลด จึงยังไม่นำมาเทียบ` : '';
    if (_moneyMode === 'money') {
      makeChart('chartFbaDaily', 'line', labels, mDs(withPrev([
        line('ยอดขายจริง Facebook', daily.map(r => +r.revenue), '#22c55e', { yAxisID: 'y', borderWidth: 2 }),
        line('ค่า Ads Conversion', daily.map((r, i) => (i > la ? null : +r.spend_conv || 0)), '#ef4444', { yAxisID: 'y', borderWidth: 2 })
      ], [[0, r => r.revenue == null ? null : +r.revenue, 'rev', false], [1, r => +r.spend_conv || 0, 'conv', null]]), labels.length, (daily[daily.length - 1] || {}).d), { options: { interaction: { mode: 'index', intersect: false } }, legend: legendOpts(),
        scales: { x: xaxis(), y: Object.assign(axis(undefined, v => fmtB(v), 'บาท'), { position: 'left', beginAtZero: true }) },   // แกนเดียว สเกลเดียวกัน จะได้เห็นจริงว่าค่า Ads เล็กกว่ายอดขายแค่ไหน
        tooltip: tooltipOpts({ label: it => `${it.dataset.label}: ${fmt(it.raw)}`, footer: items => { const r = daily[items[0].dataIndex]; return +r.spend_conv ? `% ค่า Ads ${r.revenue ? ((+r.spend_conv) / r.revenue * 100).toFixed(1) : '—'}% (ROAS ${(r.revenue / r.spend_conv).toFixed(2)}x) · ทั้งหมด ${fmt(r.spend)}` : ''; } }) });
    } else {
      makeChart('chartFbaDaily', 'line', labels, mDs(withPrev([
        line('ROAS (Conversion)', daily.map(r => +r.spend_conv ? +(r.revenue / r.spend_conv).toFixed(2) : null), '#d4a017', { yAxisID: 'y', spanGaps: true, borderWidth: 2 }),
        line('% ค่า Ads Conversion ต่อยอด', daily.map(r => +r.revenue ? +((+r.spend_conv || 0) / r.revenue * 100).toFixed(1) : null), '#ef4444', { yAxisID: 'y1', spanGaps: true, borderWidth: 2 })
      ], [[0, r => +r.spend_conv ? +(r.revenue / r.spend_conv).toFixed(2) : null, 'roas', false], [1, r => +r.revenue ? +((+r.spend_conv || 0) / r.revenue * 100).toFixed(1) : null, 'pct', true]]), labels.length, (daily[daily.length - 1] || {}).d), { options: { interaction: { mode: 'index', intersect: false } }, legend: legendOpts(),
        scales: { x: xaxis(), y: Object.assign(axis('#d4a017', v => v + 'x', 'ROAS'), { position: 'left', beginAtZero: true }), y1: Object.assign(axis('#ef4444', v => v + '%', '% ค่า Ads'), { position: 'right', beginAtZero: true, grid: { drawOnChartArea: false } }) },
        tooltip: tooltipOpts({ label: it => `${it.dataset.label}: ${it.raw == null ? '—' : it.dataset.label === 'ROAS' ? it.raw + 'x' : it.raw + '%'}`, footer: items => { const r = daily[items[0].dataIndex]; return `ยอด ${fmt(r.revenue)} · ค่า Ads Conversion ${fmt(+r.spend_conv || 0)} · ทั้งหมด ${fmt(r.spend)}`; } }) });
    }
  }
  function renderTrafficChart() {
    const daily = chartRows(dailyRows()); const labels = daily.map(r => lbl(r.d)); const la = adsLastIdx(daily);
    const kl = document.getElementById('fbaTrafL')?.value || 'msg_started', kr = document.getElementById('fbaTrafR')?.value || 'cost_per_msg';
    const isMoney = k => ['spend','spend_conv','revenue','cpm','cpc','cost_per_msg','cpa','cpe','cpv'].includes(k), isPct = k => ['ctr','er','acos'].includes(k);
    const fmtv = (k, v) => v == null ? '—' : isMoney(k) ? fmt(v) : isPct(k) ? (v * (k === 'acos' ? 1 : 100)).toFixed(2) + '%' : k === 'roas' ? v.toFixed(2) + 'x' : k === 'frequency' ? v.toFixed(2) : fmt(v);
    const tick = k => v => isMoney(k) ? fmtB(v) : isPct(k) ? (v * (k === 'acos' ? 1 : 100)).toFixed(1) + '%' : k === 'roas' ? v + 'x' : fmtB(v);
    const PP = prevPairs(daily), invOf = k => ['cpm', 'cpc', 'cost_per_msg', 'cpa', 'cpe', 'cpv', 'acos'].includes(k) ? true : ['spend', 'spend_conv', 'frequency'].includes(k) ? null : false;
    const dsT = [
      line(mlabel(kl), daily.map((r, i) => (i > la ? null : mv(kl, r))), '#ec4899', { yAxisID: 'y', borderWidth: 2 }),
      line(mlabel(kr), daily.map((r, i) => (i > la ? null : mv(kr, r))), '#2563eb', { yAxisID: 'y1', borderWidth: 2 })
    ];
    if (PP) [[0, kl], [1, kr]].forEach(([i, k]) => dsT.push(prevLine(dsT[i], PP.rows.map(r => r ? mv(k, r) : null), PP.dates, i + ':' + k, invOf(k))));
    makeChart('chartFbaTraffic', 'line', labels, mDs(dsT, labels.length, (daily[daily.length - 1] || {}).d), { options: { interaction: { mode: 'index', intersect: false } }, legend: legendOpts(),
      scales: { x: xaxis(), y: Object.assign(axis('#ec4899', tick(kl), mlabel(kl)), { position: 'left', beginAtZero: true }), y1: Object.assign(axis('#2563eb', tick(kr), mlabel(kr)), { position: 'right', beginAtZero: true, grid: { drawOnChartArea: false } }) },
      tooltip: tooltipOpts({ label: it => `${it.dataset.label}: ${fmtv(it.datasetIndex % 2 === 0 ? kl : kr, it.raw)}` }) });
  }
  function renderFunnel(T, rev) {
    const steps = [
      { label: 'เห็น Ads', sub: 'Impressions', v: T.impressions, color: '#60a5fa' },
      { label: 'คลิกลิงก์', sub: 'Link clicks', v: T.link_clicks, color: '#818cf8' },
      { label: 'ทักแชท', sub: 'Messaging started', v: T.msg_started, color: '#c084fc' },
      { label: 'ซื้อ (Meta นับ)', sub: 'Purchases (pixel)', v: T.purchases, color: '#f472b6' }
    ];
    const max = steps[0].v || 1;
    document.getElementById('fba-funnel').innerHTML = `<div style="display:flex;flex-direction:column;justify-content:space-evenly;min-height:250px;gap:10px;padding:4px 0;">` +
      steps.map((st, i) => {
        const prev = i ? steps[i - 1].v : null; const rate = prev ? (st.v / prev * 100) : null;
        const w = Math.max(3, Math.sqrt(st.v / max) * 100);
        const cost = st.v ? T.spend / st.v : null;
        return `<div style="display:grid;grid-template-columns:150px 1fr 120px 170px;gap:0 14px;align-items:center;">
          <div><div style="font-size:13px;font-weight:700;color:var(--text);">${st.label}</div><div style="font-size:11px;color:var(--text3);">${st.sub}</div></div>
          <div style="height:30px;background:var(--bg3);border-radius:8px;overflow:hidden;"><div style="height:100%;width:${w.toFixed(1)}%;background:linear-gradient(90deg,${st.color},${st.color}cc);border-radius:8px;"></div></div>
          <div style="text-align:right;font-size:16px;font-weight:700;color:var(--text);letter-spacing:-0.3px;">${fmt(st.v)}</div>
          <div style="font-size:11px;color:var(--text3);line-height:1.45;">${rate !== null ? `<span style="font-size:13px;font-weight:700;color:${st.color};">${rate < 1 ? rate.toFixed(2) : rate.toFixed(1)}%</span> จากขั้นก่อน<br>` : '<span style="font-size:13px;font-weight:700;color:var(--text2);">100%</span> ฐาน<br>'}${cost !== null ? fmt(cost) + ' ต่อครั้ง' : ''}</div></div>`;
      }).join('') + `</div>
      <div style="font-size:11px;color:var(--text3);margin-top:10px;line-height:1.6;border-top:1px solid var(--border);padding-top:8px;">ยอดขายจริง Facebook ในช่วงนี้ <b style="color:var(--text2);">${fmt(rev)}</b> · ทัก 1 ครั้ง ≈ <b style="color:var(--text2);">${T.msg_started ? fmt(rev / T.msg_started) : '—'}</b> ยอดขาย (คิดจากยอดทั้งช่องทาง) · ขั้น "ซื้อ" นับได้เฉพาะที่ pixel เห็น ต่ำกว่าจริง</div>`;
  }
  function renderPr() {
    const d = _data; if (!d) return;
    const prAds = (d.ads || []).filter(a => a.bucket === 'PR');
    const sum = (rows, k) => rows.reduce((s, r) => s + (+r[k] || 0), 0);
    const T = { spend: sum(prAds, 'spend'), impressions: sum(prAds, 'impressions'), reach: sum(prAds, 'reach'), post_engagement: sum(prAds, 'post_engagement'), msg_started: sum(prAds, 'msg_started'), link_clicks: sum(prAds, 'link_clicks') };
    const pr = (d.daily_bucket || []).filter(r => r.bucket === 'PR');
    const days = pr.filter(r => +r.spend > 0).length || Math.max(1, new Set(prAds.map(a => a.first_date)).size);
    const k = (t, v, sub) => `<div class="card" style="flex:1;min-width:120px;padding:10px 12px;"><div class="card-title">${t}</div><div class="kpi-value" style="font-size:20px;">${v}</div>${sub ? `<div style="font-size:11px;color:var(--text3);margin-top:2px;">${sub}</div>` : ''}</div>`;
    document.getElementById('fba-pr-kpis').innerHTML = k('ค่า Ads PR รวม', fmt(T.spend), `เฉลี่ย ${fmt(Math.round(T.spend / days))} / วันที่ยิง · ${fmt(prAds.length)} Ads`) + k('คนเห็น (Impressions)', fmt(T.impressions), `CPM ${T.impressions ? (T.spend / T.impressions * 1000).toFixed(0) : '—'}`) + k('Reach', fmt(T.reach), T.reach ? `ความถี่ ${(T.impressions / T.reach).toFixed(2)}` : '') + k('มีส่วนร่วม', fmt(T.post_engagement), `ER ${pct(T.post_engagement, T.impressions)} · ${T.post_engagement ? fmt(T.spend / T.post_engagement) : '—'}/ครั้ง`) + k('ทักแชท', fmt(T.msg_started), `${T.msg_started ? fmt(T.spend / T.msg_started) : '—'}/ทัก · คลิกลิงก์ ${fmt(T.link_clicks)}`);
    // กราฟ: ค่าแอด PR รายวัน + metric ที่เลือก
    const mk = document.getElementById('fbaPrMetric')?.value || 'reach';
    const labels = pr.map(r => thShort(r.d));
    const isMoneyK = ['cpm','cpe','cost_per_msg','cpc','cpv'].includes(mk);
    makeChart('chartFbaPr', 'line', labels, [
      line('ค่า Ads PR', pr.map(r => +r.spend), '#a78bfa', { yAxisID: 'y', borderWidth: 2 }),
      line(M[mk].label, pr.map(r => M[mk].val(r)), '#2563eb', { yAxisID: 'y1', borderWidth: 1.6 })
    ], { options: { interaction: { mode: 'index', intersect: false } }, legend: legendOpts(),
      scales: { x: xaxis(), y: Object.assign(axis('#a78bfa', v => fmtB(v), 'ค่า Ads'), { position: 'left', beginAtZero: true }), y1: Object.assign(axis('#2563eb', v => isMoneyK ? fmtB(v) : (mk === 'er' || mk === 'ctr') ? (v * 100).toFixed(1) + '%' : fmtB(v), M[mk].label), { position: 'right', beginAtZero: true, grid: { drawOnChartArea: false } }) },
      tooltip: tooltipOpts({ label: it => `${it.dataset.label}: ${it.datasetIndex === 0 || isMoneyK ? fmt(it.raw) : (mk === 'er' || mk === 'ctr') ? (it.raw * 100).toFixed(2) + '%' : fmt(it.raw)}` }) });
    if (!pr.length) { const c = document.getElementById('chartFbaPr'); if (c) c.parentElement.innerHTML = '<div class="empty" style="padding:30px;">ยังไม่มีข้อมูลรายวันต่อประเภทในช่วงนี้</div>'; }
    // ตารางรายเพจ/KOL — metric เลือกได้
    const byPage = {};
    prAds.forEach(a => { const key = a.page_name || (a.kol_name ? a.kol_name : (a.page_id ? 'เพจ ' + a.page_id : a.account || '—')); const o = byPage[key] = byPage[key] || { name: key, page_id: a.page_id, own: !!a.own_page, link: a.own_page ? null : a.kol_link, named: !!a.page_name, ads: 0 }; o.ads++; ORDER.forEach(k => { if (!['frequency','cpm','ctr','cpc','er','cpe','cpv','cost_per_msg','cpa','roas_meta','days','period'].includes(k)) o[k] = (o[k] || 0) + (+a[k] || 0); }); });
    const ks = cols('fbaPr');
    const rows = Object.values(byPage).sort((a, b) => b.spend - a.spend);
    document.getElementById('theadFbaPr').innerHTML = `<tr><th>เพจ / KOL ที่ยิงให้</th><th>Ads</th><th>% ของ PR</th>${ks.map(k => `<th>${M[k].label}</th>`).join('')}</tr>`;
    document.getElementById('tbodyFbaPr').innerHTML = rows.map(o => `<tr><td>${o.page_id ? `<a href="${ttcEscAttr(o.link || ('https://www.facebook.com/' + o.page_id))}" target="_blank" rel="noopener" style="color:${o.named ? 'var(--text)' : 'var(--text3)'};text-decoration:none;">${ttcEsc(o.name)} ↗</a>` : ttcEsc(o.name)}${o.page_id && !o.own ? warnIcon(o.page_id, o.name) + PEN('page', o.page_id, o.link && !/facebook\.com\/\d+$/.test(o.link) ? o.link : '', o.name) : ''}</td><td>${fmt(o.ads)}</td><td>${pct(o.spend, T.spend)}</td>${ks.map(k => `<td${k === 'spend' ? ' style="font-weight:600;"' : ''}>${M[k].fmt(o)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${3 + ks.length}" class="empty">ไม่มี Ads PR ในช่วงนี้</td></tr>`;
  }
  function renderDailyTable() {
    const ks = cols('fbaDaily');
    const mode = 'conv';   // ตารางรายวัน = เฉพาะ Conversion (PR ดูที่ส่วน PR)
    let daily = dailyRows().slice();
    const db = _data?.daily_bucket || [];
    if (!db.length) {
      // ยังไม่มีข้อมูลรายวันต่อประเภท (ต้องรัน SQL 95 ตัวล่าสุด) → ใช้ค่าแอด Conversion จาก daily และ metric อื่นแบบรวม พร้อมบอกไว้
      daily = daily.map(r => ({ ...r, spend: mode === 'conv' ? (+r.spend_conv || 0) : +r.spend }));
    } else {
      const want = mode === 'conv' ? ['Conversion'] : ['Conversion', 'PR'];
      const agg = {}; db.filter(r => want.includes(r.bucket)).forEach(r => { const o = agg[r.d] = agg[r.d] || {}; ['spend','impressions','reach','clicks','link_clicks','post_engagement','reactions','comments','shares','saves','video_3s','thruplay','msg_started','purchases','purchase_value','ads'].forEach(k => { o[k] = (o[k] || 0) + (+r[k] || 0); }); });
      daily = daily.map(r => { const c = agg[r.d] || {}; const o = { ...r, spend: +c.spend || 0 }; ['impressions','reach','clicks','link_clicks','post_engagement','reactions','comments','shares','saves','video_3s','thruplay','msg_started','purchases','purchase_value','ads'].forEach(k => { o[k] = +c[k] || 0; }); return o; });
    }
    daily.sort((a, b) => b.d.localeCompare(a.d));
    const all = R; const F = k => (R[k] ? R[k].fmt : M[k].fmt);
    const HTIP = { roas: 'ยอดขายจริง Facebook ÷ ค่า Ads Conversion ของวันเดียวกัน', acos: '% ค่า Ads = ค่า Ads Conversion ÷ ยอดขายจริง Facebook ของวันเดียวกัน (ยิ่งต่ำยิ่งดี) · ตัวเล็ก = ROAS (ยอดขายจริง ÷ ค่า Ads Conversion)', revenue: 'ออเดอร์ Facebook ในระบบ (ไม่นับยกเลิก / ตีกลับ) · คลิกตัวเลขดูแยกเพจขาย', spend_conv: 'ค่า Ads จาก Meta เฉพาะ Ads Conversion (ยิงให้เพจขาย) · คลิกตัวเลขดูแยกเพจ / คอนเทนต์' };
    document.getElementById('theadFbaDaily').innerHTML = `<tr><th>วันที่</th>${ks.map(k => `<th${HTIP[k] ? ` data-tip="${HTIP[k]}"` : ''}>${mlabel(k)}${HTIP[k] ? ' ⓘ' : ''}</th>`).join('')}</tr>`;
    document.getElementById('fba-daily-count').textContent = `(${fmt(daily.length)} วัน)`;
    const tot = daily.reduce((t, r) => { Object.keys(r).forEach(k => { if (k !== 'd' && typeof r[k] !== 'object') t[k] = (t[k] || 0) + (+r[k] || 0); }); return t; }, {});
    const TRK = ['spend_conv', 'revenue', 'spend'];   // กดดูที่มาได้เฉพาะตัวเลขที่หาไม่ได้จากตารางเอง   // (2026-10-15) ตัวเลขที่กดดูที่มาได้ (เพจ / บัญชี / Campaign ของวันนั้น)
    document.getElementById('tbodyFbaDaily').innerHTML = daily.map(r => `<tr><td style="white-space:nowrap;">${thShort(r.d)}</td>${ks.map(k => `<td${k === 'spend' || k === 'revenue' ? ' style="font-weight:600;"' : ''}>${TRK.includes(k) ? `<span class="pl-trace" data-fbday="${r.d}" data-fbk="${k}">${F(k)(r)}</span>` : F(k)(r)}</td>`).join('')}</tr>`).join('')
      + (daily.length ? `<tr class="ui-sum"><td>รวม</td>${ks.map(k => `<td>${F(k)(tot)}</td>`).join('')}</tr>` : `<tr><td colspan="${1 + ks.length}" class="empty">ไม่มีข้อมูล</td></tr>`);
  }

  function sortRows(rows, key, dir) { const v = M[key] ? M[key].val : (r => +r[key] || 0); return rows.slice().sort((a, b) => { const x = v(a), y = v(b); const c = typeof x === 'string' ? x.localeCompare(y) : x - y; return dir === 'asc' ? c : -c; }); }
  function renderCampaigns() {
    if (!document.getElementById('tblFbaCampaign')) return;   // (2026-11-02) ตารางนี้ตัดออกจากหน้าแล้ว
    const ks = cols('fbaCamp');
    if (!M[_sortKey]) _sortKey = 'spend';
    const rows = sortRows(filteredCampaigns(), _sortKey, _sortDir);
    document.getElementById('theadFbaCampaign').innerHTML = `<tr><th>Campaign</th><th>บัญชี</th><th>objective</th><th>สถานะ</th><th>Ads</th>${ks.map(k => `<th class="sortable-th" data-k="${k}">${M[k].label} <span class="sort-ind"></span></th>`).join('')}</tr>`;
    bindSort('tblFbaCampaign', k => { if (_sortKey === k) _sortDir = _sortDir === 'desc' ? 'asc' : 'desc'; else { _sortKey = k; _sortDir = 'desc'; } renderCampaigns(); });
    sortInd('tblFbaCampaign', _sortKey, _sortDir);
    document.getElementById('fba-camp-count').textContent = `(${fmt(rows.length)})`;
    const st = s => s === 'ACTIVE' ? '<span style="color:var(--green);font-size:11px;font-weight:600;">รันอยู่</span>' : `<span style="color:var(--text3);font-size:11px;">${ttcEsc((s || '').toLowerCase().replace('_', ' '))}</span>`;
    document.getElementById('tbodyFbaCampaign').innerHTML = rows.map(c => `<tr><td><b>${ttcEsc(c.name || c.campaign_id)}</b></td><td style="font-size:11px;color:var(--text3);">${ttcEsc(c.account || '')}</td><td style="font-size:11px;">${ttcEsc(obj(c.objective))}</td><td>${st(c.effective_status)}</td><td>${fmt(c.ads)}</td>${ks.map(k => `<td${k === 'spend' ? ' style="font-weight:600;"' : ''}>${M[k].fmt(c)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${5 + ks.length}" class="empty">ไม่มีข้อมูล</td></tr>`;
  }

  // ตารางสรุป: ประเภทชิ้นงาน + สินค้า (จาก RPC by_type / by_product — ทุกแอดในช่วง)
  // (2026-10-15) ที่มาของค่า Ads ต่อสินค้า: ชีท Ads ของทีม / ชื่อแคมเปญ / ส่วนที่แบ่งจากกลุ่ม
  function srcLine(r) {
    const s = +r.spend || 0; if (!r.parent_sku) return 'ชีทระบุว่า รวม หรือคอนเทนต์ยังไม่มีในชีท';
    const a = ['จากชื่อคอนเทนต์'];
    if (+r.spend_split) a.push('แบ่งจากกลุ่ม ' + fmt(Math.round(r.spend_split))); return a.join(' · ');
  }
  // (2026-10-15 v2) แผงที่มาของตัวเลข: แสดงเฉพาะตัวเลขที่กด · Ads มีรูปปก (ชี้แล้วเห็นใหญ่) · ข้อความยาวขึ้นบรรทัดใหม่
  const W1 = 'style="white-space:normal;line-height:1.4;"';
  const thumbHtml = u => u ? `<img loading="lazy" decoding="async" src="${ttcEscAttr(u)}" data-tip-img="${ttcEscAttr(u)}" style="width:36px;height:36px;border-radius:6px;object-fit:cover;flex:0 0 auto;background:var(--bg3);" onerror="this.style.visibility='hidden'">` : '<span style="width:36px;height:36px;border-radius:6px;background:var(--bg3);display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;"><i class="ui-ic ic-image"></i></span>';
  const adCell = (name, sub, u) => `<div style="display:flex;gap:10px;align-items:center;">${thumbHtml(u)}<div style="min-width:0;white-space:normal;line-height:1.35;">${ttcEsc(name || '')}<div style="font-size:11px;color:var(--text3);">${ttcEsc(sub || '')}</div></div></div>`;
  async function openDayTrace(day, key) {
    trOpenShell('ที่มาของตัวเลข');
    const b = document.getElementById('trBody');
    let d; try { d = await Auth.rpc('fb_ads_day_detail', { p_date: day }); } catch (e) { b.innerHTML = `<div class="tr-warn">โหลดไม่สำเร็จ: ${ttcEsc(e.message)}</div>`; return; }
    if (!d) { b.innerHTML = '<div class="tr-warn">ไม่มีสิทธิ์ดูข้อมูลนี้</div>'; return; }
    const m = v => fmt(Math.round(+v || 0)), sp = +d.spend || 0, sa = +d.sales || 0, dt = ttcEsc(thShort(day));
    const card = (t, v, meta) => `<div class="tr-card"><div class="tr-card-t">${t}</div><div class="tr-card-v">${v}</div><div class="tr-card-m">${meta.map(x => `<span>${x}</span>`).join('')}</div></div>`;
    const src = rows => `<div class="tr-src"><div class="tr-src-h">แหล่งที่มา</div><dl class="tr-dl">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></div>`;
    const SRC_ADS = ['ค่า Ads', 'Meta Marketing API · เฉพาะ Ads Conversion (ยิงให้เพจขาย)'], SRC_SALES = ['ยอดขาย', 'ออเดอร์ Facebook ในระบบ (ไม่นับยกเลิก / ตีกลับ) ชุดเดียวกับหน้าภาพรวม'];
    if (key === 'revenue') {
      b.innerHTML = card(`ยอดขายจริง Facebook · ${dt}`, m(sa), [`${fmt(d.orders || 0)} ออเดอร์`])
        + `<section class="tr-part"><div class="tr-sec"><span>แยกตามเพจขาย</span></div><table class="tr-tb" data-no-sort data-no-page><thead><tr><th>เพจขาย (จากไฟล์ออเดอร์)</th><th>ออเดอร์</th><th>ยอดขาย</th></tr></thead><tbody>
          ${(d.sales_by_page || []).map(x => `<tr><td ${W1}>${ttcEsc(x[0])}</td><td>${fmt(x[2])}</td><td>${m(x[1])}</td></tr>`).join('') || '<tr><td colspan="3" class="empty">ยังไม่มีออเดอร์วันนี้</td></tr>'}</tbody></table></section>` + src([SRC_SALES]);
      return;
    }
    b.innerHTML = card(`ค่า Ads Conversion · ${dt}`, m(sp), [`${fmt(d.contents || 0)} คอนเทนต์`, `${fmt(d.ads || 0)} Ads`, `${fmt(d.campaigns || 0)} Campaign`])
      + `<section class="tr-part"><div class="tr-sec"><span>แยกตามเพจ · บัญชีโฆษณา</span></div><table class="tr-tb" data-no-sort data-no-page><thead><tr><th>เพจ · บัญชี</th><th>Ads</th><th>ทักแชท</th><th>ค่า Ads</th></tr></thead><tbody>
        ${(d.by_page || []).map(x => `<tr><td ${W1}>${ttcEsc(x[0])}<div style="font-size:11px;color:var(--text3);">${ttcEsc(x[1])}</div></td><td>${fmt(x[3])}</td><td>${fmt(x[4])}</td><td>${m(x[2])}</td></tr>`).join('') || '<tr><td colspan="4" class="empty">ไม่มี Ads Conversion วันนี้</td></tr>'}</tbody></table></section>
      <section class="tr-part"><div class="tr-sec"><span>คอนเทนต์ที่ใช้เงินมากสุด</span><span style="font-weight:400;color:var(--text3);">20 อันดับแรก</span></div>${contentTable(d.top || [], x => `${x[9] ? ttcEsc(x[9]) + ' · ' : ''}${fmt(x[1])} Ads · ${x[8] > 1 ? fmt(x[8]) + ' Campaign' : ttcEsc(x[2] || '')}`)}</section>` + src([SRC_ADS, ['คอนเทนต์', 'ยุบ Ads ที่ชื่อคอนเทนต์เดียวกันในเพจเดียวกัน (รวม Copy) เป็นแถวเดียว · ชื่อเดียวกันคนละเพจ = คนละคอนเทนต์']]);
  }
  // ตารางคอนเทนต์ (ใช้ร่วมทุกแผง): รูปปก · ทักแชท · ค่า Ads · ยอดขาย (Meta นับ) · ROAS (Meta นับ)
  // แถว = [content, n_ads, campaign/n_camp, spend, msg, purchase_value, purchases, thumb, ...]
  function contentTable(rows, subFn) {
    const m = v => fmt(Math.round(+v || 0));
    return `<table class="tr-tb" data-no-sort data-no-page><thead><tr><th>คอนเทนต์</th><th data-tip="จำนวนคนที่เริ่มคุยจาก Ads (Meta นับ)">ทักแชท</th><th>ค่า Ads</th><th data-tip="มูลค่าซื้อที่ Meta นับ (Pixel / แชท) · ไม่ใช่ยอดขายจริงในระบบ">ยอดขาย Meta</th><th data-tip="% ค่า Ads = ค่า Ads ÷ ยอดขายที่ Meta นับ (ยิ่งต่ำยิ่งดี) · ตัวเล็ก = ROAS ที่ Meta นับ">% ค่า Ads (Meta นับ)</th></tr></thead><tbody>`
      + (rows.map(x => `<tr><td ${W1}>${adCell(x[0], subFn(x), x[7])}</td><td>${fmt(Math.round(+x[4] || 0))}</td><td><b>${m(x[3])}</b></td><td>${+x[5] ? m(x[5]) : '—'}</td><td>${+x[3] ? roasCell(+x[5] || 0, +x[3]) : '—'}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">ไม่มี</td></tr>') + '</tbody></table>';
  }
  async function openProductTrace(sku) {
    trOpenShell('ที่มาของตัวเลข');
    const b = document.getElementById('trBody'), from = _data && _data.from, to = _data && _data.to;
    let d; try { d = await Auth.rpc('fb_ads_product_detail', { p_from: from, p_to: to, p_sku: sku }); } catch (e) { b.innerHTML = `<div class="tr-warn">โหลดไม่สำเร็จ: ${ttcEsc(e.message)}</div>`; return; }
    d = d || {};
    const m = v => fmt(Math.round(+v || 0)), top = d.top || [];
    b.innerHTML = `<div class="tr-card"><div class="tr-card-t">ค่า Ads · ${ttcEsc(sku ? skuName(sku) : 'Ads รวม (ไม่ผูกสินค้า)')}</div><div class="tr-card-v">${m(d.total)}</div>
        <div class="tr-card-m"><span>${ttcEsc(thShort(from))} – ${ttcEsc(thShort(to))}</span><span>${fmt(d.contents || 0)} คอนเทนต์ · ${fmt(d.ads || 0)} Ads</span></div></div>
      <section class="tr-part"><div class="tr-sec"><span>คอนเทนต์ที่ใช้เงินมากสุด</span><span style="font-weight:400;color:var(--text3);">${top.length < (d.contents || 0) ? '20 อันดับแรก · ดูครบที่ตาราง Ads ด้านล่าง' : 'ทั้งหมด'}</span></div>
        ${contentTable(top, x => `${x[8] ? ttcEsc(x[8]) + ' · ' : ''}${fmt(x[1])} Ads${x[2] > 1 ? ' · ' + fmt(x[2]) + ' Campaign' : ''}`)}</section>
      <div class="tr-src"><div class="tr-src-h">วิธีคิด</div><dl class="tr-dl"><dt>ผูกสินค้า</dt><dd>ชื่อคอนเทนต์ (ชื่อ Ads) เทียบชีท Ads ของทีม · คอนเทนต์ที่ยังไม่มีในชีท = Ads รวม</dd>
        <dt>แบ่งกลุ่ม</dt><dd>คอนเทนต์ที่ผูกหลายสินค้า แบ่งตามสัดส่วนยอดขาย Facebook ของสินค้าในกลุ่ม ช่วงวันที่เดียวกัน</dd><dt>ค่า Ads</dt><dd>Meta Marketing API · Conversion + PR · ยุบ Ads ชื่อคอนเทนต์เดียวกันในเพจเดียวกันเป็นแถวเดียว</dd></dl></div>`;
  }
  function fillProductFilter() {
    const sel = document.getElementById('fbaAdsProduct'); if (!sel || !_data) return;
    const cur = sel.value, set = new Set(); let shared = false;
    (_data.ads || []).forEach(a => { (a.parent_skus || []).forEach(x => set.add(x)); if (!(a.parent_skus || []).length) shared = true; });
    sel.innerHTML = '<option value="">ทุกสินค้า</option>' + [...set].sort((a, b) => skuName(a).localeCompare(skuName(b), 'th')).map(x => `<option value="${ttcEscAttr(x)}">${ttcEsc(skuName(x))}</option>`).join('') + (shared ? '<option value="__shared">Ads รวม (ไม่ผูกสินค้า)</option>' : '');
    if ([...sel.options].some(o => o.value === cur)) sel.value = cur;
  }
  function renderTypeProduct() {
    const d = _data; if (!d) return;
    const money = v => fmt(Math.round(v)), ratio = (a, b) => b ? fmt(Math.round(a / b)) : '—', roas = (v, s) => +s && +v ? window.adPctR(v / s) : '—';
    const types = (d.by_type || []).slice().sort((a, b) => b.spend - a.spend), tSum = types.reduce((s, r) => s + +r.spend, 0);
    const order = { video: 1, photo: 2, album: 3, link: 4, unknown: 9 };
    types.sort((a, b) => (order[a.creative_type] || 5) - (order[b.creative_type] || 5));
    document.getElementById('tbodyFbaType').innerHTML = types.length ? types.map(r => `<tr>
      <td><b>${typeTh(r.creative_type)}</b></td><td>${fmt(r.ads)}</td><td style="font-weight:600;">${money(r.spend)}</td><td>${pct(r.spend, tSum)}</td>
      <td>${fmt(r.impressions)}</td><td>${r.impressions ? (r.spend / r.impressions * 1000).toFixed(0) : '—'}</td>
      <td>${fmt(r.link_clicks)}</td><td>${r.impressions ? (r.link_clicks / r.impressions * 100).toFixed(2) + '%' : '—'}</td>
      <td>${fmt(r.msg_started)}</td><td>${ratio(r.spend, r.msg_started)}</td>
      <td>${fmt(r.purchases)}</td><td>${ratio(r.spend, r.purchases)}</td><td>${roas(r.purchase_value, r.spend)}</td>
      <td>${r.creative_type === 'video' ? fmt(r.thruplay) : '<span style="color:var(--text3);">—</span>'}</td></tr>`).join('')
      + `<tr class="ui-sum"><td>รวม</td><td>${fmt(types.reduce((s, r) => s + +r.ads, 0))}</td><td>${money(tSum)}</td><td>100%</td><td colspan="10"></td></tr>`
      : '<tr><td colspan="14" class="empty">ไม่มีข้อมูล</td></tr>';
    const prods = (d.by_product || []).slice().sort((a, b) => b.spend - a.spend), pSum = prods.reduce((s, r) => s + +r.spend, 0);
    const known = prods.filter(r => r.parent_sku).reduce((s, r) => s + +r.spend, 0);
    document.getElementById('tbodyFbaProduct').innerHTML = prods.length ? prods.map(r => `<tr>
      <td>${r.parent_sku ? `<b>${ttcEsc(skuName(r.parent_sku))}</b> <span style="font-family:'Sarabun',sans-serif;font-size:11px;color:var(--text3);">${ttcEsc(r.parent_sku)}</span>` : `<span style="color:var(--text3);">${ttcEsc(r.product)}</span>`}</td>
      <td>${fmt(r.campaigns)}</td><td>${fmt(r.ads)}</td><td style="font-weight:600;"><span class="pl-trace" data-fbsku="${ttcEscAttr(r.parent_sku || '__shared')}">${money(r.spend)}</span></td><td>${pct(r.spend, pSum)}</td>
      <td>${fmt(r.impressions)}</td><td>${fmt(r.link_clicks)}</td><td>${fmt(r.msg_started)}</td><td>${ratio(r.spend, r.msg_started)}</td>
      <td>${r.parent_sku ? money(+r.sales || 0) : '<span style="color:var(--text3);">—</span>'}</td><td>${r.parent_sku ? roasCell(+r.sales || 0, +r.spend) : '<span style="color:var(--text3);">—</span>'}</td>
      <td>${fmt(Math.round(+r.purchases || 0))}</td><td>${ratio(r.spend, r.purchases)}</td><td>${roas(r.purchase_value, r.spend)}</td></tr>`).join('')
      + `<tr class="ui-sum"><td>รวม <span style="font-weight:400;color:var(--text3);font-size:11px;">· ระบุสินค้าได้ ${pct(known, pSum)} ของงบ</span></td><td>${fmt(prods.reduce((s, r) => s + +r.campaigns, 0))}</td><td>${fmt(prods.reduce((s, r) => s + +r.ads, 0))}</td><td>${money(pSum)}</td><td>100%</td><td colspan="4"></td><td>${money(prods.reduce((s, r) => s + (+r.sales || 0), 0))}</td><td>${roasCell(prods.reduce((s, r) => s + (+r.sales || 0), 0), pSum)}</td><td>${fmt(Math.round(prods.reduce((s, r) => s + (+r.purchases || 0), 0)))}</td><td>${ratio(pSum, prods.reduce((s, r) => s + (+r.purchases || 0), 0))}</td><td>${roas(prods.reduce((s, r) => s + (+r.purchase_value || 0), 0), pSum)}</td></tr>`
      : '<tr><td colspan="14" class="empty">ไม่มีข้อมูล</td></tr>';
  }

  // ===== KOL: แสดง + ✏️ แก้ลิงก์เพจ (เฉพาะคนที่มีสิทธิ์จัดการสินค้า/แอดมิน) =====
  const canEditKol = () => !!(window.Auth && Auth.perm && Auth.perm.is_active && (Auth.perm.is_admin || Auth.perm.can_admin));
  const PEN = (kind, key, cur, label) => canEditKol() && key ? ` <button class="fba-pen" data-kind="${kind}" data-key="${ttcEscAttr(key)}" data-cur="${ttcEscAttr(cur || '')}" data-label="${ttcEscAttr(label || '')}" title="แก้ลิงก์เพจ KOL" style="border:none;background:none;cursor:pointer;color:var(--text3);font-size:12px;padding:0 2px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-1px;"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></button>` : '';
  function kolCell(a) {
    const nm = a.kol_name || (!a.own_page && a.page_id ? 'เพจ KOL (ไม่ทราบชื่อ)' : '');
    const name = nm ? `<a href="${ttcEscAttr(a.kol_link || ('https://www.facebook.com/' + (a.page_id || '')))}" target="_blank" rel="noopener" style="color:var(--accent);font-weight:600;text-decoration:none;" title="เปิดเพจ KOL">${ttcEsc(nm)}</a>`
                    : `<span style="color:var(--text3);" title="ไม่ได้ระบุ KOL = โพสต์ของเพจเราเอง">in-house</span>`;
    return name + (needsReview(a) ? warnIcon(a.page_id, a.kol_name) : '') + (needsReview(a) ? PEN('page', a.page_id, '', a.kol_name) : (a.post_id ? PEN('post', a.post_id, a.kol_source === 'post' ? a.kol_link : '', a.name) : ''));
  }
  function kolModal() {
    let m = document.getElementById('fbaKolModal'); if (m) return m;
    m = document.createElement('div'); m.id = 'fbaKolModal';
    m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.55);z-index:9500;display:none;align-items:center;justify-content:center;padding:20px;';
    m.innerHTML = `<div style="background:var(--bg2);border:1px solid var(--border);border-radius:14px;width:100%;max-width:420px;padding:20px 22px;font-family:'Sarabun',sans-serif;">
      <div style="font-size:16px;font-weight:700;color:var(--text);">ใครเป็นเจ้าของโพสต์นี้</div>
      <div id="fbaKolSub" style="font-size:12px;color:var(--text3);margin:2px 0 14px;"></div>
      <label style="font-size:12px;color:var(--text2);">ลิงก์เพจ Facebook ของ KOL</label>
      <input id="fbaKolInput" class="ls-input" placeholder="https://www.facebook.com/…" style="width:100%;margin:6px 0 4px;padding:9px 12px;font-size:13px;">
      <div id="fbaKolErr" style="font-size:12px;color:var(--red);min-height:18px;"></div>
      <div id="fbaKolHint" style="font-size:12px;color:var(--text3);margin-bottom:14px;"></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button class="btn btn-ghost" id="fbaKolCancel">ยกเลิก</button><button class="btn btn-ghost" id="fbaKolClear">ล้าง (in-house)</button><button class="btn btn-primary" id="fbaKolSave">บันทึก</button></div></div>`;
    document.body.appendChild(m);
    m.addEventListener('click', e => { if (e.target === m) m.style.display = 'none'; });
    document.getElementById('fbaKolCancel').onclick = () => m.style.display = 'none';
    document.getElementById('fbaKolInput').oninput = () => document.getElementById('fbaKolErr').textContent = '';
    const save = async link => {
      const kind = m.dataset.kind, key = m.dataset.key;
      if (link && !/facebook\.com\/[^\s/?#]+/i.test(link)) { document.getElementById('fbaKolErr').textContent = 'วางลิงก์ facebook.com/ชื่อเพจ ก่อน'; return; }
      const btn = document.getElementById('fbaKolSave'); btn.disabled = true;
      try { await Auth.rpc('fb_set_kol_link', { p_kind: kind, p_key: key, p_link: link || null }); m.style.display = 'none'; _cacheBust(); load(); }
      catch (e) { document.getElementById('fbaKolErr').textContent = 'บันทึกไม่สำเร็จ: ' + e.message; }
      finally { btn.disabled = false; }
    };
    document.getElementById('fbaKolSave').onclick = () => save(document.getElementById('fbaKolInput').value.trim());
    document.getElementById('fbaKolClear').onclick = () => save('');
    return m;
  }
  function openKolModal(btn) {
    const m = kolModal(); m.dataset.kind = btn.dataset.kind; m.dataset.key = btn.dataset.key;
    document.getElementById('fbaKolSub').textContent = btn.dataset.kind === 'page' ? `เพจที่โพสต์ถูก boost · ${btn.dataset.label || btn.dataset.key}` : (btn.dataset.label || '');
    document.getElementById('fbaKolHint').textContent = btn.dataset.kind === 'page' ? 'ใช้กับทุก Ads ที่ boost โพสต์จากเพจนี้' : 'มีผลกับทุก Ads ที่ใช้โพสต์นี้ · เว้นว่าง = โพสต์ของเพจเราเอง (in-house)';
    document.getElementById('fbaKolClear').style.display = btn.dataset.kind === 'page' ? 'none' : '';
    const inp = document.getElementById('fbaKolInput'); inp.value = btn.dataset.cur || ''; document.getElementById('fbaKolErr').textContent = '';
    m.style.display = 'flex'; setTimeout(() => inp.focus(), 30);
  }
  document.addEventListener('click', e => { const b = e.target.closest('.fba-pen'); if (b) { e.preventDefault(); openKolModal(b); } });
  function _cacheBust() { _data = null; }
  // เพจ KOL ที่ชื่อในแอดขัดกัน (fb_kol_pages.needs_review) → ⚠️ ให้คนเปิดดูแล้วยืนยัน
  let _review = {};
  async function loadKolReview() {
    try {
      const h = { apikey: window.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + authJwt() };
      const r = await fetch(`${window.SUPABASE_URL}/rest/v1/fb_kol_pages?needs_review=eq.true&select=page_id,page_name,alt_names`, { headers: h });
      const rows = r.ok ? await r.json() : []; _review = {}; (rows || []).forEach(x => { _review[x.page_id] = x; });
    } catch (e) { _review = {}; }
  }
  const needsReview = a => a.kol_source === 'page' && !!_review[a.page_id];
  const warnIcon = (pageId, name) => { const r = _review[pageId]; if (!r) return ''; const all = [name, ...(r.alt_names || [])].filter((v, i, x) => v && x.indexOf(v) === i).join(' / ');
    return ` <span title="ยังไม่ชัวร์ — ทีม Ads ตั้งชื่อ Ads ของเพจนี้ไม่ตรงกัน: ${ttcEscAttr(all)}\nกดชื่อเพื่อเปิดเพจดูว่าใคร แล้วกด ไอคอนดินสอ ใส่ลิงก์ที่ถูกเพื่อยืนยัน" style="cursor:default;font-size:12px;">⚠️</span>`; };

  // รวมแอดที่ใช้โพสต์เดียวกัน (post_id) เป็นแถวเดียว — ตัวเลขดิบบวกกัน แล้วให้สูตร CPM/CTR/ER คำนวณจากผลรวม · reach เป็นผลรวม (คนซ้ำข้ามแอดนับซ้ำ) จึงเป็นค่าประมาณ
  const SUM_KEYS = ['spend','impressions','reach','clicks','link_clicks','post_engagement','reactions','comments','shares','saves','video_3s','thruplay','msg_started','purchases','purchase_value','revenue'];
  function groupAdsByPost(list) {
    const g = new Map();
    list.forEach(a => {
      const key = a.post_id || ('ad:' + a.ad_id);
      let o = g.get(key);
      if (!o) { o = { ...a, _n: 0, _nCamp: 0, _camps: [], _skus: new Set(), _top: -1 }; SUM_KEYS.forEach(k => o[k] = 0); o.days = 0; g.set(key, o); }
      o._n++; SUM_KEYS.forEach(k => o[k] += +a[k] || 0);
      o.days = Math.max(o.days, +a.days || 0);
      if (a.first_date && (!o.first_date || a.first_date < o.first_date)) o.first_date = a.first_date;
      if (a.last_date && (!o.last_date || a.last_date > o.last_date)) o.last_date = a.last_date;
      if (a.campaign && !o._camps.includes(a.campaign)) o._camps.push(a.campaign);
      (a.parent_skus || []).forEach(x => o._skus.add(x));
      if (+a.spend > o._top) { o._top = +a.spend; o.name = a.name; o.campaign = a.campaign; o.account = a.account; o.thumbnail_url = a.thumbnail_url || o.thumbnail_url; o.creative_type = a.creative_type || o.creative_type; o.bucket = a.bucket; o.product_keyword = a.product_keyword || o.product_keyword; }
      if (a.kol_name && (!o.kol_name || (a.kol_source === 'post' && o.kol_source !== 'post'))) { o.kol_name = a.kol_name; o.kol_link = a.kol_link; o.kol_source = a.kol_source; o.kol_code = a.kol_code; }
    });
    return [...g.values()].map(o => { o._nCamp = o._camps.length; o.parent_skus = o._skus.size ? [...o._skus] : null; delete o._skus; return o; });
  }

  // (2026-12-23) คอลัมน์ / preset ที่ผู้ใช้บันทึกไว้ก่อนมี CVR: เติม CVR ถัดจาก ซื้อ (Meta นับ) ให้ครั้งเดียว (ถ้าผู้ใช้ปิดหรือย้ายเองทีหลัง ใช้ตามนั้น)
  function placeCvr() {
    if (typeof UIPrefs === 'undefined' || typeof metricState === 'undefined' || !metricState.fbaAds) return;
    const put = o => { const x = o.filter(k => k !== 'cvr'); x.splice(x.indexOf('purchases') + 1, 0, 'cvr'); return x; };
    const fix = v => { if (!v || !Array.isArray(v.order) || v.order.includes('cvr')) return false; v.order = put(v.order); v.active = { ...v.active, cvr: true }; return true; };
    const key = 'metrics:fbaAds', st = metricState.fbaAds, usr = UIPrefs.user[key];
    const fu = fix(usr), fd = fix(UIPrefs.defaults[key]);
    if (st._prefApplied && (usr ? fu : fd)) st.order = put(st.order);   // ใช้ค่าที่บันทึกไว้ไปก่อนแล้ว → ย้ายตำแหน่งในตารางด้วย
    Object.values(UIPrefs.user['presets:fbaAds'] || {}).forEach(fix);
  }

  function renderAds() {
    fillProductFilter();
    placeCvr();
    const ks = cols('fbaAds');
    if (!M[_adsSortKey]) _adsSortKey = 'spend';
    const q = (document.getElementById('fbaAdsSearch')?.value || '').toLowerCase().trim();
    let rows = filteredAds();
    if (q) rows = rows.filter(a => (a.name || '').toLowerCase().includes(q) || (a.campaign || '').toLowerCase().includes(q) || (a.kol_name || '').toLowerCase().includes(q) || productLabel(a).toLowerCase().includes(q));
    const tf = document.getElementById('fbaAdsType')?.value || '';
    if (tf) rows = rows.filter(a => (a.creative_type || 'unknown') === tf);
    const pf = document.getElementById('fbaAdsProduct')?.value || '';   // (2026-10-15) กรองสินค้า (ผูกจากชีท Ads ของทีม → ชื่อ Campaign)
    if (pf) rows = rows.filter(a => pf === '__shared' ? !(a.parent_skus || []).length : (a.parent_skus || []).includes(pf));
    rows = groupAdsByPost(rows);
    const kf = document.getElementById('fbaAdsKol')?.value || '';
    if (kf) rows = rows.filter(a => kf === 'review' ? needsReview(a) : kf === 'kol' ? !!(a.kol_name || !a.own_page) : !(a.kol_name || !a.own_page));
    rows = sortRows(rows, _adsSortKey, _adsSortDir);
    document.getElementById('theadFbaAds').innerHTML = `<tr><th>โพสต์</th><th>KOL</th><th>Ads</th><th>ชิ้นงาน</th><th>สินค้า</th>${ks.map(k => `<th class="sortable-th" data-k="${k}"${M[k].tip ? ` data-tip="${ttcEscAttr(M[k].tip)}"` : ''}>${M[k].label}${M[k].tip ? ' ⓘ' : ''} <span class="sort-ind"></span></th>`).join('')}</tr>`;
    bindSort('tblFbaAds', k => { if (_adsSortKey === k) _adsSortDir = _adsSortDir === 'desc' ? 'asc' : 'desc'; else { _adsSortKey = k; _adsSortDir = 'desc'; } renderAds(); });
    sortInd('tblFbaAds', _adsSortKey, _adsSortDir);
    document.getElementById('fba-ads-count').textContent = `(${fmt(rows.length)})`;
    document.getElementById('tbodyFbaAds').innerHTML = rows.map(a => {
      const link = postUrl(a.post_id);
      const thumb = a.thumbnail_url ? `<img loading="lazy" decoding="async" src="${ttcEscAttr(a.thumbnail_url)}" class="zoom-thumb" style="width:100%;height:100%;object-fit:cover;" onerror="this.outerHTML='<span title=&quot;รูปปกโหลดไม่ได้ (Meta ยังไม่ส่งรูปใหม่)&quot;><i class=&quot;ui-ic ic-image&quot;></i></span>'">` : '<i class="ui-ic ic-image"></i>';
      return `<tr><td><div style="display:flex;align-items:center;gap:8px;"><a ${link ? `href="${ttcEscAttr(link)}" target="_blank" rel="noopener" title="เปิดโพสต์บน Facebook"` : ''} style="display:block;width:44px;height:44px;border-radius:6px;overflow:hidden;background:var(--bg3);flex:0 0 auto;text-align:center;line-height:44px;">${thumb}</a>
        <div style="font-size:11px;color:var(--text3);line-height:1.3;"><div style="display:inline-block;font-size:11px;font-weight:700;padding:0 5px;border-radius:4px;background:${a.bucket === 'Conversion' ? 'rgba(34,197,94,0.15)' : a.bucket === 'CPAS' ? 'rgba(96,165,250,0.15)' : 'rgba(167,139,250,0.15)'};color:${a.bucket === 'Conversion' ? 'var(--green)' : a.bucket === 'CPAS' ? '#60a5fa' : '#a78bfa'};">${ttcEsc(a.bucket || '—')}</div>${a.page_name ? `<div style="color:var(--text2);">${ttcEsc(a.page_name)}</div>` : ''}</div></div></td>
        <td style="font-size:12px;white-space:nowrap;">${kolCell(a)}</td>
        <td style="font-size:11px;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${ttcEscAttr(a.name || '')}${a._n > 1 ? ' — รวม ' + a._n + ' Ads' : ''} · คลิกเพื่อเปิดโพสต์">${link ? `<a href="${ttcEscAttr(link)}" target="_blank" rel="noopener" style="color:var(--text);text-decoration:none;">${ttcEsc(a.name || a.ad_id)}</a>` : ttcEsc(a.name || a.ad_id)}${a._n > 1 ? `<div style="font-size:11px;color:var(--accent);">รวม ${a._n} Ads${a._nCamp > 1 ? ` · ${a._nCamp} Campaign` : ''}</div>` : ''}</td>
        <td style="font-size:11px;white-space:nowrap;color:${a.creative_type ? 'var(--text)' : 'var(--text3)'};">${typeTh(a.creative_type)}</td>
        <td style="font-size:11px;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:${a.parent_skus ? 'var(--text)' : 'var(--text3)'};" title="${ttcEscAttr(a.parent_skus ? productLabel(a) + ' — คำที่เจอ: ' + (a.product_keyword || '') : 'ชื่อ Campaign ไม่มีคำที่รู้จัก — ตั้งกฎเพิ่มได้ใน Admin › Ads Facebook')}">${a.parent_skus ? ttcEsc(productLabel(a)) : '—'}</td>
        ${ks.map(k => `<td${k === 'spend' ? ' style="font-weight:600;"' : ''}>${M[k].fmt(a)}</td>`).join('')}</tr>`;
    }).join('') || `<tr><td colspan="${5 + ks.length}" class="empty">ไม่มี Ads ตามเงื่อนไข</td></tr>`;
  }

  window.renderFbAdsPage = load;
})();
