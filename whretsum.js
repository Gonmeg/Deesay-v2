// whretsum.js (2026-12-28) — หน้า Warehouse: สรุปตีกลับและเคลม (ดูอย่างเดียว)
// อ่านจาก RPC wh_ret_summary: 1 แถว = 1 พัสดุ รวมชีทตีกลับ (ตาราง wh_ret_sheet) + หน้ารับสินค้าตีกลับ (wh_ret) ไม่นับซ้ำ · ตัวเลขทุกจุดบนหน้านับจากแถวชุดเดียวกัน
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const num = v => Math.round(Number(v || 0)).toLocaleString('en-US'), dash = v => Number(v) ? num(v) : '—';
  const p2 = n => String(n).padStart(2, '0'), ymd = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, dt = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const TH_M = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const thd = s => { const d = dt(s); return `${d.getDate()} ${TH_M[d.getMonth()]} ${String(d.getFullYear() + 543).slice(2)}`; }, thm = m => `${TH_M[+m.slice(5) - 1]} ${+m.slice(0, 4) + 543}`;
  const eom = d => new Date(d.getFullYear(), d.getMonth() + 1, 0), addM = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth() + n, 1); x.setDate(Math.min(d.getDate(), eom(x).getDate())); return x; };
  const info = (t, b) => `<span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>${t}</b><br>${b}</span></span>`;
  const CH = { 'TikTok': ['tt', 'TikTok'], 'Shopee': ['shp', 'Shopee'], 'Facebook': ['fb', 'Facebook'], 'TikTok Fasai': ['tt', 'TikTok', 'Fasai'], 'Shopee Fasai': ['shp', 'Shopee', 'Fasai'], 'Lazada': ['', 'Lazada'], 'Modern Trade': ['oth', 'Modern Trade'], 'อื่นๆ': ['oth', 'อื่นๆ'] };
  const RES = { ok: ['ปกติ', 'good'], bad: ['ชำรุด / เปิดใช้แล้ว', 'cod'], alien: ['ไม่ใช่สินค้าของร้าน', 'bad'], short: ['สินค้าไม่ครบ', 'cod'], lost: ['สูญหาย / ไม่ได้รับ', 'bad'] };
  const MIN = '2026-01-01', C = { from: null, to: null, rows: [], paid: [], open: [], prev: null, pr: null, names: {}, tab: 'sku', openSku: new Set(), openDay: null, dayAll: false, ch: '', res: '', page: 1, size: 25, seq: 0, got: 0 };
  const today = () => ymd(new Date()), toast = m => { const t = $('whToast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 3500); };
  const sum = (L, f) => L.reduce((a, x) => a + (Number(f(x)) || 0), 0), pcs = r => sum(r.items, i => i.n), chs = () => Object.keys(CH).filter(c => c !== 'Shopee Fasai' || [C.rows, C.paid, C.open].some(L => L.some(r => r.ch === c)));
  const logo = c => `<span class="lz-logo ${CH[c][0]}">${CH[c][1]}</span>`, chCell = c => logo(c) + (CH[c][2] ? `<span class="wh-sub" style="display:block;margin-top:2px">${CH[c][2]}</span>` : ''), neg = v => `<td class="${v ? 'neg' : ''}">${dash(v)}</td>`;
  const chTh = cs => cs.map(c => `<th>${chCell(c)}${c === 'อื่นๆ' ? ' ' + info('อื่นๆ', 'ตัวแทน และรายการที่ไม่มีคำสั่งซื้อ') : ''}</th>`).join('');
  const cases = L => L.length ? `${num(sum(L, x => x.amt))}<span class="wh-sub" style="display:block">${num(L.length)} เคส</span>` : '—';

  // ช่วงเทียบ = วันเดียวกันของเดือนก่อนหน้า (หลายเดือน = เลื่อนไปเท่าจำนวนเดือนที่เลือก) · เลือกเต็มเดือน = เทียบเต็มเดือน
  function prevOf(a, b) {
    const x = dt(a), y = dt(b), n = (y.getFullYear() - x.getFullYear()) * 12 + y.getMonth() - x.getMonth() + 1, end = y.getDate() === eom(y).getDate() && x.getDate() === 1;
    const p = addM(x, -n), q = addM(y, -n); return [ymd(p), ymd(end ? eom(q) : q)];
  }
  const rtx = (a, b) => { const x = dt(a), y = dt(b), s = d => `${d.getDate()} ${TH_M[d.getMonth()]}`; return a === b ? s(x) : x.getMonth() === y.getMonth() && x.getFullYear() === y.getFullYear() ? `${x.getDate()}–${s(y)}` : `${s(x)} – ${s(y)}`; };
  const chip = (v, p) => { if (!p) return ''; const k = (v - p) / p * 100; return `<span class="ui-chip ${Math.abs(k) < 3 ? '' : k > 0 ? 'dn' : 'up'}">${k > 0 ? '▲' : k < 0 ? '▼' : ''} ${Math.abs(k).toFixed(1)}%</span> `; };

  function drawKpi() {
    const L = C.rows, P = C.prev, bad = L.filter(r => r.res !== 'ok').length, on = !!C.from, sub = (v, k) => !on ? '&nbsp;' : P ? `${L.length ? chip(v, P[k]) : ''}${rtx(...C.pr)} ${num(P[k])}` : 'ไม่มีข้อมูลช่วงเทียบ', n = v => on ? num(v) : '—', u = t => ` <span style="font-size:14px;font-weight:500">${t}</span>`;
    const K = [
      ['พัสดุตีกลับและสูญหาย', 'จำนวนพัสดุที่ตีกลับเข้าคลัง รวมพัสดุที่สูญหายหรือไม่ได้รับคืน นับตามวันที่เข้าสต็อก<br><b>รวม</b> ทุกช่องทาง ลูกค้าขอคืนสินค้า ตัวแทน และ Modern Trade<br><b>ไม่รวม</b> พัสดุที่ยังไม่ถึงคลัง', n(L.length) + (on ? u('พัสดุ') : ''), sub(L.length, 'n')],
      ['มูลค่าคำสั่งซื้อ', 'ยอดเงินของคำสั่งซื้อที่ตีกลับ ตามที่บันทึกตอนรับคืน<br><b>ไม่รวม</b> Modern Trade และรายการที่ไม่มีคำสั่งซื้อ เพราะไม่มียอดเงิน', n(sum(L, r => r.amt)), sub(sum(L, r => r.amt), 'amt')],
      ['สินค้ารับเข้าสต็อก', 'จำนวนชิ้นที่ได้รับคืนและนับเข้าสต็อก<br><b>รวม</b> สินค้าชำรุด / เปิดใช้แล้ว<br><b>ไม่รวม</b> สินค้าที่ไม่ได้รับคืน', n(sum(L, pcs)) + (on ? u('ชิ้น') : ''), sub(sum(L, pcs), 'pcs')],
      ['เสียหายและสูญหาย', 'จำนวนพัสดุที่ผลการรับไม่ปกติ<br><b>รวม</b> ชำรุด / เปิดใช้แล้ว ไม่ใช่สินค้าของร้าน กล่องเปล่า สินค้าไม่ครบ และสูญหาย / ไม่ได้รับ<br><b>ไม่รวม</b> พัสดุที่รับคืนครบและสภาพปกติ<br>รายการจากชีทตีกลับ แยกผลจากข้อความในช่องหมายเหตุ', n(bad) + (on ? u('พัสดุ') : ''), sub(bad, 'bad')],
      ['ยอดเคลมที่ได้รับ', 'เงินชดเชยที่ได้รับแล้ว นับตามวันที่ได้รับเงิน จึงอาจเป็นพัสดุของช่วงก่อนหน้า<br><b>รวม</b> เงินที่ TikTok / Shopee จ่ายเข้าร้าน และยอดที่ทีมบันทึกในหน้ารับสินค้าตีกลับหรือชีทตีกลับ จึงอาจมากกว่าแท็บได้รับยอดเคลมแล้ว<br><b>ไม่รวม</b> เงินคืนค่าจัดส่ง<br>ก่อน 1 ธ.ค. 69 ใช้ยอดในชีทตีกลับเท่านั้น', n(sum(C.paid, x => x.amt)), on ? `${num(C.paid.length)} เคส` : '&nbsp;'],
      ['รอเคลม', 'ยอดคำสั่งซื้อของเคสที่ยังไม่ได้รับผลเคลม<br><b>รวม</b> ทุกเคสในแท็บรอเคลมของหน้ารับสินค้าตีกลับ ณ วันนี้ ไม่ขึ้นกับช่วงวันที่ที่เลือก<br><b>ไม่รวม</b> เคสที่ได้รับเงินแล้ว เคลมไม่ได้ หรือลงไว้ในชีทตีกลับเท่านั้น', n(sum(C.open, x => x.amt)), on ? `${num(C.open.length)} เคส ณ วันนี้` : '&nbsp;']];
    $('rsmKpi').innerHTML = K.map(([t, i, v, s]) => `<div><small>${t} ${info(t, i)}</small><b>${v}</b><span class="wh-sub">${s}</span></div>`).join('');
  }

  // ───── สินค้า ─────
  function prods() {   // รวมเบอร์สีภายใต้สินค้าหลัก · เรียงตามจำนวนชิ้น
    const G = {}, cs = chs();
    C.rows.forEach(r => r.items.forEach(i => {
      if (!i.n && !i.miss) return; const m = C.names[i.sku] || [i.sku, '', ''], p = m[0] || i.sku, g = G[p] ||= { sku: p, nm: m[1] || m[2] || '', kids: {} }, k = g.kids[i.sku] ||= { sku: i.sku, nm: m[2] || m[1] || '', by: {}, n: 0, bad: 0, miss: 0 };
      k.by[r.ch] = (k.by[r.ch] || 0) + i.n; k.n += i.n; k.bad += i.bad; k.miss += i.miss; }));
    return Object.values(G).map(g => { const K = Object.values(g.kids).sort((a, b) => a.sku.localeCompare(b.sku)); if (K.length === 1) return { ...K[0], id: g.sku, kids: [] };
      return { id: g.sku, sku: g.sku, nm: g.nm, kids: K, by: Object.fromEntries(cs.map(c => [c, sum(K, k => k.by[c])])), n: sum(K, k => k.n), bad: sum(K, k => k.bad), miss: sum(K, k => k.miss) }; }).sort((a, b) => b.n - a.n || b.miss - a.miss || a.sku.localeCompare(b.sku));
  }
  function skuHtml(L) {
    const cs = chs(), w = cs.length + 4, row = (x, sub) => { const o = !sub && C.openSku.has(x.id), more = !sub && x.kids.length;
      return `<tr class="${o ? 'sel' : ''}${more ? ' rsm-x' : ''}"${more ? ` data-sku="${esc(x.id)}"` : ''}><td class="l"${sub ? ' style="padding-left:34px"' : ''}>${sub ? '' : `<button type="button" class="rsm-ar"${more ? ` aria-expanded="${o}" aria-label="แสดงแต่ละเบอร์ของ ${esc(x.sku)}"` : ' tabindex="-1" aria-hidden="true"'}>${more ? (o ? '▾' : '▸') : ''}</button>`}<b style="font-weight:${sub ? 500 : 600}">${esc(x.sku)}</b> <span class="wh-sub" style="margin-left:6px">${esc(x.nm)}</span></td><td><b>${dash(x.n)}</b></td>${cs.map(c => `<td>${dash(x.by[c])}</td>`).join('')}${neg(x.bad)}${neg(x.miss)}</tr>${o ? x.kids.map(k => row(k, 1)).join('') : ''}`; };
    const band = (t, f, all) => `<tr><td class="l">${t}</td><td><b>${all}</b></td>${cs.map(c => `<td>${f(c)}</td>`).join('')}<td></td><td></td></tr>`, by = (X, c) => X.filter(r => r.ch === c), T = k => sum(L, x => x[k]);
    return `<thead><tr><th rowspan="2" class="l">สินค้า</th><th colspan="${cs.length + 1}" class="wh-gh">รับเข้าสต็อก (ชิ้น)</th><th rowspan="2">ในจำนวนนี้<br>ชำรุด ${info('ชำรุด', 'ชิ้นที่ได้รับคืนในสภาพชำรุด แตก หรือเปิดใช้แล้ว<br><b>รวม</b>อยู่ในจำนวนรับเข้าสต็อกแล้ว')}</th><th rowspan="2">ไม่ได้<br>รับคืน ${info('ไม่ได้รับคืน', 'ชิ้นที่อยู่ในคำสั่งซื้อแต่ไม่ได้รับคืน จากพัสดุสูญหายหรือเสียหายระหว่างขนส่ง สินค้าไม่ครบ กล่องเปล่า หรือไม่ใช่สินค้าของร้าน<br><b>ไม่รวม</b>ในจำนวนรับเข้าสต็อก')}</th></tr><tr><th>รวม</th>${chTh(cs)}</tr></thead>
      <tbody>${L.length ? L.map(x => row(x)).join('') : `<tr><td colspan="${w}" class="wh-sub" style="padding:18px">ไม่มีสินค้าตีกลับในช่วงนี้</td></tr>`}
      <tr class="ui-sum rsm-t"><td class="l">รวมทุกสินค้า (ชิ้น)</td><td>${dash(T('n'))}</td>${cs.map(c => `<td>${dash(sum(L, x => x.by[c]))}</td>`).join('')}<td>${dash(T('bad'))}</td><td>${dash(T('miss'))}</td></tr>
      <tr class="ui-grp"><td colspan="${w}" class="l"><b>สรุปแต่ละช่องทาง</b></td></tr>
      ${band('พัสดุ', c => dash(by(C.rows, c).length), dash(C.rows.length))}${band('มูลค่าคำสั่งซื้อ', c => dash(sum(by(C.rows, c), r => r.amt)), dash(sum(C.rows, r => r.amt)))}${band('ยอดเคลมที่ได้รับ', c => cases(by(C.paid, c)), cases(C.paid))}${band('รอเคลม ณ วันนี้', c => cases(by(C.open, c)), cases(C.open))}</tbody>`;
  }

  // ───── รายวัน (ช่วงหลายเดือน = รายเดือน) ─────
  const mon = () => dt(C.to) - dt(C.from) > 31 * 864e5, keyOf = d => mon() ? d.slice(0, 7) : d;
  function days() {
    const G = {}, at = d => G[keyOf(d)] ||= { k: keyOf(d), L: [], P: [] }; C.rows.forEach(r => at(r.day).L.push(r)); C.paid.forEach(p => at(p.day).P.push(p)); return Object.values(G).sort((a, b) => b.k.localeCompare(a.k));
  }
  const its = (L, k) => L.filter(i => i[k]).map(i => `${esc(i.sku)}&nbsp;x${num(i[k])}`).join(', '), items = r => { const g = its(r.items, 'n'), m = its(r.items, 'miss'); return g ? g + (m ? `<span class="wh-sub" style="display:block">ไม่ได้รับคืน ${m}</span>` : '') : its(r.items, 'sent') || '—'; }, resPill = r => `<span class="wh-pill ${RES[r.res][1]}">${RES[r.res][0]}</span>`;
  const parcel = r => `<td>${logo(r.ch)}${CH[r.ch][2] ? ` <span class="wh-sub">${CH[r.ch][2]}</span>` : ''}</td><td class="l"><b style="font-weight:600">${esc(r.trk || '—')}</b><span class="wh-sub" style="display:block">${esc(r.order_id || 'ไม่มีคำสั่งซื้อ')}</span></td><td class="l">${items(r)}</td><td>${dash(r.amt)}</td><td>${resPill(r)}</td><td>${dash(r.claim)}</td>`;
  const pTh = `<th>ช่องทาง</th><th class="l">เลขพัสดุ / เลขคำสั่งซื้อ</th><th class="l">สินค้า ${info('สินค้า', 'สินค้าที่ได้รับคืน ถ้าไม่ได้รับคืน แสดงสินค้าในคำสั่งซื้อแทน')}</th><th>มูลค่าคำสั่งซื้อ</th><th>ผลการรับ ${info('ผลการรับ', 'ปกติ = รับคืนครบและสภาพดี<br>ไม่ใช่สินค้าของร้าน = <b>รวม</b>กล่องเปล่า<br>สูญหาย / ไม่ได้รับ = <b>รวม</b>เสียหายระหว่างขนส่งที่ไม่ได้รับคืน<br>รายการจากชีทตีกลับ แยกผลจากช่องหมายเหตุ')}</th><th>ยอดเคลม ${info('ยอดเคลม', 'เงินชดเชยที่ได้รับแล้วของคำสั่งซื้อนี้ ไม่ว่าได้รับเงินวันใด<br>คำสั่งซื้อที่มีหลายพัสดุ แสดงที่พัสดุแรก')}</th>`;
  function dayHtml(D) {
    const cs = chs(), m = mon(), bad = L => L.filter(r => r.res !== 'ok').length, n = 5 + cs.length, X = 10;
    const row = d => { const o = C.openDay === d.k, c = !m && d.L.length; return `<tr class="${o ? 'sel' : ''}${c ? ' rsm-x' : ''}"${c ? ` data-day="${d.k}"` : ''}><td class="l"><button type="button" class="rsm-ar"${c ? ` aria-expanded="${o}" aria-label="แสดงพัสดุของวันที่ ${thd(d.k)}"` : ' tabindex="-1" aria-hidden="true"'}>${c ? (o ? '▾' : '▸') : ''}</button><b style="font-weight:600">${m ? thm(d.k) : thd(d.k)}</b></td><td><b>${dash(d.L.length)}</b></td>${cs.map(c2 => `<td>${dash(d.L.filter(r => r.ch === c2).length)}</td>`).join('')}<td>${dash(sum(d.L, pcs))}</td>${neg(bad(d.L))}<td>${dash(sum(d.P, x => x.amt))}</td></tr>${o ? `<tr class="rsm-in"><td colspan="${n}"><table class="wh-t"><thead><tr>${pTh}</tr></thead><tbody>${(C.dayAll ? d.L : d.L.slice(0, X)).map(r => `<tr>${parcel(r)}</tr>`).join('')}</tbody></table>${d.L.length > X && !C.dayAll ? `<div class="wh-sub" style="padding:8px 7px 0;text-align:left">แสดง ${X} จาก ${num(d.L.length)} พัสดุ · <button class="wh-link" type="button" data-all="1">แสดงทั้งหมด</button></div>` : ''}</td></tr>` : ''}`; };
    return `<thead><tr><th rowspan="2" class="l">${m ? 'เดือน' : 'วันที่'}</th><th rowspan="2">พัสดุ</th><th colspan="${cs.length}" class="wh-gh">ช่องทาง (พัสดุ)</th><th rowspan="2">รับเข้าสต็อก<br>(ชิ้น)</th><th rowspan="2">เสียหายและ<br>สูญหาย (พัสดุ)</th><th rowspan="2">ยอดเคลม<br>ที่ได้รับ ${info('ยอดเคลมที่ได้รับ', 'แสดงในวันที่ได้รับเงิน ไม่ใช่วันที่พัสดุเข้าสต็อก')}</th></tr><tr>${chTh(cs)}</tr></thead>
      <tbody>${D.length ? D.map(row).join('') : `<tr><td colspan="${n}" class="wh-sub" style="padding:18px">ไม่มีรายการในช่วงนี้</td></tr>`}</tbody><tfoot><tr><td class="l">รวม</td><td>${dash(C.rows.length)}</td>${cs.map(c => `<td>${dash(C.rows.filter(r => r.ch === c).length)}</td>`).join('')}<td>${dash(sum(C.rows, pcs))}</td><td>${dash(bad(C.rows))}</td><td>${dash(sum(C.paid, x => x.amt))}</td></tr></tfoot>`;
  }

  // ───── รายการพัสดุ ─────
  const list = () => C.rows.filter(r => (!C.ch || r.ch === C.ch) && (!C.res || (C.res === 'x' ? r.res !== 'ok' : r.res === C.res)));
  const listHtml = V => `<thead><tr><th>วันที่เข้าสต็อก</th>${pTh}</tr></thead><tbody>${V.length ? V.map(r => `<tr><td>${thd(r.day)}</td>${parcel(r)}</tr>`).join('') : '<tr><td colspan="7" class="wh-sub" style="padding:18px">ไม่มีรายการ</td></tr>'}</tbody>`;
  function dd(el, L, v, pick) { const cur = L.find(x => x[0] === v) || L[0]; el.innerHTML = `<button type="button" class="ui-dd-btn"><span>${esc(cur[1])}</span></button><div class="ui-dd-menu">${L.map(([k, t]) => `<button type="button" class="ui-dd-item" data-v="${esc(k)}" aria-selected="${k === v}">${esc(t)}</button>`).join('')}</div>`; el._pick = pick; }

  function draw() {
    const on = !!C.from, T = C.tab, P = on ? prods() : [], D = on ? days() : [], L = T === 'list' ? list() : C.rows; drawKpi();
    $('rsmTabs').innerHTML = [['sku', 'สินค้า', P.length], ['day', on && mon() ? 'รายเดือน' : 'รายวัน', ''], ['list', 'รายการพัสดุ', C.rows.length]].map(([k, t, n]) => `<button type="button" data-t="${k}" class="${T === k ? 'on' : ''}">${t}<small>${on && n !== '' ? num(n) : ''}</small></button>`).join('');
    ['rsmCh', 'rsmRes', 'rsmPg'].forEach(i => { $(i).style.display = T === 'list' ? '' : 'none'; }); $('rsmXl').disabled = !on || !L.length;
    $('rsmN').textContent = !on ? '' : T === 'sku' ? `${num(P.length)} สินค้า` : T === 'day' ? mon() ? `${num(D.length)} เดือน` : `มีพัสดุเข้าสต็อก ${num(D.filter(d => d.L.length).length)} วัน` : `${num(L.length)} พัสดุ`;
    $('rsmM').textContent = !on ? '' : T === 'sku' ? `รับเข้าสต็อก ${num(sum(P, x => x.n))} ชิ้น · ชำรุด ${num(sum(P, x => x.bad))} ชิ้น · ไม่ได้รับคืน ${num(sum(P, x => x.miss))} ชิ้น` : T === 'list' ? `มูลค่าคำสั่งซื้อ ${num(sum(L, r => r.amt))} · รับเข้าสต็อก ${num(sum(L, pcs))} ชิ้น` : '';
    if (!on) { $('rsmTbl').innerHTML = '<tbody><tr><td class="wh-sub" style="padding:18px;height:1100px;vertical-align:top">กำลังโหลด…</td></tr></tbody>'; return; }
    if (T !== 'list') { $('rsmTbl').innerHTML = T === 'sku' ? skuHtml(P) : dayHtml(D); return; }
    dd($('rsmCh'), [['', 'ทุกช่องทาง'], ...chs().map(c => [c, c])], C.ch, v => { C.ch = v; C.page = 1; draw(); });
    dd($('rsmRes'), [['', 'ทุกผลการรับ'], ['x', 'เสียหายและสูญหาย'], ...Object.entries(RES).map(([k, x]) => [k, x[0]])], C.res, v => { C.res = v; C.page = 1; draw(); });
    const pages = Math.max(1, Math.ceil(L.length / C.size)); C.page = Math.min(Math.max(1, C.page), pages); $('rsmTbl').innerHTML = listHtml(L.slice((C.page - 1) * C.size, C.page * C.size));
    $('rsmPgInfo').textContent = L.length ? `${num((C.page - 1) * C.size + 1)}–${num(Math.min(L.length, C.page * C.size))} จาก ${num(L.length)}` : '';
    const pg = [...new Set([1, C.page - 1, C.page, C.page + 1, pages])].filter(n => n >= 1 && n <= pages), bt = (n, t, x) => `<button class="wh-btn sm${n === C.page && !x ? ' pri' : ''}" type="button" data-p="${n}"${n < 1 || n > pages ? ' disabled' : ''}>${t}</button>`;
    $('rsmPgBtns').innerHTML = pages > 1 ? bt(C.page - 1, '‹', 1) + pg.map((n, i) => (i && n - pg[i - 1] > 1 ? '<span>…</span>' : '') + bt(n, num(n))).join('') + bt(C.page + 1, '›', 1) : '';
    [...$('rsmPgSize').children].forEach(b => b.classList.toggle('on', Number(b.dataset.v) === C.size));
  }

  function excel() {
    const cs = chs(), tag = C.from + (C.to === C.from ? '' : '_ถึง_' + C.to), T = C.tab; let a, nm;
    if (T === 'sku') { nm = 'สรุปตีกลับ_สินค้า_'; const K = prods().flatMap(x => x.kids.length ? x.kids.map(k => [x, k]) : [[x, x]]);
      a = [['สินค้าหลัก', 'SKU', 'ชื่อสินค้า', 'รับเข้าสต็อก (ชิ้น)', ...cs, 'ในจำนวนนี้ชำรุด', 'ไม่ได้รับคืน'], ...K.map(([g, k]) => [g.id, k.sku, k.nm, k.n, ...cs.map(c => k.by[c] || 0), k.bad, k.miss]), ['รวมทุกสินค้า (ชิ้น)', '', '', sum(K, k => k[1].n), ...cs.map(c => sum(K, k => k[1].by[c])), sum(K, k => k[1].bad), sum(K, k => k[1].miss)],
        ...[['พัสดุ', X => X.length, C.rows], ['มูลค่าคำสั่งซื้อ', X => sum(X, r => r.amt), C.rows], ['ยอดเคลมที่ได้รับ', X => sum(X, r => r.amt), C.paid], ['ยอดเคลมที่ได้รับ (เคส)', X => X.length, C.paid], ['รอเคลม ณ วันนี้', X => sum(X, r => r.amt), C.open], ['รอเคลม ณ วันนี้ (เคส)', X => X.length, C.open]].map(([t, f, X]) => [t, '', '', f(X), ...cs.map(c => f(X.filter(r => r.ch === c))), '', ''])]; }
    else if (T === 'day') { nm = mon() ? 'สรุปตีกลับ_รายเดือน_' : 'สรุปตีกลับ_รายวัน_'; const R = (t, L, P) => [t, L.length, ...cs.map(c => L.filter(r => r.ch === c).length), sum(L, pcs), L.filter(r => r.res !== 'ok').length, sum(P, x => x.amt)];
      a = [[mon() ? 'เดือน' : 'วันที่', 'พัสดุ', ...cs, 'รับเข้าสต็อก (ชิ้น)', 'เสียหายและสูญหาย (พัสดุ)', 'ยอดเคลมที่ได้รับ'], ...days().map(d => R(d.k, d.L, d.P)), R('รวม', C.rows, C.paid)]; }
    else { nm = 'สรุปตีกลับ_รายการพัสดุ_'; a = [['วันที่เข้าสต็อก', 'ช่องทาง', 'เลขพัสดุ', 'เลขคำสั่งซื้อ', 'SKU', 'จำนวนที่ส่ง', 'รับเข้าสต็อก', 'ในจำนวนนี้ชำรุด', 'ไม่ได้รับคืน', 'มูลค่าคำสั่งซื้อ', 'ผลการรับ', 'ยอดเคลม', 'หมายเหตุ'],
      ...list().flatMap(r => (r.items.length ? r.items : [{ sku: '' }]).map((x, i) => [r.day, r.ch, r.trk || '', r.order_id || '', x.sku, x.sent || '', x.n ?? '', x.bad || '', x.miss || '', i ? '' : r.amt ?? '', RES[r.res][0], i ? '' : r.claim ?? '', r.note || '']))]; }   // ยอดเงินอยู่บรรทัดแรกของแต่ละพัสดุ (รวมคอลัมน์แล้วไม่นับซ้ำ)
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(a), 'data'); XLSX.writeFile(wb, nm + tag + '.xlsx');
  }

  async function load(a, b) {
    const my = ++C.seq, st = $('stRsm'), pr = prevOf(a, b); st.textContent = 'กำลังโหลด…'; st.classList.remove('bad'); st.title = ''; C.busy = true; const dim = v => ['rsmKpi', 'rsmTbl'].forEach(i => { $(i).style.opacity = v; }); if (C.from) dim('.45');   // ระหว่างโหลด ตัวเลขช่วงเดิมจางลง
    try {
      const j = await Auth.rpc('wh_ret_summary', { p_from: a, p_to: b, p_pfrom: pr[0], p_pto: pr[1] }); if (my !== C.seq) return;
      if (C.from !== a || C.to !== b) { C.page = 1; C.openDay = null; } Object.assign(C, { from: a, to: b, rows: j.rows || [], paid: j.paid || [], open: j.open || [], names: j.names || {}, pr, prev: j.since && pr[0] >= j.since.slice(0, 8) + '01' ? j.prev : null, got: Date.now() });
      const s = j.synced && new Date(j.synced), old = !s || Date.now() - s > 6 * 36e5; st.textContent = old ? '1 alert' : `Updated ${p2(s.getHours())}:${p2(s.getMinutes())}`; st.classList.toggle('bad', old); if (!old && Number(j.skipped)) st.title = `ชีทตีกลับมี ${num(j.skipped)} แถวที่ไม่มีวันที่เข้าสต็อก จึงไม่นับ`; if (old) st.title = `ข้อมูลจากชีทตีกลับไม่ได้อัปเดตตั้งแต่ ${s ? `${thd(ymd(s))} ${p2(s.getHours())}:${p2(s.getMinutes())}` : 'เริ่มระบบ'}`; draw();
    } catch (e) { if (my !== C.seq) return; st.textContent = '1 alert'; st.classList.add('bad'); st.title = 'โหลดข้อมูลไม่ได้: ' + e.message; if (!C.from) $('rsmTbl').innerHTML = '<tbody><tr><td class="wh-sub" style="padding:18px">โหลดข้อมูลไม่ได้ กดค้นหาอีกครั้ง</td></tr></tbody>'; else { $('rsmDate')._applied = `${C.from}|${C.to}`; $('rsmDate').dispatchEvent(new Event('change', { bubbles: true })); toast(`โหลดข้อมูลไม่ได้ กดค้นหาอีกครั้ง ตัวเลขที่แสดงเป็นช่วง ${rtx(C.from, C.to)}`); } }
    finally { if (my === C.seq) { C.busy = false; dim(''); } }
  }
  function init() {
    $('rsmBtn').addEventListener('click', () => { const a = $('rsmDate').value, b = $('rsmTo').value; if (a && b) load(a, b); else toast('เลือกวันที่'); });
    $('rsmTabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { C.tab = b.dataset.t; C.page = 1; draw(); } }; $('rsmXl').onclick = excel;
    $('rsmTbl').onclick = e => { if (e.target.closest('.ads-info-wrap')) return; if (e.target.closest('[data-all]')) { C.dayAll = true; draw(); return; } const r = e.target.closest('tr.rsm-x'); if (!r) return; const s = r.dataset.sku, kb = e.detail === 0;
      if (s) C.openSku[C.openSku.has(s) ? 'delete' : 'add'](s); else { C.openDay = C.openDay === r.dataset.day ? null : r.dataset.day; C.dayAll = false; } draw();
      if (kb) { const x = [...$('rsmTbl').querySelectorAll('tr.rsm-x')].find(t => s ? t.dataset.sku === s : t.dataset.day === r.dataset.day); if (x) x.querySelector('button').focus(); } };   // กดด้วยคีย์บอร์ด: เคอร์เซอร์อยู่ที่เดิม
    $('rsmPgSize').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { C.size = Number(b.dataset.v); C.page = 1; draw(); } }; $('rsmPgBtns').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { C.page = Number(b.dataset.p); draw(); } };
    draw();
  }
  function show() {   // เปิดหน้า = เดือนนี้ถึงวันนี้ · ข้อมูลเกิน 5 นาทีโหลดใหม่
    if (!C.init) { C.init = true; init(); } const t = today(); ['rsmDate', 'rsmTo'].forEach(i => { $(i).min = MIN; $(i).max = t; });
    if (!C.from) { const a = t.slice(0, 8) + '01'; $('rsmDate').value = a; $('rsmTo').value = t; $('rsmDate')._applied = `${a}|${t}`; $('rsmDate').dispatchEvent(new Event('change', { bubbles: true })); return load(a, t); }
    if (!C.busy && Date.now() - C.got > 3e5 && $('rsmDate')._applied === `${C.from}|${C.to}`) return load(C.from, C.to);
  }
  window.WHRETSUM = { show };
})();
