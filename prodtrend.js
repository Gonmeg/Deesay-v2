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
      #ptDrawer .eb{font-size:12.5px;font-weight:700;color:var(--accent);letter-spacing:.2px}
      #ptDrawer .bq{font-size:13px;font-weight:500;color:var(--text3);margin-left:4px}
      #ptDrawer .bx{margin:10px 0 8px;background:var(--bg3);border-radius:10px;padding:4px 14px}
      #ptDrawer .br{display:grid;grid-template-columns:1fr auto 40px;gap:10px;align-items:center;padding:8px 0;font-size:15px;font-weight:600}
      #ptDrawer .br + .br{border-top:1px solid var(--border)} #ptDrawer .br small{font-size:12px;font-weight:400;color:var(--text3)}
      #ptDrawer .br b{text-align:right;color:var(--accent);font-variant-numeric:tabular-nums} #ptDrawer .br.free .bn,#ptDrawer .br.free b{color:var(--text2);font-weight:500}
      #ptDrawer .bf{font-size:11.5px;font-weight:600;color:var(--text3);border:1px solid var(--border);border-radius:5px;padding:0 5px;margin-left:4px}
      #ptDrawer .bt{line-height:1.45;margin-top:3px} #ptDrawer .bt .bi{white-space:nowrap} #ptDrawer .bt em{font-style:normal;color:var(--accent);margin-left:3px}
      #ptDrawer .bt i{font-style:normal;font-weight:400;color:var(--text3);margin:0 7px} #ptDrawer .bt .free{font-weight:500;color:var(--text2)} #ptDrawer .bt .free em{color:var(--text3)}
      #ptDrawer .its{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 6px}
      #ptDrawer .it{display:inline-flex;align-items:center;gap:7px;background:var(--bg3);border-radius:9px;padding:5px 10px 5px 5px;font-size:14.5px;font-weight:600;line-height:1.25}
      #ptDrawer .it b{display:inline-grid;place-items:center;min-width:28px;height:24px;padding:0 5px;border-radius:6px;background:var(--accent);color:var(--bg2);font-size:12.5px;font-weight:700;font-variant-numeric:tabular-nums}
      #ptDrawer .it small{font-size:11.5px;font-weight:400;color:var(--text3)}
      #ptDrawer .it.free b{background:var(--text3)}
      #ptDrawer .h4r{display:flex;align-items:center;gap:10px;margin:20px 0 8px} #ptDrawer .h4r h4{margin:0}
      #ptDrawer .sg{margin-left:auto;display:inline-flex;background:var(--bg3);border-radius:8px;padding:2px}
      #ptDrawer .sg button{border:0;background:transparent;color:var(--text3);font:inherit;font-size:12.5px;padding:4px 11px;border-radius:6px;cursor:pointer}
      #ptDrawer .sg button.on{background:var(--bg2);color:var(--text);font-weight:700;box-shadow:0 1px 2px rgba(0,0,0,.12)}
      #ptDrawer .rw .pc{font-size:15px}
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
  const isP = o => o.kind === 'promo';
  const title = o => o.name || (isP(o) ? o.key : (typeof skuToName === 'function' ? skuToName(o.sku) : o.sku));
  const nmS = k => typeof skuToName === 'function' ? skuToName(k) : k;
  // ตะกร้า "FACEBRx1+FREECHx1+NDSPx2" → [[sku, จำนวน]] เรียงจำนวนมาก → น้อย (ของแถมไว้ท้าย)
  const isFree = k => /แถม/.test(nmS(k)) || /^FREE/i.test(k);
  const items = key => String(key).split('+').map(p => { const m = p.trim().match(/^(.+?)x(\d+)$/i); return m ? [m[1].trim(), +m[2]] : [p.trim(), 1]; })
    .sort((a, b) => (isFree(a[0]) - isFree(b[0])) || b[1] - a[1]);
  const headP = o => { const it = items(o.key), q = it.reduce((x, r) => x + r[1], 0);
    return `<h3>ตะกร้า Promotion <span class="bq">${it.length} รายการ · ${q} ชิ้น</span></h3>`
      + `<div class="bx">${it.map(([k, n]) => `<div class="br${isFree(k) ? ' free' : ''}"><span class="bn">${esc(nmS(k))}${isFree(k) && !/แถม/.test(nmS(k)) ? ' <span class="bf">ของแถม</span>' : ''}</span><small>${esc(k)}</small><b>×${n}</b></div>`).join('')}</div>`; };
  function shell(o) {
    css(); close();
    const w = document.createElement('div'); w.id = 'ptDrawer';
    w.innerHTML = `<div class="pt" role="dialog" aria-modal="true" aria-label="${isP(o) ? 'แนวโน้มตะกร้า' : 'แนวโน้มสินค้า'}">
      <div class="hd"><div style="flex:1;min-width:0">${isP(o) ? headP(o) : `<h3>${esc(title(o))}</h3><div class="code">${esc(o.sku)}</div>`}
        <div class="sub">${dLY(o.from)} – ${dLY(o.to)}${o.pfrom ? ` · เทียบ ${dLY(o.pfrom)} – ${dLY(o.pto)}` : ''} · ${esc(o.chLabel || 'ทุกช่องทาง')}</div></div>
        <button class="x" type="button" aria-label="ปิด">✕</button></div>
      <div id="ptBody"><div class="kp"><div class="sk"></div><div class="sk"></div><div class="sk"></div></div><div class="sk" style="height:220px;margin-top:20px"></div><div class="sk" style="height:180px;margin-top:20px"></div></div></div>`;
    document.body.appendChild(w);
    w.addEventListener('click', e => { if (e.target === w) close(); });
    w.querySelector('.x').onclick = close;
    document.addEventListener('keydown', onKey);
  }

  // o = { kind: 'prod' (ค่าเริ่ม) | 'promo', sku | key, name, from, to, ch, sub, chLabel }
  async function open(o) {
    if (!o || !(o.sku || o.key) || !o.from || !o.to) return;
    // ช่วงที่เลือกเกินวันนี้ = เทียบเฉพาะวันที่ผ่านมาแล้ว (1–4 ธ.ค. เทียบ 1–4 พ.ย.)
    if (!o.pfrom && typeof getPrevPeriodRange === 'function') { const p = getPrevPeriodRange(o.from, o.to > today() && o.from <= today() ? today() : o.to); if (p && p.from && (typeof SALES_DATA_START === 'undefined' || p.from >= SALES_DATA_START)) { o.pfrom = p.from; o.pto = p.to; } }
    ctx = o; const my = ++seq; window._ptEvP = 1; window._ptM = 'rev'; shell(o);
    let d;
    const base = { p_from: o.from, p_to: o.to, p_pfrom: o.pfrom || null, p_pto: o.pto || null, p_ch: o.ch || null, p_sub: o.sub || null };
    try { d = isP(o) ? await Auth.rpc('promo_trend', { ...base, p_key: o.key }) : await Auth.rpc('prod_trend', { ...base, p_sku: o.sku }); }
    catch (e) { if (my === seq && document.getElementById('ptBody')) document.getElementById('ptBody').innerHTML = `<div class="none" style="padding:20px 0">โหลดข้อมูลไม่ได้: ${esc(e.message)}</div>`; return; }
    if (my !== seq || !document.getElementById('ptBody')) return;
    draw(o, d || {});
  }

  function draw(o, d) {
    const P_ = isP(o), td0 = today(), cur = (d.cur || []).filter(r => String(r.d).slice(0, 10) <= td0), prev = d.prev || [];   // ไม่แสดงวันที่ยังมาไม่ถึง
    const sum = (a, k) => a.reduce((x, r) => x + (+r[k] || 0), 0);
    const rev = sum(cur, 'rev'), prv = sum(prev, 'rev'), n = sum(cur, P_ ? 'ord' : 'qty'), pn = sum(prev, P_ ? 'ord' : 'qty');
    const ads = P_ ? 0 : sum(cur, 'ads'), pads = P_ ? 0 : sum(prev, 'ads'), adsOn = !P_ && !!d.ads_ch;
    const hasPrev = !!o.pfrom, inc = o.to >= today(), chTxt = o.ch ? esc(o.ch) : 'ทุกช่องทาง (ไม่นับตัวแทน / Modern Trade)';
    const incl = 'หักยกเลิก / คืนแล้ว · ' + (P_ ? 'ตัวเลขเดียวกับตาราง Top 20 Promotion' : 'ยอดต่อสินค้าแบ่งตามราคาที่ลูกค้าจ่ายจริง (ของแถมได้ยอด 0)') + ' · ดูทุกช่องทาง = ไม่นับตัวแทน / Modern Trade';
    const cards = P_ ? [
      ['ยอดขาย', 'ยอดขายของตะกร้านี้ · ' + incl, f(rev), hasPrev ? chip(rev, prv) : ''],
      ['ออเดอร์', 'จำนวนคำสั่งซื้อที่มีตะกร้านี้', f(n), hasPrev ? chip(n, pn) : ''],
      ['AOV', 'ยอดขาย ÷ ออเดอร์', n ? f(rev / n) : '—', hasPrev && n && pn ? chip(rev / n, prv / pn) : '']]
      : [['ยอดขาย', 'ยอดขายของสินค้านี้ทุกตะกร้า · ' + incl, f(rev), hasPrev ? chip(rev, prv) : ''],
      ['จำนวนชิ้น', 'รวมชิ้นที่เป็นของแถม · ' + (o.ch ? 'ตัวเลขเดียวกับตาราง Top 20 สินค้าเดี่ยว' : 'ไม่นับตัวแทน / Modern Trade'), f(n), hasPrev ? chip(n, pn) : ''],
      ['ราคาเฉลี่ยต่อชิ้น', 'ยอดขาย ÷ จำนวนชิ้น', n ? f(rev / n) : '—', hasPrev && n && pn ? chip(rev / n, prv / pn) : '']];
    if (adsOn) cards.push(['% ค่า Ads ยิงตรง', `ค่า Ads ที่ยิงตรงสินค้านี้ (${d.ads_ch}) ÷ ยอดขาย · Facebook = Ads ที่ชีททีม Ads ผูกกับสินค้า (Ads ที่ผูกหลายสินค้าแบ่งตามยอดขาย) · TikTok = Product GMV Max ของสินค้า · Shopee = Ads สินค้า · ชุดเดียวกับ MKT Tracking ส่วน "ยิงตรง" · ไม่รวมส่วนกลาง (Live / PR / Coins)${o.ch ? '' : ' · ไม่รวม Ads Lazada (ยังไม่มีรายสินค้า)'}`,
      rev && ads ? (ads / rev * 100).toFixed(1) + '%' : '—', `<small style="display:block;color:var(--text3);font-size:12.5px">ค่า Ads ${f(ads)}</small>`]);
    const kpi = `<div class="kp" style="grid-template-columns:repeat(${cards.length},1fr)">${cards.map(c => `<div><small>${c[0]}${tip(c[1])}</small><b>${c[2]}</b>${c[3]}</div>`).join('')}</div>`
      + (!adsOn && !P_ ? `<div class="note" style="color:var(--text3)">${o.sub ? 'ค่า Ads รายสินค้าแยกตาม Sub-channel ไม่ได้ (มีแค่ทั้งช่องทาง)' : esc(o.ch || '') + ' ยังไม่มีค่า Ads รายสินค้า'}</div>` : '')
      + (inc ? '<div class="note">รวมวันนี้ที่ยังไม่จบวัน ตัวเลขและป้ายเทียบยังเปลี่ยนได้</div>' : '');
    // กราฟ: ≤ 31 วัน = รายวัน · มากกว่า = รายเดือน · ค่า Ads = เส้นแดง
    const daily = (pd(o.to) - pd(o.from)) / 864e5 < 31;   // ตามช่วงที่เลือก: ≤ 31 วัน = รายวัน
    const grp = (a, k) => { if (daily) return a.map(r => [r.d, +r[k] || 0]); const m = new Map(); a.forEach(r => { const x = String(r.d).slice(0, 7); m.set(x, (m.get(x) || 0) + (+r[k] || 0)); }); return [...m].map(([x, v]) => [x + '-01', v]); };
    const M = window._ptM === 'n' ? 'n' : 'rev', nK = P_ ? 'ord' : 'qty', nL = P_ ? 'ออเดอร์' : 'จำนวนชิ้น', mK = M === 'n' ? nK : 'rev', mL_ = M === 'n' ? nL : 'ยอดขาย';
    const C = grp(cur, mK), P = grp(prev, mK), RV = grp(cur, 'rev'), A = adsOn ? grp(cur, 'ads') : [];
    let aL = -1; A.forEach((r, i) => { if (r[1] > 0) aL = i; });   // เส้น % หยุดที่วันสุดท้ายที่มีค่า Ads (วันที่ค่า Ads ยังไม่เข้า ไม่ขึ้นเป็น 0%)
    const AP = A.map((r, i) => i <= aL && RV[i] && RV[i][1] > 0 ? +((r[1] || 0) / RV[i][1] * 100).toFixed(1) : null);   // วันที่ไม่มี Ads = 0% · วันที่ไม่มียอด = เว้น   // % ค่า Ads ต่อยอดขายของวัน / เดือนนั้น
    const chartH = `<div class="h4r"><h4>${mL_}${adsOn ? ' และ % ค่า Ads ' : ''}${daily ? 'รายวัน' : 'รายเดือน'}${tip((hasPrev ? 'เส้นทึบ = ช่วงที่เลือก · เส้นประ = ช่วงวันเดียวกันของเดือนก่อน' : 'ยังไม่มีช่วงก่อนให้เทียบ') + (adsOn ? ' · เส้นแดง = % ค่า Ads ยิงตรงสินค้า ÷ ยอดขายของสินค้า (แกนขวา)' : '') + (inc ? ' · วันนี้ยังไม่จบวัน ตัวเลขยังขึ้นอีก' : ''))}</h4>`
      + `<div class="sg" role="group" aria-label="ดูกราฟเป็น"><button type="button" data-m="rev" class="${M === 'rev' ? 'on' : ''}">ยอดขาย</button><button type="button" data-m="n" class="${M === 'n' ? 'on' : ''}">${nL}</button></div></div><div class="cv"><canvas id="ptChart"></canvas></div>`;
    const chs = d.ch || [], ct = chs.reduce((a, r) => a + (+r.rev || 0), 0);
    const chH = o.ch ? '' : `<h4>${P_ ? 'ตะกร้านี้' : 'สินค้านี้'}แยกช่องทาง${tip('ยอดของแต่ละช่องทางในช่วงเดียวกัน · ไม่นับตัวแทน / Modern Trade')}</h4>`
      + (chs.length ? chs.map(r => `<div class="rw"><span><span class="dot" style="background:${CH_C[r.ch] || 'var(--text3)'}"></span>${esc(r.ch)}</span><span class="n">${f(r.rev)}</span><span class="s">${ct ? (r.rev / ct * 100).toFixed(1) : '0.0'}%</span></div>`).join('') : '<div class="none">ไม่มียอดในช่วงนี้</div>');
    const adsSku = P_ && o.sub ? '<div class="note" style="color:var(--text3)">ค่า Ads รายสินค้าแยกตาม Sub-channel ไม่ได้ (มีแค่ทั้งช่องทาง)</div>' : P_ && (d.ads_sku || []).length ? `<h4>ค่า Ads ยิงตรงของสินค้าในตะกร้า${tip('ค่า Ads ของ "สินค้า" แต่ละตัวในตะกร้านี้ (' + esc(d.ads_ch || '') + ') ไม่ใช่ของตะกร้านี้อย่างเดียว — Ads ของสินค้าดันยอดทุกตะกร้าที่มีสินค้านั้น · % = ค่า Ads ยิงตรงสินค้า ÷ ยอดขายของสินค้านั้นทุกตะกร้า (ตัวเลขเดียวกับแผงแนวโน้มของสินค้านั้น) · ไม่รวมส่วนกลาง')}</h4>`
      + d.ads_sku.map(r => apRow(r, (d._ap || {})[r.sku])).join('') : '';
    const td = today(), ev = [], nm = nmS;
    (d.live || []).forEach(r => ev.push([r.d, '<span class="tg l">Live</span>', `แก้มบุ๋ม <small>· TikTok Presenter · ยอดทั้งไลฟ์ ${f(r.rev)}</small>`]));
    (d.kol || []).forEach(r => ev.push([r.d, '<span class="tg k">KOL</span>', `<span class="h">@${esc(r.h)}</span> <small>· ${esc(r.pf || '')}${P_ && r.sku ? ' · ' + esc(nm(r.sku)) : ''}${r.t ? ' · ' + esc(r.t) : ''}${r.d > td ? ' · แผน' : r.pg ? ' · ' + esc(r.pg) : ''}</small>`]));
    (d.camp || []).forEach(r => ev.push([r.s, '<span class="tg e">แคมเปญ</span>', `${esc(r.n)} <small>· ${esc(r.ch || 'ทุกช่องทาง')} · ${dL(r.s)}${r.e !== r.s ? ' – ' + dL(r.e) : ''}</small>`]));
    ev.sort((a, b) => String(a[0]).localeCompare(String(b[0])));
    const EP = 10, ep = window._ptEvP || 1, epN = Math.ceil(ev.length / EP);
    const evPg = epN > 1 ? `<div style="display:flex;gap:6px;align-items:center;justify-content:flex-end;margin-top:8px;font-size:12.5px"><button type="button" class="btn btn-ghost" data-ep="${ep - 1}" ${ep <= 1 ? 'disabled' : ''}>‹ ก่อนหน้า</button><span style="color:var(--text3)">หน้า ${ep} / ${epN}</span><button type="button" class="btn btn-ghost" data-ep="${ep + 1}" ${ep >= epN ? 'disabled' : ''}>ถัดไป ›</button></div>` : '';
    const evTip = `เฉพาะของ${chTxt} · KOL = งานที่ทีม KOL ผูกกับ${P_ ? 'สินค้าในตะกร้านี้' : 'สินค้านี้'} ที่โพสต์บน${o.ch === 'Facebook' ? ' Facebook / FB group' : o.ch === 'TikTok' ? ' TikTok' : 'ทุก Platform'} ตามวันโพสต์ (รวมงานตามแผน 30 วันหลังช่วงที่เลือก)`
      + (!o.ch || o.ch === 'TikTok' ? ' · Live = วันที่มีไลฟ์ Presenter (ยอดทั้งไลฟ์)' : '') + ' · แคมเปญ = ทีมเพิ่มเองในหน้าปฏิทินการตลาด (ของช่องทางนี้ + ทุกช่องทาง)';
    const evH = `<h4>การตลาด${o.ch ? 'ของ ' + esc(o.ch) + ' ' : ''}ที่เกี่ยวกับ${P_ ? 'ตะกร้านี้' : 'สินค้านี้'}${tip(evTip)}</h4>`
      + (ev.length ? ev.slice((ep - 1) * EP, ep * EP).map(e => `<div class="ev"><span>${dL(e[0])}</span>${e[1]}<span>${e[2]}</span></div>`).join('') : `<div class="none">ไม่มี KOL${!o.ch || o.ch === 'TikTok' ? ' / Live' : ''} / แคมเปญในช่วงนี้</div>`) + evPg;
    const ft = !P_ && window.mktCalOpen && (!window.Auth || !Auth.canPage || Auth.canPage('mktcal')) && (typeof currentPage === 'undefined' || currentPage !== 'mktcal') ? `<div class="ft"><button type="button" id="ptCal">ดูในปฏิทินการตลาด</button></div>` : '';
    document.getElementById('ptBody').innerHTML = kpi + chartH + chH + adsSku + evH + ft;
    document.querySelectorAll('#ptBody [data-ep]').forEach(x => x.onclick = () => { window._ptEvP = +x.dataset.ep; draw(o, d); });
    document.querySelectorAll('#ptBody [data-m]').forEach(x => x.onclick = () => { if (window._ptM === x.dataset.m) return; window._ptM = x.dataset.m; draw(o, d); });
    if (P_ && !o.sub && (d.ads_sku || []).length && !d._ap) { d._ap = {}; adsPct(o, d); }
    const b = document.getElementById('ptCal'); if (b) b.onclick = () => { close(); window.mktCalOpen(o.from, o.sku); };
    const light = document.body.classList.contains('light-theme'), col = light ? '#2563EB' : '#60A5FA';   // ยอดขาย = น้ำเงิน (ค่า Ads = แดง แยกกันชัด)
    const red = (getComputedStyle(document.body).getPropertyValue('--bad') || '').trim() || '#EF4444';   // ค่า Ads = สีแดงของธีม
    const cur0 = { label: mL_, data: C.map(r => Math.round(r[1])), borderColor: col, backgroundColor: col, borderWidth: 2, pointRadius: C.length > 20 ? 0 : 3, tension: .35 };
    const ds = [cur0];
    if (hasPrev) {
      if (daily && typeof prevPairDates === 'function' && typeof prevLine === 'function') {   // เส้นประเดือนก่อนแบบเดียวกับกราฟรายวันหน้าอื่น
        const pm = {}; prev.forEach(r => { pm[String(r.d).slice(0, 10)] = +r[mK] || 0; });
        const pairs = prevPairDates(C.map(r => String(r[0]).slice(0, 10)), o.from, o.to);
        ds.push(prevLine(cur0, pairs.map(p => p && p in pm ? Math.round(pm[p]) : null), pairs, mL_, false));
      } else ds.push({ label: mL_ + ' ' + (typeof PREV_TXT !== 'undefined' ? PREV_TXT : 'เดือนก่อน'), data: C.map((_, i) => P[i] ? Math.round(P[i][1]) : null), borderColor: col + '8C', backgroundColor: col + '8C', borderWidth: 1.3, borderDash: [3, 5], pointRadius: 0, tension: .35, _prev: true });
    }
    ds.forEach(x => { x._fmt = v => f(v); });
    if (adsOn) ds.push({ label: '% ค่า Ads ยิงตรง', data: AP, borderColor: red, backgroundColor: red, borderWidth: 2, pointRadius: A.length > 20 ? 0 : 2, tension: .35, yAxisID: 'y1', spanGaps: true, _fmt: v => (+v).toFixed(1) + '%' });
    makeChart('ptChart', 'line', C.map(r => daily ? dL(r[0]) : mL(r[0])), ds, {
      tooltip: { callbacks: { label: it => `${it.dataset.label}: ${it.raw == null ? '—' : it.dataset._fmt(+it.raw)}` } },
      scales: adsOn ? { y1: { beginAtZero: true, position: 'right', border: { display: false }, grid: { display: false }, ticks: { color: red, maxTicksLimit: 6, font: { family: 'Sarabun', size: 10 }, callback: v => v + '%' } } } : {} });
  }

  function apRow(r, x) {
    return `<div class="rw" data-ap="${esc(r.sku)}" style="grid-template-columns:1fr 64px 104px"><span>${esc(nmS(r.sku))} <small style="color:var(--text3)">${esc(r.sku)}</small></span><span class="n pc">${!x ? '<span class="sk" style="display:inline-block;width:46px;height:16px"></span>' : x.rev > 0 ? (x.ads / x.rev * 100).toFixed(1) + '%' : '—'}</span><span class="s" style="width:auto">${x && x.rev > 0 ? 'Ads ' + f(x.ads) : ''}</span></div>`;
  }
  // ตะกร้า: % ค่า Ads ของสินค้าแต่ละตัว = ดึงจาก prod_trend ชุดเดียวกับแผงสินค้า (ค่า Ads ÷ ยอดขายสินค้านั้นทุกตะกร้า)
  async function adsPct(o, d) {
    const my = seq, base = { p_from: o.from, p_to: o.to, p_pfrom: null, p_pto: null, p_ch: o.ch || null, p_sub: null };
    await Promise.all(d.ads_sku.map(async r => {
      try { const x = await Auth.rpc('prod_trend', { ...base, p_sku: r.sku }), c = (x && x.cur) || [];
        d._ap[r.sku] = { rev: c.reduce((a, z) => a + (+z.rev || 0), 0), ads: c.reduce((a, z) => a + (+z.ads || 0), 0) }; }
      catch (e) { d._ap[r.sku] = { rev: 0, ads: 0 }; }
      if (my === seq) document.querySelectorAll('#ptBody [data-ap]').forEach(el => { if (el.dataset.ap === r.sku) el.outerHTML = apRow(r, d._ap[r.sku]); });   // อัปเดตเฉพาะแถว ไม่วาดกราฟใหม่
    }));
  }

  window.prodTrend = { open, close };
})();
