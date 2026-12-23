// whmove.js (2026-12-22) — หน้า Warehouse: รับเข้า / โอนคลัง (แทนการกรอกในชีทตัดสต็อก)
// 2 แท็บ (2026-12-23): โอนระหว่างช่องทาง · รับของเข้า-ออกคลัง (ลงเป็นรายการ กดเข้า / ออกทีละบรรทัด แต่ละบรรทัดบอกจาก / ไปที่เอง) · วางจาก Excel ได้
// kind 'mt' = ตัดสต็อกออกจากคลังที่ไม่มีออเดอร์: แท็บคลัง กดออก แล้วเลือกไปที่ = ตัดสต็อก (MT และตัวแทนมีในไฟล์ Facebook อยู่แล้ว ไม่ต้องกรอก)
// เก็บที่ตาราง wh_move ผ่าน RPC wh_move_save / wh_move_day / wh_move_edit (สิทธิ์ wh_can_use) · แก้ / ยกเลิกเก็บแถวเดิมไว้
// ช่วงทดลอง: ชีทยังเป็นตัวจริง ยอดที่ลงที่นี่ยังไม่เข้า inventory_movements (กันนับซ้ำ) · "มีอยู่ที่ต้นทาง" = ยอดตามชีทรอบล่าสุด
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const num = v => Number(v || 0).toLocaleString('en-US');
  const p2 = n => String(n).padStart(2, '0'), ymd = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, hm = d => `${p2(d.getHours())}:${p2(d.getMinutes())}`;
  const TH_M = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const thd = s => { const [y, m, d] = s.split('-').map(Number); return `${d} ${TH_M[m - 1]} ${String(y + 543).slice(2)}`; };
  const info = (t, b) => `<span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>${t}</b><br>${b}</span></span>`;
  const CH = ['Online', 'TikTok', 'Marketplace', 'Dealer', 'Modern trade'], WH = ['01 - 111/53', '03 - พระราม2', '02 - 44/1'], LOC = [...WH, ...CH];
  const QTY = 'จำนวน', IN = 'รับเข้า', FAC = 'โรงงาน', CUT = 'ตัดสต็อก';
  // ประเภทที่แสดง: รายการที่ผ่านคลัง = เข้า / ออกคลัง · ช่องทางถึงช่องทาง = โอน
  const grp = x => x.kind === 'mt' ? 'mt' : x.kind === 'receive' || WH.includes(x.src) || WH.includes(x.dst) ? 'receive' : 'transfer';
  const kindOf = x => x.kind === 'mt' ? 'ตัดสต็อก' : grp(x) === 'transfer' ? 'โอน' : x.kind === 'receive' || !WH.includes(x.src) ? 'รับเข้าคลัง' : 'ออกจากคลัง';
  const TABS = { transfer: { src: 'โอนจาก', def: 'Online', list: CH }, receive: { src: 'คลัง', def: WH[0], list: WH } }, NOTE_PH = { transfer: 'เช่น เลขที่ใบโอน', receive: 'เช่น เลขที่ใบรับของ / ใบเบิก' };
  let KEY = 'wh_move_draft', PKEY = 'wh_move_pending';   // + รหัสผู้ใช้ (เครื่องที่ใช้ร่วมกันไม่เห็นร่างของกัน)
  const blank = () => ({ sku: '', dir: 'in', wh: WH[0], loc: '', q: {} }), fresh = k => ({ src: TABS[k].def, note: '', rows: [blank()] });   // เฉพาะแท็บคลัง: wh = คลังที่ของเข้า / ออก · loc = อีกฝั่ง (มาจากไหน / ไปที่ไหน)
  const C = { tab: 'transfer', d: {}, day: null, saved: [], pos: {}, names: {}, skus: [], flt: '', page: 1, size: 10, seq: 0, busy: false, pend: null, edit: null, got: 0 };
  const cur = () => C.d[C.tab];
  const groups = () => { const s = cur().src; return C.tab !== 'transfer' ? [['', [QTY]]] : [['โอนไปช่องทาง (ชิ้น)', CH.filter(l => l !== s)]]; };
  const cols = () => groups().flatMap(g => g[1]), firsts = () => new Set(groups().map(g => g[1][0]));
  const at = (sku, l) => (C.pos[sku] || {})[l] || 0, have = r => at(r.sku, isWh() ? r.wh : cur().src);
  const rowSum = r => cols().reduce((a, c) => a + (Number(r.q[c]) || 0), 0);
  const qn = r => Number(r.q[QTY]) || 0, isWh = () => C.tab === 'receive';
  const from = r => r.dir === 'in' ? r.loc : r.wh, to = r => r.dir === 'in' ? r.wh : r.loc;
  // ยอดของสินค้าที่คลัง / ช่องทาง l = มีอยู่ + เข้าทุกบรรทัด − ออก (นับถึงบรรทัด n) · ย้ายระหว่างคลังมีผลทั้ง 2 ฝั่ง
  const net = (sku, l, n = Infinity) => cur().rows.reduce((a, x, i) => x.sku !== sku ? a : a + (to(x) === l ? qn(x) : 0) - (from(x) === l && i <= n ? qn(x) : 0), at(sku, l));
  function left(r) {
    if (!isWh()) return have(r) - rowSum(r);
    const n = cur().rows.indexOf(r); if (r.dir === 'out') return net(r.sku, r.wh, n);
    return have(r) + cur().rows.slice(0, n + 1).reduce((a, x) => a + (x.sku === r.sku && to(x) === r.wh ? qn(x) : 0), 0);
  }
  const over = r => (isWh() ? r.dir === 'out' && qn(r) : rowSum(r)) > 0 && left(r) < 0;
  const key = r => isWh() ? (r.loc ? [r.sku, from(r), to(r)] : [r.sku, r.dir, r.wh, '']).join('|') : r.sku, unit = () => isWh() ? 'รายการ' : 'สินค้า';
  const known = sku => Object.prototype.hasOwnProperty.call(C.names, sku);
  const toast = msg => { const t = $('whToast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 3200); };
  // ร่างที่ยังไม่บันทึก เก็บในเครื่องนี้ (รีเฟรช / ปิดหน้าแล้วไม่หาย)
  const touch = () => { try { localStorage.setItem(KEY, JSON.stringify(C.d)); } catch (e) { /* */ } };
  // รายการจากหน้าแบบเดิม (ก่อน 2026-12-23 บ่าย) ที่ผ่านคลัง = แปลงเป็นบรรทัดในแท็บคลัง
  const oldLine = (sku, src, dst, n) => ({ sku, ...(WH.includes(src) ? { dir: 'out', wh: src, loc: dst } : { dir: 'in', wh: dst, loc: src || FAC }), q: { [QTY]: String(n) } });
  const toList = (o, L, note) => { if (!L.length) return; if (!o.receive) o.receive = { src: WH[0], note: '', rows: [] }; o.receive.rows = [...o.receive.rows.filter(r => r.sku || qn(r)), ...L]; if (note && !String(o.receive.note || '').includes(note)) o.receive.note = [o.receive.note, note].filter(Boolean).join(' · '); };
  // ตัดสต็อกจากช่องทาง (แท็บเดิมเลือกได้) ไม่มีในหน้านี้แล้ว = บอกว่ามีอะไรบ้าง ไม่หายเงียบ
  const noCut = (src, L) => { if (L.length) C.warn = `ร่างตัดสต็อกจาก ${src} ไม่ได้ย้ายมา: ${L.slice(0, 5).map(([s, n]) => `${s} × ${num(n)}`).join(', ')}${L.length > 5 ? ` และอีก ${num(L.length - 5)} ตัว` : ''}`; };
  function oldDraft(o) {
    const rowsOf = x => (x && Array.isArray(x.rows) ? x.rows : []).filter(r => r && r.q), T = o.transfer, V = o.receive;
    if (V && !rowsOf(V).some(r => r.dir)) { delete o.receive; toList(o, rowsOf(V).flatMap(r => WH.filter(l => Number(r.q[l])).map(l => oldLine(r.sku, null, l, r.q[l]))), V.note); }
    if (o.mt) { const M = rowsOf(o.mt).filter(r => r.sku && Number(r.q[QTY])); if (!WH.includes(o.mt.src)) noCut(o.mt.src, M.map(r => [r.sku, r.q[QTY]])); toList(o, rowsOf(o.mt).filter(r => WH.includes(o.mt.src) && Number(r.q[QTY])).map(r => oldLine(r.sku, o.mt.src, CUT, r.q[QTY])), o.mt.note); delete o.mt; }   // แท็บตัดสต็อกเดิม (ถึง 2026-12-23)
    if (T) {
      const w = WH.includes(T.src), cs = w ? LOC : WH; toList(o, rowsOf(T).flatMap(r => cs.filter(l => l !== T.src && Number(r.q[l])).map(l => oldLine(r.sku, T.src, l, r.q[l]))), T.note);
      if (w) delete o.transfer; else rowsOf(T).forEach(r => WH.forEach(l => { delete r.q[l]; }));
    }
  }
  // ชุดค้างส่งจากการเปิดหน้าครั้งก่อนที่เซิร์ฟเวอร์ปฏิเสธ = คืนเป็นร่างให้แก้
  function giveBack(a) {
    const src = a.p_kind === 'receive' ? null : a.p_src, L = a.p_rows.map(r => a.p_kind === 'wh' ? { ...r, dst: r.cut ? CUT : r.dst } : { ...r, src, dst: a.p_kind === 'mt' ? CUT : r.dst }), W = r => WH.includes(r.src) || WH.includes(r.dst);
    toList(C.d, L.filter(W).map(r => oldLine(r.sku, r.src, r.dst, r.qty)), a.p_note); if (a.p_kind === 'mt') return noCut(src, L.filter(r => !W(r)).map(r => [r.sku, r.qty]));
    const D = C.d.transfer, X = L.filter(r => !W(r)); if (!X.length) return; if (!D.rows.some(r => r.sku)) { D.src = src; D.rows = []; D.note = String(a.p_note || ''); }
    X.forEach(r => { let y = D.rows.find(z => z.sku === r.sku); if (!y) D.rows.push(y = { ...blank(), sku: r.sku }); y.q[r.dst] = String(r.qty); });
  }
  const locs = (dir, wh) => [...(dir === 'out' ? [] : [FAC]), ...WH.filter(l => l !== wh), ...CH, ...(dir === 'out' ? [CUT] : [])];   // ต้นทาง / ปลายทางที่เลือกได้ในแท็บคลัง
  function restore() {
    let o = {}; try { o = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { /* */ }
    if (C.pend && !C.pend.back) { setPend({ ...C.pend, back: true }); delete o[C.pend.args.p_kind === 'wh' ? 'receive' : C.pend.args.p_kind]; }   // ร่างนี้คือชุดที่ค้างส่งอยู่ (เนื้อหาอยู่ใน C.pend) ไม่ย้ายมาซ้ำ และร่างอื่นที่ย้ายมาไม่โดนล้างตอนส่งสำเร็จ
    oldDraft(o);
    Object.keys(TABS).forEach(k => { const x = o[k]; C.d[k] = x && Array.isArray(x.rows) && x.rows.length && TABS[k].list.includes(x.src) ? { src: x.src, note: String(x.note || ''), rows: x.rows.map(r => ({ sku: String((r && r.sku) || ''), dir: r && r.dir === 'out' ? 'out' : 'in', wh: r && WH.includes(r.wh) ? r.wh : WH[0], loc: r && locs(r.dir, WH.includes(r.wh) ? r.wh : WH[0]).includes(r.loc) ? r.loc : '', q: { ...((r && r.q) || {}) } })) } : fresh(k); });
  }

  // ───── ตารางกรอก ─────
  const ddFill = (el, list, val, fn) => { el.innerHTML = `<button type="button" class="ui-dd-btn"><span>${esc(val)}</span></button><div class="ui-dd-menu">${list.map(l => `<button type="button" class="ui-dd-item" data-v="${esc(l)}" aria-selected="${l === val}">${esc(l)}</button>`).join('')}</div>`; el._pick = v => { if (v !== val) fn(v); }; };
  function srcDd() {
    $('mvtSrcF').style.display = isWh() ? 'none' : ''; if (isWh()) return;
    const t = TABS[C.tab]; $('mvtSrcL').innerHTML = esc(t.src);
    ddFill($('mvtSrc'), t.list, cur().src, v => {
      const lost = cur().rows.reduce((a, r) => a + (Number(r.q[v]) || 0), 0);
      cur().rows.forEach(r => { delete r.q[v]; }); cur().src = v; touch(); draw(); if (lost) toast(`ล้างช่อง ${v} แล้ว (${num(lost)} ชิ้น) เพราะเป็นต้นทาง`);
    });
  }
  function head() {
    const k = C.tab, G = groups(), f = firsts();
    if (k === 'receive') return `<tr><th>#</th><th>เข้า / ออก</th><th class="l">สินค้า</th><th class="l">จาก ${iFrom}</th><th class="l">ไปที่</th><th>จำนวน (ชิ้น)</th><th>มีอยู่ในคลัง ${iHave}</th><th>เหลือในคลัง ${iLeftW}</th><th></th></tr>`;
    return `<tr><th rowspan="2">#</th><th class="l" rowspan="2">สินค้า</th><th rowspan="2">มีอยู่ที่ต้นทาง ${iHave}</th>${G.map(g => `<th colspan="${g[1].length}" class="wh-gh gs">${g[0]}</th>`).join('')}<th rowspan="2"></th></tr><tr>${cols().map(c => `<th${f.has(c) ? ' class="gs"' : ''}>${esc(c)}</th>`).join('')}</tr>`;
  }
  const iHave = info('มีอยู่', 'ยอดคงเหลือของคลัง / ช่องทางที่เลือก ตามชีทตัดสต็อกรอบล่าสุดที่ระบบดึงมา<br><b>ไม่รวม</b> รายการที่ลงในหน้านี้ (ช่วงทดลองยังใช้ชีทเป็นตัวจริง)');
  const iFrom = info('จาก / ไปที่', '<b>เข้า</b> = ของเข้าคลัง เลือกว่ามาจากไหน (โรงงาน คลังอื่น หรือช่องทางที่คืนของ)<br><b>ออก</b> = ของออกจากคลัง เลือกว่าไปที่ไหน (ช่องทาง หรือคลังอื่น)<br>ฝั่งคลังใส่ 111/53 ให้ก่อน เปลี่ยนได้<br>ของย้ายระหว่างคลัง ลงบรรทัดเดียว ระบบคิดให้ทั้ง 2 คลัง<br><b>ตัดสต็อก</b> = ของออกโดยไม่มีออเดอร์ในระบบ เช่น ของที่ออกจากพระราม2 โดยตรง ไม่ต้องลงของที่ขายทาง TikTok, Shopee, Lazada, Facebook, ตัวแทน และ Modern Trade เพราะระบบนับให้แล้ว');
  const iLeftW = info('เหลือในคลัง', 'ยอดของคลังในบรรทัดนั้น = มีอยู่ + เข้า − ออก ของสินค้าเดียวกันในรายการนี้ นับถึงบรรทัดนั้น (นับของเข้าก่อน)<br>สีแดง = ออกมากกว่ายอดในระบบ ช่วงทดลองยังบันทึกได้ ระบบจะถามยืนยันก่อน');
  function draw() {
    [...$('mvtTabs').children].forEach(b => b.classList.toggle('on', b.dataset.v === C.tab));
    srcDd(); $('mvtNote').value = cur().note; $('mvtNote').placeholder = NOTE_PH[C.tab]; $('mvtDay').textContent = C.day ? `ลงรายการวันที่ ${thd(C.day)}` : '';
    $('mvtHead').innerHTML = head();
    const k = C.tab, cs = cols(), f = firsts();
    const skuIn = (r, i) => `<input class="wh-in mvt-sku" data-c="sku" value="${esc(r.sku)}" placeholder="พิมพ์ SKU หรือชื่อ" autocomplete="off" aria-label="สินค้า บรรทัด ${i + 1}"><span class="wh-sub nm"></span>`, xBtn = i => `<button type="button" class="x" data-x="${i}" title="ลบบรรทัด" aria-label="ลบบรรทัด ${i + 1}">✕</button>`;
    $('mvtTbl').classList.toggle('list', k === 'receive');
    if (k === 'receive') {
      const it = (L, v, h) => L.length ? `<div class="ui-dd-h">${h}</div>` + L.map(l => `<button type="button" class="ui-dd-item" data-v="${esc(l)}" aria-selected="${l === v}">${esc(l)}</button>`).join('') : '';
      const dd = (cls, v, ph, lb, menu) => `<td class="l"><div class="ui-dd wh-sel mvt-loc ${cls}"><button type="button" class="ui-dd-btn${v ? '' : ' ph'}" aria-label="${lb}"><span>${esc(v || ph)}</span></button><div class="ui-dd-menu">${menu}</div></div></td>`;
      $('mvtBody').innerHTML = cur().rows.map((r, i) => { const L = locs(r.dir, r.wh), inn = r.dir === 'in', n = `บรรทัด ${i + 1}`;
        const a = dd('loc', r.loc, inn ? 'เลือกว่ามาจากไหน' : 'เลือกว่าไปที่ไหน', (inn ? 'จาก ' : 'ไปที่ ') + n, it(L.filter(l => l === FAC || WH.includes(l)), r.loc, inn ? 'โรงงาน / คลัง' : 'คลัง') + it(L.filter(l => CH.includes(l)), r.loc, 'ช่องทาง') + it(L.filter(l => l === CUT), r.loc, 'ไม่มีออเดอร์')), w = dd('own', r.wh, '', (inn ? 'ไปที่ ' : 'จาก ') + n, it(WH, r.wh, 'คลัง'));
        return `<tr data-i="${i}"><td class="no">${i + 1}</td><td><span class="wh-seg mvt-io" role="group" aria-label="เข้า / ออก บรรทัด ${i + 1}"><button type="button" data-io="in" class="${inn ? 'on' : ''}" aria-pressed="${inn}">เข้า</button><button type="button" data-io="out" class="${inn ? '' : 'on'}" aria-pressed="${!inn}">ออก</button></span></td><td class="l">${skuIn(r, i)}</td>`
          + (inn ? a + w : w + a)
          + `<td><input class="wh-in q" inputmode="numeric" data-c="${QTY}" value="${r.q[QTY] ? num(r.q[QTY]) : ''}" placeholder="0" autocomplete="off" aria-label="จำนวน บรรทัด ${i + 1}"></td><td class="hv"></td><td class="lf"></td><td>${xBtn(i)}</td></tr>`; }).join('');
      $('mvtBody').querySelectorAll('.own').forEach((el, i) => { el._pick = v => { const r = cur().rows[i]; r.wh = v; if (r.loc === v) r.loc = ''; touch(); draw(); toQty(i); }; });
      $('mvtBody').querySelectorAll('.loc').forEach((el, i) => { el._pick = v => { cur().rows[i].loc = v; touch(); draw(); focusCell(i, cur().rows[i].sku ? QTY : 'sku'); }; });
      calc(); return;
    }
    $('mvtBody').innerHTML = cur().rows.map((r, i) => `<tr data-i="${i}"><td class="no">${i + 1}</td><td class="l">${skuIn(r, i)}</td>`
      + '<td class="hv"></td>'
      + cs.map(c => `<td${f.has(c) ? ' class="gs"' : ''}><input class="wh-in q" inputmode="numeric" data-c="${esc(c)}" value="${r.q[c] ? num(r.q[c]) : ''}" placeholder="0" autocomplete="off" aria-label="${esc(c)} บรรทัด ${i + 1}"></td>`).join('')
      + `<td>${xBtn(i)}</td></tr>`).join('');
    calc();
  }
  function calc() {   // เติมตัวเลขที่คิดจากที่กรอก โดยไม่วาดช่องกรอกใหม่ (เคอร์เซอร์ไม่หลุด)
    const k = C.tab, cs = cols(), dup = {}; cur().rows.forEach(r => { if (r.sku) dup[key(r)] = (dup[key(r)] || 0) + 1; });
    [...$('mvtBody').children].forEach((tr, i) => {
      const r = cur().rows[i], ok = known(r.sku), h = have(r), ov = ok && over(r), nm = tr.querySelector('.nm');
      nm.textContent = !r.sku ? '' : !C.day || (popIn && !ok && tr.contains(popIn)) ? '' : !ok ? 'ไม่พบสินค้านี้' : dup[key(r)] > 1 ? (k === 'receive' ? 'รายการซ้ำกัน รวมเป็นบรรทัดเดียว' : 'สินค้าซ้ำกัน รวมเป็นบรรทัดเดียว') : C.names[r.sku] || '—';
      nm.classList.toggle('err', !!r.sku && !!C.day && (!ok || dup[key(r)] > 1));
      const hv = tr.querySelector('.hv'), lf = tr.querySelector('.lf'), warn = ov ? `<span class="ov">เกินยอด ${num(-left(r))}</span>` : '';
      hv.innerHTML = !ok ? '—' : num(h) + (lf ? '' : warn); (lf || hv).classList.toggle('neg', ov); if (lf) lf.innerHTML = !ok ? '—' : num(left(r)) + warn;
    });
    const R = cur().rows.filter(r => r.sku && rowSum(r) > 0), tc = c => R.reduce((a, r) => a + (Number(r.q[c]) || 0), 0), f = firsts(), hv = R.reduce((a, r) => a + have(r), 0);
    const io = d => num(R.reduce((a, r) => a + (r.dir === d ? qn(r) : 0), 0));
    $('mvtFoot').innerHTML = k === 'receive' ? `<tr><td></td><td class="l" colspan="4">รวม ${num(R.length)} รายการ</td><td colspan="3" class="l io">เข้า ${io('in')} ชิ้น<span></span>ออก ${io('out')} ชิ้น</td><td></td></tr>` : `<tr><td></td><td class="l">รวม ${num(R.length)} สินค้า</td><td>${num(hv)}</td>${cs.map(c => `<td${f.has(c) ? ' class="gs"' : ''}>${tc(c) ? num(tc(c)) : '—'}</td>`).join('')}<td></td></tr>`;
    const lock = C.busy || !!C.pend;   // ระหว่างส่ง / ยังไม่รู้ผลของชุดก่อน = ล็อกทั้งกล่อง (กันลงซ้ำ / พิมพ์หาย)
    $('mvtSave').textContent = C.busy ? 'กำลังบันทึก…' : C.pend ? 'ส่งชุดเดิมอีกครั้ง' : R.length ? `บันทึก ${num(R.length)} ${unit()}` : 'บันทึก'; $('mvtSave').disabled = C.busy || (!C.pend && (!R.length || !C.day));
    $('mvtCard').querySelectorAll('input, .mvt-bar button, #mvtTabs button, #mvtAdd, #mvtClr, #mvtBody button').forEach(e => { e.disabled = lock; });
    $('mvtLock').style.display = C.pend && !C.busy ? '' : 'none';
  }
  const focusCell = (i, c) => { const e = $('mvtBody').querySelector(`tr[data-i="${i}"] input[data-c="${CSS.escape(c)}"]`); if (e) { e.focus(); e.select(); } };
  // เลือกสินค้าแล้วไปช่องถัดไป: แท็บคลังที่ยังไม่บอกที่มา / ที่ไป = ไปปุ่มเลือกก่อน
  const toQty = n => { if (isWh() && !cur().rows[n].loc) $('mvtBody').children[n].querySelector('.loc .ui-dd-btn').focus(); else focusCell(n, cols()[0]); };
  function addRow() { const l = cur().rows.at(-1) || blank(); cur().rows.push({ ...blank(), dir: l.dir, wh: l.wh, loc: l.loc });   // บรรทัดใหม่จำเข้า / ออก จาก และไปที่ของบรรทัดก่อน
    touch(); draw(); focusCell(cur().rows.length - 1, 'sku'); }

  // ───── รายการสินค้าให้เลือก (กล่องเดียวใช้ทุกบรรทัด) ─────
  let popIn = null, popI = 0, popMv = false;
  function pop(inp) {
    const el = $('mvtPop'); popIn = inp; if (!inp) { el.hidden = true; return; }
    const q = inp.value.trim().toUpperCase(), L = C.skus.filter(s => !q || s.includes(q) || C.names[s].toUpperCase().includes(q)).slice(0, 40); popI = 0; popMv = false;
    el.innerHTML = L.length ? L.map((s, i) => `<button type="button" data-s="${esc(s)}" class="${i ? '' : 'on'}"><b>${esc(s)}</b><span>${esc(C.names[s])}</span></button>`).join('') : '<div class="wh-sub" style="padding:8px 10px">ไม่พบสินค้า</div>';
    const td = inp.parentElement, card = $('mvtCard'); el.style.left = (td.offsetLeft + inp.offsetLeft + $('mvtTbl').offsetLeft) + 'px'; el.style.top = (inp.getBoundingClientRect().bottom - card.getBoundingClientRect().top) / (card.getBoundingClientRect().width / card.offsetWidth || 1) + 4 + 'px'; el.hidden = false; el.scrollTop = 0;
  }
  function setSku(inp, s) { const i = Number(inp.closest('tr').dataset.i); inp.value = s; cur().rows[i].sku = s; touch(); pop(null); calc(); }

  // ───── วางจาก Excel ─────
  const norm = s => String(s || '').toLowerCase().replace(/[\s./_-]/g, '');
  const ALIAS = { ตัดสต็อก: CUT, ตัดสต๊อก: CUT, ตัดสต๊อค: CUT, ตัดสต็อค: CUT, เข้า: IN, รับเข้า: IN, รับเข้าชิ้น: IN, lazada: 'Marketplace', shopee24hr: 'Marketplace', shopeemall: 'Marketplace', รับเข้าจากโรงงาน: FAC, จากโรงงาน: FAC, โรงงาน: FAC, mt: 'Modern trade', moderntrade: 'Modern trade', shopee: 'Marketplace', shopeelazada: 'Marketplace', ตัวแทน: 'Dealer', ออนไลน์: 'Online', '01': WH[0], '03': WH[1], '02': WH[2], พระราม2: WH[1], '11153': WH[0], '441': WH[2], จำนวน: QTY, จำนวนชิ้น: QTY, qty: QTY };
  const colOf = t => LOC.find(l => norm(l) === norm(t)) || ALIAS[norm(t)] || null;
  const qtyOf = v => { const w = String(v).trim().replace(/\.0+$/, ''), n = w.replace(/,/g, ''); return /^(\d+|\d{1,3}(,\d{3})+)$/.test(w) && /^\d{1,7}$/.test(n) && Number(n) <= 1000000 ? Number(n) : null; };
  const isTot = t => /^(รวม|total|มีอยู่|คงเหลือ|เหลือ|ชื่อ|สินค้า|name|product|หมายเหตุ|note|#|no\.?$|ลำดับ)/i.test(String(t).trim());   // คอลัมน์ที่ไม่ใช่ปลายทาง ข้ามได้
  function parsePaste(text) {
    const L = text.replace(/\r/g, '').split('\n').map(l => l.split('\t').map(c => c.trim())).filter(a => a.some(Boolean)), cs = isWh() ? [FAC, IN, ...WH.filter(l => l !== (cur().rows.at(-1) || blank()).wh), ...CH, CUT] : cols(), out = {}, err = [];
    if (!L.length) return { out, err: ['ยังไม่มีข้อมูล'], n: 0 };
    let map = null, body = L; const isHead = !L[0].some(c => known(c.toUpperCase())) && (L[0].some(c => /^(sku|สินค้า|รหัส)/i.test(c)) || !L[0].some(c => /^\d+$/.test(c))) && L[0].some(c => colOf(c) || /^(sku|สินค้า|รหัส)/i.test(c));   // แถวที่มี SKU = ข้อมูล ไม่ใช่หัวตาราง
    let sk = 0;
    if (isHead) {
      const h = L[0]; sk = Math.max(0, h.findIndex(c => /^(sku|รหัส|child)/i.test(c))); map = h.map((c, i) => i === sk ? null : colOf(c)); body = L.slice(1);
      h.forEach((c, i) => { if (i !== sk && map[i] && !cs.includes(map[i])) { err.push(`คอลัมน์ "${c}" ใช้กับแท็บ / ต้นทางนี้ไม่ได้`); map[i] = null; } else if (i !== sk && !map[i] && !isTot(c) && body.some(a => a[i] && qtyOf(a[i]))) err.push(c ? `ไม่รู้จักคอลัมน์ "${c}" แต่มีจำนวนอยู่` : `คอลัมน์ที่ ${i + 1} ไม่มีชื่อ แต่มีจำนวนอยู่`); });
      if (!map.some(Boolean)) err.push('ไม่พบคอลัมน์ปลายทางในหัวตาราง');
    } else map = [null, ...cs];
    body.forEach((a, i) => {
      const ln = i + 1 + (isHead ? 1 : 0), s = (a[sk] || '').toUpperCase(); if (a.some(c => /^(รวม|total)/i.test(c))) return; if (!s) { if (a.some(c => qtyOf(c))) err.push(`บรรทัด ${ln}: ไม่มี SKU`); return; }
      if (!known(s)) { err.push(`บรรทัด ${ln}: ไม่พบ SKU "${a[sk]}"`); return; }
      if (!isHead && a.length > map.length) err.push(`บรรทัด ${ln}: มี ${a.length - 1} ช่องจำนวน แต่ตารางมี ${cs.length} ช่อง ให้คัดลอกหัวตารางมาด้วย`);
      a.forEach((v, j) => { const c = map[j]; if (!c || !v || v === '-' || v === '—') return; const n = qtyOf(v); if (n == null) { err.push(`บรรทัด ${ln}: "${v}" ไม่ใช่จำนวนชิ้น`); return; } if (n) { out[s] ||= {}; out[s][c] = (out[s][c] || 0) + n; } });
    });
    return { out, err, n: Object.keys(out).length, map: isHead ? L[0].map((c, i) => map[i] && norm(c) !== norm(map[i]) ? `${c} = ${map[i]}` : '').filter(Boolean) : [] };
  }
  // แท็บคลัง อ่านได้ 3 แบบ: หัวคอลัมน์เป็นชื่อช่องทาง / คลัง (แตกเป็นรายการ) · มีหัวตาราง เข้า / ออก จาก ไปที่ จำนวน (ลำดับไหนก็ได้) · ไม่มีหัวตาราง (จาก มาก่อน ไปที่)
  // บอกไม่ครบหรืออ่านไม่ออก = ให้แก้ ไม่เดา
  const ROLE = [['sku', /^(sku|รหัส|child)/i], ['dir', /^((รับ)?เข้า\s*[/-]\s*ออก|ประเภท|type)$/i], ['from', /^(จาก|มาจาก|ต้นทาง|from)$/i], ['to', /^(ไป|ไปที่|ปลายทาง|to)$/i], ['place', /^จาก\s*\/\s*ไป(ที่)?$/], ['out', /^(เบิก|จ่าย)?ออก(\s*\(ชิ้น\))?$/]];
  function parseList(text) {
    const L = text.replace(/\r/g, '').split('\n').map(l => l.split('\t').map(c => c.trim())).filter(a => a.some(Boolean)), last = cur().rows.at(-1) || blank();
    if (!L.length) return { rows: [], err: ['ยังไม่มีข้อมูล'], n: 0, map: [] };
    const h = L[0], hd = !h.some(c => known(c.toUpperCase())) && (h.some(c => /^(sku|รหัส|child)/i.test(c)) || !h.some(c => qtyOf(c) != null)), place = t => { const l = /^\d+$/.test(t) ? null : colOf(t); return l === FAC || l === CUT || LOC.includes(l) ? l : null; };
    const role = hd ? h.map(c => (ROLE.find(([, x]) => x.test(c)) || [])[0] || (colOf(c) === QTY ? 'qty' : colOf(c) === IN ? 'in' : '')) : [];
    if (hd && h.some((c, i) => !role[i] && place(c)) && !['from', 'to', 'place'].some(x => role.includes(x))) {
      const P = parsePaste(text), mk = (sku, dir, loc, n) => ({ sku, dir, wh: last.wh, loc, n }); P.rows = Object.entries(P.out).flatMap(([sku, q]) => Object.entries(q).map(([c, n]) => c === FAC || c === IN ? mk(sku, 'in', c === FAC ? FAC : '', n) : mk(sku, 'out', c, n))); return P;
    }
    const rows = [], err = [], dirOf = c => /^(รับ)?เข้า$|^in$/i.test(c) ? 'in' : /^(เบิก|จ่าย)?ออก$|^out$/i.test(c) ? 'out' : '';
    if (hd) h.forEach((c, i) => { if (!role[i] && !isTot(c) && L.slice(1).some(a => qtyOf(a[i] || ''))) err.push(c ? `ไม่รู้จักคอลัมน์ "${c}" แต่มีจำนวนอยู่` : `คอลัมน์ที่ ${i + 1} ไม่มีชื่อ แต่มีจำนวนอยู่`); });
    L.forEach((a, i) => {
      if (hd && !i) return; const bad = m => err.push(`บรรทัด ${i + 1}: ${m}`), si = hd && role.includes('sku') ? role.indexOf('sku') : a.findIndex(c => known(c.toUpperCase())), sku = (a[si] || '').toUpperCase();
      if (a.some(c => /^(รวม|total)/i.test(c))) return; if (!known(sku)) { if (!hd || a[si] || a.some(c => qtyOf(c))) bad(a[si] ? `ไม่พบ SKU "${a[si]}"` : 'ไม่พบ SKU'); return; }
      let dir = '', A = '', B = '', P = [], N = [], no = '';   // A = จาก · B = ไปที่ · N = [จำนวน, ทิศจากคอลัมน์]
      a.forEach((c, j) => {
        if (j === si || !c || c === '-' || c === '—') return; const R = role[j], d = dirOf(c), v = qtyOf(c), m = c.match(/^(จาก|ไปที่|ไป)\s*(.+)$/), l = place(m ? m[2] : c);
        if (hd && !R) return;
        if (hd ? R === 'dir' : d) { if (d) dir = d; else no ||= `"${c}" ไม่ใช่เข้า / ออก`; }
        else if (hd ? ['qty', 'in', 'out'].includes(R) : v != null) { if (v == null) no ||= `"${c}" ไม่ใช่จำนวนชิ้น`; else if (v) N.push([v, R === 'in' || R === 'out' ? R : '']); }
        else if (l) { if (R === 'from' || (m && m[1] === 'จาก')) A = l; else if (R === 'to' || m) B = l; else P.push(l); }
        else if (c !== C.names[sku]) no ||= `ไม่รู้จัก "${c}"${hd ? '' : ' ถ้าเป็นชื่อสินค้าหรือหมายเหตุ ให้คัดลอกหัวตารางมาด้วย'}`;
      });
      if (no) return bad(no); if (!N.length) { if (!hd) bad('ไม่มีจำนวนชิ้น'); return; }
      if (N.length > 1 && !N.every(x => x[1])) return bad('มีจำนวนมากกว่า 1 ช่อง ให้คัดลอกหัวตารางมาด้วย');
      if (P.length > 2 || (P.length && (A || B) && P.length + !!A + !!B > 2)) return bad('มีคลัง / ช่องทางมากกว่า 2 ช่อง');
      if (P.length === 2) [A, B] = P; else if (P.length) { if (A) B = P[0]; else if (B) A = P[0]; }
      N.forEach(([n, nd]) => {
        let x = nd || dir, f = A, t = B; const one = P.length === 1 && !A && !B ? P[0] : '';
        if (one && WH.includes(one)) return bad(`มี ${one} ช่องเดียว ต้องบอกทั้งจากและไปที่`);
        if (!x) x = f && t ? (WH.includes(f) ? 'out' : 'in') : f ? (WH.includes(f) ? 'out' : 'in') : t ? (WH.includes(t) ? 'in' : 'out') : one === FAC ? 'in' : one === CUT ? 'out' : last.dir;
        if (one) { if (x === 'in') f = one; else t = one; }
        const wh = (x === 'in' ? t : f) || last.wh; let loc = (x === 'in' ? f : t) || ''; if (!f && !t && x === last.dir) loc = last.loc;
        if (!WH.includes(wh)) return bad(`"${x === 'in' ? 'เข้า' : 'ออก'}" แต่ ${wh} ไม่ใช่คลัง`);
        if (loc && !locs(x, wh).includes(loc)) return bad(loc === FAC ? 'ของออกไปโรงงานไม่ได้' : loc === CUT ? 'ตัดสต็อกต้องเป็นรายการออก' : `ต้นทางกับปลายทางเป็น ${loc} เหมือนกัน`);
        rows.push({ sku, dir: x, wh, loc, n });
      });
    });
    return { rows, err, n: rows.length, map: [] };
  }
  function pasteDlg() {
    const cs = cols(), wh = isWh();
    $('dlg').className = 'wh-dlg'; $('dlg').innerHTML = `<h2>วางจาก Excel</h2><div class="s">${wh ? 'คัดลอกจาก Excel แล้ววางที่นี่ · บรรทัดละ 1 รายการ: เข้า / ออก, SKU, จาก, ไปที่, จำนวน<br>หรือตารางที่หัวคอลัมน์เป็นชื่อช่องทาง / คลัง ระบบแตกเป็นรายการให้<br>ถ้าไม่ได้บอกคลัง ใช้ ' + esc((cur().rows.at(-1) || blank()).wh) : `คัดลอกจาก Excel แล้ววางที่นี่ · ช่องแรกเป็น SKU ตามด้วยจำนวนตามลำดับ ${cs.map(esc).join(' / ')}<br>หรือคัดลอกหัวตารางมาด้วย ลำดับสลับกันได้`}</div>
      <textarea class="wh-in" id="mvtTxt" style="height:200px;padding:10px;resize:vertical;line-height:1.6" aria-label="ข้อมูลจาก Excel"></textarea><div id="mvtPSt" class="wh-note" style="display:none"></div>
      <div class="wh-act" style="margin-top:14px"><button class="wh-btn" type="button" id="mvtPNo">ปิด</button><button class="wh-btn pri" type="button" id="mvtPOk" disabled>ใส่ในตาราง</button></div>`;
    $('ov').classList.add('on'); const tx = $('mvtTxt'); let P = null; tx.focus();
    const close = () => $('ov').classList.remove('on');
    tx.oninput = () => { P = wh ? parseList(tx.value) : parsePaste(tx.value); if (wh) { P.n = P.rows.length; P.sum = P.rows.reduce((a, r) => a + r.n, 0); } else P.sum = Object.values(P.out).reduce((a, q) => a + Object.values(q).reduce((x, y) => x + y, 0), 0); const st = $('mvtPSt'); st.style.display = tx.value.trim() ? '' : 'none'; st.className = 'wh-note ' + (P.err.length ? 'err' : 'ok');
      st.innerHTML = P.err.length ? `<b>ต้องแก้ ${num(P.err.length)} จุดก่อน</b><br>${P.err.slice(0, 6).map(esc).join('<br>')}${P.err.length > 6 ? `<br>และอีก ${num(P.err.length - 6)} จุด` : ''}` : P.n ? `พร้อมใส่ ${num(P.n)} ${unit()} รวม ${num(P.sum)} ชิ้น${P.map.length ? `<br>นับคอลัมน์ ${P.map.map(esc).join(' · ')}` : ''}` : 'ไม่พบจำนวนชิ้น';
      $('mvtPOk').disabled = !!P.err.length || !P.n; };
    $('mvtPNo').onclick = close;
    $('mvtPOk').onclick = () => {   // SKU ที่มีอยู่แล้วในตาราง = บวกเพิ่มในบรรทัดเดิม
      const rows = cur().rows.filter(r => r.sku || rowSum(r)); let add = 0;
      if (wh) P.rows.forEach(x => { const r = rows.find(y => key(y) === key(x)); if (r) { add++; r.q[QTY] = String(qn(r) + x.n); } else rows.push({ sku: x.sku, dir: x.dir, wh: x.wh, loc: x.loc, q: { [QTY]: String(x.n) } }); });
      else Object.entries(P.out).forEach(([s, q]) => { let r = rows.find(x => x.sku === s); if (!r) { r = { sku: s, q: {} }; rows.push(r); } else add++; Object.entries(q).forEach(([c, n]) => { r.q[c] = String((Number(r.q[c]) || 0) + n); }); });
      cur().rows = rows; touch(); close(); draw(); toast(`ใส่ ${num(P.n)} ${unit()}แล้ว${add ? ` · ${num(add)} ${wh ? 'รายการ' : 'ตัว'}มีอยู่ก่อน บวกเพิ่มให้` : ''} ตรวจแล้วกดบันทึก`);
    };
  }

  // ───── บันทึก ─────
  const setPend = p => { C.pend = p; try { if (p) localStorage.setItem(PKEY, JSON.stringify(p)); else localStorage.removeItem(PKEY); } catch (e) { /* */ } };
  // ส่งชุดที่ค้าง: เลขชุดเดิมเสมอ เซิร์ฟเวอร์ไม่ลงซ้ำ · ไม่รู้ผล (เน็ตหลุด) = เก็บไว้ส่งซ้ำ แม้รีเฟรช · เซิร์ฟเวอร์ปฏิเสธ = ไม่ได้ลง แก้แล้วบันทึกใหม่ได้
  async function send() {
    const p = C.pend; if (!p || C.busy) return; C.busy = true; calc();
    let err = null, j = null;
    try { const x = await Auth.client.rpc('wh_move_save', p.args); j = x.data; err = x.error; } catch (e) { err = e; }
    C.busy = false;
    if (err && !/^[0-9A-Z]{5}$/.test(err.code || '')) { calc(); toast('ยังไม่รู้ว่าบันทึกสำเร็จหรือไม่ กดส่งชุดเดิมอีกครั้ง (ไม่ลงซ้ำ)'); return; }
    setPend(null);
    C.warn = ''; const old = p.back; if (err && old) { giveBack(p.args); touch(); draw(); }
    if (err) { calc(); toast('บันทึกไม่สำเร็จ: ' + err.message + (C.warn ? ' · ' + C.warn : '')); return; }
    const k = p.args.p_kind === 'wh' ? 'receive' : p.args.p_kind; if (!old) C.d[k] = fresh(k); if (!old && TABS[k].list.includes(p.args.p_src)) C.d[k].src = p.args.p_src; touch();
    toast(j && j.dup ? 'ชุดนี้บันทึกไว้แล้ว ไม่ลงซ้ำ' : `บันทึกแล้ว ${num(p.n)} ${p.args.p_kind === 'wh' ? 'รายการ' : 'สินค้า'}`); C.page = 1; draw(); await load(C.day || p.args.p_day);
  }
  async function save() {
    if (C.busy) return; if (C.pend) return send(); if (!C.day) return;
    const k = C.tab, D = cur(), cs = cols(), day = C.day, R = D.rows.filter(r => r.sku || rowSum(r) > 0), seen = new Set();
    if ($('mvtDate').value !== day) { toast('เปลี่ยนวันที่แล้ว กดค้นหาก่อนบันทึก'); $('mvtBtn').focus(); return; }
    for (const r of R) {
      if (!known(r.sku)) { toast(r.sku ? `ไม่พบสินค้า ${r.sku}` : 'มีบรรทัดที่ยังไม่ได้เลือกสินค้า'); focusCell(D.rows.indexOf(r), 'sku'); return; }
      if (k === 'receive' && !r.loc) { toast(`${r.sku} ยังไม่ได้เลือกว่า${r.dir === 'in' ? 'มาจากไหน' : 'ไปที่ไหน'}`); $('mvtBody').children[D.rows.indexOf(r)].querySelector('.loc .ui-dd-btn').focus(); return; }
      if (seen.has(key(r))) { toast(`${r.sku}${k === 'receive' ? ` จาก ${from(r)} ไป ${to(r)}` : ''} มีมากกว่า 1 บรรทัด รวมเป็นบรรทัดเดียวก่อน`); focusCell(D.rows.indexOf(r), 'sku'); return; } seen.add(key(r));
      if (!rowSum(r)) { toast(`${r.sku} ยังไม่ได้กรอกจำนวน`); focusCell(D.rows.indexOf(r), cs[0]); return; }
    }
    const rows = R.flatMap(r => cs.filter(c => Number(r.q[c]) > 0).map(c => ({ sku: r.sku, ...(k !== 'receive' ? { dst: c } : { src: from(r) === FAC ? null : from(r), ...(to(r) === CUT ? { dst: null, cut: true } : { dst: to(r) }) }), qty: Number(r.q[c]) }))); if (!rows.length) return;
    const neg = k === 'receive' ? [] : R.filter(over), q = [];
    if (day !== ymd(new Date())) q.push(`ลงย้อนหลังเป็นวันที่ ${thd(day)}`);
    if (neg.length) q.push(`${neg.slice(0, 5).map(r => r.sku).join(', ')}${neg.length > 5 ? ` และอีก ${num(neg.length - 5)} ตัว` : ''} มากกว่ายอดที่ ${D.src} ในระบบ`);
    const sh = k !== 'receive' ? [] : [...new Set(R.filter(r => from(r) !== FAC && net(r.sku, from(r)) < 0).map(r => `${r.sku} ที่ ${from(r)}`))];
    if (sh.length) q.push(`${sh.slice(0, 5).join(', ')}${sh.length > 5 ? ` และอีก ${num(sh.length - 5)} รายการ` : ''} ออกมากกว่ายอดในระบบ`);
    const args = { p_batch: crypto.randomUUID(), p_day: day, p_kind: k === 'receive' ? 'wh' : k, p_src: k === 'receive' ? null : D.src, p_note: D.note, p_rows: rows };
    C.busy = true; calc(); let ok = true; try { if (q.length) ok = await uiConfirm('ยืนยันบันทึก', { text: q.join(' · '), ok: 'บันทึก' }); } finally { C.busy = false; }
    if (!ok) { calc(); return; }
    setPend({ args, n: R.length }); await send();
  }

  // ───── บันทึกแล้ว ─────
  function drawSaved() {
    const L = C.saved.filter(r => !C.flt || grp(r) === C.flt), pages = Math.max(1, Math.ceil(L.length / C.size)); C.page = Math.min(Math.max(1, C.page), pages);
    [...$('mvtFlt').children].forEach(b => b.classList.toggle('on', b.dataset.v === C.flt)); [...$('mvtPgSize').children].forEach(b => b.classList.toggle('on', Number(b.dataset.v) === C.size));
    $('mvtSavedT').textContent = C.day === ymd(new Date()) ? 'บันทึกแล้ววันนี้' : C.day ? `บันทึกแล้ว ${thd(C.day)}` : 'บันทึกแล้ว'; $('mvtSavedN').textContent = C.day ? `${num(L.length)} รายการ · ${num(L.reduce((a, r) => a + r.qty, 0))} ชิ้น` : '';
    $('mvtList').innerHTML = L.slice((C.page - 1) * C.size, C.page * C.size).map(r => { const ed = C.edit === r.id;
      return `<tr><td>${hm(new Date(r.at))}</td><td><span class="wh-pill">${kindOf(r)}</span></td><td class="l"><b>${esc(r.sku)}</b> <span class="wh-sub">${esc(C.names[r.sku] || '')}</span></td><td class="l">${esc(r.src || FAC)}</td><td class="l">${esc(r.dst || '—')}</td><td>${ed ? `<input class="wh-in q" id="mvtEd" inputmode="numeric" value="${r.qty}" style="width:90px;margin:auto" aria-label="จำนวนใหม่">` : `<b>${num(r.qty)}</b>`}</td><td class="l">${esc(r.note || '')}</td><td>${esc(String(r.by || '—').split('@')[0])}</td><td style="white-space:nowrap">${ed ? `<button type="button" class="wh-link" data-a="ok" data-id="${r.id}">บันทึก</button> &nbsp; <button type="button" class="wh-link" data-a="no">ปิด</button>` : `<button type="button" class="wh-link" data-a="ed" data-id="${r.id}">แก้ไข</button> &nbsp; <button type="button" class="wh-link" data-a="rm" data-id="${r.id}">ยกเลิก</button>`}</td></tr>`; }).join('')
      || `<tr><td colspan="9" class="wh-sub" style="padding:18px">${C.day ? 'ยังไม่มีรายการของวันนี้' : 'กำลังโหลด…'}</td></tr>`;
    $('mvtPgInfo').textContent = L.length ? `${num((C.page - 1) * C.size + 1)}–${num(Math.min(L.length, C.page * C.size))} จาก ${num(L.length)}` : '';
    $('mvtPgBtns').innerHTML = pages > 1 ? `<button class="wh-btn sm" data-p="-1" ${C.page <= 1 ? 'disabled' : ''}>‹ ก่อนหน้า</button><span>หน้า ${C.page} / ${pages}</span><button class="wh-btn sm" data-p="1" ${C.page >= pages ? 'disabled' : ''}>ถัดไป ›</button>` : '';
  }
  async function edit(id, qty) {
    try { await Auth.rpc('wh_move_edit', { p_id: id, p_qty: qty }); C.edit = null; toast(qty == null ? 'ยกเลิกรายการแล้ว' : 'แก้จำนวนแล้ว'); } catch (e) { toast('ไม่สำเร็จ: ' + e.message); }
    await load(C.day);
  }

  async function load(day) {
    const my = ++C.seq; $('stMvt').textContent = 'กำลังโหลด…'; $('stMvt').classList.remove('bad');
    try {
      const j = await Auth.rpc('wh_move_day', { p_day: day }); if (my !== C.seq) return;
      C.pos = {}; (j.pos || []).forEach(([s, l, n]) => { (C.pos[s] ||= {})[l] = n; }); C.names = {}; Object.keys(C.pos).forEach(s => { C.names[s] = ''; }); (j.skus || []).forEach(([s, n]) => { C.names[s] = n || ''; }); C.skus = Object.keys(C.names).sort();
      const re = C.day !== day || !C.got; C.saved = j.rows || []; if (C.day !== day) { C.page = 1; C.edit = null; } C.day = day; C.got = Date.now(); $('mvtBtn').classList.remove('dirty');
      let at = ''; try { at = hm(new Date(JSON.parse(j.synced).at)); } catch (e) { /* */ }
      $('stMvt').textContent = 'Updated ' + hm(new Date()); $('stMvt').title = at ? `ยอดคงเหลือตามชีท ณ ${at} น.` : ''; if (re) $('mvtDay').textContent = `ลงรายการวันที่ ${thd(day)}`; calc(); drawSaved();
    } catch (e) { if (my !== C.seq) return; $('stMvt').textContent = '1 alert'; $('stMvt').classList.add('bad'); $('stMvt').title = 'โหลดข้อมูลไม่ได้: ' + e.message; if (!C.day) $('mvtList').innerHTML = `<tr><td colspan="9" class="wh-sub" style="padding:18px">โหลดข้อมูลไม่ได้ กดค้นหาอีกครั้ง</td></tr>`; }
  }

  function init() {
    try { C.pend = JSON.parse(localStorage.getItem(PKEY) || 'null'); } catch (e) { C.pend = null; } if (C.pend && !(C.pend.args && C.pend.args.p_batch && Array.isArray(C.pend.args.p_rows))) setPend(null);
    restore(); if (C.pend || C.warn) touch(); if (C.warn) toast(C.warn); const t = ymd(new Date()); $('mvtDate').value = t; $('mvtDate').max = t; $('mvtDate').min = '2026-12-01';
    $('mvtDate').addEventListener('change', () => $('mvtBtn').classList.add('dirty')); $('mvtBtn').onclick = () => { if ($('mvtDate').value) load($('mvtDate').value); };
    $('mvtTabs').onclick = e => { const b = e.target.closest('button[data-v]'); if (b && !C.busy && TABS[b.dataset.v]) { C.tab = b.dataset.v; pop(null); draw(); } };
    $('mvtNote').oninput = e => { cur().note = e.target.value; touch(); };
    $('mvtAdd').onclick = addRow; $('mvtPaste').onclick = () => { if (C.day) pasteDlg(); else toast('รอโหลดรายชื่อสินค้าก่อน'); }; $('mvtSave').onclick = save;
    $('mvtClr').onclick = async () => { if (cur().rows.some(r => r.sku || rowSum(r)) && !(await uiConfirm('ล้างที่กรอกไว้', { text: 'ล้างทุกบรรทัดในแท็บนี้ที่ยังไม่ได้บันทึก', ok: 'ล้าง', tone: 'bad' }))) return; const { src } = cur(); C.d[C.tab] = { ...fresh(C.tab), src }; touch(); draw(); };
    const B = $('mvtBody');
    B.addEventListener('input', e => { const i = e.target, tr = i.closest('tr'); if (!tr || C.busy) return; const r = cur().rows[Number(tr.dataset.i)];
      if (i.dataset.c === 'sku') { r.sku = i.value.trim().toUpperCase(); pop(i); } else { const v = i.value.split('.')[0].replace(/\D/g, '').slice(0, 7); if (v !== i.value) i.value = v; if (Number(v)) r.q[i.dataset.c] = v; else delete r.q[i.dataset.c]; } touch(); calc(); });
    B.addEventListener('focusin', e => { const i = e.target; if (i.classList.contains('q')) { i.value = i.value.replace(/,/g, ''); i.select(); } if (e.target.dataset.c === 'sku' && !e.target.value) pop(e.target); });
    B.addEventListener('focusout', e => { if (e.target.classList.contains('q') && e.target.value) e.target.value = num(e.target.value.replace(/,/g, '')) ; if (e.target.dataset.c === 'sku') { e.target.value = e.target.value.trim().toUpperCase(); setTimeout(() => { if (popIn === e.target) { pop(null); calc(); } }, 150); } });
    B.addEventListener('keydown', e => {
      const i = e.target, tr = i.closest('tr'); if (!tr || !i.dataset.c) return; const n = Number(tr.dataset.i), cs = cols(), bs = [...$('mvtPop').querySelectorAll('button')], open = !$('mvtPop').hidden && popIn === i;
      if (open && (e.key === 'ArrowDown' || e.key === 'ArrowUp') && bs.length) { e.preventDefault(); popMv = true; popI = (popI + (e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length; bs.forEach((b, x) => b.classList.toggle('on', x === popI)); bs[popI].scrollIntoView({ block: 'nearest' }); return; }
      if (e.key === 'Escape') { pop(null); return; }
      if (e.key !== 'Enter') { if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); focusCell(n + (e.key === 'ArrowDown' ? 1 : -1), i.dataset.c); } return; }
      e.preventDefault();
      if (i.dataset.c === 'sku') { const v = i.value.trim().toUpperCase(); if (!v && !popMv) return; if (open && bs[popI] && (popMv || !known(v))) setSku(i, bs[popI].dataset.s); pop(null); calc(); toQty(n); return; }
      const j = cs.indexOf(i.dataset.c); if (j < cs.length - 1) focusCell(n, cs[j + 1]); else if (n < cur().rows.length - 1) focusCell(n + 1, 'sku'); else addRow();
    });
    B.addEventListener('click', e => { const b = e.target.closest('[data-io]'); if (!b || C.busy || C.pend) return; const i = Number(b.closest('tr').dataset.i), r = cur().rows[i]; if (r.dir === b.dataset.io) return; r.dir = b.dataset.io; r.loc = ''; touch(); draw(); $('mvtBody').children[i].querySelector('.mvt-io .on').focus(); });
    B.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b || C.busy) return; cur().rows.splice(Number(b.dataset.x), 1); if (!cur().rows.length) cur().rows.push(blank()); touch(); draw(); });
    $('mvtPop').addEventListener('mousedown', e => { const b = e.target.closest('button[data-s]'); if (b && popIn) { e.preventDefault(); const i = popIn, n = Number(i.closest('tr').dataset.i); setSku(i, b.dataset.s); toQty(n); } });
    $('mvtFlt').onclick = e => { const b = e.target.closest('button[data-v]'); if (b) { C.flt = b.dataset.v; C.page = 1; drawSaved(); } };
    $('mvtPgSize').onclick = e => { const b = e.target.closest('button[data-v]'); if (b) { C.size = Number(b.dataset.v); C.page = 1; drawSaved(); } };
    $('mvtPgBtns').onclick = e => { const b = e.target.closest('button[data-p]'); if (b) { C.page += Number(b.dataset.p); drawSaved(); } };
    $('mvtList').onclick = async e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, id = Number(b.dataset.id), r = C.saved.find(x => x.id === id);
      if (a === 'no') { C.edit = null; drawSaved(); } if (a === 'ed') { C.edit = id; drawSaved(); $('mvtEd').focus(); $('mvtEd').select(); }
      if (a === 'ok') { const v = $('mvtEd').value.replace(/,/g, '').trim(); if (!/^\d{1,7}$/.test(v) || !Number(v)) { toast('กรอกจำนวนชิ้น'); return; } if (Number(v) === r.qty) { C.edit = null; drawSaved(); return; } b.disabled = true; edit(id, Number(v)); }
      if (a === 'rm' && r && await uiConfirm('ยกเลิกรายการ', { text: `${kindOf(r)} · ${r.sku} × ${num(r.qty)}`, ok: 'ยกเลิกรายการ', cancel: 'ปิด', tone: 'bad' })) edit(id, null); };
    $('mvtList').addEventListener('keydown', e => { if (e.target.id !== 'mvtEd') return; if (e.key === 'Enter') { e.preventDefault(); $('mvtList').querySelector('[data-a="ok"]').click(); } if (e.key === 'Escape') { C.edit = null; drawSaved(); } });
    if (C.pend) C.tab = C.pend.args.p_kind === 'transfer' ? 'transfer' : 'receive'; draw(); drawSaved(); if (C.pend) send();   // ชุดที่ยังไม่รู้ผลจากครั้งก่อน ส่งซ้ำให้เอง
  }
  let ready = false;
  window.WHMOVE = { async show() { if (!ready) { ready = true; let u = ''; try { u = (await Auth.client.auth.getSession()).data.session.user.id || ''; } catch (e) { /* */ } KEY += '_' + u; PKEY += '_' + u; init(); } if (Date.now() - C.got > 5 * 60000) load(C.day || $('mvtDate').value); } };
})();
