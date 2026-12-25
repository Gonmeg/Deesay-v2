// fbads.js — หน้า Facebook Ads (Meta) แบบใหม่ (2026-12-25)
//   บน: % ค่า Ads + ยอดขายจริง / ค่า Ads / ทักแชท | กราฟรายวัน → ผลรายวัน (ตาราง / กราฟ Traffic) → ค่า Ads แยกตามสินค้า (กางดูโพสต์) → โพสต์ Ads / รูปแบบ Ads → Ads PR / KOL
// ที่มา: RPC fb_ads_page(p_from, p_to) · ยอดขายจริง = ออเดอร์ Facebook ในระบบ (mv_sales_daily) · "Meta นับ" = ตัวเลขจาก Meta
// Conversion = Ads ของเพจขาย ใช้คิด % ค่า Ads · PR = ที่เหลือ (boost โพสต์ KOL / เพจอื่น / บัญชี PR) ไม่หารยอดขาย · Ads Modern Trade แยกอีกถัง (MT) · CPAS อยู่หน้า Shopee Ads
// ตัวเลขเทียบเดือนก่อน + ตารางสินค้า / รูปแบบ นับถึงวันล่าสุดที่ทั้งยอดขายและค่า Ads เข้าครบ (_ct) — วันที่ค่า Ads ยังไม่เข้าทำให้ % ต่ำกว่าจริง
// ใช้ตัวช่วย window._ovKit จาก sales.js (โหลดหลัง sales.js เสมอ) + METRIC_CONFIGS / makeChart ของ dashboard.html
(function () {
  'use strict';
  const K = window._ovKit, { esc, css, chipS } = K;
  let _data = null, _dc = null, _dcPrev = null, _prevData = null, _prevRange = null, _ct = '', _seq = 0, _last = '', _filterAccount = '', _filterObjective = '';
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

  const M = {
    spend:           { label: 'ค่า Ads', default: true, fmt: r => fmt(r.spend), val: r => +r.spend },
    impressions:     { label: 'Impressions', default: true, fmt: r => fmt(r.impressions), val: r => +r.impressions },
    reach:           { label: 'Reach', default: false, fmt: r => fmt(r.reach), val: r => +r.reach },
    frequency:       { label: 'ความถี่', default: false, fmt: r => +r.reach ? (r.impressions / r.reach).toFixed(2) : '—', val: r => +r.reach ? r.impressions / r.reach : 0 },
    cpm:             { label: 'CPM', default: true, fmt: r => +r.impressions ? (r.spend / r.impressions * 1000).toFixed(0) : '—', val: r => +r.impressions ? r.spend / r.impressions * 1000 : 0 },
    clicks:          { label: 'คลิกทั้งหมด', default: false, fmt: r => fmt(r.clicks), val: r => +r.clicks },
    link_clicks:     { label: 'คลิกลิงก์', default: true, fmt: r => fmt(r.link_clicks), val: r => +r.link_clicks },
    ctr:             { label: 'CTR', default: true, fmt: r => pct(r.link_clicks, r.impressions), val: r => +r.impressions ? r.link_clicks / r.impressions : 0 },
    cpc:             { label: 'CPC', default: false, fmt: r => per(r.spend, r.link_clicks), val: r => +r.link_clicks ? r.spend / r.link_clicks : 0 },
    post_engagement: { label: 'Engagement', default: true, fmt: r => fmt(r.post_engagement), val: r => +r.post_engagement },
    er:              { label: 'ER', default: true, fmt: r => pct(r.post_engagement, r.impressions), val: r => +r.impressions ? r.post_engagement / r.impressions : 0 },
    cpe:             { label: 'ค่า Ads / Engagement', default: false, fmt: r => per(r.spend, r.post_engagement), val: r => +r.post_engagement ? r.spend / r.post_engagement : 0 },
    reactions:       { label: 'Reactions', default: false, fmt: r => fmt(r.reactions), val: r => +r.reactions },
    comments:        { label: 'คอมเมนต์', default: false, fmt: r => fmt(r.comments), val: r => +r.comments },
    shares:          { label: 'แชร์', default: false, fmt: r => fmt(r.shares), val: r => +r.shares },
    saves:           { label: 'บันทึก', default: false, fmt: r => fmt(r.saves), val: r => +r.saves },
    video_3s:        { label: 'เริ่มเล่นวิดีโอ', default: false, fmt: r => fmt(r.video_3s), val: r => +r.video_3s },
    thruplay:        { label: 'ThruPlay', default: false, fmt: r => fmt(r.thruplay), val: r => +r.thruplay },
    cpv:             { label: 'ค่า Ads / ThruPlay', default: false, fmt: r => per(r.spend, r.thruplay), val: r => +r.thruplay ? r.spend / r.thruplay : 0 },
    msg_started:     { label: 'ทักแชท', default: true, fmt: r => fmt(r.msg_started), val: r => +r.msg_started },
    cost_per_msg:    { label: 'ค่า Ads / ทัก', default: true, fmt: r => per(r.spend, r.msg_started), val: r => +r.msg_started ? r.spend / r.msg_started : 0 },
    purchases:       { label: 'ซื้อ (Meta)', default: true, fmt: r => fmt(r.purchases), val: r => +r.purchases },
    // (2026-12-23) CVR ใช้เฉพาะตาราง Ads / โพสต์ที่ยิง · สูตรเดียวกับ "% ของคนทัก" ในการ์ด ซื้อ (Meta นับ) · คนทัก 0 = "—"
    cvr:             { label: 'CVR', default: false, tip: 'CVR (Conversion rate) = จำนวนซื้อที่ Meta นับ ÷ จำนวนทักแชท · รวมทุก Ads ที่ใช้โพสต์เดียวกัน · ไม่รวมออเดอร์ที่ Meta จับไม่ได้ · คนทักน้อยตัวเลขจะแกว่ง และเกิน 100% ได้ เพราะบางคนซื้อโดยไม่ได้เริ่มแชทใหม่', fmt: r => +r.msg_started ? (r.purchases / r.msg_started * 100).toFixed(1) + '%' : '—', val: r => +r.msg_started ? r.purchases / r.msg_started : 0 },
    purchase_value:  { label: 'มูลค่าซื้อ (Meta)', default: false, fmt: r => money(+r.purchase_value), val: r => +r.purchase_value },
    cpa:             { label: 'ค่า Ads / ซื้อ (Meta)', default: false, fmt: r => per(r.spend, r.purchases), val: r => +r.purchases ? r.spend / r.purchases : 0 },
    roas_meta:       { label: '% ค่า Ads (Meta นับ)', default: false, fmt: r => +r.spend && +r.purchase_value ? window.adPctR(r.purchase_value / r.spend) : '—', val: r => +r.spend ? r.purchase_value / r.spend : 0 },
    days:            { label: 'จำนวนวันที่แสดง', default: false, fmt: r => fmt(r.days ?? 0), val: r => +(r.days ?? 0) },
    period:          { label: 'ช่วงที่แสดง', default: true, fmt: r => `<span style="font-family:'Sarabun',sans-serif;font-size:11px;white-space:nowrap;">${thShort(r.first_date)}${r.last_date !== r.first_date ? ' – ' + thShort(r.last_date) : ''}</span>`, val: r => r.first_date || '' }
  };
  const R = {
    revenue: { label: 'ยอดขายจริง', default: true, fmt: r => money(+r.revenue), val: r => +r.revenue },
    spend_conv: { label: 'ค่า Ads Conversion', default: true, fmt: r => money(+r.spend_conv), val: r => +r.spend_conv || 0 },
    roas:    { label: 'ROAS', default: true, fmt: r => +r.spend_conv && +r.revenue ? (r.revenue / r.spend_conv).toFixed(2) + 'x' : '—', val: r => +r.spend_conv ? r.revenue / r.spend_conv : 0 },
    acos:    { label: '% ค่า Ads', default: true, fmt: r => roasCell(+r.revenue, +r.spend_conv), val: r => +r.revenue ? (+r.spend_conv || 0) / r.revenue * 100 : 0 }
  };
  M.cpr = { label: 'ค่า Ads / 1,000 Reach', default: false, fmt: r => +r.reach ? fmt(r.spend / r.reach * 1000) : '—', val: r => +r.reach ? r.spend / r.reach * 1000 : 0 };
  R.spend_all = { label: 'ค่า Ads รวม PR', default: false, fmt: r => money(+r.spend_all), val: r => +r.spend_all || 0 };
  const TRAF_KEYS = ['msg_started','cost_per_msg','link_clicks','ctr','cpc','impressions','reach','frequency','cpm','post_engagement','er','purchases','cpa','thruplay','revenue','spend_conv','spend_all','roas','acos'];
  const PR_KEYS = ['reach','impressions','cpr','cpm','post_engagement','er','cpe','link_clicks','msg_started','thruplay'];
  const mdef = k => R[k] || M[k], isMoney = k => /^(spend|spend_conv|spend_all|revenue|cpm|cpc|cpr|cost_per_msg|cpa|cpe|cpv)$/.test(k), INV = k => /^(cpm|cpc|cpr|cost_per_msg|cpa|cpe|cpv|acos)$/.test(k);
  const $ = id => document.getElementById('fba-' + id), info = (id, h) => fbeInfoIcon('fba-i-' + id, h), DASH = '<span class="fa-g">—</span>', p1 = v => v.toFixed(1) + '%', sumK = (a, k) => a.reduce((s, r) => s + (+r[k] || 0), 0);
  const ratio = (a, b) => a > 0 && b > 0 ? a / b * 100 : null, filtered = () => !!(_filterAccount || _filterObjective);
  const S = { daily: { k: 'd', d: -1, pg: 1, per: 7, base: 7 }, prod: { k: 'spend', d: -1, open: null }, ads: { k: 'spend', d: -1, pg: 1, per: 10, base: 10, seg: 'all' }, type: { k: 'spend', d: -1 }, pr: { k: 'spend', d: -1, pg: 1, per: 10, base: 10 }, tab: 'ads', view: 'tbl', money: 'pct' };

  // ป้ายเทียบเดือนก่อน: inv = ยิ่งต่ำยิ่งดี · pt = ส่วนต่างเป็นจุด · neu = ไม่ตัดสินดี / ไม่ดี
  function chip(c, p, o) {
    o = o || {}; if (c == null || p == null || !isFinite(c) || !isFinite(p) || (!o.pt && !p)) return '';
    const d = o.pt ? c - p : (c - p) / Math.abs(p) * 100, r = +d.toFixed(1), cls = o.neu || Math.abs(d) < (o.pt ? .5 : 3) ? '' : (o.inv ? d < 0 : d > 0) ? 'up' : 'dn';
    return `<span class="ui-chip ${cls}"${o.tip ? ` data-tip="${esc(o.tip)}"` : ''}>${r > 0 ? '+' : r < 0 ? '−' : ''}${Math.abs(r) >= 999 ? '999+' : Math.abs(r).toFixed(1)}${o.pt ? ' จุด' : '%'}</span>`;
  }
  const bar = (v, mx, red, tick) => `<span class="fa-b"><i${red ? ' class="r"' : ''} style="width:${mx > 0 && v > 0 ? Math.min(100, v / mx * 100).toFixed(1) : 0}%"></i>${tick > 0 && mx > 0 ? `<u style="left:${Math.min(100, tick / mx * 100).toFixed(1)}%"></u>` : ''}</span>`;

  // ===== คอลัมน์ที่เลือกได้ของแต่ละตาราง (จำไว้ต่อผู้ใช้) =====
  const ORDER = ['spend','impressions','reach','frequency','cpm','cpr','clicks','link_clicks','ctr','cpc','post_engagement','er','cpe','reactions','comments','shares','saves','video_3s','thruplay','cpv','msg_started','cost_per_msg','purchases','purchase_value','cpa','roas_meta','days','period'];
  // คอลัมน์เฉพาะตารางสินค้า / รูปแบบ (acosr = % ค่า Ads จากยอดขายจริง · pmeta = % ค่า Ads ที่ Meta นับ + ขีดเดือนก่อน · cmp = ผลต่างจากเดือนก่อน)
  const X = { sales: 'ยอดขายจริง', acosr: '% ค่า Ads (ยอดจริง)', cmp: 'เทียบเดือนก่อน', campaigns: 'Campaign', ads: 'Ads', share: '% ของค่า Ads', pmeta: '% ค่า Ads (Meta นับ)' };
  const clab = k => X[k] || mdef(k).label;
  const TIPS = {
    revenue: 'ออเดอร์ Facebook ในระบบ <b>ไม่รวม</b> ยกเลิก / คืน · กดตัวเลขเพื่อดูแยกตามเพจ', spend_conv: 'ค่า Ads จาก Meta เฉพาะ Conversion (Ads ของเพจขาย) <b>ไม่รวม</b> PR และ CPAS · กดตัวเลขเพื่อดูแยกตามเพจและคอนเทนต์',
    acos: '% ค่า Ads = ค่า Ads Conversion ÷ ยอดขายจริงของวันเดียวกัน ยิ่งต่ำยิ่งดี', roas: 'ROAS = ยอดขายจริง ÷ ค่า Ads Conversion', ctr: 'CTR = คลิกลิงก์ ÷ Impressions', cpm: 'CPM = ค่า Ads ต่อการแสดงผล 1,000 ครั้ง', cpc: 'CPC = ค่า Ads ÷ คลิกลิงก์', er: 'ER = Engagement ÷ Impressions', frequency: 'ความถี่ = Impressions ÷ Reach', cpr: 'ค่า Ads ÷ Reach × 1,000 ยิ่งต่ำยิ่งดี',
    cost_per_msg: 'ค่า Ads ÷ จำนวนทักแชทที่ Meta นับ ยิ่งต่ำยิ่งดี', msg_started: 'จำนวนการเริ่มสนทนาจาก Ads ที่ Meta นับ', purchases: 'จำนวนซื้อที่ Meta นับ ต่ำกว่าออเดอร์จริง เพราะลูกค้าส่วนใหญ่ปิดการขายในแชท', roas_meta: 'ค่า Ads ÷ มูลค่าซื้อที่ Meta นับ ไม่ใช่ยอดขายจริงในระบบ ยิ่งต่ำยิ่งดี', cvr: M.cvr.tip,
    reach: 'จำนวนคนที่เห็น Ads บวกกันทุก Ads และทุกวัน คนเดียวกันจึงอาจถูกนับหลายครั้ง', sales: 'ออเดอร์ Facebook ของสินค้านั้นในระบบ <b>ไม่รวม</b> ยกเลิก / คืน', acosr: 'ค่า Ads (รวม PR) ÷ ยอดขายจริงของสินค้า ยิ่งต่ำยิ่งดี · ขีด = เดือนก่อน', pmeta: 'ค่า Ads ÷ มูลค่าซื้อที่ Meta นับ ไม่ใช่ยอดขายจริงในระบบ ยิ่งต่ำยิ่งดี'
  };
  function registerMetrics() {
    if (typeof METRIC_CONFIGS === 'undefined' || typeof metricState === 'undefined' || METRIC_CONFIGS.fbaAds) return;
    const reg = (pg, order, def) => { const meta = {}; order.forEach(k => { meta[k] = { label: clab(k), default: def.includes(k) }; }); METRIC_CONFIGS[pg] = { order, meta }; metricState[pg] = { order: [...order], active: {} }; order.forEach(k => { metricState[pg].active[k] = def.includes(k); }); };
    const mix = (def, all) => def.concat(all.filter(k => !def.includes(k)));
    // (2026-09-28 / 2026-12-23) คอลัมน์เริ่มต้นของตารางโพสต์
    const AD = ['spend','msg_started','cost_per_msg','purchases','cvr','purchase_value','cpa','roas_meta']; reg('fbaAds', mix(AD, ORDER.filter(k => k !== 'days').concat('days')), AD);
    const DD = ['revenue','spend_conv','acos','roas','impressions','link_clicks','ctr','msg_started','cost_per_msg']; reg('fbaDaily', mix(DD, ORDER.filter(k => !['spend','days','period','roas_meta'].includes(k)).concat('roas_meta')), DD);
    const PD = ['ads','spend','reach','cpr','post_engagement','comments','link_clicks']; reg('fbaPr', mix(PD, ['share','impressions','frequency','cpm','er','cpe','reactions','shares','saves','ctr','cpc','video_3s','thruplay','cpv','msg_started','cost_per_msg']), PD);
    const RD = ['spend','sales','acosr','cmp','cost_per_msg','pmeta']; reg('fbaProd', mix(RD, ['share','campaigns','ads','impressions','link_clicks','msg_started','purchases','cpa']), RD);
    const TD = ['ads','spend','cpm','ctr','msg_started','cost_per_msg','purchases','pmeta','cmp']; reg('fbaType', mix(TD, ['share','impressions','link_clicks','cpa','thruplay']), TD);
    placeCvr(); if (typeof UIPrefs !== 'undefined' && UIPrefs.ready && UIPrefs.ready.then) UIPrefs.ready.then(placeCvr);
    if (typeof window.applyMetricPrefs === 'function') window.applyMetricPrefs(['fbaAds', 'fbaDaily', 'fbaPr', 'fbaProd', 'fbaType']);
    const DRAW = { fbaAds: () => drawAds(), fbaDaily: () => drawDaily(), fbaPr: () => drawPr(), fbaProd: () => drawProd(), fbaType: () => drawType() }, old = window.rerenderPage;
    window.rerenderPage = p => { if (DRAW[p]) { if (_data) DRAW[p](); } else if (typeof old === 'function') old(p); };
  }
  const cols = pg => activeCols(pg);

  // ===== โครงหน้า =====
  function injectCss() {
    K.injectCss(); if (document.getElementById('fba-css')) return;
    const st = document.createElement('style'); st.id = 'fba-css'; st.textContent = `
.fa-top{display:grid;grid-template-columns:minmax(300px,360px) minmax(0,1fr)}.fa-top>div{padding:22px 24px;min-width:0}.fa-top>div+div{border-left:1px solid var(--border)}.fa-top .ov2-big{font-size:56px;margin:2px 0 6px}
.fa-top .ov2-chart{height:auto;min-height:300px;flex:1}.fa-r{display:flex;flex-direction:column}
.fa-kv{margin-top:14px;border-top:1px solid var(--border)}.fa-kv>div{padding:10px 0;border-bottom:1px solid var(--row-border,var(--border))}.fa-kv>div:last-child{border:0;padding-bottom:0}.fa-kv .p{display:flex;justify-content:space-between;align-items:baseline;gap:12px;min-height:24px}.fa-kv b{font-size:20px;line-height:1.4}.fa-kv small{font-size:13px;color:var(--text3);line-height:1.6}.fa-kv .ov2-lb{display:inline}
.fa-n{padding:14px 24px;border-left:1px solid var(--border);min-width:0}.fa-n:first-child{border-left:0}.fa-n>b{display:block;font-size:24px;line-height:1.4}.fa .ov2-d{min-height:24px}
.fa-lg{display:flex;align-items:center;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--text3)}.fa-lg i{display:inline-block;width:18px;height:3px;margin-right:6px;vertical-align:middle;background:var(--c,var(--ch-facebook))}.fa-lg i.d{height:0;background:none;border-top:2px dashed var(--text3)}.fa-lg .ui-cmp-tg{font-size:13px;color:var(--text3)}body:not(.light-theme) .fa-lg input{color-scheme:dark}
.fa-s,.fa-ac{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.fa-s button,.fa-ac .fa-bt{border:1px solid var(--border);border-radius:6px;background:none;padding:6px 12px;font:inherit;font-size:13px;line-height:1.5;color:var(--text2);cursor:pointer;white-space:nowrap}.fa-s button:hover,.fa-ac .fa-bt:hover{color:var(--text)}.fa-s button[aria-pressed="true"]{background:var(--bg3);border-color:var(--text3);color:var(--text);font-weight:700}
.fa-ac select,.fa-ac input[type=text],.fa-2 select{height:33px;padding:0 10px;font-size:13px;border-radius:6px}.fa-pn{position:relative}.fa-pn>.fa-bt span{color:var(--text3)}.fa-pn .metrics-panel{text-align:left;font-size:13px}
.fa-tabs{display:flex;gap:26px;padding:0 24px;border-bottom:1px solid var(--border)}.fa-tabs button{border:0;background:none;padding:17px 0 13px;font:inherit;font-size:15px;color:var(--text2);cursor:pointer}.fa-tabs button:hover{color:var(--text)}.fa-tabs button[aria-selected="true"]{color:var(--text);font-weight:700;box-shadow:inset 0 -3px var(--text)}
.fa-bar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px 16px;padding:16px 24px 14px}
.fa-w{overflow-x:auto}.fa-t{width:100%;border-collapse:collapse;table-layout:fixed;font-size:14px}
.fa-t th{padding:0 6px 10px;font-size:13px;font-weight:500;line-height:1.5;color:var(--text3);text-align:center;vertical-align:bottom;white-space:normal;background:none;border:0;border-bottom:1px solid var(--border)}
.fa-t td{height:58px;padding:0 6px;color:var(--text);text-align:center;background:none;border:0;border-bottom:1px solid var(--row-border,var(--border))}#fba-tDaily td{height:50px}
.fa-t th:first-child,.fa-t td:first-child{text-align:left;padding-left:24px}.fa-t th:last-child,.fa-t td:last-child{padding-right:24px}
.fa-t th button{border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer}.fa-t th button:hover,.fa-t th[aria-sort] button{color:var(--text)}
body .fa .fa-t tr:hover td{background:none}body .fa .fa-t tr.op td{background:color-mix(in srgb,var(--bg3) 75%,transparent)}body .fa .fa-t tr.child td{background:color-mix(in srgb,var(--bg3) 38%,var(--bg2))}.fa-t tr.child>td:first-child{padding-left:44px}.fa-t tr.more td{height:44px}
.fa-t tfoot td{box-shadow:none}.fa-t tr.sum td{font-weight:700;border-top:2px solid var(--tot-line,var(--border));border-bottom:0}.fa-t tr.pv td{color:var(--text3);border-bottom:1px solid var(--row-border,var(--border))}
.fa-t small{font-size:12px;font-weight:400;color:var(--text3)}.fa-g{color:var(--text3)}.fa-t .bad{color:var(--red);font-weight:700}
.fa-b{display:block;position:relative;height:8px;margin:5px 10px 0;background:var(--bg3)}.fa-b i{position:absolute;left:0;top:0;bottom:0;background:var(--ch-facebook)}.fa-b i.r{background:var(--red)}.fa-b u{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:var(--text)}
.fa-x{display:flex;align-items:center;max-width:100%;border:0;background:none;padding:0;font:inherit;font-weight:700;line-height:1.7;text-align:left;color:var(--text);cursor:pointer}.fa-x>i{flex:none;width:18px;font-style:normal;font-weight:400;color:var(--text3);transition:transform .15s;transform-origin:4px 50%}.fa-x[aria-expanded="true"]>i{transform:rotate(90deg)}.fa-in{padding-left:18px}
.fa-p{display:flex;align-items:center;gap:12px;min-width:0}.fa-th{flex:none;display:flex;align-items:center;justify-content:center;width:38px;height:42px;border-radius:4px;background:var(--bg3);overflow:hidden;color:var(--text3)}.fa-th img{display:block;width:100%;height:100%;object-fit:cover}.fa-p>span:last-child{flex:1;min-width:0}.fa-p a.n,.fa-p b.n{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;line-height:1.7;color:var(--text);text-decoration:none}.fa-p a.n:hover{text-decoration:underline}.fa-p small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.6}
.fa-e{display:inline-block;max-width:100%;white-space:normal;overflow-wrap:anywhere;line-height:1.6}.fa-k{display:flex;align-items:center;justify-content:center;gap:2px}.fa-k>a:first-child,.fa-k>span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fa-t .fa-k a,.fa-t .fa-e a{color:var(--text)!important}.fa-lk{border:0;border-bottom:1px solid var(--text3);background:none;padding:0;font:inherit;font-size:13px;color:var(--text);cursor:pointer}.fa-lk:hover{border-color:var(--text)}.fa-warn{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;background:var(--yellow,#F0B429);color:#1a1a1a;font-size:11px;font-weight:700;cursor:default}
.fa-ft{display:flex;align-items:center;justify-content:space-between;gap:8px 16px;flex-wrap:wrap;padding:12px 24px 16px;font-size:13px;color:var(--text3)}.fa-ft u{display:inline-block;width:2px;height:14px;margin:0 7px 0 0;vertical-align:-2px;background:var(--text)}.fa.sk .fa-pg{height:62px}.fa.sk #fba-tDaily th,.fa.sk #fba-tPr th{height:50px}.fa.sk #fba-tAds th{height:50px}.fa-t tr.pad td{border-color:transparent}.fa-pg:not(:empty){padding:0 24px 16px}.fa-pg>div{margin-top:10px!important}
.fa-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-top:1px solid var(--border)}.fa-2>div{padding:16px 24px 14px;min-width:0}.fa-2>div+div{border-left:1px solid var(--border)}.fa-2 .ov2-chart{height:220px}.fa-2 b{font-size:14px}.fa-ln{border-top:1px solid var(--border);padding-top:18px}
.fa-t.wait td{color:transparent!important}.fa-t.wait td *{visibility:hidden}.fa .ov2-chart{position:relative}.fa .ov2-chart[data-empty] canvas{visibility:hidden}.fa .ov2-chart[data-empty]::after{content:attr(data-empty);position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:14px;color:var(--text3)}.fa-t td.empty{padding:28px 24px;text-align:center;color:var(--text3)}.fa-err{padding:14px 24px;color:var(--red);font-size:14px}
.fa.sk .ov2-big,.fa.sk .fa-kv b,.fa.sk .fa-n>b{color:var(--text3);opacity:.5}.fa [hidden]{display:none!important}
@media (max-width:1100px){.fa-top,.fa-2{grid-template-columns:minmax(0,1fr)}.fa-top>div+div,.fa-2>div+div{border-left:0;border-top:1px solid var(--border)}}
@media (max-width:700px){.fa .ov2-nums{grid-template-columns:minmax(0,1fr)}.fa-n{border-left:0;border-top:1px solid var(--border)}}`;
    document.head.appendChild(st);
  }
  const metBtn = (pg, tbl) => `<div class="fa-pn"><button class="fa-bt" id="${pg}MetricsBtn" onclick="toggleMetricsPanel('${pg}')">คอลัมน์ <span id="${pg}-metric-count"></span></button><div id="${pg}-metrics-panel" class="metrics-panel" style="display:none;"><div style="font-size:12px;color:var(--text3);margin-bottom:8px;">ลาก ⠿ เพื่อสลับลำดับ · เลือกเพื่อแสดงหรือซ่อน</div><div id="${pg}-metrics-checks"></div><div style="display:flex;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid var(--border);"><button class="btn btn-ghost" style="flex:1;justify-content:center;" onclick="resetMetrics('${pg}')">ค่าแนะนำ</button><button class="btn btn-ghost" style="flex:1;justify-content:center;" onclick="allMetrics('${pg}')">เลือกทั้งหมด</button></div></div></div><button class="fa-bt" data-faexp="${tbl}">Export</button>`;
  const segH = (attr, list, on) => `<div class="fa-s">${list.map(([k, l]) => `<button type="button" data-${attr}="${k}" aria-pressed="${k === on}">${l}</button>`).join('')}</div>`;
  const TOPTIP = {
    pct: '<b>% ค่า Ads</b> = ค่า Ads Conversion ÷ ยอดขายจริง Facebook ยิ่งต่ำยิ่งดี<br><b>รวม</b> ยอดขายจากลูกค้าที่ไม่ได้มาจาก Ads และค่า Ads งาน KOL ที่ใช้เพจขาย<br><b>ไม่รวม</b> ค่า Ads PR (boost โพสต์จากเพจ KOL เพจอื่น และบัญชี PR) Ads Modern Trade และ CPAS (อยู่หน้า Shopee Ads)<br>นับถึงวันล่าสุดที่ทั้งยอดขายและค่า Ads เข้าครบ',
    rev: 'ออเดอร์ Facebook ในระบบ ช่วงวันที่ที่เลือก<br><b>รวม</b> LINE<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน Telesales LINE My Shop และเพจที่ไม่ใช่ยอดขาย Deesay (ตัวแทน / Modern Trade / เคลม / รีวิว / ใช้ภายใน / เพจ Fasai)<br><b>เลือกเพจ</b> = เฉพาะออเดอร์ของเพจนั้น <b>ไม่รวม</b> LINE<br><b>เลือก Objective</b> = แยกยอดขายไม่ได้',
    msg: 'จำนวนการเริ่มสนทนาจาก Ads ที่ Meta นับ<br><b>รวม</b> Ads Conversion และ PR ตัวเลขเดียวกับหน้าภาพรวม Facebook<br><b>ไม่รวม</b> CPAS และคนที่ทักเองโดยไม่ผ่าน Ads<br>ตารางผลรายวันนับเฉพาะ Conversion จึงต่ำกว่าเล็กน้อย',
    cpm: 'ค่า Ads Facebook รวม ÷ ทักแชท ยิ่งต่ำยิ่งดี<br><b>รวม</b> Ads Conversion และ PR · <b>ไม่รวม</b> CPAS',
    g: '<b>% ค่า Ads</b> = ค่า Ads Conversion ÷ ยอดขายจริงของแต่ละวัน ยิ่งต่ำยิ่งดี<br>แสดงถึงวันล่าสุดที่ทั้งยอดขายและค่า Ads เข้าครบ<br><b>ไม่รวม</b> ค่า Ads PR · เส้นประ = ช่วงวันเดียวกันของเดือนก่อน',
    day: 'เฉพาะ Ads Conversion (Ads ของเพจขาย) <b>ไม่รวม</b> PR และ CPAS<br>ยอดขายจริง = ออเดอร์ Facebook ทั้งช่องทาง<br>แถวรวม: % ค่า Ads และ ROAS นับถึงวันล่าสุดที่ทั้งยอดขายและค่า Ads เข้าครบ<br><b>เลือกเพจ</b> = ตัวเลขจาก Meta <b>รวม</b> Ads PR ของเพจนั้นในวันที่มี Conversion ด้วย และไม่มีข้อมูล Engagement / วิดีโอ',
    prod: 'ค่า Ads จาก Meta <b>รวม</b> Conversion PR และ Ads Modern Trade · <b>ไม่รวม</b> CPAS จึงสูงกว่า % ค่า Ads ด้านบนที่นับเฉพาะ Conversion<br>จับคู่สินค้าจากชื่อคอนเทนต์กับชีท Ads ของทีม · คอนเทนต์ที่ใช้หลายสินค้าแบ่งตามยอดขาย Facebook ของสินค้าในกลุ่ม<br><b>Ads รวม ไม่ระบุสินค้า</b> = ชีทระบุว่ารวม หรือยังไม่มีคอนเทนต์ในชีท<br><b>สินค้าที่ไม่มี Ads ระบุ</b> = ยอดขาย Facebook ของสินค้าที่ชีทไม่ได้ระบุ Ads ในช่วงนี้ อาจอยู่ใน Ads รวม<br>กดชื่อสินค้าเพื่อดูโพสต์ · กดค่า Ads เพื่อดูที่มา',
    ads: '1 แถว = 1 โพสต์ รวมทุก Ads ที่ใช้โพสต์เดียวกัน<br><b>รวม</b> Conversion PR และ Ads Modern Trade · <b>ไม่รวม</b> CPAS<br><b>% ค่า Ads (Meta นับ)</b> สีแดง = สูงกว่าค่าเฉลี่ยของ Ads Conversion เกิน 30%<br><b>ผลงานต่ำกว่าเฉลี่ย</b> = โพสต์ Conversion ที่ใช้ค่า Ads ตั้งแต่ 1% ของทั้งหมด และ % ค่า Ads (Meta นับ) สูงกว่าค่าเฉลี่ย หรือไม่มียอดซื้อที่ Meta นับ<br><b>KOL</b> มาจากชื่อ Ads ที่ทีมตั้ง · <b>รอตรวจสอบ</b> = ชื่อ KOL ของเพจเดียวกันไม่ตรงกัน',
    type: 'รูปแบบชิ้นงานที่ Meta ระบุ <b>รวม</b> Conversion PR และ Ads Modern Trade · <b>ไม่รวม</b> CPAS<br>Ads ที่สร้างจากโพสต์เดิม Meta ระบุได้แค่วิดีโอหรือภาพ อัลบั้มจึงอาจนับเป็นภาพ<br><b>ยังไม่ทราบ</b> = ระบบยังไม่ได้อ่านรูปแบบของ Ads นั้น',
    pr: 'Ads จากบัญชี PR และ Ads ที่ boost โพสต์จากเพจ KOL หรือเพจอื่น <b>รวม</b> Ads จากบัญชี PR ที่ใช้เพจ Deesay<br><b>ไม่รวม</b> Ads งาน KOL ที่ใช้เพจขาย (นับเป็น Conversion) CPAS และ Ads Modern Trade<br>วัดผลด้วยการเข้าถึง และไม่นำไปคิด % ค่า Ads ด้านบน'
  };
  const blank = n => Array.from({ length: n }, () => '<tr><td>&nbsp;</td></tr>').join('');
  function shell() {
    const el = document.getElementById('page-fbads'); if (!el) return null;
    injectCss(); if (el.dataset.built) return el; el.dataset.built = '1';
    const kv = (id, l, t) => `<div><div class="p"><span class="ov2-lb">${l}${info('k' + id, t)}</span><b id="fba-${id}">—</b></div><div class="p"><small id="fba-${id}s">&nbsp;</small><span id="fba-${id}c"></span></div></div>`;
    const num = (id, l, t) => `<div class="fa-n"><span class="ov2-lb">${l}${info('n' + id, t)}</span><b id="fba-${id}">—</b><div class="ov2-d" id="fba-${id}c">&nbsp;</div></div>`;
    const tb = (id, n, f) => `<div class="fa-w"><table class="fa-t" id="fba-t${id}" data-no-sort data-no-page><thead><tr><th>&nbsp;</th></tr></thead><tbody>${blank(n)}</tbody><tfoot>${blank(f || 0)}</tfoot></table></div>`;
    const sel = (id, opts) => `<select id="${id}" aria-label="${opts[0]}">${opts.map((o, i) => typeof o === 'string' ? (i ? `<option value="${o}">${o}</option>` : `<option value="">${o}</option>`) : `<option value="${o[0]}">${o[1]}</option>`).join('')}</select>`;
    const opt = ks => ks.map(k => `<option value="${k}">${mdef(k).label}</option>`).join('');
    el.innerHTML = `<div class="ov2 fa sk"><div class="ov2-box fa-err" id="fba-err" hidden></div>
      <section class="ov2-box fa-top" aria-label="ตัวเลขหลัก"><div><span class="ov2-lb">% ค่า Ads${info('pct', TOPTIP.pct)}</span><b class="ov2-big" id="fba-pct">—</b><div class="ov2-d" id="fba-pctc">&nbsp;</div><div class="ov2-sm" id="fba-cmp">&nbsp;</div>
        <div class="fa-kv">${kv('rev', 'ยอดขายจริง Facebook', TOPTIP.rev)}${kv('ads', 'ค่า Ads Facebook รวม', '<span id="fba-adstip"></span>')}${kv('msg', 'ทักแชท', TOPTIP.msg)}${kv('cpm', 'ค่า Ads ต่อการทัก', TOPTIP.cpm)}</div></div>
        <div class="fa-r"><div class="ov2-h"><h2><span id="fba-gt">% ค่า Ads รายวัน</span>${info('g', TOPTIP.g)}</h2>${segH('famoney', [['pct', '% ค่า Ads'], ['money', 'ยอดขาย / ค่า Ads']], S.money)}</div><div class="fa-lg" id="fba-lg1" style="min-height:24px;margin:2px 0 6px">&nbsp;</div><div class="ov2-chart"><canvas id="chartFbaDaily"></canvas></div></div></section>
      <section class="ov2-box"><div class="ov2-h ov2-th"><h2>ผลรายวัน${info('day', TOPTIP.day)}<span class="ov2-sm" id="fba-dcap" style="font-weight:400">เฉพาะ Ads Conversion</span></h2><div class="fa-ac">${segH('faview', [['tbl', 'ตาราง'], ['traf', 'กราฟ Traffic']], S.view)}<div class="fa-ac" id="fba-dact">${metBtn('fbaDaily', 'daily')}</div></div></div>
        <div id="fba-vtbl">${tb('Daily', 7, 2)}<div class="fa-ft"><span id="fba-dft">&nbsp;</span></div><div class="fa-pg" id="fbaPagerdaily"></div></div>
        <div id="fba-vtraf" hidden><div class="ov2-nums">${num('imp', 'Impressions', 'จำนวนครั้งที่ Ads แสดงผล <b>รวม</b> คนเดิมที่เห็นซ้ำ<br>เฉพาะ Ads Conversion <b>ไม่รวม</b> PR')}${num('lc', 'คลิกลิงก์', 'จำนวนคลิกลิงก์จาก Ads Conversion <b>ไม่รวม</b> PR')}${num('ctr', 'CTR', 'คลิกลิงก์ ÷ Impressions ของ Ads Conversion <b>ไม่รวม</b> PR')}${num('rate', 'ทักแชทต่อ 100 คลิก', 'จำนวนทักแชท ÷ คลิกลิงก์ × 100 ของ Ads Conversion <b>ไม่รวม</b> PR')}</div>
          <div class="fa-2"><div><div class="ov2-h"><select id="fbaTrafL" aria-label="ตัวเลขของกราฟซ้าย">${opt(TRAF_KEYS)}</select><span class="fa-lg" id="fba-lg2">&nbsp;</span></div><div class="ov2-chart"><canvas id="chartFbaTrafL"></canvas></div></div><div><div class="ov2-h"><select id="fbaTrafR" aria-label="ตัวเลขของกราฟขวา">${opt(TRAF_KEYS)}</select><span class="fa-lg" id="fba-lg3">&nbsp;</span></div><div class="ov2-chart"><canvas id="chartFbaTrafR"></canvas></div></div></div></div></section>
      <section class="ov2-box"><div class="ov2-h ov2-th"><h2>ค่า Ads แยกตามสินค้า${info('prod', TOPTIP.prod)}<span class="ov2-sm" id="fba-pcap" style="font-weight:400">&nbsp;</span></h2><div class="fa-ac">${metBtn('fbaProd', 'prod')}</div></div>${tb('Prod', 10)}<div class="fa-ft"><span><u></u>เดือนก่อน</span><span id="fba-pft">&nbsp;</span></div></section>
      <section class="ov2-box" id="fba-posts"><div class="fa-tabs" role="tablist"><button type="button" role="tab" data-fatab="ads" aria-selected="true">โพสต์ Ads</button><button type="button" role="tab" data-fatab="type" aria-selected="false">รูปแบบ Ads</button></div>
        <div id="fba-pads"><div class="fa-bar"><span class="ov2-sm"><span id="fba-acap">&nbsp;</span>${info('ads', TOPTIP.ads)}</span><div class="fa-ac">${segH('faseg', [['all', 'ทั้งหมด'], ['low', 'ผลงานต่ำกว่าเฉลี่ย'], ['kol', 'KOL'], ['house', 'in-house'], ['review', 'รอตรวจสอบ']], S.ads.seg)}</div></div>
          <div class="fa-bar" style="padding-top:0"><div class="fa-ac">${sel('fbaAdsBucket', ['ทุกประเภท', ['Conversion', 'Conversion'], ['PR', 'PR']])}${sel('fbaAdsType', ['ทุกรูปแบบ', ['video', 'วิดีโอ'], ['photo', 'ภาพ'], ['album', 'อัลบั้ม'], ['link', 'ลิงก์'], ['unknown', 'ยังไม่ทราบ']])}<select id="fbaAdsProduct" aria-label="สินค้า"><option value="">ทุกสินค้า</option></select><input type="text" id="fbaAdsSearch" placeholder="ชื่อ Ads / Campaign / KOL / สินค้า" aria-label="ค้นหาโพสต์" style="width:240px"></div><div class="fa-ac">${metBtn('fbaAds', 'ads')}</div></div>
          ${tb('Ads', 10)}<div class="fa-pg" id="fbaPagerads"></div></div>
        <div id="fba-ptype" hidden><div class="fa-bar"><span class="ov2-sm"><span id="fba-tcap">&nbsp;</span>${info('type', TOPTIP.type)}</span><div class="fa-ac">${metBtn('fbaType', 'type')}</div></div>${tb('Type', 3)}<div class="fa-ft"><span><u></u>เดือนก่อน</span></div></div></section>
      <section class="ov2-box"><div class="ov2-h ov2-th"><h2>Ads PR / KOL${info('pr', TOPTIP.pr)}<span class="ov2-sm" id="fba-prcap" style="font-weight:400">ไม่รวมใน % ค่า Ads ด้านบน</span></h2><div class="fa-ac">${metBtn('fbaPr', 'pr')}</div></div>
        <div class="ov2-nums">${num('ps', 'ค่า Ads PR', '<span id="fba-prtip"></span>')}${num('pr', 'Reach', 'จำนวนคนที่เห็น Ads PR บวกกันทุก Ads และทุกวัน คนเดียวกันจึงอาจถูกนับหลายครั้ง<br><b>ไม่รวม</b> Ads Conversion')}${num('pc', 'ค่า Ads ต่อ 1,000 Reach', 'ค่า Ads PR ÷ Reach × 1,000 ยิ่งต่ำยิ่งดี<br><b>ไม่รวม</b> Ads Conversion')}${num('pe', 'Engagement', 'การมีส่วนร่วมกับโพสต์ที่ Meta นับ <b>รวม</b> Reactions คอมเมนต์ แชร์ คลิก และการดูวิดีโอ<br><b>ไม่รวม</b> Ads Conversion')}</div>
        <div class="fa-2"><div><div class="ov2-h" style="min-height:33px"><b>ค่า Ads PR</b><span class="fa-lg" id="fba-lg4">&nbsp;</span></div><div class="ov2-chart"><canvas id="chartFbaPr"></canvas></div></div><div><div class="ov2-h"><select id="fbaPrMetric" aria-label="ตัวเลขของกราฟ PR">${opt(PR_KEYS)}</select><span class="fa-lg" id="fba-lg5">&nbsp;</span></div><div class="ov2-chart"><canvas id="chartFbaPrM"></canvas></div></div></div>
        <div class="fa-ln">${tb('Pr', 10, 1)}</div><div class="fa-pg" id="fbaPagerpr"></div></section></div>`;
    const V = (id, v) => { document.getElementById(id).value = v; }; V('fbaTrafL', 'msg_started'); V('fbaTrafR', 'cost_per_msg'); V('fbaPrMetric', 'reach');
    ['fbaTrafL', 'fbaTrafR'].forEach(id => { document.getElementById(id).onchange = () => _data && drawTraffic(); }); document.getElementById('fbaPrMetric').onchange = () => _data && drawPrCharts();
    ['fbaAdsBucket', 'fbaAdsType', 'fbaAdsProduct'].forEach(id => { document.getElementById(id).onchange = () => { S.ads.pg = 1; if (_data) drawAds(); }; }); document.getElementById('fbaAdsSearch').oninput = () => { S.ads.pg = 1; if (_data) drawAds(); };
    el.addEventListener('error', e => { if (e.target.tagName === 'IMG' && e.target.closest('.fa-th')) e.target.outerHTML = '<i class="ui-ic ic-image"></i>'; }, true);   // รูปปกจาก Meta หมดอายุได้
    el.addEventListener('click', e => { if (e.target.closest('.ads-info-wrap,.metrics-panel,a')) return; const t = s => e.target.closest(s); let x;
      if ((x = t('[data-fatab]'))) { S.tab = x.dataset.fatab; return syncUi(); }
      if ((x = t('[data-faview]'))) { S.view = x.dataset.faview; syncUi(); if (_data) drawTraffic(); return; }
      if (!_data) return;
      if ((x = t('[data-fbday]'))) return openDayTrace(x.dataset.fbday, x.dataset.fbk); if ((x = t('[data-fbsku]'))) return openProductTrace(x.dataset.fbsku === '__shared' ? null : x.dataset.fbsku);
      if ((x = t('[data-faexp]'))) return exportAll(x.dataset.faexp);
      if ((x = t('[data-famoney]'))) { S.money = x.dataset.famoney; syncUi(); return drawMoney(); }
      if ((x = t('[data-faseg]'))) { S.ads.seg = x.dataset.faseg; S.ads.pg = 1; syncUi(); return drawAds(); }
      if ((x = t('[data-fas]'))) { const [id, k] = x.dataset.fas.split('|'), q = S[id]; q.d = q.k === k ? -q.d : -1; q.k = k; q.pg = 1; return keep(TBL[id].draw); }
      if ((x = t('[data-faopen]'))) { S.prod.open = S.prod.open === x.dataset.faopen ? null : x.dataset.faopen; return keep(drawProd); }
      if ((x = t('[data-fapost]'))) { S.tab = 'ads'; S.ads.seg = 'all'; S.ads.pg = 1; ['fbaAdsBucket', 'fbaAdsType', 'fbaAdsSearch'].forEach(id => V(id, '')); V('fbaAdsProduct', x.dataset.fapost); syncUi(); drawAds(); $('posts').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
    window.fbaApplyFilters = () => { _filterAccount = document.getElementById('fbaFilterAccount')?.value || ''; _filterObjective = document.getElementById('fbaFilterObjective')?.value || ''; S.daily.pg = S.ads.pg = 1; if (_data) render(); };
    return el;
  }
  // คงตำแหน่งแป้นพิมพ์ไว้ที่ปุ่มเดิมหลังวาดตารางใหม่
  function keep(fn) { const a = document.activeElement, k = a && ['fas', 'faopen'].find(x => a.dataset[x] !== undefined), v = k && a.dataset[k]; fn(); if (k) { const b = [...document.querySelectorAll(`#page-fbads [data-${k}]`)].find(x => x.dataset[k] === v); if (b) b.focus({ preventScroll: true }); } }
  function syncUi() {
    const P = document.getElementById('page-fbads'), on = (a, v) => P.querySelectorAll(`[data-${a}]`).forEach(b => b.setAttribute(a === 'fatab' ? 'aria-selected' : 'aria-pressed', b.dataset[a] === v));
    on('fatab', S.tab); on('faview', S.view); on('famoney', S.money); on('faseg', S.ads.seg);
    $('pads').hidden = S.tab !== 'ads'; $('ptype').hidden = S.tab !== 'type'; $('vtbl').hidden = $('dact').querySelector('.fa-pn').hidden = S.view !== 'tbl'; $('vtraf').hidden = S.view !== 'traf';
  }

  // ===== โหลดข้อมูล =====
  const getPage = (f, t) => window.sigCachedRpc ? sigCachedRpc('fb_ads_page', { p_from: f, p_to: t }, 'fb_ads_page_check') : supaRpc('fb_ads_page', { p_from: f, p_to: t });
  const capOf = rows => roasCapOf(rows.map(r => ({ date: String(r.d).slice(0, 10), rev: +r.revenue || 0, ads: +r.spend_conv || 0 })));
  // ยอดถึงวันล่าสุดที่ทั้งยอดขายและค่า Ads ของทั้งช่องทางเข้าครบ (ไม่ใช้วันสุดท้ายที่เพจนั้นมี Ads เพราะเพจที่หยุดใช้ Ads กลางเดือนจะตัดยอดขายหาย)
  const capF = rows => { const cap = capOf(_data.daily || []).cap; if (!cap) return { cap: null, rev: 0, ads: 0 }; const x = rows.filter(r => String(r.d).slice(0, 10) <= cap); return { cap, rev: sumK(x, 'revenue'), ads: sumK(x, 'spend_conv') }; };
  async function load() {
    const el = shell(); if (!el) return;
    registerMetrics();
    const seq = ++_seq, from = getDateValue('From'), to = getDateValue('To');
    try {
      const [d] = await Promise.all([getPage(from, to), loadKolReview()]);
      if (seq !== _seq) return;
      if (!d) throw new Error('ไม่มีข้อมูล หรือไม่มีสิทธิ์ดูหน้านี้');
      const same = _last === d.from + d.to; _last = d.from + d.to;
      _data = d; _dc = _dcPrev = _prevData = _prevRange = null; _ct = ''; if (!same) { S.prod.open = null; S.daily.pg = S.ads.pg = S.pr.pg = 1; }
      fillFilters(d); $('err').hidden = true; el.firstElementChild.classList.remove('sk');
      render();
      // เดือนก่อน + ข้อมูลที่ตัดถึงวันที่เข้าครบ: ดึงตามหลัง ไม่ให้หน้ารอ · ตารางสินค้า / รูปแบบรอชุดนี้
      await ensureSalesDone(); if (seq !== _seq) return;
      const R0 = cmpRange(from, to, 'Facebook'), cap = capOf(d.daily || []).cap; let ct = to; if (cap && cap < ct) ct = cap; if (!R0.none && R0.ct < ct) ct = R0.ct; if (ct < from) ct = to;
      const pr = getPrevPeriodRange(from, ct), hasPrev = pr.from && pr.from >= SALES_DATA_START;
      const [c, p] = await Promise.allSettled([ct < to ? getPage(from, ct) : d, hasPrev ? getPage(pr.from, pr.to) : null]);
      if (seq !== _seq) return;
      [c, p].forEach(x => { if (x.status === 'rejected') console.warn('fbads', x.reason && x.reason.message); });
      _ct = ct; const okC = c.status === 'fulfilled' && c.value; _dc = okC ? c.value : d;
      if (p.status === 'fulfilled' && p.value) { _prevData = p.value; _prevRange = pr; if (okC) _dcPrev = p.value; }
      renderLate();
    } catch (e) {
      if (seq !== _seq) return; console.error('fbads', e);
      const b = $('err'); b.hidden = false; b.textContent = 'โหลดข้อมูลไม่สำเร็จ: ' + e.message;
    }
  }
  function fillFilters(d) {
    const accSel = document.getElementById('fbaFilterAccount'), objSel = document.getElementById('fbaFilterObjective');
    if (accSel) {
      const cur = accSel.value, OTHER = ['KOL (boost โพสต์ KOL)', 'เพจอื่น'], opt = p => `<option value="${ttcEscAttr(p.page)}">${ttcEsc(p.page)} (${fmt(p.spend)})</option>`;
      const pages = d.by_page || [], own = pages.filter(p => !OTHER.includes(p.page)), oth = pages.filter(p => OTHER.includes(p.page));
      accSel.innerHTML = '<option value="">ทุกเพจ</option>' + (own.length ? `<optgroup label="เพจของเรา">${own.map(opt).join('')}</optgroup>` : '') + (oth.length ? `<optgroup label="KOL / เพจอื่น">${oth.map(opt).join('')}</optgroup>` : '');
      accSel.value = [...accSel.options].some(o => o.value === cur) ? cur : '';
    }
    if (objSel) { const cur = objSel.value; objSel.innerHTML = objSel.options[0].outerHTML + (d.by_objective || []).map(o => `<option value="${ttcEscAttr(o.objective)}">${ttcEsc(`${obj(o.objective)} (${fmt(o.spend)})`)}</option>`).join(''); objSel.value = [...objSel.options].some(o => o.value === cur) ? cur : ''; }
    _filterAccount = accSel ? accSel.value : ''; _filterObjective = objSel ? objSel.value : '';
  }
  function filteredAds() {
    let a = _data.ads || [];
    const bkF = document.getElementById('fbaAdsBucket')?.value || '';
    if (bkF) a = a.filter(x => (x.bucket || '') === bkF);
    if (_filterAccount) a = a.filter(x => (x.page || '') === _filterAccount);   // ตัวกรองเพจ
    if (_filterObjective) a = a.filter(x => (x.objective || 'ไม่ระบุ') === _filterObjective);
    return a;
  }
  // (2026-10-30) ทุกตัวเลขตามตัวกรอง: ไม่กรอง = daily เดิม · กรองเพจ/Objective = รวมจาก daily_po (รายวัน × เพจ × Objective)
  // ยอดขาย: กรองเพจ = เฉพาะออเดอร์ของเพจนั้น (จับคู่ชื่อเพจกับช่องทางย่อยของออเดอร์ "NN. FB - X - ชื่อเพจ") · กรอง Objective = แยกไม่ได้ → null
  const fbaEsc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fbaKey = s => String(s || '').toLowerCase().replace(/^\s*\d+\.\s*fb\s*-\s*[a-z]\s*-\s*/i, '').replace(/deesay/g, '').replace(/[^0-9a-z\u0E00-\u0E7F]/g, '');
  const fbaSubMatch = (sub, page) => /(^|[^a-z])fb([^a-z]|$)/i.test(sub) && fbaKey(sub) !== '' && fbaKey(sub) === fbaKey(page);
  function dailyRows(src) {
    const d = src || _data; if (!d) return [];
    if (!_filterAccount && !_filterObjective) {   // ค่า Ads รวม = Conversion + PR · ไม่รวม Ads Modern Trade (ถัง MT) ให้เท่าหน้าภาพรวม Facebook
      const mt = {}; (d.daily_bucket || []).forEach(r => { if (r.bucket === 'MT') mt[r.d] = +r.spend || 0; });
      return (d.daily || []).map(r => mt[r.d] ? { ...r, spend: (+r.spend || 0) - mt[r.d] } : r);
    }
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
    const from = _data.from, to = _data.to, R0 = cmpRange(from, to, 'Facebook'); if (R0.none || R0.noPrev) return null;
    let ct = RC && RC.cap && RC.cap < R0.ct ? RC.cap : R0.ct; if (_ct && _ct < ct) ct = _ct; if (!ct || ct < from) return null;
    const pr = getPrevPeriodRange(from, ct); if (pr.from < _prevRange.from || pr.to > _prevRange.to) return null;
    const sum = (rows, f, t) => { const o = { spend: 0, spend_conv: 0, revenue: 0, msg_started: 0, link_clicks: 0, purchases: 0, purchase_value: 0 };
      rows.forEach(r => { const d = String(r.d).slice(0, 10); if (d < f || d > t) return; Object.keys(o).forEach(k => { o[k] += +r[k] || 0; }); }); return o; };
    return { C: sum(dailyRows(), from, ct), P: sum(dailyRows(_prevData), pr.from, pr.to), R: { cf: from, ct, cut: ct < to, pf: pr.from, pt: pr.to } };
  }
  // แถวรายวันเฉพาะ Conversion · ไม่กรอง = daily_bucket · กรองเพจ / Objective = daily_po (ไม่มี Engagement / วิดีโอ)
  const SUM_D = ['spend', 'impressions', 'reach', 'clicks', 'link_clicks', 'post_engagement', 'reactions', 'comments', 'shares', 'saves', 'video_3s', 'thruplay', 'msg_started', 'purchases', 'purchase_value'], NO_PO = ['post_engagement', 'er', 'cpe', 'reactions', 'comments', 'shares', 'saves', 'video_3s', 'thruplay', 'cpv'];
  function convRows(src) {
    const d = src || _data, base = dailyRows(d);
    if (filtered() || !(d.daily_bucket || []).length) return base.map(r => { const o = { d: r.d, revenue: r.revenue, spend_all: +r.spend || 0, spend_conv: +r.spend_conv || 0 }; SUM_D.forEach(k => { o[k] = o.spend_conv ? +r[k] || 0 : 0; }); o.spend = o.spend_conv; return o; });
    const by = {}; d.daily_bucket.forEach(r => { if (r.bucket === 'Conversion') by[r.d] = r; });
    return base.map(r => { const c = by[r.d] || {}, o = { d: r.d, revenue: r.revenue, spend_all: +r.spend || 0, spend_conv: +r.spend_conv || 0 }; SUM_D.forEach(k => { o[k] = +c[k] || 0; }); return o; });
  }
  const addUp = rows => { const t = { spend_conv: sumK(rows, 'spend_conv'), spend_all: sumK(rows, 'spend_all'), revenue: sumK(rows, 'revenue') }; SUM_D.forEach(k => { t[k] = sumK(rows, k); }); return t; };
  const inR = (rows, f, t) => rows.filter(r => { const d = String(r.d).slice(0, 10); return d >= f && d <= t; });

  // ===== วาดทั้งหน้า =====
  function render() { fillProductFilter(); drawTop(); drawMoney(); drawDaily(); drawTraffic(); drawProd(); drawType(); drawAds(); drawPrTop(); drawPrCharts(); drawPr(); syncUi(); }
  // ข้อมูลเดือนก่อนมาถึงทีหลัง → เติมป้ายเทียบ เส้นประ และตารางที่รอ · ไม่วาดตารางรายวัน / โพสต์ใหม่ (ตัวเลขที่กำลังจะกดจะได้ไม่หาย)
  function renderLate() { drawTop(); drawMoney(); footDaily(); drawTraffic(); drawProd(); drawType(); drawPrTop(); drawPrCharts(); }

  let _cmp = null;   // ผลเทียบเดือนก่อนตามตัวกรองปัจจุบัน
  const dR = (a, b) => a === b ? dLbl(a) : `${dLbl(a)} – ${dLbl(b)}`;
  function drawTop() {
    const d = _data, rows = dailyRows(), noRev = !!_filterObjective, T = {}; ['spend', 'spend_conv', 'msg_started', 'revenue'].forEach(k => { T[k] = sumK(rows, k); });
    const bk = {}; (d.by_bucket || []).forEach(b => { bk[b.bucket] = +b.spend; }); if (filtered()) { bk.Conversion = T.spend_conv; bk.PR = Math.max(0, T.spend - T.spend_conv); }
    const all = (bk.Conversion || 0) + (bk.PR || 0), RC = capF(rows), C0 = fbaCmp(RC), C = _cmp = C0 && +C0.C.spend > 0 ? C0 : null, pc = noRev ? null : RC.cap ? ratio(RC.ads, RC.rev) : ratio(T.spend_conv, T.revenue), last = rows.reduce((m, r) => String(r.d) > m ? String(r.d).slice(0, 10) : m, '');
    const put = (id, v, sub, ch) => { $(id).textContent = v; if ($(id + 's')) $(id + 's').innerHTML = sub || '&nbsp;'; $(id + 'c').innerHTML = ch || (id === 'pct' ? '&nbsp;' : ''); };
    const rng = C ? `${dR(C.R.cf, C.R.ct)} เทียบ ${dR(C.R.pf, C.R.pt)}` : '', was = v => C ? 'เดือนก่อน ' + v : '';
    const pC = C && ratio(C.C.spend_conv, C.C.revenue), pP = C && ratio(C.P.spend_conv, C.P.revenue), cC = C && C.C.msg_started ? C.C.spend / C.C.msg_started : null, cP = C && C.P.msg_started ? C.P.spend / C.P.msg_started : null;
    put('pct', pc == null ? '—' : p1(pc), '', noRev ? '<span>ยอดขายแยกตาม Objective ไม่ได้</span>' : pC != null && pP != null ? chip(pC, pP, { inv: 1, pt: 1, tip: rng }) + `<span>${was(p1(pP))}</span>` : '');
    put('rev', noRev ? '—' : fmt(T.revenue), noRev ? '' : C ? was(fmt(C.P.revenue)) : _filterAccount ? 'เฉพาะออเดอร์ของเพจนี้' : '', C && !noRev ? chip(C.C.revenue, C.P.revenue, { tip: rng }) : '');
    put('ads', fmt(all), `Conversion ${fmt(bk.Conversion || 0)} · PR ${fmt(bk.PR || 0)}`, C ? chip(C.C.spend, C.P.spend, { neu: 1, tip: `${rng} · เดือนก่อน ${fmt(C.P.spend)}` }) : '');
    put('msg', fmt(T.msg_started), C ? was(fmt(C.P.msg_started)) : '', C ? chip(C.C.msg_started, C.P.msg_started, { tip: rng }) : '');
    put('cpm', T.msg_started ? fmt(T.spend / T.msg_started) : '—', cP ? was(fmt(cP)) : '', chip(cC, cP, { inv: 1, tip: rng }));
    $('cmp').textContent = C ? `เทียบ ${dR(C.R.pf, C.R.pt)}${C.R.cut ? ` · นับถึง ${dLbl(C.R.ct)}` : ''}` : RC.cap && RC.cap < last && !noRev ? `% ค่า Ads นับถึง ${dLbl(RC.cap)}` : '\u00a0';
    // Ads ที่ผูกกับงานในไฟล์ทีม KOL (ชุดเดียวกับหน้า KOL)
    const KP = 'KOL (boost โพสต์ KOL)', kj = d.kol_job || {}, ks = +kj.spend || 0, boost = +(((d.by_page || []).find(p => p.page === KP) || {}).spend) || 0, free = Math.max(0, boost - (+((kj.by_page || {})[KP]) || 0));
    $('adstip').innerHTML = `<b>รวม</b> Conversion (Ads ของเพจขาย ใช้คิด % ค่า Ads) และ PR (boost โพสต์จากเพจ KOL เพจอื่น และบัญชี PR)<br><b>ไม่รวม</b> CPAS (อยู่หน้า Shopee Ads) และ Ads Modern Trade<br><b>เลือกเพจ</b> = รวม PR ของเพจนั้นด้วย${ks || boost ? `<br>ทุกเพจ: เป็น Ads งาน KOL ${fmt(ks)} (เท่าหน้า KOL)${free >= 1 ? ` · boost ที่ยังผูกงาน KOL ไม่ได้ ${fmt(free)}` : ''}` : ''}`;
  }

  // ===== กราฟ =====
  const isMonthly = () => { const f = _data.from, t = _data.to; return Math.round((new Date(t) - new Date(f)) / 864e5) + 1 > 31; };
  function chartRows(rows) {
    if (!isMonthly()) return rows;
    const by = {}; rows.forEach(r => { const m = String(r.d).slice(0, 7), o = by[m] || (by[m] = { d: m, revenue: r.revenue == null ? null : 0 }); ['spend_conv', 'spend_all', ...SUM_D].forEach(k => { if (r[k] != null) o[k] = (+o[k] || 0) + (+r[k] || 0); }); if (r.revenue != null) o.revenue += +r.revenue || 0; });
    return Object.values(by).sort((a, b) => a.d < b.d ? -1 : 1);
  }
  const lbl = d => String(d).length === 7 ? K.mLbl(d) : dLbl(d);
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
    const from = _data.from, to = _data.to; if (!cmpDaily(from, to)) return null;
    const by = {}; convRows(_prevData).forEach(r => { by[r.d] = r; });
    const dates = prevPairDates(daily.map(r => r.d), from, to);
    return { dates, rows: dates.map(d => d ? by[d] || null : null) };
  }
  window.fbaCmpRedraw = () => { if (_data) { drawMoney(); drawTraffic(); drawPrCharts(); document.querySelectorAll('#page-fbads .ui-cmp-tg input').forEach(x => { x.checked = cmpOn(); }); } };
  const grain = () => isMonthly() ? 'รายเดือน' : 'รายวัน', has = () => cmpDaily(_data.from, _data.to);
  const legend = (id, items, note) => { $(id).innerHTML = items.map(([l, c]) => `<span><i style="--c:var(${c})"></i>${l}</span>`).join('') + (has() ? cmpToggleHtml('fbaCmpRedraw') : '') + (note ? `<span>${note}</span>` : ''); };
  function mDs(ds, n, lastD) {
    // (2026-12-19) รายวัน: วันสุดท้ายเป็นวันนี้ (ยังไม่จบวัน ยอดยังเข้าไม่ครบ) = ช่วงสุดท้ายเป็นเส้นประ — เดิมเส้นทึบดิ่งลงเหมือนยอดตก
    if (!isMonthly()) { if (n > 1 && lastD && String(lastD).slice(0, 10) >= fmtDateISO(new Date())) ds.forEach(d => { if (!d.borderDash) d.segment = { borderDash: c => c.p1DataIndex === n - 1 ? [5, 4] : undefined }; }); return ds; }
    if (n < 2) return ds;
    const to = _data.to, [yy, mm] = to.slice(0, 7).split('-').map(Number), endM = `${to.slice(0, 7)}-${String(new Date(yy, mm, 0).getDate()).padStart(2, '0')}`, part = to < endM || to >= fmtDateISO(new Date());
    ds.forEach(d => { d.pointRadius = 3; if (part) d.segment = { borderDash: c => c.p1DataIndex === n - 1 ? [5, 4] : undefined }; });
    return ds;
  }
  // lines = [{ l, c (ตัวแปรสี), v: ค่า, p: ค่าเดือนก่อน }] · f = รูปแบบตัวเลข
  function draw(id, labels, lines, f, foot, lastD, tick) {
    const cv = document.getElementById(id); if (!cv || !cv.offsetParent) return; const box = cv.parentElement, none = !lines.some(x => (x.v || []).some(v => +v) || (x.p || []).some(v => +v)); if (none) box.dataset.empty = 'ไม่มีข้อมูลในช่วงนี้'; else delete box.dataset.empty; const one = labels.length < 2, g = css('--text3');
    const ds = lines.map(x => ({ label: x.l, data: x.v, borderColor: css(x.c), backgroundColor: css(x.c), borderWidth: 2.3, tension: 0, pointRadius: one ? 4 : 0, pointHoverRadius: 4, spanGaps: false, _k: x.l, _inv: x.inv }));
    mDs(ds, labels.length, lastD); lines.forEach((x, i) => { if (x.p) ds.push({ label: x.l, _k: x.l, _prevTitles: (x.dt || []).map(d => d ? 'เดือนก่อน · ' + dLbl(d) : 'เดือนก่อน'), data: x.p, borderColor: lines.length > 1 ? css(x.c) : g, backgroundColor: lines.length > 1 ? css(x.c) : g, borderWidth: 1.4, borderDash: [4, 4], tension: 0, pointRadius: one ? 3 : 0, pointHoverRadius: 3, _prev: true }); });
    const ax = { color: g, font: { family: 'Sarabun', size: 12 } };
    makeChart(id, 'line', labels, ds, { options: { animation: false, interaction: { mode: 'index', intersect: false }, layout: { padding: { top: 6, right: 6 } } }, legend: { display: false },
      scales: { x: { grid: { display: false }, border: { display: false }, ticks: { ...ax, maxRotation: 0, autoSkip: true, maxTicksLimit: 8 } }, y: { beginAtZero: true, border: { display: false }, grid: { color: css('--grid') || 'rgba(127,127,127,.12)' }, ticks: { ...ax, maxTicksLimit: 5, callback: tick || f } } },
      tooltip: { callbacks: { label: it => `${it.dataset.label}: ${it.raw == null ? '—' : f(it.raw)}`, footer: its => foot ? foot(its[0].dataIndex) : '' } } });
  }
  function drawMoney() {
    const raw = convRows(), noRev = !!_filterObjective, pct = S.money === 'pct', cap = capF(raw).cap, cd = noRev ? { rows: raw, cut: 0 } : completeDaily(raw), rows = chartRows(pct && isMonthly() && cap ? cd.rows.filter(r => String(r.d).slice(0, 10) <= cap) : cd.rows), PP = prevPairs(rows), la = adsLastIdx(rows), pv = f => PP ? PP.rows.map(r => r ? f(r) : null) : null, one = r => ratio(+r.spend_conv, +r.revenue), L = (rows[rows.length - 1] || {}).d;
    $('gt').textContent = (pct ? '% ค่า Ads ' : 'ยอดขายและค่า Ads ') + grain();
    const lastP = pct ? la : rows.length - 1, foot = i => { const r = rows[i]; return r && +r.spend_conv && +r.revenue ? (pct ? `ยอดขายจริง ${fmt(r.revenue)}\nค่า Ads Conversion ${fmt(r.spend_conv)}\n` : `% ค่า Ads ${p1(one(r))} · `) + `ROAS ${(r.revenue / r.spend_conv).toFixed(2)}` : ''; };
    const note = noRev ? 'ยอดขายแยกตาม Objective ไม่ได้' : cd.cut > 0 && cd.lastDate ? `ยอดขายเข้าถึง ${dLbl(cd.lastDate)}` : '';
    legend('lg1', pct ? [['% ค่า Ads', '--red']] : [['ยอดขายจริง', '--ch-facebook'], ['ค่า Ads Conversion', '--red']], note);
    const lab = rows.map(r => lbl(r.d));
    if (pct) draw('chartFbaDaily', lab, [{ l: '% ค่า Ads', inv: true, dt: PP && PP.dates, c: '--red', v: rows.map((r, i) => i > lastP ? null : one(r)), p: pv(one) }], p1, foot, L, v => v + '%');
    else draw('chartFbaDaily', lab, [{ l: 'ยอดขายจริง', inv: false, dt: PP && PP.dates, c: '--ch-facebook', v: rows.map(r => noRev ? null : +r.revenue), p: noRev ? null : pv(r => +r.revenue) }, { l: 'ค่า Ads Conversion', inv: null, dt: PP && PP.dates, c: '--red', v: rows.map((r, i) => i > la ? null : +r.spend_conv || 0), p: pv(r => +r.spend_conv || 0) }], v => fmt(v), foot, L);
  }
  const vf = k => k === 'ctr' || k === 'er' ? v => (v * 100).toFixed(2) + '%' : k === 'acos' ? p1 : k === 'roas' || k === 'frequency' ? v => (+v).toFixed(2) : v => fmt(v);
  const invOf = k => INV(k) ? true : isMoney(k) && k !== 'revenue' || k === 'frequency' ? null : false;
  const kc = k => isMoney(k) && k !== 'revenue' || k === 'acos' ? '--red' : '--ch-facebook';
  function drawTraffic() {
    if (S.view !== 'traf') return;
    const all = convRows(), T = addUp(all), C = _cmp && _cmp.R, c = C ? addUp(inR(all, C.cf, C.ct)) : null, p = C ? addUp(inR(convRows(_prevData), C.pf, C.pt)) : null;
    const put = (id, v, f, get, o) => { $(id).textContent = v == null ? '—' : f(v); const a = c && get(c), b = p && get(p); $(id + 'c').innerHTML = a != null && b ? chip(a, b, o) + `<span>เดือนก่อน ${f(b)}</span>` : '&nbsp;'; }, q = (a, b, m) => b ? a / b * m : null;
    put('imp', T.impressions, fmt, x => x.impressions); put('lc', T.link_clicks, fmt, x => x.link_clicks); put('ctr', q(T.link_clicks, T.impressions, 100), v => v.toFixed(2) + '%', x => q(x.link_clicks, x.impressions, 100)); put('rate', q(T.msg_started, T.link_clicks, 100), v => v.toFixed(1), x => q(x.msg_started, x.link_clicks, 100));
    const rows = chartRows(all), PP = prevPairs(rows), la = adsLastIdx(rows), lab = rows.map(r => lbl(r.d)), L = (rows[rows.length - 1] || {}).d;
    [['chartFbaTrafL', 'fbaTrafL', 'lg2'], ['chartFbaTrafR', 'fbaTrafR', 'lg3']].forEach(([id, s, lg]) => { const k = document.getElementById(s).value, na = filtered() && NO_PO.includes(k) || _filterObjective && ['revenue', 'roas', 'acos'].includes(k), g = r => { const v = mdef(k).val(r); return (k === 'roas' || k === 'acos') && !v ? null : v; };
      legend(lg, [[mdef(k).label, kc(k)]], na ? 'ไม่มีข้อมูลเมื่อเลือกตัวกรอง' : ''); draw(id, lab, [{ l: mdef(k).label, inv: invOf(k), dt: PP && PP.dates, c: kc(k), v: rows.map((r, i) => na || i > la ? null : g(r)), p: PP && !na ? PP.rows.map(r => r ? g(r) : null) : null }], vf(k), null, L); });
  }

  // ===== ตารางกลาง: C = คอลัมน์ [{ k, l, tip, w, v (ค่าเรียง), h (html), x (ค่าใน Export) }] =====
  const typeN = t => typeTh(t).replace(/^— /, '');
  const strip = h => { const t = document.createElement('div'); t.innerHTML = h; t.querySelectorAll('.fa-pen,.fa-warn,.fba-pen').forEach(x => x.remove()); return t.textContent.replace(/\s+/g, ' ').trim(); };
  const wait = (T, on) => T.classList.toggle('wait', on);   // ช่วงวันที่ใหม่ยังโหลดไม่เสร็จ: ซ่อนตัวเลขเดิม คงความสูงไว้
  const TBL = {};   // id → { el, C, rows (เรียงแล้วทุกแถว), foot, draw, name } ไว้ให้ Export ออกครบทุกหน้า
  function head(id, C) {
    const q = S[id], T = $(TBL[id].el), W = C.reduce((s, c) => s + c.w, 0); T.style.minWidth = W + 'px';
    T.tHead.innerHTML = `<tr>${C.map(c => `<th style="width:${(c.w / W * 100).toFixed(2)}%"${q.k === c.k ? ` aria-sort="${q.d > 0 ? 'ascending' : 'descending'}"` : ''}${c.tip ? ` data-tip="${esc(c.tip)}"` : ''}>${c.v ? `<button type="button" data-fas="${id}|${c.k}">${c.l}\u00a0${q.k === c.k ? (q.d > 0 ? '▲' : '▼') : '⇅'}</button>` : c.l}</th>`).join('')}</tr>`;
  }
  function sorted(id, C, rows) {
    const q = S[id]; let c = C.find(x => x.k === q.k && x.v); if (!c) return rows.slice().sort((a, b) => id === 'daily' ? (a.d < b.d ? 1 : -1) : b.spend - a.spend);   // คอลัมน์ที่เรียงอยู่ถูกซ่อน
    const V = new Map(rows.map(r => [r, c.v(r)])), no = v => v == null || v === '' || typeof v === 'number' && !isFinite(v);
    return rows.slice().sort((a, b) => { const x = V.get(a), y = V.get(b); if (no(x) || no(y)) return no(x) ? (no(y) ? 0 : 1) : -1; return (typeof x === 'string' ? x.localeCompare(String(y), 'th') : x - y) * q.d; });
  }
  const tr = (C, r, cls) => `<tr${cls ? ` class="${cls}"` : ''}>${C.map(c => `<td>${c.h(r)}</td>`).join('')}</tr>`;
  function paged(id, rows) {
    const q = S[id], n = rows.length, pages = Math.max(1, Math.ceil(n / q.per)); q.pg = Math.min(Math.max(1, q.pg), pages);
    const pid = 'fbaPager' + id, el = document.getElementById(pid); renderPagerHtml(pid, q.pg, pages, 'fbaGo_' + id);
    if (pages <= 1) el.innerHTML = n > q.base ? `<div style="display:flex;margin-top:14px;font-size:12px;">${pgSizeSelectHtml('')}</div>` : '';
    const se = el.querySelector('select'); if (se) { if (!se.querySelector(`option[value="${q.base}"]`)) se.insertAdjacentHTML('afterbegin', `<option value="${q.base}">${q.base}</option>`); se.removeAttribute('onchange'); se.value = String(q.per); se.onchange = () => { q.per = +se.value || q.base; q.pg = 1; TBL[id].draw(); const s2 = document.querySelector(`#${pid} select`); if (s2) s2.focus({ preventScroll: true }); }; }
    return rows.slice((q.pg - 1) * q.per, q.pg * q.per);
  }
  // หน้าสุดท้ายมีแถวไม่ครบ → เติมแถวว่าง ปุ่มเปลี่ยนหน้าไม่ขยับ
  const pad = (id, n, k) => { const q = S[id]; return q.per === q.base && TBL[id].rows.length > q.per && n < q.per ? `<tr class="pad" aria-hidden="true"><td colspan="${k}">&nbsp;</td></tr>`.repeat(q.per - n) : ''; };
  ['daily', 'ads', 'pr'].forEach(id => { window['fbaGo_' + id] = p => { S[id].pg = p; TBL[id].draw(); const b = document.querySelector(`#fbaPager${id} .btn-primary`); if (b) b.focus({ preventScroll: true }); }; });
  function exportAll(id) {
    const t = TBL[id]; if (!t || !t.C) return; const cell = (c, r) => { const v = c.x ? c.x(r) : strip(c.h(r)), n = typeof v === 'string' && /^-?[\d,]+(\.\d+)?$/.test(v) ? +v.replace(/,/g, '') : v; return n == null ? '' : n; };
    const out = [t.C.map(c => strip(c.l)), ...t.rows.concat(t.foot || []).map(r => t.C.map(c => cell(c, r)))], name = `facebook_ads_${t.name}_${_data.from}_${_data.to}`;
    if (window.XLSX) { try { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(out), 'Sheet1'); XLSX.writeFile(wb, name + '.xlsx'); return; } catch (e) { console.error('export', e); } }
    downloadCSV(out, name + '.csv');
  }
  const mcol = (k, o) => ({ k, l: clab(k), tip: TIPS[k], w: 88, v: r => mdef(k).val(r), h: r => mdef(k).fmt(r), ...o });
  const none = (T, n, msg) => { T.tBodies[0].innerHTML = `<tr><td colspan="${n}" class="empty">${msg}</td></tr>`; T.tFoot.innerHTML = ''; };

  // ===== ผลรายวัน =====
  const dayTot = (rows, prev) => { const t = addUp(rows), RC = prev ? {} : capF(rows); t._cap = _filterObjective ? null : RC.cap ? { rev: RC.rev, ads: RC.ads } : { rev: t.revenue, ads: t.spend_conv }; return t; };
  function dayCols() {
    const RC = capF(dailyRows()), avg = ratio(RC.ads, RC.rev), mx = Math.max(avg || 0, ...convRows().map(r => ratio(+r.spend_conv, +r.revenue) || 0).filter(v => v < 150)) * 1.08;
    const pr = r => r._cap !== undefined ? r._cap && ratio(r._cap.ads, r._cap.rev) : ratio(+r.spend_conv, +r.revenue), na = k => filtered() && NO_PO.includes(k), link = (r, k, v) => r._l || !v || v === '—' ? v : `<span class="pl-trace" data-fbday="${r.d}" data-fbk="${k}">${v}</span>`;
    return [{ k: 'd', l: 'วันที่', w: 176, v: r => r.d, h: r => r._l || `<b>${dLbl(r.d)}</b>`, x: r => r._l ? strip(r._l) : r.d }].concat(cols('fbaDaily').map(k =>
      k === 'acos' ? mcol(k, { w: 130, v: r => pr(r), h: r => { const v = pr(r); return v == null ? DASH : r._l ? p1(v) : `<b>${p1(v)}</b>${bar(v, mx, 1, avg)}`; }, x: r => { const v = pr(r); return v == null ? '' : p1(v); } })
        : k === 'roas' ? mcol(k, { w: 76, v: r => { const v = pr(r); return v ? 100 / v : null; }, h: r => { const v = pr(r); return v ? (100 / v).toFixed(2) : DASH; } })
          : k === 'revenue' || k === 'spend_conv' ? mcol(k, { w: 104, h: r => link(r, k, mdef(k).fmt(r)) }) : na(k) ? mcol(k, { v: null, h: () => DASH }) : k === 'spend_all' ? mcol(k) : mcol(k, { v: r => +r.spend_conv ? mdef(k).val(r) : null, h: r => +r.spend_conv ? mdef(k).fmt(r) : DASH })));
  }
  TBL.daily = { el: 'tDaily', name: 'daily', draw: () => drawDaily() };
  function drawDaily() {
    const C = dayCols(), T = $('tDaily'), rows = convRows(), t = TBL.daily; $('dcap').textContent = `เฉพาะ Ads Conversion${_filterAccount ? ' · ' + _filterAccount : ''}`;
    t.C = C; if (!rows.length) { t.rows = []; t.foot = []; head('daily', C); document.getElementById('fbaPagerdaily').innerHTML = ''; return none(T, C.length, 'ไม่มีข้อมูลในช่วงนี้'); }
    t.rows = sorted('daily', C, rows); head('daily', C); const pg = paged('daily', t.rows); T.tBodies[0].innerHTML = pg.map(r => tr(C, r)).join('') + pad('daily', pg.length, C.length); footDaily();
  }
  function footDaily() {
    const rows = convRows(); if (!rows.length) return; const C = dayCols(), X0 = _cmp && _cmp.R, f = [{ ...dayTot(rows), _l: `รวม ${dR(_data.from, String(rows[rows.length - 1].d).slice(0, 10))}` }]; TBL.daily.C = C;
    if (X0) f.push({ ...dayTot(inR(convRows(_prevData), X0.pf, X0.pt), true), _l: `เดือนก่อน ${dR(X0.pf, X0.pt)}` });
    TBL.daily.foot = f; $('tDaily').tFoot.innerHTML = f.map((r, i) => tr(C, r, i ? 'pv' : 'sum')).join('');
    const RC = capF(dailyRows()), a = ratio(RC.ads, RC.rev), last = rows[rows.length - 1].d; $('dft').innerHTML = a == null || _filterObjective ? '&nbsp;' : `<u></u>เฉลี่ยทั้งช่วง ${p1(a)}${RC.cap < last ? ` · นับถึง ${dLbl(RC.cap)}` : ''}`;
  }

  // ===== สินค้า / รูปแบบ (ใช้ข้อมูลที่ตัดถึงวันที่เข้าครบ + เดือนก่อนช่วงเดียวกัน) =====
  const scopeTxt = () => (_dc && _dc !== _data ? `ข้อมูลถึง ${dLbl(_ct)}` : '') + (filtered() ? `${_dc && _dc !== _data ? ' · ' : ''}แสดงทุกเพจ` : '');
  function sumCols(pg, o) {   // o: tot, pr(row) = % หลักของตาราง, pv(row) = แถวเดือนก่อน, mxS, mxP, trace
    return cols(pg).map(k => k === 'spend' ? mcol(k, { w: 130, h: r => { const v = o.trace && !r._sum && !r._grp && !r._ad && r._k != null ? `<span class="pl-trace" data-fbsku="${esc(r._k)}">${fmt(r.spend)}</span>` : fmt(r.spend); return r._none ? DASH : r._sum || r._ad ? v : `<b>${v}</b>${bar(+r.spend, o.mxS)}`; } })
      : k === 'sales' ? { k, l: X[k], tip: TIPS[k], w: 104, v: r => r.sales, h: r => r.sales == null ? DASH : fmt(r.sales) }
        : k === 'acosr' || k === 'pmeta' ? { k, l: X[k], tip: TIPS[k], w: 142, v: r => ratio(+r.spend, k === 'acosr' ? +r.sales : +r.purchase_value), h: r => { const f = z => z && ratio(+z.spend, k === 'acosr' ? +z.sales : +z.purchase_value), v = f(r), main = k === o.main; return v == null ? DASH : r._sum || r._ad || !main ? p1(v) : `<b>${p1(v)}</b>${bar(v, o.mxP, 1, f(r._p))}`; } }
          : k === 'cmp' ? { k, l: X[k], tip: `ผลต่างของ ${X[o.main]} เทียบช่วงวันเดียวกันของเดือนก่อน หน่วยเป็นจุด · เขียว = ลดลง`, w: 110, v: r => o.diff(r), h: r => { const d = o.diff(r); if (d != null) return chip(d, 0, { inv: 1, pt: 1, tip: `เดือนก่อน ${p1(o.pc(r._p))}` }); return _dcPrev && !r._ad && !r._none && !r._sum && !r._grp && o.pc(r) != null && !(r._p && +r._p.spend) ? '<small>เดือนก่อนไม่มี Ads</small>' : DASH; }, x: r => { const d = o.diff(r); return d == null ? '' : +d.toFixed(1); } }
            : k === 'share' ? { k, l: X[k], w: 84, v: r => +r.spend, h: r => r._none ? DASH : o.tot ? p1(+r.spend / o.tot * 100) : DASH }
              : k === 'campaigns' || k === 'ads' ? { k, l: X[k], w: 74, v: r => +r[k], h: r => r._none || r[k] == null || o.trace && (r._sum || r._grp) ? DASH : fmt(r[k]) } : mcol(k, { h: r => r._none || k === 'thruplay' && r.creative_type && r.creative_type !== 'video' ? DASH : mdef(k).fmt(r) }));
  }
  const SUM_P = ['spend', 'sales', 'campaigns', 'ads', 'impressions', 'reach', 'clicks', 'link_clicks', 'msg_started', 'purchases', 'purchase_value', 'thruplay'], addP = rows => { const o = {}; SUM_P.forEach(k => { o[k] = sumK(rows, k); }); return o; };
  TBL.prod = { el: 'tProd', name: 'product', draw: () => drawProd() };
  function prodRows(d) { return (d.by_product || []).map(r => ({ ...r, _k: r.parent_sku || '__shared', sales: r.parent_sku ? +r.sales || 0 : null })); }
  function drawProd() {
    const T = $('tProd'); wait(T, !_dc); if (!_dc) { TBL.prod.C = null; $('pcap').innerHTML = $('pft').innerHTML = '&nbsp;'; return; }
    const list = prodRows(_dc), prev = new Map((_dcPrev ? prodRows(_dcPrev) : []).map(r => [r._k, r])); list.forEach(r => { r._p = prev.get(r._k); });
    const tot = sumK(list, 'spend'), rev = sumK(_dc.daily || [], 'revenue'), known = list.filter(r => r.parent_sku), shared = list.find(r => !r.parent_sku), small = known.filter(r => +r.spend < tot * .01), main = small.length > 1 ? known.filter(r => !small.includes(r)) : known, pc = r => r ? ratio(+r.spend, +r.sales) : null;
    const grp = small.length > 1 ? { ...addP(small), _grp: small, _k: '__small' } : null, rows = grp ? main.concat(grp) : main, S1 = addP(list), left = rev - S1.sales, sumR = { ...S1, sales: rev, _sum: 1 };
    const o = { tot, main: 'acosr', pc, trace: 1, mxS: Math.max(1, ...rows.map(r => +r.spend), shared ? +shared.spend : 0), mxP: Math.min(150, Math.max(1, ...rows.concat(rows.map(r => r._p || {})).map(r => pc(r) || 0)) * 1.08), diff: r => { const a = r._sum || r._grp || r._ad ? null : pc(r), b = pc(r._p); return a == null || b == null ? null : a - b; } };
    const nm = r => r._sum ? 'รวม' : r._none ? '<span class="fa-g fa-in">สินค้าที่ไม่มี Ads ระบุ</span>' : r._k === '__shared' ? '<span class="fa-g fa-in">Ads รวม ไม่ระบุสินค้า</span>' : r._ad ? postCell(r) : r._ch ? `<b style="font-weight:600">${esc(skuName(r.parent_sku))}</b> <small>${esc(r.parent_sku)}</small>`
      : `<button type="button" class="fa-x" data-faopen="${esc(r._k)}" aria-expanded="${S.prod.open === r._k}"><i>▸</i><span>${r._grp ? `สินค้าอื่น ${r._grp.length} รายการ` : `${esc(skuName(r.parent_sku))} <small>${esc(r.parent_sku)}</small>`}</span></button>`;
    const C = [{ k: 'n', l: 'สินค้า', w: 270, h: nm, x: r => r._grp ? `สินค้าอื่น ${r._grp.length} รายการ` : r.parent_sku ? `${skuName(r.parent_sku)} (${r.parent_sku})` : strip(nm(r)) }].concat(sumCols('fbaProd', o));
    const R1 = sorted('prod', C, rows), kids = r => r._grp ? sorted('prod', C, r._grp).map(x => tr(C, { ...x, _ch: 1 }, 'child')).join('') : postKids(C, r), bot = [shared, left >= 1 ? { sales: left, _none: 1 } : null].filter(Boolean);
    head('prod', C); if (!list.length) { TBL.prod.C = null; $('pcap').textContent = scopeTxt() || '\u00a0'; return none(T, C.length, 'ไม่มีค่า Ads ในช่วงนี้'); }
    T.tBodies[0].innerHTML = R1.map(r => tr(C, r, S.prod.open === r._k ? 'op' : '') + (S.prod.open === r._k ? kids(r) : '')).join('') + bot.map(r => tr(C, r)).join('') + tr(C, sumR, 'sum'); T.tFoot.innerHTML = '';
    Object.assign(TBL.prod, { C, rows: sorted('prod', C, known).concat(bot), foot: [sumR] });
    const pr = +((_dc.by_bucket || []).find(b => b.bucket === 'PR') || {}).spend || 0; $('pcap').textContent = scopeTxt() || '\u00a0'; $('pft').textContent = `ค่า Ads รวม PR ${fmt(pr)} · ระบุสินค้าได้ ${p1(tot ? sumK(known, 'spend') / tot * 100 : 0)} ของค่า Ads`;
  }
  // โพสต์ที่ใช้ค่า Ads สูงสุดของสินค้า (โพสต์ที่ใช้หลายสินค้าแสดงค่า Ads เต็มโพสต์)
  function postKids(C, r) {
    const all = groupAdsByPost((_dc.ads || []).filter(a => (a.parent_skus || []).includes(r.parent_sku))).sort((a, b) => b.spend - a.spend), n = 4, multi = all.slice(0, n).some(a => a.parent_skus.length > 1);
    return all.slice(0, n).map(a => tr(C, { ...a, ads: a._n, campaigns: a._nCamp, sales: null, _ad: 1 }, 'child')).join('') + `<tr class="child more"><td colspan="${C.length}">${all.length ? `<span class="fa-g">แสดง ${Math.min(n, all.length)} จาก ${fmt(all.length)} โพสต์ที่ใช้ค่า Ads สูงสุด${multi ? ' · โพสต์ที่ใช้หลายสินค้าแสดงค่า Ads เต็ม' : ''}</span>${all.length > n ? ` &nbsp;<button type="button" class="fa-lk" data-fapost="${esc(r.parent_sku)}">ดูทุกโพสต์ของสินค้านี้</button>` : ''}` : '<span class="fa-g">ไม่มีโพสต์ในรายการ</span>'}</td></tr>`;
  }
  TBL.type = { el: 'tType', name: 'format', draw: () => drawType() };
  function drawType() {
    const T = $('tType'); wait(T, !_dc); if (!_dc) { TBL.type.C = null; $('tcap').innerHTML = '&nbsp;'; return; }
    const key = r => r.creative_type || 'unknown', prev = new Map(((_dcPrev || {}).by_type || []).map(r => [key(r), r])), rows = (_dc.by_type || []).map(r => ({ ...r, creative_type: key(r), _p: prev.get(key(r)) })), pc = r => r ? ratio(+r.spend, +r.purchase_value) : null;
    const sumR = { ...addP(rows), _sum: 1, _p: _dcPrev ? addP(_dcPrev.by_type || []) : null }, o = { tot: sumR.spend, main: 'pmeta', pc, mxS: Math.max(1, ...rows.map(r => +r.spend)), mxP: Math.min(200, Math.max(1, ...rows.concat(rows.map(r => r._p || {})).map(r => pc(r) || 0)) * 1.08), diff: r => { const a = pc(r), b = pc(r._p); return a == null || b == null ? null : a - b; } };
    const C = [{ k: 'n', l: 'รูปแบบ', w: 170, v: r => typeN(r.creative_type), h: r => r._sum ? 'รวม' : `<b>${typeN(r.creative_type)}</b>` }].concat(sumCols('fbaType', o));
    $('tcap').textContent = `${fmt(sumR.ads)} Ads · รวม Ads PR${scopeTxt() ? ' · ' + scopeTxt() : ''}`; head('type', C); if (!rows.length) { TBL.type.C = null; return none(T, C.length, 'ไม่มีข้อมูลในช่วงนี้'); }
    const R1 = sorted('type', C, rows); T.tBodies[0].innerHTML = R1.map(r => tr(C, r)).join('') + tr(C, sumR, 'sum'); Object.assign(TBL.type, { C, rows: R1, foot: [sumR] });
  }

  // ===== โพสต์ Ads =====
  const thumb = u => `<span class="fa-th">${/^https:\/\//.test(u || '') ? `<img loading="lazy" decoding="async" src="${ttcEscAttr(u)}" class="zoom-thumb" alt="">` : '<i class="ui-ic ic-image"></i>'}</span>`;
  function postCell(a) {
    const link = postUrl(a.post_id), nm = esc(a.name || a.ad_id || ''), sub = [a._ad ? typeN(a.creative_type) : a.page_name || a.page, a._ad ? a.kol_name : a.bucket, a._ad && (a.page_name || a.page), !a._ad && a._n > 1 && `รวม ${a._n} Ads`].filter(Boolean).map(esc).join(' · ');
    return `<span class="fa-p">${thumb(a.thumbnail_url)}<span>${link ? `<a class="n" href="${ttcEscAttr(link)}" target="_blank" rel="noopener" title="${esc(a.name || '')} · เปิดโพสต์บน Facebook">${nm}</a>` : `<b class="n" title="${esc(a.name || '')}">${nm}</b>`}<small title="${sub}">${sub}</small></span></span>`;
  }
  TBL.ads = { el: 'tAds', name: 'posts', draw: () => drawAds() };
  function drawAds() {
    placeCvr();
    const T = $('tAds'), val = id => document.getElementById(id).value, q = val('fbaAdsSearch').toLowerCase().trim(), tf = val('fbaAdsType'), pf = val('fbaAdsProduct'), base = filteredAds(), has1 = s => String(s || '').toLowerCase().includes(q);
    const CR = addUp(convRows()), cs = CR.spend_conv, avg = ratio(cs, CR.purchase_value), pm = a => ratio(+a.spend, +a.purchase_value);
    let L = base; if (q) L = L.filter(a => has1(a.name) || has1(a.campaign) || has1(a.kol_name) || has1(productLabel(a))); if (tf) L = L.filter(a => (a.creative_type || 'unknown') === tf); if (pf) L = L.filter(a => pf === '__shared' ? !(a.parent_skus || []).length : (a.parent_skus || []).includes(pf));
    const isK = a => !!(a.kol_name || !a.own_page), F = { all: () => true, low: a => a.bucket === 'Conversion' && avg != null && +a.spend >= cs * .01 && (pm(a) == null || pm(a) > avg), kol: isK, house: a => !isK(a), review: needsReview };
    const rows = groupAdsByPost(L).filter(F[S.ads.seg]), t = TBL.ads;
    const C = [{ k: 'n', l: 'โพสต์', w: 206, v: r => r.name || '', h: postCell, x: r => r.name || r.ad_id }, { k: 'sku', l: 'สินค้า', w: 130, v: productLabel, h: a => a.parent_skus ? `<span class="fa-e" style="font-size:13px">${esc(productLabel(a))}</span>` : '<span class="fa-g">ไม่ระบุ</span>' }, { k: 'kol', l: 'KOL', w: 108, v: a => a.kol_name || '', h: a => `<span class="fa-k">${kolCell(a)}</span>` }, { k: 'type', l: 'รูปแบบ', w: 66, v: a => typeN(a.creative_type), h: a => typeN(a.creative_type) }]
      .concat(cols('fbaAds').map(k => k === 'roas_meta' ? mcol(k, { w: 104, l: '% ค่า Ads (Meta\u00a0นับ)', v: pm, h: a => { const v = pm(a); return v == null ? DASH : `<span${a.bucket === 'Conversion' && avg && v > avg * 1.3 ? ' class="bad"' : ''}>${p1(v)}</span>`; } }) : k === 'period' ? mcol(k, { w: 120 }) : mcol(k, { w: k === 'spend' ? 104 : k === 'cvr' ? 70 : 80 })));
    const mx = Math.max(1, ...rows.map(r => +r.spend)), sc = C.find(c => c.k === 'spend'); if (sc) sc.h = r => `<b>${fmt(r.spend)}</b>${bar(+r.spend, mx)}`;
    t.C = C; t.rows = sorted('ads', C, rows); t.foot = []; head('ads', C); const pg = paged('ads', t.rows); if (!rows.length) none(T, C.length, 'ไม่มีโพสต์ตามเงื่อนไข'); else T.tBodies[0].innerHTML = pg.map(r => tr(C, r)).join('') + pad('ads', pg.length, C.length);
    const ln = _data.list_note || {}; $('acap').textContent = `${fmt(rows.length)} โพสต์${avg == null ? '' : ` · % ค่า Ads (Meta นับ) เฉลี่ย ${p1(avg)}`}${+ln.ads_total > +ln.ads_shown ? ` · แสดง ${fmt(ln.ads_shown)} จาก ${fmt(ln.ads_total)} Ads ที่ใช้ค่า Ads สูงสุด` : ''}${filtered() ? ' · ' + [_filterAccount, _filterObjective && obj(_filterObjective)].filter(Boolean).join(' · ') : ''}`;
  }

  // ===== PR / KOL =====
  const prDays = d => ((d || {}).daily_bucket || []).filter(r => r.bucket === 'PR');
  function drawPrTop() {
    const d = _data, pr = prDays(d), T = addUp(pr), days = pr.filter(r => +r.spend > 0).length, nA = +((d.by_bucket || []).find(b => b.bucket === 'PR') || {}).ads || 0, L = _prevData && _prevRange && _ct ? { c: addUp(inR(pr, d.from, _ct)), p: addUp(inR(prDays(_prevData), _prevRange.from, _prevRange.to)) } : null, cr = x => x.reach ? x.spend / x.reach * 1000 : null;
    const put = (id, v, f, get, o) => { $(id).textContent = v == null ? '—' : f(v); const a = L && get(L.c), b = L && get(L.p); $(id + 'c').innerHTML = a != null && b ? chip(a, b, o) + `<span>เดือนก่อน ${f(b)}</span>` : '&nbsp;'; };
    put('ps', T.spend, fmt, x => x.spend, { neu: 1 }); put('pr', T.reach, fmt, x => x.reach); put('pc', cr(T), fmt, cr, { inv: 1 }); put('pe', T.post_engagement, fmt, x => x.post_engagement);
    $('prcap').textContent = `ไม่รวมใน % ค่า Ads ด้านบน${filtered() ? ' · แสดงทุกเพจ' : ''}`; $('prtip').innerHTML = `<b>รวม</b> Ads จากบัญชี PR และ boost โพสต์จากเพจ KOL หรือเพจอื่น<br><b>ไม่รวม</b> Conversion CPAS และ Ads Modern Trade<br>${fmt(nA)} Ads${days ? ` · เฉลี่ย ${fmt(T.spend / days)} ต่อวันที่มีค่า Ads` : ''}`;
  }
  function drawPrCharts() {
    const by = {}; prDays(_data).forEach(r => { by[r.d] = r; }); const zero = {}; SUM_D.forEach(k => { zero[k] = 0; }); const full = (_data.daily || []).map(r => ({ ...zero, ...(by[r.d] || {}), d: r.d, _all: +r.spend || 0 })), rows = chartRows(full), la = isMonthly() ? rows.length - 1 : full.reduce((m, r, i) => r._all > 0 ? i : m, -1), k = document.getElementById('fbaPrMetric').value, L = (rows[rows.length - 1] || {}).d, lab = rows.map(r => lbl(r.d));
    let pv = null, pd = null; if (_prevData && cmpOn() && has() && !isMonthly()) { const bp = {}; prDays(_prevData).forEach(r => { bp[r.d] = r; }); const ds = prevPairDates(rows.map(r => r.d), _data.from, _data.to); pd = ds; pv = ds.map(x => x && _prevRange && x <= _prevRange.to ? bp[x] || zero : null); }
    const rate = k => /^(cpr|cpm|er|cpe)$/.test(k), g = (k, r) => { const v = M[k].val(r); return rate(k) && !v ? null : v; };
    [['chartFbaPr', 'spend', 'lg4'], ['chartFbaPrM', k, 'lg5']].forEach(([id, m, lg]) => { const c = kc(m), l = m === 'spend' ? 'ค่า Ads PR' : M[m].label; legend(lg, [[grain(), c]]); draw(id, lab, [{ l, inv: invOf(m), dt: pd, c, v: rows.map((r, i) => i > la ? null : g(m, r)), p: pv && pv.map(r => r ? g(m, r) : null) }], vf(m), null, L); });
  }
  TBL.pr = { el: 'tPr', name: 'pr_kol', draw: () => drawPr() };
  function drawPr() {
    const T = $('tPr'), t = TBL.pr, by = {}, SK = SUM_D;
    (_data.ads || []).filter(a => a.bucket === 'PR').forEach(a => { const key = a.page_name || a.kol_name || (a.page_id ? 'เพจ ' + a.page_id : a.account || 'ไม่ระบุ'), o = by[key] = by[key] || { name: key, page_id: a.page_id, own: !!a.own_page, link: a.own_page ? null : a.kol_link, ads: 0 }; o.ads++; SK.forEach(k => { o[k] = (o[k] || 0) + (+a[k] || 0); }); });
    const rows = Object.values(by), sumR = { _sum: 1, ads: sumK(rows, 'ads') }; SK.forEach(k => { sumR[k] = sumK(rows, k); }); const all = addUp(prDays(_data)), nAll = +((_data.by_bucket || []).find(b => b.bucket === 'PR') || {}).ads || 0, nP = rows.length; let rest = null;   // ช่วงยาว รายการมีเฉพาะ Ads ที่ใช้ค่า Ads สูงสุด → ส่วนที่เหลือรวมเป็น 1 แถว ให้ยอดรวมเท่าตัวเลขด้านบน
    if (all.spend - sumR.spend >= 1) { rest = { _rest: 1, ads: Math.max(0, nAll - sumR.ads) }; SK.forEach(k => { rest[k] = Math.max(0, all[k] - sumR[k]); sumR[k] += rest[k]; }); sumR.ads += rest.ads; }
    const mx = k => Math.max(1, ...rows.map(r => +r[k] || 0)), mS = mx('spend'), mR = mx('reach');
    const nm = o => o._sum ? (rest ? 'รวม' : `รวม ${fmt(nP)} เพจ`) : o._rest ? '<span class="fa-g">Ads อื่นที่ไม่ได้แสดงรายเพจ</span>' : `<span class="fa-e">${o.page_id ? `<a href="${ttcEscAttr(/^https?:\/\//.test(o.link || '') ? o.link : 'https://www.facebook.com/' + o.page_id)}" target="_blank" rel="noopener" style="color:var(--text);font-weight:700;text-decoration:none">${esc(o.name)}</a>` : `<b>${esc(o.name)}</b>`} <small>${o.own ? 'เพจของเรา' : 'KOL / เพจอื่น'}</small>${o.page_id && !o.own ? warnIcon(o.page_id, o.name) + PEN('page', o.page_id, o.link && !/facebook\.com\/\d+$/.test(o.link) ? o.link : '', o.name) : ''}</span>`;
    const C = [{ k: 'n', l: 'เพจ / KOL', w: 260, v: r => r.name, h: nm, x: r => r._sum || r._rest ? strip(nm(r)) : r.name }].concat(cols('fbaPr').map(k => k === 'ads' ? { k, l: 'Ads', w: 64, v: r => r.ads, h: r => fmt(r.ads) } : k === 'share' ? { k, l: X.share, w: 84, v: r => +r.spend, h: r => sumR.spend ? p1(r.spend / sumR.spend * 100) : DASH } : k === 'spend' || k === 'reach' ? mcol(k, { w: 130, h: r => r._sum || r._rest ? fmt(r[k]) : `<b>${fmt(r[k])}</b>${bar(+r[k], k === 'spend' ? mS : mR)}` }) : mcol(k)));
    t.C = C; t.rows = sorted('pr', C, rows); t.foot = rows.length ? [rest, sumR].filter(Boolean) : []; head('pr', C); const pg = paged('pr', t.rows); if (!rows.length) return none(T, C.length, 'ไม่มี Ads PR ในช่วงนี้'); T.tBodies[0].innerHTML = pg.map(r => tr(C, r)).join('') + pad('pr', pg.length, C.length); T.tFoot.innerHTML = (rest ? tr(C, rest) : '') + tr(C, sumR, 'sum');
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
    const m = v => fmt(Math.round(+v || 0)), sp = +d.spend || 0, sa = +d.sales || 0, dt = ttcEsc(thShort(day)) + (_filterAccount ? ' · ทุกเพจ' : ''), hit = on => on ? ' style="background:var(--bg3);font-weight:700"' : '';   // มีตัวกรองเพจ: แผงแสดงทุกเพจ เน้นแถวของเพจที่เลือก
    const card = (t, v, meta) => `<div class="tr-card"><div class="tr-card-t">${t}</div><div class="tr-card-v">${v}</div><div class="tr-card-m">${meta.map(x => `<span>${x}</span>`).join('')}</div></div>`;
    const src = rows => `<div class="tr-src"><div class="tr-src-h">แหล่งที่มา</div><dl class="tr-dl">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></div>`;
    const SRC_ADS = ['ค่า Ads', 'ข้อมูลจาก Meta · เฉพาะ Ads Conversion (Ads ของเพจขาย)'], SRC_SALES = ['ยอดขาย', 'ออเดอร์ Facebook ในระบบ (ไม่นับยกเลิก / ตีกลับ) ชุดเดียวกับหน้าภาพรวม'];
    if (key === 'revenue') {
      b.innerHTML = card(`ยอดขายจริง Facebook · ${dt}`, m(sa), [`${fmt(d.orders || 0)} ออเดอร์`])
        + `<section class="tr-part"><div class="tr-sec"><span>แยกตามเพจขาย</span></div><table class="tr-tb" data-no-sort data-no-page><thead><tr><th>เพจขาย (จากไฟล์ออเดอร์)</th><th>ออเดอร์</th><th>ยอดขาย</th></tr></thead><tbody>
          ${(d.sales_by_page || []).map(x => `<tr${hit(_filterAccount && fbaSubMatch(x[0], _filterAccount))}><td ${W1}>${ttcEsc(x[0])}</td><td>${fmt(x[2])}</td><td>${m(x[1])}</td></tr>`).join('') || '<tr><td colspan="3" class="empty">ยังไม่มีออเดอร์วันนี้</td></tr>'}</tbody></table></section>` + src([SRC_SALES]);
      return;
    }
    b.innerHTML = card(`ค่า Ads Conversion · ${dt}`, m(sp), [`${fmt(d.contents || 0)} คอนเทนต์`, `${fmt(d.ads || 0)} Ads`, `${fmt(d.campaigns || 0)} Campaign`])
      + `<section class="tr-part"><div class="tr-sec"><span>แยกตามเพจ · บัญชีโฆษณา</span></div><table class="tr-tb" data-no-sort data-no-page><thead><tr><th>เพจ · บัญชี</th><th>Ads</th><th>ทักแชท</th><th>ค่า Ads</th></tr></thead><tbody>
        ${(d.by_page || []).map(x => `<tr${hit(_filterAccount && x[0] === _filterAccount)}><td ${W1}>${ttcEsc(x[0])}<div style="font-size:11px;color:var(--text3);">${ttcEsc(x[1])}</div></td><td>${fmt(x[3])}</td><td>${fmt(x[4])}</td><td>${m(x[2])}</td></tr>`).join('') || '<tr><td colspan="4" class="empty">ไม่มี Ads Conversion วันนี้</td></tr>'}</tbody></table></section>
      <section class="tr-part"><div class="tr-sec"><span>คอนเทนต์ที่มีค่า Ads สูงสุด</span><span style="font-weight:400;color:var(--text3);">20 อันดับแรก</span></div>${contentTable(d.top || [], x => `${x[9] ? ttcEsc(x[9]) + ' · ' : ''}${fmt(x[1])} Ads · ${x[8] > 1 ? fmt(x[8]) + ' Campaign' : ttcEsc(x[2] || '')}`)}</section>` + src([SRC_ADS, ['คอนเทนต์', 'ยุบ Ads ที่ชื่อคอนเทนต์เดียวกันในเพจเดียวกัน (รวม Copy) เป็นแถวเดียว · ชื่อเดียวกันคนละเพจ = คนละคอนเทนต์']]);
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
    const b = document.getElementById('trBody'), from = (_dc || _data || {}).from, to = (_dc || _data || {}).to;
    let d; try { d = await Auth.rpc('fb_ads_product_detail', { p_from: from, p_to: to, p_sku: sku }); } catch (e) { b.innerHTML = `<div class="tr-warn">โหลดไม่สำเร็จ: ${ttcEsc(e.message)}</div>`; return; }
    d = d || {};
    const m = v => fmt(Math.round(+v || 0)), top = d.top || [];
    b.innerHTML = `<div class="tr-card"><div class="tr-card-t">ค่า Ads · ${ttcEsc(sku ? skuName(sku) : 'Ads รวม ไม่ระบุสินค้า')}</div><div class="tr-card-v">${m(d.total)}</div>
        <div class="tr-card-m"><span>${ttcEsc(thShort(from))} – ${ttcEsc(thShort(to))}</span><span>${fmt(d.contents || 0)} คอนเทนต์ · ${fmt(d.ads || 0)} Ads</span></div></div>
      <section class="tr-part"><div class="tr-sec"><span>คอนเทนต์ที่มีค่า Ads สูงสุด</span><span style="font-weight:400;color:var(--text3);">${top.length < (d.contents || 0) ? '20 อันดับแรก · รายการทั้งหมดอยู่ในตารางโพสต์ Ads' : 'ทั้งหมด'}</span></div>
        ${contentTable(top, x => `${x[8] ? ttcEsc(x[8]) + ' · ' : ''}${fmt(x[1])} Ads${x[2] > 1 ? ' · ' + fmt(x[2]) + ' Campaign' : ''}`)}</section>
      <div class="tr-src"><div class="tr-src-h">วิธีคิด</div><dl class="tr-dl"><dt>ผูกสินค้า</dt><dd>ชื่อคอนเทนต์ (ชื่อ Ads) เทียบชีท Ads ของทีม · คอนเทนต์ที่ยังไม่มีในชีท = Ads รวม</dd>
        <dt>แบ่งกลุ่ม</dt><dd>คอนเทนต์ที่ผูกหลายสินค้า แบ่งตามสัดส่วนยอดขาย Facebook ของสินค้าในกลุ่ม ช่วงวันที่เดียวกัน</dd><dt>ค่า Ads</dt><dd>ข้อมูลจาก Meta · Conversion + PR · ยุบ Ads ชื่อคอนเทนต์เดียวกันในเพจเดียวกันเป็นแถวเดียว</dd></dl></div>`;
  }
  function fillProductFilter() {
    const sel = document.getElementById('fbaAdsProduct'); if (!sel || !_data) return;
    const cur = sel.value, set = new Set(); let shared = false;
    (_data.ads || []).forEach(a => { (a.parent_skus || []).forEach(x => set.add(x)); if (!(a.parent_skus || []).length) shared = true; });
    sel.innerHTML = '<option value="">ทุกสินค้า</option>' + [...set].sort((a, b) => skuName(a).localeCompare(skuName(b), 'th')).map(x => `<option value="${ttcEscAttr(x)}">${ttcEsc(skuName(x))}</option>`).join('') + (shared ? '<option value="__shared">Ads รวม ไม่ระบุสินค้า</option>' : '');
    if ([...sel.options].some(o => o.value === cur)) sel.value = cur;
  }
  // ===== KOL: แสดง + ✏️ แก้ลิงก์เพจ (เฉพาะคนที่มีสิทธิ์จัดการสินค้า/แอดมิน) =====
  const canEditKol = () => !!(window.Auth && Auth.perm && Auth.perm.is_active && (Auth.perm.is_admin || Auth.perm.can_admin));
  const PEN = (kind, key, cur, label) => canEditKol() && key ? ` <button class="fba-pen" data-kind="${kind}" data-key="${ttcEscAttr(key)}" data-cur="${ttcEscAttr(cur || '')}" data-label="${ttcEscAttr(label || '')}" title="แก้ลิงก์เพจ KOL" style="border:none;background:none;cursor:pointer;color:var(--text3);font-size:12px;padding:0 2px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-1px;"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></button>` : '';
  function kolCell(a) {
    const nm = a.kol_name || (!a.own_page && a.page_id ? 'เพจ KOL (ไม่ทราบชื่อ)' : '');
    const name = nm ? `<a href="${ttcEscAttr(a.kol_link || ('https://www.facebook.com/' + (a.page_id || '')))}" target="_blank" rel="noopener" style="color:var(--accent);font-weight:600;text-decoration:none;" title="${ttcEscAttr(nm)} · เปิดเพจ KOL">${ttcEsc(nm)}</a>`
                    : `<span style="color:var(--text3);" title="ไม่ได้ระบุ KOL = โพสต์ของเพจเราเอง">in-house</span>`;
    return name + (needsReview(a) ? warnIcon(a.page_id, a.kol_name) : '') + (needsReview(a) ? PEN('page', a.page_id, '', a.kol_name) : (a.post_id ? PEN('post', a.post_id, a.kol_source === 'post' ? a.kol_link : '', a.name) : ''));
  }
  function kolModal() {
    let m = document.getElementById('fbaKolModal'); if (m) return m;
    m = document.createElement('div'); m.id = 'fbaKolModal';
    m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.55);z-index:9500;display:none;align-items:center;justify-content:center;padding:20px;';
    m.innerHTML = `<div style="background:var(--bg2);border:1px solid var(--border);border-radius:14px;width:100%;max-width:420px;padding:20px 22px;font-family:'Sarabun',sans-serif;">
      <div style="font-size:16px;font-weight:700;color:var(--text);">ระบุ KOL ของโพสต์</div>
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
    return ` <span title="รอตรวจสอบ: ทีม Ads ตั้งชื่อ Ads ของเพจนี้ไม่ตรงกัน: ${ttcEscAttr(all)}\nกดชื่อเพื่อเปิดเพจ แล้วกดไอคอนดินสอเพื่อใส่ลิงก์ที่ถูกต้อง" class="fa-warn">!</span>`; };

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

  window.renderFbAdsPage = load;
})();
