// crm.js — (2026-12-24) หน้า CRM (Facebook) แบบใหม่
//   แถบกรอง (สินค้าที่เคยซื้อ / ซื้อล่าสุดไม่เกิน N วัน) · ลูกค้าใหม่ + ลูกค้าเก่าในช่วงที่เลือก เทียบเดือนก่อน
//   ตารางลูกค้าทั้งหมด จำนวนครั้งที่ซื้อ × วันที่ซื้อล่าสุด (กดช่อง = รายชื่อ) · กราฟรายวัน + อัตรากลับมาซื้อ 90 วัน · กลุ่มตามจำนวนครั้ง + สินค้า
// ที่มา: fbOrders (ออเดอร์ Facebook ทั้งประวัติ ตัดเพจที่ไม่นับ / ยกเลิก / ตีกลับแล้ว — ensureFbOrders ใน dashboard.html) ไม่ดึงข้อมูลเพิ่ม
// ลูกค้า 1 คน = เบอร์โทร 1 เบอร์ · จำนวนครั้ง = จำนวนออเดอร์ · ลูกค้าใหม่ = ออเดอร์แรกในประวัติอยู่ในช่วงที่นับ
// ใช้ตัวช่วย window._ovKit จาก sales.js — โหลดหลัง sales.js เสมอ
(function () {
  'use strict';
  const K = window._ovKit, { esc, num, css, pct1, chipS, buckets, mLbl } = K;
  const $ = id => document.getElementById('cr-' + id), NEW = '--ch-facebook', OLD = '--purple', NOCHIP = '<span class="ui-chip">—</span>';
  const S = window._crmState = window._crmState || { skus: [], days: null, sel: { r: 1, c: 1 }, pg: 1, per: 10, sort: { k: 'rev', d: -1 }, open: null, cmp: true, more: false };
  const info = (id, h) => fbeInfoIcon('cr-i-' + id, h), rng = (a, b) => a === b ? dLbl(a) : `${dLbl(a)} – ${dLbl(b)}`;
  const dY = s => `${dLbl(s)} ${parseInt(s.slice(0, 4)) + 543}`, dayN = s => Math.round(parseDateLocal(s) / 864e5), today = () => fmtDateISO(new Date());
  const ROWS = [['ซื้อครั้งเดียว', 1, 1], ['2–3 ครั้ง', 2, 3], ['4–5 ครั้ง', 4, 5], ['6 ครั้งขึ้นไป', 6, 1e9]];
  const COLS = [['ไม่เกิน 30 วัน', -1e9, 30], ['31–60 วัน', 31, 60], ['61–90 วัน', 61, 90], ['91–180 วัน', 91, 180], ['เกิน 180 วัน', 181, 1e9]], BAND = [1, 2];
  const GRP = [['1', 'ซื้อครั้งเดียว', 1, 1], ['2', '2 ครั้ง', 2, 2], ['3', '3 ครั้ง', 3, 3], ['4', '4 ครั้ง', 4, 4], ['5', '5 ครั้ง', 5, 5], ['6', '6–10 ครั้ง', 6, 10], ['11', '11–20 ครั้ง', 11, 20], ['21', '21 ครั้งขึ้นไป', 21, 1e9]];

  function injectCss() {
    K.injectCss(); if (document.getElementById('cr-css')) return;
    const st = document.createElement('style'); st.id = 'cr-css';
    st.textContent = `
.cr [hidden]{display:none!important}.cr-f{padding:12px 24px}.cr-f1{display:flex;align-items:center;gap:10px 14px;flex-wrap:wrap;font-size:14px}.cr-f1>b{font-weight:600;white-space:nowrap}
.cr-se{position:relative;flex:1;min-width:220px}.cr-se input{width:100%;padding:8px 12px}
.cr-dd{position:absolute;z-index:60;left:0;right:0;top:calc(100% + 4px);max-height:300px;overflow-y:auto;background:var(--bg2);border:1px solid var(--border);border-radius:6px;box-shadow:0 8px 24px rgba(0,0,0,.25)}
.cr-dd button{display:block;width:100%;border:0;border-bottom:1px solid var(--row-border,var(--border));background:none;padding:8px 12px;font:inherit;line-height:1.5;color:var(--text);text-align:left;cursor:pointer}.cr-dd button:hover,.cr-dd button:focus{background:var(--bg3)}.cr-dd small{display:block;font-size:12px;color:var(--text3)}.cr-dd p{margin:0;padding:10px 12px;font-size:13px;color:var(--text3)}
.cr-rc{display:flex;align-items:center;gap:8px;white-space:nowrap}.cr-rc input{width:86px;padding:8px;text-align:center}
.cr-ch{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.cr-ch:empty{display:none}.cr-ch button{border:1px solid var(--border);border-radius:6px;background:var(--bg3);padding:4px 10px;font:inherit;font-size:13px;line-height:1.6;color:var(--text);cursor:pointer}
.cr-top{display:grid;grid-template-columns:270px minmax(0,1fr)}.cr-l{padding:22px 24px;min-width:0}.cr-r{padding:22px 24px;min-width:0;border-left:1px solid var(--border)}
.cr-d{display:flex;align-items:center;gap:8px;font-size:13px;line-height:1.45;color:var(--text3);min-height:38px}
.cr-sp{display:flex;gap:3px;height:36px;margin-bottom:12px}.cr-sp i{display:flex;align-items:center;min-width:0;padding:0 12px;overflow:hidden;font-style:normal;font-size:15px;font-weight:700;color:#fff;background:var(--c)}.cr-sp i:empty{padding:0}body:not(.light-theme) .cr-sp i{color:#0F1722}
.cr-2s{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:36px}.cr-2s>div+div{padding-left:0}
.cr-2s h3{margin:0;font-size:15px;font-weight:700;display:flex;align-items:center;gap:8px}.cr-sq{flex:none;display:inline-block;width:12px;height:12px;background:var(--c)}
.cr-r{min-height:198px}.cr-kv{display:grid;grid-template-columns:repeat(3,auto);justify-content:start;gap:0 clamp(24px,2.6vw,56px);margin-top:6px}.cr-kv b{display:block;font-size:24px;line-height:1.4}.cr-kv span.l{white-space:nowrap;display:block;font-size:13px;color:var(--text3);margin-bottom:2px}
.cr .ov2-nums{grid-template-columns:repeat(3,minmax(0,1fr))}.cr-n{padding:14px 24px;border-left:1px solid var(--border)}.cr-n:first-child{border-left:0}.cr-n>b{display:block;font-size:24px;line-height:1.4}
.cr-t{width:100%;border-collapse:collapse;table-layout:fixed;font-size:14px}
.cr-t th{padding:0 6px 10px;font-size:13px;font-weight:500;color:var(--text3);text-align:center;white-space:nowrap;background:none;border:0;border-bottom:1px solid var(--border)}
.cr-t td{height:54px;padding:0 6px;color:var(--text);text-align:center;background:none;border:0;border-bottom:1px solid var(--row-border,var(--border))}
.cr-t th:first-child,.cr-t td:first-child{text-align:left;padding-left:24px}.cr-t th:last-child,.cr-t td:last-child{padding-right:24px}
.cr-t small{display:block;font-size:12px;line-height:1.4;font-weight:400;color:var(--text3)}.cr-t td>b{font-weight:600}
.cr-t tr.sum td,.cr-t tr.crs td{height:56px;font-weight:700;border-bottom:0;border-top:2px solid var(--tot-line,var(--border))}
body .cr .cr-t tr:has(+tr.sum) td,body .cr .cr-t tr:has(+tr.crs) td{border-bottom:0}#cr-inw{display:contents}
.cr-t th button{border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer}.cr-t th button:hover,.cr-t th[aria-sort] button{color:var(--text)}
.cr-t tr[data-g],.cr-t tr[data-p]{cursor:pointer}.cr-t tr[data-g]:hover td,.cr-t tr[data-p]:hover td{background:color-mix(in srgb,var(--bg3) 45%,transparent)}.cr-t tr.on td{background:color-mix(in srgb,var(--bg3) 75%,transparent)}
body .cr .cr-t tr:not([data-g]):not([data-p]):not(.hs):hover td{background:none}
.cr-m td{height:64px;padding:3px;border:0}.cr-m .cl{display:block;width:100%;height:58px;border:0;border-radius:4px;font:inherit;font-size:18px;font-weight:700;color:var(--text);cursor:pointer;background:color-mix(in srgb,var(--c) var(--s),var(--bg2))}
.cr-m .cl:hover{box-shadow:inset 0 0 0 1px var(--text3)}.cr-m .cl.on{box-shadow:inset 0 0 0 2px var(--text)}
.cr-lk{border:0;background:none;padding:2px 0;font:inherit;font-weight:700;color:var(--text);cursor:pointer;border-bottom:1px dashed var(--text3)}.cr-lk.on{border-bottom:2px solid var(--text)}
.cr-nm{border:0;background:none;padding:0;font:inherit;font-weight:600;line-height:1.6;color:var(--text);text-align:left;cursor:pointer;display:flex;align-items:center;max-width:100%}.cr-nm i{flex:none;width:16px;font-style:normal;color:var(--text3);transition:transform .15s;transform-origin:4px 50%}.cr-nm[aria-expanded="true"] i{transform:rotate(90deg)}.cr-nm span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cr-it{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:1;overflow:hidden;line-height:1.6}
.cr-t tr.hs td{height:auto;padding:4px 24px 14px 40px;text-align:left;background:color-mix(in srgb,var(--bg3) 55%,var(--bg2))}.cr-h{display:grid;max-width:760px;grid-template-columns:110px minmax(0,1fr) 100px;gap:0 16px;font-size:13px;line-height:1.6}.cr-h span{padding:6px 0;border-top:1px solid var(--row-border,var(--border))}.cr-h span:nth-child(-n+3){border-top:0}.cr-h span:nth-child(3n){text-align:right}.cr-h span:nth-child(3n):not(:nth-child(3)){font-weight:600}.cr-h span:nth-child(-n+3){color:var(--text3)}
.cr-pg{padding:0 24px 16px}.cr-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:stretch}.cr-c{padding:20px 24px 14px;min-width:0}.cr-c .ov2-chart{height:230px}
.cr .ov-leg i.p{height:0;border-top:2px dashed var(--text3);background:none}.cr-lg{font-size:13px;color:var(--text3);display:flex;align-items:center;flex-wrap:wrap;gap:4px 14px}.cr-lg i{display:inline-block;width:18px;height:10px;background:var(--c);margin-right:6px;vertical-align:-1px}.cr-lg u{display:inline-block;width:2px;height:14px;background:var(--text);margin-right:7px;vertical-align:-2px}
.cr-v{display:flex;justify-content:space-between;align-items:baseline}.cr-v b{font-weight:700}.cr-v small{display:inline}
.cr-b{display:block;position:relative;height:8px;margin-top:4px;background:var(--bg3)}.cr-b i{position:absolute;left:0;top:0;bottom:0;background:var(${NEW})}.cr-b u{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:var(--text)}
.cr-db{display:grid;grid-template-columns:1fr 1fr;height:22px;font-size:13px}.cr-db>span{display:flex;align-items:center;gap:8px;min-width:0}.cr-db i{height:16px;background:var(--c)}.cr-db>span:first-child{justify-content:flex-end;border-right:1px solid var(--text3)}.cr-db.t>span:first-child{border:0;padding-right:10px}.cr-db.t>span:last-child{padding-left:10px}.cr-db.t{font-size:14px}
.cr-mo{padding:10px 24px 14px}
.cr.sk .ov2-big,.cr.sk .cr-kv b{color:var(--text3);opacity:.5}
@media (max-width:1100px){.cr-2,.cr-top{grid-template-columns:minmax(0,1fr)}.cr-r{border-left:0;border-top:1px solid var(--border)}}
@media (max-width:700px){.cr-2s{grid-template-columns:minmax(0,1fr);gap:18px}.cr-kv b{font-size:20px}.cr .ov2-nums{grid-template-columns:minmax(0,1fr)}.cr-n{border-left:0;border-top:1px solid var(--border)}.cr-w{overflow-x:auto}.cr-w .cr-t{min-width:640px}}`;
    document.head.appendChild(st);
  }

  // ===== ข้อมูลลูกค้า: ทำครั้งเดียวต่อชุดออเดอร์ =====
  let IX = null;
  const oidOf = r => r.order_id || `${r.date}-${r.sku_promotion}-${r.revenue}`;
  const toks = s => String(s || '').split('+').map(p => { const m = p.trim().match(/^(.+?)x(\d+)$/i); return m ? { s: m[1].trim(), q: +m[2] || 1 } : { s: p.trim(), q: 1 }; }).filter(x => x.s);
  const isGift = s => typeof _giftSkus !== 'undefined' && _giftSkus && _giftSkus.has(s);
  function index() {
    if (IX && IX.src === fbOrders && IX.n === fbOrders.length) return IX;
    const m = new Map(); let min = '9999', max = '';
    fbOrders.forEach(r => {
      const p = r.phone || ''; if (p.length < 5 || !r.date || !shouldIncludeRow(r)) return;
      let c = m.get(p); if (!c) m.set(p, c = { p, nm: '', o: [], ids: new Set(), sk: new Set(), rev: 0 });
      const id = oidOf(r); if (c.ids.has(id)) return; c.ids.add(id);
      if (!c.nm && r.customer_name) c.nm = r.customer_name;
      const t = toks(r.sku_promotion), v = num(r.revenue); t.forEach(x => c.sk.add(x.s.toUpperCase()));
      c.o.push({ d: r.date, v, t, raw: r.sku_promotion || '' }); c.rev += v;
      if (r.date < min) min = r.date; if (r.date > max) max = r.date;
    });
    const list = [...m.values()]; list.forEach(c => { c.o.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0); c.first = c.o[0].d; c.last = c.o[c.o.length - 1].d; c.n = c.o.length; delete c.ids; });
    return IX = { src: fbOrders, n: fbOrders.length, list, min, max };
  }
  const selU = () => new Set(S.skus.map(s => s.toUpperCase()));

  // ยอดของช่วง a–b: ลูกค้าใหม่ / เก่า ยอดซื้อ กลุ่มตามจำนวนครั้ง (นับถึงวัน b) และสินค้า
  function stat(list, a, b, full) {
    const z = () => ({ n: 0, v: 0 }), R = { nw: z(), rt: z(), g: GRP.map(z), prod: new Map(), gl: full ? GRP.map(() => []) : null };
    list.forEach(c => {
      if (c.first > b || c.last < a) return;
      let k = 0, v = 0, cnt = 0; const ps = full ? new Set() : null;
      for (const o of c.o) { if (o.d > b) break; cnt++; if (o.d < a) continue; k++; v += o.v; if (ps) o.t.forEach(x => { if (!isGift(x.s)) ps.add(x.s); }); }
      if (!k) return;
      const nw = c.first >= a, s = nw ? R.nw : R.rt, i = GRP.findIndex(g => cnt >= g[2] && cnt <= g[3]);
      s.n++; s.v += v; R.g[i].n++; R.g[i].v += v;
      if (full) { R.gl[i].push(c); ps.forEach(x => { let p = R.prod.get(x); if (!p) R.prod.set(x, p = { k: x, a: 0, b: 0 }); nw ? p.a++ : p.b++; }); }
    });
    R.n = R.nw.n + R.rt.n; R.v = R.nw.v + R.rt.v; return R;
  }
  // จำนวนคนต่อวัน / เดือน: ใหม่ = ซื้อครั้งแรกในวัน / เดือนนั้น · เก่า = เคยซื้อก่อนหน้านั้น (นับคนละ 1 ต่อวัน / เดือน)
  function daily(list, keys, keyOf) {
    const ix = new Map(keys.map((k, i) => [k, i])), a = keys.map(() => 0), b = keys.map(() => 0);
    list.forEach(c => { let last = null; const f = keyOf(c.first); for (const o of c.o) { const k = keyOf(o.d); if (k === last) continue; last = k; const i = ix.get(k); if (i == null) continue; k === f ? a[i]++ : b[i]++; } });
    return { a, b };
  }
  // อัตรากลับมาซื้อภายใน 90 วัน ตามเดือนที่ซื้อครั้งแรก · เริ่มเดือนที่ประวัติก่อนหน้ายาวพอ (90 วัน) · จบที่เดือนที่ลูกค้าทุกคนครบ 90 วันแล้ว
  function cohort(list, min, max, U) {   // เลือกสินค้า = นับจากวันที่ซื้อสินค้านั้นครั้งแรก
    const st = dayAdd(min, 90), m = new Map();
    list.forEach(c => { const f = U.size ? c.sd[0] : c.first; if (!f) return; const k = f.slice(0, 7); if (k + '-01' < st) return; let x = m.get(k); if (!x) m.set(k, x = { k, n: 0, r: 0 }); x.n++; const lim = dayAdd90(f); if (c.o.some(o => o.d > f && o.d <= lim)) x.r++; });
    const end = k => { const d = parseDateLocal(k + '-01'); return dayAdd(fmtDateISO(new Date(d.getFullYear(), d.getMonth() + 1, 0)), 90); };
    return [...m.values()].filter(x => end(x.k) <= max).sort((a, b) => a.k < b.k ? -1 : 1).slice(-12);
  }
  const _d90 = {}, dayAdd90 = d => _d90[d] = _d90[d] || dayAdd(d, 90);

  const TIP = {
    f: 'แสดงเฉพาะลูกค้าที่ในประวัติเคยซื้อสินค้าที่เลือก<b>ครบทุกรายการ</b> (ไม่จำเป็นต้องอยู่ในออเดอร์เดียวกัน) เลือกได้หลายรายการ',
    d: 'แสดงเฉพาะลูกค้าที่ซื้อครั้งล่าสุดภายในจำนวนวันที่ระบุ นับถึงวันนี้ · เว้นว่าง = ทั้งหมด<br>เมื่อใช้ตัวกรองนี้จะไม่แสดงผลเทียบเดือนก่อน และไม่มีผลกับกราฟอัตรากลับมาซื้อภายใน 90 วัน และรอบซื้อซ้ำของสินค้า',
    cust: 'จำนวนหมายเลขโทรศัพท์ที่ไม่ซ้ำ ที่มีออเดอร์ในช่วงที่เลือก<br><b>รวม</b> Facebook และ LINE ของเพจขาย<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน และเพจที่ไม่ใช่ยอดขาย Deesay (ตัวแทน / Modern Trade / เคลม / รีวิว / พนักงาน / LINE My Shop / เพจ Fasai)',
    nw: () => `<b>ลูกค้าใหม่</b> คือลูกค้าที่ซื้อครั้งแรกในช่วงที่เลือก<br>ประวัติออเดอร์เริ่ม ${dY(IX ? IX.min : '2025-11-17')} ลูกค้าที่เคยซื้อก่อนหน้านั้นจะนับเป็นลูกค้าใหม่เมื่อกลับมาซื้อ<br><b>ยอดซื้อ</b> รวมทุกออเดอร์ในช่วงที่เลือก · <b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน`,
    rt: '<b>ลูกค้าเก่าที่กลับมาซื้อ</b> คือลูกค้าที่เคยซื้อก่อนวันแรกของช่วงที่เลือก และมีออเดอร์ในช่วงนี้<br><b>ยอดซื้อ</b> เฉพาะออเดอร์ในช่วงที่เลือก · <b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน',
    mx: 'ลูกค้า Facebook ทุกคนในประวัติ (ตามตัวกรองด้านบน) แยกตาม<b>จำนวนออเดอร์ทั้งหมด</b> และ<b>จำนวนวันนับจากซื้อครั้งล่าสุดถึงวันนี้</b><br>ไม่ขึ้นกับช่วงวันที่ที่เลือก · กดตัวเลขเพื่อแสดงรายชื่อ<br><b>สีม่วง</b> ซื้อล่าสุด 31–90 วันก่อน ช่วงที่เหมาะสำหรับติดตามลูกค้า<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน',
    ls: '<b>ซื้อแล้ว</b> และ <b>ยอดซื้อสะสม</b> นับทุกออเดอร์ในประวัติ<br><b>ซื้อล่าสุด</b> สินค้าในออเดอร์ล่าสุด ไม่แสดงของแถม (ยกเว้นออเดอร์ที่มีเฉพาะของแถม)<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน · กดชื่อเพื่อดูประวัติการซื้อ',
    g1: '<b>ใหม่</b> ลูกค้าที่ซื้อครั้งแรกในวันนั้น · <b>เก่า</b> ลูกค้าที่เคยซื้อก่อนวันนั้น<br>นับวันละ 1 ครั้งต่อคน ผลรวมทุกวันจึงมากกว่าจำนวนลูกค้าด้านบนได้<br>ช่วงที่เลือกเกิน 1 เดือน นับเป็นรายเดือน · <b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน',
    g2: '<b>อัตรากลับมาซื้อ (Repeat Rate)</b> = ลูกค้าที่ซื้อครั้งที่ 2 ภายใน 90 วัน ÷ ลูกค้าที่ซื้อครั้งแรกในเดือนนั้น<br>แสดงเฉพาะเดือนที่ลูกค้าทุกคนครบ 90 วันแล้ว ไม่ขึ้นกับช่วงวันที่ที่เลือก<br>เมื่อเลือกสินค้า = นับจากวันที่ซื้อสินค้านั้นครั้งแรก และกลับมาซื้อสินค้าใดก็ได้ภายใน 90 วัน<br><b>ไม่รวม</b> ซื้อหลายออเดอร์ในวันเดียวกัน และออเดอร์ที่ยกเลิก / คืน',
    gr: '<b>จำนวนครั้งที่ซื้อ</b> ออเดอร์ทั้งหมดของลูกค้าตั้งแต่เริ่มมีข้อมูลถึงวันสุดท้ายที่เลือก<br><b>ยอดซื้อ</b> เฉพาะในช่วงที่เลือก<br><b>ผลต่าง</b> จำนวนลูกค้าเทียบช่วงก่อนหน้า กลุ่มที่ซื้อหลายครั้งมีแนวโน้มเพิ่มขึ้นตามความยาวของประวัติ จึงไม่ใช้สีเขียว / แดงกับรายกลุ่ม<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน · กดแถวเพื่อแสดงรายชื่อ',
    pr: 'จำนวนลูกค้าที่ซื้อสินค้านั้นในช่วงที่เลือก แยกเป็นลูกค้าใหม่และลูกค้าเก่า<br>ลูกค้า 1 คนซื้อได้หลายสินค้า ผลรวมทุกแถวจึงมากกว่าจำนวนลูกค้าทั้งหมด<br><b>ไม่รวม</b> ของแถม และออเดอร์ที่ยกเลิก / คืน',
    gap: 'ค่าเฉลี่ยจำนวนวันระหว่างการซื้อสินค้าที่เลือกแต่ละครั้ง คิดจากลูกค้าทุกคนที่ซื้อซ้ำในประวัติทั้งหมด<br>ซื้อหลายออเดอร์ในวันเดียวกันนับเป็น 1 ครั้ง · เลือกหลายสินค้า = คิดแยกแต่ละสินค้าแล้วเฉลี่ยรวม<br>สินค้าที่เริ่มขายไม่นานจะมีรอบสั้นกว่าความเป็นจริง เพราะยังไม่มีข้อมูลการซื้อซ้ำระยะยาว<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน',
    pc: 'ลูกค้าที่มีออเดอร์ของสินค้าที่เลือกในช่วงวันที่นี้ (เลือกหลายสินค้า = รายการใดรายการหนึ่ง)<br>ตัวเลขด้านบนนับลูกค้าที่เคยซื้อสินค้านี้ และมีออเดอร์ใดก็ได้ในช่วงนี้ จึงอาจมากกว่า<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน',
    p2: 'ลูกค้าที่ซื้อสินค้าตัวเดิมตั้งแต่ 2 ครั้งขึ้นไป นับทั้งประวัติ<br>% = ÷ ลูกค้าทุกคนที่เคยซื้อสินค้าที่เลือก · ซื้อหลายออเดอร์ในวันเดียวกันนับเป็น 1 ครั้ง'
  };
  const sq = c => `<i class="cr-sq" style="--c:var(${c})"></i>`, blank = (n, c) => Array.from({ length: n }, () => `<tr><td colspan="${c}">&nbsp;</td></tr>`).join('');
  const kv = k => `<div class="cr-kv">${[['n', 'คน'], ['v', 'ยอดซื้อ'], ['a', 'ยอดซื้อต่อคน']].map(x => `<div><b id="cr-${k}-${x[0]}">—</b><span class="l">${x[1]}</span><span id="cr-${k}-${x[0]}d">${NOCHIP}</span></div>`).join('')}</div>`;

  function shell(root) {
    injectCss(); if (root.querySelector('.cr')) return;
    root.innerHTML = `<div class="ov2 cr sk">
      <section class="ov2-box cr-f" aria-label="ตัวกรอง"><div class="cr-f1"><b>สินค้าที่เคยซื้อ${info('f', TIP.f)}</b><div class="cr-se"><input type="text" class="ls-input" id="cr-q" placeholder="ค้นหาชื่อสินค้าหรือรหัส" aria-label="ค้นหาสินค้า" autocomplete="off"><div class="cr-dd" id="cr-dd" hidden></div></div>
        <div class="cr-rc"><span>ซื้อล่าสุดไม่เกิน</span><input type="number" class="ls-input" id="cr-days" min="1" placeholder="ทั้งหมด" aria-label="ซื้อล่าสุดไม่เกินกี่วัน" value="${S.days == null ? '' : S.days}"><span>วัน${info('d', TIP.d)}</span></div><button type="button" class="btn btn-ghost" data-crclr hidden>ล้างตัวกรอง</button></div><div class="cr-ch" id="cr-chips"></div></section>
      <section class="ov2-box" aria-label="ลูกค้าในช่วงที่เลือก"><div class="cr-top"><div class="cr-l"><span class="ov2-lb"><span id="cr-lb">ลูกค้า Facebook</span>${info('cust', TIP.cust)}</span><span class="ov2-sm" id="cr-sub" hidden>มีออเดอร์สินค้าใดก็ได้ในช่วงที่เลือก</span><b class="ov2-big" id="cr-tot">—</b><div class="cr-d" id="cr-totd">&nbsp;</div></div>
        <div class="cr-r"><div class="cr-sp" id="cr-sp"><i style="--c:var(--bg3);flex:1"></i></div><div class="cr-2s"><div><h3>${sq(NEW)}ลูกค้าใหม่<span id="cr-inw">${info('nw', TIP.nw())}</span></h3>${kv('nw')}</div><div><h3>${sq(OLD)}ลูกค้าเก่าที่กลับมาซื้อ${info('rt', TIP.rt)}</h3>${kv('rt')}</div></div></div></div><div class="ov2-nums" id="cr-sku" hidden></div></section>
      <section class="ov2-box"><div class="ov2-h ov2-th"><h2>ลูกค้าทั้งหมด แยกตามวันที่ซื้อล่าสุด${info('mx', TIP.mx)}</h2><span class="cr-lg"><span id="cr-mxn">&nbsp;</span><span><i style="--c:color-mix(in srgb,var(${OLD}) 32%,var(--bg2))"></i>ช่วงติดตามลูกค้า 31–90 วัน</span></span></div>
        <div class="cr-w"><table class="cr-t cr-m" id="cr-mx" data-no-sort data-no-page><colgroup><col style="width:17%"><col><col><col><col><col><col style="width:12%"></colgroup><thead><tr><th>จำนวนครั้งที่ซื้อ</th>${COLS.map(c => `<th>${c[0]}</th>`).join('')}<th>รวม</th></tr></thead><tbody>${blank(5, 7)}</tbody></table></div></section>
      <section class="ov2-box" id="cr-lsbox"><div class="ov2-h ov2-th"><h2><span id="cr-lst">รายชื่อลูกค้า</span>${info('ls', TIP.ls)}<span class="ov2-sm" id="cr-lsn" style="font-weight:400"></span></h2><button type="button" class="btn btn-ghost" data-crx="list"><i class="ui-ic ic-dl"></i> Export</button></div><div class="cr-w"><table class="cr-t" id="cr-ls" data-no-sort data-no-page><thead></thead><tbody>${blank(10, 6)}</tbody></table></div><div class="cr-pg" id="crmPager"></div></section>
      <div class="cr-2"><section class="ov2-box cr-c"><div class="ov2-h"><h2>ลูกค้าใหม่และลูกค้าเก่า <span id="cr-g1">รายวัน</span>${info('g1', TIP.g1)}</h2><span class="ov-leg" id="cr-leg1"></span></div><div class="ov2-chart"><canvas id="cr-c1" role="img" aria-label="กราฟลูกค้าใหม่และลูกค้าเก่า"></canvas></div></section>
        <section class="ov2-box cr-c"><div class="ov2-h"><h2>อัตรากลับมาซื้อภายใน 90 วัน${info('g2', TIP.g2)}</h2><span class="ov2-sm">ตามเดือนที่ซื้อครั้งแรก</span></div><div class="ov2-chart"><canvas id="cr-c2" role="img" aria-label="กราฟอัตรากลับมาซื้อภายใน 90 วัน"></canvas></div></section></div>
      <div class="cr-2"><section class="ov2-box"><div class="ov2-h ov2-th"><h2>จำนวนครั้งที่ซื้อ${info('gr', TIP.gr)}</h2><div class="ov2-h"><span class="cr-lg" id="cr-grl"></span><button type="button" class="btn btn-ghost" data-crx="grp"><i class="ui-ic ic-dl"></i> Export</button></div></div><div class="cr-w"><table class="cr-t" id="cr-gr" data-no-sort data-no-page><colgroup><col style="width:25%"><col style="width:33%"><col><col></colgroup><thead><tr><th>กลุ่ม</th><th>ลูกค้า</th><th>ผลต่าง</th><th>ยอดซื้อ</th></tr></thead><tbody>${blank(8, 4)}</tbody></table></div></section>
        <section class="ov2-box"><div class="ov2-h ov2-th"><h2>สินค้าของลูกค้าใหม่และลูกค้าเก่า${info('pr', TIP.pr)}</h2><div class="ov2-h"><span class="cr-lg"><span><i style="--c:var(${NEW})"></i>ใหม่</span><span><i style="--c:var(${OLD})"></i>เก่า</span></span><button type="button" class="btn btn-ghost" data-crx="prod"><i class="ui-ic ic-dl"></i> Export</button></div></div><div class="cr-w"><table class="cr-t" id="cr-pr" data-no-sort data-no-page><colgroup><col style="width:34%"><col><col style="width:116px"></colgroup><thead><tr><th>สินค้า</th><th>ลูกค้าใหม่ | ลูกค้าเก่า (คน)</th><th>% ลูกค้าใหม่</th></tr></thead><tbody>${blank(8, 3)}</tbody></table></div><div class="cr-mo" id="cr-mo" hidden></div></section></div></div>`;
    if (root._crBound) return; root._crBound = true;
    const rerun = () => { S.pg = 1; S.open = null; if (root._cr && _fbOrdersLoaded) render(root._cr.o); else chips(); };
    let tm; root.addEventListener('input', e => {
      if (e.target.id === 'cr-q') drop();
      if (e.target.id === 'cr-days') { clearTimeout(tm); tm = setTimeout(() => { const v = parseInt(e.target.value); S.days = v > 0 ? v : null; rerun(); }, 350); }
    });
    root.addEventListener('focusin', e => { if (e.target.id === 'cr-q') drop(); else if (!e.target.closest('.cr-se')) $('dd').hidden = true; });
    document.addEventListener('mousedown', e => { const d = $('dd'); if (d && !d.hidden && !e.target.closest('.cr-se')) d.hidden = true; });
    root.addEventListener('keydown', e => { if (!e.target.closest('.cr-se')) return; if (e.key === 'Escape') { $('q').focus(); $('dd').hidden = true; return; } if (e.target.id !== 'cr-q') return; if (e.key === 'Enter') { const b = $('dd').querySelector('button'); if (b && e.target.value.trim()) b.click(); } });
    root.addEventListener('change', e => { if (e.target.matches('[data-crcmp]')) { S.cmp = e.target.checked; drawDaily(root._cr); } });
    // คงตำแหน่งแป้นพิมพ์ไว้ที่ปุ่มเดิมหลังวาดใหม่
    const FK = ['crc', 'crs', 'gb', 'crmore'], keep = fn => { const a = document.activeElement, k = a && root.contains(a) && FK.find(x => a.dataset[x] !== undefined), v = k && a.dataset[k], pg = a && a.closest && a.closest('#crmPager'); fn(); if (document.activeElement !== document.body) return; const b = k ? [...root.querySelectorAll(`[data-${k}]`)].find(x => x.dataset[k] === v) : pg ? root.querySelector('#crmPager .btn-primary') : null; if (b) b.focus({ preventScroll: true }); };
    root._crKeep = keep;
    root.addEventListener('click', e => keep(() => {
      if (e.target.closest('.ads-info-wrap')) return;
      const I = root._cr, t = s => e.target.closest(s); let x;
      if ((x = t('[data-cradd]'))) { if (!S.skus.includes(x.dataset.cradd)) S.skus.push(x.dataset.cradd); $('q').value = ''; $('q').focus(); $('dd').hidden = true; rerun(); return; }
      if ((x = t('[data-crdel]'))) { S.skus = S.skus.filter(s => s !== x.dataset.crdel); rerun(); return; }
      if (t('[data-crclr]')) { S.skus = []; S.days = null; $('days').value = ''; rerun(); return; }
      if (!I || !I.list) return;
      if ((x = t('[data-crx]'))) { exportX(I, x.dataset.crx); return; }
      if ((x = t('[data-crc]'))) { const [r, c] = x.dataset.crc.split(',').map(v => v === '' ? null : +v); pick(I, { r, c }); return; }
      if ((x = t('[data-crs]'))) { const k = x.dataset.crs; S.sort = { k, d: S.sort.k === k ? -S.sort.d : -1 }; S.pg = 1; S.open = null; drawList(I); return; }
      if (t('tr[data-p]') && !t('.cr-nm') && String(getSelection())) return;   // กำลังลากเลือกข้อความ เช่น คัดลอกเบอร์โทร
      if ((x = t('tr[data-p]'))) { S.open = S.open === x.dataset.p ? null : x.dataset.p; drawList(I); const b = [...root.querySelectorAll('tr[data-p]')].find(r => r.dataset.p === x.dataset.p); if (b) b.querySelector('button').focus({ preventScroll: true }); return; }
      if ((x = t('tr[data-g]'))) { pick(I, { g: +x.dataset.g }); $('lsbox').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (t('[data-crmore]')) { S.more = !S.more; drawProd(I); }
    }));
  }
  function pick(I, sel) { S.sel = sel; S.pg = 1; S.open = null; drawMatrix(I); drawGroups(I); drawList(I); }

  // ===== ตัวกรอง =====
  function drop() {
    const q = $('q').value.trim().toLowerCase(), have = new Set(S.skus), all = Object.keys(productsMap);
    const l = all.filter(s => !have.has(s) && (s.toLowerCase().includes(q) || skuToName(s).toLowerCase().includes(q))).slice(0, 25), d = $('dd');
    d.innerHTML = l.map(s => `<button type="button" data-cradd="${esc(s)}">${esc(skuToName(s))}<small>${esc(s)}</small></button>`).join('') || '<p>ไม่พบสินค้า</p>'; d.hidden = false;
  }
  function chips() {
    $('chips').innerHTML = S.skus.map(s => `<button type="button" data-crdel="${esc(s)}" title="นำออกจากตัวกรอง">${esc(skuToName(s))} ✕</button>`).join('');
    document.querySelector('[data-crclr]').hidden = !S.skus.length && S.days == null;
  }

  // ===== ตารางจำนวนครั้ง × วันที่ซื้อล่าสุด =====
  const inR = (n, r) => n >= r[1] && n <= r[2];
  function drawMatrix(I) {
    const M = ROWS.map(() => COLS.map(() => 0)); I.list.forEach(c => { M[ROWS.findIndex(r => inR(c.n, r))][COLS.findIndex(k => inR(c.ago, k))]++; });
    const mx = Math.max(1, ...M.flat()), sum = a => a.reduce((x, y) => x + y, 0), s = S.sel, on = (r, c) => s.g == null && s.r === r && s.c === c, at = v => v == null ? '' : v;
    const lk = (n, r, c, t) => `<button type="button" class="cr-lk${on(r, c) ? ' on' : ''}" aria-pressed="${on(r, c)}" data-crc="${at(r)},${at(c)}" aria-label="${t} ${fmt(n)} คน">${fmt(n)}</button>`;
    $('mx').tBodies[0].innerHTML = M.map((row, r) => `<tr><td><b>${ROWS[r][0]}</b></td>${row.map((n, c) => `<td><button type="button" class="cl${on(r, c) ? ' on' : ''}" aria-pressed="${on(r, c)}" data-crc="${r},${c}" aria-label="${ROWS[r][0]} ซื้อล่าสุด ${COLS[c][0]} ${fmt(n)} คน" style="--c:var(${BAND.includes(c) ? OLD : NEW});--s:${n ? (Math.sqrt(n / mx) * 46 + 6).toFixed(0) : 0}%">${fmt(n)}</button></td>`).join('')}<td>${lk(sum(row), r, null, ROWS[r][0])}</td></tr>`).join('')
      + `<tr class="sum"><td>รวม</td>${COLS.map((k, c) => `<td>${lk(sum(M.map(r => r[c])), null, c, 'ซื้อล่าสุด ' + k[0])}</td>`).join('')}<td>${lk(I.list.length, null, null, 'ทั้งหมด')}</td></tr>`;
    $('mxn').textContent = `${fmt(I.list.length)} คน ณ ${dY(today())}`;
  }

  // ===== รายชื่อ =====
  const goods = o => { const a = o.t.filter(x => !isGift(x.s)); return a.length ? a : o.t; };
  const itemTxt = o => goods(o).map(x => skuToName(x.s) + (x.q > 1 ? ' × ' + x.q : '')).join(' + ') || '—';
  const status = (I, c) => { const l = c.sd[c.sd.length - 1]; if (I.gap == null || !l) return null; const x = dayN(today()) - dayN(l) - I.gap; return x >= 0 ? { t: `เกินรอบ ${fmt(Math.round(x))} วัน`, late: 1 } : { t: `ครบรอบในอีก ${fmt(Math.max(1, Math.round(-x)))} วัน` }; };
  function rowsOf(I) {
    const s = S.sel, a = s.g != null ? I.now.gl[s.g] : I.list.filter(c => (s.r == null || inR(c.n, ROWS[s.r])) && (s.c == null || inR(c.ago, COLS[s.c])));
    const f = { nm: c => c.nm, n: c => c.n, rev: c => c.rev, ago: c => c.ago }[S.sort.k], d = S.sort.d;
    return [...a].sort((x, y) => { const p = f(x), q = f(y); return (typeof p === 'string' ? p.localeCompare(q, 'th') : p - q) * d || y.rev - x.rev || (x.p < y.p ? -1 : 1); });
  }
  const selTitle = I => { const s = S.sel; return s.g != null ? `${GRP[s.g][1]} ที่ซื้อในช่วง ${rng(I.o.from, I.o.to)}` : [s.r == null ? '' : ROWS[s.r][0], s.c == null ? '' : 'ซื้อล่าสุด ' + COLS[s.c][0]].filter(Boolean).join(' ') || 'ทั้งหมด'; };
  const histRow = (c, n) => `<tr class="hs"><td colspan="${n}"><div class="cr-h"><span>วันที่</span><span>สินค้า</span><span>ยอดซื้อ</span>${[...c.o].reverse().slice(0, 10).map(o => `<span>${dY(o.d)}</span><span>${esc(itemTxt(o))}</span><span>${fmt(o.v)}</span>`).join('')}</div>${c.n > 10 ? `<small>แสดง 10 ออเดอร์ล่าสุด จากทั้งหมด ${fmt(c.n)} ออเดอร์</small>` : ''}</td></tr>`;
  function drawList(I) {
    const rows = I.rows = rowsOf(I), pages = Math.max(1, Math.ceil(rows.length / S.per)), st = I.gap != null, n = st ? 7 : 6; S.pg = Math.min(Math.max(1, S.pg), pages);
    $('lst').textContent = 'รายชื่อลูกค้า: ' + selTitle(I); $('lsn').textContent = fmt(rows.length) + ' คน';
    const T = $('ls'), H = [['nm', 'ชื่อลูกค้า'], ['', 'เบอร์โทร'], ['n', 'ซื้อแล้ว'], ['', 'ซื้อล่าสุด'], ['rev', 'ยอดซื้อสะสม'], ['ago', 'ห่างจากวันนี้'], ...(st ? [['', 'รอบซื้อซ้ำของสินค้า']] : [])], q = S.sort;
    T.querySelectorAll('colgroup').forEach(x => x.remove());
    T.insertAdjacentHTML('afterbegin', `<colgroup>${(st ? [19, 11, 8, 23, 11, 12, 16] : [22, 14, 10, 28, 13, 13]).map(x => `<col style="width:${x}%">`).join('')}</colgroup>`);
    T.tHead.innerHTML = `<tr>${H.map(([k, l]) => `<th${k && q.k === k ? ` aria-sort="${q.d > 0 ? 'ascending' : 'descending'}"` : ''}>${k ? `<button type="button" data-crs="${k}">${l} ${q.k === k ? (q.d > 0 ? '▲' : '▼') : '⇅'}</button>` : l}</th>`).join('')}</tr>`;
    const off = (S.pg - 1) * S.per;
    T.tBodies[0].innerHTML = rows.slice(off, off + S.per).map(c => { const l = c.o[c.o.length - 1], op = S.open === c.p, x = st ? status(I, c) : null, it = itemTxt(l);
      return `<tr data-p="${esc(c.p)}"${op ? ' class="on"' : ''}><td><button type="button" class="cr-nm" aria-expanded="${op}"><i>›</i><span>${esc(c.nm || 'ไม่ระบุชื่อ')}</span></button></td><td>${esc(c.p)}</td><td>${fmt(c.n)} ครั้ง</td><td><span class="cr-it" title="${esc(it)}">${esc(it)}</span><small>${dY(c.last)}</small></td><td><b>${fmt(c.rev)}</b></td><td>${fmt(c.ago)} วัน</td>${st ? `<td>${x ? x.late ? `<b>${x.t}</b>` : x.t : '—'}</td>` : ''}</tr>`
        + (op ? histRow(c, n) : ''); }).join('') || `<tr><td colspan="${n}" class="empty" style="text-align:center">ไม่มีลูกค้าในกลุ่มนี้</td></tr>`;
    renderPagerHtml('crmPager', S.pg, pages, 'crmDetGo');
    if (pages <= 1) document.getElementById('crmPager').innerHTML = rows.length > 10 ? `<div style="display:flex;margin-top:14px;font-size:12px;">${pgSizeSelectHtml('')}</div>` : '';
    const se = document.querySelector('#crmPager select'); if (se) { se.removeAttribute('onchange'); se.value = String(S.per); se.onchange = () => { S.per = +se.value || 10; S.pg = 1; S.open = null; drawList(I); }; }
  }
  window.crmDetGo = p => { const r = document.getElementById('crm-root'), I = r && r._cr; if (!I || !I.list) return; S.pg = p; S.open = null; r._crKeep(() => drawList(I)); };

  // ===== กราฟ =====
  const axis = () => ({ color: css('--text3'), font: { family: 'Sarabun', size: 12 } });
  function mkChart(I, n, cfg) { const cv = $('c' + n); if (!cv || !window.Chart) return; if (I['ch' + n]) I['ch' + n].destroy(); const old = cv.parentElement.querySelector(':scope > .ui-ctip'); if (old) old.remove(); I['ch' + n] = new Chart(cv, cfg); }
  function drawDaily(I) {
    const D = I && I.D; if (!D) return; const lbl = D.keys.map(k => D.monthly ? mLbl(k) : dLbl(k)), ds = [];
    [['ใหม่', NEW, 'a'], ['เก่า', OLD, 'b']].forEach(([t, c, k]) => { const col = css(c);
      ds.push({ label: 'ลูกค้า' + t, data: D.cur[k], borderColor: col, backgroundColor: col, borderWidth: 2.3, pointRadius: D.keys.length === 1 ? 4 : 0, pointHoverRadius: 4, tension: 0, segment: { borderDash: x => x.p1DataIndex > D.cap ? [5, 5] : undefined }, _k: k });
      if (D.prev && S.cmp) ds.push({ label: I.PW + ' · ลูกค้า' + t, data: D.prev[k], borderColor: /^#[0-9a-f]{6}$/i.test(col) ? col + '8C' : col, borderWidth: 1.3, borderDash: [3, 5], pointRadius: 0, pointHoverRadius: 3, tension: 0, _prev: true, _k: k, _prevTitles: D.pd.map(d => d ? I.PW + ' · ' + dLbl(d) : I.PW) }); });
    $('leg1').innerHTML = `<span><i style="background:var(${NEW})"></i>ใหม่</span><span><i style="background:var(${OLD})"></i>เก่า</span>` + (D.prev ? `<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" data-crcmp ${S.cmp ? 'checked' : ''} style="accent-color:var(--accent);">เส้นประ = ${I.PW}</label>` : D.monthly && D.cur.a.some((v, i) => i > D.cap && v != null) ? '<span class="ov-mute">ปลายเส้นประ = เดือนที่ข้อมูลยังไม่ครบ</span>' : '');
    $('g1').textContent = D.monthly ? 'รายเดือน' : D.one ? 'ย้อนหลัง 14 วัน' : 'รายวัน';
    mkChart(I, 1, { type: 'line', data: { labels: lbl, datasets: ds }, options: { responsive: true, maintainAspectRatio: false, animation: false, interaction: { mode: 'index', intersect: false }, layout: { padding: { top: 6, right: 6 } },
      plugins: { legend: { display: false }, tooltip: { itemSort: (a, b) => (b.raw || 0) - (a.raw || 0), callbacks: { title: it => { const i = it[0].dataIndex; return lbl[i] + (i > D.cap ? ' · ข้อมูลยังไม่ครบถ้วน' : ''); }, label: it => it.dataset.label.replace(I.PW + ' · ', '') + ': ' + (it.raw == null ? '—' : fmt(it.raw) + ' คน') } } },
      scales: { x: { grid: { display: false }, ticks: { ...axis(), maxRotation: 0, autoSkip: true, maxTicksLimit: 8 } }, y: { beginAtZero: true, border: { display: false }, grid: { color: css('--grid') || 'rgba(127,127,127,.12)' }, ticks: { ...axis(), maxTicksLimit: 5, callback: v => fmt(v) } } } } });
  }
  function drawCohort(I) {
    const C = I.C, col = css(OLD), v = C.map(x => x.n ? x.r / x.n * 100 : null);
    mkChart(I, 2, { type: 'line', data: { labels: C.map(x => mLbl(x.k)), datasets: [{ label: 'อัตรากลับมาซื้อ', data: v, borderColor: col, backgroundColor: col, borderWidth: 2.5, pointRadius: 4, pointHoverRadius: 5, tension: 0, clip: false }] },
      plugins: [{ id: 'crLbl', afterDatasetsDraw(ch) { const x = ch.ctx, m = ch.getDatasetMeta(0).data; x.save(); x.fillStyle = css('--text'); x.font = '600 13px Sarabun'; m.forEach((p, i) => { if (v[i] == null) return; x.textAlign = i === 0 && m.length > 1 ? 'left' : i === m.length - 1 && i ? 'right' : 'center'; x.fillText(v[i].toFixed(1) + '%', p.x, p.y - 11); }); x.restore(); } }],
      options: { responsive: true, maintainAspectRatio: false, animation: false, interaction: { mode: 'index', intersect: false }, layout: { padding: { top: 22, right: 6 } }, plugins: { legend: { display: false }, tooltip: { callbacks: { title: it => 'ซื้อครั้งแรก ' + mLbl(C[it[0].dataIndex].k), label: it => { const c = C[it.dataIndex]; return `กลับมาซื้อ ${fmt(c.r)} จาก ${fmt(c.n)} คน (${v[it.dataIndex].toFixed(1)}%)`; } } } },
        scales: { x: { grid: { display: false }, ticks: { ...axis(), maxRotation: 0 } }, y: { beginAtZero: true, border: { display: false }, grid: { color: css('--grid') || 'rgba(127,127,127,.12)' }, ticks: { ...axis(), maxTicksLimit: 4, callback: x => x + '%' } } } } });
  }

  // ===== กลุ่มตามจำนวนครั้ง / สินค้า =====
  function drawGroups(I) {
    const { now: N, c: Cc, p: P, noCmp } = I, mx = Math.max(1, ...N.g.map(x => x.n), ...(noCmp ? [] : P.g.map(x => x.n)));
    $('grl').innerHTML = noCmp ? '' : `<span><u></u>${I.PW}</span>`;
    $('gr').tBodies[0].innerHTML = !N.n ? '<tr><td colspan="4" class="empty" style="text-align:center">ไม่มีลูกค้าในช่วงนี้</td></tr>' : GRP.map((g, i) => { const x = N.g[i]; if (!x.n && (noCmp || !P.g[i].n)) return '';
      return `<tr data-g="${i}"${S.sel.g === i ? ' class="on"' : ''}><td><button type="button" class="cr-nm" data-gb="${i}">${g[1]}</button></td><td><span class="cr-v"><b>${fmt(x.n)}</b><small>${pct1(x.n / N.n)}</small></span><span class="cr-b"><i style="width:${(x.n / mx * 100).toFixed(1)}%"></i>${!noCmp && P.g[i].n ? `<u style="left:${(P.g[i].n / mx * 100).toFixed(1)}%"></u>` : ''}</span></td><td>${I.chip(Cc && Cc.g[i].n, P && P.g[i].n).replace(/ui-chip (up|dn)/, 'ui-chip')}</td><td><b>${fmt(x.v)}</b><small>${pct1(N.v ? x.v / N.v : 0)}</small></td></tr>`; }).join('')
      + `<tr class="sum total"><td>รวม</td><td>${fmt(N.n)}</td><td>${I.chip(Cc && Cc.n, P && P.n)}</td><td>${fmt(N.v)}</td></tr>`;
  }
  function drawProd(I) {
    const all = I.prod, NP = Math.max(4, $('gr').tBodies[0].rows.length - 2), l = S.more ? all : all.slice(0, NP), mx = Math.max(1, ...all.map(p => Math.max(p.a, p.b))), N = I.now;
    $('pr').tBodies[0].innerHTML = l.length ? l.map(p => `<tr><td><span class="cr-it" title="${esc(skuToName(p.k))}"><b style="font-weight:600">${esc(skuToName(p.k))}</b></span></td><td><span class="cr-db"><span>${fmt(p.a)}<i style="--c:var(${NEW});width:${(p.a / mx * 78).toFixed(1)}%"></i></span><span><i style="--c:var(${OLD});width:${(p.b / mx * 78).toFixed(1)}%"></i>${fmt(p.b)}</span></span></td><td><b>${(p.a / (p.a + p.b) * 100).toFixed(0)}%</b></td></tr>`).join('')
      + `<tr class="crs"><td>ลูกค้าทั้งหมด</td><td><span class="cr-db t"><span>${fmt(N.nw.n)}</span><span>${fmt(N.rt.n)}</span></span></td><td>${(N.nw.n / N.n * 100).toFixed(0)}%</td></tr>` : '<tr><td colspan="3" class="empty" style="text-align:center">ไม่มียอดขายสินค้าในช่วงนี้</td></tr>';
    const m = $('mo'); m.hidden = all.length <= NP; m.innerHTML = m.hidden ? '' : `<button type="button" class="btn btn-ghost" data-crmore aria-expanded="${S.more}">${S.more ? 'แสดงน้อยลง' : `แสดงเพิ่ม ${all.length - NP} รายการ`}</button>`;
  }

  function exportX(I, k) {
    const r = v => v == null ? '' : Math.round(v), pc = (a, b) => b ? +((a - b) / b * 100).toFixed(1) : ''; let out, file;
    if (k === 'list') { file = 'crm_customers'; const st = I.gap != null, { from, to } = I.o;
      out = [['เบอร์โทร', 'ชื่อลูกค้า', 'ซื้อแล้ว (ครั้ง)', 'ซื้อครั้งแรก', 'ซื้อล่าสุด', 'ห่างจากวันนี้ (วัน)', 'สินค้าที่ซื้อล่าสุด', 'ยอดซื้อสะสม', `ยอดซื้อ ${from} ถึง ${to}`, 'ประวัติการซื้อ (วันที่ / ชุดสินค้า / ยอด)', ...(st ? ['รอบซื้อซ้ำของสินค้า'] : [])]]
        .concat(I.rows.map(c => [c.p, c.nm, c.n, c.first, c.last, c.ago, itemTxt(c.o[c.o.length - 1]), r(c.rev), r(c.o.reduce((s, o) => s + (o.d >= from && o.d <= to ? o.v : 0), 0)), [...c.o].reverse().map(o => `${o.d} (${o.raw || '-'}, ${fmt(Math.round(o.v))})`).join(' | ').slice(0, 32000), ...(st ? [(status(I, c) || { t: '' }).t] : [])]));
    } else if (k === 'grp') { file = 'crm_groups'; const { now: N, c: C, p: P, noCmp } = I;
      out = [['กลุ่ม', 'ลูกค้า (คน)', ...(noCmp ? [] : [`ลูกค้าถึง ${I.R.ct}`, `${I.PW} ${I.R.pf} ถึง ${I.R.pt}`, 'ผลต่าง %']), 'ยอดซื้อ']].concat(GRP.map((g, i) => [g[1], N.g[i].n, ...(noCmp ? [] : [C.g[i].n, P.g[i].n, pc(C.g[i].n, P.g[i].n)]), r(N.g[i].v)]), [['รวม', N.n, ...(noCmp ? [] : [C.n, P.n, pc(C.n, P.n)]), r(N.v)]]);
    } else { file = 'crm_products'; out = [['รหัสสินค้า', 'สินค้า', 'ลูกค้าใหม่ (คน)', 'ลูกค้าเก่า (คน)', '% ลูกค้าใหม่']].concat(I.prod.map(p => [p.k, skuToName(p.k), p.a, p.b, +(p.a / (p.a + p.b) * 100).toFixed(1)])); }
    if (window.XLSX) { try { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(out), 'Sheet1'); XLSX.writeFile(wb, file + '.xlsx'); return; } catch (e) { console.error('export', e); } }
    downloadCSV(out, file + '.csv');
  }

  // ===== หน้า · o = { root, from, to } =====
  function render(o) {
    shell(o.root);
    const { root, from, to } = o, I = root._cr = root._cr || {}, ix = index(), U = selU(), tdN = dayN(today()); I.o = o;
    const one = from === to, B = buckets(one ? dayAdd(to, -13) : from, to), PW = I.PW = !B.monthly && prevShiftN(from, to) === 1 ? 'เดือนก่อน' : 'ช่วงก่อน';
    const base = U.size ? ix.list.filter(c => [...U].every(s => c.sk.has(s))) : ix.list;
    base.forEach(c => { c.ago = Math.max(0, tdN - dayN(c.last)); });
    const list = I.list = S.days == null ? base : base.filter(c => c.ago <= S.days);
    const R = I.R = cmpRange(from, to, 'Facebook'), noCmp = I.noCmp = !!(R.none || R.noPrev || S.days != null);
    const N = I.now = stat(list, from, to, true), C = I.c = noCmp ? null : R.ct === to ? N : stat(list, R.cf, R.ct), P = I.p = noCmp ? null : stat(list, R.pf, R.pt);
    I.chip = (a, b) => noCmp || !b || b < a * .1 ? NOCHIP : chipS((a - b) / b * 100, false, R.tip);
    root.querySelector('.cr').classList.remove('sk'); chips(); $('inw').innerHTML = info('nw', TIP.nw());

    const put = (k, v) => { $(k).textContent = v; }, avg = x => x && x.n ? x.v / x.n : 0;
    put('lb', S.skus.length ? 'ลูกค้าที่เคยซื้อสินค้าที่เลือก' : S.days != null ? `ลูกค้าที่ซื้อล่าสุดไม่เกิน ${fmt(S.days)} วัน` : 'ลูกค้า Facebook'); put('tot', fmt(N.n)); $('sub').hidden = !S.skus.length;
    $('totd').innerHTML = noCmp ? `<span>${S.days != null ? 'ไม่เทียบเมื่อกรองวันที่ซื้อล่าสุด' : R.noPrev ? 'ไม่มีข้อมูล' + PW : 'รอข้อมูลเข้าครบ'}</span>` : `${I.chip(C.n, P.n)}<span>${R.ct < to ? `ถึง ${dLbl(R.ct)} ${fmt(C.n)}<br>` : ''}${PW} ${fmt(P.n)}</span>`;
    ['nw', 'rt'].forEach(k => { put(k + '-n', fmt(N[k].n)); put(k + '-v', fmt(N[k].v)); put(k + '-a', N[k].n ? fmt(avg(N[k])) : '—');
      $(k + '-nd').innerHTML = I.chip(C && C[k].n, P && P[k].n); $(k + '-vd').innerHTML = I.chip(C && C[k].v, P && P[k].v); $(k + '-ad').innerHTML = I.chip(avg(C && C[k]), avg(P && P[k])); });
    $('sp').innerHTML = N.n ? [[N.nw.n, NEW, 'ลูกค้าใหม่'], [N.rt.n, OLD, 'ลูกค้าเก่า']].filter(x => x[0]).map(x => `<i style="--c:var(${x[1]});flex:${x[0]} 1 0" title="${x[2]} ${fmt(x[0])} คน">${x[0] / N.n >= .07 ? pct1(x[0] / N.n) : ''}</i>`).join('') : '<i style="--c:var(--bg3);flex:1"></i>';

    // ----- สินค้าที่เลือก: รอบซื้อซ้ำ (ทั้งประวัติ) -----
    I.gap = null;
    if (U.size) {
      // นับการซื้อซ้ำของสินค้าตัวเดียวกันเท่านั้น (เลือกหลายสินค้า = คิดแยกทีละตัวแล้วรวม) · ใช้ลูกค้าทุกคน ไม่ขึ้นกับตัวกรองวันที่ซื้อล่าสุด
      let g = 0, k = 0, inP = 0, rep = 0;
      base.forEach(c => { let r2 = false; const all = new Set();
        U.forEach(u => { const ds = [...new Set(c.o.filter(x => x.t.some(t => t.s.toUpperCase() === u)).map(x => x.d))]; ds.forEach(d => all.add(d)); if (ds.length > 1) { r2 = true; for (let i = 1; i < ds.length; i++) { g += dayN(ds[i]) - dayN(ds[i - 1]); k++; } } });
        c.sd = [...all].sort(); if (r2) rep++; });
      list.forEach(c => { if (c.sd.some(d => d >= from && d <= to)) inP++; });
      I.gap = k ? g / k : null;
      $('sku').innerHTML = [['gap', 'รอบซื้อซ้ำเฉลี่ยของสินค้า', I.gap == null ? '—' : fmt(Math.round(I.gap)) + ' วัน', I.gap == null ? 'ยังไม่มีลูกค้าซื้อซ้ำ' : 'จากการซื้อซ้ำ ' + fmt(k) + ' ครั้ง'], ['pc', 'ลูกค้าที่ซื้อสินค้านี้ในช่วงที่เลือก', fmt(inP) + ' คน', rng(from, to)], ['p2', 'ซื้อสินค้านี้ซ้ำตั้งแต่ 2 ครั้ง', fmt(rep) + ' คน', `${pct1(base.length ? rep / base.length : 0)} จากลูกค้าที่เคยซื้อ ${fmt(base.length)} คน (ทั้งประวัติ)`]]
        .map(x => `<div class="cr-n"><span class="ov2-lb">${x[1]}${info(x[0], TIP[x[0]])}</span><b>${x[2]}</b><span class="ov2-sm">${x[3]}</span></div>`).join('');
    }
    $('sku').hidden = !U.size;

    // ----- กราฟ -----
    const key = B.monthly ? d => d.slice(0, 7) : d => d, cur = daily(list, B.list, key), lastK = key(ix.max);

    const showP = !noCmp && !B.monthly && !one, pd = showP ? prevDayList(from, to) : null; let pv = null;
    if (showP) { const l = pd.filter(Boolean), x = daily(list, l, key), at = new Map(l.map((d, i) => [d, i])); pv = { a: pd.map(d => d ? x.a[at.get(d)] : null), b: pd.map(d => d ? x.b[at.get(d)] : null) }; }
    const done = R.ct || to, capK = B.monthly ? k => dayAdd(fmtDateISO(new Date(+k.slice(0, 4), +k.slice(5, 7), 0)), 0) <= done || (k === to.slice(0, 7) && to <= done && to < today()) : k => k <= done;
    I.D = { keys: B.list, monthly: B.monthly, one, cur, prev: pv, pd, cap: B.list.reduce((m, k, i) => capK(k) ? i : m, -1) };
    // วันที่ยอดยังเข้าไม่ครบ: รายวันไม่วาดเส้น · รายเดือนวาดเป็นเส้นประ (เดือนที่ยังไม่จบ)
    B.list.forEach((k, i) => { if (k > lastK || (!B.monthly && I.D.cap >= 0 && i > I.D.cap)) cur.a[i] = cur.b[i] = null; });
    I.C = cohort(base, ix.min, ix.max, U);
    I.prod = [...N.prod.values()].sort((a, b) => b.a + b.b - a.a - a.b || (a.k < b.k ? -1 : 1));
    drawMatrix(I); drawList(I); drawDaily(I); drawCohort(I); drawGroups(I); drawProd(I);
  }
  window.CrmPage = { shell, render, kit: { index, isGift, itemTxt, histRow, injectCss } };   // kit ใช้ร่วมกับ neverbought.js
})();
