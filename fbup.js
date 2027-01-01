// fbup.js (2026-12-01) — หน้า Warehouse: Upload ไฟล์ Facebook (Export Orders) + Platform: Facebook ในเมนูคำสั่งซื้อ
// น้องคลังอัปไฟล์ Export Orders (ไฟล์เดียวกับที่อัปยอดขายทุกวัน · อัปได้หลายไฟล์ต่อวัน เช่น รอบเที่ยง (1) + ที่เหลือของเมื่อวาน (2)) → ทำ 2 อย่างพร้อมกัน
//   1) ยอดขาย: orders + sku_revenue + จับคู่ Promotion + upload_logs — วิธีคิดลอกจาก upload.html (ช่อง Facebook) ตัวเลขเท่ากับอัปจากหน้าอัปโหลด
//      ถ้าแก้วิธีคิด Facebook ใน upload.html ต้องแก้ที่นี่ด้วย (ค้นคำว่า "ลอกจาก upload.html")
//   2) รายการของคลัง: wh_fb_put(วันที่ส่ง, รายการ, ชื่อไฟล์) → ไฟล์ใหม่บวกเพิ่ม ไม่ทับไฟล์เดิม · ออเดอร์ซ้ำใช้ข้อมูลจากไฟล์ล่าสุด
//      ลบทีละไฟล์ได้ (wh_fb_del) — ลบเฉพาะรายการของคลัง ไม่ลบยอดขาย
// ไม่มีสถานะ / ยังไม่พิมพ์ใบปะหน้า (รอเชื่อมขนส่ง) · พิมพ์ได้แค่รายการเตรียมสินค้า
(function () {
  const normPh = p => { let d = String(p == null ? '' : p).replace(/\D/g, ''); if (d.length === 11 && d.startsWith('66')) d = '0' + d.slice(2); else if (d.length === 9 && /^[2-9]/.test(d)) d = '0' + d; return d || (p == null ? p : String(p)); };   // (2026-12-02) เบอร์โทรแบบเดียว (ไฟล์ Excel ชอบตัด 0 นำหน้า)
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const num = v => Number(v || 0).toLocaleString('en-US');
  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const DB = () => Auth.client;
  const netErr = e => !!e && (e.name === 'TypeError' || /Failed to fetch|NetworkError|network error|ERR_NETWORK|ERR_FAILED|Load failed/i.test(String(e.message || e)));
  async function withRetry(fn, n = 4) { let last; for (let a = 0; a <= n; a++) { try { return await fn(); } catch (e) { last = e; if (!netErr(e) || a === n) throw e; await new Promise(r => setTimeout(r, 700 * 2 ** a + Math.random() * 300)); } } throw last; }
  const F = { day: null, data: null, names: {}, busy: false, cache: {} };

  // ───── ลอกจาก upload.html (ช่อง Facebook เท่านั้น) ─────
  const KW = {
    order_id: ['เลขที่คำสั่งซื้อ', 'หมายเลขคำสั่งซื้อ', 'order id', 'orderid', 'order_id', 'ordernumber'],
    date: ['createtime', 'created time', 'วันที่สั่งซื้อ', 'วันที่', 'date'],
    sub_channel: ['ชื่อช่องทางการขาย', 'sub_channel', 'channel'],
    customer_name: ['ลูกค้า', 'ชื่อ', 'customer', 'ชื่อผู้รับ', 'recipient'],
    phone: ['หมายเลขโทรศัพท์', 'เบอร์โทร1', 'เบอร์โทร', 'phone'],
    province: ['จังหวัด', 'province', 'billingaddr3'],
    district: ['เขต/ อำเภอ', 'อำเภอ', 'เขต', 'district', 'billingaddr4'],
    postcode: ['รหัสไปรษณีย์', 'postcode', 'zipcode'],
    payment_method: ['payment method', 'การชำระเงิน', 'paymethod', 'payment'],
    sku_promotion: ['เลขอ้างอิง sku (sku reference no.)', 'รหัสสินค้า (sku) (จำนวน)', 'seller sku', 'รหัสสินค้า', 'sku', 'sellersku', 'เลขอ้างอิง sku'],
    delivery_date: ['วันที่จัดส่ง', 'delivery date', 'ship date', 'shipdate'],
    sales_admin: ['พนักงานขาย', 'sales person', 'salesperson'],
    rev_subtotal: ['ยอดรวมสินค้า', 'ยอดรวมคำสั่งซื้อ'],
    rev_discount: ['ส่วนลดท้ายบิล', 'ส่วนลดบิล'],
    rev_shipping: ['ค่าส่ง', 'ค่าขนส่ง', 'shipping'],
  };
  const REQUIRED = ['order_id', 'date', 'sku_promotion', 'rev_subtotal'];
  const LABEL = { order_id: 'เลขที่คำสั่งซื้อ', date: 'วันที่สั่งซื้อ', sku_promotion: 'รหัสสินค้า', rev_subtotal: 'ยอดรวมสินค้า' };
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
  function tfFB(raw, m) { if (!raw) return ''; return mergeSkus(raw.split(',').map(s => s.trim()).map(p => { const x = p.match(/^(.+?)\s*\((\d+)\)$/); return x ? { sku: normPair(x[1], m), qty: parseInt(x[2]) } : null; }).filter(Boolean)); }
  const numOf = (mp, row, k) => { if (!mp[k]) return 0; const v = row[mp[k]]; return v === null || v === undefined || v === '' ? 0 : (parseFloat(String(v).replace(/,/g, '')) || 0); };
  const calcRevenue = (mp, row) => numOf(mp, row, 'rev_subtotal') - numOf(mp, row, 'rev_discount') + numOf(mp, row, 'rev_shipping');   // Facebook: ยอดรวมสินค้า − ส่วนลดท้ายบิล + ค่าขนส่ง
  const normSalesAdmin = s => { s = String(s ?? '').trim(); if (!s || s === '-') return null; return /^admin/i.test(s) ? s.replace(/\s*-\s*/g, ' - ') : s; };
  const PROVINCE_MAP = { 'Bangkok':'กรุงเทพมหานคร','กรุงเทพฯ':'กรุงเทพมหานคร','กทม':'กรุงเทพมหานคร','กทม.':'กรุงเทพมหานคร','Nonthaburi':'นนทบุรี','Pathum Thani':'ปทุมธานี','Pathumthani':'ปทุมธานี','Samut Prakan':'สมุทรปราการ','Samutprakarn':'สมุทรปราการ','Samut Sakhon':'สมุทรสาคร','Samut Songkhram':'สมุทรสงคราม','Nakhon Pathom':'นครปฐม','Suphan Buri':'สุพรรณบุรี','Suphanburi':'สุพรรณบุรี','Kanchanaburi':'กาญจนบุรี','Ratchaburi':'ราชบุรี','Phetchaburi':'เพชรบุรี','Prachuap Khiri Khan':'ประจวบคีรีขันธ์','Ang Thong':'อ่างทอง','Sing Buri':'สิงห์บุรี','Lopburi':'ลพบุรี','Lop Buri':'ลพบุรี','Saraburi':'สระบุรี','Ayutthaya':'พระนครศรีอยุธยา','Phra Nakhon Si Ayutthaya':'พระนครศรีอยุธยา','Nakhon Nayok':'นครนายก','Chachoengsao':'ฉะเชิงเทรา','Prachin Buri':'ปราจีนบุรี','Sa Kaeo':'สระแก้ว','Chon Buri':'ชลบุรี','Chonburi':'ชลบุรี','Rayong':'ระยอง','Chanthaburi':'จันทบุรี','Trat':'ตราด','Chiang Mai':'เชียงใหม่','Chiangmai':'เชียงใหม่','Chiang Rai':'เชียงราย','Chiangrai':'เชียงราย','Lamphun':'ลำพูน','Lampang':'ลำปาง','Phrae':'แพร่','Nan':'น่าน','Phayao':'พะเยา','Mae Hong Son':'แม่ฮ่องสอน','Uttaradit':'อุตรดิตถ์','Sukhothai':'สุโขทัย','Phitsanulok':'พิษณุโลก','Phichit':'พิจิตร','Kamphaeng Phet':'กำแพงเพชร','Nakhon Sawan':'นครสวรรค์','Uthai Thani':'อุทัยธานี','Chainat':'ชัยนาท','Tak':'ตาก','Nakhon Ratchasima':'นครราชสีมา','Buriram':'บุรีรัมย์','Buri Ram':'บุรีรัมย์','Surin':'สุรินทร์','Si Sa Ket':'ศรีสะเกษ','Sisaket':'ศรีสะเกษ','Ubon Ratchathani':'อุบลราชธานี','Yasothon':'ยโสธร','Chaiyaphum':'ชัยภูมิ','Amnat Charoen':'อำนาจเจริญ','Mukdahan':'มุกดาหาร','Nakhon Phanom':'นครพนม','Sakon Nakhon':'สกลนคร','Kalasin':'กาฬสินธุ์','Maha Sarakham':'มหาสารคาม','Roi Et':'ร้อยเอ็ด','Khon Kaen':'ขอนแก่น','Udon Thani':'อุดรธานี','Loei':'เลย','Nong Khai':'หนองคาย','Nong Bua Lam Phu':'หนองบัวลำภู','Bueng Kan':'บึงกาฬ','Chumphon':'ชุมพร','Surat Thani':'สุราษฎร์ธานี','Nakhon Si Thammarat':'นครศรีธรรมราช','Phatthalung':'พัทลุง','Songkhla':'สงขลา','Satun':'สตูล','Trang':'ตรัง','Krabi':'กระบี่','Phang Nga':'พังงา','Phuket':'ภูเก็ต','Ranong':'ระนอง','Pattani':'ปัตตานี','Yala':'ยะลา','Narathiwat':'นราธิวาส' };
  function normalizeProvince(v) { if (!v) return ''; let s = String(v).trim(); if (s.includes('/')) s = s.split('/')[0].trim(); s = s.replace(/^จังหวัด/, '').trim(); return PROVINCE_MAP[s] || s; }
  function normalizeDistrict(v) { if (!v) return ''; let s = String(v).trim(); if (s.includes('/')) s = s.split('/')[0].trim(); return s; }
  async function processRows(rows, mp, prods) {
    const skuMap = buildSkuMap(prods);
    const { data: chs } = await DB().from('channels').select('sub_channel,channel');
    const chMap = {}; (chs || []).forEach(c => { chMap[c.sub_channel] = c.channel; });
    const newSubs = new Set();
    const raw = rows.map(row => {
      const g = k => mp[k] ? row[mp[k]] : null, gs = k => { const v = g(k); return v !== null && v !== undefined ? String(v).trim() : ''; };
      const date = parseDate(g('date')), sub = gs('sub_channel'), rawSku = gs('sku_promotion');
      if (sub && !chMap[sub]) newSubs.add(sub);
      const revenueRaw = (() => { const v = mp.rev_subtotal ? row[mp.rev_subtotal] : null; return v ? parseFloat(String(v).replace(/,/g, '')) || 0 : 0; })();
      return { order_id: gs('order_id'), date, created_at_precise: parseDateTime(g('date')), channel: chMap[sub] || 'Facebook', sub_channel: sub || 'Facebook', sku_promotion_part: tfFB(rawSku, skuMap), sku_promotion_raw: rawSku,
        revenue: calcRevenue(mp, row), revenue_raw: revenueRaw, province: normalizeProvince(gs('province')), district: normalizeDistrict(gs('district')), postcode: gs('postcode'), customer_name: gs('customer_name'), phone: normPh(gs('phone')),
        payment_method: gs('payment_method'), delivery_date: mp.delivery_date ? parseDate(g('delivery_date')) : null, sales_admin: mp.sales_admin ? normSalesAdmin(gs('sales_admin')) : null, _t: parseDateTime(g('date')) };
    }).filter(r => r.order_id && r.date);
    const G = new Map();
    raw.forEach(r => {
      if (!G.has(r.order_id)) G.set(r.order_id, { ...r, _sk: [r.sku_promotion_part], _rw: [r.sku_promotion_raw], _rev: r.revenue, _revRaw: r.revenue_raw });
      else { const g = G.get(r.order_id); if (r.sku_promotion_part) g._sk.push(r.sku_promotion_part); if (r.sku_promotion_raw) g._rw.push(r.sku_promotion_raw); g._rev += r.revenue; g._revRaw += r.revenue_raw; }
    });
    const out = [...G.values()].map(g => {
      const all = []; g._sk.filter(Boolean).forEach(part => part.split('+').forEach(p => { const m = p.match(/^(.+?)x(\d+)$/i); if (m) all.push({ sku: m[1], qty: parseInt(m[2]) }); }));
      const comp = mergeSkus(all), ps = promoParentStr(comp), cs = promoChildStr(comp);
      return { order_id: g.order_id, date: g.date, created_at_precise: g.created_at_precise || null, channel: g.channel, sub_channel: g.sub_channel, sku_promotion: ps, sku_promotion_child: cs && cs !== ps ? cs : null,
        sku_promotion_raw: g._rw.join(' | '), revenue: Math.round(g._rev * 100) / 100, revenue_raw: Math.round(g._revRaw * 100) / 100, province: g.province, district: g.district, postcode: g.postcode, customer_name: g.customer_name, phone: g.phone,
        payment_method: g.payment_method, delivery_date: g.delivery_date || null, sales_admin: g.sales_admin || null, cancel_return_type: null, settled: true, settled_date: g.date, _child: cs, _t: g._t };   // _child = สินค้าที่ต้องหยิบ (รหัสลูก) · ใช้กับรายการคลังเท่านั้น
    });
    return { orders: out, newSubs: [...newSubs] };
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
        rows.push({ date: o.date, channel: o.channel, sub_channel: o.sub_channel, order_id: o.order_id, parent_sku: t.parent, child_sku: t.child, product_name: nm[t.parent] || t.parent, qty: t.qty, revenue_share: Math.round(a * 100) / 100, settled_date: o.settled_date, settled: o.settled ? 'True' : 'False' });
      });
    }
    if (!rows.length) return 0;
    const ids = [...new Set(orders.map(o => o.order_id))];
    for (let i = 0; i < ids.length; i += 200) { const { error } = await withRetry(() => DB().from('sku_revenue').delete().in('order_id', ids.slice(i, i + 200))); if (error) throw error; }
    for (let i = 0; i < rows.length; i += 500) { const { error } = await withRetry(() => DB().from('sku_revenue').insert(rows.slice(i, i + 500))); if (error) throw error; }
    return rows.length;
  }
  // จับคู่ Promotion (base_promotion / upsell_items) — ลอกจาก upload.html matchPromotionsForOrders
  function parseSkuMap(str) { const map = {}; if (!str) return map; String(str).split('+').forEach(part => { const m = part.trim().match(/^(.+?)x(\d+)$/i); if (m) map[m[1]] = (map[m[1]] || 0) + parseInt(m[2]); }); return map; }
  const mapComplexity = map => Object.values(map).reduce((a, b) => a + b, 0);
  function isSubsetMap(p, o) { for (const [s, q] of Object.entries(p)) { if (!o[s] || o[s] < q) return false; } return true; }
  function subtractMap(o, p) { const r = { ...o }; for (const [s, q] of Object.entries(p)) { r[s] = (r[s] || 0) - q; if (r[s] <= 0) delete r[s]; } return r; }
  const mapToSkuString = map => Object.entries(map).sort(([a], [b]) => a.localeCompare(b)).map(([s, q]) => s + 'x' + q).join('+');
  async function matchPromotions(orders) {
    const { data } = await DB().from('promotions').select('promo_id, sku_promotion').eq('status', 'active');
    const promos = (data || []).map(p => ({ sku_promotion: p.sku_promotion, map: parseSkuMap(p.sku_promotion) })).filter(p => Object.keys(p.map).length > 0);
    const ups = [];
    for (const o of orders) {
      const om = parseSkuMap(o.sku_promotion); if (!Object.keys(om).length) continue;
      let best = null, bc = -1;
      for (const p of promos) if (isSubsetMap(p.map, om)) { const c = mapComplexity(p.map); if (c > bc) { bc = c; best = p; } }
      if (best) { const rem = subtractMap(om, best.map); ups.push({ order_id: o.order_id, base_promotion: best.sku_promotion, upsell_items: Object.keys(rem).length ? mapToSkuString(rem) : null }); }
      else ups.push({ order_id: o.order_id, base_promotion: 'พฤติกรรมการซื้อจริง', upsell_items: null });
    }
    for (let i = 0; i < ups.length; i += 20) {
      await Promise.all(ups.slice(i, i + 20).map(async u => {
        try { const { error } = await withRetry(() => DB().from('orders').update({ base_promotion: u.base_promotion, upsell_items: u.upsell_items }).eq('order_id', u.order_id)); if (error) console.error('match update failed', u.order_id, error); }
        catch (e) { console.error('match update failed (network)', u.order_id, e); }
      }));
    }
  }
  // ───── จบส่วนที่ลอกจาก upload.html ─────
  // (2026-12-01) คอลัมน์ขนส่งในไฟล์ (คลังเท่านั้น) — ข้ามคอลัมน์ค่าขนส่ง / เลขพัสดุ / วันที่
  function carCol(headers, kws) {
    const ok = h => !/ค่า|fee|เลข|number|no\.|วันที่|date|time|ประเภท|type/i.test(h);
    for (const kw of kws) { const ex = headers.find(h => h.toLowerCase().trim() === kw.toLowerCase() && ok(h)); if (ex) return ex; }
    for (const kw of kws) { const pt = headers.find(h => h.toLowerCase().includes(kw.toLowerCase()) && ok(h)); if (pt) return pt; }
    return null;
  }
  // เพจที่ไม่ใช่ยอดขาย (เคลม / รีวิว / ตัวแทน / Modern Trade / ภายใน) — ตาราง excluded_fb_subchannels ชุดเดียวกับ Dashboard · ยังตัดสต็อกจริง
  async function nonSale() { if (F.ns) return F.ns; const { data, error } = await DB().from('excluded_fb_subchannels').select('sub_channel,reason'); if (error) throw new Error(error.message); F.ns = {}; (data || []).forEach(r => { F.ns[r.sub_channel] = r.reason || 'ไม่ใช่ยอดขาย'; }); return F.ns; }


  async function products() {
    if (F.prods) return F.prods;
    const all = [];
    for (let f = 0; ; f += 1000) { const { data, error } = await DB().from('products').select('child_sku,parent_sku,product_name,product_name_child,rsp').range(f, f + 999); if (error) throw error; all.push(...(data || [])); if (!data || data.length < 1000) break; }
    all.forEach(p => { if (p.child_sku) F.names[String(p.child_sku).toUpperCase()] = p.product_name_child || p.product_name || ''; if (p.parent_sku && !F.names[String(p.parent_sku).toUpperCase()]) F.names[String(p.parent_sku).toUpperCase()] = p.product_name || ''; });
    return (F.prods = all);
  }
  function splitSku(s) { const out = []; String(s || '').split('+').forEach(p => { p = p.trim(); if (!p) return; const m = p.match(/^(.*?)\s*[xX×]\s*(\d+)$/); out.push(m && m[1] ? { code: m[1].trim().toUpperCase(), qty: Number(m[2]) } : { code: p.toUpperCase(), qty: 1 }); }); return out; }
  const qtyOf = s => splitSku(s).reduce((x, p) => x + p.qty, 0);

  // ───── อัปไฟล์ (เลือกได้หลายไฟล์พร้อมกัน) ─────
  async function upload(files) {
    if (F.busy || !files.length) return; F.busy = true;
    const day = $('upDate').value || ymd(new Date());
    const st = $('fbUpSt'); st.textContent = 'กำลังอ่านไฟล์ Facebook…'; st.className = 'wh-sub';
    const fname = files.length > 1 ? `${files.length} files: ${files.map(f => f.name).join(', ')}` : (files[0].name || null);
    try {
      const [res, prods] = await Promise.all([Promise.all(files.map(readExcel)), products()]);
      const headers = res[0].headers;
      // หลายไฟล์ที่มีออเดอร์ซ้ำกัน (ไฟล์สะสม) → ใช้แถวของไฟล์ที่เลือกทีหลังเท่านั้น กันยอดขาย / จำนวนชิ้นนับ 2 เท่า
      const idCol = autoMatch(KW.order_id, headers), lastOf = {};
      res.forEach((r, i) => r.rows.forEach(row => { const id = idCol ? String(row[idCol] ?? '').trim() : ''; if (id) lastOf[id] = i; }));
      const rows = res.flatMap((r, i) => r.rows.filter(row => { const id = idCol ? String(row[idCol] ?? '').trim() : ''; return !id || lastOf[id] === i; }));
      const mp = {}; Object.entries(KW).forEach(([k, kws]) => { const h = autoMatch(kws, headers); if (h) mp[k] = h; });
      const miss = REQUIRED.filter(k => !mp[k]);
      if (miss.length) throw new Error('ไฟล์นี้ไม่มีคอลัมน์ ' + miss.map(k => LABEL[k]).join(', ') + ' — ใช้ไฟล์ Export Orders ของ Facebook');
      // เทียบยอดที่คำนวณกับคอลัมน์ "รวมทั้งสิ้น" (ลอกจาก upload.html) — กันจับคอลัมน์ผิดแล้วยอดขายเพี้ยน
      const totalCol = headers.find(h => String(h).trim() === 'รวมทั้งสิ้น');
      let bad = 0, badDiff = 0;
      if (totalCol) rows.forEach(r => { const v = r[totalCol]; if (v === null || v === undefined || v === '') return; const d = calcRevenue(mp, r) - (parseFloat(String(v).replace(/,/g, '')) || 0); if (Math.abs(d) > 1) { bad++; badDiff += d; } });
      const { orders, newSubs } = await processRows(rows, mp, prods);
      // (2027-01-01) บิลจากแชท (FBC-) เข้าคลังและยอดขายเองแล้ว → ไม่รับจากไฟล์ กันสถานะ / วันที่ตัดสต็อกซ้อนกัน
      let nChat = 0; if (window.WHC) { await WHC.load(); if (WHC.on) { const k = orders.filter(o => !/^FBC-/i.test(o.order_id)); nChat = orders.length - k.length; orders.splice(0, orders.length, ...k); } }
      if (!orders.length) throw new Error(nChat ? 'ไฟล์นี้มีแต่บิลจากแชท ซึ่งเข้ารายการคลังเองแล้ว ไม่ต้อง Upload' : 'ไม่พบออเดอร์ในไฟล์');
      const items = orders.reduce((a, o) => a + qtyOf(o._child), 0);
      // ออเดอร์ที่อยู่ในรายการคลังของวันอื่นแล้ว → ไม่ใส่ซ้ำในวันนี้ (ยอดขายยังอัปเดตตามปกติ)
      let seen = {}; try { seen = (await Auth.rpc('wh_fb_seen', { p_date: day, p_ids: orders.map(o => o.order_id) })) || {}; } catch (e) { seen = {}; }
      const nSeen = orders.filter(o => seen[o.order_id]).length;
      const known = new Set(((await get(day, true).catch(() => null))?.orders || []).map(o => o.id)), dup = orders.filter(o => known.has(o.order_id)).length;
      const ok = await uiConfirm('อัปไฟล์ Facebook', { text: `วันที่ส่ง ${day} · ${files.length} ไฟล์ · ${num(orders.length)} ออเดอร์ · ${num(items)} ชิ้น`
        + (nChat ? `\n${num(nChat)} บิลจากแชทเข้ารายการคลังเองแล้ว จะข้ามในไฟล์นี้` : '')
        + (dup ? `\n${num(dup)} ออเดอร์มีในรายการวันนี้แล้ว จะใช้ข้อมูลจากไฟล์นี้แทน (ไม่นับซ้ำ)` : '')
        + (nSeen ? `\n${num(nSeen)} ออเดอร์อยู่ในรายการคลังของวันอื่นแล้ว จะไม่ใส่ในวันนี้ซ้ำ` : '')
        + (bad ? `\n⚠ ${num(bad)} แถวยอดไม่เท่าคอลัมน์ "รวมทั้งสิ้น" (ต่างรวม ${num(Math.round(badDiff))}) — ถ้าไม่แน่ใจให้กดยกเลิกแล้วแจ้งผู้ดูแลระบบ` : '')
        + '\nไฟล์นี้เข้ายอดขาย Facebook ด้วย (ไม่ต้องอัปซ้ำตอนเย็น)', ok: 'อัปไฟล์', tone: bad ? 'bad' : 'pri' });
      if (!ok) { st.textContent = ''; return; }
      st.textContent = 'กำลังบันทึก Facebook…';
      const up = orders.map(o => { const r = { ...o }; delete r._child; delete r._t; ['province', 'district', 'postcode', 'customer_name', 'phone', 'payment_method', 'delivery_date', 'sales_admin'].forEach(k => { if (!mp[k]) delete r[k]; }); return r; });
      for (let i = 0; i < up.length; i += 500) { const { error } = await withRetry(() => DB().from('orders').upsert(up.slice(i, i + 500), { onConflict: 'order_id' })); if (error) throw error; }
      if (newSubs.length) await DB().from('channels').upsert(newSubs.map(s => ({ sub_channel: s, channel: 'Facebook' })), { onConflict: 'sub_channel' });
      const skuRows = await calcSkuRevenue(orders, prods);
      st.textContent = 'กำลังจับคู่ Promotion…';
      await matchPromotions(orders);
      const okT = t => !!t && !/Z$/.test(t) && !isNaN(new Date(t)) && new Date(t).getDate() === Number(t.slice(8, 10));   // วันที่ผิด (เช่น 31/02) ไม่ส่งไป กันคำสั่งบันทึกพัง
      const cc = carCol(headers, ['ขนส่ง', 'บริษัทขนส่ง', 'ผู้ให้บริการขนส่ง', 'ช่องทางจัดส่ง', 'วิธีจัดส่ง', 'courier', 'carrier', 'shipping provider']), carOf = {};
      if (cc) rows.forEach(r => { const id = String(r[mp.order_id] ?? '').trim(), v = String(r[cc] ?? '').trim(); if (id && v && v !== '-' && !carOf[id]) carOf[id] = v; });
      // (2026-12-02) เลขพัสดุ + สถานะคำสั่งซื้อ (สำเร็จ = รับเอง / Lalamove ไม่ผ่านขนส่ง)
      const hx = n => headers.find(h => String(h).trim() === n), tc = hx('หมายเลขพัสดุ'), sc = hx('สถานะคำสั่งซื้อ'), trkOf = {}, stOf = {};
      rows.forEach(r => { const id = String(r[mp.order_id] ?? '').trim(); if (!id) return; const t = tc ? String(r[tc] ?? '').trim() : '', s = sc ? String(r[sc] ?? '').trim() : ''; if (t && t !== '-' && !trkOf[id]) trkOf[id] = t; if (s && s !== '-' && !stOf[id]) stOf[id] = s; });
      const whRows = orders.filter(o => o._child && !seen[o.order_id]).map(o => ({ order_id: o.order_id, page: o.sub_channel, carrier: carOf[o.order_id] || '', tracking: trkOf[o.order_id] || '', status: stOf[o.order_id] || '', order_time: okT(o._t) ? o._t : '', sku: o._child, qty: qtyOf(o._child) }));
      const r = await Auth.rpc('wh_fb_put', { p_date: day, p_rows: whRows, p_file: fname });
      const rev = orders.reduce((a, o) => a + (o.revenue || 0), 0);
      try { await DB().from('upload_logs').insert({ upload_type: 'order', channel: 'Facebook', sub_channel: orders[0]?.sub_channel || null, file_name: fname, total_rows: orders.length, success_count: orders.length, not_matched_count: null, total_revenue: rev, status: 'success' }); } catch (e) { /* บันทึกประวัติไม่ได้ ไม่กระทบข้อมูล */ }
      st.textContent = `อัป Facebook แล้ว · ${num(r && r.n)} ออเดอร์เข้ารายการคลัง · ${num(skuRows)} แถวยอดขายราย SKU`; st.className = 'wh-sub ok';
      delete F.cache[day]; await load(true);
    } catch (e) {
      st.textContent = 'อัปไม่สำเร็จ: ' + e.message; st.className = 'wh-sub bad';
      try { await DB().from('upload_logs').insert({ upload_type: 'order', channel: 'Facebook', sub_channel: null, file_name: fname, total_rows: 0, success_count: 0, status: 'error', error_message: e.message }); } catch (e2) { /* */ }
    } finally { F.busy = false; }
  }

  // ───── โหลด / แสดง (เมนู Upload) ─────
  async function get(day, force) {
    const c = F.cache[day];
    if (!force && c && Date.now() - c.got < 60000) return c.j;
    const j = await Auth.rpc('wh_fb_get', { p_date: day });
    F.cache[day] = { j, got: Date.now() };
    return j;
  }
  async function load(force) {
    const day = $('upDate').value || ymd(new Date()); F.day = day;
    try {
      const j = await get(day, force);
      if (F.day !== day) return;
      F.data = j; render();
    } catch (e) { F.data = null; $('fbUpSt').textContent = 'โหลดข้อมูล Facebook ไม่ได้: ' + e.message; $('fbUpSt').className = 'wh-sub bad'; }
    if (window.LZ && LZ.drawLog) LZ.drawLog();   // ประวัติการ Upload รวมทุก Platform
    if (force && typeof window.whAfterLz === 'function') window.whAfterLz('facebook');   // เฉพาะหลังอัป / ลบ / กดค้นหา
  }
  const fmtT = v => { if (!v) return '—'; const d = new Date(String(v).replace(' ', 'T')); return isNaN(d) ? '—' : `${d.getDate()}/${d.getMonth() + 1} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  function render() {
    const j = F.data || { orders: [], log: [] }, all = j.orders || [], os = all.filter(o => o.b != null || !/^FBC-/.test(o.id));   // บิลจากแชทที่ส่งออกไฟล์ Flash แล้ว (ไม่มีเลขไฟล์) ไม่นับเป็นไฟล์ที่ Upload
    const q = os.reduce((a, o) => a + (o.qty || 0), 0), pages = new Set(os.map(o => o.page || 'Facebook')).size;
    const files = (j.log || []).filter(r => r.action === 'upload' && !r.removed);
    $('fbSum').innerHTML = os.length ? `<b>${num(os.length)}</b> ออเดอร์ · <b>${num(q)}</b> ชิ้น · ${num(pages)} เพจ<div class="wh-sub">อัป ${num(files.length)} ไฟล์ · ล่าสุด ${fmtT(files[0] && files[0].at)}</div>` : '<span class="lz-none">ยังไม่อัปไฟล์ของวันนี้</span>';
    $('fbTile').classList.toggle('done', !!os.length);
    $('fbBtn').classList.toggle('pri', !os.length); $('fbBtn').querySelector('span').textContent = os.length ? 'Upload เพิ่ม' : 'Upload';
  }
  async function del(id) {
    if (F.busy) return;
    const r = ((F.data || {}).log || []).find(x => String(x.id) === String(id)); if (!r) return;
    const ok = await uiConfirm('ลบไฟล์ Facebook', { text: `${r.file || 'ไฟล์นี้'} · ${num(r.live)} ออเดอร์\nลบออกจากเมนูคำสั่งซื้อ / สต็อกวันนี้ / สรุปการจัดส่ง\nออเดอร์ที่อยู่ในไฟล์อื่นของวันนี้ด้วยจะยังอยู่ · ยอดขายที่เข้าไปแล้วไม่ถูกลบ`, ok: 'ลบ', tone: 'bad' });
    if (!ok) return;
    F.busy = true; const st = $('fbUpSt');
    try { const n = await Auth.rpc('wh_fb_del', { p_batch: Number(id) }); st.textContent = `ลบไฟล์แล้ว · ${num(n)} ออเดอร์`; st.className = 'wh-sub ok'; delete F.cache[F.day]; await load(true); }
    catch (e) { st.textContent = 'ลบไม่สำเร็จ: ' + e.message; st.className = 'wh-sub bad'; }
    finally { F.busy = false; }
  }
  function bind() {
    $('upBtn').addEventListener('click', () => load(true));
    $('fbFile').addEventListener('change', e => { const files = [...e.target.files]; e.target.value = ''; upload(files); });
  }
  const tsec = v => { if (!v) return 0; const d = new Date(String(v).replace(' ', 'T')); return isNaN(d) ? 0 : Math.floor(d.getTime() / 1000); };
  // ประวัติสำหรับตารางประวัติการ Upload (รวมกับ Lazada)
  const log = () => ((F.data || {}).log || []).map(r => ({ id: r.id, at: r.at, shop: 'Facebook', action: r.action, file: r.file, n: r.n, q: r.q, by: r.by, removed: r.removed, live: r.live }));
  // เมนูคำสั่งซื้อ (Platform: Facebook) · shop = ชื่อเพจ
  // (2026-12-14) pay = การชำระเงินตามไฟล์ที่อัป (orders.payment_method · ไฟล์เดียวกันเข้ายอดขาย): cod = เก็บเงินปลายทาง · tr = โอนเงิน · '' = ไม่มีข้อมูล
  //   ns = เพจที่ไม่ใช่เพจขาย (excluded_fb_subchannels) → หัวใบหยิบใช้ชื่อเพจ
  const payOf = v => { v = String(v || ''); return /ปลายทาง|cod/i.test(v) ? 'cod' : v ? 'tr' : ''; };
  async function payMap(ids) {
    const m = {}; ids = [...new Set(ids)];
    for (let i = 0; i < ids.length; i += 200) { const { data, error } = await DB().from('orders').select('order_id,payment_method,customer_name,phone').in('order_id', ids.slice(i, i + 200)); if (error) throw new Error(error.message); (data || []).forEach(r => { m[r.order_id] = r; }); }
    return m;
  }
  async function orders(d, force) {
    const [j, ns] = await Promise.all([get(d, force), nonSale().catch(() => ({})), products()]);
    const pm = await payMap((j.orders || []).map(o => o.id)).catch(() => ({}));   // ดึงไม่ได้ = ยังแสดงรายการ (ตัวกรอง COD / โอนเงินไม่มีผล)
    return { names: { ...F.names }, orders: (j.orders || []).map(o => { const r = pm[o.id] || {}, pay = payOf(r.payment_method); return { id: o.id, shop: o.page || 'Facebook', st: 'AWAITING_SHIPMENT', t: tsec(o.t), carrier: carFix(o.car) || 'Facebook (ไม่ระบุขนส่ง)', tracking: o.trk || '', pay, cod: pay === 'cod', name: r.customer_name || '', phone: r.phone || '', ns: ns[o.page] || '', lines: [{ sku: o.sku, pname: o.page || 'Facebook' }] }; }) };
  }
  // หน้าสต็อกวันนี้ / สรุปการจัดส่ง
  const carFix = c => /thailand\s*post/i.test(String(c || '')) ? 'ส่งเอง' : c;   // (2026-12-02) Facebook: Thailand Post = ส่งเอง (คลังส่งเอง)
  async function day(d) { const [j, ns] = await Promise.all([get(d), nonSale().catch(() => ({}))]); return (j.orders || []).map(o => ({ id: o.id, shop: o.page || 'Facebook', car: carFix(o.car) || '', ns: ns[o.page] || '', st2: o.st || '', st: '', lines: [{ sku: o.sku }] })); }   // ns = เพจที่ไม่ใช่ยอดขาย (เหตุผล)
  window.FBW = { del, show: () => { if (!F.bound) { bind(); F.bound = true; } load(false); }, day, orders, log };
})();
