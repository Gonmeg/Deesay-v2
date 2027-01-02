// whroute.js (2027-01-02) — หน้า Warehouse > คำสั่งซื้อ: เส้นทางพัสดุ 1 แถวแทนแท็บเดิม
//   รอจัดส่ง › กำลังแพ็ค › รอเข้ารับ (warehouse.js · รอตรวจสลิป = whchat.js) › อยู่ระหว่างขนส่ง › เสร็จสิ้น / ต้องตรวจสอบ (whtrack.js) · รอรับคืน + ค้นหาทุกร้าน (ไฟล์นี้)
//   รอรับคืน = RPC wh_wait_get (รายการเดียวกับแท็บรอรับคืนในหน้ารับสินค้าตีกลับ) + ที่เพิ่งยกเลิกหลังพิมพ์จากรายการสดของ Platform ที่เปิดอยู่
//   การรับคืนบันทึกที่หน้ารับสินค้าตีกลับที่เดียว ปุ่มในหน้านี้แค่เปิดหน้านั้นพร้อมเลขพัสดุ
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const num = v => Number(v || 0).toLocaleString('en-US'), p2 = n => String(n).padStart(2, '0');
  const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const D = v => new Date(typeof v === 'number' ? v * 1000 : v), fT = d => `${p2(d.getHours())}:${p2(d.getMinutes())}`;
  const fDT = v => { if (!v) return '—'; const d = D(v); return `${d.getDate()} ${MON[d.getMonth()]} ${fT(d)}`; };
  const info = (t, h) => `<span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>${t}</b><br>${h}</span></span>`;
  const oid = (v, what) => window.whOid(v, what);

  const NAME = { slip: 'รอตรวจสลิป', ship: 'รอจัดส่ง', pack: 'กำลังแพ็ค', collect: 'รอเข้ารับ', move: 'อยู่ระหว่างขนส่ง', done: 'เสร็จสิ้น', ret: 'รอรับคืน', chk: 'ต้องตรวจสอบ' };
  const PREPS = ['slip', 'ship', 'pack', 'collect'], ALL = ['ship', 'pack', 'collect', 'move', 'done', 'chk', 'ret'], FILE = ['ship', 'move', 'done', 'chk', 'ret'];
  // ร้านของแต่ละ Platform ในข้อมูลติดตามพัสดุ: k = ชนิด · base = ตัวกรองร้านใน whtrack.js
  const PLAT = {
    tiktok: { nm: 'TikTok', k: 'auto', base: 'tt', shops: ['tt'] }, shopee: { nm: 'Shopee', k: 'auto', base: 'sp', shops: ['sm', 's24'] }, lazada: { nm: 'Lazada', k: 'file', base: 'lz', shops: ['lm', 'l24'] },
    fs_tiktok: { nm: 'TikTok Fasai', k: 'file', base: 'ft', shops: ['ft'] }, fs_shopee: { nm: 'Shopee Fasai', k: 'file', base: 'fs', shops: ['fs'] },
    facebook: { nm: 'Facebook', shops: ['fb', 'dl', 'mt'] }, fs_facebook: { nm: 'Facebook Fasai', shops: [] },
  };
  const SHOP = { tt: 'TikTok', sm: 'Shopee Mall', s24: 'Shopee 24hr', ft: 'TikTok Fasai', fs: 'Shopee Fasai', lm: 'Lazada Mall', l24: 'Lazada 24hr', fb: 'Facebook', dl: 'ตัวแทน', mt: 'Modern Trade' };
  const platOf = s => Object.keys(PLAT).find(p => PLAT[p].shops.includes(s)), kindOf = s => ['tt', 'sm', 's24'].includes(s) ? 'auto' : 'file';
  const FRESH = 5 * 60e3, NEED = { chk: 'bad', ret: 'warn' };
  const R = { mode: 'prep', cnt: null, cntAt: 0, bg: 0, more: false, find: null, seq: 0,
    w: { rows: null, got: new Set(), moved: new Set(), sent: new Set(), at: 0, err: '', busy: false, seg: '', car: '', q: [], page: 1, size: 25, open: new Set(), ev: {} } };
  let H = null; const W = R.w;
  try { const n = Number(localStorage.getItem('wh_track_size')); if ([25, 50, 100, 500].includes(n)) W.size = n; } catch (e) { /* */ }
  const plat = () => H.S.platform, stage = () => R.mode === 'prep' ? H.S.tab : R.mode === 'wait' ? 'ret' : WHT.stage;
  const can = (p, s) => p === 'facebook' ? (H.CB(p) ? [...PREPS, 'ret'] : ['ship', 'ret']).includes(s) : p === 'fs_facebook' ? s === 'ship' : (PLAT[p].k === 'file' ? FILE : ALL).includes(s);

  // ───── ตัวเลข ─────
  async function bg(fn) { R.bg++; try { return await fn(); } finally { R.bg--; } }   // โหลดเบื้องหลัง = ไม่ขึ้นกล่องกำลังโหลดกลางจอ (LOAD_POP ใน warehouse.js)
  async function loadCnt(force) { if (!force && Date.now() - R.cntAt < FRESH) return; R.cntAt = Date.now(); try { const j = await Auth.rpc('wh_route_counts', {}); R.cnt = { ...(R.cnt || {}), ...(j || {}) }; draw(); } catch (e) { R.cntAt = Date.now() - FRESH + 60e3; } }
  const sumC = (shops, L) => { if (!R.cnt) return null; let n = 0; shops.forEach(s => Object.entries(R.cnt[s] || {}).forEach(([k, v]) => { if (L.includes(String(k).startsWith('d_') ? 'd' : k)) n += Number(v); })); return n; };
  function count(s) {
    const p = PLAT[plat()];
    if (PREPS.includes(s)) return H.n(s);
    if (s === 'ret') return W.rows ? waitRows().length : null;
    return sumC(p.shops, { move: p.k === 'file' ? ['move', 'dlv'] : ['move'], chk: ['late', 'fail'], done: ['ok', 'got', 'd'] }[s]);
  }

  // ───── เส้นทางพัสดุ ─────
  let last = '';
  function draw() {
    if (!H) return; const p = plat(), cur = R.mode === 'track' && WHT.sum ? '' : stage(), slip = p === 'facebook' && H.CB(p), steps = [...(slip ? ['slip'] : []), 'ship', 'pack', 'collect', 'move', 'done'];
    const btn = (s, c) => { const ok = can(p, s), v = ok ? count(s) : null, on = s === cur && !R.find, hot = ok && v ? NEED[s] || '' : '';
      return `<button type="button" data-s="${s}" class="${[c, hot, on ? 'on' : ''].filter(Boolean).join(' ')}"${on ? ' aria-current="true"' : ''}${ok ? '' : ` disabled title="${PLAT[p].nm} ไม่มีข้อมูลสถานะนี้ในระบบ"`}><span>${NAME[s]}</span><strong>${ok ? v == null ? '&nbsp;' : num(v) : '—'}</strong></button>`; };
    const h = `<div class="nb" style="--n:${steps.length}">${steps.map(s => btn(s, '')).join('')}</div><div class="ex" style="--n:${steps.length}">${steps.map(s => s === 'collect' ? `<div class="dn"><em class="v">ยกเลิกหลังพิมพ์</em>${btn('ret', 'bx')}</div>` : s === 'move' ? `<div class="dn lf"><em class="v">ส่งไม่สำเร็จ / ล่าช้า</em><em class="h">ตีกลับ</em><i></i>${btn('chk', 'bx')}</div>` : '<div></div>').join('')}</div>`;
    if (h !== last) { const f = document.activeElement && document.activeElement.closest && document.activeElement.closest('#route button'), k = f && f.dataset.s; $('route').innerHTML = last = h; if (k) { const b = $('route').querySelector(`[data-s="${k}"]`); if (b) b.focus({ preventScroll: true }); } }
    const V = $('v-print').classList; V.toggle('rt-wait', R.mode === 'wait'); V.toggle('rt-find', !!R.find); V.toggle('is-sp', p === 'shopee'); if (R.find && !R.find.load) drawFind();
    if (R.mode === 'prep') {
      $('rtT').textContent = NAME[H.S.tab] || ''; const n = H.active(); $('rtMore').innerHTML = 'ตัวกรองเพิ่มเติม' + (n ? `<b>${n}</b>` : ''); $('rtMore').setAttribute('aria-expanded', R.more); $('rtMoreP').hidden = !R.more;
      const fbq = p === 'facebook' && ['pack', 'collect'].includes(H.S.tab) ? bills().filter(r => r.s === 'bill' && Date.now() - D(r.at) < 864e5).length : 0, cq = H.S.tab === 'collect' && W.rows ? waitRows().filter(inCx) : [], cx = cq.length || fbq, rq = cq.filter(r => r.s === 'req').length; $('rtWarn').hidden = !cx;
      if (cx) $('rtWarn').innerHTML = `<span>${fbq ? `<b>บิลที่ยกเลิกใน 24 ชั่วโมง ${num(fbq)} บิล</b> ต้องแยกสินค้ากลับเข้าคลัง และยกเลิกพัสดุใน Flash` : `<b>${[cx - rq ? `ยกเลิกหลังพิมพ์ ${num(cx - rq)} พัสดุ` : '', rq ? `ลูกค้าขอยกเลิก ${num(rq)} พัสดุ` : ''].filter(Boolean).join(' · ')}</b> ยังอยู่ในคลัง ต้องแยกออกจากกองก่อนขนส่งเข้ารับ`}</span><span class="sp"></span><button class="wh-btn sm" type="button" data-cx>ดูรายการ</button>`;
    }
    if (live().some(o => !W.sent.has(String(o.id))) && W.rows && !W.busy) setTimeout(() => bg(() => loadWait(true)), 0);   // มีที่เพิ่งยกเลิก = ถามฐานข้อมูลว่ารับคืนแล้วหรือยัง
    if (R.mode === 'wait') drawWait();
  }

  // ───── เปลี่ยนสถานะ / Platform ─────
  function go(s, o) {
    if (!can(plat(), s)) s = 'ship'; closeFind(); if (window.WHC) WHC.close();
    const p = PLAT[plat()]; if (o && o.q) { unq(); R.fq = true; } else unq();
    if (PREPS.includes(s)) { R.mode = 'prep'; WHT.hide(); if (o && o.q) R.more = true; H.tab(s, o ? o.q : null); }
    else if (s === 'ret') { R.mode = 'wait'; WHT.hide(); W.page = 1; W.open.clear(); if (o) { W.seg = o.seg || ''; W.car = ''; W.q = o.q ? [o.q.toUpperCase()] : []; $('rwQ').value = o.q || ''; $('rwBar').hidden = !o.q; } draw(); loadWait(); }
    else { R.mode = 'track'; WHT.show(p.k, p.base, s, o); }
    draw();
  }
  // เลขที่ใส่ให้จากผลค้นหา ใช้กับรายการที่เปิดครั้งนั้นเท่านั้น · เปลี่ยนสถานะ / Platform = ล้าง
  function unq(drop) { if (!R.fq) return; R.fq = false; H.unq(drop); WHT.unq(); W.q = []; $('rwQ').value = ''; }
  function platChanged() {   // เปลี่ยน Platform = อยู่สถานะเดิมถ้ามี ไม่มี = รอจัดส่ง
    closeFind(); unq(true); Object.assign(W, { seg: '', car: '', q: [], page: 1 }); W.open.clear(); $('rwQ').value = '';
    if (R.mode === 'prep') { if (!can(plat(), H.S.tab)) H.S.tab = 'ship'; return; }
    const s = R.mode === 'wait' ? 'ret' : WHT.sum ? null : WHT.stage, p = PLAT[plat()];
    if (s === null) { WHT.openSum(p.k || 'auto'); return; }
    if (!can(plat(), s)) { R.mode = 'prep'; WHT.hide(); H.S.tab = 'ship'; } else if (R.mode === 'track') WHT.show(p.k, p.base, s);
  }

  // ───── รอรับคืน ─────
  const ST = { cx: ['ยกเลิกหลังพิมพ์', 'bad'], req: ['ลูกค้าขอยกเลิก', 'cod'], back: ['กำลังตีกลับ', 'cod'], canc: ['ยกเลิกหลังมีเลขพัสดุ', 'bad'], bill: ['ยกเลิกหลังส่งออกไฟล์ Flash', 'bad'], bilx: ['ยกเลิกก่อนส่งออกไฟล์ Flash', ''], cust: ['ลูกค้าส่งคืน', 'cod'], ret: ['ขนส่งแจ้งคืนแล้ว', 'cod'], paid: ['คืนเงินลูกค้าแล้ว', 'cod'] };
  const SEGFB = [['', 'กำลังตีกลับ', ['back', 'canc', 'ret', 'paid']], ['bill', 'บิลที่ยกเลิก', ['bill', 'bilx']]];   // บิลจากแชทที่ยกเลิก: ระบบคืนสต็อกให้แล้วตอนยกเลิก ไม่ต้องบันทึกรับคืน จึงไม่นับในรอรับคืน
  const SEG = [['', 'ทั้งหมด', null], ['cx', 'ยกเลิกหลังพิมพ์', ['cx', 'req']], ['back', 'กำลังตีกลับ', ['back', 'canc', 'cust']], ['ret', 'ขนส่งแจ้งคืนแล้ว', ['ret', 'paid']]];
  const inCx = r => r.s === 'cx' || r.s === 'req', rank = r => ['cx', 'req', 'ret', 'paid', 'back', 'canc', 'cust', 'bill', 'bilx'].indexOf(r.s);
  // ที่เพิ่งยกเลิกจากรายการสดของ Platform ที่โหลดแล้ว (ฐานข้อมูลตามมาภายในชั่วโมง)
  function live(p) { p = p || plat(); return ['tiktok', 'shopee'].includes(p) ? H.rows('cancel', p) || [] : []; }
  const bills = () => H.CB('facebook') ? (H.rows('cancel', 'facebook') || []).filter(o => o.cst).map(o => ({ id: String(o.id), shop: 'fb', trk: H.trk(o, 'facebook') || '', car: o.carrier || '', items: o.pat, at: o.cat, s: o.exp ? 'bill' : 'bilx', x: `ยกเลิก ${fDT(o.cat)}${o.memo ? ' · ' + o.memo : ''}`, sub: o.exp ? 'ส่งออกไฟล์ Flash ' + fDT(o.exp) : '', name: o.name, phone: o.phone })) : [];
  function waitRows(p) {
    p = p || plat(); const P = PLAT[p], ids = new Set(), out = [];
    (W.rows || []).forEach(r => { if (!P.shops.includes(r.shop)) return; ids.add(String(r.id)); out.push(r); });
    live(p).forEach(o => { const id = String(o.id); if (ids.has(id) || W.got.has(id) || W.moved.has(id)) return; const at = o.cancel_time;
      out.push({ id, shop: p === 'tiktok' ? 'tt' : String(o.shop) === '530338789' ? 's24' : 'sm', trk: H.trk(o, p) || '', car: o.carrier || '', items: o.pat, at, x: `ลูกค้า${o.st === 'CANCELLED' ? 'ยกเลิก' : 'ขอยกเลิก'} ${at ? fDT(at) : ''}${o.cancel_reason ? ' · ' + o.cancel_reason : ''}`, sub: o.printed_at ? 'พิมพ์ ' + fDT(o.printed_at) : '', s: o.st === 'CANCELLED' ? 'cx' : 'req' }); });
    return out;
  }
  async function loadWait(force) {
    if (W.busy) { if (force) W.again = true; return; } if (!force && W.rows && Date.now() - W.at < FRESH) return;
    W.busy = true; chip(); const ids = [...new Set(['tiktok', 'shopee'].flatMap(live).map(o => String(o.id)))].slice(0, 2000);
    try {
      const j = await Auth.rpc('wh_wait_get', { p_ids: ids }); W.got = new Set(j.got || []); W.moved = new Set(j.moved || []); ids.forEach(i => W.sent.add(i)); W.at = Date.now(); W.err = ''; W.ev = {};
      W.rows = (j.rows || []).map(r => { const s = r.st === 'cx' ? 'cx' : r.st === 'paid' ? 'paid' : r.st === 'ret' ? 'ret' : r.ty === 'cust' ? 'cust' : kindOf(r.shop) === 'file' && /ยกเลิก/.test(r.x || '') ? 'canc' : 'back', file = ['ft', 'fs', 'lm', 'l24'].includes(r.shop);
        return { id: String(r.id), shop: r.shop, trk: r.trk || '', car: r.car || (PLAT.facebook.shops.includes(r.shop) ? 'Flash Express' : ''), items: String(r.items || '').replace(/ x(\d+)/g, ' × $1').replace(/, /g, ' + '), at: r.at, s, x: s === 'cx' ? 'ลูกค้ายกเลิกก่อนขนส่งเข้ารับ' : r.x || { ret: 'ขนส่งแจ้งคืนถึงร้าน', paid: 'Platform คืนเงินลูกค้าแล้ว', cust: 'ลูกค้าส่งพัสดุคืน', back: 'ขนส่งแจ้งตีกลับ' }[s], why: r.why || '', sub: (s === 'cx' && r.printed ? 'พิมพ์ ' + fDT(r.printed) : (file ? 'ส่งเมื่อ ' : '') + fDT(r.at).replace(/ 00:00$/, '')) };   // ไฟล์ Flash มีแค่วันที่ ไม่มีเวลา
        });
    } catch (e) { W.err = e.message || 'โหลดข้อมูลไม่สำเร็จ'; W.at = Date.now() - FRESH + 60e3; ids.forEach(i => W.sent.add(i)); }
    W.busy = false; if (W.again) { W.again = false; return loadWait(true); }
    chip(); draw(); W.open.forEach(loadEv);
  }
  const keyOf = r => r.shop + '|' + r.id, hit = (r, q) => !q.length || q.some(x => r.id.toUpperCase().includes(x) || r.trk.toUpperCase().includes(x));
  const car = r => r.car || 'ไม่ระบุ', segs = () => plat() === 'facebook' ? SEGFB : SEG, segOf = v => (segs().find(x => x[0] === v) || segs()[0])[2];
  function listW(seg, skip) { const L = segOf(seg); return (seg === 'bill' ? bills() : waitRows()).filter(r => (!L || L.includes(r.s)) && (skip || !W.car || car(r) === W.car) && hit(r, W.q)).sort((a, b) => rank(a) - rank(b) || D(a.at || 0) - D(b.at || 0)); }
  function chip() {
    const el = $('stWait'); el.classList.toggle('bad', !!W.err); el.title = W.err; const t = W.at && W.rows ? fT(new Date(W.at)) : '';
    el.textContent = W.err ? '1 alert' : W.busy ? (W.rows ? 'กำลังอัปเดต…' : 'กำลังโหลด…') : t ? 'Updated ' + t : 'กำลังโหลด…';
    if (window.whNote) whNote('wait', [['พัสดุรอรับคืน', '', t || '—', 'ทุก 5 นาที']], 'สถานะขนส่งของ TikTok / Shopee อัปเดตทุกชั่วโมง · Lazada / Fasai ตามไฟล์ที่ Upload · Facebook ตามไฟล์ค่าส่ง Flash');
  }
  async function loadEv(k) { if (W.ev[k]) return; const [s, id] = k.split('|'); if (PLAT.facebook.shops.includes(s)) { W.ev[k] = []; return; } try { W.ev[k] = await Auth.rpc('wh_track_ev', { p_shop: s, p_order: id }) || []; } catch (e) { W.ev[k] = { err: e.message }; } if (R.mode === 'wait') drawWait(); }
  const place = r => inCx(r) ? '<b>อยู่ในคลัง</b>' : r.s === 'ret' ? 'รอตรวจรับที่คลัง' : r.s === 'paid' ? '—' : r.s === 'bill' ? '<b>แยกสินค้ากลับเข้าคลัง</b><span class="wh-sub">และยกเลิกพัสดุใน Flash</span>' : r.s === 'bilx' ? 'อยู่ในคลัง' : kindOf(r.shop) === 'file' ? 'ยังไม่ได้รับเข้าคลัง' : 'อยู่กับขนส่ง';
  function drawWait() {
    const L = listW(W.seg), pages = Math.max(1, Math.ceil(L.length / W.size)); W.page = Math.min(W.page, pages); const V = L.slice((W.page - 1) * W.size, W.page * W.size), p = plat(), fb = p === 'facebook';
    $('rwSeg').innerHTML = segs().map(([v, l]) => `<button type="button" data-v="${v}" class="${W.seg === v ? 'on' : ''}">${l}<small>${W.rows ? num(listW(v).length) : ''}</small></button>`).join('');
    $('rwI').innerHTML = info('รอรับคืน', 'พัสดุที่แพ็คและตัดสต็อกแล้ว แต่ต้องกลับเข้าคลัง และยังไม่ได้บันทึกในหน้ารับสินค้าตีกลับ<br>ยกเลิกหลังพิมพ์ = ลูกค้ายกเลิกหลังพิมพ์ใบปะหน้า ขนส่งยังไม่รับ พัสดุอยู่ในคลัง · ลูกค้าขอยกเลิก = คำขอยังไม่อนุมัติ พักไว้ก่อน (นับในรอเข้ารับด้วยจนกว่าจะอนุมัติ)<br>กำลังตีกลับ = ขนส่งกำลังส่งกลับร้าน หรือลูกค้าส่งพัสดุคืน<br>ยกเลิกหลังมีเลขพัสดุ = ไฟล์ที่ Upload แจ้งว่ายกเลิก และยังไม่ได้บันทึกรับคืน<br>ขนส่งแจ้งคืนแล้ว = ขนส่งแจ้งว่าคืนถึงร้าน หรือ Platform คืนเงินลูกค้าแล้ว<br>บันทึกรับคืนแล้ว รายการจะออกจากหน้านี้<br><b>รวม</b> ' + ({ tiktok: 'คำสั่งซื้อ TikTok Deesay ตั้งแต่ 1 พ.ย. 69 (ยกเลิกหลังพิมพ์ ตั้งแต่ 1 ธ.ค. 69)', shopee: 'คำสั่งซื้อ Shopee Mall และ 24hr ตั้งแต่ 1 พ.ย. 69 (ยกเลิกหลังพิมพ์ ตั้งแต่ 1 ธ.ค. 69)', facebook: 'Facebook ตัวแทน และ Modern Trade ที่ Flash ตีกลับ ตั้งแต่ 1 ธ.ค. 69 <br><b>บิลที่ยกเลิก</b> แสดง 7 วันล่าสุด ไม่นับในรอรับคืน เพราะระบบคืนสต็อกให้แล้วตอนยกเลิก · ที่ส่งออกไฟล์ Flash แล้ว ให้แยกสินค้ากลับเข้าคลังและยกเลิกพัสดุใน Flash' }[p] || 'คำสั่งซื้อตั้งแต่ 1 พ.ย. 69 ที่ตีกลับหรือยกเลิกหลังมีเลขพัสดุ ตามไฟล์ที่ Upload') + '<br><b>ไม่รวม</b> ' + (p === 'shopee' ? 'คำขอคืนสินค้าของ Shopee และ' : p === 'tiktok' ? 'คำขอคืนสินค้าที่ลูกค้ายังไม่ส่งพัสดุ คำขอคืนเงินอย่างเดียว และ' : '') + 'เคสที่ได้รับยอดเคลมแล้ว');
    const cs = {}; listW(W.seg, true).forEach(r => { cs[car(r)] = (cs[car(r)] || 0) + 1; }); if (W.car && !cs[W.car]) cs[W.car] = 0;
    H.dd('rwCar', [['', 'ทุกขนส่ง'], ...Object.keys(cs).sort((a, b) => cs[b] - cs[a]).map(c => [c, `${c} · ${num(cs[c])}`])], W.car, v => { W.car = v; W.page = 1; drawWait(); });
    const n = (W.car ? 1 : 0) + (W.q.length ? 1 : 0); $('rwMore').innerHTML = 'ตัวกรองเพิ่มเติม' + (n ? `<b>${n}</b>` : ''); $('rwMore').setAttribute('aria-expanded', !$('rwBar').hidden);
    $('rwHead').innerHTML = `<tr><th>เลขพัสดุ / ขนส่ง</th><th>เลขคำสั่งซื้อ</th>${fb ? '<th class="l">ชื่อลูกค้า</th>' : ''}<th class="l">สินค้า (SKU × จำนวน)</th><th>สถานะ</th><th class="l">ความเคลื่อนไหวล่าสุด</th><th>ตำแหน่งสินค้า</th><th>รับคืน</th></tr>`;
    $('rwBody').innerHTML = V.map(r => { const k = keyOf(r), op = W.open.has(k), ev = W.ev[k], kd = kindOf(r.shop);
      return `<tr class="pick${op ? ' op' : ''}" data-k="${esc(k)}" tabindex="0" aria-expanded="${op}"><td>${r.trk ? r.trk.split(', ').map(t => oid(t, 'เลขพัสดุ')).join('<br>') : '—'}<span class="wh-sub">${esc(car(r))}</span></td><td>${oid(r.id)}${PLAT[p].shops.length > 1 ? `<span class="wh-sub">${SHOP[r.shop]}</span>` : ''}</td>${fb ? `<td class="l">${esc(r.name || '—')}${r.phone ? `<span class="wh-sub">${esc(r.phone)}</span>` : ''}</td>` : ''}<td class="l">${esc(r.items || '—')}</td><td><span class="wh-pill ${ST[r.s][1]}">${ST[r.s][0]}</span></td><td class="l">${esc(r.x)}${r.why ? ' · ' + esc(r.why) : ''}<span class="wh-sub">${esc(r.sub || '')}</span></td><td>${place(r)}</td><td>${['bill', 'bilx'].includes(r.s) ? 'ไม่ต้องบันทึก' : ['cx', 'ret', 'paid'].includes(r.s) || kindOf(r.shop) === 'file' ? `<button class="wh-btn sm" type="button" data-ret="${esc(r.trk.split(', ')[0] || r.id)}">บันทึกรับคืน</button>` : '—'}</td></tr>`
        + (op ? `<tr class="tl"><td colspan="${fb ? 8 : 7}">${PLAT.facebook.shops.includes(r.shop) ? '<span class="wh-sub">Flash ไม่มีรายละเอียดการขนส่งในระบบ ตรวจสอบด้วยเลขพัสดุใน Flash</span>' : WHT.tl(kd, { shop: r.shop }, ev)}</td></tr>` : ''); }).join('');
    const e = $('rwEmpty'); e.style.display = V.length ? 'none' : 'block'; e.textContent = W.rows ? (W.q.length || W.car || W.seg ? 'ไม่มีพัสดุตามตัวกรองที่เลือก' : 'ไม่มีพัสดุรอรับคืน') : W.err ? 'โหลดข้อมูลไม่สำเร็จ กด "ค้นหา" อีกครั้ง' : 'กำลังโหลด…';
    $('rwInfo').textContent = V.length ? `${num((W.page - 1) * W.size + 1)}–${num(Math.min(W.page * W.size, L.length))} จาก ${num(L.length)} พัสดุ` : '';
    $('rwPg').innerHTML = pages > 1 ? `<button class="wh-btn sm" data-p="-1" type="button" ${W.page <= 1 ? 'disabled' : ''}>‹ ก่อนหน้า</button><span>หน้า ${W.page} / ${num(pages)}</span><button class="wh-btn sm" data-p="1" type="button" ${W.page >= pages ? 'disabled' : ''}>ถัดไป ›</button>` : '';
    [...$('rwSize').children].forEach(b => b.classList.toggle('on', Number(b.dataset.v) === W.size));
  }
  function excelW() {
    const L = listW(W.seg); if (!L.length) { whToast('ไม่มีข้อมูลให้ Export'); return; } const d = new Date(), txt = h => h.replace(/<[^>]+>/g, '');
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['ร้าน', 'เลขพัสดุ', 'ขนส่ง', 'เลขคำสั่งซื้อ', 'สินค้า (SKU × จำนวน)', 'สถานะ', 'ความเคลื่อนไหวล่าสุด', 'เวลา', 'ตำแหน่งสินค้า'], ...L.map(r => [SHOP[r.shop], r.trk, r.car, r.id, r.items, ST[r.s][0], r.x + (r.why ? ' · ' + r.why : ''), r.sub || '', txt(place(r))])]), 'data');
    XLSX.writeFile(wb, `รอรับคืน_${PLAT[plat()].nm.replace(/ /g, '_')}_${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}.xlsx`);
  }

  // ───── รายงานและไฟล์ ─────
  function drawRep() {
    const f = PLAT[plat()].k === 'file', items = [['sum', 'สรุปรายเดือน'], ...(f ? [['up', 'Upload ไฟล์']] : []), ['xls', 'ดาวน์โหลด Excel']];
    document.querySelectorAll('#v-print .rt-rep').forEach(el => { el.innerHTML = `<button type="button" class="ui-dd-btn"><span>รายงานและไฟล์</span></button><div class="ui-dd-menu">${items.map(([v, l]) => `<button type="button" class="ui-dd-item" data-v="${v}">${l}</button>`).join('')}</div>`; el._pick = rep; });
  }
  function rep(v) {
    if (v === 'sum') { R.from = stage(); R.mode = 'track'; WHT.openSum(PLAT[plat()].k || 'auto'); draw(); }
    else if (v === 'up') { if (R.mode === 'wait') go('move'); $('tkUpB').click(); }
    else if (R.mode === 'wait') excelW(); else if (WHT.has) WHT.excel(); else whToast('ไม่มีข้อมูลให้ Export');
  }

  // ───── ค้นหาเลขคำสั่งซื้อ / เลขพัสดุ ทุกร้าน ─────
  const toks = v => [...new Set(String(v).toUpperCase().split(/[\s,;]+/).filter(x => x.length >= 4))].slice(0, 50);
  let fT2; function closeFind() { clearTimeout(fT2); if (!R.find) { $('rtQ').value = ''; $('rtQx').hidden = true; return; } R.find = null; R.seq++; $('rtQ').value = ''; $('rtQx').hidden = true; $('v-print').classList.remove('rt-find'); }
  function local(q) {   // เลขเดียวกันหลายแหล่ง: รอรับคืน › ขนส่ง › รายการจัดส่ง (ขนส่งรับแล้ว = ใหม่กว่ารอเข้ารับ)
    const m = new Map(), add = (p, s, id, trk, o) => { const k = p + '|' + id; if (!m.has(k) && hit({ id: String(id), trk: trk || '' }, q)) m.set(k, { p, s, id: String(id), trk: trk || '', ...o }); };
    bills().forEach(r => add('facebook', 'ret', r.id, r.trk, { shop: SHOP.fb, car: r.car, lab: ST[r.s], x: r.x, at: r.at, seg: 'bill' }));
    Object.keys(PLAT).forEach(p => waitRows(p).forEach(r => add(p, 'ret', r.id, r.trk, { shop: SHOP[r.shop], car: r.car, lab: ST[r.s], x: r.x, at: r.at })));
    (R.find.trk || []).forEach(o => add(platOf(o.shop), WHT.stageOf(kindOf(o.shop), o.s), o.id, o.trk, { shop: SHOP[o.shop], car: o.car, lab: o.lab, x: o.x, at: o.last || o.t }));
    Object.keys(PLAT).forEach(p => PREPS.forEach(t => { if (t !== 'ship' && !can(p, t)) return; (H.rows(t, p) || []).forEach(o => { if (!o.cxa) add(p, t, o.id, H.trk(o, p), { shop: p === 'shopee' ? (String(o.shop) === '530338789' ? SHOP.s24 : SHOP.sm) : p === 'lazada' ? o.shop : PLAT[p].nm, car: o.carrier, lab: [NAME[t], ''], x: o.pat, at: o.t }); }); }));
    return [...m.values()];
  }
  async function find(v) {
    const q = toks(v); $('rtQx').hidden = !v; if (!q.length) { if (R.find) { R.find = null; R.seq++; draw(); } return; }
    const my = ++R.seq, F = R.find = { q, trk: R.find && R.find.trk, old: [], load: true, err: [], page: 1 }; if (window.WHC) WHC.close(); draw(); drawFind();
    const step = (nm, pr) => Promise.resolve(pr).catch(() => { F.err.push(nm); }).then(() => { if (my === R.seq) drawFind(); });
    await bg(() => Promise.all([step('สถานะขนส่ง', Promise.all([WHT.find('auto'), WHT.find('file')]).then(a => { F.trk = a.flat(); })), step('รอรับคืน', loadWait()), ...Object.keys(PLAT).map(p => step(PLAT[p].nm, H.peek(p)))]));
    if (my !== R.seq) return;
    const L = local(q), miss = q.filter(x => x.length >= 8 && !L.some(r => hit(r, [x]))).slice(0, 5);   // ไม่อยู่ในรายการปัจจุบัน = ค้นคำสั่งซื้อย้อนหลัง (ต้องเป็นเลขเต็ม)
    await bg(() => Promise.all(miss.map(async x => { try { const j = await Auth.rpc('wh_ret_scan', { p_q: x }); (j.orders || []).forEach(o => F.old.push({ id: String(o.order_id), trk: o.trk || '', shop: SHOP[o.shop] || '—', car: '', old: true, lab: (o.got || []).length ? ['รับคืนแล้ว', 'good'] : ['ไม่อยู่ในรายการปัจจุบัน', ''], x: '', at: null })); } catch (e) { F.err.push('คำสั่งซื้อย้อนหลัง'); } })));
    if (my !== R.seq) return; F.load = false; drawFind();
  }
  function drawFind() {
    const F = R.find; if (!F) return; const L0 = local(F.q), L = [...L0, ...F.old.filter(o => !L0.some(r => r.id === o.id))], n = 25, pages = Math.max(1, Math.ceil(L.length / n)); F.page = Math.min(F.page, pages); F.L = L; const V = L.slice((F.page - 1) * n, F.page * n);
    $('rtFind').innerHTML = `<div class="rt-hd"><h2>ผลการค้นหา</h2><span class="wh-sub">${F.load ? 'กำลังค้นหาทุกร้าน…' : `พบ ${num(L.length)} คำสั่งซื้อ`}${F.err.length ? ` · โหลดไม่สำเร็จ: ${esc([...new Set(F.err)].join(', '))}` : ''}</span><span class="sp"></span><button class="wh-btn" type="button" data-x>ปิดผลการค้นหา</button></div>`
      + (V.length ? `<table class="wh-t"><thead><tr><th>เลขคำสั่งซื้อ</th><th>เลขพัสดุ / ขนส่ง</th><th>ช่องทาง</th><th>สถานะ</th><th class="l">รายละเอียด</th><th></th></tr></thead><tbody>${V.map((r, i) => `<tr><td>${oid(r.id)}</td><td>${r.trk ? oid(r.trk, 'เลขพัสดุ') : '—'}<span class="wh-sub">${esc(r.car || '')}</span></td><td>${esc(r.shop || '—')}</td><td>${r.s && NAME[r.s] !== r.lab[0] ? `${NAME[r.s]}<div><span class="wh-pill ${r.lab[1]}">${esc(r.lab[0])}</span></div>` : `<span class="wh-pill ${r.lab[1]}">${esc(r.lab[0])}</span>`}</td><td class="l">${esc(r.x || '—')}<span class="wh-sub">${r.at ? fDT(r.at) : ''}</span></td><td><button class="wh-btn sm" type="button" data-i="${(F.page - 1) * n + i}">${r.old ? 'เปิดในหน้ารับสินค้าตีกลับ' : 'เปิดรายการ'}</button></td></tr>`).join('')}</tbody></table>`
        : `<div class="wh-empty" style="display:block">${F.load ? 'กำลังค้นหา…' : 'ไม่พบเลขนี้ ตรวจสอบเลขอีกครั้ง'}</div>`)
      + `<div class="wh-pager"><span>${V.length ? `${num((F.page - 1) * n + 1)}–${num(Math.min(F.page * n, L.length))} จาก ${num(L.length)} คำสั่งซื้อ` : ''}</span><span class="pg">${pages > 1 ? `<button class="wh-btn sm" data-p="-1" type="button" ${F.page <= 1 ? 'disabled' : ''}>‹ ก่อนหน้า</button><span>หน้า ${F.page} / ${pages}</span><button class="wh-btn sm" data-p="1" type="button" ${F.page >= pages ? 'disabled' : ''}>ถัดไป ›</button>` : ''}</span><span></span></div>`;
  }

  function init(h) {
    H = h; drawRep();
    $('route').onclick = e => { const b = e.target.closest('button[data-s]'); if (!b || b.disabled) return; if (!R.find && b.dataset.s === stage() && !WHT.sum && !WHT.drill) return; go(b.dataset.s); };
    $('rtMore').onclick = () => { R.more = !R.more; draw(); }; $('rtClr').onclick = () => H.clear();
    $('rtWarn').onclick = e => { if (e.target.closest('[data-cx]')) go('ret', { seg: plat() === 'facebook' ? 'bill' : 'cx' }); };
    $('rwSeg').onclick = e => { const b = e.target.closest('button[data-v]'); if (b) { W.seg = b.dataset.v; W.page = 1; W.open.clear(); drawWait(); } };
    $('rwMore').onclick = () => { $('rwBar').hidden = !$('rwBar').hidden; drawWait(); };
    let qT; $('rwQ').oninput = () => { clearTimeout(qT); qT = setTimeout(() => { W.q = $('rwQ').value.toUpperCase().split(/[\s,;]+/).filter(x => x.length >= 3); W.page = 1; drawWait(); }, 200); };
    $('rwGo').onclick = () => { loadWait(true); loadCnt(true); }; $('rwOpen').onclick = () => document.querySelector('.wh-side a[data-view="ret"]').click();
    $('rwPg').onclick = e => { const b = e.target.closest('button[data-p]'); if (b) { W.page += Number(b.dataset.p); drawWait(); scrollTo(0, 0); } };
    $('rwSize').onclick = e => { const b = e.target.closest('button[data-v]'); if (b) { W.size = Number(b.dataset.v); W.page = 1; try { localStorage.setItem('wh_track_size', String(W.size)); } catch (e2) { /* */ } drawWait(); } };
    const tog = tr => { const k = tr.dataset.k; if (W.open.has(k)) W.open.delete(k); else { W.open.add(k); loadEv(k); } drawWait(); };
    $('rwBody').onclick = e => { const b = e.target.closest('[data-ret]'); if (b) { WHRET.open(b.dataset.ret); return; } const c = e.target.closest('[data-copy]'); if (c) { whCopy(c.dataset.copy); return; } const tr = e.target.closest('tr.pick'); if (tr && !String(getSelection())) tog(tr); };
    $('rwBody').onkeydown = e => { const tr = e.target; if (e.key !== 'Enter' || !tr.matches('tr.pick')) return; const k = tr.dataset.k; tog(tr); const n = [...$('rwBody').querySelectorAll('tr.pick')].find(x => x.dataset.k === k); if (n) n.focus(); };
    $('rtQ').oninput = () => { clearTimeout(fT2); $('rtQx').hidden = !$('rtQ').value; fT2 = setTimeout(() => find($('rtQ').value), 350); };
    $('rtQ').onkeydown = e => { if (e.key === 'Enter') { clearTimeout(fT2); find($('rtQ').value); } else if (e.key === 'Escape') { clearTimeout(fT2); closeFind(); $('rtQ').value = ''; $('rtQx').hidden = true; draw(); } };
    $('rtQx').onclick = () => { clearTimeout(fT2); closeFind(); $('rtQ').value = ''; $('rtQx').hidden = true; draw(); $('rtQ').focus(); };
    $('rtFind').onclick = e => { const c = e.target.closest('[data-copy]'), b = e.target.closest('button[data-i]'), p = e.target.closest('button[data-p]'); if (c) { whCopy(c.dataset.copy); return; } if (e.target.closest('[data-x]')) { $('rtQx').click(); return; } if (p) { R.find.page += Number(p.dataset.p); drawFind(); return; }
      if (b) { const r = R.find.L[Number(b.dataset.i)]; if (r.old) { closeFind(); draw(); WHRET.open(r.id); return; } closeFind(); H.plat(r.p); go(r.s, { q: r.id, seg: r.seg }); } };
    // ปุ่มค้นหาของทุกสถานะ: มีเลขในช่องค้นหา = ค้นหาเลขนั้น · ไม่มี = ดึงรายการใหม่
    ['searchBtn', 'tkGo', 'rwGo'].forEach(i => $(i).addEventListener('click', e => { if (!$('rtQ').value.trim()) return; e.stopImmediatePropagation(); clearTimeout(fT2); find($('rtQ').value); }, true));
    setTimeout(() => bg(() => Promise.all([loadCnt(), loadWait()])), 1500);   // หลังรายการหลักเริ่มโหลด
    setInterval(() => { if (document.visibilityState === 'visible' && $('v-print').classList.contains('on')) bg(() => Promise.all([loadCnt(), loadWait()])); }, 60e3);
    draw();
  }
  // บันทึก / ลบรับคืนในหน้ารับสินค้าตีกลับ = ดึงรายการใหม่ทันที
  const stale = () => { if (!H) return; W.at = 0; R.cntAt = 0; bg(() => Promise.all([loadWait(true), loadCnt(true)])); };
  window.WHR = { init, draw, stale, get prep() { return R.mode === 'prep'; }, get quiet() { return R.bg > 0; },
    plat: () => { platChanged(); drawRep(); draw(); }, put: c => { R.cnt = { ...(R.cnt || {}), ...c }; draw(); },
    back: () => { const s = R.from; R.from = null; go(s && can(plat(), s) ? s : 'ship'); },
    // เปิดรายการจากตัวเลขในสรุปรายเดือน: เลือก Platform ให้ตรงกับร้านที่กด โดยไม่เปลี่ยนรายการที่กำลังเปิด
    sync: s => { const p = s && platOf(s); if (p && p !== plat()) { R.mode = 'hold'; H.plat(p); R.mode = 'track'; drawRep(); } draw(); } };
})();
