// fsup.js (2026-12-08) — หน้า Warehouse: Upload ไฟล์ออเดอร์ของแบรนด์ Fasai (TikTok / Shopee) + Platform ฝั่ง Fasai ในเมนูออเดอร์วันนี้
// น้องคลังอัปไฟล์ export ออเดอร์จาก Seller Center ของร้าน Fasai → ตัดสต๊อกที่เดียวกับ Deesay (ไม่เข้ายอดขาย Dashboard)
//   wh_fs_put(วันที่ส่ง, Platform, รายการ, ชื่อไฟล์) → อัปได้หลายรอบต่อวัน ไฟล์ใหม่บวกเพิ่ม · ออเดอร์ซ้ำวันเดียวกัน = ใช้ไฟล์ล่าสุด · อยู่ในวันอื่นแล้ว = ไม่นับซ้ำ
//   ยอดออกเก็บที่ wh_stock_out_order (location 'Fasai') ทันทีหลังอัป / ลบ — ย้อนหลังกี่วันก็ได้
//   ไม่นับแถวที่ยกเลิก · Line OA / Facebook ของ Fasai มากับไฟล์ Facebook ของ Deesay อยู่แล้ว (ไม่ต้องอัปที่นี่)
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const num = v => Number(v || 0).toLocaleString('en-US');
  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const p2 = n => String(n).padStart(2, '0');
  const X = { data: null, day: null, cache: {}, busy: false, bound: false, names: {}, skus: null };
  const PLAT = { tiktok: 'TikTok', shopee: 'Shopee' };
  const LOGO = p => `<span class="lz-logo ${p === 'tiktok' ? 'tt' : 'shp'}">${PLAT[p]}</span>`;

  // ───── รูปแบบไฟล์ของแต่ละ Platform (หัวคอลัมน์ตามไฟล์ export จาก Seller Center) ─────
  const COLS = {
    tiktok: { id: ['Order ID'], st: ['Order Status'], sku: ['Seller SKU'], qty: ['Quantity'], t: ['Created Time'], trk: ['Tracking ID'], car: ['Shipping Provider Name'], pname: ['Product Name'] },
    shopee: { id: ['หมายเลขคำสั่งซื้อ'], st: ['สถานะการสั่งซื้อ'], sku: ['เลขอ้างอิง SKU (SKU Reference No.)', 'เลขอ้างอิง SKU'], psku: ['เลขอ้างอิง Parent SKU'], qty: ['จำนวน'], t: ['วันที่ทำการสั่งซื้อ'], trk: ['*หมายเลขติดตามพัสดุ', 'หมายเลขติดตามพัสดุ'], car: ['ตัวเลือกการจัดส่ง'], pname: ['ชื่อสินค้า'] },
  };
  const NEED = ['id', 'sku', 'qty'];
  const colOf = (headers, names) => { for (const n of names || []) { const h = headers.find(x => String(x).trim().toLowerCase() === n.toLowerCase()); if (h) return h; } return null; };

  function readExcel(file) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = e => {
        try {
          const wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array', cellDates: true });
          const ws = wb.Sheets[wb.SheetNames[0]];
          const json = XLSX.utils.sheet_to_json(ws, { defval: '', raw: false });
          if (!json.length) throw new Error('ไฟล์ว่างเปล่า');
          res({ headers: Object.keys(json[0]), rows: json });
        } catch (err) { rej(err); }
      };
      r.onerror = () => rej(new Error('อ่านไฟล์ไม่ได้'));
      r.readAsArrayBuffer(file);
    });
  }
  // เวลา: TikTok "08/12/2026 02:41:02" (วัน/เดือน/ปี) · Shopee "2026-12-01 20:59"
  function toTs(v) {
    const s = String(v || '').trim(); let m;
    if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?/))) return `${m[3]}-${p2(m[2])}-${p2(m[1])}T${p2(m[4])}:${m[5]}:${m[6] || '00'}`;
    if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?/))) return `${m[1]}-${m[2]}-${m[3]}T${p2(m[4])}:${m[5]}:${m[6] || '00'}`;
    return '';
  }
  function splitSku(s) { const out = []; String(s || '').split('+').forEach(p => { p = p.trim(); if (!p) return; const m = p.match(/^(.*?)\s*[xX×]\s*(\d+)$/); out.push(m && m[1] ? { code: m[1].trim().toUpperCase(), qty: Number(m[2]) } : { code: p.toUpperCase(), qty: 1 }); }); return out; }
  const skuStr = parts => Object.keys(parts).sort().map(k => `${k}x${parts[k]}`).join('+');
  async function skuSet() {
    if (X.skus) return X.skus;
    const all = [];
    for (let f = 0; ; f += 1000) { const { data, error } = await Auth.client.from('products').select('child_sku,product_name,product_name_child').range(f, f + 999); if (error) throw new Error(error.message); all.push(...(data || [])); if (!data || data.length < 1000) break; }
    all.forEach(p => { if (p.child_sku) X.names[String(p.child_sku).toUpperCase()] = p.product_name_child || p.product_name || ''; });
    return (X.skus = new Set(all.filter(p => p.child_sku).map(p => String(p.child_sku).toUpperCase())));
  }
  // แถวในไฟล์ → ออเดอร์ (รวมหลายแถวของออเดอร์เดียว · ไม่นับที่ยกเลิก)
  function toOrders(plat, res) {
    const c = COLS[plat], h = {}; Object.keys(c).forEach(k => { h[k] = colOf(res.headers, c[k]); });
    const miss = NEED.filter(k => !h[k]);
    if (miss.length) {
      const other = plat === 'tiktok' ? 'shopee' : 'tiktok';
      if (NEED.every(k => colOf(res.headers, COLS[other][k]))) throw new Error(`ไฟล์นี้เป็นไฟล์ ${PLAT[other]} — กด Upload ที่ช่อง ${PLAT[other]} Fasai`);
      throw new Error(`ไฟล์นี้ไม่ใช่ไฟล์ออเดอร์ ${PLAT[plat]} (ไม่มีคอลัมน์ ${miss.map(k => c[k][0]).join(', ')})`);
    }
    const m = {}; let nCx = 0; const cxIds = new Set();
    res.rows.forEach(r => {
      const id = String(r[h.id] ?? '').trim(); if (!/^[0-9A-Z]{6,}$/i.test(id)) return;   // ข้ามแถวคำอธิบายคอลัมน์ (TikTok)
      const st = h.st ? String(r[h.st] ?? '').trim() : '';
      if (/ยกเลิก|cancel/i.test(st)) { cxIds.add(id); return; }
      const raw = String(r[h.sku] ?? '').trim() || (h.psku ? String(r[h.psku] ?? '').trim() : '');
      const n = Math.max(0, Math.round(Number(String(r[h.qty] ?? '').replace(/,/g, '')) || 0)); if (!n) return;
      const o = (m[id] ||= { order_id: id, parts: {}, order_time: toTs(h.t ? r[h.t] : ''), tracking: '', carrier: '', pname: '' });
      (raw ? splitSku(raw) : [{ code: '(ไม่มี SKU)', qty: 1 }]).forEach(p => { o.parts[p.code] = (o.parts[p.code] || 0) + p.qty * n; });
      const t = h.trk ? String(r[h.trk] ?? '').trim() : ''; if (t && t !== '-' && !o.tracking) o.tracking = t;
      let cr = h.car ? String(r[h.car] ?? '').trim() : ''; if (plat === 'shopee' && cr.includes('-')) cr = cr.split('-').pop().trim(); if (cr && !o.carrier) o.carrier = cr;
      if (!o.pname && h.pname) o.pname = String(r[h.pname] ?? '').trim();
    });
    const orders = Object.values(m).map(o => ({ ...o, sku: skuStr(o.parts), qty: Object.values(o.parts).reduce((a, b) => a + b, 0) }));
    cxIds.forEach(id => { if (!m[id]) nCx++; });
    return { orders, nCx };
  }

  async function upload(plat, files) {
    if (X.busy || !files.length) return; X.busy = true;
    const day = $('upDate').value || ymd(new Date()), st = $('fsUpSt');
    st.textContent = `กำลังอ่านไฟล์ ${PLAT[plat]} Fasai…`; st.className = 'wh-sub';
    const fname = files.length > 1 ? `${files.length} files: ${files.map(f => f.name).join(', ')}` : (files[0].name || null);
    try {
      const [res, skus] = await Promise.all([Promise.all(files.map(readExcel)), skuSet()]);
      const all = {}; let nCx = 0;
      res.forEach(r => { const x = toOrders(plat, r); nCx += x.nCx; x.orders.forEach(o => { all[o.order_id] = o; }); });   // หลายไฟล์ออเดอร์ซ้ำ = ใช้ไฟล์ที่เลือกทีหลัง
      const orders = Object.values(all);
      if (!orders.length) throw new Error('ไม่พบออเดอร์ที่ต้องส่งในไฟล์' + (nCx ? ` (มีแต่ออเดอร์ที่ยกเลิก ${num(nCx)} ออเดอร์)` : ''));
      const items = orders.reduce((a, o) => a + o.qty, 0);
      const unk = [...new Set(orders.flatMap(o => Object.keys(o.parts)).filter(c => !skus.has(c)))];
      const known = new Set(((await get(day, true).catch(() => null))?.orders || []).filter(o => o.p === plat).map(o => o.id)), dup = orders.filter(o => known.has(o.order_id)).length;
      const ok = await uiConfirm(`อัปไฟล์ ${PLAT[plat]} Fasai`, { text: `วันที่ส่ง ${day} · ${files.length} ไฟล์ · ${num(orders.length)} ออเดอร์ · ${num(items)} ชิ้น`
        + (nCx ? `\nไม่นับออเดอร์ที่ยกเลิก ${num(nCx)} ออเดอร์` : '')
        + (dup ? `\n${num(dup)} ออเดอร์มีในรายการวันนี้แล้ว จะใช้ข้อมูลจากไฟล์นี้แทน (ไม่นับซ้ำ)` : '')
        + (unk.length ? `\n⚠ รหัสสินค้าที่ไม่มีในรายการสินค้า: ${unk.slice(0, 8).join(', ')}${unk.length > 8 ? ` และอีก ${unk.length - 8} รหัส` : ''} — ยังตัดสต๊อกตามรหัสนี้ ถ้ารหัสผิดให้แจ้งผู้ดูแลระบบ` : '')
        + '\nตัดสต๊อกที่เดียวกับ Deesay · ไม่เข้ายอดขาย', ok: 'อัปไฟล์', tone: unk.length ? 'bad' : 'pri' });
      if (!ok) { st.textContent = ''; return; }
      st.textContent = `กำลังบันทึก ${PLAT[plat]} Fasai…`;
      const rows = orders.map(o => ({ order_id: o.order_id, order_time: o.order_time, sku: o.sku, parts: o.parts, qty: o.qty, carrier: o.carrier, tracking: o.tracking }));
      const r = await Auth.rpc('wh_fs_put', { p_date: day, p_plat: plat, p_rows: rows, p_file: fname });
      st.textContent = `อัป ${PLAT[plat]} Fasai แล้ว · ${num(r && r.n)} ออเดอร์ · ${num(r && r.q)} ชิ้น` + (r && r.seen ? ` · ${num(r.seen)} ออเดอร์อยู่ในรายการวันอื่นแล้ว ไม่นับซ้ำ` : ''); st.className = 'wh-sub ok';
      delete X.cache[day]; await load(true, plat);
    } catch (e) { st.textContent = 'อัปไม่สำเร็จ: ' + e.message; st.className = 'wh-sub bad'; }
    finally { X.busy = false; }
  }

  // ───── โหลด / แสดง (เมนู Upload) ─────
  async function get(day, force) {
    const c = X.cache[day];
    if (!force && c && Date.now() - c.got < 60000) return c.j;
    const j = await Auth.rpc('wh_fs_get', { p_date: day });
    X.cache[day] = { j, got: Date.now() };
    return j;
  }
  async function load(force, changed) {
    const day = $('upDate').value || ymd(new Date()); X.day = day;
    try { const j = await get(day, force); if (X.day !== day) return; X.data = j; render(); }
    catch (e) { X.data = null; render(); $('fsUpSt').textContent = 'โหลดข้อมูล Fasai ไม่ได้: ' + e.message; $('fsUpSt').className = 'wh-sub bad'; }
    if (window.LZ && LZ.drawLog) LZ.drawLog();   // ประวัติการ Upload รวมทุก Platform
    if (force && typeof window.whAfterLz === 'function') (changed ? [changed] : ['tiktok', 'shopee']).forEach(p => window.whAfterLz('fs_' + p));
  }
  const fmtT = v => { if (!v) return '—'; const d = new Date(String(v).replace(' ', 'T')); return isNaN(d) ? '—' : `${d.getDate()}/${d.getMonth() + 1} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  const UPI = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 20h16"/></svg>';
  function render() {
    const j = X.data || { orders: [], log: [] };
    $('fsShops').innerHTML = ['tiktok', 'shopee'].map(p => {
      const os = (j.orders || []).filter(o => o.p === p), q = os.reduce((a, o) => a + (o.qty || 0), 0);
      const files = (j.log || []).filter(r => r.p === p && r.action === 'upload' && !r.removed);
      return `<div class="lz-shop ${os.length ? 'done' : ''}"><div class="lz-h"><span class="lz-dot"></span>${LOGO(p)}<b>Fasai</b></div>
        <div class="lz-st">${os.length ? `<b>${num(os.length)}</b> ออเดอร์ · <b>${num(q)}</b> ชิ้น<div class="wh-sub">อัป ${num(files.length)} ไฟล์ · ล่าสุด ${fmtT(files[0] && files[0].at)}</div>` : '<span class="lz-none">ยังไม่อัปไฟล์ของวันนี้</span>'}</div>
        <div class="lz-act"><label class="wh-btn ${os.length ? '' : 'pri'}">${UPI}<span>${os.length ? 'Upload เพิ่ม' : 'Upload'}</span><input type="file" accept=".xlsx,.xls,.csv" data-fs="${p}" multiple hidden></label></div></div>`;
    }).join('');
  }
  async function del(id) {
    if (X.busy) return;
    const r = ((X.data || {}).log || []).find(x => String(x.id) === String(id)); if (!r) return;
    const ok = await uiConfirm(`ลบไฟล์ ${PLAT[r.p]} Fasai`, { text: `${r.file || 'ไฟล์นี้'} · ${num(r.live)} ออเดอร์\nลบออกจากเมนูออเดอร์วันนี้ และยอดออกในสต็อกวันนี้\nออเดอร์ที่อยู่ในไฟล์อื่นของวันนี้ด้วยจะยังอยู่`, ok: 'ลบ', tone: 'bad' });
    if (!ok) return;
    X.busy = true; const st = $('fsUpSt');
    try { const n = await Auth.rpc('wh_fs_del', { p_batch: Number(id) }); st.textContent = `ลบไฟล์แล้ว · ${num(n)} ออเดอร์`; st.className = 'wh-sub ok'; delete X.cache[X.day]; await load(true, r.p); }
    catch (e) { st.textContent = 'ลบไม่สำเร็จ: ' + e.message; st.className = 'wh-sub bad'; }
    finally { X.busy = false; }
  }
  function bind() {
    $('upBtn').addEventListener('click', () => load(true));
    $('fsShops').addEventListener('change', e => { const f = e.target.closest('input[type=file]'); if (!f || !f.files.length) return; const files = [...f.files]; f.value = ''; upload(f.dataset.fs, files); });
  }
  const tsec = v => { if (!v) return 0; const d = new Date(String(v).replace(' ', 'T')); return isNaN(d) ? 0 : Math.floor(d.getTime() / 1000); };
  // ประวัติสำหรับตารางประวัติการ Upload (lzup.js) · ปุ่มลบ = ไฟล์ที่ยังใช้อยู่
  const log = () => ((X.data || {}).log || []).map(r => ({ id: r.id, at: r.at, p: r.p, action: r.action, file: r.file, n: r.n, q: r.q, by: r.by, removed: r.removed, live: r.live }));
  // เมนูออเดอร์วันนี้ (Fasai · TikTok / Shopee)
  async function orders(plat, d, force) {
    const [j] = await Promise.all([get(d, force), skuSet().catch(() => null)]);
    return { names: { ...X.names }, orders: (j.orders || []).filter(o => o.p === plat).map(o => ({ id: o.id, shop: `${PLAT[plat]} · Fasai`, st: 'AWAITING_SHIPMENT', t: tsec(o.t), carrier: o.car || `${PLAT[plat]} (ไม่ระบุขนส่ง)`, tracking: o.trk || '', cod: false, lines: [{ sku: o.sku, pname: `${PLAT[plat]} Fasai` }] })) };
  }
  // (2026-12-14) หน้าสรุปการจัดส่ง: ออเดอร์ Fasai TikTok / Shopee ตามไฟล์ Upload ของวันนั้น
  async function day(d) { const j = await get(d); return (j.orders || []).map(o => ({ id: o.id, p: o.p, car: o.car || '' })); }
  window.FSW = { show: () => { if (!X.bound) { bind(); X.bound = true; } load(false); }, orders, log, del, day, logo: LOGO };
})();
