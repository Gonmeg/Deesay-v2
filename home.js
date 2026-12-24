/* หน้าแรก — สรุปประจำวัน (2026-12-24 เมฆเลือกแบบ "แถบสีช่องทาง")
   dashboard.html ดูแลช่วงวันที่ + โหลดข้อมูล (home_brief, home_trend) แล้วเรียก homeRender(b, tr) ในไฟล์นี้เพื่อวาดหน้า
   ลำดับ: ตัวเลขหลัก → แถบสัดส่วนช่องทาง + คอลัมน์รายช่องทาง → ของใกล้หมด / สินค้าขายดี / Ads
   ตัวเลขช่วงวันที่ทั้งหมดมาจาก homeAgg() ตัวเดียว → ตัวเลขหลัก = ผลรวมของช่องทางเสมอ */
(function () {
  const CSS = `
  .hn { color:var(--text); font-variant-numeric:tabular-nums; }
  .hn h2 { margin:0; font-size:17px; font-weight:700; color:var(--text); display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
  .hn-box { background:var(--bg2); border:1px solid var(--panel-line, var(--border)); border-radius:6px; box-shadow:var(--sh); min-width:0; }
  .hn-md { display:flex; flex-direction:column; align-items:flex-start; gap:3px; font-size:13px; color:var(--text3); }
  .hn-md.is-row { flex-direction:row; align-items:center; flex-wrap:wrap; gap:2px 8px; }
  .hn .pl-trace { text-decoration-thickness:1px; }
  /* ตัวเลขหลัก */
  .hn-top { display:flex; gap:30px; padding:20px 22px; }
  .hn-top .ui-metric { background:none; box-shadow:none; padding:0; min-width:0; width:auto; cursor:default; }
  .hn-top .ui-metric::before { display:none; }
  .hn-top .ui-metric-l { font-size:14px; color:var(--text2); line-height:1.6; }
  .hn-main { flex:0 0 auto; }
  .hn-main .ui-metric-v { display:block; font-size:58px; line-height:1.12; font-weight:700; letter-spacing:-.02em; margin:2px 0 6px; }
  .hn-nums { flex:1; display:flex; min-width:0; }
  .hn-nums .ui-metric { flex:1 1 0; padding-left:20px; border-left:1px solid var(--border); border-radius:0; }
  .hn-nums .ui-metric-v { display:block; font-size:25px; line-height:1.35; font-weight:700; margin:0; }
  /* แถบสัดส่วน + คอลัมน์ช่องทาง */
  .hn-band { display:flex; height:46px; gap:2px; }
  .hn-band span { flex:1 1 0; min-width:5px; box-sizing:border-box; display:flex; align-items:center; background:var(--c); color:#10151C; font-size:19px; font-weight:700; white-space:nowrap; overflow:hidden; }
  .hn-band span.t { padding-left:14px; }
  body.light-theme .hn-band span { color:#fff; }
  .hn-cols { display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)) minmax(0, .86fr); }
  .hn-col { padding:18px 20px 16px; border-left:1px solid var(--border); min-width:0; }
  .hn-col:first-child { border-left:0; }
  .hn-nm { display:flex; align-items:center; gap:8px; flex-wrap:wrap; font-size:15px; font-weight:700; min-height:22px; }
  .hn-nm .is-link { cursor:pointer; } .hn-nm .is-link:hover { text-decoration:underline; }
  .hn .ui-chdot { margin-right:8px; flex:0 0 auto; }
  .hn-rev { font-size:30px; font-weight:700; line-height:1.3; letter-spacing:-.01em; }
  .hn-rev + .hn-md { margin-top:5px; }
  .hn-sp { display:block; width:100%; height:72px; margin-top:14px; overflow:visible; }
  .hn-ax { display:flex; justify-content:space-between; gap:6px; padding:4px 0 8px; border-bottom:1px solid var(--row-border); font-size:12px; color:var(--text3); }
  .hn-cm { display:grid; grid-template-columns:minmax(0, 1fr) auto 62px; gap:8px; align-items:center; padding:7px 0; border-bottom:1px solid var(--row-border); font-size:14px; color:var(--text2); }
  .hn-cm:last-child { border-bottom:0; padding-bottom:0; }
  .hn-cm small { display:block; font-size:12px; font-weight:400; color:var(--text3); }
  .hn-cm .v { text-align:right; color:var(--text); font-weight:700; font-size:15px; } .hn-cm .ui-chip { justify-self:end; }
  .hn-ob { padding:11px 0; border-bottom:1px solid var(--row-border); font-size:14px; color:var(--text2); } .hn-ob:last-child { border-bottom:0; }
  .hn-ob b { display:block; font-size:19px; color:var(--text); } .hn-ob small { font-size:12px; color:var(--text3); }
  /* แถวล่าง */
  .hn-row { display:grid; grid-template-columns:minmax(0, .95fr) minmax(0, 1.1fr) minmax(0, 1.05fr); gap:16px; margin-top:16px; }
  .hn-row > .hn-box { padding:20px 24px; }
  .hn-h { display:flex; align-items:center; justify-content:space-between; gap:12px; min-height:30px; margin-bottom:12px; }
  .hn-dt { font-size:13px; font-weight:400; color:var(--text3); }
  .hn-st { display:grid; grid-template-columns:64px minmax(0, 1fr); gap:16px; padding:14px 0; border-bottom:1px solid var(--row-border); }
  .hn-st:first-child { padding-top:2px; } .hn-st:last-child { border-bottom:0; }
  .hn-dy { font-size:13px; } .hn-dy b { display:block; font-size:44px; line-height:1; letter-spacing:-.02em; }
  .hn-st .nm { font-size:16px; font-weight:700; line-height:1.5; } .hn-st .st { font-size:14px; font-weight:600; margin:4px 0 3px; } .hn-st .fx { font-size:13px; line-height:1.6; color:var(--text2); }
  .hn .bad { color:var(--bad); } .hn .warn:not(.ui-badge) { color:var(--warn); } .hn .ok { color:var(--good); }
  .hn-more { display:block; width:100%; margin-top:4px; padding:8px 0; border:0; background:none; font:inherit; font-size:13px; font-weight:600; color:var(--accent-text); cursor:pointer; } .hn-more:hover { text-decoration:underline; }
  .hn-sub th.l { white-space:normal; } .hn-sub { margin-top:14px; padding-top:16px; border-top:1px solid var(--border); }
  .hn-tb { width:100%; border-collapse:collapse; font-size:14px; table-layout:fixed; }
  .hn-tb th { padding:0 4px 9px; border:0; border-bottom:1px solid var(--border); background:none; font-size:13px; font-weight:500; color:var(--text3); text-align:center; vertical-align:bottom; white-space:nowrap; }
  .hn-tb td { padding:10px 4px; border:0; border-bottom:1px solid var(--row-border); background:none; text-align:center; color:var(--text); }
  .hn-tb th.l, .hn-tb td.l { text-align:left; padding-left:0; } .hn-tb td.l { white-space:normal; overflow-wrap:anywhere; } .hn-tb tr:last-child td { border-bottom:0; }
  .hn-tb small { display:block; margin-top:2px; font-size:12px; font-weight:400; color:var(--text3); } .hn-tb th small { margin:0; }
  .hn-ad { display:flex; align-items:baseline; min-width:0; } .hn-ad > span:last-child { flex:1; min-width:0; } .hn-ad .ui-trunc, .hn-ad small { display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .hn-msg { display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin:0 0 12px; font-size:14px; color:var(--text2); } .hn-msg b { font-size:18px; color:var(--text); }
  @media (max-width:1500px) { .hn-top { gap:20px; } .hn-main .ui-metric-v { font-size:52px; } .hn-nums .ui-metric { padding-left:14px; } .hn-nums .ui-metric-v { font-size:22px; } }
  @media (max-width:1200px) { .hn-top { flex-direction:column; } .hn-cols { grid-template-columns:repeat(2, minmax(0, 1fr)); } .hn-col { border-top:1px solid var(--border); } .hn-row { grid-template-columns:1fr; } }
  @media (max-width:700px) { .hn-nums { display:grid; grid-template-columns:1fr 1fr; gap:14px 0; } .hn-cols { grid-template-columns:1fr; } .hn-col { border-left:0; } .hn-main .ui-metric-v { font-size:42px; } }`;
  if (!document.getElementById('hnCss')) { const s = document.createElement('style'); s.id = 'hnCss'; s.textContent = CSS; document.head.appendChild(s); }

  const ST_SHOW = 4;   // ของใกล้หมด: โชว์กี่ตัวก่อนกดดูเพิ่ม
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const money = v => fmt(Math.round(+v || 0)), DASH = '<span class="ui-muted">—</span>', NOCHIP = '<span class="ui-chip">—</span>';
  const pct = (x, y) => x != null && y ? (x - y) / y * 100 : null;
  const dShort = v => new Date(v + 'T00:00:00').toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });
  const dLong = v => new Date(v + 'T00:00:00').toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });
  // ป้ายเทียบ: เขียว = ดี · แดง = แย่ · เทา = เปลี่ยนไม่ถึง 3% หรือไม่ประเมินผล (ค่า Ads: ใช้มากขึ้นไม่ได้แปลว่าแย่ ดูที่ % ค่า Ads)
  const chip = (p, grey) => p === null || !isFinite(p) ? NOCHIP : `<span class="ui-chip ${grey || Math.abs(p) < 3 ? '' : p > 0 ? 'up' : 'dn'}">${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p).toFixed(1)}%</span>`;
  const adp = roas => roas ? 100 / roas : null, adpTxt = v => v == null ? '—' : v.toFixed(1) + '%';
  const adpHtml = roas => roas ? `<b class="hm-roas ${roas >= 3 ? 'good' : roas >= 1.5 ? 'mid' : 'bad'}" data-tip="ROAS ${roas.toFixed(2)}x">${(100 / roas).toFixed(1)}%</b>` : DASH;
  const can = pg => { try { return Auth.canPage(pg) || (pg === 'overview' && Auth.canPage('channel')); } catch (e) { return true; } };
  const link = (pg, txt) => can(pg) ? `<span class="ui-link" onclick="homeGo('${pg}')">${txt}</span>` : '';
  const dot = c => `<span class="ui-chdot${c === 'TikTok' ? ' ui-tt' : ''}" style="--c:${(HM_CH[c] || ['var(--ch-dealer)'])[0]};"></span>`;
  const info = (id, html) => `<span class="ads-info-wrap" style="position:relative;display:inline-block;"><span class="hm-info" onclick="toggleFbeInfo('${id}')" aria-label="ดูคำอธิบายเพิ่มเติม">ⓘ</span><div id="${id}" class="ads-info-popover hm-info-pop" style="display:none;">${html}</div></span>`;

  // เส้นยอดขายย่อของช่องทาง (แกนเริ่มที่ 0 · ค่าสูงสุดเขียนไว้ใต้กราฟ)
  function spark(vals, color) {
    const W = 200, H = 72, mx = Math.max(...vals, 1), n = vals.length;
    const p = vals.map((v, i) => `${i ? 'L' : 'M'}${(n > 1 ? i / (n - 1) * W : 0).toFixed(1)} ${(H - 2 - Math.max(0, v) / mx * (H - 6)).toFixed(1)}`).join('') + (n === 1 ? `L${W} ${(H - 2 - Math.max(0, vals[0]) / mx * (H - 6)).toFixed(1)}` : '');
    return `<svg class="hn-sp" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true" style="color:${color};"><path d="${p}L${W} ${H}L0 ${H}Z" fill="currentColor" opacity=".1"/><path d="${p}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
  }

  // ช่วงของเส้นย่อ: วันเดียว = 14 วันถึงวันนั้น · ไม่เกิน 1 เดือน = รายวัน · หลายเดือน = รายเดือน
  function buckets(a, b, n) {
    const out = [];
    if (n > 31) { let d = new Date(a + 'T00:00:00'); d.setDate(1);
      while (homeIso(d) <= b) { const s = homeIso(d), e = homeIso(new Date(d.getFullYear(), d.getMonth() + 1, 0)); out.push({ a: s < a ? a : s, b: e > b ? b : e, l: `${MONTHS_TH[d.getMonth()]} ${String(d.getFullYear() + 543).slice(2)}` }); d = new Date(d.getFullYear(), d.getMonth() + 1, 1); } }
    else for (let x = n === 1 ? homeAdd(b, -13) : a; x <= b; x = homeAdd(x, 1)) out.push({ a: x, b: x, l: dShort(x) });
    return out;
  }

  // ของใกล้หมด: รวมทุกเรื่องของสินค้าตัวเดียวกันไว้ที่เดียว (ผลิต / เรียกเข้าคลัง / ยอดขายเปลี่ยนแรง) — เกณฑ์เดิมจาก home_brief
  function stockItems(b, B, skuRev) {
    const by = {}, get = x => by[x.sku] = by[x.sku] || { x };
    (b.stock_l1 || []).forEach(x => { get(x).l1 = x; }); (b.stock_l2 || []).forEach(x => { get(x).l2 = x; });
    const mv = {}; (b.movers || []).forEach(m => { mv[m.parent_sku] = m; });
    return Object.values(by).map(o => {
      const x = o.x, all = o.l1 ? Math.max(0, +o.l1.cover_total || 0) : null, c01 = o.l2 ? Math.max(0, +o.l2.cover01 || 0) : null;
      const wh = !o.l1 || (c01 != null && c01 < 3 && all >= 14);   // คลังหลักจะหมดก่อน = ขึ้นเลขของคลังหลัก (ทั้งบริษัทยังพอ)
      const cv = wh ? c01 : all, lt = +x.lt || 0;
      const today = new Date(), out = new Date(today.getTime() + cv * 86400000), eta = o.l1 && x.wip_eta ? new Date(x.wip_eta + 'T00:00:00') : null;
      const gap = eta ? Math.round((eta - out) / 86400000) : lt ? Math.round(lt - cv) : null;
      let st, cls = !wh ? (cv < 14 ? 'bad' : 'warn') : cv < 3 ? 'bad' : 'warn', stCls = cls;
      if (wh) st = 'คลัง 111/53 + 44/1 ใกล้หมด';
      else if (x.plan_mode === 'watch' && !eta) { st = 'ไม่มีแผนสั่งผลิตเพิ่ม'; stCls = 'ui-muted'; }
      else if (eta) { if (gap > 0) st = `สินค้าขาด ~${gap} วัน ล็อตใหม่เข้า ${dShort(x.wip_eta)}`; else { st = `เพียงพอ ล็อตใหม่เข้า ${dShort(x.wip_eta)}`; stCls = 'ok'; } }
      else if (+x.wip > 0) st = `รอ ETA ต้องได้รับก่อน ${dShort(homeIso(out)).replace(' ', '\u00a0')}`;
      else st = gap > 0 ? `ยังไม่มี PO หากสั่งวันนี้ สินค้าขาด ~${gap} วัน` : 'ยังไม่มี PO ควรสั่งซื้อโดยเร็ว';
      const f = [o.l1 ? `คงเหลือ ${money(x.on_hand)}${+x.fg ? ` + ฝากโรงงาน ${money(x.fg)}` : ''} ขายเฉลี่ย ~${(+x.avg_day || 0).toFixed(0)}/วัน${+x.wip ? ` กำลังผลิต ${money(x.wip)}` : ''}` : `คงเหลือ ${money(x.s01)} ขายเฉลี่ย ~${(+x.avg_day || 0).toFixed(0)}/วัน`];
      if (wh && o.l1) f.push(`ทั้งบริษัทพอขาย ${Math.floor(all)} วัน${eta ? ` ล็อตใหม่เข้า ${dShort(x.wip_eta)}` : +x.wip > 0 ? '' : ' ยังไม่มี PO'}`);
      if (o.l2) { const s = +x.fg > 0 ? `โรงงาน ${money(x.fg)} ชิ้น` : (x.sites || []).map(z => `${esc(String(z.site).replace(/^\d+\s*-\s*/, ''))} ${money(z.qty)} ชิ้น`).join(' / ');
        const d1 = Math.floor(c01); f.push(`${o.l1 && !wh ? `คลัง 111/53 + 44/1 เหลือ ${d1} วัน<br>` : ''}${s ? 'เบิกจาก ' + s : '<span class="bad">โรงงานและคลังอื่นไม่มีสินค้า</span>'}`); }
      const m = mv[x.parent_sku]; if (m) f.push(`ยอดขาย${b.sku_online ? 'ออนไลน์' : ''} ${dShort(B)} ${skuRev(m)} ${+m.chg < 0 ? 'ต่ำ' : 'สูง'}กว่าปกติ ${Math.abs(+m.chg * 100).toFixed(0)}%`);
      return { p: x.parent_sku, k: Math.min(all ?? 999, c01 ?? 999), html: `<div class="hn-st"><div class="hn-dy ${cls}"><b>${Math.floor(cv)}</b>วัน</div><div style="min-width:0;"><div class="nm" data-tip="${esc(x.sku)}">${esc(x.product_name || x.parent_sku)}</div><div class="st ${stCls}">${st}</div><div class="fx">${f.join('<br>')}</div></div></div>` };
    }).sort((p, q) => p.k - q.k);
  }
  window.homeStockMore = btn => { const box = document.getElementById('hnStMore'), on = box.hidden; box.hidden = !on; btn.textContent = on ? 'ย่อรายการ' : btn.dataset.t; btn.setAttribute('aria-expanded', on); };

  window.homeRender = function (b, tr) {
    const el = document.getElementById('homeBody'); if (!el) return;
    const A = _homeRange.a, B = _homeRange.b, n = Math.round((new Date(B) - new Date(A)) / 86400000) + 1, one = n === 1;
    const rows = tr ? tr.rows : [], CT = (tr && tr.complete) || {};
    // ช่องทางที่ยอดยังเข้าไม่ครบ + ตัวแทน / Modern Trade (สั่งซื้อเป็นล็อตใหญ่) ไม่นับในการเทียบ
    const inc = HM_ONLINE.filter(c => CT[c] && CT[c] < B), cmpX = inc.concat(HM_CUM);
    const cur = homeAgg(rows, A, B), curC = homeAgg(rows, A, B, null, cmpX);
    const pR = one ? null : getPrevPeriodRange(A, B), pA = one ? homeAdd(A, -7) : pR.from, pB = one ? homeAdd(A, -1) : pR.to, pd = one ? 7 : 1;
    const per = g => ({ rev: g.rev / pd, ord: g.ord / pd, ads: g.ads / pd, aov: g.aov, roas: g.roas }), prv = per(homeAgg(rows, pA, pB, null, cmpX));
    const stOf = c => !CT[c] || CT[c] >= B ? '' : rows.some(r => r.ch === c && r.date === B && (+r.rev || +r.ord)) ? 'partial' : 'pending';
    const partial = inc.filter(c => stOf(c) === 'partial').map(esc);
    if (window.pageNote) window.pageNote('home', 'stale', partial.length ? 'warn' : null, `ยอด ${partial.join(' / ')} ของ ${dShort(B)} ยังเข้าไม่ครบ`, '');
    // สะสมเดือนนี้: เฉพาะออนไลน์ · แต่ละช่องทางนับถึงวันที่ยอดเข้าครบ เทียบเดือนก่อนช่วงวันเดียวกัน
    const mS = B.slice(0, 8) + '01', pmS = homePrevMonthStart(B), pmE = homeAdd(mS, -1);
    const T = HM_ONLINE.reduce((t, c) => { const L = CT[c] && CT[c] < B ? CT[c] : B; if (L < mS) return t;
      const pe = homeAdd(pmS, +L.slice(8) - 1); t.mtd += homeAgg(rows, mS, L, c).rev; t.mtdp += homeAgg(rows, pmS, pe > pmE ? pmE : pe, c).rev; return t; }, { mtd: 0, mtdp: 0 });
    const prAds = homeAgg(rows, A, B, 'Facebook PR').ads;
    const base = one ? 'ปกติ' : 'เดือนก่อน', cmpLbl = inc.length ? 'ยอดที่นำมาเทียบ' : 'ออนไลน์', onl = inc.length ? 'ช่องทางที่ยอดครบ ' : 'ออนไลน์';
    const subOf = (show, used, prev) => show === used ? `${inc.length ? '' : 'ออนไลน์'}${base} ${prev}` : `${inc.length ? 'ยอดครบ' : 'ออนไลน์'} ${used} ${base} ${prev}`;   // ตัวเลขที่โชว์ ≠ ตัวที่นำมาเทียบ = เขียนตัวที่นำมาเทียบบนหน้าเสมอ
    const bk = buckets(A, B, n), sx = (c, v, k) => v ? `<span class="pl-trace" data-t${k}="${c}|${A}|${B}">${money(v)}</span>` : money(v);

    const ps = document.getElementById('pageSub');
    if (ps && currentPage === 'home') ps.innerHTML = `· ${one ? new Date(B + 'T00:00:00').toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }) + ' · เทียบเฉลี่ยรายวัน ' + dShort(pA) + ' – ' + dShort(pB)
      : dShort(A) + ' – ' + dLong(B) + ' (' + n + ' วัน) · เทียบ ' + dShort(pA) + ' – ' + dShort(pB)} ${info('hm-i-page', '<b>ยอดขาย</b> ยอดรวม VAT สูตรเดียวกับหน้ายอดขาย<br><b>ค่า Ads</b> รวมทุกแหล่ง (Meta / TikTok / Shopee / Lazada) รวม Facebook PR / KOL<br><b>เปิดหน้า</b> แสดงวันล่าสุดที่ยอดเข้าแล้ว ช่องทางที่ยอดยังไม่เข้าติดป้าย Pending upload / Partial<br><b>เทียบ</b> วันเดียวเทียบกับค่าเฉลี่ย 7 วันก่อน (ปกติ) · หลายวันเทียบกับช่วงวันเดียวกันของเดือนก่อน · นับเฉพาะออนไลน์ (ไม่นับตัวแทน / Modern Trade ที่สั่งซื้อเป็นล็อตใหญ่)<br><b>ป้ายสี</b> เขียว = ดีขึ้น · แดง = แย่ลง · เทา = เปลี่ยนน้อย (ไม่ถึง 3% หรือ % ค่า Ads ต่างไม่ถึง 0.5) หรือเป็นค่าใช้จ่ายที่ไม่ตัดสินดี / แย่')}`;

    // ---------- ตัวเลขหลัก ----------
    const num = (label, v, c, sub, inf) => `<div class="ui-metric is-static"><span class="ui-metric-l">${label}${inf}</span><span class="ui-metric-v">${v}</span><span class="hn-md">${c}<span>${sub}</span></span></div>`;
    const same = Math.round(cur.rev) === Math.round(curC.rev);
    const nums = num('ออเดอร์', fmt(cur.ord), chip(pct(curC.ord, prv.ord)), subOf(money(cur.ord), money(curC.ord), money(prv.ord)), info('hm-i-ord', `ออเดอร์ทุกช่องทาง <b>รวม</b>ตัวแทนและ Modern Trade · <b>ไม่รวม</b>ที่ยกเลิก / คืน (Shopee ที่คืนยังนับเป็นออเดอร์ แต่หักเงินคืนออกจากยอดขายแล้ว) และออเดอร์ 0 บาท (เช่น ของแจกรีวิว)<br>ป้ายเทียบ<b>ไม่รวม</b>ตัวแทน / Modern Trade (${cmpLbl} ${money(curC.ord)} ออเดอร์)`))
      + num('AOV', cur.aov ? money(cur.aov) : '—', chip(pct(curC.aov, prv.aov)), subOf(money(cur.aov), money(curC.aov), prv.aov ? money(prv.aov) : '—').replace(/^ออนไลน์/, ''), info('hm-i-aov', '<b>AOV (Average Order Value)</b> ราคาเฉลี่ยต่อออเดอร์ = ยอดขาย ÷ ออเดอร์<br><b>ไม่รวม</b>ตัวแทนและ Modern Trade เพราะสั่งซื้อเป็นล็อตใหญ่ และออเดอร์ 0 บาท (เช่น ของแจกรีวิว)<br>ป้ายเทียบ<b>ไม่รวม</b>ช่องทางที่ยอดยังเข้าไม่ครบ'))
      + num('ค่า Ads รวม', money(cur.ads), chip(pct(curC.ads, prv.ads), true), subOf(money(cur.ads), money(curC.ads), money(prv.ads)), info('hm-i-ads', `ค่า Ads ทุกแหล่ง (Meta / TikTok / Shopee / Lazada) <b>รวม</b>Facebook PR / KOL${prAds ? ' ' + money(prAds) : ''}<br>ป้ายเทียบ<b>ไม่รวม</b>ค่า Ads ของ Modern Trade · เป็นสีเทาเสมอ เพราะค่า Ads ที่เพิ่มขึ้นไม่ได้หมายความว่าแย่ลง ควรดูที่ % ค่า Ads`))
      + num('% ค่า Ads', cur.roas ? `<span data-tip="ROAS ${cur.roas.toFixed(2)}x">${(100 / cur.roas).toFixed(1)}%</span>` : '—', window.adPctChip(adp(curC.roas), adp(prv.roas)), subOf(adpTxt(adp(cur.roas)), adpTxt(adp(curC.roas)), adpTxt(adp(prv.roas))).replace(/^ออนไลน์/, ''), info('hm-i-roas', `<b>% ค่า Ads</b> = ค่า Ads เพื่อการขาย ÷ ยอดขายออนไลน์ (ยิ่งต่ำยิ่งดี) · ป้ายเทียบบอกว่า % เปลี่ยนไปเท่าไร<br><b>ROAS (Return on Ad Spend)</b> ${cur.roas ? cur.roas.toFixed(2) + 'x' : '—'} = ยอดขายออนไลน์ ÷ ค่า Ads เพื่อการขาย<br><b>ไม่รวม</b>ยอดและค่า Ads ของตัวแทน / Modern Trade · ค่า Ads ของ Facebook PR / KOL · ช่องทางที่ยอดยังเข้าไม่ครบ<br>ค่า Ads บางส่วนของ Shopee (Brand / Live / Coins) บันทึกช้ากว่ายอดขายได้ 1–2 วัน % จะสูงขึ้นเมื่อลงครบ`))
      + (!inc.length && (_homeRange.p === 'm0' || (A === mS && !one)) ? '' : num('สะสมเดือนนี้', money(T.mtd), chip(pct(T.mtd, T.mtdp)), `ออนไลน์เดือนก่อน ${money(T.mtdp)}`, info('hm-i-mtd', 'ยอดขายออนไลน์ (Facebook / TikTok / Shopee / Lazada) ตั้งแต่วันที่ 1 เทียบเดือนก่อนช่วงวันเดียวกัน<br><b>ไม่รวม</b>ตัวแทนและ Modern Trade เพราะบันทึกยอดเป็นรอบ<br>แต่ละช่องทางนับถึงวันที่ยอดเข้าครบ')));
    const top = `<div class="hn-top"><div class="ui-metric is-static hn-main"><span class="ui-metric-l">ยอดขายรวม${info('hm-i-sales', 'ยอดขายทุกช่องทาง <b>รวม</b>ตัวแทนและ Modern Trade · <b>ไม่รวม</b>ออเดอร์ที่ยกเลิก / คืน และเพจ Facebook ที่ไม่ใช่การขาย (รีวิว / เคลม / พนักงาน)<br>ป้ายเทียบ<b>ไม่รวม</b>ตัวแทน / Modern Trade เพราะสั่งซื้อเป็นล็อตใหญ่และบันทึกยอดเป็นรอบ')}</span><span class="ui-metric-v">${money(cur.rev)}</span>
      <span class="hn-md is-row">${chip(pct(curC.rev, prv.rev))}<span>${same ? '' : `${cmpLbl} ${money(curC.rev)} `}${same ? onl : ''}${base} ${money(prv.rev)}</span></span></div><div class="hn-nums">${nums}</div></div>`;

    // ---------- แถบสัดส่วน + คอลัมน์ช่องทาง ----------
    const chs = HM_ONLINE.map(c => ({ c, g: homeAgg(rows, A, B, c), p: per(homeAgg(rows, pA, pB, c)) })).sort((x, y) => y.g.rev - x.g.rev), cum = ['ตัวแทน', 'Modern Trade'].map(c => ({ c, g: homeAgg(rows, A, B, c) }));
    const parts = chs.concat(cum).filter(x => x.g.rev > 0), sumP = parts.reduce((t, x) => t + x.g.rev, 0);
    const band = parts.map(x => { const s = x.g.rev / sumP * 100, wide = s >= 12; return `<span class="${wide ? 't' : ''}" style="flex-grow:${s.toFixed(3)};--c:${HM_CH[x.c][0]};" data-tip="${esc(x.c)} ${s.toFixed(1)}% ของยอดขายรวม">${wide ? `${esc(x.c)} ${s.toFixed(0)}%` : ''}</span>`; }).join('');
    const nmOf = c => { const [, pg, sub] = HM_CH[c], go = can(pg); return `<span${go ? ` class="is-link" onclick="homeGo('${pg}'${sub ? `,'${sub}'` : ''})"` : ''}>${dot(c)}${esc(c)}</span>`; };
    const cmp = (l, prev, v, c) => `<div class="hn-cm"><span>${l}<small>${base}</small></span><span class="v">${v}<small>${prev}</small></span>${c}</div>`;
    const col = ({ c, g, p }) => { const s = stOf(c), vals = bk.map(k => homeAgg(rows, k.a, k.b, c).rev);
      return `<div class="hn-col"><div class="hn-nm">${nmOf(c)}${s ? `<span class="ui-badge warn" data-tip="${s === 'pending' ? 'ยังไม่ได้อัปไฟล์ยอดของ ' + dShort(B) : 'ยอดของ ' + dShort(B) + ' ยังเข้าไม่ครบ'} · ไม่รวมในการเปรียบเทียบและ % ค่า Ads รวม">${s === 'pending' ? 'Pending upload' : 'Partial'}</span>` : ''}</div>
        <div class="hn-rev">${sx(c, g.rev, 'sales')}</div><div class="hn-md is-row">${s ? NOCHIP : chip(pct(g.rev, p.rev))}<span>${base} ${money(p.rev)}</span></div>
        ${spark(vals, HM_CH[c][0])}<div class="hn-ax"><span>${bk[0].l}</span><span>สูงสุด ${money(Math.max(...vals))}</span><span>${bk[bk.length - 1].l}</span></div>
        ${cmp('% ค่า Ads', adpTxt(adp(p.roas)), g.ads && g.rev ? adpHtml(g.roas) : DASH, s || !g.ads ? NOCHIP : window.adPctChip(adp(g.roas), adp(p.roas)))}
        ${cmp('ค่า Ads', money(p.ads), sx(c, g.ads, 'ads'), s === 'pending' && !g.ads ? NOCHIP : chip(pct(g.ads, p.ads), true))}
        ${cmp('ออเดอร์', money(p.ord), money(g.ord), s ? NOCHIP : chip(pct(g.ord, p.ord)))}</div>`; };
    const noMt = x => x.c === 'Modern Trade' && !x.g.rev && !x.g.ord;
    const cols = chs.map(col).join('') + `<div class="hn-col"><div class="hn-nm"><span>ไม่รวมในการเทียบ</span>${info('hm-i-cum', '<b>ตัวแทน</b> สั่งซื้อเป็นล็อตใหญ่ ไม่มีคำสั่งซื้อทุกวัน · <b>Modern Trade</b> ห้างส่งยอดเป็นรายเดือน<br>ทั้งสองช่องทาง<b>รวม</b>ในยอดขายรวมและออเดอร์ แต่<b>ไม่รวม</b>ในการเทียบ AOV และ % ค่า Ads<br><b>Facebook PR / KOL</b> ค่า Ads ที่ไม่ได้มุ่งยอดขายโดยตรง (PR / boost โพสต์ KOL) <b>รวม</b>ในค่า Ads รวม แต่<b>ไม่รวม</b>ใน % ค่า Ads')}</div>
      ${cum.map(x => `<div class="hn-ob">${nmOf(x.c)}<b>${noMt(x) ? '—' : sx(x.c, x.g.rev, 'sales')}</b><small>${one ? `<span class="ui-link" onclick="homePreset('m0')">ยอดเดือนนี้</span>` : noMt(x) ? 'รอข้อมูลจากห้าง' : `${fmt(x.g.ord)} ออเดอร์`}${x.g.ads ? ` ค่า Ads ${sx(x.c, x.g.ads, 'ads')}` : ''}</small></div>`).join('')}
      <div class="hn-ob">${dot('Facebook')}Facebook PR / KOL<b>${sx('Facebook PR', prAds, 'ads')}</b><small>ค่า Ads</small></div></div>`;

    // ---------- แถวล่าง ----------
    // กดดูที่มาได้เฉพาะเมื่อแผงที่มา (นับทุกช่องทาง) เท่ากับตัวเลขที่โชว์
    const skuRev = x => x.rev_all != null && Math.round(x.rev_all) !== Math.round(x.rev_d) ? money(x.rev_d) : `<span class="pl-trace" data-tsales="|${B}|${B}|${esc(x.parent_sku)}">${money(x.rev_d)}</span>`;
    const dt = one ? '' : `<span class="hn-dt">ของวันที่ ${dShort(B)}</span>`, st = stockItems(b, B, skuRev), inSt = new Set(st.map(x => x.p));
    const more = st.slice(ST_SHOW), moreT = `แสดงเพิ่ม ${more.length} รายการ`;
    const stHtml = st.length ? st.slice(0, ST_SHOW).map(x => x.html).join('') + (more.length ? `<div id="hnStMore" hidden>${more.map(x => x.html).join('')}</div><button type="button" class="hn-more" data-t="${moreT}" aria-expanded="false" onclick="homeStockMore(this)">${moreT}</button>` : '')
      : '<div class="hm-none">สินค้าทุกรายการเพียงพอเกิน 30 วัน และคลัง 111/53 + 44/1 เพียงพอเกิน 7 วัน</div>';
    const mvInfo = `สินค้าที่มียอดขายเฉลี่ยตั้งแต่ 2,000 ต่อวัน และยอดของวันนั้นต่างจากปกติมากที่สุด (ไม่ซ้ำกับสินค้าขายดีและสินค้าใกล้หมดสต็อก)<br>${b.sku_online ? '<b>เฉพาะออนไลน์</b> ไม่รวมตัวแทนและ Modern Trade' : 'นับทุกช่องทาง <b>รวม</b>ตัวแทนและ Modern Trade'} · ปกติ = เฉลี่ยต่อวันของ 7 วันก่อนหน้า`;
    const mv = (b.movers || []).filter(x => !inSt.has(x.parent_sku));
    const mvHtml = mv.length ? `<div class="hn-sub"><table class="hn-tb" data-no-sort data-no-page><colgroup><col><col style="width:64px"><col style="width:58px"><col style="width:80px"></colgroup><thead><tr><th class="l">ยอดขายเปลี่ยนแปลงสูง ${info('hm-i-mv', mvInfo)}</th><th>${dShort(B)}</th><th>ปกติ</th><th>เทียบ</th></tr></thead><tbody>${mv.map(x => `<tr><td class="l">${esc(x.product_name || x.parent_sku)}</td><td>${skuRev(x)}</td><td>${money(x.avg7)}</td><td>${chip(+x.chg * 100)}</td></tr>`).join('')}</tbody></table></div>` : '';
    const prod = `<table class="hn-tb" data-no-sort data-no-page><colgroup><col><col style="width:52px"><col style="width:84px"><col style="width:86px"></colgroup><thead><tr><th class="l">สินค้า</th><th>ชิ้น</th><th>ยอดขาย<small>ปกติ</small></th><th>เทียบ</th></tr></thead><tbody>${(b.top_products || []).map(x => `<tr><td class="l">${esc(x.product_name || x.parent_sku)}</td><td>${money(x.qty_d)}</td><td><b>${skuRev(x)}</b><small>${money(x.avg7)}</small></td><td>${chip(pct(+x.rev_d, +x.avg7))}</td></tr>`).join('') || '<tr><td colspan="4" class="l ui-muted">ยังไม่มียอด</td></tr>'}</tbody></table>`;
    // Ads Facebook + TikTok ตารางเดียว · ค่าปกติ = 7 วันก่อนหน้าของ Ads / คลิปตัวนั้นเอง (days7 / spend7 / rev7 จาก home_brief)
    const adRow = x => { const tt = x._tt, title = tt ? (x.title || x.item_id) : x.name, img = tt ? x.cover : x.thumbnail_url, d7 = +x.days7 || 0, s7 = +x.spend7 || 0, r7 = +x.rev7 || 0, has = x.days7 != null;
      const tip = `${title}\n${tt ? '@' + (x.acc || '—') + '\n' : ''}ยอดขาย ${money(tt ? x.rev : x.pv)}${` · ${fmt(+(tt ? x.ord : x.pur) || 0)} ออเดอร์`}${tt ? '' : ' · ทัก ' + fmt(+x.msg || 0)} · ROAS ${(+x.roas || 0).toFixed(2)}x`, p7 = s7 && r7 ? s7 / r7 * 100 : null;
      const c = !has ? NOCHIP : !d7 ? '<span class="ui-chip" data-tip="7 วันก่อนหน้าไม่มีค่าใช้จ่าย">ใหม่</span>' : +x.roas && p7 != null ? window.adPctChip(100 / +x.roas, p7) : NOCHIP;
      return `<tr><td class="l"><span class="hn-ad">${dot(tt ? 'TikTok' : 'Facebook')}<span><span class="ui-trunc"${img ? ` data-tip-img="${esc(img)}"` : ''} data-tip="${esc(tip)}">${esc(title)}</span><small>${esc(x.product || 'ไม่ระบุสินค้า')}</small></span></span></td>
        <td>${money(x.spend)}<small>${d7 ? money(s7 / d7) : '—'}</small></td><td>${+x.roas ? adpHtml(+x.roas) : '<span class="bad">ไม่มียอด</span>'}<small>${p7 != null ? p7.toFixed(1) + '%' : d7 ? 'ไม่มียอด' : '—'}</small></td><td>${c}</td></tr>`; };
    const mix = (f, t) => (f || []).map(x => ({ ...x, _tt: false })).concat((t || []).map(x => ({ ...x, _tt: true })));
    const best = mix(b.fb_best, b.tt_best).sort((x, y) => y.roas - x.roas || y.spend - x.spend).slice(0, 4), worst = mix(b.fb_worst, b.tt_worst).sort((x, y) => (+x.roas || 0) - (+y.roas || 0) || y.spend - x.spend).slice(0, 4);
    const grp = (cls, t, l, none) => `<tr class="ui-grp ${cls}"><td colspan="4">${t}</td></tr>${l.map(adRow).join('') || `<tr><td colspan="4" class="l ui-muted">${none}</td></tr>`}`;
    const ads = `<table class="hn-tb" data-no-sort data-no-page><colgroup><col><col style="width:58px"><col style="width:70px"><col style="width:68px"></colgroup><thead><tr><th class="l">Ads / คลิป</th><th>ค่า Ads<small>ปกติ</small></th><th>% ค่า Ads<small>ปกติ</small></th><th>เทียบ</th></tr></thead><tbody>${grp('bad', '% ค่า Ads เกิน 50%', worst, 'ไม่มี')}${grp('good', 'ประสิทธิภาพสูงสุด', best, 'ไม่มี Ads ที่มียอดขาย')}</tbody></table>`;
    const m = b.fb_msg, msg = m && m.msg_d != null ? `<div class="hn-msg">ทักแชท Facebook <b>${fmt(+m.msg_d)}</b>${chip(pct(+m.msg_d, +m.msg_avg7))}<span>ปกติ ${money(m.msg_avg7)}</span></div>` : '';
    const adInfo = '<b>คัดเฉพาะ</b> Ads ที่ใช้เงินตั้งแต่ 300 บาทในวันนั้น · กลุ่ม "% ค่า Ads เกิน 50%" นับเฉพาะ Ads ที่ใช้ตั้งแต่ 1,000 · แสดงกลุ่มละไม่เกิน 4 ตัว<br><b>ยอดขาย</b> ตามที่ Meta / TikTok นับให้ Ads นั้น ไม่ใช่ยอดในระบบ<br><b>ปกติ</b> = 7 วันก่อนหน้าของ Ads ตัวนั้นเอง: ค่าใช้จ่ายเฉลี่ยต่อวันที่ใช้เงิน และ % ค่า Ads รวมของ 7 วัน<br><b>เทียบ</b> ส่วนต่างของ % ค่า Ads ▼ เขียว = ดีขึ้น · ▲ แดง = แย่ลง · Ads ที่มีค่าใช้จ่ายน้อย ยอดรายวันผันผวนสูง อาจอยู่ในกลุ่มประสิทธิภาพสูงสุดจากออเดอร์เดียว ควรดูค่าปกติประกอบ<br><b>ทักแชท</b> จำนวนคนที่เริ่มแชท รวมทุก Ads ของ Facebook ในวันนั้น · ชี้ที่ชื่อเพื่อดูภาพและยอดขาย';
    const stInfo = '<b>ทั้งบริษัท</b> นับสินค้าทุกคลัง รวมสินค้าที่ผลิตเสร็จและฝากไว้ที่โรงงาน แสดงสินค้าที่เพียงพอต่อการขายน้อยกว่า 30 วัน<br><b>คลัง 111/53 + 44/1</b> แสดงสินค้าที่เพียงพอต่อการขายน้อยกว่า 7 วัน แนะนำเบิกจากโรงงานก่อน หากไม่มีจึงเบิกจากคลังอื่น<br><b>จำนวนวัน</b> = สินค้าคงเหลือ ÷ ยอดขายเฉลี่ยต่อวัน · ข้อมูลสต็อกเป็นของล่าสุดเสมอ ไม่ตามวันที่ที่เลือก';
    const skuScope = b.sku_online ? 'ยอดขายออนไลน์ (Facebook / TikTok / Shopee / Lazada) · <b>ไม่รวม</b>ตัวแทนและ Modern Trade เพราะสั่งซื้อเป็นล็อตใหญ่<br>' : 'ยอดขายทุกช่องทาง <b>รวม</b>ตัวแทนและ Modern Trade<br>';
    const topInfo = `${skuScope}<b>ปกติ</b> = ยอดขายเฉลี่ยต่อวันของ 7 วันก่อนหน้า (${dShort(homeAdd(B, -7))} – ${dShort(homeAdd(B, -1))})<br>ช่องทางที่ยอดของวันนั้นยังเข้าไม่ครบ <b>ไม่รวม</b>ทั้งยอดวันนั้นและค่าเฉลี่ย`;

    el.classList.remove('is-loading'); el.dataset.loaded = '1';
    const sales = tr ? `${top}<div class="hn-band">${band}</div><div class="hn-cols">${cols}</div>` : '<div class="ui-empty"><b>โหลดยอดขายไม่สำเร็จ</b>โปรดเปิดหน้านี้ใหม่อีกครั้ง</div>';   // โหลดไม่ได้ = บอกตรง ๆ ไม่ขึ้นเลข 0
    el.innerHTML = `<div class="hn"><section class="hn-box" aria-label="ยอดขาย">${sales}</section>
      <div class="hn-row"><section class="hn-box"><div class="hn-h"><h2>สินค้าใกล้หมดสต็อก ${info('hm-i-l1', stInfo)}${one && B === _homeLatest ? '' : '<span class="hn-dt">ข้อมูลล่าสุด</span>'}</h2>${link('supply', 'Supply Chain')}</div><div>${stHtml}</div>${mvHtml}</section>
        <section class="hn-box"><div class="hn-h"><h2>สินค้าขายดี ${info('hm-i-top', topInfo)}${b.sku_online ? '<span class="hn-dt">ออนไลน์</span>' : ''}${dt}</h2>${link('skuanalysis', 'ดูทั้งหมด')}</div>${prod}</section>
        <section class="hn-box"><div class="hn-h"><h2>Ads ${info('hm-i-fb', adInfo)}${dt}</h2><span style="display:flex;gap:12px;">${link('fbads', 'Facebook')}${link('ttads', 'TikTok')}</span></div>${msg}${ads}</section></div></div>`;
    if (typeof trWarm === 'function') trWarm(el);
  };
})();
