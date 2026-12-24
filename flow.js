// flow.js — (2026-12-25) หน้าเส้นทางซื้อซ้ำ (Facebook) แบบเลือกทีละสินค้า
//   ครั้งที่กลับมาซื้อ + ระยะเวลาจากการซื้อครั้งก่อน · ตารางสินค้าที่ซื้อครั้งก่อน (กดแถว) → สินค้าที่ซื้อครั้งถัดไป เทียบค่าเฉลี่ยทุกสินค้า
// ที่มา: fbOrders (ออเดอร์ Facebook ทั้งประวัติ ตัดเพจที่ไม่นับ / ยกเลิก / ตีกลับแล้ว — ensureFbOrders ใน dashboard.html) ไม่ดึงข้อมูลเพิ่ม
// 1 ครั้ง = ออเดอร์ถัดไปของลูกค้าคนเดิม (เบอร์โทรเดียวกัน) นับตามวันที่ของออเดอร์ถัดไป · ข้ามออเดอร์ที่มีแต่ของแถม (ยกเว้นเลือก "รวมของแถม")
// ใช้ตัวช่วย window._ovKit จาก sales.js — โหลดหลัง sales.js เสมอ
(function () {
  'use strict';
  const K = window._ovKit, { esc, pct1, chipS } = K;
  const $ = id => document.getElementById('fl-' + id), NXT = '--ch-facebook', SAME = '--purple', FEW = 30, NR = 10;
  const S = window._flowState = window._flowState || { q: '', gift: false, sel: null, pg: 1, per: NR, sort: { k: 'n', d: -1 }, more: false };
  const info = (id, h) => fbeInfoIcon('fl-i-' + id, h), dayN = s => Math.round(parseDateLocal(s) / 864e5);
  const dY = s => `${dLbl(s)} ${parseInt(s.slice(0, 4)) + 543}`;
  const GAP = [['ไม่เกิน 30 วัน', 30], ['31–60 วัน', 60], ['61–90 วัน', 90], ['91–180 วัน', 180], ['เกิน 180 วัน', 1e9]];

  function injectCss() {
    K.injectCss(); if (document.getElementById('fl-css')) return;
    const st = document.createElement('style'); st.id = 'fl-css';
    st.textContent = `
.fl [hidden]{display:none!important}.fl [data-fli]{display:contents}body:not(.light-theme) .fl-f input[type=checkbox]{color-scheme:dark}.fl-f{display:flex;align-items:center;gap:10px 14px;flex-wrap:wrap;padding:12px 24px;font-size:14px}.fl-f>b{font-weight:600;white-space:nowrap}.fl-f>input{flex:1;min-width:220px;padding:8px 12px}
.fl-f>span{display:inline-flex;align-items:center;gap:6px}.fl-f label input{margin:0}.fl-f label{display:inline-flex;align-items:center;gap:8px;white-space:nowrap;cursor:pointer}.fl-f label input{accent-color:var(--accent)}
.fl-top{display:grid;grid-template-columns:270px minmax(0,1fr)}.fl-l{padding:22px 24px;min-width:0}.fl-r{padding:22px 24px;min-width:0;border-left:1px solid var(--border)}
.fl-d{display:flex;align-items:center;gap:8px;font-size:13px;line-height:1.45;color:var(--text3);min-height:38px}
.fl-r h2{font-size:15px}.fl-g{display:flex;gap:3px;margin-top:12px}.fl-g>div{min-width:104px;text-align:center;font-size:13px;line-height:1.5;color:var(--text3)}
.fl-g i{display:flex;align-items:center;justify-content:center;height:36px;margin-bottom:8px;font-style:normal;font-size:15px;font-weight:700;color:var(--text);background:color-mix(in srgb,var(${NXT}) var(--s),var(--bg2))}
.fl-2{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:16px;align-items:stretch}
.fl-s{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 14px;padding:0 24px 12px;min-height:33px;font-size:13px;color:var(--text3)}.fl-lg{display:flex;flex-wrap:wrap;gap:4px 14px}
.fl-lg i{display:inline-block;width:12px;height:12px;margin-right:6px;vertical-align:-1px;background:var(--c)}.fl-lg u{display:inline-block;width:2px;height:14px;margin-right:7px;vertical-align:-2px;background:var(--text)}
.fl-t{width:100%;border-collapse:collapse;table-layout:fixed;font-size:14px}
.fl-t th{padding:0 6px 10px;font-size:13px;font-weight:500;color:var(--text3);text-align:center;white-space:nowrap;background:none;border:0;border-bottom:1px solid var(--border)}
.fl-t td{height:54px;padding:0 6px;color:var(--text);text-align:center;background:none;border:0;border-bottom:1px solid var(--row-border,var(--border))}
.fl-t th:first-child,.fl-t td:first-child{text-align:left;padding-left:24px}.fl-t th:last-child,.fl-t td:last-child{padding-right:24px}
.fl-t th button{border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer}.fl-t th button:hover,.fl-t th[aria-sort] button{color:var(--text)}
.fl-t tr[data-k]{cursor:pointer}.fl-t tr[data-k]:hover td{background:color-mix(in srgb,var(--bg3) 45%,transparent)}.fl-t tr.on td,.fl-t tr.on:hover td{background:color-mix(in srgb,var(--bg3) 75%,transparent)}.fl-t tr.on td:first-child{box-shadow:inset 3px 0 0 var(--text)}
body .fl .fl-t tr:not([data-k]):hover td{background:none}
.fl-nm{border:0;background:none;padding:0;max-width:100%;font:inherit;font-weight:600;line-height:1.6;color:var(--text);text-align:left;cursor:pointer}.fl-nm,.fl-n2{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fl-n2{font-weight:600;line-height:1.6}
.fl-b{display:flex;align-items:center;gap:10px}.fl-b>span{flex:1;position:relative;height:14px;background:var(--bg3)}.fl-b i{position:absolute;left:0;top:0;bottom:0;background:var(--c)}.fl-b u{position:absolute;top:-4px;bottom:-4px;width:2px;margin-left:-1px;background:var(--text)}.fl-b b{width:42px;text-align:right;font-weight:700}
.fl-pg{padding:0 24px 16px}.fl.sk .fl-pg{height:62px}.fl-t td.empty{padding:28px 24px}.fl .btn[disabled]{opacity:.45;pointer-events:none}.fl-few{margin-left:8px}@media (min-width:1101px){.fl-st{position:sticky;top:var(--fl-top,76px)}}.fl-mo{padding:14px 24px 16px}.fl.sk .ov2-big{color:var(--text3);opacity:.5}
@media (max-width:1100px){.fl-2,.fl-top{grid-template-columns:minmax(0,1fr)}.fl-r{border-left:0;border-top:1px solid var(--border)}}
@media (max-width:700px){.fl-g{flex-wrap:wrap}.fl-g>div{flex:1 1 30%!important}.fl-w{overflow-x:auto}.fl-w .fl-t{min-width:560px}}`;
    document.head.appendChild(st);
  }

  // สินค้าเลิกผลิต (ทุกสีของสินค้านั้นมีสถานะ Discontinued ในหน้าสินค้า & ราคา) — โหลดครั้งเดียว ไม่สำเร็จ = ไม่แสดงป้าย
  let OFF = null, offP = null;
  const loadOff = cb => offP = offP || fetch(`${window.SUPABASE_URL}/rest/v1/products?select=parent_sku,status&limit=1000`, { headers: { apikey: window.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + authJwt() } }).then(r => r.ok ? r.json() : Promise.reject(new Error(r.status)))
    .then(l => { const on = new Set(l.filter(p => p.status !== 'Discontinued').map(p => p.parent_sku)); OFF = new Set(l.map(p => p.parent_sku).filter(k => k && !on.has(k))); cb(); }).catch(e => { offP = null; console.warn('products status', e.message); });

  // ===== ลำดับออเดอร์ของลูกค้าแต่ละคน: ทำครั้งเดียวต่อชุดออเดอร์ =====
  let IX = null;
  const skus = s => [...new Set(String(s || '').split('+').map(p => { const m = p.trim().match(/^(.+?)x\d+$/i); return (m ? m[1] : p).trim(); }).filter(Boolean))];
  const isGift = s => !!(_giftSkus && _giftSkus.has(s));
  function index() {
    if (IX && IX.src === fbOrders && IX.n === fbOrders.length && IX.g === _giftSkus) return IX;
    const m = new Map(), dc = {}, dn = d => dc[d] = dc[d] || dayN(d); let min = '9999';
    fbOrders.forEach(r => { const p = r.phone || ''; if (p.length < 5 || !shouldIncludeRow(r)) return; const a = skus(r.sku_promotion); let c = m.get(p); if (!c) m.set(p, c = []); c.push({ d: r.date, id: String(r.order_id || ''), a, g: a.filter(s => !isGift(s)) }); if (r.date < min) min = r.date; });
    const pairs = { a: [], g: [] };   // a = รวมของแถม · g = ข้ามออเดอร์ที่มีเฉพาะของแถม · [สินค้าครั้งก่อน, สินค้าครั้งถัดไป, วันที่ครั้งถัดไป, จำนวนวัน, เบอร์]
    m.forEach((o, p) => { o.sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : x.id < y.id ? -1 : x.id > y.id ? 1 : 0); ['a', 'g'].forEach(f => { let q = null; o.forEach(x => { if (!x[f].length) return; if (q) pairs[f].push([q[f], x[f], x.d, dn(x.d) - dn(q.d), p]); q = x; }); }); });
    return IX = { src: fbOrders, n: fbOrders.length, g: _giftSkus, pairs, min };
  }
  // full = นับรายสินค้าด้วย · from: ครั้งที่กลับมาซื้อหลังซื้อสินค้านั้น · to: ครั้งที่ออเดอร์ถัดไปมีสินค้านั้น · tr: คู่สินค้า
  function stat(a, b, full) {
    const R = { n: 0, same: 0, gap: GAP.map(() => 0), from: new Map(), to: new Map(), tr: new Map() }, cu = new Set(), add = (m, k) => m.set(k, (m.get(k) || 0) + 1);
    index().pairs[S.gift ? 'a' : 'g'].forEach(([A, B, day, d, p]) => {
      if (day < a || day > b) return;
      R.n++; cu.add(p); if (A.some(s => B.includes(s))) R.same++; R.gap[GAP.findIndex(g => d <= g[1])]++;
      if (!full) return;
      A.forEach(s => { add(R.from, s); let t = R.tr.get(s); if (!t) R.tr.set(s, t = new Map()); B.forEach(k => add(t, k)); }); B.forEach(k => add(R.to, k));
    });
    R.cu = cu.size; return R;
  }

  const not = () => (S.gift ? '<b>รวม</b> ของแถม<br>' : '') + `<b>ไม่รวม</b> ${S.gift ? '' : 'ของแถม · '}ออเดอร์ที่ตีกลับ / คืน · เพจที่ไม่ใช่ยอดขาย Deesay (เช่น ตัวแทน / Modern Trade / เคลม / รีวิว / พนักงาน / เพจ Fasai)`;
  const TIP = {
    q: () => 'ค้นหาในตารางสินค้าที่ซื้อครั้งก่อน ไม่มีผลกับตัวเลขด้านบน',
    gift: () => '<b>ของแถม</b> คือสินค้าที่ตั้งสถานะของแถม (GWP) ในหน้าสินค้า &amp; ราคา ปกติไม่นับ เพราะลูกค้าไม่ได้เลือกซื้อเอง',
    n: () => `<b>1 ครั้ง</b> = ลูกค้าคนเดิม (หมายเลขโทรศัพท์เดียวกัน) สั่งซื้อครั้งถัดไป นับตามวันที่สั่งซื้อครั้งถัดไป<br>ลูกค้า 1 คนกลับมาซื้อได้หลายครั้ง<br>ประวัติเริ่ม ${dY(IX && IX.min < '9999' ? IX.min : '2025-11-17')} ลูกค้าที่ซื้อก่อนหน้านั้นไม่ถูกนับ ช่วงแรกของประวัติจึงต่ำกว่าความเป็นจริง และไม่แสดงผลเทียบ<br><b>รวม</b> Facebook และ LINE ของเพจขาย ไม่เห็นการซื้อทาง TikTok / Shopee / Lazada<br>${not()}`,
    gap: () => `จำนวนวันจากออเดอร์ก่อนหน้าถึงออเดอร์ถัดไปของลูกค้าคนเดิม แสดงเป็น % ของครั้งที่กลับมาซื้อในช่วงที่เลือก<br><b>ซื้อสินค้าเดิมซ้ำ</b> = ครั้งที่ออเดอร์ถัดไปมีสินค้าเหมือนออเดอร์ก่อนหน้าอย่างน้อย 1 รายการ ÷ ครั้งที่กลับมาซื้อ<br><b>รวม</b> ออเดอร์ถัดไปที่สั่งในวันเดียวกัน<br>${not()}`,
    a: () => `<b>กลับมาซื้อ</b> จำนวนครั้งที่ลูกค้าสั่งซื้อครั้งถัดไป หลังซื้อสินค้านั้น<br><b>ซื้อเดิมซ้ำ</b> = ครั้งที่ออเดอร์ถัดไปมีสินค้านั้นอีก ÷ กลับมาซื้อ<br><b>เลิกผลิต</b> เมื่อสินค้าหมด ลูกค้าจะซื้อเดิมซ้ำไม่ได้ สัดส่วนซื้อเดิมซ้ำจึงต่ำหรือเป็น 0%<br>ออเดอร์ที่มีหลายสินค้านับให้ทุกสินค้า ผลรวมทุกแถวจึงมากกว่าครั้งที่กลับมาซื้อทั้งหมด<br>${not()}<br>กดแถวเพื่อแสดงสินค้าที่ซื้อครั้งถัดไป`,
    b: () => `<b>สัดส่วน</b> = ครั้งที่ออเดอร์ถัดไปมีสินค้านั้น ÷ ครั้งที่กลับมาซื้อหลังซื้อสินค้าที่เลือก (คิดเฉพาะลูกค้าที่กลับมาซื้อ ไม่ใช่ลูกค้าทุกคนที่ซื้อสินค้านี้)<br><b>ค่าเฉลี่ยทุกสินค้า</b> = ครั้งที่ออเดอร์ถัดไปมีสินค้านั้น ÷ ครั้งที่กลับมาซื้อทั้งหมด (รวมสินค้าที่เลือกด้วย)<br><b>เทียบเฉลี่ย</b> = สัดส่วน − ค่าเฉลี่ย (จุด) ค่าบวก = ซื้อต่อจากสินค้าที่เลือกมากกว่าปกติ<br>ความยาวแถบเทียบกับค่าสูงสุดในตาราง · ออเดอร์ถัดไปมีได้หลายสินค้า ผลรวมจึงเกิน 100% ได้<br>${not()}`
  };
  const blank = (n, c) => Array.from({ length: n }, () => `<tr><td colspan="${c}">&nbsp;</td></tr>`).join('');

  function shell(root) {
    injectCss(); if (root.querySelector('.fl')) return;
    root.innerHTML = `<div class="ov2 fl sk">
      <section class="ov2-box fl-f" aria-label="ตัวกรอง"><b>สินค้า<span data-fli="q">${info('q', TIP.q())}</span></b><input type="text" class="ls-input" id="fl-q" placeholder="ค้นหาชื่อสินค้าหรือรหัส" aria-label="ค้นหาสินค้า" autocomplete="off" value="${esc(S.q)}"><span><label><input type="checkbox" id="fl-gift" ${S.gift ? 'checked' : ''}>รวมของแถม</label><span data-fli="gift">${info('gift', TIP.gift())}</span></span></section>
      <section class="ov2-box" aria-label="การกลับมาซื้อในช่วงที่เลือก"><div class="fl-top"><div class="fl-l"><span class="ov2-lb">ครั้งที่กลับมาซื้อ<span data-fli="n">${info('n', TIP.n())}</span></span><b class="ov2-big" id="fl-n">—</b><div class="fl-d" id="fl-nd">&nbsp;</div></div>
        <div class="fl-r"><div class="ov2-h"><h2>ระยะเวลาจากการซื้อครั้งก่อน<span data-fli="gap">${info('gap', TIP.gap())}</span></h2><span class="ov2-sm" id="fl-gs">&nbsp;</span></div><div class="fl-g" id="fl-g">${GAP.map(g => `<div style="flex:1"><i style="--s:0%">—</i>${g[0]}<br>&nbsp;</div>`).join('')}</div></div></div></section>
      <div class="fl-2"><section class="ov2-box"><div class="ov2-h ov2-th"><h2>สินค้าที่ซื้อครั้งก่อน<span data-fli="a">${info('a', TIP.a())}</span></h2><button type="button" class="btn btn-ghost" data-flx="a" disabled><i class="ui-ic ic-dl"></i> Export</button></div><div class="fl-s" id="fl-as">&nbsp;</div>
          <div class="fl-w"><table class="fl-t" id="fl-a" data-no-sort data-no-page><colgroup><col><col style="width:112px"><col style="width:124px"></colgroup><thead><tr><th>สินค้า</th><th>กลับมาซื้อ</th><th>ซื้อเดิมซ้ำ</th></tr></thead><tbody>${blank(NR, 3)}</tbody></table></div><div class="fl-pg" id="flowPager"></div></section>
        <section class="ov2-box" id="fl-bbox"><div class="fl-st"><div class="ov2-h ov2-th"><h2><span id="fl-bt">สินค้าที่ซื้อครั้งถัดไป</span><span data-fli="b">${info('b', TIP.b())}</span></h2><button type="button" class="btn btn-ghost" data-flx="b" disabled><i class="ui-ic ic-dl"></i> Export</button></div><div class="fl-s"><span id="fl-bs">&nbsp;</span><span class="fl-lg"><span><i style="--c:var(${SAME})"></i>สินค้าเดิม</span><span><i style="--c:var(${NXT})"></i>สินค้าอื่น</span><span><u></u>ค่าเฉลี่ยทุกสินค้า</span></span></div>
          <div class="fl-w"><table class="fl-t" id="fl-b" data-no-sort data-no-page><colgroup><col style="width:34%"><col><col style="width:70px"><col style="width:112px"></colgroup><thead><tr><th>สินค้า</th><th>สัดส่วนของครั้งที่กลับมาซื้อ</th><th>ครั้ง</th><th>เทียบเฉลี่ย</th></tr></thead><tbody>${blank(NR, 4)}</tbody></table></div><div class="fl-mo" id="fl-mo" hidden></div></div></section></div></div>`;
    if (root._flBound) return; root._flBound = true;
    const ready = () => root._fl && root._fl.now;
    let tm; root.addEventListener('input', e => { if (e.target.id !== 'fl-q') return; clearTimeout(tm); tm = setTimeout(() => { S.q = e.target.value.trim(); S.pg = 0; S.more = false; if (ready()) draw(root._fl); }, 200); });
    root.addEventListener('change', e => { if (e.target.id !== 'fl-gift') return; S.gift = e.target.checked; S.pg = 0; S.more = false; if (ready()) render(root._fl.o); });
    // คงตำแหน่งแป้นพิมพ์ไว้ที่ปุ่มเดิมหลังวาดใหม่
    root._flKeep = fn => { const a = document.activeElement, k = a && root.contains(a) && ['fls', 'flk', 'flmore'].find(x => a.dataset[x] !== undefined), v = k && a.dataset[k], pg = a && a.closest && a.closest('#flowPager'); fn(); if (document.activeElement !== document.body) return; const b = k ? [...root.querySelectorAll(`[data-${k}]`)].find(x => x.dataset[k] === v) : pg ? root.querySelector('#flowPager .btn-primary') : null; if (b) b.focus({ preventScroll: true }); };
    root.addEventListener('click', e => root._flKeep(() => {
      if (e.target.closest('.ads-info-wrap') || !ready()) return; const I = root._fl, t = s => e.target.closest(s); let x;
      if ((x = t('[data-flx]'))) return exportX(I, x.dataset.flx);
      if ((x = t('[data-fls]'))) { const k = x.dataset.fls; S.sort = { k, d: S.sort.k === k ? -S.sort.d : -1 }; S.pg = 1; return drawA(I); }
      if (t('[data-flmore]')) { S.more = !S.more; return drawB(I); }
      if ((x = t('tr[data-k]')) && (t('.fl-nm') || !dragSel(x))) { S.sel = x.dataset.k; S.more = false; drawA(I); drawB(I); if (innerWidth <= 1100) $('bbox').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    }));
  }

  const dragSel = tr => { const s = getSelection(); return !s.isCollapsed && s.anchorNode && tr.parentNode.contains(s.anchorNode); };   // กำลังลากเลือกข้อความในตาราง

  // ===== ตาราง =====
  const selfOf = (N, k) => (N.tr.get(k) && N.tr.get(k).get(k)) || 0;
  function rowsA(I) {
    const q = S.q.toLowerCase(), N = I.now, f = S.sort.k === 'n' ? x => x.n : x => x.n ? x.self / x.n : 0;
    return [...N.from].filter(([k]) => !q || k.toLowerCase().includes(q) || skuToName(k).toLowerCase().includes(q)).map(([k, n]) => ({ k, n, self: selfOf(N, k) })).sort((x, y) => (f(x) - f(y)) * S.sort.d || y.n - x.n || (x.k < y.k ? -1 : 1));
  }
  function draw(I) {   // เลือกสินค้าแรกเมื่อสินค้าที่เลือกไว้ไม่อยู่ในรายการ
    const r = rowsA(I); if (!r.some(x => x.k === S.sel)) { S.sel = r.length ? r[0].k : null; S.pg = 0; S.more = false; }
    if (!S.pg && r.length) S.pg = Math.floor(r.findIndex(x => x.k === S.sel) / S.per) + 1;
    drawA(I); drawB(I);
  }
  function drawA(I) {
    const rows = rowsA(I), pages = Math.max(1, Math.ceil(rows.length / S.per)), q = S.sort; S.pg = Math.min(Math.max(1, S.pg), pages);
    const th = (k, l) => `<th${q.k === k ? ` aria-sort="${q.d > 0 ? 'ascending' : 'descending'}"` : ''}><button type="button" data-fls="${k}">${l} ${q.k === k ? (q.d > 0 ? '▲' : '▼') : '⇅'}</button></th>`;
    $('as').textContent = `${fmt(rows.length)} รายการ`;
    $('a').tHead.innerHTML = `<tr><th>สินค้า</th>${th('n', 'กลับมาซื้อ')}${th('self', 'ซื้อเดิมซ้ำ')}</tr>`;
    $('a').tBodies[0].innerHTML = rows.slice((S.pg - 1) * S.per, S.pg * S.per).map(x => { const on = x.k === S.sel, nm = esc(skuToName(x.k));
      return `<tr data-k="${esc(x.k)}"${on ? ' class="on"' : ''}><td><button type="button" class="fl-nm" data-flk="${esc(x.k)}" aria-pressed="${on}" title="${nm}">${nm}${OFF && OFF.has(x.k) ? ' <span class="ui-chip">เลิกผลิต</span>' : ''}</button></td><td>${fmt(x.n)}</td><td>${(x.self / x.n * 100).toFixed(0)}%</td></tr>`; }).join('') || `<tr><td colspan="3" class="empty" style="text-align:center">${I.now.n ? 'ไม่พบสินค้าที่ค้นหา' : 'ไม่มีการกลับมาซื้อในช่วงนี้'}</td></tr>`;
    renderPagerHtml('flowPager', S.pg, pages, 'flowGo');
    if (pages <= 1) $p().innerHTML = rows.length > NR ? `<div style="display:flex;margin-top:14px;font-size:12px;">${pgSizeSelectHtml('')}</div>` : '';
    const se = $p().querySelector('select'); if (se) { se.removeAttribute('onchange'); se.value = String(S.per); se.onchange = () => { S.per = +se.value || NR; S.pg = 1; drawA(I); const n = $p().querySelector('select'); if (n) n.focus({ preventScroll: true }); }; }
  }
  const $p = () => document.getElementById('flowPager');
  window.flowGo = p => { const r = document.getElementById('flow-root'), I = r && r._fl; if (!I || !I.now) return; S.pg = p; r._flKeep(() => drawA(I)); };
  const nextOf = (I, k) => { const N = I.now, t = N.from.get(k) || 0; return [...(N.tr.get(k) || [])].map(([s, n]) => ({ k: s, n, p: n / t * 100, a: N.to.get(s) / N.n * 100 })).sort((x, y) => y.n - x.n || y.a - x.a || (x.k < y.k ? -1 : 1)); };
  function drawB(I) {
    const k = S.sel, m = $('mo'), all = k ? nextOf(I, k) : [], n = k ? I.now.from.get(k) : 0, l = S.more ? all : all.slice(0, NR), mx = Math.max(1, ...all.map(x => Math.max(x.p, x.a))) * 1.04;
    $('bt').textContent = 'สินค้าที่ซื้อครั้งถัดไป' + (k ? ': ' + skuToName(k) : ''); $('bs').innerHTML = k ? `กลับมาซื้อ ${fmt(n)} ครั้ง${n < FEW ? `<span class="ui-chip fl-few">ข้อมูลน้อยกว่า ${FEW} ครั้ง</span>` : ''}` : '&nbsp;';
    document.querySelectorAll('#flow-root [data-flx]').forEach(b => { b.disabled = !k; });
    $('b').tBodies[0].innerHTML = l.map(x => { const d = x.p - x.a, r = Math.round(d), nm = esc(skuToName(x.k));
      return `<tr><td><span class="fl-n2" title="${nm}">${nm}</span></td><td><span class="fl-b" title="ค่าเฉลี่ยทุกสินค้า ${x.a.toFixed(1)}%"><span><i style="--c:var(${x.k === k ? SAME : NXT});width:${(x.p / mx * 100).toFixed(1)}%"></i><u style="left:${(x.a / mx * 100).toFixed(1)}%"></u></span><b>${x.p.toFixed(0)}%</b></span></td><td>${fmt(x.n)}</td><td><span class="ui-chip">${r > 0 ? '+' : r < 0 ? '−' : ''}${Math.abs(r)} จุด</span></td></tr>`; }).join('') || `<tr><td colspan="4" class="empty" style="text-align:center">${I.now.n ? 'ไม่พบสินค้าที่ค้นหา' : 'ไม่มีการกลับมาซื้อในช่วงนี้'}</td></tr>`;
    m.hidden = all.length <= NR; m.innerHTML = m.hidden ? '' : `<button type="button" class="btn btn-ghost" data-flmore aria-expanded="${S.more}">${S.more ? 'แสดงน้อยลง' : `แสดงเพิ่ม ${all.length - NR} รายการ`}</button>`;
  }

  function exportX(I, w) {
    const p1 = v => +v.toFixed(1), N = I.now, HB = ['รหัสสินค้าครั้งก่อน', 'สินค้าครั้งก่อน', 'กลับมาซื้อ (ครั้ง)', 'รหัสสินค้าครั้งถัดไป', 'สินค้าครั้งถัดไป', 'ครั้ง', 'สัดส่วน %', 'ค่าเฉลี่ยทุกสินค้า %', 'เทียบเฉลี่ย (จุด)'];
    const pairs = k => nextOf(I, k).map(x => [k, skuToName(k), N.from.get(k), x.k, skuToName(x.k), x.n, p1(x.p), p1(x.a), p1(x.p - x.a)]), sheets = [], file = w === 'a' ? 'repurchase_products' : 'repurchase_next';
    if (w === 'a') {
      const R = rowsA(I); sheets.push(['สินค้า', [['รหัสสินค้า', 'สินค้า', 'กลับมาซื้อ (ครั้ง)', 'ซื้อเดิมซ้ำ (ครั้ง)', 'ซื้อเดิมซ้ำ %', ...[1, 2, 3].flatMap(i => [`ครั้งถัดไป อันดับ ${i} (ไม่นับสินค้าเดิม)`, `อันดับ ${i} %`])],
        ...R.map(x => { const t = nextOf(I, x.k).filter(y => y.k !== x.k); return [x.k, skuToName(x.k), x.n, x.self, p1(x.self / x.n * 100), ...[0, 1, 2].flatMap(i => t[i] ? [skuToName(t[i].k), p1(t[i].p)] : ['', ''])]; })]]);
      sheets.push(['คู่สินค้าทั้งหมด', [HB, ...R.flatMap(x => pairs(x.k))]]);
    } else sheets.push(['ครั้งถัดไป', [HB, ...(S.sel ? pairs(S.sel) : [])]]);
    if (window.XLSX) { try { const wb = XLSX.utils.book_new(); sheets.forEach(([n, d]) => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(d), n)); XLSX.writeFile(wb, file + '.xlsx'); return; } catch (e) { console.error('export', e); } }
    downloadCSV(sheets[0][1], file + '.csv');
  }

  // ===== หน้า · o = { root, from, to } =====
  function render(o) {
    shell(o.root);
    const { root, from, to } = o, I = root._fl = root._fl || {}; I.o = o;
    const one = from === to, monthly = !one && K.buckets(from, to).monthly, PW = !monthly && prevShiftN(from, to) === 1 ? 'เดือนก่อน' : 'ช่วงก่อน';
    const R = cmpRange(from, to, 'Facebook'), short = !R.none && !R.noPrev && R.pf < dayAdd(index().min, 180), noCmp = !!(R.none || R.noPrev || short),   // ประวัติก่อนช่วงเทียบสั้นกว่า 180 วัน = ครั้งที่กลับมาซื้อยังนับได้ไม่ครบ ไม่เทียบ
      N = I.now = stat(from, to, true), C = noCmp ? null : R.ct === to ? N : stat(R.cf, R.ct), P = noCmp ? null : stat(R.pf, R.pt);
    root.querySelector('.fl').classList.remove('sk'); root.querySelectorAll('[data-fli]').forEach(x => { x.innerHTML = info(x.dataset.fli, TIP[x.dataset.fli]()); });
    $('n').textContent = fmt(N.n);
    $('nd').innerHTML = noCmp ? `<span>${short ? 'ไม่เทียบ เพราะประวัติช่วงก่อนยังสั้น' : R.noPrev ? 'ไม่มีข้อมูล' + PW : 'รอข้อมูลเข้าครบ'}</span>` : `${!P.n || P.n < C.n * .1 ? '<span class="ui-chip">—</span>' : chipS((C.n - P.n) / P.n * 100, false, R.tip)}<span>${R.ct < to ? `ถึง ${dLbl(R.ct)} ${fmt(C.n)}<br>` : ''}${PW} ${fmt(P.n)}</span>`;
    $('gs').innerHTML = N.n ? `ลูกค้า ${fmt(N.cu)} คน · ซื้อสินค้าเดิมซ้ำ <b style="color:var(--text)">${pct1(N.same / N.n)}</b>${P && P.n ? ` (${PW} ${pct1(P.same / P.n)})` : ''}` : '&nbsp;';
    $('g').innerHTML = GAP.map((g, i) => `<div style="flex:${N.n ? Math.max(N.gap[i], N.n * .02) : 1} 1 0"><i style="--s:${N.n ? [20, 28, 36, 44, 52][i] : 0}%">${N.n ? (N.gap[i] / N.n * 100).toFixed(0) + '%' : '—'}</i>${g[0]}<br>${N.n ? fmt(N.gap[i]) + ' ครั้ง' : '&nbsp;'}</div>`).join('');
    draw(I); if (!OFF) loadOff(() => { if (I.now && currentPage === 'flow') root._flKeep(() => drawA(I)); });
  }
  window.FlowPage = { shell, render };
})();
