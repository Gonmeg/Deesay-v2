// hublists.js — (2026-12-26) ตาราง Top 20 Promotion / Top 20 สินค้า ใช้ร่วมกันทุกหน้าภาพรวมช่องทาง (ภาพรวม Facebook / ภาพรวม TikTok)
//   ที่มา RPC promo_top · แก้ที่ไฟล์นี้ที่เดียวทุกหน้าเปลี่ยนตาม
//   const L = window.HubLists({ ch: 'TikTok', pre: 'th', color: '--ch-tiktok', state: S })
//   L.box('promo' | 'prod') = โครงตาราง · L.load(I) = โหลดและวาด (I.o = ช่วงที่เลือก · I.R = cmpRange · I.mNow / I.mPrev = ชื่อช่วง) · L.click(e, I) = เรียง / Export / กดแถว · โหลดหลัง sales.js เสมอ
(function () {
  'use strict';
  const { esc, pct1, chipS, signed } = window._ovKit, NOCHIP = '<span class="ui-chip">—</span>';
  const LISTS = { promo: { t: 'Top 20 Promotion', cols: [['', '#'], ['name', 'Promotion'], ['rev', 'ยอดขาย'], ['chg', 'ผลต่าง'], ['ord', 'ออเดอร์']] }, prod: { t: 'Top 20 สินค้า', cols: [['', '#'], ['name', 'สินค้า'], ['rev', 'ยอดขาย'], ['chg', 'ผลต่าง'], ['qty', 'ชิ้น']] } };
  const rng = (a, b) => a === b ? dLbl(a) : `${dLbl(a)} – ${dLbl(b)}`;
  const blank = (n, c) => Array.from({ length: n }, () => `<tr><td colspan="${c}">&nbsp;</td></tr>`).join('');

  function injectCss() {
    if (document.getElementById('hl-css')) return;
    const st = document.createElement('style'); st.id = 'hl-css';
    st.textContent = `
.fh-l{width:100%;border-collapse:collapse;table-layout:fixed;font-size:14px}
.fh-l th{padding:0 6px 10px;font-size:13px;font-weight:500;color:var(--text3);text-align:center;white-space:nowrap;background:none;border:0;border-bottom:1px solid var(--border)}
.fh-l td{height:66px;padding:0 6px;color:var(--text);text-align:center;background:none;border:0;border-bottom:1px solid var(--row-border,var(--border))}
.fh-l th:first-child,.fh-l td:first-child{padding-left:16px}.fh-l th:last-child,.fh-l td:last-child{padding-right:18px}.fh-l th:nth-child(2),.fh-l tbody td:nth-child(2){text-align:left}
.fh-l th button{border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer}.fh-l th button:hover,.fh-l th[aria-sort] button{color:var(--text)}
.fh-l tbody tr[data-k]{cursor:pointer}.fh-l tbody tr[data-k]:hover td{background:color-mix(in srgb,var(--bg3) 45%,transparent)}
.fh-l small{display:block;font-size:12px;line-height:1.35;font-weight:400;color:var(--text3)}.fh-l small.u{color:var(--good)}.fh-l small.d{color:var(--bad)}.fh-l .r{display:block;font-size:15px;line-height:1.3;font-weight:700}
.fh-nm{border:0;background:none;padding:0;font:inherit;font-weight:600;line-height:1.6;padding-top:1px;margin:-1px 0 -2px;color:var(--text);text-align:left;cursor:pointer;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;white-space:normal}
.fh-l small.fh-gf{line-height:1.6}.fh-gf{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fh-v{display:flex;justify-content:space-between;align-items:baseline;padding:0 6px}.fh-v b{font-size:15px}
.fh-b{display:block;position:relative;height:8px;margin:4px 6px 0;background:var(--bg3)}.fh-b i{position:absolute;left:0;top:0;bottom:0;background:var(--hl)}.fh-b u{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:var(--text)}
.fh-l tfoot td{height:58px;font-weight:700;border-bottom:0;border-top:2px solid var(--tot-line,var(--border))}.fh-l tfoot td:first-child{text-align:left;padding-left:24px}
.fh-lg{font-size:13px;color:var(--text3);display:flex;align-items:center;gap:6px 14px}.fh-lg i{display:inline-block;width:16px;height:8px;background:var(--hl);margin-right:6px}.fh-lg u{display:inline-block;width:2px;height:14px;background:var(--text);margin-right:7px;vertical-align:-2px}
@media (max-width:700px){.fh-l-w{overflow-x:auto}.fh-l{min-width:520px}}`;
    document.head.appendChild(st);
  }

  window.HubLists = function ({ ch, pre, color, state }) {
  injectCss();
  const S = state, $ = id => document.getElementById(pre + '-' + id), info = (id, h) => fbeInfoIcon(pre + '-i-' + id, h);
  S.promo = S.promo || { k: 'rev', d: -1 }; S.prod = S.prod || { k: 'rev', d: -1 };
  const listBox = k => `<section class="ov2-box" style="--hl:var(${color})" aria-label="${LISTS[k].t}"><div class="ov2-h ov2-th"><h2>${LISTS[k].t}${info('l' + k, k === 'promo'
    ? '<b>Promotion</b> คือชุดสินค้าที่ลูกค้าสั่งจริงในออเดอร์ · บรรทัดล่าง = ของแถมในชุด<br><b>แถบสี</b> ยอดขายช่วงนี้ · <b>ขีดตั้ง</b> ยอดของช่วงก่อนหน้า · <b>▲▼</b> อันดับที่เปลี่ยน · <b>ใหม่</b> = ไม่มียอดขายในช่วงที่เทียบ<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน<br><b>AOV</b> = ยอดขาย ÷ ออเดอร์ของชุดนั้น · ป้ายเทียบนับถึงวันที่ยอดเข้าครบ<br>กดแถวเพื่อดูแนวโน้ม'
    : '<b>ยอดขายรายสินค้า</b> ออเดอร์ที่มีสินค้า 1 รายการ = ยอดทั้งออเดอร์ · ออเดอร์ที่มีหลายรายการ = แบ่งยอดตามสัดส่วนราคาขายปกติของแต่ละรายการ ผลรวมทุกสินค้าเท่ากับยอดขายจริง<br><b>ของแถม</b>ในชุดนับยอดเป็น 0 แต่นับจำนวนชิ้น<br><b>แถบสี</b> ยอดขายช่วงนี้ · <b>ขีดตั้ง</b> ยอดของช่วงก่อนหน้า · <b>▲▼</b> อันดับที่เปลี่ยน · <b>ใหม่</b> = ไม่มียอดขายในช่วงที่เทียบ<br><b>ไม่รวม</b> ออเดอร์ที่ยกเลิก / คืน' + (ch === 'TikTok' ? ' และตัวอย่างฟรี (0 บาท)' : '') + ' · ป้ายเทียบนับถึงวันที่ยอดเข้าครบ<br>กดหัวคอลัมน์ "ชิ้น" = 20 อันดับตามจำนวนชิ้น · กดแถวเพื่อดูแนวโน้ม')}</h2>
    <div class="ov2-h"><span class="fh-lg" id="${pre}-lg-${k}"></span><button class="btn btn-ghost" type="button" data-hlx="${k}"><i class="ui-ic ic-dl"></i> Export</button></div></div>
    <div class="fh-l-w"><table class="fh-l" id="${pre}-${k}" data-no-sort data-no-page><colgroup><col style="width:58px"><col><col style="width:156px"><col style="width:88px"><col style="width:88px"></colgroup><thead></thead><tbody>${blank(20, 5)}</tbody><tfoot><tr><td colspan="5">&nbsp;</td></tr></tfoot></table></div></section>`;
  // ===== Top 20 =====
  // ชื่อชุด: ของที่ขายอยู่บรรทัดบน ของแถม (สถานะ GWP) อยู่บรรทัดล่าง · ชุดที่มีแต่ของแถม = แสดงเป็นของที่ขาย
  const isGift = k => typeof _giftSkus !== 'undefined' && _giftSkus && _giftSkus.has(k);
  const parts = k => k.split('+').map(p => { const m = p.trim().match(/^(.+?)x(\d+)$/i); return m ? { s: m[1].trim(), t: skuToName(m[1].trim()) + (m[2] > 1 ? '\u00a0×\u00a0' + m[2] : '') } : { s: p.trim(), t: p.trim() }; });
  const splitPromo = k => { const a = parts(k), g = a.filter(x => isGift(x.s)); return g.length === a.length ? [a, []] : [a.filter(x => !isGift(x.s)), g]; };
  const promoName = k => parts(k).map(x => x.t).join(' + ');
  const cache = {};
  function loadLists(I) {
    const { from, to, sub } = I.o, R = I.R, noPrev = !!(R.none || R.noPrev), key = [from, to, sub, noPrev ? '' : R.pf + '~' + R.pt + '~' + R.ct].join('|');
    if (I.lkey === key && I.D && cache[key] && Date.now() - cache[key].at < 10 * 60000) { ['promo', 'prod'].forEach(k => drawList(I, k)); return; }
    // เปลี่ยนช่วง: ล้างรายการเดิมก่อน ไม่ให้ตาราง / Export เป็นของช่วงเก่า
    if (I.lkey !== key) { I.D = null; ['promo', 'prod'].forEach(k => { I['x' + k] = null; $(k).tBodies[0].innerHTML = blank(20, 5); $(k).tFoot.innerHTML = '<tr><td colspan="5">&nbsp;</td></tr>'; }); }
    I.lkey = key;
    const q = (t, pv) => supaRpc('promo_top', { p_from: from, p_to: t, p_ch: ch, p_sub: sub || null, p_pfrom: pv ? R.pf : null, p_pto: pv ? R.pt : null }), cut = !noPrev && R.ct < to;
    if (!cache[key] || Date.now() - cache[key].at > 10 * 60000) {
      const c = cache[key] = { at: Date.now(), p: Promise.all([q(to, !noPrev && !cut), cut ? q(R.ct, true) : null]).then(([d, x]) => ({ ...d, cmp: x || null })) };
      c.p.catch(() => { if (cache[key] === c) delete cache[key]; });
    }
    cache[key].p.then(d => { if (I.lkey === key) { I.D = d; ['promo', 'prod'].forEach(k => drawList(I, k)); } }, e => { console.warn('promo_top', e); if (I.lkey === key && !I.D) ['promo', 'prod'].forEach(k => { $(k).tBodies[0].innerHTML = '<tr><td colspan="5" class="empty">โหลดข้อมูลไม่สำเร็จ</td></tr>'; $(k).tFoot.innerHTML = ''; }); });
  }
  // แถวของตาราง: v = ยอดเต็มช่วง · c / p = ยอดของช่วงที่เทียบ (ถึงวันที่ยอดเข้าครบ) กับเดือนก่อน · n / pn = อันดับ
  function listRows(I, k) {
    const D = I.D, src = k === 'promo' ? 'promo' : S.prod.k === 'qty' ? 'prod' : 'prod_rev', base = D[src] || [], cmp = D.cmp ? D.cmp[src] || [] : null;
    const byQty = src === 'prod';
    return base.map((x, i) => { const j = cmp ? cmp.findIndex(y => y.k === x.k) : i, c = cmp ? cmp[j] : x;
      const [a, g] = k === 'promo' ? splitPromo(x.k) : [[{ t: skuToName(x.k) + (isGift(x.k) ? ' (ของแถม)' : '') }], []];
      return { k: x.k, rk: i + 1, name: a.length > 3 ? a.slice(0, 2).map(y => y.t).join(' + ') + ` และอีก ${a.length - 2} รายการ` : a.map(y => y.t).join(' + '), full: a.map(y => y.t).join(' + '), gift: g.map(y => y.t.replace(/แถม(?=$|\u00a0)/, '')).join(', '), v: +x.rev || 0, q: k === 'promo' ? +x.ord || 0 : +x.qty || 0, c: c ? +c.rev || 0 : null, p: c && c.prev_rev != null ? +c.prev_rev : null, cq: c ? +c.qty || 0 : null, pq: c && c.prev_qty != null ? +c.prev_qty : null, n: c ? j + 1 : null, pn: c ? c.prev_rank || null : null, miss: !c,
        isNew: !!c && (byQty ? c.prev_qty == null : c.prev_rev == null) }; });
  }
  const chg = r => r.c == null || !(r.p > 0) || r.p < r.c * .1 ? null : (r.c - r.p) / r.p * 100;
  function drawList(I, k) {
    const T = $(k); if (!T || !I || !I.D) return;
    if (typeof giftSkusReady === 'function' && !giftSkusReady(() => drawList(I, k))) return;
    const q = S[k], cols = LISTS[k].cols, rows = listRows(I, k), noPrev = !!(I.R.none || I.R.noPrev), tot = +I.D.promo_total || 0;
    const val = { name: r => r.name, rev: r => r.v, chg: r => chg(r), ord: r => r.q, qty: r => r.q }[q.k];
    rows.sort((a, b) => { const x = val(a), y = val(b); if (x == null || y == null) return (x == null) - (y == null) || a.rk - b.rk; return (typeof x === 'string' ? x.localeCompare(y, 'th') : x - y) * q.d || a.rk - b.rk; });
    $('lg-' + k).innerHTML = `<span><i></i>${I.mNow}</span>${noPrev ? '' : `<span><u></u>${I.mPrev}</span>`}`;
    T.tHead.innerHTML = `<tr>${cols.map(([c, l]) => `<th${c && q.k === c ? ` aria-sort="${q.d > 0 ? 'ascending' : 'descending'}"` : ''}>${c ? `<button type="button" data-hls="${k}|${c}">${l} ${q.k === c ? (q.d > 0 ? '▲' : '▼') : '⇅'}</button>` : l}</th>`).join('')}</tr>`;
    const mx = Math.max(1, ...rows.map(r => Math.max(r.v, noPrev ? 0 : r.p || 0)));
    const mv = r => noPrev || r.miss ? '<small>—</small>' : r.isNew ? '<small>ใหม่</small>' : !r.pn || r.pn === r.n ? '<small>—</small>' : `<small class="${r.pn > r.n ? 'u' : 'd'}">${r.pn > r.n ? '▲' : '▼'}${Math.abs(r.pn - r.n)}</small>`;
    const chip = r => { if (noPrev || r.miss) return NOCHIP; if (r.isNew) return '<span class="ui-chip">ใหม่</span>'; const p = chg(r); return p == null ? NOCHIP : chipS(p, false, `${rng(I.R.cf, I.R.ct)}: ${fmt(r.c)} · ${I.mPrev} ${fmt(r.p)}`); };
    const sub = r => k === 'promo' ? (r.q ? 'AOV ' + fmt(r.v / r.q) : '—') : noPrev || r.pq == null || r.cq == null ? '—' : r.cq === r.pq ? '0' : signed(r.cq - r.pq);
    T.tBodies[0].innerHTML = rows.map(r => `<tr data-k="${esc(r.k)}"><td><b class="r">${r.rk}</b>${mv(r)}</td><td><button type="button" class="fh-nm" title="${esc(r.full)}">${esc(r.name)}</button>${k === 'promo' ? r.gift ? `<small class="fh-gf" title="${esc(r.gift)}">แถม ${esc(r.gift)}</small>` : '' : `<small>${esc(r.k)}</small>`}</td>
      <td><span class="fh-v"><b>${fmt(r.v)}</b><small>${pct1(tot ? r.v / tot : 0)}</small></span><span class="fh-b"><i style="width:${(Math.max(0, r.v) / mx * 100).toFixed(1)}%"></i>${!noPrev && r.p > 0 ? `<u style="left:${(r.p / mx * 100).toFixed(1)}%"></u>` : ''}</span></td><td>${chip(r)}</td><td><b>${fmt(r.q)}</b><small>${sub(r)}</small></td></tr>`).join('') || '<tr><td colspan="5" class="empty">ไม่มียอดขายในช่วงนี้</td></tr>';
    const sv = rows.reduce((s, r) => s + r.v, 0);
    T.tFoot.innerHTML = rows.length ? `<tr class="total"><td colspan="2">รวม ${rows.length} อันดับ</td><td><span class="fh-v"><b>${fmt(sv)}</b><small>${pct1(tot ? sv / tot : 0)}</small></span></td><td></td><td>${fmt(rows.reduce((s, r) => s + r.q, 0))}</td></tr>` : '';
    I['x' + k] = rows;
  }

  function exportX(I, k) {
    const rows = I['x' + k]; if (!rows) return; const n = v => v == null ? '' : Math.round(v), p1 = v => v == null ? '' : +v.toFixed(1), { from, to } = I.o;
    const out = [['อันดับ', k === 'promo' ? 'Promotion (SKU)' : 'SKU', 'ชื่อสินค้า', ...(k === 'promo' ? ['ของแถม'] : []), `ยอดขาย ${from} ถึง ${to}`, `ยอดขายถึง ${I.R.ct}`, `${I.mPrev} ${I.R.pf || ''} ถึง ${I.R.pt || ''}`, 'ผลต่าง %', k === 'promo' ? 'ออเดอร์' : 'จำนวนชิ้น', ...(k === 'promo' ? ['AOV'] : ['จำนวนชิ้น' + I.mPrev])]]
      .concat(rows.map(r => [r.rk, r.k, r.full, ...(k === 'promo' ? [r.gift] : []), n(r.v), n(r.c), n(r.p), p1(chg(r)), r.q, k === 'promo' ? n(r.q ? r.v / r.q : null) : n(r.pq)]));
    window.HubLists.save(out, ch.toLowerCase() + (k === 'promo' ? '_top20_promotion' : '_top20_products'));
  }
  // คืน true = จัดการแล้ว
  function click(e, I) {
    const x = e.target.closest('[data-hlx]'); if (x) { if (I) exportX(I, x.dataset.hlx); return true; }
    const s = e.target.closest('[data-hls]'); if (s) { const [k, c] = s.dataset.hls.split('|'), q = S[k]; S[k] = q.k === c ? { k: c, d: -q.d } : { k: c, d: c === 'name' ? 1 : -1 }; drawList(I, k); return true; }
    const r = e.target.closest('.fh-l tr[data-k]'); if (r && I) { const k = r.dataset.k; window._ptCtx = { from: I.o.from, to: I.o.to, ch, sub: I.o.sub }; r.closest('table').id === pre + '-promo' ? openPromoTrend(k, promoName(k)) : openProdTrend(k); return true; }
    return false;
  }
  return { box: listBox, load: loadLists, click };
  };
  // ไฟล์ Export (Excel · ไม่มีไลบรารี = CSV)
  window.HubLists.save = (out, file) => {
    if (window.XLSX) { try { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(out), 'Sheet1'); XLSX.writeFile(wb, file + '.xlsx'); return; } catch (e) { console.error('export', e); } }
    downloadCSV(out, file + '.csv');
  };
})();
