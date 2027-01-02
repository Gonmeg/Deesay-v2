// whreturn.js (2026-12-25) — หน้า Warehouse: รับสินค้าตีกลับ
// สแกนเลขพัสดุ → ระบบหาคำสั่งซื้อ (ช่องทาง ร้าน สินค้า ยอด) → กรอกจำนวนที่ได้รับจริง สภาพดี / ชำรุด · ขาด = ระบบคิดให้
// เก็บที่ตาราง wh_ret ผ่าน RPC wh_ret_scan / wh_ret_save / wh_ret_void / wh_ret_claim / wh_ret_file / wh_ret_range (สิทธิ์ wh_can_use) · แก้ / ยกเลิกเก็บแถวเดิมไว้
// ช่วงทดลอง: ชีทตีกลับและหน้าสต็อกวันนี้ยังเป็นตัวจริง ข้อมูลที่ลงที่นี่ใช้แค่สถานะในติดตามพัสดุ / กระทบยอด COD ยังไม่เข้าสต็อกและยอดขาย (กันนับซ้ำ)
(function () {
  'use strict';
  let PKEY = 'wh_ret_pending';
  const $ = id => document.getElementById(id);
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const num = v => Number(v || 0).toLocaleString('en-US'), dash = v => v ? num(v) : '—';
  const amt = v => v == null ? '—' : Number(v).toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const p2 = n => String(n).padStart(2, '0'), ymd = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, hm = d => `${p2(d.getHours())}:${p2(d.getMinutes())}`, today = () => ymd(new Date());
  const TH_M = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const thd = s => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return `${d} ${TH_M[m - 1]} ${String(y + 543).slice(2)}`; };
  const plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); }, AHEAD = 31;   // เลือกวันที่เข้าสต็อกล่วงหน้าได้ไม่เกิน 31 วัน (เซิร์ฟเวอร์ตรวจซ้ำ)
  const days = s => Math.max(0, Math.round((new Date(today()) - new Date(ymd(new Date(s)))) / 864e5));
  const info = (t, b) => `<span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>${t}</b><br>${b}</span></span>`;
  // ช่องทาง: [ป้าย Platform, สีป้าย, ชื่อร้าน]
  const SH = { tt: ['TikTok', 'tt', 'Deesay'], ft: ['TikTok', 'tt', 'Fasai'], sm: ['Shopee', 'shp', 'Shopee Mall'], s24: ['Shopee', 'shp', 'Shopee 24hr'], fs: ['Shopee', 'shp', 'Fasai'], lm: ['Lazada', '', 'Lazada Mall'], l24: ['Lazada', '', 'Lazada 24hr'], fb: ['Facebook', 'fb', 'Facebook'], dl: ['ตัวแทน', 'oth', 'ตัวแทน'], mt: ['Modern Trade', 'oth', 'Modern Trade'], ot: ['อื่นๆ', 'oth', 'อื่นๆ'] };
  const logo = s => `<span class="lz-logo ${(SH[s] || SH.ot)[1]}">${(SH[s] || SH.ot)[0]}</span>`;
  const SRC = [['mt', 'Modern Trade'], ['dl', 'ตัวแทน'], ['fb', 'Facebook'], ['tt', 'TikTok Deesay'], ['ft', 'TikTok Fasai'], ['sm', 'Shopee Mall'], ['s24', 'Shopee 24hr'], ['fs', 'Shopee Fasai'], ['lm', 'Lazada Mall'], ['l24', 'Lazada 24hr'], ['ot', 'อื่นๆ']];
  const TYPE = { fail: ['ส่งไม่สำเร็จ', 'cod'], cust: ['ลูกค้าขอคืนสินค้า', 'bad'], cancel: ['ยกเลิกหลังจัดส่ง', 'cod'], pre: ['ยกเลิกก่อนขนส่งรับ', 'cod'] };
  const LOST = 'พัสดุสูญหาย', RS = ['สินค้าไม่ครบ', 'เปิดใช้แล้ว', 'ชำรุด / เสียหายระหว่างขนส่ง', 'ไม่ใช่สินค้าของร้าน', 'กล่องเปล่า', LOST, 'อื่นๆ'];
  const C = { day: null, to: null, rows: [], claims: [], wait: [], names: {}, skus: [], tab: 'day', shop: '', page: 1, size: 10, seq: 0, got: 0, busy: false, find: 0, finding: false, mon: '', sel: new Set(),
    f: null, miss: null, pick: null, pend: null };   // day–to = ช่วงวันที่เข้าสต็อกที่แสดง · f = แบบฟอร์มที่เปิดอยู่ · miss = เลขที่หาไม่พบ · pick = พัสดุเดียวหลายคำสั่งซื้อ · pend = ส่งแล้วยังไม่รู้ผล
  const toast = msg => { const t = $('whToast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 3500); };
  const sum = (L, k) => L.reduce((a, x) => a + (Number(x[k]) || 0), 0), miss = x => Math.max(0, x.sent - (Number(x.good) || 0) - (Number(x.bad) || 0)), lack = L => L.reduce((a, x) => a + miss(x), 0);
  // เครื่องสแกนพิมพ์ตามภาษาแป้นพิมพ์: ค้างภาษาไทยอยู่ = แปลงกลับเป็นอังกฤษให้
  const KB = (() => { const th = 'ๅ/-ภถุึคตจ' + 'ๆไำพะัีรนย' + 'ฟหกดเ้่าส' + 'ผปแอิืท' + '+๑๒๓๔ู฿๕๖๗' + '๐"ฎฑธํ๊ณฯญ' + 'ฤฆฏโฌ็๋ษศ' + '()ฉฮฺ์?', en = '1234567890QWERTYUIOPASDFGHJKLZXCVBNM', m = {}; [...th].forEach((c, i) => { m[c] = en[i % en.length]; }); return m; })();
  // เครื่องสแกนบางครั้งส่งเลข 0 / 1 หรือรหัสชนิดบาร์โค้ด (]C1) นำหน้าเลขจริง: ตัดออกเมื่อส่วนที่เหลือเป็นเลขพัสดุ / เลขคำสั่งซื้อเต็มรูปแบบเท่านั้น
  const cut = s => s.replace(/^(?:\][A-Z]\d|[^A-Z])+(?=(?:JTTH\d{12}|SPXTH\d{11}[A-Z]|THT\d{2}[0-9A-Z]{10}|TH\d{2}[0-9A-Z]{10,11})$)/, '').replace(/^(?:\]C\d)?[01]*(?=(?:3\d{18}|5\d{17})$)/, '');
  const norm = v => { let s = String(v || '').replace(/\s/g, ''); if (/[\u0E00-\u0E7F]/.test(s)) s = [...s].map(c => KB[c] || c).join(''); return cut(s.toUpperCase()); };

  function dd(el, items, value, onPick, ph) {
    const cur = items.find(x => x[0] === value);
    el.innerHTML = `<button type="button" class="ui-dd-btn${cur ? '' : ' ph'}"><span>${esc(cur ? cur[1] : ph || items[0][1])}</span></button><div class="ui-dd-menu">${items.map(([v, l]) => `<button type="button" class="ui-dd-item" data-v="${esc(v)}" aria-selected="${v === value}">${esc(l)}</button>`).join('')}</div>`; el._pick = onPick;
  }

  // ───── สแกน / ค้นหา ─────
  const dirty = () => !!C.f && (C.f.edit || C.f.touched);
  const setFind = on => { C.finding = on; $('retGo').disabled = on; $('retGo').textContent = on ? 'กำลังค้นหา…' : 'ค้นหา'; $('retBody').inert = on; $('retList').inert = on; };   // ระหว่างค้นหา ล็อกแบบฟอร์ม + ตาราง (กันผลค้นหามาทับสิ่งที่กำลังกรอก)
  function reset(focus) { C.f = C.miss = C.pick = null; $('retQ').value = ''; draw(); if (focus !== false) $('retQ').focus(); }
  async function find(raw, trk) {   // trk = เลขพัสดุที่หาไม่พบ แล้วมาค้นด้วยเลขคำสั่งซื้อ (ผูกเลขให้)
    let q = norm(raw); if (!q) return; if (C.busy) { if (C.del) toast('กำลังลบรายการ รอสักครู่แล้วสแกนใหม่'); return; }
    if (C.pend) { toast('รายการก่อนหน้ายังไม่รู้ผล กดส่งอีกครั้งก่อน'); return; }
    if (dirty()) { toast('พัสดุก่อนหน้ายังไม่ได้บันทึก กดบันทึกหรือล้างก่อน'); $('retQ').value = C.f.q || ''; return; }
    if (q.length < 6) { toast('เลขสั้นเกินไป ตรวจแล้วลองใหม่'); return; }
    const my = ++C.find; setFind(true);
    try {
      let j = await Auth.rpc('wh_ret_scan', { p_q: q }); if (my !== C.find) return;
      const q2 = q.replace(/^[01]+/, '');   // ไม่พบ และขึ้นต้นด้วย 0 / 1 = ลองค้นอีกครั้งโดยตัดเลขนำหน้าออก
      if (!(j.orders || []).length && !j.got && q2 !== q && q2.length >= 9) { const k = await Auth.rpc('wh_ret_scan', { p_q: q2 }); if (my !== C.find) return; if ((k.orders || []).length || k.got) { j = k; q = q2; } }
      const L = j.orders || [], byOrder = L.length > 0 && L.every(o => o.order_id.toUpperCase() === q), had = trk && C.miss && C.miss.trk === trk ? C.miss.got : null; C.f = C.miss = C.pick = null;
      if (!trk) $('retQ').value = q;
      if (!L.length) { C.miss = trk ? { trk, ord: q, got: had } : { trk: q, ord: '', got: j.got }; draw(); if ($('retOrd')) { $('retOrd').focus(); $('retOrd').select(); } if (trk) toast(`ไม่พบคำสั่งซื้อ ${q}`); return; }
      const T = trk || (byOrder ? null : q);
      if (j.got && !trk) { const g = j.got[0]; openOrder(L[0], T, q); C.f.same = g; draw(); return; }   // เลขนี้รับแบบไม่มีคำสั่งซื้อไว้แล้ว
      if (L.length > 1) { C.pick = { trk: T, L }; draw(); return; }
      openOrder(L[0], T, trk || q); if (had && !C.f.same) { C.f.same = had[0]; draw(); }   // เลขที่สแกนรับแบบไม่มีคำสั่งซื้อไว้แล้ว
    } catch (e) { if (my === C.find) toast('ค้นหาไม่สำเร็จ: ' + e.message); }
    finally { if (my === C.find) setFind(false); }
  }
  // พัสดุ Flash (Facebook / ตัวแทน / Modern Trade): ขากลับ Flash ออกเลขใหม่ → บันทึกและแสดงเป็นเลขพัสดุเดิม (เลขขาส่ง) ให้ตรงกับชีทและหน้าอื่น
  const FL = s => ['fb', 'dl', 'mt'].includes(s), org = (o, trk) => (o.ret || FL(o.shop)) && o.trk ? norm(o.trk) : trk;
  const tn = r => r.info && r.order_id ? org({ ...r.info, shop: r.shop }, r.trk) : r.trk;
  function openOrder(o, scan, q) {
    const trk = org(o, scan);
    setFind(false); const got = o.got || [], lost = got.find(g => g.kind === 'lost'), same = got.find(g => g.kind === 'got' && (!scan || g.trk === trk || g.trk === scan));
    C.pick = C.miss = null;
    C.f = { q, scan, o, trk, shop: o.shop, order: o.order_id, items: (o.items || []).map(([sku, n]) => ({ sku, sent: n, good: '', bad: '' })), reason: '', note: '', claim: null, touched: false, edit: null, batch: crypto.randomUUID(), rep: lost ? lost.id : null, same, other: got.filter(g => g.kind === 'got' && g !== same), lost };
    draw(); if (!same) $('retQ').select();
  }
  function openEdit(r) {
    if (C.pend) { toast('รายการก่อนหน้ายังไม่รู้ผล กดส่งอีกครั้งก่อน'); return; } if (dirty()) { toast('พัสดุก่อนหน้ายังไม่ได้บันทึก กดบันทึกหรือล้างก่อน'); return; }
    C.pick = C.miss = null; const i = r.info || {};
    C.f = { q: tn(r) || r.order_id || '', o: r.order_id ? { ...i, order_id: r.order_id, shop: r.shop } : null, trk: tn(r), shop: r.shop, order: r.order_id, day: r.day, items: r.items.map(x => ({ ...x, sent: r.order_id ? x.sent : 0, good: x.good || '', bad: x.bad || '' })), reason: r.reason || '', note: r.note || '', claim: r.claim ? true : null, touched: true, edit: r, batch: crypto.randomUUID(), rep: r.id, other: C.rows.filter(x => x.id !== r.id && r.order_id && x.order_id === r.order_id).map(x => ({ day: x.day, by: x.by_email })), paid: r.claim && r.claim !== 'open' }; if (!r.claim && prob(C.f)) C.f.claim = false;   // เดิมเลือกไม่เคลมไว้ = คงไว้
    $('retQ').value = C.f.q; draw(); $('retCard').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  const openFree = trk => { C.pick = C.miss = null; C.f = { q: trk || '', o: null, trk: trk || null, shop: '', order: null, items: [], reason: '', note: '', claim: null, touched: false, edit: null, batch: crypto.randomUUID(), rep: null, other: [], add: true }; draw(); };

  // ───── แบบฟอร์ม ─────
  const F = (l, v) => `<div><small>${l}</small><div class="v">${v}</div></div>`;
  const recv = f => sum(f.items, 'good') + sum(f.items, 'bad'), any = f => f.items.some(x => x.good !== '' || x.bad !== '');
  const prob = f => any(f) && (sum(f.items, 'bad') > 0 || (f.order && lack(f.items) > 0)), claimOn = f => f.claim === null ? prob(f) : f.claim;
  const autoRs = f => !any(f) ? '' : !recv(f) ? 'กล่องเปล่า' : f.order && lack(f.items) ? 'สินค้าไม่ครบ' : '';
  const sday = f => f.sday || (f.edit ? f.day : C.day && C.day === C.to && !C.auto ? C.day : today());   // วันที่เข้าสต็อก: เลือกในฟอร์ม > วันเดียวที่แถบบน > วันนี้ · ตอนบันทึกใช้วันที่ที่แสดงในช่อง
  const reasonOf = f => f.reason || autoRs(f);
  function draw() {
    const f = C.f, b = $('retBody'); b.innerHTML = C.miss ? missHtml() : C.pick ? pickHtml() : f ? formHtml(f) : C.pend ? `<div class="wh-note err" style="margin-top:14px">รายการล่าสุด <b>${esc(C.pend.args.p_trk || C.pend.args.p_order || 'ไม่มีเลขพัสดุ')}</b> ยังไม่รู้ผลการบันทึก <button class="wh-link" type="button" id="retSave">ส่งอีกครั้ง</button></div>` : '';
    if (f) { const s = $('retSrc'); if (s) dd(s, SRC, f.shop, v => { f.shop = v; f.touched = true; dd(s, SRC, v, s._pick); }, 'เลือกที่มา'); calc(); if (f.add && $('retAddIn')) $('retAddIn').focus(); }
  }
  const missHtml = () => `<div class="wh-note err" style="margin-top:14px">ไม่พบเลขพัสดุ <b>${esc(C.miss.trk)}</b> ในระบบ${C.miss.got ? ` · เลขนี้รับแบบไม่มีคำสั่งซื้อไว้แล้ว เข้าสต็อก ${thd(C.miss.got[0].day)}` : ''}</div>
    <div class="rt-2"><div><b>ค้นหาจากเลขคำสั่งซื้อ</b> ${info('ค้นหาจากเลขคำสั่งซื้อ', 'เลขอยู่บนใบปะหน้าหรือเอกสารในกล่อง<br>ระบบผูกเลขพัสดุนี้กับคำสั่งซื้อที่พบ')}<div class="rr"><input class="wh-in" id="retOrd" placeholder="เลขคำสั่งซื้อ" value="${esc(C.miss.ord)}" autocomplete="off" aria-label="เลขคำสั่งซื้อ"><button class="wh-btn pri" type="button" data-a="ord">ค้นหา</button></div></div>
    <div><b>รับแบบไม่มีคำสั่งซื้อ</b> ${info('รับแบบไม่มีคำสั่งซื้อ', 'สำหรับสินค้าจากห้าง ตัวแทน หรือพัสดุที่ไม่ทราบเลขคำสั่งซื้อ')}<div class="rr"><button class="wh-btn" type="button" data-a="free">กรอกสินค้า</button></div></div></div>`;
  const pickHtml = () => `<div class="rt-o"><div class="ch"><b>พัสดุนี้มี ${C.pick.L.length} คำสั่งซื้อ</b><span class="wh-sub">เลือกและบันทึกทีละคำสั่งซื้อ</span></div><table class="wh-t"><thead><tr><th>ช่องทาง</th><th class="l">เลขคำสั่งซื้อ</th><th class="l">สินค้าในคำสั่งซื้อ</th><th>ยอดคำสั่งซื้อ</th><th></th></tr></thead><tbody>${C.pick.L.map((o, i) => { const g = (o.got || []).find(x => x.kind === 'got'); return `<tr><td>${logo(o.shop)}</td><td class="l"><b>${esc(o.order_id)}</b></td><td class="l">${esc((o.items || []).map(x => x.join(' x')).join(', '))}</td><td>${amt(o.amt)}</td><td>${g ? '<span class="wh-pill good">รับแล้ว</span>' : `<button class="wh-link" type="button" data-pick="${i}">เลือก</button>`}</td></tr>`; }).join('')}</tbody></table></div>`;
  function formHtml(f) {
    const o = f.o, i = o || {}, ty = TYPE[i.type], cm = f.order && C.claims.find(r => r.order_id === f.order), who = g => `${thd(g.day)} โดย ${esc(String(g.by || '—').split('@')[0])}`;
    const top = o ? `<div class="ch">${logo(f.shop)}<b>${esc(i.page && f.shop === 'fb' ? i.page : (SH[f.shop] || SH.ot)[2])}</b>${cm && cm.reason === LOST ? `<span class="wh-pill bad">${LOST}</span>` : ty ? `<span class="wh-pill ${ty[1]}">${ty[0]}</span>` : ''}${cm ? `<span class="wh-pill ${CL[cm.claim][1]}">${CL[cm.claim][0]}${cm.claim === 'paid' ? ` ${amt(cm.claim_amt)}${cm.claim_day ? ' เมื่อ ' + thd(cm.claim_day) : ''}` : ''}</span>` : ''}${f.edit ? `<span class="wh-pill">แก้ไขรายการวันที่ ${thd(f.day)}</span>` : ''}</div>
      <div class="rt-f">${F('เลขคำสั่งซื้อ', esc(f.order))}${F('เลขพัสดุขาส่ง', `${esc(i.trk || '—')}<span class="wh-sub">${esc(i.carrier || '')}</span>`)}${f.scan && i.trk && f.scan !== norm(i.trk) ? F('เลขที่สแกน ' + info('เลขที่สแกน', 'เลขขากลับที่ Flash ออกใหม่ให้พัสดุตีกลับ ระบบจับคู่จากไฟล์ค่าส่งของ Flash<br><b>บันทึกเป็นเลขพัสดุขาส่ง</b> ซึ่งเป็นเลขเดิมของคำสั่งซื้อ'), `${esc(f.scan)}<span class="wh-sub">${esc(i.ret ? i.carrier || '' : '')}</span>`) : ''}${F('วันที่สั่งซื้อ', i.date ? thd(i.date) : '—')}${F('ยอดคำสั่งซื้อ ' + info('ยอดคำสั่งซื้อ', ['tt', 'sm', 's24', 'ft', 'fs'].includes(f.shop) ? 'ยอดที่ผู้ซื้อชำระของทั้งคำสั่งซื้อ<br><b>รวม</b>ค่าจัดส่งที่ผู้ซื้อจ่าย จึงอาจต่างจากยอดขายสินค้าในหน้าอื่น' : 'ยอดขายของทั้งคำสั่งซื้อ ตามข้อมูลยอดขายในระบบ'), `<b class="amt">${amt(i.amt)}</b><span class="wh-sub">${esc(i.cod || i.pay === 'COD' ? 'เก็บเงินปลายทาง' : i.pay || '')}</span>`)}</div>`
      : `<div class="ch"><b>รับแบบไม่มีคำสั่งซื้อ</b>${f.edit ? `<span class="wh-pill">แก้ไขรายการวันที่ ${thd(f.day)}</span>` : ''}</div><div class="mvt-bar"><div class="f" style="width:230px"><label>ที่มา</label><div class="ui-dd wh-sel" id="retSrc"></div></div><div class="f" style="width:280px"><label for="retTrk">เลขพัสดุ (ถ้ามี)</label><input class="wh-in" id="retTrk" value="${esc(f.trk || '')}" autocomplete="off" maxlength="40"></div></div>`;
    let nt = f.same ? `<div class="wh-note err">พัสดุนี้บันทึกการรับคืนแล้ว เข้าสต็อก ${who(f.same)} <button class="wh-link" type="button" data-a="goto" data-day="${esc(f.same.day)}">แสดงรายการวันนั้น</button></div>` : f.lost ? `<div class="wh-note">คำสั่งซื้อนี้เคยลงว่าไม่ได้รับพัสดุเมื่อ ${who(f.lost)} เมื่อบันทึกการรับคืน ระบบจะใช้รายการใหม่แทน</div>` : f.other.length ? `<div class="wh-note">คำสั่งซื้อนี้เคยรับคืนด้วยพัสดุอื่นแล้ว เข้าสต็อก ${f.other.map(who).join(', ')} ตรวจจำนวนก่อนบันทึก</div>` : '';
    if (f.same) return `<div class="rt-o">${top}</div>${nt}`; if (f.paid) nt += `<div class="wh-note">รายการนี้บันทึกผลเคลมแล้ว (${CL[f.edit.claim][0]}${f.edit.claim === 'paid' ? ' ' + amt(f.edit.claim_amt) : ''}) ผลเคลมจะคงอยู่กับรายการที่แก้ไข</div>`;
    return `<div class="rt-o">${top}</div>${nt}<table class="wh-t rt-t"><thead><tr><th>#</th><th class="l">${o ? 'สินค้าในคำสั่งซื้อ' : 'สินค้า'}</th>${o ? '<th>จำนวนที่ส่ง</th>' : ''}<th>รับคืน สภาพดี ${info('รับคืน สภาพดี', 'สินค้าที่พร้อมขายต่อ<br>นับเข้าสต็อก')}</th><th>รับคืน ชำรุด / เปิดใช้แล้ว ${info('รับคืน ชำรุด / เปิดใช้แล้ว', 'สินค้าที่ขายต่อไม่ได้<br><b>นับเข้าสต็อก</b>เหมือนสภาพดี ทีมคลังตัดออกตอนสิ้นเดือน')}</th>${o ? `<th>ขาด ${info('ขาด', 'จำนวนที่ส่ง − สภาพดี − ชำรุด / เปิดใช้แล้ว')}</th>` : ''}<th class="xc"></th></tr></thead>
      <tbody id="retItems">${f.items.map((x, n) => `<tr data-i="${n}"><td class="no">${n + 1}</td><td class="l"><b>${esc(x.sku)}</b><span class="wh-sub">${esc(C.names[x.sku] || '')}${o && !x.sent ? ' · ไม่อยู่ในคำสั่งซื้อ' : ''}</span></td>${o ? `<td>${dash(x.sent)}</td>` : ''}<td><input class="wh-in q" inputmode="numeric" data-k="good" value="${x.good}" placeholder="0" autocomplete="off" aria-label="${esc(x.sku)} สภาพดี"></td><td><input class="wh-in q" inputmode="numeric" data-k="bad" value="${x.bad}" placeholder="0" autocomplete="off" aria-label="${esc(x.sku)} ชำรุด / เปิดใช้แล้ว"></td>${o ? '<td class="ms"></td>' : ''}<td>${x.sent ? '' : `<button type="button" class="x" data-x="${n}" aria-label="ลบ ${esc(x.sku)}">✕</button>`}</td></tr>`).join('') || `<tr><td colspan="${o ? 7 : 5}" class="wh-sub" style="padding:16px">${o ? 'คำสั่งซื้อนี้ไม่มีรายการสินค้าในระบบ เพิ่มสินค้าที่ได้รับด้านล่าง' : 'เพิ่มสินค้าที่ได้รับด้านล่าง'}</td></tr>`}</tbody><tfoot id="retFoot"></tfoot></table>
      <div class="rt-lk">${f.add ? `<div class="rt-add"><input class="wh-in" id="retAddIn" placeholder="พิมพ์ SKU หรือชื่อสินค้า" autocomplete="off" aria-label="เพิ่มสินค้า"><div class="mv-pop" id="retPop" hidden></div></div>` : `<button class="wh-link" type="button" data-a="add">+ เพิ่มสินค้า${o ? 'ที่ไม่อยู่ในคำสั่งซื้อ' : ''}</button>`}</div>
      <div class="mvt-bar rt-b"><div class="f" style="width:170px"><label for="retDay">วันที่เข้าสต็อก ${info('วันที่เข้าสต็อก', `วันที่นับสินค้าชิ้นนี้เข้าสต็อก เลือกล่วงหน้าได้ไม่เกิน ${AHEAD} วัน<br>ค่าเริ่มต้น = วันที่เลือกที่แถบบน ถ้าแถบบนเลือกเป็นช่วง = วันนี้`)}</label><input class="wh-in" type="date" id="retDay" min="2026-12-01" max="${plus(AHEAD)}" value="${sday(f)}"></div><div class="f" id="retRsF" style="width:230px"><label>สาเหตุ</label><div class="ui-dd wh-sel" id="retRs"></div></div><div class="f" style="flex:1;min-width:220px"><label for="retNote">หมายเหตุ</label><input class="wh-in" id="retNote" maxlength="300" value="${esc(f.note)}" placeholder="ระบุเพิ่มเติม (ถ้ามี)" autocomplete="off"></div>
      <label class="ck" id="retCkF"><input type="checkbox" id="retCk">ส่งเข้ารายการเคลม</label>${o && !f.edit && !cm ? '<button class="wh-btn" type="button" data-a="lost">ไม่ได้รับพัสดุ</button>' : ''}<button class="wh-btn" type="button" data-a="clr">${f.edit ? 'ยกเลิกการแก้ไข' : 'ล้าง'}</button>${o ? '<button class="wh-btn" type="button" data-a="all">รับครบทุกชิ้น</button>' : ''}<button class="wh-btn pri" type="button" id="retSave">บันทึกการรับคืน</button></div>`;
  }
  function calc() {   // เติมผลรวม / สาเหตุ โดยไม่วาดช่องกรอกใหม่ (เคอร์เซอร์ไม่หลุด)
    const f = C.f; if (!f || f.same || !$('retFoot')) return; const o = !!f.o, on = any(f), lk = lack(f.items), pb = prob(f), lock = C.busy || !!C.pend;
    if (o) [...$('retItems').children].forEach(tr => { const x = f.items[tr.dataset.i], m = tr.querySelector('.ms'); if (!x || !m) return; const n = miss(x); m.textContent = on && n ? num(n) : '—'; m.classList.toggle('neg', on && n > 0); });
    $('retFoot').innerHTML = f.items.length ? `<tr><td></td><td class="l">รวม ${num(f.items.length)} รายการ</td>${o ? `<td>${num(sum(f.items, 'sent'))}</td>` : ''}<td>${dash(sum(f.items, 'good'))}</td><td>${dash(sum(f.items, 'bad'))}</td>${o ? `<td class="${on && lk ? 'neg' : ''}">${on && lk ? num(lk) : '—'}</td>` : ''}<td></td></tr>` : '';
    [['lost', !on], ['all', !pb]].forEach(([a, v]) => { const b = $('retBody').querySelector(`[data-a="${a}"]`); if (b) b.style.display = v ? '' : 'none'; });
    const show = pb || f.reason || f.claim; $('retRsF').style.display = show ? '' : 'none'; $('retCkF').style.display = show ? '' : 'none'; $('retCk').checked = claimOn(f);
    dd($('retRs'), RS.map(r => [r, r]), reasonOf(f), v => { f.reason = v; f.touched = true; calc(); }, 'เลือกสาเหตุ');
    const s = $('retSave'); s.textContent = C.busy ? 'กำลังบันทึก…' : C.pend ? 'ส่งอีกครั้ง' : f.edit ? 'บันทึกการแก้ไข' : 'บันทึกการรับคืน'; $('retBody').querySelectorAll('input, button').forEach(e => { e.disabled = lock; }); s.disabled = C.busy || (!C.pend && !on);
    $('retQ').disabled = $('retGo').disabled = $('retNo').disabled = lock;
  }
  const rk = (s, q) => s === q ? 0 : s.startsWith(q) ? 1 : 2;   // รหัสตรงเป๊ะขึ้นก่อน (พิมพ์ ZOL02 ต้องไม่ได้ MNZOL02)
  function pop() {   // รายการสินค้าให้เลือกเพิ่ม
    const el = $('retPop'), q = $('retAddIn').value.trim().toUpperCase(), L = C.skus.filter(s => !C.f.items.some(x => x.sku === s) && (!q || s.includes(q) || C.names[s].toUpperCase().includes(q))).sort((a, b) => rk(a, q) - rk(b, q)).slice(0, 40);
    el.innerHTML = L.length ? L.map((s, i) => `<button type="button" data-s="${esc(s)}" class="${i ? '' : 'on'}"><b>${esc(s)}</b><span>${esc(C.names[s])}</span></button>`).join('') : '<div class="wh-sub" style="padding:8px 10px">ไม่พบสินค้า</div>'; el.hidden = false; el.scrollTop = 0;
  }
  function addSku(s) { const f = C.f; f.items.push({ sku: s, sent: 0, good: '', bad: '' }); f.touched = true; f.add = false; draw(); const i = $('retItems').querySelector(`tr[data-i="${f.items.length - 1}"] input`); if (i) i.focus(); }

  // ───── บันทึก ─────
  const setPend = p => { C.pend = p; try { if (p) localStorage.setItem(PKEY, JSON.stringify(p)); else localStorage.removeItem(PKEY); } catch (e) { /* */ } };   // ยังไม่รู้ผล = จำไว้แม้รีเฟรช (แยกรายผู้ใช้)
  async function send() {   // เน็ตหลุด = ส่งชุดเดิมซ้ำด้วยเลขชุดเดิม เซิร์ฟเวอร์ไม่ลงซ้ำ
    const p = C.pend; if (!p || C.busy) return; C.busy = true; calc(); let err = null, j = null;
    try { const x = await Auth.client.rpc('wh_ret_save', p.args); err = x.error; j = x.data; } catch (e) { err = e; } C.busy = false;
    if (err && !/^[0-9A-Z]{5}$/.test(err.code || '')) { if (!C.f) draw(); calc(); toast('ยังไม่รู้ว่าบันทึกสำเร็จหรือไม่ กดส่งอีกครั้ง (ไม่ลงซ้ำ)'); return; }
    const lone = !C.f; setPend(null); if (err) { if (lone) reset(); calc(); toast('บันทึกไม่สำเร็จ: ' + err.message); return; }
    if (window.WHR) WHR.stale();
    if (p.args.p_kind === 'got') { C.tab = 'day'; C.page = 1; }
    const next = p.rest; $('retQ').disabled = $('retGo').disabled = $('retNo').disabled = false; reset(); toast(j && j.dup ? 'รายการนี้บันทึกไว้แล้ว ไม่ลงซ้ำ' : p.msg); await reload();
    if (next && !C.f && !C.miss && !$('retQ').value) { await find(next); if (p.sday) { if (C.pick) C.pick.sday = p.sday; if (C.f && !C.f.same) { C.f.sday = p.sday; draw(); } } if (C.pick && C.pick.L.every(o => (o.got || []).some(g => g.kind === 'got'))) reset(); }   // พัสดุเดียวหลายคำสั่งซื้อ: เปิดรายการที่เหลือต่อ
  }
  async function save(kind) {
    if (C.busy) return; if (C.pend) return send(); const f = C.f; if (!f || C.finding) return; const lost = kind === 'lost';
    if (!C.day) { toast('รอโหลดข้อมูลก่อน'); return; } if (C.auto && C.day !== today()) await go(today(), today());   // เปิดหน้าค้างข้ามคืน
    if (!f.edit && !f.sday && `${$('retDate').value}|${$('retTo').value}` !== `${C.day}|${C.to}`) { toast('เปลี่ยนวันที่แล้ว กดค้นหาก่อนบันทึก'); return; }
    let day = $('retDay').value || sday(f); if (day < '2026-12-01' || day > plus(AHEAD)) { toast(`เลือกวันที่เข้าสต็อกล่วงหน้าได้ไม่เกิน ${AHEAD} วัน`); return; } if (lost && day > today()) day = today();
    if (!f.o && !f.shop) { toast('เลือกที่มาของสินค้า'); $('retSrc').querySelector('button').focus(); return; }
    const claim = lost || claimOn(f), trk = f.o ? f.trk : norm($('retTrk').value) || null;
    if (!lost && !recv(f) && !claim) { toast('ยังไม่ได้กรอกจำนวนที่รับคืน ถ้าเป็นกล่องเปล่าให้เลือกส่งเข้ารายการเคลม'); return; }
    if (!lost && !f.o && !recv(f)) { toast('กรอกจำนวนที่ได้รับ'); return; }
    if (!lost && prob(f) && !reasonOf(f)) { toast('เลือกสาเหตุ'); $('retRs').querySelector('button').focus(); return; }
    const over = f.o ? f.items.filter(x => (Number(x.good) || 0) + (Number(x.bad) || 0) > x.sent) : f.items.filter(x => (Number(x.good) || 0) + (Number(x.bad) || 0) > 1000), ask = [];
    if (lost) ask.push(`${f.order} ขนส่งแจ้งคืนหรือสูญหาย แต่คลังไม่ได้รับ ระบบจะส่งเข้ารายการเคลม`); else if (over.length) ask.push(f.o ? `${over.map(x => x.sku).join(', ')} รับคืนมากกว่าจำนวนที่ส่ง` : `${over.map(x => x.sku).join(', ')} จำนวนมากกว่า 1,000 ชิ้น`);
    if (!lost && f.other.length) ask.push('คำสั่งซื้อนี้เคยรับคืนด้วยพัสดุอื่นแล้ว บันทึกเพิ่มเป็นอีกพัสดุ');
    if (!f.edit && day < today()) ask.push(`ลงย้อนหลังเป็นวันที่ ${thd(day)}`);
    if (ask.length) { C.busy = true; let ok = false; try { ok = await uiConfirm(lost ? 'ไม่ได้รับพัสดุ' : 'ยืนยันบันทึก', { text: ask.join(' · '), ok: 'บันทึก' }); } finally { C.busy = false; } if (!ok) return; }
    const rest = f.multi, pb = prob(f);
    setPend({ rest, sday: f.sday, msg: lost ? 'ส่งเข้ารายการเคลมแล้ว' : `${f.edit ? 'แก้ไขแล้ว' : 'บันทึกแล้ว'} ${num(recv(f))} ชิ้น${day === today() ? '' : ` · เข้าสต็อกวันที่ ${thd(day)}`}`,
      args: { p_batch: f.batch, p_day: day, p_kind: lost ? 'lost' : 'got', p_trk: trk || (lost && f.o.trk) || null, p_order: f.order, p_shop: f.shop || null, p_items: f.items.map(x => ({ sku: x.sku, sent: x.sent, good: Number(x.good) || 0, bad: Number(x.bad) || 0 })), p_reason: lost ? LOST : pb || claim || f.reason ? reasonOf(f) : null, p_note: f.note, p_claim: claim, p_replaces: f.rep, p_more: f.other.length > 0 || !!f.edit } });
    await send();
  }

  // ───── ตารางล่าง ─────
  const TABS = [['day', 'เข้าสต็อก'], ['open', 'รอเคลม'], ['paid', 'ได้รับยอดเคลมแล้ว'], ['reject', 'เคลมไม่ได้'], ['wait', 'รอรับคืน']], CT = ['open', 'paid', 'reject'];
  const monOf = r => String(r.claim_day || r.day).slice(0, 7), monNm = m => `${TH_M[Number(m.slice(5)) - 1]} ${Number(m.slice(0, 4)) + 543}`;
  const all = k => k === 'day' ? C.rows : k === 'wait' ? C.wait : C.claims.filter(r => r.claim === k);
  const plist = r => (r.order_id ? r.items.filter(x => x.sent) : r.items).map(x => `${x.sku} x${num(r.order_id ? x.sent : Number(x.good) + Number(x.bad))}`).join(', ') || (r.kind === 'got' ? '' : '—');
  const extra = r => r.order_id && r.kind === 'got' ? r.items.filter(x => !x.sent).map(x => `${x.sku} x${num(Number(x.good) + Number(x.bad))}`).join(', ') : '', short = r => r.order_id && r.kind === 'got' ? r.items.filter(miss).map(x => `${x.sku} x${num(miss(x))}`).join(', ') : '';
  const nb = t => esc(t).replace(/ x(?=\d)/g, '&nbsp;x');
  const pcell = (r, more) => { const a = short(r), b = extra(r); return `<td class="l">${nb(plist(r))}${a ? `<span class="wh-sub neg">ขาด ${nb(a)}</span>` : ''}${b ? `<span class="wh-sub">ได้รับสินค้านอกคำสั่งซื้อ ${nb(b)}</span>` : ''}${more || ''}</td>`; };
  const plat = s => (SH[s] || SH.ot)[0], rlack = r => r.order_id ? lack(r.items || []) : 0;
  const result = r => r.kind !== 'got' ? [r.reason || 'ไม่ได้รับพัสดุ', r.kind === 'comp' ? '' : 'bad'] : r.reason && (r.claim || rlack(r) || sum(r.items, 'bad')) ? [r.reason, 'bad'] : rlack(r) ? ['สินค้าไม่ครบ', 'bad'] : sum(r.items, 'bad') ? ['ชำรุด / เปิดใช้แล้ว', 'bad'] : r.order_id ? ['ครบ', 'good'] : ['รับแล้ว', ''];
  const CL = { open: ['รอเคลม', 'cod'], paid: ['ได้รับยอดเคลมแล้ว', 'good'], reject: ['เคลมไม่ได้', ''] };
  // พัสดุรอรับคืน: st = ret ขนส่งแจ้งคืนถึงร้าน · paid คืนเงินลูกค้าแล้ว · back กำลังตีกลับ / ลูกค้าส่งคืน · late = เกินกำหนดที่ควรได้รับ
  const WST = { ret: ['ขนส่งแจ้งคืนแล้ว', 'cod', 3], paid: ['คืนเงินลูกค้าแล้ว', 'cod', 3], back: ['กำลังตีกลับ', '', 7], cust: ['ลูกค้าส่งคืน', '', 7], cx: ['ยกเลิกหลังพิมพ์', 'bad', 1] }, wst = r => (r.st === 'back' && r.ty === 'cust' ? WST.cust : WST[r.st]) || WST.ret, late = r => days(r.at) > wst(r)[2];
  // TikTok แจ้งพัสดุสูญหาย = Platform จ่ายเงินชดเชยเอง ปกติวันถัดไป ไม่ต้องยื่นเคลม · ครบ 3 วันแล้วเงินยังไม่เข้า = กลับเป็นรอยื่นเคลม
  const byS = r => !r.id || !!r.sys0, tkw = r => r.claim === 'open' && r.shop === 'tt' && byS(r) && r.reason === 'พัสดุสูญหาย' && !r.filed_day && r.part == null && !r.claim_by && days(r.day + 'T12:00:00+07:00') < 3;
  const filed = r => tkw(r) ? '<span class="wh-pill">รอเงินชดเชย</span><span class="wh-sub fn">TikTok จ่ายอัตโนมัติ</span>' : r.filed_day ? `<span class="wh-pill good">ยื่นแล้ว ${thd(r.filed_day)}</span>${r.filed_note ? `<span class="wh-sub fn">${esc(r.filed_note)}</span>` : ''}` : '<span class="wh-pill cod">รอยื่นเคลม</span>';
  const trkCell = (t, o) => `<td class="l"><b>${esc(t || '—')}</b><span class="wh-sub">${esc(o || 'ไม่มีคำสั่งซื้อ')}</span></td>`;
  const one = () => C.day === C.to, rtx = () => one() ? thd(C.day) : C.day.slice(8) === '01' && C.to === ymd(new Date(C.day.slice(0, 4), C.day.slice(5, 7), 0)) ? thd(C.day).slice(2) : C.day.slice(0, 7) === C.to.slice(0, 7) ? `${Number(C.day.slice(8))}–${thd(C.to)}` : `${thd(C.day)} – ${thd(C.to)}`;
  const list = () => { const L = all(C.tab).filter(r => (!C.shop || plat(r.shop) === C.shop) && (C.tab !== 'paid' || !C.mon || monOf(r) === C.mon)); return C.tab === 'paid' ? L.sort((a, b) => String(b.claim_day).localeCompare(String(a.claim_day))) : L; };
  // ลบได้เฉพาะรายการที่ทีมคลังกรอก (มี id) · รายการที่ระบบเพิ่ม / เงินเข้าที่ระบบบันทึกเอง ติ๊กไม่ได้
  const canDel = r => !!r.id && !(C.tab === 'paid' && r.sys);
  const ck = r => `<td class="ck1"><label title="${canDel(r) ? 'เลือกเพื่อลบ' : 'รายการอัตโนมัติ ลบไม่ได้'}"><input type="checkbox" aria-label="เลือก ${esc(tn(r) || r.order_id || 'รายการนี้')}" ${canDel(r) ? `data-ck="${r.id}"${C.sel.has(r.id) ? ' checked' : ''}` : 'disabled'}></label></td>`;
  const ckH = V => `<th class="ck1"><label title="เลือกทั้งหน้า"><input type="checkbox" id="retCkAll" aria-label="เลือกทั้งหน้า"${V.some(canDel) ? '' : ' disabled'}></label></th>`;
  function selBar() {   // ปุ่มลบ + ช่องเลือกทั้งหน้า ตามรายการที่ติ๊กอยู่
    const n = C.sel.size, a = $('retCkAll'), m = $('retList').querySelectorAll('[data-ck]').length; $('retDel').hidden = !n; $('retDel').textContent = `ลบที่เลือก ${num(n)} รายการ`;
    if (a) { a.checked = m > 0 && n === m; a.indeterminate = n > 0 && n < m; }
  }
  async function delSel() {
    if (C.busy || C.finding) return; if (C.pend) { toast('รายการก่อนหน้ายังไม่รู้ผล กดส่งอีกครั้งก่อน'); return; }
    const T = C.tab, want = [...C.sel]; if (!want.length) return; $('retDel').disabled = true; await reload(); $('retDel').disabled = false;   // ดึงข้อมูลล่าสุดก่อน เผื่อคนอื่นเพิ่งบันทึกผลเคลม
    if (C.busy || C.finding || C.tab !== T) return; const L = all(T).filter(r => C.sel.has(r.id)); if (L.length !== want.length) { toast('รายการมีการเปลี่ยนแปลง ตรวจแล้วเลือกใหม่'); return; }
    if (C.f && L.some(r => r.id === C.f.rep)) { toast('กำลังแก้ไขรายการที่เลือกอยู่ กดล้างแบบฟอร์มก่อน'); return; }
    const nm = L.map(r => tn(r) || r.order_id || 'ไม่มีเลขพัสดุ'), q = L.reduce((a, r) => a + (r.kind === 'got' ? sum(r.items, 'good') + sum(r.items, 'bad') : 0), 0), ct = f => L.filter(f).length, pd = ct(r => r.claim && r.claim !== 'open'), fl = ct(r => r.filed_day);
    const t = [nm.slice(0, 5).join(', ') + (nm.length > 5 ? ` และอีก ${num(nm.length - 5)} รายการ` : '')]; if (ct(r => r.kind === 'got' && r.claim)) t.push('ลบทั้งรายการรับคืนและรายการเคลม'); if (q) t.push(`ยอดรับคืน ${num(q)} ชิ้นจะถูกนำออกด้วย`);
    if (fl) t.push(`ข้อมูลการยื่นเคลมจะถูกลบด้วย ${num(fl)} รายการ`); if (pd) t.push(`มีผลเคลมแล้ว ${num(pd)} รายการ`); if (ct(r => r.auto && r.kind === 'lost')) t.push('ถ้าขนส่งแจ้งสูญหายจริง ระบบจะแสดงเป็นรายการอัตโนมัติอีกครั้ง');
    C.busy = true; const gone = new Set(); let err = '';
    try {
      if (!await uiConfirm(`ลบ ${num(L.length)} รายการ`, { text: t.join(' · '), ok: 'ลบ', cancel: 'ปิด', tone: 'bad' })) return;
      C.del = true; $('retCard').inert = $('retList').inert = $('retDel').disabled = true;   // ระหว่างลบ ล็อกแบบฟอร์ม + ตาราง
      for (const r of L) { try { await Auth.rpc('wh_ret_void', { p_id: r.id }); gone.add(r.id); } catch (e) { err = e.message; } }
    } finally { if (window.WHR) WHR.stale(); C.busy = C.del = false; $('retCard').inert = $('retList').inert = $('retDel').disabled = false; }
    C.rows = C.rows.filter(r => !gone.has(r.id)); C.claims = C.claims.filter(r => !gone.has(r.id)); drawList(); if (C.f && C.f.same && gone.has(C.f.same.id)) reset();
    toast(err ? `ลบแล้ว ${num(gone.size)} จาก ${num(L.length)} รายการ · ไม่สำเร็จ: ${err}` : `ลบแล้ว ${num(gone.size)} รายการ`); reload();
  }
  function drawList() {
    const L = list(), w = C.tab === 'wait', cl = CT.includes(C.tab), T = C.tab, pages = Math.max(1, Math.ceil(L.length / C.size)); C.page = Math.min(Math.max(1, C.page), pages); const V = L.slice((C.page - 1) * C.size, C.page * C.size); C.sel = new Set(w ? [] : V.filter(r => canDel(r) && C.sel.has(r.id)).map(r => r.id));   // เลือกได้เฉพาะแถวที่เห็นอยู่
    $('retTabs').innerHTML = TABS.map(([k, t]) => `<button type="button" data-t="${k}" class="${C.tab === k ? 'on' : ''}">${k === 'day' ? (!C.day || (one() && C.day === today()) ? 'เข้าสต็อกวันนี้' : `เข้าสต็อก ${rtx()}`) : t}<small${k === 'wait' && C.wait.length ? ' class="bad"' : ''}>${C.day ? num(all(k).length) : ''}</small></button>`).join('');
    dd($('retShop'), [['', 'ทุกช่องทาง'], ...[...new Set(SRC.map(x => plat(x[0])))].map(x => [x, x])], C.shop, v => { C.shop = v; C.page = 1; drawList(); });
    const ms = [...new Set([...all('paid').map(monOf), today().slice(0, 7)])].sort().reverse(); $('retMon').style.display = T === 'paid' ? '' : 'none'; dd($('retMon'), [['', 'ทุกเดือน'], ...ms.map(m => [m, monNm(m)])], C.mon, v => { C.mon = v; C.page = 1; drawList(); });
    $('retN').textContent = C.day ? `${num(L.length)} ${cl ? 'เคส' : 'พัสดุ'}` : ''; const it = L.flatMap(r => Array.isArray(r.items) ? r.items : []);
    $('retM').textContent = !C.day || !L.length ? '' : T === 'open' ? `รอยื่นเคลม ${num(L.filter(r => !r.filed_day && !tkw(r)).length)} เคส${L.some(tkw) ? ` · รอเงินชดเชย ${num(L.filter(tkw).length)} เคส` : ''} · ยื่นแล้ว ${num(L.filter(r => r.filed_day).length)} เคส · ยอดคำสั่งซื้อรวม ${amt(L.reduce((a, r) => a + (Number((r.info || {}).amt) || 0), 0))}` : w ? `เกินกำหนด ${num(L.filter(late).length)} พัสดุ · ยอดคำสั่งซื้อรวม ${amt(sum(L, 'amt'))}` : cl ? `${T === 'paid' ? `ยอดเงินเคลมที่ได้รับ ${amt(sum(L, 'claim_amt'))} · ` : ''}ยอดคำสั่งซื้อรวม ${amt(L.reduce((a, r) => a + (Number((r.info || {}).amt) || 0), 0))}` : `สภาพดี ${num(sum(it, 'good'))} ชิ้น · ชำรุด / เปิดใช้แล้ว ${num(sum(it, 'bad'))} ชิ้น · ขาด ${num(L.reduce((a, r) => a + rlack(r), 0))} ชิ้น`;
    const none = (n, t) => `<tr><td colspan="${n}" class="wh-sub" style="padding:18px">${C.day ? t : 'กำลังโหลด…'}</td></tr>`;
    $('retList').innerHTML = w ? `<thead><tr><th>สถานะ ${info('สถานะ', 'ขนส่งแจ้งคืนแล้ว = ขนส่งแจ้งว่านำพัสดุมาคืนร้านแล้ว<br>คืนเงินลูกค้าแล้ว = TikTok ปิดคำขอคืนสินค้าและคืนเงินแล้ว แต่คลังยังไม่ได้บันทึกรับ<br>กำลังตีกลับ = ขนส่งกำลังส่งกลับร้าน (Lazada / Fasai รวมที่ยกเลิกหลังมีเลขพัสดุ)<br>ลูกค้าส่งคืน = ลูกค้าส่งพัสดุคืนแล้ว<br>ยกเลิกหลังพิมพ์ = ลูกค้ายกเลิกหลังพิมพ์ใบปะหน้า ขนส่งยังไม่รับ พัสดุอยู่ในคลัง')}</th><th>วันที่แจ้ง ${info('วันที่แจ้ง', 'วันที่ขนส่ง / TikTok แจ้งสถานะ<br>กำลังตีกลับ และยกเลิกหลังพิมพ์ = ความเคลื่อนไหวล่าสุดของขนส่ง<br>Lazada / Fasai = วันที่ส่ง · Flash = วันที่ในไฟล์ค่าส่ง')}</th><th>ค้าง ${info('ค้าง', 'จำนวนวันนับจากวันที่แจ้ง<br>สีแดง = เกินกำหนด (ขนส่งแจ้งคืนแล้ว / คืนเงินลูกค้าแล้ว เกิน 3 วัน · กำลังตีกลับ / ลูกค้าส่งคืน เกิน 7 วัน · ยกเลิกหลังพิมพ์ เกิน 1 วัน)<br><b>รวม</b> TikTok / Shopee ร้าน Deesay ที่ส่งไม่สำเร็จ และพัสดุที่ลูกค้า TikTok ส่งคืน ตั้งแต่ 1 พ.ย. 69 · Facebook, ตัวแทน และ Modern Trade ที่ Flash ตีกลับ ตั้งแต่ 1 ธ.ค. 69 (หลังอัปไฟล์ค่าส่งในหน้ากระทบยอด COD) · พัสดุที่ขนส่งกำลังส่งกลับของทุกร้านในติดตามพัสดุ (Lazada / Fasai ตามไฟล์ที่ Upload) · ยกเลิกหลังพิมพ์ของ TikTok / Shopee ตั้งแต่ 1 ธ.ค. 69<br><b>ไม่รวม</b> คำขอคืนสินค้าของ Shopee, คำขอที่ลูกค้ายังไม่ส่งพัสดุ และพัสดุ Flash ที่หาคำสั่งซื้อไม่พบ')}</th><th>ประเภท</th><th>ช่องทาง</th><th class="l">เลขพัสดุขาส่ง / เลขคำสั่งซื้อ ${info('เลขพัสดุขาส่ง', 'เลขที่ร้านส่งออก อาจไม่ตรงกับเลขบนกล่องที่ส่งคืน<br>ถ้าสแกนแล้วไม่พบ ให้ค้นหาจากเลขคำสั่งซื้อ')}</th><th class="l">สินค้าในคำสั่งซื้อ</th><th>ยอดคำสั่งซื้อ ${info('ยอดคำสั่งซื้อ', 'TikTok / Shopee = ยอดที่ผู้ซื้อชำระ <b>รวม</b>ค่าจัดส่ง · Facebook = ยอดขายของคำสั่งซื้อ<br>แสดงทั้งคำสั่งซื้อ แม้ลูกค้าขอคืนบางชิ้น')}</th><th></th></tr></thead><tbody>${V.map(r => { const d = new Date(r.at), s = wst(r); return `<tr><td><span class="wh-pill ${s[1]}">${s[0]}</span></td><td>${thd(ymd(d))}</td><td class="${late(r) ? 'neg' : ''}">${num(days(d))} วัน</td><td>${r.ty === 'cust' ? 'ลูกค้าขอคืนสินค้า' : 'ส่งไม่สำเร็จ'}</td><td>${logo(r.shop)}</td>${trkCell(r.trk, r.order_id)}<td class="l">${esc(r.items || '—')}</td><td>${amt(r.amt)}</td><td><button class="wh-link" type="button" data-open="${esc(r.order_id)}">เปิดรายการ</button></td></tr>`; }).join('') || none(9, 'ไม่มีพัสดุรอรับคืน')}</tbody>`
      : cl ? `<thead><tr>${ckH(V)}${T === 'paid' ? `<th>วันที่ได้รับเงิน</th><th>ยอดเงินเคลม ${info('ยอดเงินเคลม', 'TikTok / Shopee ร้าน Deesay = เงินชดเชยที่ Platform จ่ายเข้าร้านจริง ระบบบันทึกให้เอง<br>ช่องทางอื่น และข้อพิพาทที่ Platform จ่ายรวมกับยอดขายปกติ = ยอดที่ทีมบันทึก<br><b>รวม</b> เงินชดเชยที่เข้าตั้งแต่ 1 ธ.ค. 69 แม้ทีมไม่ได้บันทึกเคส<br><b>ไม่รวม</b> เงินคืนค่าจัดส่ง เงินที่เข้าน้อยกว่าครึ่งของยอดคำสั่งซื้อ และข้อพิพาทที่บันทึกในชีทเดิมก่อนเริ่มใช้หน้านี้')}</th>` : `<th>วันที่เริ่มเคลม</th>${T === 'open' ? `<th>ค้าง ${info('ค้าง', 'จำนวนวันนับจากวันที่ทีมบันทึก หรือวันที่ขนส่งแจ้งสูญหาย / เสียหาย<br>สีแดง = เกิน 14 วัน')}</th><th>การยื่นเคลม ${info('การยื่นเคลม', 'รอยื่นเคลม = ยังไม่มีการบันทึกว่ายื่นเรื่องกับขนส่งหรือ Platform<br>รอเงินชดเชย = TikTok แจ้งพัสดุสูญหายและจ่ายเงินชดเชยเอง ไม่ต้องยื่นเคลม ยอดเงินขึ้นในระบบ 1–2 วันหลังแจ้ง ถ้าครบ 3 วันแล้วเงินยังไม่เข้า รายการกลับเป็นรอยื่นเคลม<br>ยื่นแล้ว = ทีมคลังบันทึกวันที่ยื่นและเลขที่เคลม')}</th>` : ''}`}<th>ช่องทาง</th><th class="l">เลขพัสดุ / เลขคำสั่งซื้อ</th><th class="l">สินค้าในคำสั่งซื้อ</th><th>ยอดคำสั่งซื้อ</th><th>สาเหตุ</th><th class="l">หมายเหตุ</th><th>${T === 'open' ? `การบันทึกผล ${info('การบันทึกผล', 'อัตโนมัติ = TikTok / Shopee ร้าน Deesay เมื่อเงินชดเชยเข้า รายการย้ายไปแท็บได้รับยอดเคลมแล้วเอง<br>ทีมคลัง = Facebook, Lazada, Fasai และอื่นๆ บันทึกยอดและวันที่ได้รับเงิน<br>ข้อพิพาท TikTok / Shopee ที่ร้านชนะ เงินเข้ารวมกับยอดขายปกติ ทีมคลังบันทึกผลเอง')}` : 'บันทึกโดย'}</th><th></th></tr></thead><tbody>${V.map(r => { const n = days(r.day + 'T00:00'), au = r.auto && r.order_id, k = C.claims.indexOf(r), by = T === 'reject' ? r.claim_by : r.claim_by || r.by_email;
        return `<tr>${ck(r)}${T === 'paid' ? `<td>${r.claim_day ? thd(r.claim_day) : '—'}</td><td><b>${amt(r.claim_amt)}</b>${r.sys && r.claim_amt == null ? '<span class="wh-sub">รวมอยู่ในพัสดุอื่นของคำสั่งซื้อนี้</span>' : r.sys && r.rec_amt != null && Number(r.rec_amt) !== Number(r.claim_amt) ? `<span class="wh-sub neg">ทีมบันทึกไว้ ${amt(r.rec_amt)}</span>` : ''}</td>` : `<td${T === 'open' && !byS(r) ? ` title="บันทึกโดย ${esc(String(r.by_email || '—').split('@')[0])}"` : ''}>${thd(r.day)}${T === 'open' ? `<span class="wh-sub">${byS(r) ? 'ระบบเพิ่ม' : 'ทีมคลังกรอก'}</span>` : ''}</td>${T === 'open' ? `<td class="${n > 14 ? 'neg' : ''}">${num(n)} วัน${r.part ? `<span class="wh-sub">ได้รับแล้วบางส่วน ${amt(r.part)}</span>` : ''}${r.sale ? `<span class="wh-sub">ยอดโอนคำสั่งซื้อ ${amt(r.sale)}</span>` : ''}</td><td>${filed(r)}</td>` : ''}`}<td>${logo(r.shop)}</td>${trkCell(tn(r), r.order_id)}${pcell(r)}<td>${amt((r.info || {}).amt)}</td><td><span class="wh-pill ${result(r)[1]}">${esc(result(r)[0])}</span></td><td class="l">${esc(r.note || '—')}${r.claim_note ? `<span class="wh-sub">${esc(r.claim_note)}</span>` : ''}</td><td>${T === 'open' ? (au ? 'อัตโนมัติ' : 'ทีมคลัง') : T === 'paid' && r.sys ? 'ระบบ' : esc(String(by || '—').split('@')[0])}</td><td class="ac${T === 'open' ? ' st' : ''}">${T === 'open' && !tkw(r) ? `<button class="wh-link" type="button" data-fl="${k}">${r.filed_day ? 'แก้ไขการยื่น' : 'บันทึกการยื่น'}</button>` : ''}${T === 'paid' && r.sys ? '' : `<button class="wh-link" type="button" data-cl="${k}">${T !== 'open' ? 'แก้ไขผลเคลม' : 'บันทึกผลเคลม'}</button>`}</td></tr>`; }).join('') || none({ open: 12, paid: 11, reject: 10 }[T], { open: 'ไม่มีรายการรอเคลม', paid: 'ไม่มีเคสที่ได้รับเงินในเดือนที่เลือก', reject: 'ไม่มีรายการที่เคลมไม่ได้' }[T])}</tbody>`
      : `<thead><tr>${ckH(V)}<th>วันที่เข้าสต็อก ${info('วันที่เข้าสต็อก', 'วันที่นับสินค้าเข้าสต็อก ตัวกรองวันที่แถบบนใช้วันที่นี้<br>บรรทัดเล็ก = วันและเวลาที่บันทึกรายการ')}</th><th>ช่องทาง</th><th class="l">เลขพัสดุ / เลขคำสั่งซื้อ</th><th class="l">สินค้า</th><th>ยอดคำสั่งซื้อ</th><th>สภาพดี ${info('สภาพดี', 'นับเข้าสต็อก<br><b>รวม</b>สินค้าที่ได้รับแต่ไม่อยู่ในคำสั่งซื้อ')}</th><th>ชำรุด / เปิดใช้แล้ว ${info('ชำรุด / เปิดใช้แล้ว', '<b>นับเข้าสต็อก</b>เหมือนสภาพดี ทีมคลังตัดออกตอนสิ้นเดือน')}</th><th>ขาด</th><th>ผลการรับ</th><th>เคลม</th><th>โดย</th><th></th></tr></thead><tbody>${V.map(r => { const b = sum(r.items, 'bad'), k = rlack(r), s = result(r), c = CL[r.claim]; return `<tr title="${esc(r.note || '')}">${ck(r)}<td>${thd(r.day)}<span class="wh-sub">บันทึก ${ymd(new Date(r.at)) === r.day ? '' : thd(ymd(new Date(r.at))).slice(0, -3) + ' '}${hm(new Date(r.at))}</span></td><td>${logo(r.shop)}</td>${trkCell(tn(r), r.order_id)}${pcell(r, r.note ? `<span class="wh-sub">${esc(r.note)}</span>` : '')}<td>${amt((r.info || {}).amt)}</td><td>${dash(sum(r.items, 'good'))}</td><td class="${b ? 'neg' : ''}">${dash(b)}</td><td class="${k ? 'neg' : ''}">${dash(k)}</td><td><span class="wh-pill ${s[1]}">${esc(s[0])}</span></td><td>${c ? `<span class="wh-pill ${c[1]}">${c[0]}</span>${r.claim === 'paid' ? `<span class="wh-sub">${amt(r.claim_amt)}</span>` : ''}` : '—'}</td><td>${esc(String(r.by_email || '—').split('@')[0])}</td><td class="ac"><button class="wh-link" type="button" data-ed="${r.id}">แก้ไข</button></td></tr>`; }).join('') || none(13, C.auto ? 'ยังไม่มีรายการที่เข้าสต็อกวันนี้' : 'ไม่มีรายการที่เข้าสต็อกในวันที่เลือก')}</tbody>`;
    $('retPgInfo').textContent = L.length ? `${num((C.page - 1) * C.size + 1)}–${num(Math.min(L.length, C.page * C.size))} จาก ${num(L.length)}` : '';
    const pg = [...new Set([1, C.page - 1, C.page, C.page + 1, pages])].filter(n => n >= 1 && n <= pages), bt = (n, t, x) => `<button class="wh-btn sm${n === C.page && !x ? ' pri' : ''}" type="button" data-p="${n}"${n < 1 || n > pages ? ' disabled' : ''}>${t}</button>`;
    $('retPgBtns').innerHTML = pages > 1 ? bt(C.page - 1, '‹', 1) + pg.map((n, i) => (i && n - pg[i - 1] > 1 ? '<span>…</span>' : '') + bt(n, num(n))).join('') + bt(C.page + 1, '›', 1) : '';
    [...$('retPgSize').children].forEach(b => b.classList.toggle('on', Number(b.dataset.v) === C.size)); $('retXl').disabled = !L.length; selBar();
  }
  function excel() {
    const L = list(), nm = { day: `รับสินค้าตีกลับ_${C.day}${one() ? '' : '_ถึง_' + C.to}`, open: `ตีกลับรอเคลม_${today()}`, paid: `ได้รับยอดเคลมแล้ว_${C.mon || 'ทุกเดือน'}`, reject: `เคลมไม่ได้_${today()}`, wait: `รอรับคืน_${today()}` }[C.tab], a = C.tab === 'wait'
      ? [['สถานะ', 'วันที่แจ้ง', 'ค้าง (วัน)', 'ประเภท', 'ช่องทาง', 'ร้าน', 'เลขพัสดุขาส่ง', 'เลขคำสั่งซื้อ', 'สินค้าในคำสั่งซื้อ', 'ยอดคำสั่งซื้อ'], ...L.map(r => { const d = new Date(r.at); return [wst(r)[0], ymd(d), days(d), r.ty === 'cust' ? 'ลูกค้าขอคืนสินค้า' : 'ส่งไม่สำเร็จ', plat(r.shop), SH[r.shop][2], r.trk, r.order_id, r.items, r.amt]; })]
      : [[C.tab === 'day' ? 'วันที่เข้าสต็อก' : 'วันที่', 'วันที่บันทึก', 'เวลา', 'ช่องทาง', 'ร้าน', 'เลขพัสดุ', 'เลขคำสั่งซื้อ', 'SKU', 'จำนวนที่ส่ง', 'สภาพดี', 'ชำรุด / เปิดใช้แล้ว', 'ขาด', 'ยอดคำสั่งซื้อ', 'สาเหตุ', 'หมายเหตุ', 'เคลม', 'วันที่ยื่นเคลม', 'เลขที่เคลม / หมายเหตุการยื่น', 'ยอดเงินเคลม', 'วันที่ได้รับเงิน', 'ได้รับแล้วบางส่วน', 'หมายเหตุผลเคลม', 'โดย'],
        ...L.flatMap(r => (r.items.length ? r.items : [{ sku: '', sent: '', good: '', bad: '' }]).map((x, i) => [r.day, r.at ? ymd(new Date(r.at)) : '', r.at ? hm(new Date(r.at)) : '', plat(r.shop), (r.info || {}).page || SH[r.shop][2], tn(r) || '', r.order_id || '', x.sku, r.order_id ? x.sent : '', r.kind === 'got' ? x.good : '', r.kind === 'got' ? x.bad : '', r.order_id && r.kind === 'got' ? miss(x) : '', i ? '' : (r.info || {}).amt ?? '', r.reason || '', r.note || '', r.claim ? CL[r.claim][0] : '', r.filed_day || '', r.filed_note || '', i ? '' : r.claim_amt ?? '', r.claim === 'paid' ? r.claim_day || '' : '', i ? '' : r.part ?? '', r.claim_note || '', r.by_email || (r.auto ? 'ระบบ' : '')]))];   // ยอดเงินอยู่บรรทัดแรกของแต่ละพัสดุ (รวมคอลัมน์แล้วไม่นับซ้ำ)
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(a), 'data'); XLSX.writeFile(wb, nm + '.xlsx');
  }
  function fileDlg(r) {   // ยื่นเคลมกับขนส่ง / Platform แล้ว: วันที่ + เลขที่เคลม
    $('dlg').className = 'wh-dlg'; $('dlg').innerHTML = `<h2>บันทึกการยื่นเคลม</h2><div class="s">${esc(tn(r) || '')} · ${esc(r.order_id || 'ไม่มีคำสั่งซื้อ')} · ยอดคำสั่งซื้อ ${amt((r.info || {}).amt)}</div>
      <div class="mvt-bar"><div class="f" style="width:170px"><label for="rfDay">วันที่ยื่นเคลม</label><input class="wh-in" type="date" id="rfDay" min="2026-11-01" max="${today()}" value="${r.filed_day || today()}"></div><div class="f" style="flex:1;min-width:200px"><label for="rfNote">เลขที่เคลม / หมายเหตุ</label><input class="wh-in" id="rfNote" maxlength="300" value="${esc(r.filed_note || '')}" placeholder="ระบุ (ถ้ามี)" autocomplete="off"></div></div>
      <div class="wh-sub">บันทึกหลังยื่นเรื่องกับขนส่งหรือ Platform แล้ว ระบบไม่ได้ยื่นเคลมให้</div>
      <div class="wh-act" style="margin-top:14px">${r.filed_day ? '<button class="wh-btn" type="button" id="rfDel" style="margin-right:auto">ลบบันทึกการยื่น</button>' : ''}<button class="wh-btn" type="button" id="rfNo">ปิด</button><button class="wh-btn pri" type="button" id="rfOk">บันทึก</button></div>`;
    $('ov').classList.add('on'); $('rfNote').focus(); $('rfNo').onclick = () => $('ov').classList.remove('on');
    const put = async (d, msg) => { const bs = [...$('dlg').querySelectorAll('.wh-act button')]; bs.forEach(b => { b.disabled = true; });
      try { await Auth.rpc('wh_ret_file', { p_id: r.id || null, p_day: d, p_note: $('rfNote').value, p_order: r.id ? null : r.order_id, p_seen: r.filed_at || null }); $('ov').classList.remove('on'); toast(msg); reload(); } catch (e) { bs.forEach(b => { b.disabled = false; }); toast('ไม่สำเร็จ: ' + e.message); reload(); } };
    $('rfOk').onclick = () => { const d = $('rfDay').value; if (!d || d > today() || d < '2026-11-01') { toast('เลือกวันที่ยื่นเคลม'); $('rfDay').focus(); return; } put(d, 'บันทึกการยื่นเคลมแล้ว'); };
    if ($('rfDel')) $('rfDel').onclick = async () => { $('ov').classList.remove('on'); if (await uiConfirm('ลบบันทึกการยื่น', { text: `${tn(r) || r.order_id || ''} · ยื่นแล้ว ${thd(r.filed_day)}${r.filed_note ? ' · ' + r.filed_note : ''}`, ok: 'ลบบันทึก', cancel: 'ปิด', tone: 'bad' })) put(null, 'ลบบันทึกการยื่นเคลมแล้ว'); };
  }
  function claimDlg(r) {   // TikTok / Shopee ร้าน Deesay: เงินชดเชยเข้า = ระบบบันทึกเอง · กรอกเองเฉพาะข้อพิพาทที่เงินเข้ารวมกับยอดขายปกติ (เติมยอดที่ระบบเห็นให้ก่อน)
    const au = r.auto && r.order_id, op = r.claim === 'open', opt = [['paid', 'ได้รับยอดเคลมแล้ว'], ['reject', 'เคลมไม่ได้'], ...(op || !r.id ? [] : [['open', 'รอเคลม']])], hint = op && (r.sale || r.part); let v = op ? (au && !hint ? 'reject' : 'paid') : r.claim;
    $('dlg').className = 'wh-dlg'; $('dlg').innerHTML = `<h2>บันทึกผลเคลม</h2><div class="s">${esc(tn(r) || '')} · ${esc(r.order_id || 'ไม่มีคำสั่งซื้อ')} · ยอดคำสั่งซื้อ ${amt((r.info || {}).amt)}</div>
      <div class="mvt-bar"><span class="wh-seg" id="rcSeg">${opt.map(([k, t]) => `<button type="button" data-v="${k}">${t}</button>`).join('')}</span></div>
      <div class="mvt-bar"><div class="f" data-p style="width:170px"><label for="rcAmt">ยอดเงินเคลม (บาท)</label><input class="wh-in" id="rcAmt" inputmode="decimal" autocomplete="off" value="${r.claim === 'paid' ? r.claim_amt ?? '' : hint || ''}"></div><div class="f" data-p style="width:170px"><label for="rcDay">วันที่ได้รับเงิน</label><input class="wh-in" type="date" id="rcDay" min="2026-11-01" max="${today()}" value="${r.claim_day || (r.sale && r.sale_day >= '2026-11-01' && r.sale_day) || today()}"></div><div class="f" style="flex:1;min-width:200px"><label for="rcNote">หมายเหตุ</label><input class="wh-in" id="rcNote" maxlength="300" value="${esc(r.claim_note || '')}" placeholder="เช่น เลขที่เคลม หรือเหตุผลที่ปฏิเสธ" autocomplete="off"></div></div>
      ${au ? `<div class="wh-sub">เงินชดเชยจาก Platform ระบบบันทึกให้อัตโนมัติ ยกเว้นบางกรณี ${info('การบันทึกผลเคลม', 'TikTok / Shopee ร้าน Deesay: ระบบอ่านยอดเงินชดเชยจาก Platform แล้วย้ายรายการไปแท็บ "ได้รับยอดเคลมแล้ว" โดยอัตโนมัติ<br><b>กรณีที่ต้องบันทึกเอง</b><br>1. ชนะข้อพิพาท Shopee: เงินโอนมารวมกับยอดขายปกติ ระบบแสดงยอดที่พบให้ ตรวจสอบแล้วกดบันทึก<br>2. Platform ปฏิเสธ: เลือก "เคลมไม่ได้" แล้วกดบันทึก')}</div>${r.sale && op ? `<div class="wh-sub">ระบบพบยอดโอนของคำสั่งซื้อนี้ ${amt(r.sale)} เมื่อ ${thd(r.sale_day)} ตรวจสอบก่อนบันทึก</div>` : ''}` : ''}<div class="wh-act" style="margin-top:14px"><button class="wh-btn" type="button" id="rcNo">ปิด</button><button class="wh-btn pri" type="button" id="rcOk">บันทึก</button></div>`;
    const seg = x => { v = x; [...$('rcSeg').children].forEach(b => b.classList.toggle('on', b.dataset.v === x)); $('dlg').querySelectorAll('[data-p]').forEach(e => { e.style.display = x === 'paid' ? '' : 'none'; }); }; seg(v);
    $('ov').classList.add('on'); $(v === 'paid' ? 'rcAmt' : 'rcNote').focus(); $('rcNo').onclick = () => $('ov').classList.remove('on');
    $('rcSeg').onclick = e => { const b = e.target.closest('button'); if (b) seg(b.dataset.v); };
    $('rcOk').onclick = async () => { const n = $('rcAmt').value.replace(/,/g, '').trim(), d = $('rcDay').value; if (v === 'paid' && !(/^\d+(\.\d{1,2})?$/.test(n) && Number(n) > 0)) { toast('กรอกยอดเงินเคลม'); $('rcAmt').focus(); return; }
      if (v === 'paid' && (!d || d > today())) { toast('เลือกวันที่ได้รับเงิน'); $('rcDay').focus(); return; }
      $('rcOk').disabled = true; try { await Auth.rpc('wh_ret_claim', { p_id: r.id || null, p_from: r.rec || r.claim, p_claim: v, p_amt: v === 'paid' ? Number(n) : null, p_note: $('rcNote').value, p_day: v === 'paid' ? d : null, p_order: r.id ? null : r.order_id }); $('ov').classList.remove('on'); toast('บันทึกผลเคลมแล้ว'); reload(); } catch (e) { $('rcOk').disabled = false; toast('ไม่สำเร็จ: ' + e.message); reload(); } };
  }

  const reload = () => C.day ? load(C.day, C.to) : go(today(), today());
  function go(a, b) { ['retDate', 'retTo'].forEach(i => { $(i).max = plus(AHEAD); }); $('retDate').value = a; $('retTo').value = b; $('retDate')._applied = `${a}|${b}`; ['retDate', 'retTo'].forEach(i => $(i).dispatchEvent(new Event('change', { bubbles: true }))); return load(a, b); }   // ตั้งแถบบน + โหลด
  async function load(day, to) {
    const my = ++C.seq, st = $('stRet'); st.textContent = 'กำลังโหลด…'; st.classList.remove('bad'); st.title = '';
    try {
      const j = await Auth.rpc('wh_ret_range', { p_from: day, p_to: to }); if (my !== C.seq) return;
      C.names = {}; (j.skus || []).forEach(([s, n]) => { C.names[s] = n || ''; }); C.skus = Object.keys(C.names); C.rows = j.rows || []; C.claims = j.claims || []; C.wait = j.wait || [];
      if (C.day !== day || C.to !== to) C.page = 1; C.day = day; C.to = to; C.auto = one() && day === today(); C.got = Date.now(); st.textContent = 'Updated ' + hm(new Date());
      $('retBack').style.display = C.auto || !one() ? 'none' : ''; $('retBack').className = `wh-pill ${day > today() ? 'cod' : 'bad'}`; $('retBack').textContent = `${day > today() ? 'เข้าสต็อกล่วงหน้า' : 'ลงย้อนหลัง'} ${thd(day)}`; drawList();
      const x = C.f && !C.f.same && !C.f.sday && $('retDay'); if (x && x.value !== sday(C.f)) { x.value = sday(C.f); x.dispatchEvent(new Event('change', { bubbles: true })); }   // เปลี่ยนวันที่แถบบนระหว่างกรอก = วันที่ในฟอร์มตามไปด้วย
    } catch (e) { if (my !== C.seq) return; st.textContent = '1 alert'; st.classList.add('bad'); st.title = 'โหลดข้อมูลไม่ได้: ' + e.message; if (!C.day) $('retList').innerHTML = '<tbody><tr><td class="wh-sub" style="padding:18px">โหลดข้อมูลไม่ได้ กดค้นหาอีกครั้ง</td></tr></tbody>'; }
  }

  // เครื่องสแกน = พิมพ์รัวแล้วกด Enter · ยิงตอนเคอร์เซอร์อยู่ช่องอื่น (จำนวน / หมายเหตุ / ปุ่ม) = คืนค่าช่องนั้น แล้วค้นหาเลขที่ยิงแทน
  const SC = { s: '', t: 0, el: null, v: '' };
  function scanKey(e) {
    if (!$('v-ret').classList.contains('on') || e.ctrlKey || e.metaKey || e.altKey) return; const now = e.timeStamp, a = document.activeElement, gap = now - SC.t; SC.t = now;
    if (e.key === 'Shift') { return; } if (e.key.length === 1) { if (gap > 50 || !SC.s) { SC.s = ''; SC.el = a; SC.v = a && 'value' in a ? a.value : ''; SC.f = C.f && { f: C.f, t: C.f.touched }; } SC.s += e.key; return; }
    const s = SC.s, el = SC.el; SC.s = ''; if (e.key !== 'Enter' || gap > 100 || s.length < 9 || !el || ['retQ', 'retOrd', 'retTrk'].includes(el.id)) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (el.isConnected && 'value' in el && el.tagName === 'INPUT') { el.value = SC.v; el.dispatchEvent(new Event('input', { bubbles: true })); if (SC.f && SC.f.f === C.f) C.f.touched = SC.f.t; }
    if (document.querySelector('.ui-dlg') || $('ov').classList.contains('on')) { toast('ปิดกล่องข้อความก่อน แล้วสแกนใหม่'); return; } find(s);
  }

  function init() {
    document.addEventListener('keydown', scanKey, true);
    const q = $('retQ'), B = $('retBody'); ['retDate', 'retTo'].forEach(i => { $(i).min = '2026-12-01'; }); $('retBtn').addEventListener('click', () => { const a = $('retDate').value, b = $('retTo').value; if (a && b) load(a, b); else toast('เลือกวันที่'); });
    q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); find(q.value); } }; $('retGo').onclick = () => find(q.value);
    $('retNo').onclick = () => { if (dirty()) { toast('พัสดุก่อนหน้ายังไม่ได้บันทึก กดบันทึกหรือล้างก่อน'); return; } $('retQ').value = ''; openFree(''); };
    B.addEventListener('input', e => { const i = e.target, f = C.f; if (i.id === 'retAddIn') { pop(); return; } if (!f) return;
      if (i.id === 'retNote') { f.note = i.value; f.touched = true; } if (i.id === 'retTrk') f.touched = true; if (i.id === 'retCk') { f.claim = i.checked; f.touched = true; calc(); }
      if (i.dataset.k) { const v = i.value.replace(/\D/g, '').slice(0, 5); if (v !== i.value) i.value = v; f.items[i.closest('tr').dataset.i][i.dataset.k] = v; f.touched = true; calc(); } });
    B.addEventListener('change', e => { if (e.target.id === 'retDay' && C.f && e.target.value && e.target.value !== sday(C.f)) { C.f.sday = e.target.value; C.f.touched = true; } });
    B.addEventListener('focusin', e => { if (e.target.classList.contains('q')) e.target.select(); if (e.target.id === 'retAddIn') pop(); });
    B.addEventListener('focusout', e => { if (e.target.id === 'retAddIn') setTimeout(() => { if ($('retPop') && document.activeElement !== $('retAddIn')) $('retPop').hidden = true; }, 150); });
    B.addEventListener('mousedown', e => { const b = e.target.closest('#retPop button[data-s]'); if (b) { e.preventDefault(); addSku(b.dataset.s); } });
    B.addEventListener('keydown', e => { const i = e.target;
      if (i.id === 'retOrd' && e.key === 'Enter') { e.preventDefault(); find(i.value, C.miss.trk); return; }
      if (i.id === 'retAddIn') { const L = [...$('retPop').querySelectorAll('button')], n = L.findIndex(b => b.classList.contains('on'));
        if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && L.length) { e.preventDefault(); const k = (n + (e.key === 'ArrowDown' ? 1 : L.length - 1)) % L.length; L.forEach((b, x) => b.classList.toggle('on', x === k)); L[k].scrollIntoView({ block: 'nearest' }); }
        if (e.key === 'Enter') { e.preventDefault(); if (L[n]) addSku(L[n].dataset.s); } if (e.key === 'Escape') { C.f.add = false; draw(); } return; }
      if (e.key === 'Enter' && i.dataset.k) { e.preventDefault(); const L = [...B.querySelectorAll('input.q')], n = L.indexOf(i); (L[n + 1] || $('retSave')).focus(); } });
    B.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || C.busy) return; const f = C.f, a = b.dataset.a;
      if (b.id === 'retSave') { save(); return; } if (b.dataset.pick) { const P = C.pick; openOrder(P.L[b.dataset.pick], P.trk, P.trk || q.value); if (C.f && P.L.length > 1) C.f.multi = P.trk; if (C.f && P.sday && !C.f.same) { C.f.sday = P.sday; draw(); } return; }
      if (b.dataset.x) { f.items.splice(Number(b.dataset.x), 1); f.touched = true; draw(); return; }
      if (a === 'ord') find($('retOrd').value, C.miss.trk); if (a === 'free') openFree(C.miss.trk); if (a === 'add') { f.add = true; draw(); } if (a === 'clr') reset(); if (a === 'lost') save('lost');
      if (a === 'all') { f.items.forEach(x => { if (x.sent) { x.good = String(x.sent); x.bad = ''; } }); f.reason = ''; f.claim = null; f.touched = true; draw(); $('retSave').focus(); }
      if (a === 'goto') { reset(false); C.tab = 'day'; go(b.dataset.day, b.dataset.day); } });
    $('retTabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { C.tab = b.dataset.t; C.page = 1; drawList(); } };
    $('retPgSize').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { C.size = Number(b.dataset.v); C.page = 1; drawList(); } };
    $('retPgBtns').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { C.page = Number(b.dataset.p); drawList(); } }; $('retXl').onclick = excel;
    $('retList').onclick = async e => { const b = e.target.closest('button'); if (!b) return; const by = id => C.rows.find(r => r.id === Number(id)) || C.claims.find(r => r.id === Number(id));
      if (b.dataset.open) { if (dirty()) { toast('พัสดุก่อนหน้ายังไม่ได้บันทึก กดบันทึกหรือล้างก่อน'); return; } const w = C.wait.find(x => x.order_id === b.dataset.open); await find((w.trk || '').split(', ')[0] || w.order_id); $('retCard').scrollIntoView({ block: 'start', behavior: 'smooth' }); }
      if (C.finding || C.busy) return; if (b.dataset.ed) openEdit(by(b.dataset.ed)); if (b.dataset.cl) claimDlg(C.claims[b.dataset.cl]); if (b.dataset.fl) fileDlg(C.claims[b.dataset.fl]); };
    $('retList').onchange = e => { const i = e.target; if (i.id === 'retCkAll') $('retList').querySelectorAll('[data-ck]').forEach(x => { x.checked = i.checked; C.sel[i.checked ? 'add' : 'delete'](Number(x.dataset.ck)); }); else if (i.dataset.ck) C.sel[i.checked ? 'add' : 'delete'](Number(i.dataset.ck)); selBar(); }; $('retDel').onclick = delSel;
    drawList();
  }
  let ready = false;
  async function show() {
    if (!ready) { ready = true; try { PKEY += '_' + ((await Auth.client.auth.getSession()).data.session.user.id || ''); C.pend = JSON.parse(localStorage.getItem(PKEY) || 'null'); } catch (e) { /* */ } if (C.pend && !(C.pend.args && C.pend.args.p_batch)) C.pend = null; init(); if (C.pend) { draw(); await send(); } }
    if (!C.f) $('retQ').focus(); if (Date.now() - C.got > 5 * 60000 && !C.busy && !C.pend) await (C.day && !C.auto ? reload() : go(today(), today()));
  }
  window.WHRET = {
    async open(q) {   // เปิดจากติดตามพัสดุ / กระทบยอด COD: รอข้อมูลเคลมโหลดก่อน แล้วค้นหาและเปิดแท็บเคลมของรายการนั้น
      document.querySelector('.wh-side a[data-view="ret"]').click(); await C.showing; if (dirty() || C.pend) { await find(q); return; }
      await find(q); const m = C.f && C.f.order && C.claims.find(r => r.order_id === C.f.order); if (m) { C.tab = m.claim; C.page = 1; C.mon = C.shop = ''; drawList(); } },
    show() { return C.showing = show(); } };
})();
