// lzup.js (2026-12-01) — หน้า Warehouse เมนู "Lazada วันนี้"
// น้องคลังอัปไฟล์ออเดอร์ Lazada ตอนเช้า (ไฟล์ export เดิม · เลือกร้าน Mall / 24hr) → ทำ 2 อย่างพร้อมกัน
//   1) ยอดขาย: orders + sku_revenue + upload_logs — วิธีคิดลอกจาก upload.html (processRows / calcRevenue / calcSkuRevenue ช่อง Lazada) ตัวเลขเท่ากับอัปจากหน้าอัปโหลด
//      ถ้าแก้วิธีคิด Lazada ใน upload.html ต้องแก้ที่นี่ด้วย (ค้นคำว่า "ลอกจาก upload.html")
//   2) รายการของคลัง: wh_lazada_put(วันที่ส่ง, ร้าน, รายการ) → แสดงออเดอร์ที่ต้องส่ง + รายการเตรียมสินค้าตาม SKU · หน้าสต็อกวันนี้ใช้ LZ.day()
// ไม่มีสถานะ / ไม่มีพิมพ์ใบปะหน้า (ตามที่ตกลง) · อัปซ้ำร้านเดิมวันเดิม = แทนที่รายการเดิมของร้านนั้น
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const num = v => Number(v || 0).toLocaleString('en-US');
  const SHOPS = ['Lazada Mall', 'Lazada 24hr'];
  const SHORT = { 'Lazada Mall': 'Mall', 'Lazada 24hr': '24hr' };
  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const DB = () => Auth.client;
  // ลอกจาก upload.html: retry เฉพาะเน็ตหลุด (ไม่ retry error จริงจากฐานข้อมูล)
  const netErr = e => !!e && (e.name === 'TypeError' || /Failed to fetch|NetworkError|network error|ERR_NETWORK|ERR_FAILED|Load failed/i.test(String(e.message || e)));
  async function withRetry(fn, n = 4) { let last; for (let a = 0; a <= n; a++) { try { return await fn(); } catch (e) { last = e; if (!netErr(e) || a === n) throw e; await new Promise(r => setTimeout(r, 700 * 2 ** a + Math.random() * 300)); } } throw last; }
  const L = { day: null, data: null, names: {}, page: 1, size: 100, busy: false, cache: {} };

  // ───── ลอกจาก upload.html (ช่อง Lazada เท่านั้น) ─────
  const BASE_KW = {
    order_id: ['เลขที่คำสั่งซื้อ', 'หมายเลขคำสั่งซื้อ', 'order id', 'orderid', 'order_id', 'ordernumber'],
    date: ['createtime', 'created time', 'วันที่สั่งซื้อ', 'วันที่', 'date'],
    customer_name: ['ลูกค้า', 'ชื่อ', 'customer', 'ชื่อผู้รับ', 'recipient'],
    phone: ['หมายเลขโทรศัพท์', 'เบอร์โทร1', 'เบอร์โทร', 'phone'],
    postcode: ['รหัสไปรษณีย์', 'postcode', 'zipcode'],
    payment_method: ['payment method', 'การชำระเงิน', 'paymethod', 'payment'],
    sku_promotion: ['เลขอ้างอิง sku (sku reference no.)', 'รหัสสินค้า (sku) (จำนวน)', 'seller sku', 'รหัสสินค้า', 'sku', 'sellersku', 'เลขอ้างอิง sku'],
    lazada_status: ['status'],
    lazada_return_initiator: ['buyerfaileddeliveryreturninitiator'],
    rev_subtotal: ['unitPrice', 'unit price', 'ราคาต่อหน่วย'],
    rev_discount: ['sellerDiscountTotal', 'seller discount total'],
    rev_paid: ['paidPrice', 'paid price'],
  };
  const REQUIRED = ['order_id', 'date', 'sku_promotion', 'rev_subtotal'];
  const LABEL = { order_id: 'Order ID', date: 'วันที่สั่งซื้อ', sku_promotion: 'SKU', rev_subtotal: 'unitPrice' };
  function autoMatch(kws, headers) {
    for (const kw of kws) {
      const ex = headers.find(h => h.toLowerCase().trim() === kw.toLowerCase().trim()); if (ex) return ex;
      const pt = headers.find(h => h.toLowerCase().includes(kw.toLowerCase())); if (pt) return pt;
    }
    return null;
  }
  function pickOrderSheet(wb) {
    const names = wb.SheetNames || [];
    const byName = names.find(n => /^orders?$/i.test(String(n).trim())); if (byName) return wb.Sheets[byName];
    const KEY = /หมายเลขคำสั่งซื้อ|เลขที่คำสั่งซื้อ|order\s*id|order\s*number|orderNumber|หมายเลขออเดอร์/i;
    let best = null, bestScore = -1;
    names.forEach(n => {
      const ws = wb.Sheets[n]; if (!ws || !ws['!ref']) return;
      const range = XLSX.utils.decode_range(ws['!ref']);
      const head = (XLSX.utils.sheet_to_json(ws, { header: 1, range: 0, defval: '' })[0] || []).join('|');
      const score = (KEY.test(head) ? 1e6 : 0) + (range.e.r + 1) * (range.e.c + 1);
      if (score > bestScore) { bestScore = score; best = ws; }
    });
    return best || wb.Sheets[names[0]];
  }
  function readExcel(file) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = e => {
        try {
          const wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array', cellDates: true });
          const json = XLSX.utils.sheet_to_json(pickOrderSheet(wb), { defval: '' });
          if (!json.length) throw new Error('ไฟล์ว่างเปล่า');
          const headers = Object.keys(json[0]);
          const rows = json.filter((row, idx) => { if (idx !== 0) return true; const sv = headers.slice(0, 5).map(h => String(row[h] ?? '').trim()); return !(sv.filter(v => v.length > 20 && /[.?!]$/.test(v)).length >= 2); });
          res({ headers, rows });
        } catch (err) { rej(err); }
      };
      r.onerror = () => rej(new Error('อ่านไฟล์ไม่ได้'));
      r.readAsArrayBuffer(file);
    });
  }
  function parseDateRaw(v) {
    if (v === null || v === undefined || v === '') return null;
    if (v instanceof Date) { const d = new Date(Math.round(v.getTime() / 60000) * 60000); return ymd(d); }
    if (typeof v === 'number') { const d = new Date(Math.round((v - 25569) * 86400 * 1000)); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); }
    const s = String(v).trim(); if (!s || s === '-') return null;
    let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return m[1] + '-' + m[2] + '-' + m[3];
    const mY = s.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})/); if (mY) return mY[1] + '-' + mY[2].padStart(2, '0') + '-' + mY[3].padStart(2, '0');
    const mE = s.match(/^(\d{1,2})[\s\-]+([A-Za-z]{3,})[\s\-]+(\d{4})/);
    if (mE) { const mo = { jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06', jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12' }[mE[2].toLowerCase().slice(0, 3)]; if (mo) return mE[3] + '-' + mo + '-' + mE[1].padStart(2, '0'); }
    const mS = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (mS) return mS[3] + '-' + mS[2].padStart(2, '0') + '-' + mS[1].padStart(2, '0');
    if (/^\d+(\.\d+)?$/.test(s)) { const d = new Date(Math.round((parseFloat(s) - 25569) * 86400 * 1000)); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); }
    return null;
  }
  function parseDate(v) { const r = parseDateRaw(v); if (!r) return null; const y = parseInt(r.slice(0, 4)); return isNaN(y) || y < 2020 || y > new Date().getFullYear() + 1 ? null : r; }
  function parseDateTime(v) {
    if (v === null || v === undefined || v === '') return null;
    const p = n => String(n).padStart(2, '0');
    if (v instanceof Date) { const d = new Date(Math.round(v.getTime() / 60000) * 60000); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:00`; }
    if (typeof v === 'number') return new Date(Math.round((v - 25569) * 86400 * 1000)).toISOString();
    const s = String(v).trim(); if (!s || s === '-') return null;
    let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})[\s,T]+(\d{1,2}):(\d{2})(?::(\d{2}))?/);
    if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}T${m[4].padStart(2, '0')}:${m[5]}:${m[6] || '00'}`;
    m = s.match(/^(\d{4})-(\d{2})-(\d{2})[\s,T]+(\d{1,2}):(\d{2})(?::(\d{2}))?/);
    if (m) return `${m[1]}-${m[2]}-${m[3]}T${m[4].padStart(2, '0')}:${m[5]}:${m[6] || '00'}`;
    const d = parseDateRaw(v); return d ? d + 'T00:00:00' : null;
  }
  const skuKey = s => String(s ?? '').toUpperCase().replace(/[\s\-\._]/g, '');
  function buildSkuMap(prods) {
    const m = {}, child = {};
    (prods || []).forEach(p => { if (p.child_sku && p.parent_sku) { const k = skuKey(p.child_sku); m[k] = String(p.parent_sku).toUpperCase().trim(); child[k] = String(p.child_sku).toUpperCase().trim(); } });
    Object.defineProperty(m, '__child', { value: child, enumerable: false });
    return m;
  }
  function normPair(s, m) { const c = skuKey(s), parent = m[c] || c, kid = (m.__child && m.__child[c]) || null; return kid && kid !== parent ? parent + '@' + kid : parent; }
  function mergeSkus(list) { const g = {}; list.forEach(({ sku, qty }) => { g[sku] = (g[sku] || 0) + qty; }); return Object.entries(g).sort(([a], [b]) => a.localeCompare(b)).map(([s, q]) => s + 'x' + q).join('+'); }
  function parsePromoTokens(str) { if (!str) return []; return String(str).split('+').map(t => t.trim()).map(t => { const m = t.match(/^(.+?)x(\d+)$/i); if (!m) return null; const [parent, child] = m[1].split('@'); return { parent, child: child || parent, qty: parseInt(m[2]) }; }).filter(Boolean); }
  const promoParentStr = s => mergeSkus(parsePromoTokens(s).map(t => ({ sku: t.parent, qty: t.qty })));
  const promoChildStr = s => mergeSkus(parsePromoTokens(s).map(t => ({ sku: t.child, qty: t.qty })));
  function tfLazada(raw, m) { if (!raw) return ''; return mergeSkus(raw.split('+').map(s => s.trim()).map(p => { const x = p.match(/^(.+?)x(\d+)$/i); if (x) return { sku: normPair(x[1], m), qty: parseInt(x[2]) }; if (p) return { sku: normPair(p, m), qty: 1 }; return null; }).filter(Boolean)); }
  function calcRevenue(mp, row) {   // Lazada: unitPrice − |sellerDiscountTotal| (เทียบบัญชีแล้ว)
    const g = k => { if (!mp[k]) return 0; const v = row[mp[k]]; return v === null || v === undefined || v === '' ? 0 : (parseFloat(String(v).replace(/,/g, '')) || 0); };
    return g('rev_subtotal') - Math.abs(g('rev_discount'));
  }
  function buildChildRows(o) {
    const P = String(o.sku_promotion || '').split('+').map(t => t.trim()).map(t => { const x = t.match(/^(.+?)x(-?\d+)$/i); return x ? { sku: x[1], qty: parseInt(x[2]) } : null; }).filter(Boolean);
    if (!P.length) return [];
    const C = String(o.sku_promotion_child || '').split('+').map(t => t.trim()).map(t => { const x = t.match(/^(.+?)x(-?\d+)$/i); return x ? { sku: x[1], qty: parseInt(x[2]) } : null; }).filter(Boolean);
    if (!C.length) return P.map(t => ({ parent: t.sku, child: null, qty: t.qty, rev_ratio: 1 }));
    const out = [], grouped = {};
    C.forEach(t => { const par = (P.find(p => t.sku.indexOf(p.sku) === 0) || {}).sku || t.sku; (grouped[par] ||= []).push(t); });
    Object.entries(grouped).forEach(([par, list]) => { const tot = list.reduce((a, b) => a + Math.abs(b.qty), 0) || 1; list.forEach(t => out.push({ parent: par, child: t.sku, qty: t.qty, rev_ratio: Math.abs(t.qty) / tot })); });
    P.forEach(t => { if (!grouped[t.sku]) out.push({ parent: t.sku, child: null, qty: t.qty, rev_ratio: 1 }); });
    return out;
  }
  async function processRows(rows, mp, shop, prods) {
    const skuMap = buildSkuMap(prods);
    const { data: chs } = await DB().from('channels').select('sub_channel,channel');
    const chMap = {}; (chs || []).forEach(c => { chMap[c.sub_channel] = c.channel; });
    const raw = rows.map(row => {
      const g = k => mp[k] ? row[mp[k]] : null, gs = k => { const v = g(k); return v !== null && v !== undefined ? String(v).trim() : ''; };
      const date = parseDate(g('date')), rawSku = gs('sku_promotion'), revenue = calcRevenue(mp, row);
      const revenueRaw = (() => { const v = mp.rev_subtotal ? row[mp.rev_subtotal] : null; return v ? parseFloat(String(v).replace(/,/g, '')) || 0 : 0; })();
      const st = mp.lazada_status ? gs('lazada_status') : '', ini = mp.lazada_return_initiator ? String(gs('lazada_return_initiator') || '').toLowerCase() : '';
      let crt = 'None';
      if (st === 'canceled') crt = 'Cancel';
      else if (st === 'Package Returned' || st === 'returned' || st === 'In Transit: Returning to seller') crt = 'Return/Refund';
      else if (st === 'Lost by 3PL' || ini.includes('only_refund')) crt = 'Return/Refund';
      return { order_id: gs('order_id'), date, created_at_precise: parseDateTime(g('date')), channel: chMap[shop] || 'Lazada', sub_channel: shop, sku_promotion_part: tfLazada(rawSku, skuMap), sku_promotion_raw: rawSku, revenue, revenue_raw: revenueRaw,
        postcode: gs('postcode'), customer_name: gs('customer_name'), phone: gs('phone'), payment_method: gs('payment_method'), cancel_return_type: crt, _t: whTime(g('date')) };
    }).filter(r => r.order_id && r.date);
    const SEV = { Cancel: 2, 'Return/Refund': 2, None: 0 }, worse = (a, b) => (SEV[b] ?? 0) > (SEV[a] ?? 0) ? b : a;
    const G = new Map();
    raw.forEach(r => {
      const normal = !r.cancel_return_type || r.cancel_return_type === 'None';
      if (!G.has(r.order_id)) G.set(r.order_id, { ...r, _sk: [r.sku_promotion_part], _skN: normal ? [r.sku_promotion_part] : [], _rw: [r.sku_promotion_raw], _rev: r.revenue, _revRaw: r.revenue_raw, _revN: normal ? r.revenue : 0, _hasN: normal });
      else { const g = G.get(r.order_id); if (r.sku_promotion_part) g._sk.push(r.sku_promotion_part); if (r.sku_promotion_raw) g._rw.push(r.sku_promotion_raw); g._rev += r.revenue; g._revRaw += r.revenue_raw; if (normal) { g._revN += r.revenue; g._hasN = true; if (r.sku_promotion_part) g._skN.push(r.sku_promotion_part); } g.cancel_return_type = worse(g.cancel_return_type, r.cancel_return_type); }
    });
    // ออเดอร์ที่ยกเลิก / คืน "บางชิ้น" → นับเป็นออเดอร์ปกติ ยอดเฉพาะชิ้นที่ขายจริง (เหมือน upload.html)
    G.forEach(g => { if (g._hasN && g.cancel_return_type && g.cancel_return_type !== 'None') { g.cancel_return_type = 'None'; g._rev = g._revN; } });
    return [...G.values()].map(g => {
      const all = []; g._sk.filter(Boolean).forEach(part => part.split('+').forEach(p => { const m = p.match(/^(.+?)x(\d+)$/i); if (m) all.push({ sku: m[1], qty: parseInt(m[2]) }); }));
      const comp = mergeSkus(all), ps = promoParentStr(comp), cs = promoChildStr(comp);
      return { order_id: g.order_id, date: g.date, created_at_precise: g.created_at_precise || null, channel: g.channel, sub_channel: g.sub_channel, sku_promotion: ps, sku_promotion_child: cs && cs !== ps ? cs : null,
        sku_promotion_raw: g._rw.join(' | '), revenue: Math.round(g._rev * 100) / 100, revenue_raw: Math.round(g._revRaw * 100) / 100, postcode: g.postcode, customer_name: g.customer_name, phone: g.phone, payment_method: g.payment_method,
        cancel_return_type: g.cancel_return_type && g.cancel_return_type !== 'None' ? g.cancel_return_type : null, _child: whSku(g._skN), _t: g._t };   // _child = สินค้าที่ต้องหยิบ (เฉพาะชิ้นที่ไม่ยกเลิก / คืน) · ใช้กับรายการคลังเท่านั้น
    });
  }
  // (คลังเท่านั้น ไม่กระทบยอดขาย) SKU ที่ต้องหยิบ = รหัสลูก × จำนวน จากแถวที่ไม่ยกเลิก / คืน
  function whSku(parts) { const all = []; parts.filter(Boolean).forEach(part => part.split('+').forEach(p => { const m = p.match(/^(.+?)x(\d+)$/i); if (m) all.push({ sku: m[1], qty: parseInt(m[2]) }); })); return promoChildStr(mergeSkus(all)); }
  // (คลังเท่านั้น) เวลาสั่งแบบ Lazada "30 Nov 2026 10:15" — parseDateTime ของหน้าอัปโหลดอ่านไม่ได้ (ได้ 00:00)
  function whTime(v) {
    if (v instanceof Date) { const d = new Date(Math.round(v.getTime() / 60000) * 60000); return `${ymd(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:00`; }
    const m = String(v ?? '').trim().match(/^(\d{1,2})[\s\-]+([A-Za-z]{3,})[\s\-]+(\d{4})[\s,T]+(\d{1,2}):(\d{2})/);
    if (m) { const mo = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 }[m[2].toLowerCase().slice(0, 3)]; if (mo) return `${m[3]}-${String(mo).padStart(2, '0')}-${m[1].padStart(2, '0')}T${m[4].padStart(2, '0')}:${m[5]}:00`; }
    const t = parseDateTime(v); return t && !/Z$/.test(t) ? t : null;
  }
  async function calcSkuRevenue(orders, prods) {
    const rsp = {}, nm = {};
    (prods || []).forEach(p => { if (!rsp[p.parent_sku]) rsp[p.parent_sku] = p.rsp || 0; if (!nm[p.parent_sku]) nm[p.parent_sku] = p.product_name || p.parent_sku; });
    const rows = [];
    for (const o of orders) {
      if (!o.sku_promotion || !o.revenue) continue;
      const cr = buildChildRows(o); if (!cr.length) continue;
      const byP = {}; cr.forEach(t => { byP[t.parent] = (byP[t.parent] || 0) + t.qty; });
      let tot = 0; Object.entries(byP).forEach(([s, q]) => { const r = rsp[s] || 0; if (r > 0) tot += r * q; });
      cr.forEach(t => {
        const r = rsp[t.parent] || 0; let a = 0;
        if (tot !== 0 && r > 0) a = o.revenue * ((r * byP[t.parent]) / tot) * t.rev_ratio;
        else if (tot === 0 && o.revenue) { const tq = Object.values(byP).reduce((x, q) => x + q, 0) || 1; a = o.revenue * (byP[t.parent] / tq) * t.rev_ratio; }
        rows.push({ date: o.date, channel: o.channel, sub_channel: o.sub_channel, order_id: o.order_id, parent_sku: t.parent, child_sku: t.child, product_name: nm[t.parent] || t.parent, qty: t.qty, revenue_share: Math.round(a * 100) / 100, settled_date: null, settled: 'False' });
      });
    }
    if (!rows.length) return 0;
    const ids = [...new Set(orders.map(o => o.order_id))];
    for (let i = 0; i < ids.length; i += 200) { const { error } = await withRetry(() => DB().from('sku_revenue').delete().in('order_id', ids.slice(i, i + 200))); if (error) throw error; }
    for (let i = 0; i < rows.length; i += 500) { const { error } = await withRetry(() => DB().from('sku_revenue').insert(rows.slice(i, i + 500))); if (error) throw error; }
    return rows.length;
  }
  // ───── จบส่วนที่ลอกจาก upload.html ─────

  async function products() {
    if (L.prods) return L.prods;
    const all = [];
    for (let f = 0; ; f += 1000) { const { data, error } = await DB().from('products').select('child_sku,parent_sku,product_name,product_name_child,rsp').range(f, f + 999); if (error) throw error; all.push(...(data || [])); if (!data || data.length < 1000) break; }
    all.forEach(p => { if (p.child_sku) L.names[String(p.child_sku).toUpperCase()] = p.product_name_child || p.product_name || ''; if (p.parent_sku && !L.names[String(p.parent_sku).toUpperCase()]) L.names[String(p.parent_sku).toUpperCase()] = p.product_name || ''; });
    return (L.prods = all);
  }
  function splitSku(s) { const out = []; String(s || '').split('+').forEach(p => { p = p.trim(); if (!p) return; const m = p.match(/^(.*?)\s*[xX×]\s*(\d+)$/); out.push(m && m[1] ? { code: m[1].trim().toUpperCase(), qty: Number(m[2]) } : { code: p.toUpperCase(), qty: 1 }); }); return out; }

  // ───── อัปไฟล์ ─────
  async function upload(shop, file) {
    if (L.busy) return; L.busy = true;
    const day = $('lzDate').value || ymd(new Date());
    const st = $('lzUpSt'); st.textContent = `กำลังอ่านไฟล์ ${shop}…`; st.className = 'wh-sub';
    try {
      const [{ headers, rows }, prods] = await Promise.all([readExcel(file), products()]);
      const mp = {}; Object.entries(BASE_KW).forEach(([k, kws]) => { const h = autoMatch(kws, headers); if (h) mp[k] = h; });
      const miss = REQUIRED.filter(k => !mp[k]);
      if (miss.length) throw new Error('ไฟล์นี้ไม่มีคอลัมน์ ' + miss.map(k => LABEL[k]).join(', ') + ' — ใช้ไฟล์ export ออเดอร์จาก Lazada');
      const orders = await processRows(rows, mp, shop, prods);
      if (!orders.length) throw new Error('ไม่พบออเดอร์ในไฟล์');
      const items = orders.reduce((a, o) => a + splitSku(o._child).reduce((x, p) => x + p.qty, 0), 0);
      const had = ((await get(day, true).catch(() => null))?.shops || {})[shop];
      const ok = await uiConfirm(`อัปไฟล์ ${shop}`, { text: `วันที่ส่ง ${day} · ${num(orders.length)} ออเดอร์ · ${num(items)} ชิ้น` + (had ? `\nรายการเดิมของ ${shop} วันนี้ (${num(had.n)} ออเดอร์) จะถูกแทนที่` : '') + '\nไฟล์นี้เข้ายอดขาย Lazada ด้วย', ok: 'อัปไฟล์', tone: 'pri' });
      if (!ok) { st.textContent = ''; return; }
      st.textContent = `กำลังบันทึก ${shop}…`;
      const dropKeys = ['customer_name', 'phone', 'payment_method', 'postcode'].filter(k => !mp[k]);
      const up = orders.map(o => { const r = { ...o }; delete r._child; delete r._t; dropKeys.forEach(k => delete r[k]); return r; });
      for (let i = 0; i < up.length; i += 500) { const { error } = await withRetry(() => DB().from('orders').upsert(up.slice(i, i + 500), { onConflict: 'order_id' })); if (error) throw error; }
      const skuRows = await calcSkuRevenue(orders, prods);
      const whRows = orders.filter(o => !o.cancel_return_type && o._child).map(o => ({ order_id: o.order_id, order_time: o._t || '', sku: o._child, qty: splitSku(o._child).reduce((x, p) => x + p.qty, 0) }));
      const n = await Auth.rpc('wh_lazada_put', { p_date: day, p_shop: shop, p_rows: whRows });
      const rev = orders.reduce((a, o) => a + (o.revenue || 0), 0);
      try { await DB().from('upload_logs').insert({ upload_type: 'order', channel: 'Lazada', sub_channel: shop, file_name: file.name || null, total_rows: orders.length, success_count: orders.length, not_matched_count: null, total_revenue: rev, status: 'success' }); } catch (e) { /* บันทึกประวัติไม่ได้ ไม่กระทบข้อมูล */ }
      st.textContent = `อัป ${shop} แล้ว · ${num(n)} ออเดอร์เข้ารายการคลัง · ${num(skuRows)} แถวยอดขายราย SKU`; st.className = 'wh-sub ok';
      delete L.cache[day]; await load(true);
    } catch (e) {
      st.textContent = 'อัปไม่สำเร็จ: ' + e.message; st.className = 'wh-sub bad';
      try { await DB().from('upload_logs').insert({ upload_type: 'order', channel: 'Lazada', sub_channel: shop, file_name: file?.name || null, total_rows: 0, success_count: 0, status: 'error', error_message: e.message }); } catch (e2) { /* */ }
    } finally { L.busy = false; }
  }

  // ───── โหลด / แสดง ─────
  async function get(day, force) {
    const c = L.cache[day];
    if (!force && c && Date.now() - c.got < 60000) return c.j;
    const j = await Auth.rpc('wh_lazada_get', { p_date: day });
    L.cache[day] = { j, got: Date.now() };
    return j;
  }
  async function load(force) {
    const day = $('lzDate').value || ymd(new Date()); L.day = day;
    $('stLz').textContent = 'กำลังโหลด'; $('stLz').classList.remove('bad');
    try {
      const [j] = await Promise.all([get(day, force), products()]);
      if (L.day !== day) return;
      L.data = j; L.page = 1; render();
      $('stLz').textContent = 'Updated ' + new Date().toTimeString().slice(0, 5);
    } catch (e) { $('stLz').textContent = '1 alert'; $('stLz').classList.add('bad'); $('stLz').title = e.message; $('lzEmpty').textContent = 'โหลดข้อมูลไม่ได้: ' + e.message; $('lzEmpty').style.display = ''; }
  }
  const fmtT = v => { if (!v) return '—'; const d = new Date(String(v).replace(' ', 'T')); return isNaN(d) ? '—' : `${d.getDate()}/${d.getMonth() + 1} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  function render() {
    const j = L.data || { orders: [], shops: {} }, os = j.orders || [];
    // สถานะการอัปของแต่ละร้าน
    $('lzShops').innerHTML = SHOPS.map(s => {
      const x = (j.shops || {})[s];
      return `<div class="lz-shop"><div><b>${s}</b><div class="wh-sub">${x ? `อัปแล้ว ${fmtT(x.at)} · ${num(x.n)} ออเดอร์${x.by ? ' · ' + esc(String(x.by).split('@')[0]) : ''}` : '<span class="lz-none">ยังไม่อัปไฟล์ของวันนี้</span>'}</div></div>
        <label class="wh-btn ${x ? '' : 'pri'}">${x ? 'อัปใหม่ (แทนที่)' : 'อัปไฟล์'}<input type="file" accept=".xlsx,.xls,.csv" data-shop="${s}" hidden></label></div>`;
    }).join('');
    // การ์ด
    const per = { 'Lazada Mall': { n: 0, q: 0 }, 'Lazada 24hr': { n: 0, q: 0 } }, pick = {};
    os.forEach(o => { const p = per[o.shop] || (per[o.shop] = { n: 0, q: 0 }); p.n++; splitSku(o.sku).forEach(t => { p.q += t.qty; (pick[t.code] ||= { 'Lazada Mall': 0, 'Lazada 24hr': 0 })[o.shop] = (pick[t.code][o.shop] || 0) + t.qty; }); });
    const tn = os.length, tq = per['Lazada Mall'].q + per['Lazada 24hr'].q;
    $('lzKo').textContent = num(tn); $('lzKoS').textContent = `Mall ${num(per['Lazada Mall'].n)} · 24hr ${num(per['Lazada 24hr'].n)}`;
    $('lzKq').textContent = num(tq); $('lzKqS').textContent = `Mall ${num(per['Lazada Mall'].q)} · 24hr ${num(per['Lazada 24hr'].q)}`;
    // รายการเตรียมสินค้า
    const pr = Object.keys(pick).sort();
    $('lzPick').innerHTML = pr.map(c => { const r = pick[c], a = r['Lazada Mall'] || 0, b = r['Lazada 24hr'] || 0; return `<tr><td class="l"><b>${esc(c)}</b></td><td class="l">${esc(L.names[c] || '—')}</td><td>${a ? num(a) : '<span class="pc0">0</span>'}</td><td>${b ? num(b) : '<span class="pc0">0</span>'}</td><td><b>${num(a + b)}</b></td></tr>`; }).join('');
    $('lzPickFoot').innerHTML = pr.length ? `<tr><td class="l" colspan="2">รวม</td><td>${num(per['Lazada Mall'].q)}</td><td>${num(per['Lazada 24hr'].q)}</td><td>${num(tq)}</td></tr>` : '';
    // รายการออเดอร์ (แบ่งหน้า)
    const pages = Math.max(1, Math.ceil(os.length / L.size)); L.page = Math.min(L.page, pages);
    const sl = os.slice((L.page - 1) * L.size, L.page * L.size);
    $('lzOrd').innerHTML = sl.map(o => `<tr><td class="l"><button type="button" class="wh-oid" data-copy="${esc(o.id)}" title="กดเพื่อคัดลอกเลขคำสั่งซื้อ">${esc(o.id)}</button></td><td>${SHORT[o.shop] || esc(o.shop)}</td><td>${fmtT(o.t)}</td><td class="l">${splitSku(o.sku).map(t => `${esc(t.code)} × ${t.qty}`).join(' + ') || '—'}</td><td>${num(o.qty)}</td></tr>`).join('');
    $('lzOrdInfo').textContent = os.length ? `แสดง ${num((L.page - 1) * L.size + 1)}–${num(Math.min(L.page * L.size, os.length))} จาก ${num(os.length)} ออเดอร์` : '';
    $('lzOrdBtns').innerHTML = pages > 1 ? `<button type="button" data-p="${L.page - 1}" ${L.page <= 1 ? 'disabled' : ''}>‹</button><span>${L.page} / ${pages}</span><button type="button" data-p="${L.page + 1}" ${L.page >= pages ? 'disabled' : ''}>›</button>` : '';
    const empty = !os.length;
    $('lzEmpty').style.display = empty ? '' : 'none'; $('lzEmpty').textContent = empty ? 'ยังไม่มีออเดอร์ Lazada ของวันนี้ — อัปไฟล์ของแต่ละร้านด้านบน' : '';
    $('lzBody').style.display = empty ? 'none' : '';
  }
  function bind() {
    $('lzDate').value = ymd(new Date()); if (typeof tpEnhance === 'function') { try { tpEnhance($('lzDate')); } catch (e) { /* */ } }
    $('lzBtn').onclick = () => load(true);
    $('lzShops').addEventListener('change', e => { const f = e.target.closest('input[type=file]'); if (!f || !f.files[0]) return; const file = f.files[0]; f.value = ''; upload(f.dataset.shop, file); });
    $('lzOrdBtns').onclick = e => { const b = e.target.closest('button[data-p]'); if (!b || b.disabled) return; L.page = Number(b.dataset.p); render(); };
    $('lzOrd').onclick = e => { const b = e.target.closest('[data-copy]'); if (!b) return; const t = b.dataset.copy; (navigator.clipboard?.writeText(t) || Promise.reject()).catch(() => {}).finally(() => { const w = $('whToast'); if (w) { w.textContent = 'คัดลอก ' + t + ' แล้ว'; w.classList.add('on'); clearTimeout(w._h); w._h = setTimeout(() => w.classList.remove('on'), 2600); } }); };
  }
  // หน้าสต็อกวันนี้: ออเดอร์ Lazada ของวันนั้นในรูปแบบเดียวกับ TikTok / Shopee (lines[].sku)
  async function day(d) { const j = await get(d); return (j.orders || []).map(o => ({ id: o.id, shop: o.shop, st: '', lines: [{ sku: o.sku }] })); }
  window.LZ = { show: () => { if (!L.bound) { bind(); L.bound = true; } load(false); }, day };
})();
