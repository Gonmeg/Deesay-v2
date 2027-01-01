// neverbought.js — (2026-12-25) หน้าลูกค้าที่ยังไม่ซื้อ (Facebook) แบบมีตารางสินค้า
//   ตารางสินค้า (ลูกค้าใน 90 วันเคยซื้อกี่ % / ยังไม่ซื้อกี่คน) → เลือกได้หลายสินค้า · กลุ่มตามวันที่ซื้อล่าสุด + สินค้าที่กลุ่มนี้เคยซื้อ · รายชื่อ + ไฟล์สำหรับ Facebook Ads
// ลูกค้า = ลูกค้า Facebook ทุกคนในประวัติ (ชุดเดียวกับหน้า CRM) · ไม่ขึ้นกับช่วงวันที่ · เลือกหลายสินค้า = ยังไม่เคยซื้อเลยทุกรายการที่เลือก
// ใช้ข้อมูลลูกค้าและตัวช่วยจาก crm.js (window.CrmPage.kit) — โหลดหลัง crm.js เสมอ
(function () {
  'use strict';
  const { esc, pct1 } = window._ovKit, C = window.CrmPage.kit;
  const $ = id => document.getElementById('nb-' + id), NEW = '--ch-facebook', NR = 10, DAY = 90;
  const S = window._nbState = window._nbState || { sel: [], q: '', band: 0, ps: { k: 'p', d: -1 }, pp: 1, pper: NR, ls: { k: 'rev', d: -1 }, pg: 1, per: NR, open: null };
  const info = (id, h) => fbeInfoIcon('nb-i-' + id, h), dayN = s => Math.round(parseDateLocal(s) / 864e5), dY = s => `${dLbl(s)} ${parseInt(s.slice(0, 4)) + 543}`;
  const BAND = [['ไม่เกิน 90 วัน', -1e9, 90], ['91–180 วัน', 91, 180], ['เกิน 180 วัน', 181, 1e9], ['ทั้งหมด', -1e9, 1e9]], inB = (c, b) => c.ago >= BAND[b][1] && c.ago <= BAND[b][2];
  const OFF = { Discontinued: 'เลิกผลิต', Inactive: 'หยุดขาย' };

  function injectCss() {
    C.injectCss(); if (document.getElementById('nb-css')) return;
    const st = document.createElement('style'); st.id = 'nb-css';
    st.textContent = `
.nb-2{display:grid;grid-template-columns:minmax(0,6fr) minmax(0,5fr);gap:16px;align-items:stretch}.nb .nb-q{flex:0 1 260px;min-width:160px;padding:7px 12px}
.cr .nb-p td{height:48px}.cr .nb-p tr[data-k]{cursor:pointer}body .cr.nb .nb-p tr[data-k]:hover td{background:color-mix(in srgb,var(--bg3) 45%,transparent)}body .cr.nb .nb-p tr.on td,body .cr.nb .nb-p tr.on:hover td{background:color-mix(in srgb,var(--bg3) 75%,transparent)}.nb-p tr.on td:first-child{box-shadow:inset 3px 0 0 var(--text)}
.nb-n{display:flex;align-items:center;gap:10px;min-width:0}.nb-n input{flex:none;margin:0;accent-color:var(--accent);cursor:pointer}body:not(.light-theme) .nb input[type=checkbox]{color-scheme:dark}
.nb-n button{min-width:0;border:0;background:none;padding:0;font:inherit;font-weight:600;line-height:1.6;color:var(--text);text-align:left;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nb-b{display:flex;align-items:center;gap:10px}.nb-b b{width:40px;text-align:right}.nb-v{flex:1;display:block;position:relative;height:12px;background:var(--bg3)}.nb-v i{position:absolute;left:0;top:0;bottom:0;background:var(${NEW})}
.nb-r{padding:22px 24px;min-width:0}.nb-r h3{display:flex;align-items:center;gap:6px;margin:20px 0 8px;font-size:15px;font-weight:700}.nb-r .ov2-lb{line-height:1.6}#nb-nl{display:-webkit-inline-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;vertical-align:bottom}.nb-g[aria-pressed="false"] i{opacity:.45}#nb-b:has([data-nbb="3"][aria-pressed="true"]) i{opacity:1}
.nb-g{display:grid;grid-template-columns:112px minmax(0,1fr) 104px;align-items:center;gap:12px;width:100%;min-height:40px;padding:6px 10px;border:0;background:none;font:inherit;font-size:14px;color:var(--text);text-align:left}
button.nb-g{cursor:pointer}button.nb-g:hover{background:color-mix(in srgb,var(--bg3) 45%,transparent)}button.nb-g[aria-pressed="true"]{box-shadow:inset 0 0 0 2px var(--text)}.nb-g b{text-align:right}
.nb-h .nb-g{grid-template-columns:172px minmax(0,1fr) 60px;min-height:34px;padding:4px 10px}.nb-h span.t{line-height:1.8;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#nb-had{min-height:170px}
.nb .btn[disabled]{opacity:.45;pointer-events:none}.nb .cr-t td.empty{padding:28px 24px;text-align:center}.nb.sk .cr-pg{height:62px}
@media (max-width:1100px){.nb-2{grid-template-columns:minmax(0,1fr)}}`;
    document.head.appendChild(st);
  }

  // สถานะสินค้า (หน้าสินค้า & ราคา): ของแถมไม่แสดง · เลิกผลิต / หยุดขาย แสดงเฉพาะตอนค้นหา หรือเลือกไว้
  let PS = null, psP = null;
  const statusReady = () => psP = psP || fetch(`${window.SUPABASE_URL}/rest/v1/products?select=parent_sku,status&limit=1000`, { headers: { apikey: window.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + authJwt() } })
    .then(r => r.ok ? r.json() : Promise.reject(new Error('โหลดรายการสินค้าไม่สำเร็จ (' + r.status + ')')))
    .then(l => { const m = new Map(); l.forEach(p => { if (!p.parent_sku) return; const o = m.get(p.parent_sku), s = p.status || ''; if (o === undefined || (OFF[o] && !OFF[s])) m.set(p.parent_sku, s); }); PS = m; }).catch(e => { psP = null; throw e; });

  const NOT = '<b>ไม่รวม</b> ออเดอร์ที่ตีกลับ / คืน และเพจที่ไม่ใช่ยอดขาย Deesay (เช่น ตัวแทน / Modern Trade / เคลม / รีวิว / พนักงาน / เพจ Fasai)';
  const first = () => { const m = _fbOrdersLoaded ? C.index().min : ''; return m && m < '9999' ? m : '2025-11-17'; };   // ออเดอร์ยังไม่ครบ = ยังไม่สร้างดัชนีลูกค้า
  const TIP = {
    p: () => `<b>ลูกค้าใน ${DAY} วันที่เคยซื้อ</b> = ลูกค้าที่เคยซื้อสินค้านั้น (นับทั้งประวัติ) ÷ ลูกค้า Facebook ทุกคนที่มีออเดอร์ภายใน ${DAY} วัน<br><b>ยังไม่ซื้อ (ลูกค้า 90 วัน)</b> = ลูกค้าที่มีออเดอร์ภายใน ${DAY} วัน แต่ไม่เคยซื้อสินค้านั้น<br>กดชื่อ = เลือกสินค้าเดียว · เลือกช่องหน้าชื่อ = เลือกหลายสินค้า<br><b>ไม่แสดง</b> ของแถม สินค้าเลิกผลิต / หยุดขาย และสินค้าที่ยังไม่เคยมีออเดอร์ทาง Facebook (แสดงเมื่อค้นหา ยกเว้นของแถม)<br>${NOT}`,
    n: () => `ลูกค้า Facebook (<b>รวม</b> LINE) ที่มีออเดอร์อย่างน้อย 1 ครั้ง แต่ไม่เคยซื้อสินค้าที่เลือก (เลือกหลายสินค้า = ไม่เคยซื้อเลยทุกรายการ)<br>ลูกค้า 1 คน = เบอร์โทร 1 เบอร์<br>ขนาด ชุด และรุ่นเดิมของสินค้า นับแยกเป็นคนละรายการ หากต้องการตัดลูกค้าที่เคยซื้อรุ่นอื่นออก ให้เลือกหลายรายการ<br>นับทั้งประวัติตั้งแต่ ${dY(first())} · <b>ไม่รวม</b> การซื้อก่อนหน้านั้น และการซื้อทาง TikTok / Shopee / Lazada<br>${NOT}`,
    b: () => 'แยกตามจำนวนวันนับจากซื้อครั้งล่าสุด (สินค้าใดก็ได้) ถึงวันนี้ · กดแถวเพื่อแสดงรายชื่อ',
    h: () => 'ลูกค้าในกลุ่มที่เลือกด้านบน: สินค้าที่เคยซื้อ นับทั้งประวัติ แสดง 5 อันดับแรก<br>% = ลูกค้าที่เคยซื้อสินค้านั้น ÷ ลูกค้าในกลุ่ม · ลูกค้า 1 คนซื้อได้หลายสินค้า ผลรวมจึงเกิน 100% ได้<br><b>ไม่รวม</b> ของแถม',
    l: () => `<b>ซื้อแล้ว</b> และ <b>ยอดซื้อสะสม</b> นับทุกออเดอร์ในประวัติ<br><b>ไฟล์สำหรับ Facebook Ads</b> = เบอร์โทรแบบ +66 อัปโหลดเป็น Custom Audience ใน Meta Ads ได้<br>ทั้ง 2 ไฟล์มีรายชื่อครบทุกคนในกลุ่มที่เลือก · กดชื่อเพื่อดูประวัติการซื้อ<br>${NOT}`
  };
  const blank = (n, c) => Array.from({ length: n }, () => `<tr><td colspan="${c}">&nbsp;</td></tr>`).join(''), tip = k => `<span data-nbi="${k}">${info(k, TIP[k]())}</span>`;

  function shell(root) {
    injectCss(); if (root.querySelector('.nb')) return;
    root.innerHTML = `<div class="ov2 cr nb sk"><div class="nb-2">
      <section class="ov2-box"><div class="ov2-h ov2-th"><h2>สินค้า${tip('p')}</h2><input type="text" class="ls-input nb-q" id="nb-q" placeholder="ค้นหาชื่อสินค้าหรือรหัส" aria-label="ค้นหาสินค้า" autocomplete="off" value="${esc(S.q)}"></div>
        <div class="cr-w"><table class="cr-t nb-p" id="nb-p" data-no-sort data-no-page><colgroup><col style="width:38%"><col><col style="width:188px"></colgroup><thead><tr><th>สินค้า</th><th>ลูกค้าใน ${DAY} วันที่เคยซื้อ</th><th>ยังไม่ซื้อ (ลูกค้า ${DAY} วัน)</th></tr></thead><tbody>${blank(NR, 3)}</tbody></table></div><div class="cr-pg" id="nbProdPager"></div></section>
      <section class="ov2-box nb-r"><span class="ov2-lb"><span id="nb-nl">ลูกค้าที่ยังไม่เคยซื้อ</span>${tip('n')}</span><b class="ov2-big" id="nb-n">—</b><span class="ov2-sm" id="nb-ns">&nbsp;</span>
        <h3>ซื้อล่าสุด${tip('b')}</h3><div id="nb-b">${BAND.map(b => `<div class="nb-g"><span>${b[0]}</span><span></span><b>—</b></div>`).join('')}</div><h3>สินค้าที่ลูกค้ากลุ่มนี้เคยซื้อ${tip('h')}</h3><div class="nb-h" id="nb-had"></div></section></div>
      <section class="ov2-box"><div class="ov2-h ov2-th"><h2><span id="nb-lt">รายชื่อลูกค้า</span>${tip('l')}<span class="ov2-sm" id="nb-ln" style="font-weight:400;margin-left:8px"></span></h2><div class="ov2-h"><button type="button" class="btn btn-ghost" data-nbx="ads" disabled><i class="ui-ic ic-dl"></i> ไฟล์สำหรับ Facebook Ads</button><button type="button" class="btn btn-ghost" data-nbx="list" disabled><i class="ui-ic ic-dl"></i> Export</button></div></div>
        <div class="cr-w"><table class="cr-t" id="nb-l" data-no-sort data-no-page><colgroup><col style="width:22%"><col style="width:14%"><col style="width:10%"><col style="width:28%"><col style="width:13%"><col style="width:13%"></colgroup><thead><tr><th>ชื่อลูกค้า</th><th>เบอร์โทร</th><th>ซื้อแล้ว</th><th>ซื้อล่าสุด</th><th>ยอดซื้อสะสม</th><th>ห่างจากวันนี้</th></tr></thead><tbody>${blank(NR, 6)}</tbody></table></div><div class="cr-pg" id="nbPager"></div></section></div>`;
    if (root._nbBound) return; root._nbBound = true;
    const ready = () => root._nb && root._nb.list;
    let tm; root.addEventListener('input', e => { if (e.target.id !== 'nb-q') return; clearTimeout(tm); tm = setTimeout(() => { S.q = e.target.value.trim(); S.pp = 1; if (ready()) drawP(root._nb); }, 200); });
    // คงตำแหน่งแป้นพิมพ์ไว้ที่ปุ่มเดิมหลังวาดใหม่
    root._nbKeep = fn => { const a = document.activeElement, k = a && root.contains(a) && ['nbk', 'nbc', 'nbb', 'nbps', 'nbls', 'nbn'].find(x => a.dataset[x] !== undefined), v = k && a.dataset[k], pg = a && a.closest && a.closest('.cr-pg'), tag = a && a.tagName; fn(); if (document.activeElement !== document.body) return; const b = k ? [...root.querySelectorAll(`[data-${k}]`)].find(x => x.dataset[k] === v) : pg ? document.getElementById(pg.id).querySelector(tag === 'SELECT' ? 'select' : '.btn-primary') : null; if (b) b.focus({ preventScroll: true }); };
    root.addEventListener('change', e => { const x = e.target; if (x.dataset.nbc === undefined || !ready()) return;
      const k = x.dataset.nbc; if (x.checked) S.sel.push(k); else if (S.sel.length > 1) S.sel = S.sel.filter(s => s !== k); else { x.checked = true; return; }   // ต้องมีอย่างน้อย 1 สินค้า
      root._nbKeep(() => pickP(root._nb)); });
    const drag = tr => { const s = getSelection(); return !s.isCollapsed && s.anchorNode && tr.parentNode.contains(s.anchorNode); };   // กำลังลากเลือกข้อความ เช่น คัดลอกเบอร์โทร
    root.addEventListener('click', e => { if (e.target.dataset.nbc !== undefined || e.target.closest('.ads-info-wrap') || !ready()) return; root._nbKeep(() => {
      const I = root._nb, t = s => e.target.closest(s); let x;
      if ((x = t('[data-nbx]'))) return exportX(I, x.dataset.nbx);
      if ((x = t('[data-nbps]'))) { const k = x.dataset.nbps; S.ps = { k, d: S.ps.k === k ? -S.ps.d : -1 }; S.pp = 1; return drawP(I); }
      if ((x = t('[data-nbls]'))) { const k = x.dataset.nbls; S.ls = { k, d: S.ls.k === k ? -S.ls.d : -1 }; S.pg = 1; S.open = null; return drawL(I); }
      if ((x = t('[data-nbb]'))) { S.band = +x.dataset.nbb; S.pg = 1; S.open = null; drawR(I); return drawL(I); }
      if ((x = t('tr[data-k]')) && e.detail && e.clientX < x.querySelector('button').getBoundingClientRect().left) return;   // กดพลาดข้างช่องเลือก ไม่ล้างรายการที่เลือกไว้
      if ((x = t('tr[data-k]')) && (t('button') || !drag(x))) { S.sel = [x.dataset.k]; return pickP(I); }
      if ((x = t('tr[data-c]')) && (t('.cr-nm') || !drag(x))) { S.open = S.open === x.dataset.c ? null : x.dataset.c; drawL(I); }
    }); });
  }
  const pickP = I => { S.pg = 1; S.open = null; calc(I); drawP(I); drawR(I); drawL(I); };

  // ===== คำนวณ =====
  const up = s => s.toUpperCase();
  function calc(I) { const u = S.sel.map(up); I.list = I.all.filter(c => !u.some(s => c.sk.has(s))); I.nb = BAND.map((_, b) => I.list.filter(c => inB(c, b))); }
  function prods(I) {
    const q = S.q.toLowerCase(), f = S.ps.k === 'p' ? x => x.a : x => I.act - x.a;
    return [...PS].filter(([k, s]) => s !== 'GWP' && !C.isGift(k) && (q ? k.toLowerCase().includes(q) || skuToName(k).toLowerCase().includes(q) : (!OFF[s] && I.any.has(up(k))) || S.sel.includes(k))).map(([k, s]) => ({ k, off: OFF[s], a: I.buy.get(up(k)) || 0 })).sort((x, y) => (f(x) - f(y)) * S.ps.d || skuToName(x.k).localeCompare(skuToName(y.k), 'th'));
  }
  const sortTh = (cur, at, k, l) => `<th${cur.k === k ? ` aria-sort="${cur.d > 0 ? 'ascending' : 'descending'}"` : ''}><button type="button" data-${at}="${k}">${l} ${cur.k === k ? (cur.d > 0 ? '▲' : '▼') : '⇅'}</button></th>`;
  function pager(id, go, pg, pages, n, per, set) {
    const el = document.getElementById(id); renderPagerHtml(id, pg, pages, go);
    if (pages <= 1) el.innerHTML = n > NR ? `<div style="display:flex;margin-top:14px;font-size:12px;">${pgSizeSelectHtml('')}</div>` : '';
    const se = el.querySelector('select'); if (se) { se.removeAttribute('onchange'); se.value = String(per); se.onchange = () => root()._nbKeep(() => set(+se.value || NR)); }
  }
  const root = () => document.getElementById('nb-root'), cur = () => { const r = root(); return r && r._nb && r._nb.list ? r._nb : null; };
  window.nbProdGo = p => { const I = cur(); if (I) { S.pp = p; root()._nbKeep(() => drawP(I)); } };
  window.nbGo = p => { const I = cur(); if (I) { S.pg = p; S.open = null; root()._nbKeep(() => drawL(I)); } };

  function drawP(I) {
    const l = prods(I), pages = Math.max(1, Math.ceil(l.length / S.pper)); S.pp = Math.min(Math.max(1, S.pp), pages);
    $('p').tHead.innerHTML = `<tr><th>สินค้า</th>${sortTh(S.ps, 'nbps', 'p', `ลูกค้าใน ${DAY} วันที่เคยซื้อ`)}${sortTh(S.ps, 'nbps', 'n', `ยังไม่ซื้อ (ลูกค้า ${DAY} วัน)`)}</tr>`;
    $('p').tBodies[0].innerHTML = l.slice((S.pp - 1) * S.pper, S.pp * S.pper).map(x => { const on = S.sel.includes(x.k), nm = esc(skuToName(x.k)), p = I.act ? x.a / I.act * 100 : 0;
      return `<tr data-k="${esc(x.k)}"${on ? ' class="on"' : ''}><td><span class="nb-n"><input type="checkbox" data-nbc="${esc(x.k)}" ${on ? 'checked' : ''} aria-label="เลือก ${nm}"><button type="button" data-nbk="${esc(x.k)}" title="${nm}">${nm}</button>${x.off ? `<span class="ui-chip">${x.off}</span>` : ''}</span></td><td><span class="nb-b"><span class="nb-v"><i style="width:${p.toFixed(1)}%"></i></span><b>${p.toFixed(0)}%</b></span></td><td>${fmt(I.act - x.a)}</td></tr>`; }).join('') || '<tr><td colspan="3" class="empty">ไม่พบสินค้าที่ค้นหา</td></tr>';
    pager('nbProdPager', 'nbProdGo', S.pp, pages, l.length, S.pper, v => { S.pper = v; S.pp = 1; drawP(I); });
  }
  function drawR(I) {
    const L = I.list, n = L.length, nm = S.sel.map(skuToName), mx = Math.max(1, ...I.nb.slice(0, 3).map(x => x.length)), G = I.nb[S.band];
    $('nl').textContent = 'ลูกค้าที่ยังไม่เคยซื้อ ' + (nm.length > 3 ? `${nm.slice(0, 3).join(' / ')} และอีก ${nm.length - 3} รายการ` : nm.join(' / '));
    $('nl').title = nm.join(' / '); $('n').textContent = fmt(n); $('ns').textContent = I.all.length ? `${pct1(n / I.all.length)} ของลูกค้า Facebook ${fmt(I.all.length)} คน${n ? ` · ยอดซื้อสะสมเฉลี่ย ${fmt(L.reduce((a, c) => a + c.rev, 0) / n)}` : ''}` : '';
    $('b').innerHTML = BAND.map((b, i) => `<button type="button" class="nb-g" data-nbb="${i}" aria-pressed="${S.band === i}"><span>${b[0]}</span>${i < 3 ? `<span class="nb-v"><i style="width:${(I.nb[i].length / mx * 100).toFixed(1)}%"></i></span>` : '<span></span>'}<b>${fmt(I.nb[i].length)} คน</b></button>`).join('');
    const m = new Map(); G.forEach(c => c.sk.forEach(s => m.set(s, (m.get(s) || 0) + 1)));
    const h = [...m].map(([s, k]) => [I.key.get(s) || s, k]).filter(([s]) => !C.isGift(s) && PS.get(s) !== 'GWP').sort((x, y) => y[1] - x[1]).slice(0, 5);
    $('had').innerHTML = h.map(([s, k]) => `<div class="nb-g"><span class="t" title="${esc(skuToName(s))}">${esc(skuToName(s))}</span><span class="nb-v"><i style="width:${(k / G.length * 100).toFixed(1)}%"></i></span><b title="${fmt(k)} คน">${(k / G.length * 100).toFixed(0)}%</b></div>`).join('') || '<div class="nb-g"><span>—</span></div>';
  }
  function drawL(I) {
    const f = { n: c => c.n, rev: c => c.rev, ago: c => c.ago, nm: c => c.nm }[S.ls.k], d = S.ls.d, rows = I.rows = [...I.nb[S.band]].sort((x, y) => { const p = f(x), q = f(y); return (typeof p === 'string' ? p.localeCompare(q, 'th') : p - q) * d || y.rev - x.rev || (x.p < y.p ? -1 : 1); });
    const pages = Math.max(1, Math.ceil(rows.length / S.per)), off = ((S.pg = Math.min(Math.max(1, S.pg), pages)) - 1) * S.per;
    $('lt').textContent = 'รายชื่อลูกค้า: ' + (S.band === 3 ? 'ทั้งหมด' : 'ซื้อล่าสุด' + (S.band ? ' ' : '') + BAND[S.band][0]); $('ln').textContent = fmt(rows.length) + ' คน';
    root().querySelectorAll('[data-nbx]').forEach(b => { b.disabled = !rows.length; });
    const T = $('l'), H = (k, l) => sortTh(S.ls, 'nbls', k, l);
    T.tHead.innerHTML = `<tr>${H('nm', 'ชื่อลูกค้า')}<th>เบอร์โทร</th>${H('n', 'ซื้อแล้ว')}<th>ซื้อล่าสุด</th>${H('rev', 'ยอดซื้อสะสม')}${H('ago', 'ห่างจากวันนี้')}</tr>`;
    T.tBodies[0].innerHTML = rows.slice(off, off + S.per).map(c => { const op = S.open === c.p, it = C.itemTxt(c.o[c.o.length - 1]);
      return `<tr data-c="${esc(c.p)}" data-p${op ? ' class="on"' : ''}><td><button type="button" class="cr-nm" data-nbn="${esc(c.p)}" aria-expanded="${op}"><i>›</i><span>${esc(c.nm || 'ไม่ระบุชื่อ')}</span></button></td><td>${esc(c.p)}</td><td>${fmt(c.n)} ครั้ง</td><td><span class="cr-it" title="${esc(it)}">${esc(it)}</span><small>${dY(c.last)}</small></td><td><b>${fmt(c.rev)}</b></td><td>${fmt(c.ago)} วัน</td></tr>` + (op ? C.histRow(c, 6) : ''); }).join('') || '<tr><td colspan="6" class="empty">ไม่มีลูกค้าในกลุ่มนี้</td></tr>';
    pager('nbPager', 'nbGo', S.pg, pages, rows.length, S.per, v => { S.per = v; S.pg = 1; S.open = null; drawL(I); });
  }

  function exportX(I, w) {
    const e164 = p => { const x = String(p || '').replace(/\D/g, ''); return !x ? '' : '+' + (x.startsWith('66') ? x : '66' + x.replace(/^0/, '')); };
    const ads = w === 'ads', prod = S.sel.map(skuToName).join('+').replace(/[\\/:*?"<>|]/g, '').slice(0, 80), file = `ลูกค้ายังไม่ซื้อ_${prod}_${BAND[S.band][0].replace(/\s/g, '')}${ads ? '_FacebookAds' : ''}`;
    const out = [[...(ads ? ['phone (สำหรับ Facebook)'] : []), 'เบอร์โทร', 'ชื่อลูกค้า', 'จำนวนออเดอร์ (ทั้งหมด)', 'ยอดซื้อสะสม', 'ซื้อล่าสุด', ...(ads ? [] : ['ห่างจากวันนี้ (วัน)', 'สินค้าที่ซื้อล่าสุด'])]]
      .concat(I.rows.map(c => [...(ads ? [e164(c.p)] : []), c.p, c.nm, c.n, Math.round(c.rev), c.last, ...(ads ? [] : [c.ago, C.itemTxt(c.o[c.o.length - 1])])]));
    if (!ads && window.XLSX) { try { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(out), 'Sheet1'); XLSX.writeFile(wb, file + '.xlsx'); return; } catch (e) { console.error('export', e); } }
    downloadCSV(out, file + '.csv');
  }

  // ===== หน้า =====
  function render(r) {
    shell(r); const I = r._nb = r._nb || {}, ix = C.index(), td = dayN(fmtDateISO(new Date()));
    I.all = ix.list; I.buy = new Map(); I.any = new Set(); I.act = 0; I.key = new Map([...PS.keys()].map(k => [up(k), k]));
    I.all.forEach(c => { c.sk.forEach(s => I.any.add(s)); c.ago = Math.max(0, td - dayN(c.last)); if (c.ago > DAY) return; I.act++; c.sk.forEach(s => I.buy.set(s, (I.buy.get(s) || 0) + 1)); });
    S.sel = S.sel.filter(k => PS.has(k)); if (!S.sel.length) { const q = S.q; S.q = ''; const l = prods(I); S.q = q; if (l.length) S.sel = [l[0].k]; }
    r.querySelector('.nb').classList.remove('sk'); r.querySelectorAll('[data-nbi]').forEach(x => { x.innerHTML = info(x.dataset.nbi, TIP[x.dataset.nbi]()); });
    calc(I); drawP(I); drawR(I); drawL(I);
  }
  window.NbPage = { shell, render, statusReady };
})();
