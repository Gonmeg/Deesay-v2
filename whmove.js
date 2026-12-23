// whmove.js (2026-12-22) — หน้า Warehouse: รับเข้า / โอนคลัง (แทนการกรอกในชีทตัดสต็อก)
// 3 แท็บ (2026-12-23): โอนระหว่างช่องทาง · รับของเข้า-ออกคลัง (เลือกคลัง แล้วกรอกเข้า / ออกในบรรทัดเดียว) · ตัดสต็อก · สินค้า 1 ตัว = 1 บรรทัด ปลายทางเป็นคอลัมน์ · วางจาก Excel ได้
// kind 'mt' = ตัดสต็อกออกจากคลังที่ไม่มีออเดอร์ (2026-12-23 เดิมเป็นขายออก Modern Trade · MT และตัวแทนมีในไฟล์ Facebook อยู่แล้ว ไม่ต้องกรอก)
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
  const QTY = 'จำนวน', IN = 'รับเข้า', FAC = 'โรงงาน';
  // ประเภทที่แสดง: รายการที่ผ่านคลัง = เข้า / ออกคลัง · ช่องทางถึงช่องทาง = โอน
  const grp = x => x.kind === 'mt' ? 'mt' : x.kind === 'receive' || WH.includes(x.src) || WH.includes(x.dst) ? 'receive' : 'transfer';
  const kindOf = x => x.kind === 'mt' ? 'ตัดสต็อก' : grp(x) === 'transfer' ? 'โอน' : x.kind === 'receive' || !WH.includes(x.src) ? 'รับเข้าคลัง' : 'ออกจากคลัง';
  const TABS = { transfer: { src: 'โอนจาก', def: 'Online', list: CH }, receive: { src: 'คลัง', def: WH[0], list: WH }, mt: { src: 'ตัดจาก', def: WH[1], list: LOC } }, NOTE_PH = { transfer: 'เช่น เลขที่ใบโอน', receive: 'เช่น เลขที่ใบรับของ / ใบเบิก', mt: 'ใส่หรือไม่ใส่ก็ได้' };
  let KEY = 'wh_move_draft', PKEY = 'wh_move_pending';   // + รหัสผู้ใช้ (เครื่องที่ใช้ร่วมกันไม่เห็นร่างของกัน)
  const blank = () => ({ sku: '', q: {} }), fresh = k => ({ src: TABS[k].def, from: FAC, note: '', rows: [blank()] });
  const C = { tab: 'transfer', d: {}, day: null, saved: [], pos: {}, names: {}, skus: [], flt: '', page: 1, size: 10, seq: 0, busy: false, pend: null, edit: null, got: 0 };
  const cur = () => C.d[C.tab];
  const groups = () => { const s = cur().src; return C.tab === 'mt' ? [['', [QTY]]] : C.tab === 'receive' ? [['รับเข้า (ชิ้น)', [IN]], ['ออกไปช่องทาง (ชิ้น)', CH], ['ออกไปคลัง (ชิ้น)', WH.filter(l => l !== s)]] : [['โอนไปช่องทาง (ชิ้น)', CH.filter(l => l !== s)]]; };
  const cols = () => groups().flatMap(g => g[1]), firsts = () => new Set(groups().map(g => g[1][0]));
  const have = sku => (C.pos[sku] || {})[cur().src] || 0;
  const rowSum = r => cols().reduce((a, c) => a + (Number(r.q[c]) || 0), 0);
  const outSum = r => rowSum(r) - (C.tab === 'receive' ? Number(r.q[IN]) || 0 : 0), left = r => have(r.sku) + rowSum(r) - 2 * outSum(r), over = r => outSum(r) > 0 && left(r) < 0;   // เหลือ = มีอยู่ + เข้า − ออก
  const known = sku => Object.prototype.hasOwnProperty.call(C.names, sku);
  const toast = msg => { const t = $('whToast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 3200); };
  // ร่างที่ยังไม่บันทึก เก็บในเครื่องนี้ (รีเฟรช / ปิดหน้าแล้วไม่หาย)
  const touch = () => { try { localStorage.setItem(KEY, JSON.stringify(C.d)); } catch (e) { /* */ } };
  // ร่างจากหน้าแบบเดิม (ก่อน 2026-12-23 บ่าย): โอนออกจากคลัง / รับเข้าคลังเดียว ย้ายมาแท็บคลัง · คืนจำนวนชิ้นที่ย้ายไม่ได้
  function oldDraft(o) {
    const rowsOf = x => (x && Array.isArray(x.rows) ? x.rows : []).filter(r => r && r.q), sum = (x, L) => rowsOf(x).reduce((a, r) => a + L.reduce((b, c) => b + (Number(r.q[c]) || 0), 0), 0);
    const T = o.transfer, V = o.receive; let lost = 0;
    if (V && !WH.includes(V.src)) {
      const w = WH.filter(l => sum(V, [l]));
      if (w.length === 1) o.receive = { src: w[0], note: V.note, rows: rowsOf(V).map(r => ({ sku: r.sku, q: { [IN]: r.q[w[0]] } })) }; else { lost += sum(V, WH); delete o.receive; }
    }
    if (T && WH.includes(T.src)) {
      if (!o.receive) o.receive = { src: T.src, note: T.note, rows: rowsOf(T).map(r => ({ sku: r.sku, q: { ...r.q } })) };
      else if (o.receive.src === T.src) rowsOf(T).forEach(r => { const y = r.sku && o.receive.rows.find(z => z.sku === r.sku); if (y) y.q = { ...r.q, ...y.q }; else o.receive.rows.push({ sku: r.sku, q: { ...r.q } }); });
      else lost += sum(T, LOC);
      delete o.transfer;
    } else if (T) { lost += sum(T, WH); rowsOf(T).forEach(r => WH.forEach(l => { delete r.q[l]; })); }
    return lost;
  }
  function restore() {
    let o = {}; try { o = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { /* */ }
    if (o.mt && !(o.mt.rows || []).some(r => r && r.sku)) delete o.mt;   // ร่างว่างที่ยังจำต้นทางเดิม (Modern trade)
    const lost = oldDraft(o);
    Object.keys(TABS).forEach(k => { const x = o[k]; C.d[k] = x && Array.isArray(x.rows) && x.rows.length && TABS[k].list.includes(x.src) ? { src: x.src, from: CH.includes(x.from) ? x.from : FAC, note: String(x.note || ''), rows: x.rows.map(r => ({ sku: String((r && r.sku) || ''), q: { ...((r && r.q) || {}) } })) } : fresh(k); });
    if (lost) { touch(); toast(`ร่างเดิม ${num(lost)} ชิ้นย้ายมาหน้าแบบใหม่ไม่ได้ กรุณากรอกใหม่ที่แท็บรับของเข้า-ออกคลัง`); }
  }

  // ───── ตารางกรอก ─────
  const ddFill = (el, list, val, fn) => { el.innerHTML = `<button type="button" class="ui-dd-btn"><span>${esc(val)}</span></button><div class="ui-dd-menu">${list.map(l => `<button type="button" class="ui-dd-item" data-v="${esc(l)}" aria-selected="${l === val}">${esc(l)}</button>`).join('')}</div>`; el._pick = v => { if (v !== val) fn(v); }; };
  function srcDd() {
    const t = TABS[C.tab]; $('mvtSrcL').innerHTML = esc(t.src) + (C.tab === 'mt' ? ' ' + iOut : '');
    ddFill($('mvtSrc'), t.list, cur().src, v => {
      const lost = cur().rows.reduce((a, r) => a + (Number(r.q[v]) || 0), 0);
      cur().rows.forEach(r => { delete r.q[v]; }); cur().src = v; touch(); draw(); if (lost) toast(`ล้างช่อง ${v} แล้ว (${num(lost)} ชิ้น) เพราะเป็นต้นทาง`);
    });
    $('mvtFromF').style.display = C.tab === 'receive' ? '' : 'none'; $('mvtFromL').innerHTML = 'รับเข้าจาก ' + iFrom;
    if (C.tab === 'receive') ddFill($('mvtFrom'), [FAC, ...CH], cur().from, v => { cur().from = v; touch(); draw(); const n = cur().rows.reduce((a, r) => a + (Number(r.q[IN]) || 0), 0); if (n) toast(`ช่องรับเข้าที่กรอกไว้ ${num(n)} ชิ้น นับเป็นรับจาก ${v} ทั้งหมด`); });
  }
  function head() {
    const k = C.tab, G = groups(), f = firsts(), nm = c => c === IN ? 'จาก' + (cur().from === FAC ? '' : ' ') + cur().from : c;
    if (k === 'mt') return `<tr><th>#</th><th class="l">สินค้า</th><th>มีอยู่ที่ต้นทาง ${iHave}</th><th class="gs">จำนวน (ชิ้น)</th><th class="gs">เหลือที่ต้นทาง ${iLeft}</th><th></th></tr>`;
    return `<tr><th rowspan="2">#</th><th class="l" rowspan="2">สินค้า</th><th rowspan="2">${k === 'receive' ? 'มีอยู่ในคลัง' : 'มีอยู่ที่ต้นทาง'} ${iHave}</th>${G.map(g => `<th colspan="${g[1].length}" class="wh-gh gs">${g[0]}</th>`).join('')}${k === 'receive' ? `<th rowspan="2" class="gs">เหลือในคลัง ${iLeftW}</th>` : ''}<th rowspan="2"></th></tr><tr>${cols().map(c => `<th${f.has(c) ? ' class="gs"' : ''}>${esc(nm(c))}</th>`).join('')}</tr>`;
  }
  const iHave = info('มีอยู่', 'ยอดคงเหลือของคลัง / ช่องทางที่เลือก ตามชีทตัดสต็อกรอบล่าสุดที่ระบบดึงมา<br><b>ไม่รวม</b> รายการที่ลงในหน้านี้ (ช่วงทดลองยังใช้ชีทเป็นตัวจริง)');
  const iOut = info('ตัดสต็อก', 'ตัดของออกจากคลังโดยไม่มีออเดอร์ในระบบ เช่น ของที่ออกจากพระราม2 โดยตรง<br><b>ไม่ต้องลง</b> TikTok, Shopee, Lazada, Facebook, ตัวแทน และ Modern Trade เพราะระบบนับจากออเดอร์และไฟล์ที่อัปโหลดแล้ว');
  const iFrom = info('รับเข้าจาก', 'ปกติเลือกโรงงาน<br>ช่องทางคืนของกลับเข้าคลัง ให้เลือกช่องทางนั้น<br>ของที่ย้ายมาจากอีกคลัง ให้เลือกคลังต้นทาง แล้วกรอกที่ช่องออกไปคลัง ไม่ต้องกรอกรับเข้าซ้ำ');
  const iLeftW = info('เหลือในคลัง', 'มีอยู่ในคลัง + รับเข้า − ออกทั้งหมดในบรรทัดนี้<br>สีแดง = ออกมากกว่ายอดในระบบ ช่วงทดลองยังบันทึกได้ ระบบจะถามยืนยันก่อน');
  const iLeft = info('เหลือที่ต้นทาง', 'มีอยู่ที่ต้นทาง − จำนวนที่กรอกในบรรทัดนี้<br>สีแดง = มากกว่ายอดในระบบ ช่วงทดลองยังบันทึกได้ ระบบจะถามยืนยันก่อน (ถ้าลงในชีทไปแล้ว ยอดต้นทางจะถูกหักไปก่อน)');
  function draw() {
    [...$('mvtTabs').children].forEach(b => b.classList.toggle('on', b.dataset.v === C.tab));
    srcDd(); $('mvtNote').value = cur().note; $('mvtNote').placeholder = NOTE_PH[C.tab]; $('mvtDay').textContent = C.day ? `ลงรายการวันที่ ${thd(C.day)}` : '';
    $('mvtHead').innerHTML = head();
    const k = C.tab, cs = cols(), f = firsts();
    $('mvtBody').innerHTML = cur().rows.map((r, i) => `<tr data-i="${i}"><td class="no">${i + 1}</td><td class="l"><input class="wh-in mvt-sku" data-c="sku" value="${esc(r.sku)}" placeholder="พิมพ์ SKU หรือชื่อ" autocomplete="off" aria-label="สินค้า บรรทัด ${i + 1}"><span class="wh-sub nm"></span></td>`
      + '<td class="hv"></td>'
      + cs.map(c => `<td${f.has(c) ? ' class="gs"' : ''}><input class="wh-in q" inputmode="numeric" data-c="${esc(c)}" value="${r.q[c] ? num(r.q[c]) : ''}" placeholder="0" autocomplete="off" aria-label="${esc(c)} บรรทัด ${i + 1}"></td>`).join('')
      + (k === 'transfer' ? '' : '<td class="lf gs"></td>') + `<td><button type="button" class="x" data-x="${i}" title="ลบบรรทัด" aria-label="ลบบรรทัด ${i + 1}">✕</button></td></tr>`).join('');
    calc();
  }
  function calc() {   // เติมตัวเลขที่คิดจากที่กรอก โดยไม่วาดช่องกรอกใหม่ (เคอร์เซอร์ไม่หลุด)
    const k = C.tab, cs = cols(), dup = {}; cur().rows.forEach(r => { if (r.sku) dup[r.sku] = (dup[r.sku] || 0) + 1; });
    [...$('mvtBody').children].forEach((tr, i) => {
      const r = cur().rows[i], ok = known(r.sku), h = have(r.sku), ov = ok && over(r), nm = tr.querySelector('.nm');
      nm.textContent = !r.sku ? '' : !C.day || (popIn && !ok && tr.contains(popIn)) ? '' : !ok ? 'ไม่พบสินค้านี้' : dup[r.sku] > 1 ? 'สินค้าซ้ำกัน รวมเป็นบรรทัดเดียว' : C.names[r.sku] || '—';
      nm.classList.toggle('err', !!r.sku && !!C.day && (!ok || dup[r.sku] > 1));
      const hv = tr.querySelector('.hv'), lf = tr.querySelector('.lf'), warn = ov ? `<span class="ov">เกินยอด ${num(-left(r))}</span>` : '';
      hv.innerHTML = !ok ? '—' : num(h) + (lf ? '' : warn); (lf || hv).classList.toggle('neg', ov); if (lf) lf.innerHTML = !ok ? '—' : num(left(r)) + warn;
    });
    const R = cur().rows.filter(r => r.sku && rowSum(r) > 0), tc = c => R.reduce((a, r) => a + (Number(r.q[c]) || 0), 0), f = firsts(), hv = R.reduce((a, r) => a + have(r.sku), 0);
    $('mvtFoot').innerHTML = `<tr><td></td><td class="l">รวม ${num(R.length)} สินค้า</td><td>${num(hv)}</td>${cs.map(c => `<td${f.has(c) ? ' class="gs"' : ''}>${tc(c) ? num(tc(c)) : '—'}</td>`).join('')}${k === 'transfer' ? '' : `<td class="gs">${num(R.reduce((a, r) => a + left(r), 0))}</td>`}<td></td></tr>`;
    const lock = C.busy || !!C.pend;   // ระหว่างส่ง / ยังไม่รู้ผลของชุดก่อน = ล็อกทั้งกล่อง (กันลงซ้ำ / พิมพ์หาย)
    $('mvtSave').textContent = C.busy ? 'กำลังบันทึก…' : C.pend ? 'ส่งชุดเดิมอีกครั้ง' : R.length ? `บันทึก ${num(R.length)} สินค้า` : 'บันทึก'; $('mvtSave').disabled = C.busy || (!C.pend && (!R.length || !C.day));
    $('mvtCard').querySelectorAll('input, .mvt-bar button, #mvtTabs button, #mvtAdd, #mvtClr, .x').forEach(e => { e.disabled = lock; });
    $('mvtLock').style.display = C.pend && !C.busy ? '' : 'none';
  }
  const focusCell = (i, c) => { const e = $('mvtBody').querySelector(`tr[data-i="${i}"] input[data-c="${CSS.escape(c)}"]`); if (e) { e.focus(); e.select(); } };
  function addRow() { cur().rows.push(blank()); touch(); draw(); focusCell(cur().rows.length - 1, 'sku'); }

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
  const ALIAS = { รับเข้า: IN, รับเข้าจากโรงงาน: IN, จากโรงงาน: IN, รับเข้าชิ้น: IN, mt: 'Modern trade', moderntrade: 'Modern trade', shopee: 'Marketplace', shopeelazada: 'Marketplace', ตัวแทน: 'Dealer', ออนไลน์: 'Online', '01': WH[0], '03': WH[1], '02': WH[2], พระราม2: WH[1], '11153': WH[0], '441': WH[2], จำนวน: QTY, จำนวนชิ้น: QTY, qty: QTY };
  const colOf = t => LOC.find(l => norm(l) === norm(t)) || ALIAS[norm(t)] || null;
  const qtyOf = v => { const w = String(v).trim().replace(/\.0+$/, ''), n = w.replace(/,/g, ''); return /^(\d+|\d{1,3}(,\d{3})+)$/.test(w) && /^\d{1,7}$/.test(n) && Number(n) <= 1000000 ? Number(n) : null; };
  const isTot = t => /^(รวม|total|มีอยู่|คงเหลือ|เหลือ|ชื่อ|สินค้า|name|product|หมายเหตุ|note|#|no\.?$|ลำดับ)/i.test(String(t).trim());   // คอลัมน์ที่ไม่ใช่ปลายทาง ข้ามได้
  function parsePaste(text) {
    const L = text.replace(/\r/g, '').split('\n').map(l => l.split('\t').map(c => c.trim())).filter(a => a.some(Boolean)), cs = cols(), out = {}, err = [];
    if (!L.length) return { out, err: ['ยังไม่มีข้อมูล'], n: 0 };
    let map = null, body = L; const isHead = !L[0].some(c => known(c.toUpperCase())) && L[0].some(c => colOf(c) || /^(sku|สินค้า|รหัส)/i.test(c));   // แถวที่มี SKU = ข้อมูล ไม่ใช่หัวตาราง
    let sk = 0;
    if (isHead) {
      const h = L[0]; sk = Math.max(0, h.findIndex(c => /^(sku|รหัส|child)/i.test(c))); map = h.map((c, i) => i === sk ? null : colOf(c)); body = L.slice(1);
      h.forEach((c, i) => { if (i !== sk && map[i] && !cs.includes(map[i])) { err.push(`คอลัมน์ "${c}" ใช้กับแท็บ / ต้นทางนี้ไม่ได้`); map[i] = null; } else if (i !== sk && !map[i] && !isTot(c) && body.some(a => a[i] && qtyOf(a[i]))) err.push(c ? `ไม่รู้จักคอลัมน์ "${c}" แต่มีจำนวนอยู่` : `คอลัมน์ที่ ${i + 1} ไม่มีชื่อ แต่มีจำนวนอยู่`); });
      if (cur().from !== FAC && h.some((c, i) => map[i] === IN && c.includes(FAC))) err.push(`หัวตารางบอกว่ารับจากโรงงาน แต่เลือก "รับเข้าจาก" เป็น ${cur().from}`);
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
  function pasteDlg() {
    const cs = cols();
    $('dlg').className = 'wh-dlg'; $('dlg').innerHTML = `<h2>วางจาก Excel</h2><div class="s">คัดลอกจาก Excel แล้ววางที่นี่ · ช่องแรกเป็น SKU ตามด้วยจำนวนตามลำดับ ${cs.map(esc).join(' / ')}<br>หรือคัดลอกหัวตารางมาด้วย ลำดับสลับกันได้</div>
      <textarea class="wh-in" id="mvtTxt" style="height:200px;padding:10px;resize:vertical;line-height:1.6" aria-label="ข้อมูลจาก Excel"></textarea><div id="mvtPSt" class="wh-note" style="display:none"></div>
      <div class="wh-act" style="margin-top:14px"><button class="wh-btn" type="button" id="mvtPNo">ปิด</button><button class="wh-btn pri" type="button" id="mvtPOk" disabled>ใส่ในตาราง</button></div>`;
    $('ov').classList.add('on'); const tx = $('mvtTxt'); let P = null; tx.focus();
    const close = () => $('ov').classList.remove('on');
    tx.oninput = () => { P = parsePaste(tx.value); const st = $('mvtPSt'); st.style.display = tx.value.trim() ? '' : 'none'; st.className = 'wh-note ' + (P.err.length ? 'err' : 'ok');
      st.innerHTML = P.err.length ? `<b>ต้องแก้ ${num(P.err.length)} จุดก่อน</b><br>${P.err.slice(0, 6).map(esc).join('<br>')}${P.err.length > 6 ? `<br>และอีก ${num(P.err.length - 6)} จุด` : ''}` : P.n ? `พร้อมใส่ ${num(P.n)} สินค้า รวม ${num(Object.values(P.out).reduce((a, q) => a + Object.values(q).reduce((x, y) => x + y, 0), 0))} ชิ้น${P.map.length ? `<br>นับคอลัมน์ ${P.map.map(esc).join(' · ')}` : ''}` : 'ไม่พบจำนวนชิ้น';
      $('mvtPOk').disabled = !!P.err.length || !P.n; };
    $('mvtPNo').onclick = close;
    $('mvtPOk').onclick = () => {   // SKU ที่มีอยู่แล้วในตาราง = บวกเพิ่มในบรรทัดเดิม
      const rows = cur().rows.filter(r => r.sku || rowSum(r)); let add = 0;
      Object.entries(P.out).forEach(([s, q]) => { let r = rows.find(x => x.sku === s); if (!r) { r = { sku: s, q: {} }; rows.push(r); } else add++; Object.entries(q).forEach(([c, n]) => { r.q[c] = String((Number(r.q[c]) || 0) + n); }); });
      cur().rows = rows; touch(); close(); draw(); toast(`ใส่ ${num(P.n)} สินค้าแล้ว${add ? ` · ${num(add)} ตัวมีอยู่ก่อน บวกเพิ่มให้` : ''} ตรวจแล้วกดบันทึก`);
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
    if (err) { calc(); toast('บันทึกไม่สำเร็จ: ' + err.message); return; }
    const k = p.args.p_kind === 'wh' ? 'receive' : p.args.p_kind; C.d[k] = fresh(k); if (TABS[k].list.includes(p.args.p_src)) C.d[k].src = p.args.p_src; touch();
    toast(j && j.dup ? 'ชุดนี้บันทึกไว้แล้ว ไม่ลงซ้ำ' : `บันทึกแล้ว ${num(p.n)} สินค้า`); C.page = 1; draw(); await load(C.day || p.args.p_day);
  }
  async function save() {
    if (C.busy) return; if (C.pend) return send(); if (!C.day) return;
    const k = C.tab, D = cur(), cs = cols(), day = C.day, R = D.rows.filter(r => r.sku || rowSum(r) > 0), seen = new Set();
    if ($('mvtDate').value !== day) { toast('เปลี่ยนวันที่แล้ว กดค้นหาก่อนบันทึก'); $('mvtBtn').focus(); return; }
    for (const r of R) {
      if (!known(r.sku)) { toast(r.sku ? `ไม่พบสินค้า ${r.sku}` : 'มีบรรทัดที่ยังไม่ได้เลือกสินค้า'); focusCell(D.rows.indexOf(r), 'sku'); return; }
      if (seen.has(r.sku)) { toast(`${r.sku} มีมากกว่า 1 บรรทัด รวมเป็นบรรทัดเดียวก่อน`); focusCell(D.rows.indexOf(r), 'sku'); return; } seen.add(r.sku);
      if (!rowSum(r)) { toast(`${r.sku} ยังไม่ได้กรอกจำนวน`); focusCell(D.rows.indexOf(r), cs[0]); return; }
    }
    const rows = R.flatMap(r => cs.filter(c => Number(r.q[c]) > 0).map(c => ({ sku: r.sku, ...(k !== 'receive' ? { dst: k === 'mt' ? null : c } : c === IN ? { src: D.from === FAC ? null : D.from, dst: D.src } : { src: D.src, dst: c }), qty: Number(r.q[c]) }))); if (!rows.length) return;
    const neg = R.filter(over), q = [];
    if (day !== ymd(new Date())) q.push(`ลงย้อนหลังเป็นวันที่ ${thd(day)}`);
    if (neg.length) q.push(`${neg.slice(0, 5).map(r => r.sku).join(', ')}${neg.length > 5 ? ` และอีก ${num(neg.length - 5)} ตัว` : ''} มากกว่ายอดที่ ${D.src} ในระบบ`);
    const back = k === 'receive' && D.from !== FAC ? R.filter(r => (Number(r.q[IN]) || 0) > ((C.pos[r.sku] || {})[D.from] || 0)) : [];
    if (back.length) q.push(`${back.slice(0, 5).map(r => r.sku).join(', ')}${back.length > 5 ? ` และอีก ${num(back.length - 5)} ตัว` : ''} รับคืนมากกว่ายอดที่ ${D.from} ในระบบ`);
    const args = { p_batch: crypto.randomUUID(), p_day: day, p_kind: k === 'receive' ? 'wh' : k, p_src: D.src, p_note: D.note, p_rows: rows };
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
    restore(); const t = ymd(new Date()); $('mvtDate').value = t; $('mvtDate').max = t; $('mvtDate').min = '2026-12-01';
    $('mvtDate').addEventListener('change', () => $('mvtBtn').classList.add('dirty')); $('mvtBtn').onclick = () => { if ($('mvtDate').value) load($('mvtDate').value); };
    $('mvtTabs').onclick = e => { const b = e.target.closest('button[data-v]'); if (b && !C.busy) { C.tab = b.dataset.v; pop(null); draw(); } };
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
      if (i.dataset.c === 'sku') { const v = i.value.trim().toUpperCase(); if (!v && !popMv) return; if (open && bs[popI] && (popMv || !known(v))) setSku(i, bs[popI].dataset.s); pop(null); calc(); focusCell(n, cs[0]); return; }
      const j = cs.indexOf(i.dataset.c); if (j < cs.length - 1) focusCell(n, cs[j + 1]); else if (n < cur().rows.length - 1) focusCell(n + 1, 'sku'); else addRow();
    });
    B.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b || C.busy) return; cur().rows.splice(Number(b.dataset.x), 1); if (!cur().rows.length) cur().rows.push(blank()); touch(); draw(); });
    $('mvtPop').addEventListener('mousedown', e => { const b = e.target.closest('button[data-s]'); if (b && popIn) { e.preventDefault(); const i = popIn, n = Number(i.closest('tr').dataset.i); setSku(i, b.dataset.s); focusCell(n, cols()[0]); } });
    $('mvtFlt').onclick = e => { const b = e.target.closest('button[data-v]'); if (b) { C.flt = b.dataset.v; C.page = 1; drawSaved(); } };
    $('mvtPgSize').onclick = e => { const b = e.target.closest('button[data-v]'); if (b) { C.size = Number(b.dataset.v); C.page = 1; drawSaved(); } };
    $('mvtPgBtns').onclick = e => { const b = e.target.closest('button[data-p]'); if (b) { C.page += Number(b.dataset.p); drawSaved(); } };
    $('mvtList').onclick = async e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, id = Number(b.dataset.id), r = C.saved.find(x => x.id === id);
      if (a === 'no') { C.edit = null; drawSaved(); } if (a === 'ed') { C.edit = id; drawSaved(); $('mvtEd').focus(); $('mvtEd').select(); }
      if (a === 'ok') { const v = $('mvtEd').value.replace(/,/g, '').trim(); if (!/^\d{1,7}$/.test(v) || !Number(v)) { toast('กรอกจำนวนชิ้น'); return; } if (Number(v) === r.qty) { C.edit = null; drawSaved(); return; } b.disabled = true; edit(id, Number(v)); }
      if (a === 'rm' && r && await uiConfirm('ยกเลิกรายการ', { text: `${kindOf(r)} · ${r.sku} × ${num(r.qty)}`, ok: 'ยกเลิกรายการ', cancel: 'ปิด', tone: 'bad' })) edit(id, null); };
    $('mvtList').addEventListener('keydown', e => { if (e.target.id !== 'mvtEd') return; if (e.key === 'Enter') { e.preventDefault(); $('mvtList').querySelector('[data-a="ok"]').click(); } if (e.key === 'Escape') { C.edit = null; drawSaved(); } });
    try { C.pend = JSON.parse(localStorage.getItem(PKEY) || 'null'); } catch (e) { C.pend = null; } if (C.pend && !(C.pend.args && C.pend.args.p_batch)) setPend(null);
    if (C.pend) C.tab = C.pend.args.p_kind === 'wh' ? 'receive' : C.pend.args.p_kind; draw(); drawSaved(); if (C.pend) send();   // ชุดที่ยังไม่รู้ผลจากครั้งก่อน ส่งซ้ำให้เอง
  }
  let ready = false;
  window.WHMOVE = { async show() { if (!ready) { ready = true; let u = ''; try { u = (await Auth.client.auth.getSession()).data.session.user.id || ''; } catch (e) { /* */ } KEY += '_' + u; PKEY += '_' + u; init(); } if (Date.now() - C.got > 5 * 60000) load(C.day || $('mvtDate').value); } };
})();
