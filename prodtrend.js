// prodtrend.js (2026-12-04) — แผง "แนวโน้มสินค้า" เปิดด้านขวาเมื่อกดแถวในตาราง Top 20 สินค้าเดี่ยว (หน้าภาพรวมช่องทาง) และจากหน้าปฏิทินการตลาด
//   ข้อมูล = RPC prod_trend (mv_sku_daily ชุดเดียวกับตาราง Top 20 → ยอด / จำนวนชิ้นตรงกัน) · ตัวกรอง Channel / Sub-channel ตามแถบบน
//   ใช้: window.prodTrend.open({ sku, from, to, ch, sub, chLabel })
(function () {
  const TM = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const pd = s => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const dL = s => { const d = pd(s); return `${d.getDate()} ${TM[d.getMonth()]}`; };
  const dLY = s => { const d = pd(s); return `${d.getDate()} ${TM[d.getMonth()]} ${String(d.getFullYear() + 543).slice(2)}`; };
  const mL = s => { const d = pd(s); return `${TM[d.getMonth()]} ${String(d.getFullYear() + 543).slice(2)}`; };
  const f = n => Math.round(+n || 0).toLocaleString('en-US');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const today = () => iso(new Date());
  const CH_C = { TikTok: 'var(--ch-tiktok)', Facebook: 'var(--ch-facebook)', Shopee: 'var(--ch-shopee)', Lazada: 'var(--ch-lazada)' };
  const chip = (a, b) => { if (!(b > 0)) return '<span class="ui-chip">ช่วงก่อนไม่มียอด</span>'; const p = (a - b) / b * 100; return `<span class="ui-chip ${Math.abs(p) < 3 ? '' : p > 0 ? 'up' : 'dn'}">${p >= 0 ? '▲' : '▼'}${Math.abs(p).toFixed(1)}%</span>`; };
  const tip = s => ` <span class="pr-i" data-tip="${esc(s)}">ⓘ</span>`;
  let seq = 0, ctx = null;

  function css() {
    if (document.getElementById('ptSt')) return;
    const st = document.createElement('style'); st.id = 'ptSt'; st.textContent = `
      #ptDrawer{position:fixed;inset:0;z-index:900;display:flex;justify-content:flex-end;background:rgba(10,14,20,.28)}
      #ptDrawer .pt{width:540px;max-width:94vw;height:100%;overflow:auto;background:var(--bg2);box-shadow:var(--sh);padding:22px 24px 28px;font-family:Sarabun,sans-serif;color:var(--text)}
      #ptDrawer .hd{display:flex;align-items:flex-start;gap:10px} #ptDrawer .hd h3{margin:0;font-size:19px;font-weight:700}
      #ptDrawer .code{font-size:13px;color:var(--text3)}
      #ptDrawer .note{font-size:12.5px;color:var(--warn,#b45309);margin-top:6px} #ptDrawer .sub{font-size:13px;color:var(--text3);margin-top:2px}
      #ptDrawer .x{margin-left:auto;border:0;background:var(--bg3);color:var(--text2);width:32px;height:32px;border-radius:8px;font-size:16px;cursor:pointer;flex:none}
      #ptDrawer .kp{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:16px 0 4px}
      #ptDrawer .kp > div{background:var(--bg3);border-radius:10px;padding:10px 12px;min-height:82px} #ptDrawer .kp small{display:block;font-size:12.5px;color:var(--text3)} #ptDrawer .kp b{display:block;font-size:21px;margin:2px 0 4px;font-variant-numeric:tabular-nums}
      #ptDrawer h4{font-size:14px;margin:20px 0 8px;font-weight:700} #ptDrawer .cv{height:220px;position:relative}
      #ptDrawer .rw{display:grid;grid-template-columns:1fr auto 64px;gap:10px;align-items:center;font-size:14px;padding:8px 2px;border-bottom:1px solid var(--border)}
      #ptDrawer .rw .n{text-align:right;font-variant-numeric:tabular-nums;font-weight:600} #ptDrawer .rw .s{text-align:right;color:var(--text3);font-variant-numeric:tabular-nums}
      #ptDrawer .dot{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:8px}
      #ptDrawer .ev{display:grid;grid-template-columns:62px 70px 1fr;gap:8px;align-items:center;font-size:14px;padding:8px 2px;border-bottom:1px solid var(--border)}
      #ptDrawer .ev small{color:var(--text3)} #ptDrawer .ev .h{font-weight:600}
      #ptDrawer .tg{font-size:12px;font-weight:700;border-radius:6px;padding:2px 7px;text-align:center;white-space:nowrap}
      #ptDrawer .tg.k{background:rgba(139,92,246,.15);color:#7c3aed} #ptDrawer .tg.l{background:rgba(244,63,94,.14);color:#e11d48} #ptDrawer .tg.e{background:rgba(245,158,11,.17);color:#b45309}
      body:not(.light-theme) #ptDrawer .tg.k{color:#c4b5fd} body:not(.light-theme) #ptDrawer .tg.l{color:#fda4af} body:not(.light-theme) #ptDrawer .tg.e{color:#fcd34d}
      #ptDrawer .none{font-size:13.5px;color:var(--text3);padding:6px 2px}
      #ptDrawer .sk{background:var(--bg3);border-radius:10px;animation:ptPulse 1.2s ease-in-out infinite} @keyframes ptPulse{50%{opacity:.55}}
      #ptDrawer .ft{margin-top:18px} #ptDrawer .ft button{border:1px solid var(--border);background:var(--bg3);color:var(--text);border-radius:8px;padding:7px 12px;font:inherit;font-size:13.5px;cursor:pointer}
      @media print{#ptDrawer{display:none!important}}`;
    document.head.appendChild(st);
  }
  function close() { document.getElementById('ptDrawer')?.remove(); document.removeEventListener('keydown', onKey); try { if (window.charts && charts.ptChart) { charts.ptChart.destroy(); delete charts.ptChart; } } catch (e) { } }
  function onKey(e) { if (e.key === 'Escape') close(); }
  function shell(o) {
    css(); close();
    const w = document.createElement('div'); w.id = 'ptDrawer';
    w.innerHTML = `<div class="pt" role="dialog" aria-modal="true" aria-label="แนวโน้มสินค้า">
      <div class="hd"><div><h3>${esc(typeof skuToName === 'function' ? skuToName(o.sku) : o.sku)}</h3><div class="code">${esc(o.sku)}</div>
        <div class="sub">${dLY(o.from)} – ${dLY(o.to)}${o.pfrom ? ` · เทียบ ${dLY(o.pfrom)} – ${dLY(o.pto)}` : ''} · ${esc(o.chLabel || 'ทุกช่องทาง')}</div></div>
        <button class="x" type="button" aria-label="ปิด">✕</button></div>
      <div id="ptBody"><div class="kp"><div class="sk"></div><div class="sk"></div><div class="sk"></div></div><div class="sk" style="height:220px;margin-top:20px"></div><div class="sk" style="height:180px;margin-top:20px"></div></div></div>`;
    document.body.appendChild(w);
    w.addEventListener('click', e => { if (e.target === w) close(); });
    w.querySelector('.x').onclick = close;
    document.addEventListener('keydown', onKey);
  }

  async function open(o) {
    if (!o || !o.sku || !o.from || !o.to) return;
    if (!o.pfrom && typeof getPrevPeriodRange === 'function') { const p = getPrevPeriodRange(o.from, o.to); if (p && p.from && (typeof SALES_DATA_START === 'undefined' || p.from >= SALES_DATA_START)) { o.pfrom = p.from; o.pto = p.to; } }
    ctx = o; const my = ++seq; window._ptEvP = 1; shell(o);
    let d;
    try { d = await Auth.rpc('prod_trend', { p_from: o.from, p_to: o.to, p_pfrom: o.pfrom || null, p_pto: o.pto || null, p_sku: o.sku, p_ch: o.ch || null, p_sub: o.sub || null }); }
    catch (e) { if (my === seq && document.getElementById('ptBody')) document.getElementById('ptBody').innerHTML = `<div class="none" style="padding:20px 0">โหลดข้อมูลไม่ได้: ${esc(e.message)}</div>`; return; }
    if (my !== seq || !document.getElementById('ptBody')) return;
    draw(o, d || {});
  }

  function draw(o, d) {
    const cur = d.cur || [], prev = d.prev || [];
    const sum = (a, k) => a.reduce((x, r) => x + (+r[k] || 0), 0);
    const rev = sum(cur, 'rev'), qty = sum(cur, 'qty'), prv = sum(prev, 'rev'), pq = sum(prev, 'qty');
    const hasPrev = !!o.pfrom, inc = o.to >= today();
    const incl = 'หักยกเลิก / คืนแล้ว · ยอดต่อสินค้าแบ่งตามราคาที่ลูกค้าจ่ายจริง (ของแถมได้ยอด 0) · ดูทุกช่องทาง = ไม่นับตัวแทน / Modern Trade';
    const kpi = `<div class="kp">
      <div><small>ยอดขาย${tip('ยอดขายของสินค้านี้ทุกตะกร้า ตามตัวกรอง Channel / Sub-channel แถบบน · ' + incl)}</small><b>${f(rev)}</b>${hasPrev ? chip(rev, prv) : ''}</div>
      <div><small>จำนวนชิ้น${tip('จำนวนชิ้นของสินค้านี้ รวมชิ้นที่เป็นของแถม · ' + (o.ch ? 'ตัวเลขเดียวกับตาราง Top 20 สินค้าเดี่ยว' : 'ไม่นับตัวแทน / Modern Trade'))}</small><b>${f(qty)}</b>${hasPrev ? chip(qty, pq) : ''}</div>
      <div><small>ราคาเฉลี่ยต่อชิ้น${tip('ยอดขาย ÷ จำนวนชิ้น · ดูทุกช่องทาง = ไม่นับตัวแทน / Modern Trade')}</small><b>${qty ? f(rev / qty) : '—'}</b>${hasPrev && qty && pq ? chip(rev / qty, prv / pq) : ''}</div></div>${inc ? '<div class="note">รวมวันนี้ที่ยังไม่จบวัน ตัวเลขและป้ายเทียบยังเปลี่ยนได้</div>' : ''}`;
    // กราฟ: ≤ 31 วัน = รายวัน · มากกว่า = รายเดือน (เส้นประ = ช่วงเทียบ เรียงคู่ตามลำดับ)
    const daily = cur.length <= 31;
    const grp = a => { if (daily) return a.map(r => [r.d, +r.rev || 0]); const m = new Map(); a.forEach(r => { const k = String(r.d).slice(0, 7); m.set(k, (m.get(k) || 0) + (+r.rev || 0)); }); return [...m].map(([k, v]) => [k + '-01', v]); };
    const C = grp(cur), P = grp(prev);
    const chartH = `<h4>ยอดขาย${daily ? 'รายวัน' : 'รายเดือน'}${tip((hasPrev ? 'เส้นทึบ = ช่วงที่เลือก · เส้นประ = ช่วงวันเดียวกันของเดือนก่อน' : 'ยังไม่มีช่วงก่อนให้เทียบ') + (inc ? ' · วันนี้ยังไม่จบวัน ตัวเลขยังขึ้นอีก' : ''))}</h4><div class="cv"><canvas id="ptChart"></canvas></div>`;
    const chs = d.ch || [], ct = chs.reduce((a, r) => a + (+r.rev || 0), 0);
    const chH = `<h4>สินค้านี้แยกช่องทาง (ช่วงเดียวกัน)${tip('ดูว่าสินค้าเดียวกันขายในแต่ละช่องทางเท่าไร · ไม่ขึ้นกับตัวกรอง Channel · ไม่นับตัวแทน / Modern Trade')}</h4>`
      + (chs.length ? chs.map(r => `<div class="rw"><span><span class="dot" style="background:${CH_C[r.ch] || 'var(--text3)'}"></span>${esc(r.ch)}</span><span class="n">${f(r.rev)}</span><span class="s">${ct ? (r.rev / ct * 100).toFixed(1) : '0.0'}%</span></div>`).join('') : '<div class="none">ไม่มียอดในช่วงนี้</div>');
    const td = today(), ev = [];
    (d.live || []).forEach(r => ev.push([r.d, '<span class="tg l">Live</span>', `แก้มบุ๋ม <small>· TikTok Presenter · ยอดทั้งไลฟ์ ${f(r.rev)}</small>`]));
    (d.kol || []).forEach(r => ev.push([r.d, '<span class="tg k">KOL</span>', `<span class="h">@${esc(r.h)}</span> <small>· ${esc(r.pf || '')}${r.t ? ' · ' + esc(r.t) : ''}${r.d > td ? ' · แผน' : r.pg ? ' · ' + esc(r.pg) : ''}</small>`]));
    (d.camp || []).forEach(r => ev.push([r.s, '<span class="tg e">แคมเปญ</span>', `${esc(r.n)} <small>· ${esc(r.ch || 'ทุกช่องทาง')} · ${dL(r.s)}${r.e !== r.s ? ' – ' + dL(r.e) : ''}</small>`]));
    ev.sort((a, b) => String(a[0]).localeCompare(String(b[0])));
    const EP = 10, ep = window._ptEvP || 1, epN = Math.ceil(ev.length / EP);
    const evPg = epN > 1 ? `<div style="display:flex;gap:6px;align-items:center;justify-content:flex-end;margin-top:8px;font-size:12.5px"><button type="button" class="btn btn-ghost" data-ep="${ep - 1}" ${ep <= 1 ? 'disabled' : ''}>‹ ก่อนหน้า</button><span style="color:var(--text3)">หน้า ${ep} / ${epN}</span><button type="button" class="btn btn-ghost" data-ep="${ep + 1}" ${ep >= epN ? 'disabled' : ''}>ถัดไป ›</button></div>` : '';
    const evH = `<h4>การตลาดที่เกี่ยวกับสินค้านี้${tip('KOL = งานที่ทีม KOL ผูกกับสินค้านี้ ตามวันโพสต์ (รวมงานตามแผน 30 วันหลังช่วงที่เลือก) · Live = วันที่มีไลฟ์ Presenter (ยอดทั้งไลฟ์ ไม่ใช่เฉพาะสินค้านี้) · แคมเปญ = ทีมเพิ่มเองในหน้าปฏิทินการตลาด')}</h4>`
      + (ev.length ? ev.slice((ep - 1) * EP, ep * EP).map(e => `<div class="ev"><span>${dL(e[0])}</span>${e[1]}<span>${e[2]}</span></div>`).join('') : '<div class="none">ไม่มี KOL / Live / แคมเปญในช่วงนี้</div>') + evPg;
    const ft = window.mktCalOpen && (!window.Auth || !Auth.canPage || Auth.canPage('mktcal')) && (typeof currentPage === 'undefined' || currentPage !== 'mktcal') ? `<div class="ft"><button type="button" id="ptCal">ดูในปฏิทินการตลาด</button></div>` : '';
    document.getElementById('ptBody').innerHTML = kpi + chartH + chH + evH + ft;
    document.querySelectorAll('#ptBody [data-ep]').forEach(x => x.onclick = () => { window._ptEvP = +x.dataset.ep; draw(o, d); });
    const b = document.getElementById('ptCal'); if (b) b.onclick = () => { close(); window.mktCalOpen(o.from, o.sku); };
    const light = document.body.classList.contains('light-theme'), col = light ? '#B8893A' : '#D4B072';
    const cur0 = { label: 'ยอดขาย', data: C.map(r => Math.round(r[1])), borderColor: col, backgroundColor: col, borderWidth: 2, pointRadius: C.length > 20 ? 0 : 3, tension: .35 };
    const ds = [cur0];
    if (hasPrev) {
      if (daily && typeof prevPairDates === 'function' && typeof prevLine === 'function') {   // เส้นประเดือนก่อนแบบเดียวกับกราฟรายวันหน้าอื่น (จับคู่วันที่เดียวกันของเดือนก่อน)
        const pm = {}; prev.forEach(r => { pm[String(r.d).slice(0, 10)] = +r.rev || 0; });
        const pairs = prevPairDates(C.map(r => String(r[0]).slice(0, 10)), o.from, o.to);
        ds.push(prevLine(cur0, pairs.map(p => p && p in pm ? Math.round(pm[p]) : null), pairs, 'ยอดขาย', false));
      } else ds.push({ label: 'ยอดขาย ' + (typeof PREV_TXT !== 'undefined' ? PREV_TXT : 'เดือนก่อน'), data: C.map((_, i) => P[i] ? Math.round(P[i][1]) : null), borderColor: col + '8C', backgroundColor: col + '8C', borderWidth: 1.3, borderDash: [3, 5], pointRadius: 0, tension: .35, _prev: true });
    }
    makeChart('ptChart', 'line', C.map(r => daily ? dL(r[0]) : mL(r[0])), ds);
  }

  window.prodTrend = { open, close };
})();
