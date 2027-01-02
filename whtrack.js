// whtrack.js (2026-12-24 · จัดกลุ่มใหม่ 2027-01-02) — หน้า Warehouse เมนูคำสั่งซื้อ: อยู่ระหว่างขนส่ง / เสร็จสิ้น / ต้องตรวจสอบ + สรุปรายเดือน
//   whroute.js เป็นตัวเปิด: WHT.show(ชนิด, ร้าน, กลุ่ม) · กลุ่ม = move / done / chk / ret (ret = เปิดจากตัวเลขในสรุปรายเดือนเท่านั้น รายการรอรับคืนปกติอยู่ใน whroute.js)
//   auto = TikTok + Shopee (Mall / 24hr) · สถานะขนส่งดึงเองทุกชั่วโมง (งาน wh-track-sync → ตาราง wh_track)
//   file = TikTok Fasai · Shopee Fasai · Lazada Mall · Lazada 24hr · ทีมอัปไฟล์คำสั่งซื้อย้อนหลัง 30 วัน ทุก ~3 วัน
//     อัปไฟล์ที่นี่ = อัปเดตสถานะพัสดุอย่างเดียว (wh_track_put) ไม่ตัดสต็อก ไม่เพิ่มยอดขาย (คนละทางกับเมนู Upload)
//     ระบบดูเองว่าเป็นไฟล์ร้านไหน: หัวคอลัมน์ = Platform · เทียบเลขคำสั่งซื้อกับที่ระบบรู้จัก (wh_track_shop) = ร้าน
//   รับของคืนแล้ว = เลขคำสั่งซื้ออยู่ในหน้ารับสินค้าตีกลับ หรือชีทตีกลับและเคลมสินค้า (fb_return_orders)
//   เก็บเฉพาะเลขคำสั่งซื้อ / เลขพัสดุ / ขนส่ง / สถานะ / ยอด ไม่อ่านชื่อ ที่อยู่ เบอร์ลูกค้าในไฟล์
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const num = v => Number(v || 0).toLocaleString('en-US'), p2 = n => String(n).padStart(2, '0');
  const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const D = s => new Date(typeof s === 'number' ? s * 1000 : s);
  const fD = s => { if (!s) return '—'; const d = D(s); return `${d.getDate()} ${MON[d.getMonth()]}`; };
  const fT = s => { const d = D(s); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  const fDT = s => s ? `${fD(s)} ${fT(s)}` : '—';
  const info = (t, h) => `<span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>${t}</b><br>${h}</span></span>`;

  const SHOP = { tt: ['tt', 'TikTok', 'Deesay'], sm: ['shp', 'Shopee', 'Mall'], s24: ['shp', 'Shopee', '24hr'], ft: ['tt', 'TikTok', 'Fasai'], fs: ['shp', 'Shopee', 'Fasai'], lm: ['', 'Lazada', 'Mall'], l24: ['', 'Lazada', '24hr'] };
  const FILES = ['ft', 'fs', 'lm', 'l24'], nameOf = s => SHOP[s][1] + ' ' + SHOP[s][2], logo = s => `<span class="lz-logo ${SHOP[s][0]}">${SHOP[s][1]}</span>`;
  const V = {
    auto: { tabs: [['move', 'อยู่ระหว่างขนส่ง'], ['late', 'ล่าช้าผิดปกติ'], ['fail', 'ส่งไม่สำเร็จ'], ['back', 'กำลังตีกลับ'], ['ok', 'ส่งสำเร็จ'], ['ret', 'ขนส่งแจ้งคืนแล้ว รอรับ'], ['done', 'รับคืน / เคลม']], st: { move: ['move'], chk: ['late', 'fail'], done: ['ok', 'done'], ret: ['back', 'ret'] },
      pill: { move: ['อยู่ระหว่างขนส่ง', ''], late: ['ล่าช้าผิดปกติ', 'bad'], fail: ['ส่งไม่สำเร็จ', 'bad'], back: ['กำลังตีกลับ', 'cod'], ok: ['ส่งสำเร็จ', ''], ret: ['ขนส่งแจ้งคืนแล้ว รอรับ', 'cod'], d_got: ['รับคืนแล้ว', 'good'], d_open: ['รอเคลม', 'cod'], d_paid: ['ได้รับยอดเคลมแล้ว', 'good'], d_reject: ['เคลมไม่ได้', ''] } },
    file: { tabs: [['move', 'อยู่ระหว่างขนส่ง'], ['dlv', 'รอลูกค้ายืนยัน'], ['late', 'ล่าช้าผิดปกติ'], ['back', 'รอรับของคืน'], ['ok', 'ส่งสำเร็จ'], ['got', 'รับของคืนแล้ว']], st: { move: ['move', 'dlv'], chk: ['late'], done: ['ok', 'got'], ret: ['back'] },
      pill: { move: ['อยู่ระหว่างขนส่ง', ''], late: ['ล่าช้าผิดปกติ', 'bad'], back: ['รอรับของคืน', 'cod'], dlv: ['รอลูกค้ายืนยัน', ''], ok: ['ส่งสำเร็จ', ''], got: ['รับของคืนแล้ว', ''] } },
  };
  const ST = k => ({ rows: null, at: null, got: 0, err: '', busy: false, g: 'move', s: '', shop: k === 'auto' ? 'tt' : 'lz', base: '', pay: '', car: '', d1: '', d2: '', view: 'list', sum: null, sumAt: 0, rk: '', sumRk: '', back: null, sumErr: '', sumBusy: false, sumOpen: new Set(), pre: null, q: [], page: 1, open: new Set(), ev: {} });
  const X = { on: null, auto: ST('auto'), file: ST('file'), size: 25, up: false, bound: false };
  try { const n = Number(localStorage.getItem('wh_track_size')); if ([25, 50, 100, 500].includes(n)) X.size = n; } catch (e) {}

  // ───── ข้อมูล ─────
  const GRP = { sp: ['sm', 's24'], lz: ['lm', 'l24'] }, shopHit = (s, v) => !v || (GRP[v] ? GRP[v].includes(s) : s === v);   // sp = Shopee ทั้ง 2 ร้าน · lz = Lazada ทั้ง 2 ร้าน
  const TITLE = { move: 'อยู่ระหว่างขนส่ง', done: 'เสร็จสิ้น', chk: 'ต้องตรวจสอบ', ret: 'รอรับคืน' };
  //   ไม่เลือกวันที่ = งานที่ต้องติดตาม + ที่เสร็จใน 7 วันล่าสุด · เลือกช่วงวันที่ = ทุกสถานะของคำสั่งซื้อในช่วงนั้น (ข้อมูลมากกว่า จึงดึงซ้ำห่างกว่า)
  const rkOf = c => c.d1 + '|' + c.d2, rng = c => !!(c.d1 || c.d2);
  async function load(k, force) {
    const c = X[k]; if (c.rk !== rkOf(c)) { c.rows = null; force = true; }
    if (c.busy && force) c.again = true; if (c.busy || (!force && c.rows && Date.now() - c.got < (rng(c) ? 20 : 5) * 60e3)) { draw(); return; }
    c.busy = true; const key = rkOf(c); draw();
    try {
      const j = await Auth.rpc('wh_track_get', { p_kind: k, p_from: c.d1 || null, p_to: c.d2 || null });
      if (key === rkOf(c)) {   // เปลี่ยนช่วงวันที่ระหว่างโหลด = ทิ้งผลนี้ รอผลของช่วงใหม่
      c.rows = (j.rows || []).map(([shop, id, trk, car, t, ship, pay, cod, amt, s, g, fails, why, x, last, done]) => ({ shop, id, trk: trk || '', car: car || '', t, ship, pay, cod, amt, s, g, fails, why, x, last, done }));
      c.at = j.at || {}; c.got = Date.now(); c.err = ''; c.ev = {}; c.rk = key;
      if (!rng(c) && window.WHR) WHR.put(Object.fromEntries((k === 'auto' ? ['tt', 'sm', 's24'] : FILES).map(s => { const n = {}; c.rows.forEach(o => { if (o.shop === s) n[o.s] = (n[o.s] || 0) + 1; }); return [s, n]; })));   // เลขบนเส้นทางพัสดุ = ไม่ขึ้นกับช่วงวันที่ / ตัวกรอง
      }
    } catch (e) { if (key === rkOf(c)) c.err = e.message || 'โหลดข้อมูลไม่สำเร็จ'; }
    c.busy = false; if (c.again) { c.again = false; return load(k, true); }
    draw();
    c.open.forEach(key => loadEv(k, key));
  }
  // สรุปรายเดือน: [เดือนที่สั่งซื้อ, ร้าน, ขนส่ง, สถานะ, จำนวน]
  async function loadSum(k, force) {
    const c = X[k], key = rkOf(c); if (c.sumRk !== key) c.sum = null; if (c.sumBusy) { if (force) c.sumAgain = true; return; }
    if (!force && c.sum && c.sumAt >= (c.got || 0) && Date.now() - c.sumAt < 5 * 60e3) return;   // รายการใหม่กว่าสรุป = ดึงสรุปใหม่ ให้จำนวนตรงกัน
    c.sumBusy = true; if (X.on === k) draw();
    try { const j = await Auth.rpc('wh_track_sum', { p_kind: k, p_from: c.d1 || null, p_to: c.d2 || null }) || []; if (key === rkOf(c)) { c.sum = j; c.sumRk = key; c.sumAt = Date.now(); c.sumErr = ''; } else c.sumAgain = true; } catch (e) { c.sumErr = e.message || 'โหลดข้อมูลไม่สำเร็จ'; }
    c.sumBusy = false; if (c.sumAgain) { c.sumAgain = false; return loadSum(k, true); }
    if (X.on === k) draw();
  }
  const dayOf = t => { if (!t) return ''; const d = D(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
  const monOf = t => { if (!t) return ''; const d = D(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}`; };
  const monName = m => m ? `${MON[Number(m.slice(5)) - 1]} ${Number(m.slice(0, 4)) + 543}` : 'ไม่ระบุ';
  // ชื่อขนส่งแบบรวม (ใช้กับตัวกรองและสรุปรายเดือน) · ขนส่งเดียวกันเขียนต่างกันในแต่ละ Platform
  const CARN = [[/spx|shopee x/i, 'SPX Express'], [/flash/i, 'Flash Express'], [/j\s*&\s*t/i, 'J&T Express'], [/shp food/i, 'SHP Food'], [/instant|ส่งทันที/i, 'Instant Delivery'], [/thai\s*post|ไปรษณีย์/i, 'Thailand Post'], [/kerry|kex/i, 'KEX (Kerry)'], [/^lex/i, 'LEX']];
  const carN = t => { const h = CARN.find(x => x[0].test(t || '')); return h ? h[1] : t || 'ไม่ระบุ'; };
  const keyOf = o => o.shop + '|' + o.id;
  async function loadEv(k, key) {
    const c = X[k]; if (c.ev[key]) return;
    const [s, id] = key.split('|');
    try { c.ev[key] = (await Auth.rpc('wh_track_ev', { p_shop: s, p_order: id })) || []; } catch (e) { c.ev[key] = { err: e.message }; }
    if (X.on === k) drawTable();
  }

  // ───── ตัวกรอง: ร้าน (แถบบน) + การชำระเงิน + ขนส่ง + เลข · ตัวเลขทุกปุ่มและไฟล์ Excel ตามตัวกรองนี้ ─────
  function pass(k, o, skip) {
    const c = X[k];
    return shopHit(o.shop, c.shop) && (skip === 'pay' || !c.pay || (c.pay === 'cod') === !!o.cod) && (skip === 'car' || !c.car || carN(o.car) === c.car)
      && (!c.q.length || c.q.some(q => o.id.toUpperCase().includes(q) || o.trk.toUpperCase().includes(q)));
  }
  const isDone = o => String(o.s).startsWith('d_'), subs = k => X[k].s ? [X[k].s] : V[k].st[X[k].g], inTab = (k, o) => subs(k).includes(isDone(o) ? 'done' : o.s);
  function listOf(k) {
    const c = X[k], S = subs(k), r = (c.rows || []).filter(o => pass(k, o) && inTab(k, o)), rk = o => S.indexOf(isDone(o) ? 'done' : o.s);
    const at = o => k === 'file' ? o.ship || o.t || 0 : o.last || o.t || 0;
    return c.g === 'done' || c.s === 'ret' ? r.sort((a, b) => (b.done || at(b)) - (a.done || at(a))) : r.sort((a, b) => rk(a) - rk(b) || at(a) - at(b));   // ค้างนานสุดอยู่บน
  }
  function dd(id, items, value, onPick) {
    const el = $(id), cur = items.find(x => x[0] === value) || items[0];
    el.innerHTML = `<button type="button" class="ui-dd-btn"><span>${esc(cur[1])}</span></button><div class="ui-dd-menu">${items.map(([v, l]) => `<button type="button" class="ui-dd-item" data-v="${esc(v)}" aria-selected="${v === cur[0]}">${esc(l)}</button>`).join('')}</div>`;
    el._pick = onPick;
  }
  function drawFilters(k) {
    const c = X[k], pick = f => v => { c[f] = v; c.page = 1; c.open.clear(); draw(); };
    const two = GRP[c.base]; $('tkShopF').style.display = two ? '' : 'none';
    dd('tkShop', two ? [[c.base, 'ทั้ง 2 ร้าน'], ...two.map(s => [s, nameOf(s)])] : [[c.base, '']], c.shop, v => { c.shop = v; c.car = ''; c.page = 1; c.open.clear(); draw(); });
    const n = f => { const m = {}; let all = 0; (c.rows || []).forEach(o => { if (!inTab(k, o) || !pass(k, o, f)) return; const v = f === 'pay' ? (o.cod ? 'cod' : 'paid') : carN(o.car); m[v] = (m[v] || 0) + 1; all++; }); return [m, all]; };
    const [pm, pa] = n('pay'), [cm, ca] = n('car');
    dd('tkPay', [['', `ทั้งหมด · ${num(pa)}`], ['cod', `COD · ${num(pm.cod)}`], ['paid', `ชำระแล้ว · ${num(pm.paid)}`]], c.pay, pick('pay'));
    if (c.car && !cm[c.car]) cm[c.car] = 0;
    dd('tkCar', [['', `ทั้งหมด · ${num(ca)}`], ...Object.keys(cm).sort((a, b) => cm[b] - cm[a]).map(v => [v, `${v} · ${num(cm[v])}`])], c.car, pick('car'));
  }

  // ───── วาดหน้า ─────
  const COPY = t => t ? window.whOid(t, ' ') : '—';
  const ago = s => { const m = Math.max(0, Math.floor((Date.now() / 1000 - s) / 60)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60); return d ? `${d} วัน ${h} ชม.` : h ? `${h} ชม.` : `${m} นาที`; };
  const days = s => { const a = new Date(), b = D(s); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); return Math.max(0, Math.round((a - b) / 864e5)); };
  const money = v => v == null ? '—' : Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const brief = t => String(t || '').replace(/ (คาดว่าจะถึง|ซึ่งคาดว่า|ขณะนี้เรา|โดยการจัดส่งจะ|ระบบจะทำการคืนเงิน).*$/, '');   // ข้อความยาวของ Shopee ตัดส่วนท้ายในตาราง (เต็มอยู่ในรายละเอียด)
  const lost = o => o.g === 'lost', pillOf = (k, o) => lost(o) && o.s === 'late' ? ['สูญหาย / เสียหาย', 'bad'] : V[k].pill[o.s];
  const oldFile = a => !a || (Date.now() - new Date(a.at).getTime()) > 3 * 864e5;
  const UPI = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 20h16"/></svg>';
  const INFO = {
    auto: info('สถานะพัสดุ', 'อยู่ระหว่างขนส่ง = ขนส่งรับแล้ว เคลื่อนไหวปกติ<br>ต้องตรวจสอบ = ล่าช้าผิดปกติ + ส่งไม่สำเร็จ<br>ล่าช้าผิดปกติ = ไม่มีความเคลื่อนไหวเกิน 48 ชั่วโมง<br>ส่งไม่สำเร็จ = นำส่งไม่สำเร็จอย่างน้อย 1 ครั้ง และยังไม่ตีกลับ<br>เสร็จสิ้น = ส่งสำเร็จ 7 วันล่าสุด + รับคืน / เคลม<br>รับคืน / เคลม = พัสดุที่ทีมคลังรับคืนแล้ว (7 วันล่าสุด) หรืออยู่ในรายการเคลม รวมที่ขนส่งแจ้งสูญหาย / เสียหาย (30 วันล่าสุด) จัดการต่อในหน้ารับสินค้าตีกลับ<br>พัสดุที่กำลังตีกลับหรือขนส่งแจ้งคืนแล้ว อยู่ในรอรับคืน<br>เลือกช่วงวันที่สั่งซื้อในตัวกรองเพิ่มเติม = พัสดุทุกสถานะของคำสั่งซื้อในช่วงนั้น<br><b>รวม</b> TikTok และ Shopee ของ Deesay ที่สั่งซื้อ 60 วันล่าสุด รวมสินค้าตัวอย่าง (ยอด 0)<br><b>ไม่รวม</b> พัสดุที่ยังรอขนส่งเข้ารับ และพัสดุสูญหายก่อน 1 ธ.ค. 69<br>พัสดุที่ลูกค้าส่งคืนหลังได้รับแล้ว นับทั้งในส่งสำเร็จและรอรับคืน นอกนั้น 1 พัสดุอยู่สถานะเดียว · ตัวเลขบนเส้นทางด้านบนไม่ขึ้นกับตัวกรอง'),
    file: info('สถานะพัสดุ', 'อยู่ระหว่างขนส่ง = จัดส่งแล้ว + รอลูกค้ายืนยัน<br>รอลูกค้ายืนยัน = Lazada แจ้งว่าส่งสำเร็จแล้ว แต่ลูกค้ายังไม่กดยืนยันรับสินค้า (ไม่นับว่าเสร็จสิ้น)<br>ต้องตรวจสอบ = ส่งเกิน 7 วันแล้วยังไม่ถึงลูกค้า หรือสูญหาย<br>เสร็จสิ้น = ส่งสำเร็จ + รับของคืนแล้ว · Lazada นับเฉพาะที่ลูกค้ายืนยันรับสินค้า<br>รับของคืนแล้ว = เลขคำสั่งซื้ออยู่ในหน้ารับสินค้าตีกลับ หรือชีทตีกลับและเคลมสินค้า<br>ส่งไม่สำเร็จ / ผู้ซื้อคืนสินค้า / ยกเลิกหลังมีเลขพัสดุ และยังไม่ได้ลงรับของคืน อยู่ในรอรับคืน<br>เลือกช่วงวันที่สั่งซื้อในตัวกรองเพิ่มเติม = พัสดุทุกสถานะของคำสั่งซื้อในช่วงนั้น<br><b>รวม</b> คำสั่งซื้อ 60 วันล่าสุดจากไฟล์ที่ Upload ในหน้านี้<br><b>ไม่รวม</b> คำสั่งซื้อที่ยังไม่จัดส่ง และที่ยกเลิกก่อนมีเลขพัสดุ<br>ตัวเลขบนเส้นทางด้านบนไม่ขึ้นกับตัวกรอง'),
  };
  const HEAD = {
    auto: () => `<th>เลขพัสดุ</th><th>เลขคำสั่งซื้อ</th><th>เวลาสั่งซื้อ</th><th>สถานะ</th><th class="l">ความเคลื่อนไหวล่าสุด</th><th>ไม่เคลื่อนไหวมา</th><th>ส่งไม่สำเร็จ (ครั้ง)</th><th class="l">เหตุผล</th><th>การชำระเงิน</th><th>ยอด</th>`,
    file: () => `<th>ร้าน</th><th>เลขพัสดุ</th><th>เลขคำสั่งซื้อ</th><th>เวลาสั่งซื้อ</th><th>วันที่ส่ง</th><th>สถานะ</th><th class="l">สถานะในไฟล์</th><th>ส่งไปแล้ว ${info('ส่งไปแล้ว', 'จำนวนวันนับจากวันที่ส่งถึงวันนี้<br>วันที่ส่ง = ตามไฟล์ · Lazada ใช้วันที่ส่งจากเมนู Upload (ไม่มี = วันที่สั่งซื้อ)<br>ตัวแดง = เกิน 7 วันแล้วยังไม่ถึงลูกค้า')}</th><th>รับของคืน ${info('รับของคืน', 'ได้รับแล้ว = เลขคำสั่งซื้ออยู่ในหน้ารับสินค้าตีกลับ หรือชีทตีกลับและเคลมสินค้า<br>ชีทอัปเดตเข้าระบบประมาณวันละครั้ง')}</th><th>การชำระเงิน</th><th>ยอด</th>`,
  };
  const COLN = { auto: 10, file: 11 };
  function row(k, o) {
    const c = X[k], key = keyOf(o), op = c.open.has(key), P = pillOf(k, o), fin = ['ok', 'ret', 'got'].includes(o.s) || isDone(o);
    const trk = `<td>${o.trk.split(', ').map(COPY).join('<br>')}<span class="wh-sub">${esc(o.car || '—')}</span></td>`, oid = `<td>${COPY(o.id)}${k === 'auto' && o.shop !== 'tt' ? `<span class="wh-sub">${o.shop === 'tt' ? 'TikTok' : nameOf(o.shop)}</span>` : ''}</td><td>${fDT(o.t)}</td>`, pill = `<td><span class="wh-pill ${P[1]}">${P[0]}</span></td>`;
    const tail = `<td>${esc(k === 'file' ? (o.cod ? 'COD' : 'ชำระแล้ว') : o.pay || '—')}</td><td>${money(o.amt)}</td>`;
    const d = o.ship ? days(o.ship) : null;
    const tds = k === 'auto'
      ? trk + oid + pill + `<td class="l">${esc(brief(o.x) || '—')}<span class="wh-sub">${fDT(o.last)}</span></td><td class="${!fin && o.last && Date.now() / 1000 - o.last > 172800 ? 'tk-long' : ''}">${fin || !o.last ? '—' : ago(o.last)}</td><td>${o.fails || '—'}</td><td class="l">${esc(o.why || '—')}</td>` + tail
      : `<td>${logo(o.shop)}<span class="wh-sub">${SHOP[o.shop][2]}</span></td>` + trk + oid + `<td>${fD(o.ship)}</td>` + pill + `<td class="l">${esc(o.x || '—')}${o.why ? `<span class="wh-sub">${esc(o.why)}</span>` : ''}</td><td class="${o.s === 'late' ? 'tk-long' : ''}">${fin || d == null ? '—' : d + ' วัน'}</td><td>${o.s === 'got' ? 'ได้รับแล้ว' : o.s === 'back' ? 'ยังไม่ได้รับ' : '—'}</td>` + tail;
    return `<tr class="pick${op ? ' op' : ''}" data-k="${esc(key)}" tabindex="0" aria-expanded="${op}">${tds}</tr>` + (op ? `<tr class="tl"><td colspan="${COLN[k]}">${evHtml(k, o, c.ev[key])}</td></tr>` : '');
  }
  const goRet = o => ['ok', 'dlv'].includes(o.s) || !window.WHRET ? '' : `<div style="margin-top:10px;text-align:left"><button type="button" class="wh-link" data-ret="${esc(o.trk.split(', ')[0] || o.id)}">เปิดในหน้ารับสินค้าตีกลับ</button></div>`;
  const evHtml = (k, o, ev) => evList(k, o, ev) + goRet(o);
  function evList(k, o, ev) {
    if (!ev) return '<span class="wh-sub">กำลังโหลด…</span>';
    if (ev.err) return `<span class="wh-sub">โหลดรายละเอียดไม่สำเร็จ: ${esc(ev.err)}</span>`;
    const L = ev.map(e => ({ d: k === 'file' ? 'ไฟล์ ' + fD(e.t) : fDT(e.t), x: e.x, k: e.k }));
    if (k === 'file') { if (o.ship) L.push({ d: fD(o.ship), x: 'ส่งออกจากคลัง', k: '' }); }
    return L.length ? `<div class="tk-tl">${L.map(e => `<div class="${esc(e.k)}"><i></i><em>${e.d}</em><span>${esc(e.x)}</span></div>`).join('')}</div>` : '<span class="wh-sub">ยังไม่มีความเคลื่อนไหวจากขนส่ง</span>';
  }
  function drawTable() {
    const k = X.on, c = X[k]; if (!k) return;
    const list = listOf(k), pages = Math.max(1, Math.ceil(list.length / X.size)); if (c.page > pages) c.page = pages;
    const view = list.slice((c.page - 1) * X.size, c.page * X.size);
    $('tkBody').innerHTML = view.map(o => row(k, o)).join('');
    const e = $('tkEmpty'); e.style.display = view.length ? 'none' : 'block';
    e.textContent = c.rows ? (c.rows.length || k === 'auto' || rng(c) ? 'ไม่มีพัสดุในสถานะนี้ตามตัวกรองที่เลือก' : 'ยังไม่มีไฟล์ · กด Upload ไฟล์ เพื่อเริ่มติดตามพัสดุ') : c.err ? 'โหลดข้อมูลไม่สำเร็จ · กด "ค้นหา" อีกครั้ง' : 'กำลังโหลด…';
    $('tkPgInfo').textContent = view.length ? `${num((c.page - 1) * X.size + 1)}–${num(Math.min(c.page * X.size, list.length))} จาก ${num(list.length)} พัสดุ` : '';
    $('tkPgBtns').innerHTML = pages > 1 ? `<button class="wh-btn sm" data-p="-1" type="button" ${c.page <= 1 ? 'disabled' : ''}>‹ ก่อนหน้า</button><span>หน้า ${c.page} / ${num(pages)}</span><button class="wh-btn sm" data-p="1" type="button" ${c.page >= pages ? 'disabled' : ''}>ถัดไป ›</button>` : '';
    [...$('tkPgSize').children].forEach(b => b.classList.toggle('on', Number(b.dataset.v) === X.size));
    c.n = list.length;
  }
  function chip(k) {
    const c = X[k], el = $('stTrk'), rows = [], ats = [];
    if (k === 'auto') ['tt', 'sm', 's24'].filter(s => c.view === 'sum' || shopHit(s, c.shop)).forEach(s => { const a = c.at && c.at[s]; if (a) ats.push(new Date(a)); rows.push([s === 'tt' ? 'TikTok' : nameOf(s), s === 'tt' ? 'tiktok' : 'shopee', a ? fDT(a) : '—', 'ทุกชั่วโมง']); });
    else FILES.filter(s => c.view === 'sum' || shopHit(s, c.base)).forEach(s => { const a = c.at && c.at[s]; if (a) ats.push(new Date(a.at)); rows.push([nameOf(s), SHOP[s][1].toLowerCase(), a ? fDT(a.at) : '—', 'ตามไฟล์ที่ Upload']); });
    const t = ats.length ? new Date(k === 'auto' ? Math.min(...ats) : Math.max(...ats)) : null, stale = k === 'auto' && t && Date.now() - t > 3 * 36e5;   // ดึงเองทุกชั่วโมง ขาดเกิน 3 ชั่วโมง = แจ้ง
    const err = c.err || (c.view === 'sum' && c.sumErr) || (stale ? 'สถานะขนส่งไม่อัปเดตตั้งแต่ ' + fDT(t) + ' กรุณาแจ้งผู้ดูแลระบบ' : '');
    el.classList.toggle('bad', !!err); el.title = err;
    el.textContent = err ? '1 alert' : c.busy ? (c.rows ? 'กำลังอัปเดต…' : 'กำลังโหลด…') : t ? 'Updated ' + (k === 'file' || t.toDateString() !== new Date().toDateString() ? fDT(t) : fT(t)) : 'ยังไม่มีข้อมูล';
    if (window.whNote) window.whNote('track', rows, '');
  }
  function drawFiles() {
    const c = X.file;
    $('tkTiles').innerHTML = FILES.filter(s => c.view === 'sum' || shopHit(s, c.base)).map(s => { const a = c.at && c.at[s], old = oldFile(a);
      return `<div class="lz-shop ${old ? 'old' : 'done'}"><div class="lz-h"><span class="lz-dot"></span>${logo(s)}<b>${SHOP[s][2]}</b></div><div class="lz-st">${a ? `<b>${num(a.n)}</b> คำสั่งซื้อ<span class="wh-sub">Upload ล่าสุด ${fDT(a.at)}${old ? ' · เกิน 3 วัน' : ''}</span>` : `<span class="lz-none">${c.rows ? 'ยังไม่มีไฟล์' : 'กำลังโหลด…'}</span><span class="wh-sub">&nbsp;</span>`}</div></div>`; }).join('');
  }
  function draw() {
    const k = X.on; if (!k) return;
    const c = X[k], sum = c.view === 'sum'; drawFilters(k); chip(k);
    $('tkFile').hidden = k !== 'file'; if (k === 'file') drawFiles();
    const n = {}; let all = 0; (c.rows || []).forEach(o => { if (!pass(k, o)) return; const g = isDone(o) ? 'done' : o.s; n[g] = (n[g] || 0) + 1; if (V[k].st[c.g].includes(g)) all++; });
    const L = V[k].st[c.g], lab = s => V[k].tabs.find(x => x[0] === s)[1], btn = (s, l, v) => `<button type="button" data-v="${s}" class="${c.s === s ? 'on' : ''}">${l}<small>${c.rows ? num(v) : ''}</small></button>`;
    $('tkT').textContent = sum ? 'สรุปรายเดือน' : TITLE[c.g];
    $('tkSeg').innerHTML = L.length > 1 && !(k === 'file' && c.g === 'move' && c.base !== 'lz') ? btn('', 'ทั้งหมด', all) + L.map(s => btn(s, lab(s), n[s])).join('') : '';
    $('tkSegI').innerHTML = sum ? '' : INFO[k]; $('tkHead').innerHTML = `<tr>${HEAD[k]()}</tr>`;
    [...$('tkKind').children].forEach(b => b.classList.toggle('on', b.dataset.v === k)); $('v-print').classList.toggle('tk-sum', sum);
    $('tkBack').textContent = c.back ? 'กลับไปสรุปรายเดือน' : 'กลับไปรายการพัสดุ'; $('tkBack').style.display = sum || c.back ? '' : 'none';
    const act = [c.base !== c.shop, c.pay, c.car, rng(c), c.q.length].filter(Boolean).length; $('tkMore').innerHTML = 'ตัวกรองเพิ่มเติม' + (act ? `<b>${act}</b>` : ''); $('tkBar').hidden = !(sum || X.more); $('tkMore').setAttribute('aria-expanded', !!X.more);
    if (window.WHR) WHR.draw();
    if (sum) drawSum(k); else drawTable();
  }

  // ───── สรุปรายเดือน: เดือนที่สั่งซื้อ → ช่องทางการขาย → ขนส่ง (กดแถวช่องทางเพื่อกาง) · กดตัวเลขที่ยังไม่เสร็จสิ้น = เปิดรายการ ─────
  const SUM = {
    auto: { fin: [['ok', 'ส่งสำเร็จ'], ['ret', 'ขนส่งแจ้งคืนแล้ว'], ['lost', 'สูญหาย / เสียหาย']], open: [['move', 'อยู่ระหว่างขนส่ง'], ['late', 'ล่าช้าผิดปกติ'], ['fail', 'ส่งไม่สำเร็จ'], ['back', 'กำลังตีกลับ']] },
    file: { fin: [['ok', 'ส่งสำเร็จ'], ['got', 'รับของคืนแล้ว'], ['lost', 'สูญหาย / เสียหาย']], open: [['move', 'อยู่ระหว่างขนส่ง'], ['dlv', 'รอลูกค้ายืนยัน'], ['late', 'ล่าช้าผิดปกติ'], ['back', 'รอรับของคืน']] },
  };
  const SUMI = {
    auto: info('สรุปรายเดือน', 'จำนวนพัสดุแยกตามเดือนที่สั่งซื้อและช่องทางการขาย · กดชื่อช่องทางเพื่อดูแยกขนส่ง<br>คงเหลือ = พัสดุที่ยังไม่เสร็จสิ้น<br>เสร็จสิ้น (%) = (ส่งสำเร็จ + คืนถึงร้านแล้ว + สูญหาย / เสียหาย) ÷ ทั้งหมด<br><b>รวม</b> พัสดุที่ขนส่งรับแล้ว รวมสินค้าตัวอย่าง<br><b>ไม่รวม</b> พัสดุที่ยังรอขนส่งเข้ารับ และการขอคืนสินค้าหลังได้รับแล้ว<br>สูญหาย / เสียหาย = ขนส่งแจ้งแล้ว รวมที่ยังรอเคลม<br>แสดงตั้งแต่ พ.ย. 2569<br>กดตัวเลขที่มีเส้นประเพื่อดูรายการ'),
    file: info('สรุปรายเดือน', 'จำนวนพัสดุแยกตามเดือนที่สั่งซื้อและช่องทางการขาย ตามไฟล์ที่ Upload · กดชื่อช่องทางเพื่อดูแยกขนส่ง<br>คงเหลือ = พัสดุที่ยังไม่เสร็จสิ้น<br>เสร็จสิ้น (%) = (ส่งสำเร็จ + รับของคืนแล้ว + สูญหาย / เสียหาย) ÷ ทั้งหมด<br>ส่งสำเร็จของ Lazada = เฉพาะที่ลูกค้ายืนยันรับสินค้า · ที่ขนส่งส่งถึงแล้วแต่ยังไม่ยืนยัน อยู่ในรอลูกค้ายืนยัน<br><b>ไม่รวม</b> คำสั่งซื้อที่ยังไม่จัดส่ง และที่ยกเลิกก่อนมีเลขพัสดุ<br>สูญหาย / เสียหาย = คำสั่งซื้อเกิน 60 วันแล้ว (ภายใน 60 วันนับในล่าช้าผิดปกติ เพื่อติดตามเคลม)<br>แสดงตั้งแต่ พ.ย. 2569<br>กดตัวเลขที่มีเส้นประเพื่อดูรายการ'),
  };
  const chName = s => s === 'tt' ? 'TikTok' : nameOf(s);
  function sumRows(k) {   // → แถวเรียง เดือนใหม่บน → ช่องทาง → ขนส่ง · { m, shop: '' = รวมเดือน, car: '' = รวมช่องทาง, n: {สถานะ: จำนวน}, all, left }
    const c = X[k], M = {}, S = SUM[k], mk = (m, shop, car) => ({ m, shop, car, n: {}, all: 0, left: 0 }), T = mk('', '', '');
    const add = (o, s, n) => { o.n[s] = (o.n[s] || 0) + n; o.all += n; if (S.open.some(x => x[0] === s)) o.left += n; };
    (c.sum || []).forEach(([m, shop, raw, s, n]) => {
      const car = carN(raw), g = M[m] ??= { t: mk(m, '', ''), h: {} }, h = g.h[shop] ??= { t: mk(m, shop, ''), c: {} };
      [T, g.t, h.t, h.c[car] ??= mk(m, shop, car)].forEach(o => add(o, s, n));
    });
    const out = [];
    Object.keys(M).sort().reverse().forEach(m => {
      out.push(M[m].t);
      (k === 'auto' ? ['tt', 'sm', 's24'] : FILES).filter(s => M[m].h[s]).forEach(s => out.push(M[m].h[s].t, ...Object.values(M[m].h[s].c).sort((a, b) => b.all - a.all)) && (out[out.length - 1].end = true));
    });
    return { rows: out, T };
  }
  const pct = r => r.all ? (r.left ? Math.min(99.9, Math.floor((r.all - r.left) / r.all * 1000) / 10) : 100).toFixed(1) + '%' : '—';
  function drawSum(k) {
    const c = X[k], S = SUM[k], { rows, T } = sumRows(k);
    $('tkSumHead').innerHTML = `<tr><th rowspan="2" class="l">เดือนที่สั่งซื้อ / ช่องทางการขาย</th><th rowspan="2">ทั้งหมด</th><th colspan="${S.fin.length}" class="g1">เสร็จสิ้น</th><th colspan="${S.open.length + 1}" class="g1">ยังไม่เสร็จสิ้น</th><th rowspan="2" class="g1">เสร็จสิ้น (%)</th></tr><tr>${S.fin.map((x, i) => `<th class="${i ? '' : 'g1'}">${x[1]}</th>`).join('')}${S.open.map((x, i) => `<th class="${i ? '' : 'g1'}">${x[1]}</th>`).join('')}<th>คงเหลือ</th></tr>`;
    const go = (r, s, v) => !v ? '—' : r === T ? num(v) : `<button type="button" class="tk-go" data-m="${esc(r.m)}" data-h="${r.shop}" data-c="${esc(r.car)}" data-s="${s}">${num(v)}</button>`;
    const tds = r => `<td>${num(r.all)}</td>${S.fin.map((x, i) => `<td class="${i ? '' : 'g1'}">${r.n[x[0]] ? num(r.n[x[0]]) : '—'}</td>`).join('')}${S.open.map((x, i) => `<td class="${i ? '' : 'g1'}${r === T ? '' : x[0] === 'back' && r.n.back ? ' tk-warn' : r.n[x[0]] && !['move', 'dlv'].includes(x[0]) ? ' tk-long' : ''}">${go(r, x[0], r.n[x[0]])}</td>`).join('')}<td><b>${r.left ? num(r.left) : '—'}</b></td><td class="g1">${r.all && !r.left ? '<span class="ui-chip up">เรียบร้อย</span>' : pct(r)}</td>`;
    const opn = r => c.sumOpen.has(r.m + r.shop), chs = rows.filter(r => r.shop && !r.car), allOpen = chs.length > 0 && chs.every(opn);
    $('tkSumBody').innerHTML = rows.filter(r => !r.car || opn(r)).map(r => !r.shop ? `<tr class="tk-mon"><td class="l">${monName(r.m)}</td>${tds(r)}</tr>`
      : r.car ? `<tr class="tk-carr${r.end ? ' end' : ''}"><td class="l tk-car">${esc(r.car)}</td>${tds(r)}</tr>`
      : `<tr class="tk-ch${opn(r) ? ' op' : ''}" data-k="${r.m + r.shop}"><td class="l"><button type="button" class="tk-x" aria-expanded="${opn(r)}"><i></i>${chName(r.shop)}</button></td>${tds(r)}</tr>`).join('') + (rows.length ? `<tr class="ui-sum"><td class="l">รวมทุกเดือน</td>${tds(T)}</tr>` : '');
    $('tkSumX').textContent = allOpen ? 'ซ่อนขนส่ง' : 'แสดงขนส่งทั้งหมด'; $('tkSumX').hidden = !chs.length;
    $('tkSumI').innerHTML = SUMI[k] + (rng(c) ? `<span class="wh-sub" style="display:inline;margin-left:8px">เฉพาะคำสั่งซื้อ ${c.d1 ? fD(c.d1 + 'T00:00') : 'แรกสุด'} – ${c.d2 ? fD(c.d2 + 'T00:00') : 'ล่าสุด'}</span>` : '');
    const e = $('tkSumEmpty'); e.style.display = rows.length ? 'none' : 'block'; e.textContent = c.sumErr ? 'โหลดข้อมูลไม่สำเร็จ: ' + c.sumErr : c.sum ? (k === 'file' ? 'ยังไม่มีไฟล์ · กด Upload ไฟล์ เพื่อเริ่มติดตามพัสดุ' : 'ไม่มีข้อมูล') : 'กำลังโหลด…';
    c.n = rows.length;
  }
  function excelSum(k) {
    const S = SUM[k], { rows, T } = sumRows(k), cols = [...S.fin, ...S.open], d = new Date(); if (!rows.length) return;
    const line = (r, ...a) => [...a, r.all, ...cols.map(x => r.n[x[0]] || 0), r.left, r.all ? Math.floor((r.all - r.left) / r.all * 1000) / 10 : ''];
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['เดือนที่สั่งซื้อ', 'ช่องทางการขาย', 'ขนส่ง', 'ทั้งหมด', ...cols.map(x => x[1]), 'คงเหลือ', 'เสร็จสิ้น (%)'], ...rows.map(r => line(r, monName(r.m), r.shop ? chName(r.shop) : 'รวม', r.car || 'รวม')), line(T, 'รวมทุกเดือน', '', '')]), 'data');
    XLSX.writeFile(wb, `สรุปพัสดุรายเดือน_${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}.xlsx`);
  }

  // ───── Excel (ทุกแถวตามตัวกรอง) ─────
  function excel() {
    const k = X.on, c = X[k]; if (c.view === 'sum') { excelSum(k); return; }
    const L = listOf(k); if (!L.length) return;
    const dt = s => { if (!s) return ''; const d = D(s); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${fT(s)}`; };
    const rows = k === 'auto' ? [['ร้าน', 'เลขพัสดุ', 'ขนส่ง', 'เลขคำสั่งซื้อ', 'วันที่สั่ง', 'สถานะ', 'ความเคลื่อนไหวล่าสุด', 'เวลาล่าสุด', 'ส่งไม่สำเร็จ (ครั้ง)', 'เหตุผล', 'การชำระเงิน', 'ยอด'], ...L.map(o => [nameOf(o.shop), o.trk, o.car, o.id, dt(o.t), pillOf(k, o)[0], o.x || '', dt(o.last), o.fails || 0, o.why || '', o.pay || '', o.amt == null ? '' : Number(o.amt)])]
      : [['ร้าน', 'เลขพัสดุ', 'ขนส่ง', 'เลขคำสั่งซื้อ', 'วันที่สั่ง', 'วันที่ส่ง', 'สถานะ', 'สถานะในไฟล์', 'เหตุผล', 'ส่งไปแล้ว (วัน)', 'รับของคืน', 'การชำระเงิน', 'ยอด'], ...L.map(o => [nameOf(o.shop), o.trk, o.car, o.id, dt(o.t), dt(o.ship).slice(0, 10), pillOf(k, o)[0], o.x || '', o.why || '', o.ship && !['ok', 'got'].includes(o.s) ? days(o.ship) : '', o.s === 'got' ? 'ได้รับแล้ว' : o.s === 'back' ? 'ยังไม่ได้รับ' : '', o.cod ? 'COD' : 'ชำระแล้ว', o.amt == null ? '' : Number(o.amt)])];
    const wb = XLSX.utils.book_new(), d = new Date(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'data');
    XLSX.writeFile(wb, `ติดตามพัสดุ_${c.s ? V[k].tabs.find(x => x[0] === c.s)[1].replace(/ \/ /g, '_') : TITLE[c.g]}_${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}.xlsx`);
  }

  // ───── อ่านไฟล์คำสั่งซื้อ (export จาก Seller Center) ─────
  const PLAT = {
    tiktok: { name: 'TikTok', id: ['Order ID'], st: ['Order Status'], sub: ['Order Substatus'], why: ['Cancel Reason'], t: ['Created Time'], ship: ['Shipped Time'], ship2: ['RTS Time'], done: ['Delivered Time'], trk: ['Tracking ID'], car: ['Shipping Provider Name'], pay: ['Payment Method'], amt: ['Order Amount'] },
    shopee: { name: 'Shopee', id: ['หมายเลขคำสั่งซื้อ'], st: ['สถานะการสั่งซื้อ'], sub: ['สถานะการคืนเงินหรือคืนสินค้า'], why: ['เหตุผลในการยกเลิกคำสั่งซื้อ'], t: ['วันที่ทำการสั่งซื้อ'], ship: ['เวลาส่งสินค้า'], done: ['เวลาที่ทำการสั่งซื้อสำเร็จ'], trk: ['*หมายเลขติดตามพัสดุ', 'หมายเลขติดตามพัสดุ'], car: ['ตัวเลือกการจัดส่ง'], pay: ['ช่องทางการชำระเงิน'], amt: ['จำนวนเงินทั้งหมด'] },
    lazada: { name: 'Lazada', id: ['orderNumber'], st: ['status'], why: ['buyerFailedDeliveryReason'], t: ['createTime'], done: ['deliveredDate'], trk: ['trackingCode'], car: ['shippingProvider'], pay: ['payMethod'], amt: ['paidPrice'] },
  };
  const NEED = ['id', 'st', 't', 'trk'];
  const col = (H, names) => { for (const n of names || []) { const i = H.findIndex(h => h.toLowerCase() === n.toLowerCase()); if (i >= 0) return i; } return -1; };
  const EN = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  function ts(v) {   // → "YYYY-MM-DDTHH:MM:00" เวลาไทยตามไฟล์
    if (v instanceof Date) { const d = new Date(Math.round(v.getTime() / 60000) * 60000); return isNaN(d) ? '' : `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}:00`; }
    const s = String(v ?? '').trim(); let m;
    if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[\s,T]+(\d{1,2}):(\d{2}))?/))) m = [0, m[3], m[2], m[1], m[4], m[5]];
    else if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[\s,T]+(\d{1,2}):(\d{2}))?/))) ;
    else if ((m = s.match(/^(\d{1,2})[\s-]+([A-Za-z]{3})[A-Za-z]*[\s-]+(\d{4})(?:[\s,T]+(\d{1,2}):(\d{2}))?/)) && EN[m[2].toLowerCase()]) m = [0, m[3], EN[m[2].toLowerCase()], m[1], m[4], m[5]];
    else return '';
    if (+m[2] < 1 || +m[2] > 12 || +m[3] < 1 || +m[3] > 31) return '';
    return `${m[1]}-${p2(m[2])}-${p2(m[3])}T${p2(m[4] || 0)}:${p2(m[5] || 0)}:00`;
  }
  // สถานะในไฟล์ → กลุ่ม (null = ยังไม่จัดส่ง ไม่ต้องติดตาม) + ข้อความที่แสดง
  function groupOf(plat, st, sub, why, trk) {
    const s = st.toLowerCase(), b = sub.toLowerCase(), lostW = /สูญหาย|\blost\b/i;
    if (/ยกเลิก|cancel/.test(s)) return lostW.test(why) ? ['lost', 'พัสดุสูญหาย'] : [trk ? 'back' : 'cx', 'ยกเลิกแล้ว'];
    if (plat === 'lazada') {
      if (lostW.test(s)) return ['lost', 'พัสดุสูญหาย'];
      if (/returning to seller/.test(s)) return ['back', 'กำลังตีกลับ'];
      if (/package returned/.test(s)) return ['back', 'พัสดุตีกลับ'];
      if (/return/.test(s)) return ['back', 'ผู้ซื้อคืนสินค้า'];
      if (/^delivered/.test(s)) return ['ok', 'ส่งสำเร็จ'];
      if (/^confirmed/.test(s)) return ['ok', 'ลูกค้ายืนยันรับสินค้า'];
      if (/shipped|in transit|out for delivery/.test(s)) return ['move', 'จัดส่งแล้ว'];
      if (/failed/.test(s)) return ['back', 'ส่งไม่สำเร็จ'];
      return [null, st];
    }
    if (plat === 'shopee') {
      if (/ยอมรับแล้ว|ข้อพิพาท|accepted|dispute/.test(b)) return ['back', 'ผู้ซื้อขอคืนสินค้า', sub];
      if (/ได้รับสินค้าแล้ว/.test(s)) return ['ok', 'ผู้ซื้อได้รับสินค้าแล้ว'];
      if (/สำเร็จ|completed|delivered/.test(s)) return ['ok', st];
      if (/^การจัดส่ง|^จัดส่งแล้ว|shipping|shipped/.test(s)) return ['move', 'อยู่ระหว่างขนส่ง'];
      return [null, st];
    }
    if (/เสร็จสมบูรณ์|จัดส่งสำเร็จ|completed|delivered/.test(s + ' ' + b)) return ['ok', sub || st];
    if (/ระหว่างขนส่ง|in transit|จัดส่งแล้ว|^shipped/.test(s + ' ' + b)) return ['move', sub || st];
    return [null, sub || st];
  }
  function parse(aoa) {   // aoa = แถวทั้งหมดของแผ่นงาน → { plat, orders, n } | null (หัวตารางไม่ใช่)
    const H = (aoa[0] || []).map(x => String(x ?? '').replace(/^\ufeff/, '').trim()), plat = Object.keys(PLAT).find(p => NEED.every(f => col(H, PLAT[p][f]) >= 0)); if (!plat) return null;
    const C = {}; Object.keys(PLAT[plat]).forEach(f => { if (f !== 'name') C[f] = col(H, PLAT[plat][f]); });
    let asof = ''; const seen = v => { if (v > asof) asof = v; };   // เวลาล่าสุดในไฟล์ = ไฟล์ใหม่แค่ไหน
    const W = { back: 4, lost: 3, move: 2, ok: 1, cx: 0 }, m = new Map(), all = new Set(); let bad = 0;
    aoa.slice(1).forEach(r => {
      const g = f => C[f] >= 0 ? r[C[f]] : '', tx = f => { const v = String(g(f) ?? '').trim(); return v === '-' || v === 'null' ? '' : v; };
      const rid = g('id'); if (rid === '' || rid == null) return;
      const id = String(rid).trim(); if (typeof rid === 'number' ? !Number.isSafeInteger(rid) : /^\d+(\.\d+)?e\+\d+$/i.test(id)) { bad++; return; }   // Excel ปัดเลขคำสั่งซื้อ
      if (!/^[0-9A-Z]{6,40}$/i.test(id) || !/\d/.test(id)) return;   // แถวคำอธิบายคอลัมน์
      all.add(id); ['t', 'ship', 'ship2', 'done'].forEach(f => seen(ts(g(f))));
      const trk = tx('trk'), why = tx('why').replace(/<[^>]+>/g, ' ').replace(/^.*เหตุผล\s*:\s*/s, '').trim(), [gr, st, w2] = groupOf(plat, tx('st'), tx('sub'), why, trk); if (!gr) return;
      const amt = Number(String(g('amt') ?? '').replace(/[^\d.-]/g, '')) || null, car = plat === 'shopee' ? tx('car').split('-').pop().trim() : tx('car');
      const o = m.get(id); if (!o) { m.set(id, { id, trks: trk ? [trk] : [], car, t: ts(g('t')), ship: ts(g('ship')) || ts(g('ship2')), done: ts(g('done')), pay: tx('pay').slice(0, 60), cod: /ปลายทาง|cash on delivery|\bcod\b/i.test(tx('pay')), amt, g: gr, st, why: gr === 'ok' || gr === 'move' ? '' : w2 || why }); return; }
      if (plat === 'lazada') o.amt = Math.round(((o.amt || 0) + (amt || 0)) * 100) / 100;   // Lazada 1 แถว = 1 ชิ้น · TikTok / Shopee ยอดทั้งคำสั่งซื้อซ้ำทุกแถว
      if (trk && !o.trks.includes(trk)) o.trks.push(trk); if (!o.car) o.car = car;
      if (plat === 'lazada' && gr === 'ok' && o.g === 'ok' && st === 'ส่งสำเร็จ') o.st = st;   // มีชิ้นที่ลูกค้ายังไม่ยืนยัน = ทั้งคำสั่งซื้อยังไม่ยืนยัน
      if (W[gr] > W[o.g]) { if (trk) o.trks = [trk, ...o.trks.filter(x => x !== trk)]; o.g = gr; o.st = st; o.why = gr === 'ok' || gr === 'move' ? '' : w2 || why; }
    });
    return { plat, orders: [...m.values()].filter(o => o.t), n: all.size, ids: [...all], bad, asof };
  }
  const readFile = f => f.arrayBuffer().then(b => {
    const wb = XLSX.read(new Uint8Array(b), { type: 'array', cellDates: true, ...(/\.csv$/i.test(f.name) ? { raw: true, codepage: 65001 } : {}) });
    for (const n of wb.SheetNames) { const x = parse(XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '' })); if (x) return x; }
    throw new Error('ไม่ใช่ไฟล์คำสั่งซื้อของ TikTok / Shopee / Lazada');
  });
  async function shopOf(x) {
    const r = await Auth.rpc('wh_track_shop', { p_plat: x.plat, p_ids: x.ids });
    if (x.plat === 'lazada') { if (r.lm === r.l24) throw new Error('ระบุไม่ได้ว่าเป็น Lazada Mall หรือ Lazada 24hr (ไม่พบเลขคำสั่งซื้อที่เคย Upload ไว้)'); return r.lm > r.l24 ? 'lm' : 'l24'; }
    if (r.deesay > r.fasai) throw new Error(`เป็นไฟล์ ${PLAT[x.plat].name} ของ Deesay ซึ่งระบบอัปเดตสถานะพัสดุให้เอง ไม่ต้อง Upload`);   // คำสั่งซื้อของ Deesay อยู่ในระบบครบ ไม่พบเลย = ไฟล์ของ Fasai (รวมการ Upload ครั้งแรก)
    x.first = !r.fasai;
    return x.plat === 'tiktok' ? 'ft' : 'fs';
  }
  async function upload(files) {
    if (X.up || !files.length) return; X.up = true;
    const st = $('tkUpSt'), say = (t, c) => { st.textContent = t; st.className = 'wh-sub ' + (c || ''); };
    say(`กำลังอ่าน ${num(files.length)} ไฟล์…`);
    try {
      const got = [], errs = [];
      for (const f of files) { try { const x = await readFile(f); if (!x.orders.length) throw new Error(x.bad ? 'เลขคำสั่งซื้อในไฟล์ถูก Excel ปัดเลข กรุณาใช้ไฟล์ที่ดาวน์โหลดจาก Seller Center โดยตรง' : 'ไม่พบคำสั่งซื้อที่จัดส่งแล้ว'); const shop = await shopOf(x); got.push({ ...x, file: f.name, shop }); } catch (e) { errs.push(`${f.name}: ${e.message}`); } }
      if (!got.length) throw new Error(errs.join(' · '));
      say(''); const span = l => { const a = l.map(o => o.t).sort(); return `สั่งซื้อ ${fD(a[0])} – ${fD(a[a.length - 1])}`; };
      const ok = await uiConfirm('Upload ไฟล์คำสั่งซื้อย้อนหลัง', { text: got.map(x => `${nameOf(x.shop)} · ${num(x.n)} คำสั่งซื้อ · ${span(x.orders)}`).join('\n') + (got.some(x => x.first) ? '\n\nไม่พบเลขคำสั่งซื้อในระบบ จึงบันทึกเป็นร้าน Fasai กรุณาตรวจสอบชื่อร้านก่อน Upload' : '') + (errs.length ? '\n\nไฟล์ที่ไม่ใช้\n' + errs.join('\n') : '') + '\n\nอัปเดตเฉพาะสถานะพัสดุ ไม่ตัดสต็อก และไม่เพิ่มยอดขาย', ok: 'Upload', tone: errs.length ? 'bad' : 'pri' });
      if (!ok) { say(''); return; }
      say('กำลังบันทึก…');
      let old = 0; got.sort((a, b) => a.asof < b.asof ? -1 : 1);   // ทีละไฟล์ เก่า → ใหม่ เลขซ้ำหลายไฟล์ = ใช้ไฟล์ที่ใหม่กว่า
      for (const x of got) old += Number((await Auth.rpc('wh_track_put', { p_files: [{ shop: x.shop, file: x.file, n: x.n }], p_rows: x.orders.map(o => ({ shop: x.shop, asof: x.asof, ...o })) })).old) || 0;
      say(`Upload แล้ว ${num(got.length)} ไฟล์ · ${got.map(x => nameOf(x.shop) + ' ' + num(x.n)).join(' · ')} คำสั่งซื้อ` + (old ? ` · ${num(old)} คำสั่งซื้อไม่อัปเดต เพราะมีสถานะจากไฟล์ที่ใหม่กว่า` : '') + (errs.length ? ' · ไม่ใช้: ' + errs.join(' · ') : ''), errs.length || old ? 'bad' : 'ok');
      await load('file', true); X.file.sumAt = 0; if (X.file.view === 'sum') loadSum('file', true);
    } catch (e) { say('Upload ไม่สำเร็จ: ' + e.message, 'bad'); }
    finally { X.up = false; }
  }
  // ประวัติการ Upload (กล่อง · แบ่งหน้า 10 แถว)
  async function history() {
    let L, pg = 1; const box = h => { $('dlg').innerHTML = `<h2>ประวัติการ Upload</h2><div class="s">ไฟล์คำสั่งซื้อย้อนหลังสำหรับติดตามสถานะพัสดุ</div>${h}`; $('dlg').classList.add('wide'); $('ov').classList.add('on'); };
    box('<div class="wh-empty" style="display:block">กำลังโหลด…</div>');
    try { L = await Auth.rpc('wh_track_log_list', {}); } catch (e) { box(`<div class="wh-empty" style="display:block">โหลดข้อมูลไม่สำเร็จ: ${esc(e.message)}</div>`); return; }
    const day = v => v ? fD(v + 'T00:00:00') : '—';
    const go = () => {
      const n = Math.max(1, Math.ceil(L.length / 10));
      box((L.length ? `<table class="wh-t"><thead><tr><th>เวลา</th><th>ร้าน</th><th class="l">ไฟล์</th><th>คำสั่งซื้อ</th><th>วันที่สั่งซื้อ</th><th>โดย</th></tr></thead><tbody>${L.slice((pg - 1) * 10, pg * 10).map(r => `<tr><td>${fDT(r.at)}</td><td>${logo(r.shop)} ${SHOP[r.shop][2]}</td><td class="l" style="word-break:break-all">${esc(r.file || '—')}</td><td>${num(r.n)}</td><td>${day(r.from)} – ${day(r.to)}</td><td>${esc(r.by || '—')}</td></tr>`).join('')}</tbody></table>` : '<div class="wh-empty" style="display:block">ยังไม่มีไฟล์</div>')
        + `<div class="wh-pager"><span>${num(L.length)} รายการ</span><span class="pg">${n > 1 ? `<button class="wh-btn sm" data-p="-1" type="button" ${pg <= 1 ? 'disabled' : ''}>‹ ก่อนหน้า</button><span>หน้า ${pg} / ${n}</span><button class="wh-btn sm" data-p="1" type="button" ${pg >= n ? 'disabled' : ''}>ถัดไป ›</button>` : ''}</span><button class="wh-btn" id="tkHisX" type="button">ปิด</button></div>`);
      $('dlg').querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { pg += Number(b.dataset.p); go(); }; });
      $('tkHisX').onclick = () => { $('ov').classList.remove('on'); $('dlg').classList.remove('wide'); };
    };
    go();
  }

  // ───── เปิด / ปิดแท็บ ─────
  function syncD() { const c = X[X.on], a = $('tkD1'); a.value = c.d1; $('tkD2').value = c.d2; a._applied = rkOf(c); if (a._daySync) a._daySync(); }   // ปุ่มวันที่ = ช่วงที่แสดงอยู่ของแท็บนี้
  function bind() {
    X.bound = true;
    $('tkSeg').onclick = e => { const b = e.target.closest('button[data-v]'); if (!b) return; const c = X[X.on]; c.s = b.dataset.v; c.page = 1; c.open.clear(); draw(); };
    $('tkPgBtns').onclick = e => { const b = e.target.closest('button[data-p]'); if (!b) return; X[X.on].page += Number(b.dataset.p); drawTable(); window.scrollTo(0, 0); };
    $('tkPgSize').onclick = e => { const b = e.target.closest('button[data-v]'); if (!b) return; X.size = Number(b.dataset.v); X[X.on].page = 1; try { localStorage.setItem('wh_track_size', String(X.size)); } catch (e2) {} drawTable(); };
    const toggle = tr => { const k = X.on, c = X[k], key = tr.dataset.k; if (c.open.has(key)) c.open.delete(key); else { c.open.add(key); loadEv(k, key); } drawTable(); };
    $('tkBody').onclick = e => { const rt = e.target.closest('[data-ret]'); if (rt) { window.WHRET.open(rt.dataset.ret); return; } const cp = e.target.closest('[data-copy]'); if (cp) { if (window.whCopy) window.whCopy(cp.dataset.copy); return; } const tr = e.target.closest('tr.pick'); if (tr && !String(getSelection())) toggle(tr); };
    $('tkBody').onkeydown = e => { const tr = e.target.closest('tr.pick'); if (e.key === 'Enter' && tr && e.target === tr) { const key = tr.dataset.k; toggle(tr); const n = [...$('tkBody').querySelectorAll('tr.pick')].find(x => x.dataset.k === key); if (n) n.focus(); } };
    let qT; $('tkQ').addEventListener('input', () => { clearTimeout(qT); qT = setTimeout(() => { if (!X.on) return; const c = X[X.on]; c.qt = $('tkQ').value; c.q = [...new Set(c.qt.toUpperCase().split(/[\s,;]+/).filter(x => x.length >= 3))]; c.page = 1; draw(); }, 200); });
    $('tkQ').addEventListener('paste', e => { const t = (e.clipboardData || window.clipboardData).getData('text'); if (!/[\r\n\t]/.test(t)) return; e.preventDefault(); $('tkQ').value += t.replace(/[\r\n\t]+/g, ' ').trim() + ' '; $('tkQ').dispatchEvent(new Event('input')); });
    $('tkMore').onclick = () => { X.more = !X.more; draw(); };
    $('tkKind').onclick = e => { const b = e.target.closest('button[data-v]'); if (b && b.dataset.v !== X.on) { leave(X.on); openSum(b.dataset.v); } };
    $('tkBack').onclick = () => { const c = X[X.on]; if (c.back) openSum(X.on); else WHR.back(); };
    $('tkSumX').onclick = () => { const c = X[X.on], K = sumRows(X.on).rows.filter(r => r.shop && !r.car).map(r => r.m + r.shop), all = K.every(x => c.sumOpen.has(x)); K.forEach(x => c.sumOpen[all ? 'delete' : 'add'](x)); draw(); };
    $('tkSumBody').onclick = e => {
      const c = X[X.on], b = e.target.closest('.tk-go'), r = e.target.closest('.tk-ch');
      if (!b) { if (r) { const x = r.dataset.k; c.sumOpen[c.sumOpen.has(x) ? 'delete' : 'add'](x); draw(); } return; }
      const m1 = b.dataset.m + '-01', m2 = dayOf(new Date(+b.dataset.m.slice(0, 4), +b.dataset.m.slice(5), 0) / 1000), was = [c.d1, c.d2], st = b.dataset.s, k = X.on;   // เดือนที่กด ตัดตามช่วงวันที่ที่เลือกไว้
      Object.assign(c, { view: 'list', g: Object.keys(V[k].st).find(g => V[k].st[g].includes(st)), s: st, d1: c.d1 > m1 ? c.d1 : m1, d2: c.d2 && c.d2 < m2 ? c.d2 : m2, car: b.dataset.c, pay: '', q: [], qt: '', page: 1 }); c.back = { was }; c.open.clear(); $('tkQ').value = ''; syncD(); window.scrollTo(0, 0);
      if (b.dataset.h) { WHR.sync(b.dataset.h, c.g); c.shop = b.dataset.h; } else { c.base = c.shop = ''; WHR.sync('', c.g); }   // แถวรวมเดือน = ทุกช่องทาง
      load(X.on, c.sumAt > c.got);   // สรุปใหม่กว่ารายการ = ดึงรายการใหม่ ให้จำนวนตรงกับที่กด
    };
    // (2026-12-26) ช่วงวันที่สั่งซื้อ: ปุ่มเดียวกับสรุปการจัดส่ง (mkRange ใน warehouse.js) ที่แถบบน · กดค้นหาจึงโหลดช่วงใหม่ (ตัวกรองอื่นกรองจากรายการที่โหลดแล้ว เปลี่ยนทันที)
    $('tkGo').onclick = () => { const c = X[X.on]; c.d1 = $('tkD1').value; c.d2 = $('tkD2').value; c.page = 1; c.open.clear(); if (c.view === 'sum') { loadSum(X.on, true); draw(); } else load(X.on, true); }; $('tkHis').onclick = history;
    $('tkUpB').onclick = () => { if (!X.up) $('tkUp').click(); };
    $('tkUp').onchange = e => { const f = [...e.target.files]; e.target.value = ''; upload(f); };
    setInterval(() => { if (X.on && document.visibilityState === 'visible' && $('v-print').classList.contains('on') && !X.up) { if (X[X.on].view === 'sum') loadSum(X.on, Date.now() - X[X.on].sumAt > 5 * 60e3); else load(X.on); } }, 60e3);
  }
  // ออกจากรายการที่เปิดจากสรุป / ออกจากสรุป = ช่วงวันที่กลับเป็นค่าก่อนหน้า ไม่ค้างมาที่รายการปกติ
  function leave(k) { const c = X[k]; if (!c) return; const w = c.pre || (c.back && c.back.was); if (w) { [c.d1, c.d2] = w; if (c.back) Object.assign(c, { car: '', s: '' }); } c.pre = c.back = null; c.view = 'list'; }
  function openSum(k) {
    if (!X.bound) bind(); const c = X[k]; if (c.back) { [c.d1, c.d2] = c.back.was; c.back = null; c.car = ''; } if (!c.pre) c.pre = [c.d1, c.d2];
    X.on = k; c.view = 'sum'; $('v-print').classList.add('tk-on'); $('tkUpSt').textContent = ''; syncD(); draw(); load(k); loadSum(k);
  }
  // shop = ร้านของ Platform ที่เลือก (tt / sp / lz / ft / fs) · g = move / done / chk · o = { s: สถานะย่อย, q: เลขที่ค้นหา }
  function show(k, shop, g, o) {
    if (!X.bound) bind(); if (X.on) leave(X.on); leave(k);
    const c = X[k]; if (c.base !== shop) Object.assign(c, { base: shop, shop, car: '', pay: '', page: 1 }); if (c.g !== g) Object.assign(c, { g, s: '', car: '', page: 1 }); if (!c.base) c.base = shop;
    if (o) Object.assign(c, { shop, s: o.s || '', car: '', pay: '', d1: '', d2: '', q: o.q ? [o.q.toUpperCase()] : [], qt: o.q || '', page: 1 }); if (o && o.q) X.more = true;
    c.open.clear(); X.on = k; $('v-print').classList.add('tk-on'); $('tkQ').value = c.qt || ''; $('tkUpSt').textContent = ''; syncD(); draw(); load(k);
  }
  function hide() { if (X.on) leave(X.on); X.on = null; $('v-print').classList.remove('tk-on', 'tk-sum'); }
  // ค้นหาทุกร้าน (whroute.js): รายการปกติ (ไม่เลือกช่วงวันที่) ของทั้ง 2 ชนิด
  const FB = {}; async function find(k) { const c = X[k]; if (c.rows && c.rk === '|' && Date.now() - c.got < 5 * 60e3) return c.rows.map(o => ({ ...o, lab: pillOf(k, o) })); const f = FB[k]; if (f && Date.now() - f.at < 5 * 60e3) return f.p; const p = Auth.rpc('wh_track_get', { p_kind: k, p_from: null, p_to: null }).then(j => (j.rows || []).map(r => { const o = { shop: r[0], id: r[1], trk: r[2] || '', car: r[3] || '', t: r[4], s: r[9], g: r[10], x: r[13], last: r[14] }; return { ...o, lab: pillOf(k, o) }; })); FB[k] = { at: Date.now(), p }; p.catch(() => delete FB[k]); return p; }
  const stageOf = (k, s) => { const v = String(s).startsWith('d_') ? 'done' : s; return Object.keys(V[k].st).find(g => V[k].st[g].includes(v)); };
  window.WHT = { get on() { return X.on; }, get sum() { return !!X.on && X[X.on].view === 'sum'; }, get drill() { return !!X.on && !!X[X.on].back; }, get stage() { return X.on && X[X.on].g; }, get has() { return !!X.on && X[X.on].n > 0; }, show, hide, openSum, excel, unq: () => ['auto', 'file'].forEach(k => Object.assign(X[k], { q: [], qt: '' })), find, stageOf, tl: (k, o, ev) => evList(k, o, ev), _parse: parse };
})();
