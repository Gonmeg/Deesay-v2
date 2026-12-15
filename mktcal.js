// mktcal.js (2026-12-04) — หน้า "ปฏิทินการตลาด": ดูว่าการตลาดแต่ละวัน (KOL · Live Presenter · แคมเปญ) ส่งผลกับยอดขายไหม
//   ข้อมูล = RPC mkt_calendar (1 เดือน) · ยอดขาย = mv_sku_daily (ชุดเดียวกับหน้าภาพรวม · ไม่นับตัวแทน / Modern Trade) · ตัวกรอง Channel / Sub-channel ตามแถบบน
//   แคมเปญ: ทีมเพิ่มเองบนหน้านี้ (RPC mkt_campaign_save / mkt_campaign_delete · สิทธิ์ "mktcal_edit" หรือผู้ดูแลระบบ)
//   กดสินค้า → แผงแนวโน้มสินค้า (prodtrend.js)
(function () {
  const TM = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const TMF = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  const WD = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  const CHS = ['TikTok', 'Facebook', 'Shopee', 'Lazada'];
  const CH_C = { TikTok: 'var(--ch-tiktok)', Facebook: 'var(--ch-facebook)', Shopee: 'var(--ch-shopee)', Lazada: 'var(--ch-lazada)', 'ตัวแทน': 'var(--ch-dealer)', 'Modern Trade': 'var(--ch-mt)' };
  const START = typeof SALES_DATA_START !== 'undefined' ? SALES_DATA_START : '2026-01-01';
  const PG = 10;   // รายการในแผงเกิน 10 แถว = แบ่งหน้า
  const pager = (n, p, id) => n <= PG ? '' : `<div style="display:flex;gap:6px;align-items:center;justify-content:flex-end;margin-top:8px;font-size:12.5px"><button type="button" class="btn btn-ghost" data-pg="${id}" data-p="${p - 1}" ${p <= 1 ? 'disabled' : ''}>‹ ก่อนหน้า</button><span style="color:var(--text3)">หน้า ${p} / ${Math.ceil(n / PG)}</span><button type="button" class="btn btn-ghost" data-pg="${id}" data-p="${p + 1}" ${p >= Math.ceil(n / PG) ? 'disabled' : ''}>ถัดไป ›</button></div>`;
  const pd = s => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const add = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return iso(d); };
  const dL = s => { const d = pd(s); return `${d.getDate()} ${TM[d.getMonth()]}`; };
  const f = n => Math.round(+n || 0).toLocaleString('en-US');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const nm = k => (typeof skuToName === 'function' ? skuToName(k) : k);
  const tip = s => ` <span class="pr-i" data-tip="${esc(s)}">ⓘ</span>`;
  const chip = (a, b, txt) => { if (!(b > 0)) return a > 0 ? '<span class="ui-chip">ใหม่</span>' : ''; const p = (a - b) / b * 100; return `<span class="ui-chip ${Math.abs(p) < 3 ? '' : p > 0 ? 'up' : 'dn'}">${p >= 0 ? '▲' : '▼'}${f(Math.abs(p))}%${txt || ''}</span>`; };
  const todayISO = () => iso(new Date());
  const S = { kp: 1, month: iso(new Date(new Date().getFullYear(), new Date().getMonth(), 1)), sku: '', sel: null, D: null, seq: 0, q: '' };

  function css() {
    if (document.getElementById('mcSt')) return;
    const st = document.createElement('style'); st.id = 'mcSt'; st.textContent = `
      .mc-wrap{display:grid;grid-template-columns:minmax(0,1fr) 430px;gap:16px;align-items:start;font-family:Sarabun,sans-serif}
      @media (max-width:1300px){.mc-wrap{grid-template-columns:minmax(0,1fr) 380px}}
      .mc-box{background:var(--bg2);box-shadow:var(--sh);border-radius:14px;padding:16px 18px}
      .mc-top{display:flex;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap} .mc-top h2{margin:0;font-size:21px;font-weight:700;min-width:150px;text-align:center}
      .mc-nav{border:0;background:var(--bg3);color:var(--text2);width:32px;height:32px;border-radius:8px;cursor:pointer;font-size:16px}
      .mc-nav:disabled{opacity:.35;cursor:default}
      .mc-lg{margin-left:auto;display:flex;gap:6px;align-items:center}
      .mc-add{border:0;background:var(--accent);color:var(--accent-ink);border-radius:8px;padding:7px 12px;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer}
      .mc-g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
      .mc-h{font-size:14px;color:var(--text3);text-align:center;padding:2px 0 4px}
      .mc-d{min-height:128px;border-radius:12px;background:var(--bg3);padding:9px 10px;display:flex;flex-direction:column;gap:5px;cursor:pointer;border:2px solid transparent;text-align:left;font:inherit;color:inherit;min-width:0}
      .mc-d:hover{border-color:var(--border)} .mc-d.out{visibility:hidden;cursor:default} .mc-d.sel{border-color:var(--accent)}
      .mc-n{font-size:16px;font-weight:700;color:var(--text)} .mc-n small{color:var(--accent-text);font-size:12.5px;font-weight:600}
      .mc-s{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:16px;font-weight:600;font-variant-numeric:tabular-nums}
      .mc-s .pt{color:var(--text3);font-weight:500} .mc-s .ui-chip{font-size:12px;padding:0 6px}
      .mc-c{display:block;font-size:13px;font-weight:600;border-radius:6px;padding:2px 8px;line-height:1.35;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:break-word}
      .mc-lg .mc-c,.mc-p h4 .mc-c{display:inline-block}
      .mc-c.k{background:rgba(139,92,246,.15);color:#7c3aed} .mc-c.l{background:rgba(244,63,94,.14);color:#e11d48} .mc-c.e{background:rgba(245,158,11,.17);color:#b45309}
      body:not(.light-theme) .mc-c.k{color:#c4b5fd} body:not(.light-theme) .mc-c.l{color:#fda4af} body:not(.light-theme) .mc-c.e{color:#fcd34d}
      .mc-more{font-size:12.5px;color:var(--text3)}
      .mc-p h3{margin:0;font-size:20px;font-weight:700} .mc-p .sub{font-size:13px;color:var(--text3);margin:2px 0 10px}
      .mc-big{font-size:30px;font-weight:700;font-variant-numeric:tabular-nums} .mc-p h4{font-size:15px;margin:20px 0 8px;font-weight:700;display:flex;gap:8px;align-items:center}
      .mc-r{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;font-size:14.5px;padding:8px 0;border-bottom:1px solid var(--border)} .mc-r small{color:var(--text3)}
      .mc-r .h{font-size:14px;font-weight:600} .mc-r.ck{cursor:pointer} .mc-r.ck:hover{background:var(--bg3)}
      .mc-ch{display:grid;grid-template-columns:1fr auto 74px;gap:10px;align-items:center;font-size:14.5px;padding:7px 0;border-bottom:1px solid var(--border)}
      .mc-ch .n{text-align:right;font-weight:600;font-variant-numeric:tabular-nums} .mc-ch .ui-chip{justify-self:end}
      .mc-dot{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:8px}
      .mc-bar{height:5px;border-radius:3px;background:var(--bg3);margin-top:4px;overflow:hidden} .mc-bar i{display:block;height:100%;border-radius:3px}
      .mc-none{font-size:13.5px;color:var(--text3);padding:6px 0}
      .mc-act{display:flex;gap:6px} .mc-act button{border:1px solid var(--border);background:var(--bg3);color:var(--text2);border-radius:6px;padding:2px 8px;font:inherit;font-size:12.5px;cursor:pointer}
      .mc-sk{background:var(--bg3);border-radius:12px;min-height:128px;animation:mcPulse 1.2s ease-in-out infinite} @keyframes mcPulse{50%{opacity:.55}}
      .mc-pick{position:relative} .mc-pick .ui-dd-menu{width:300px;max-height:none} .mc-pick input{width:100%;box-sizing:border-box;height:32px;border:1px solid var(--border);border-radius:8px;background:var(--bg3);color:var(--text);padding:0 10px;font:inherit;font-size:13.5px;margin-bottom:6px}
      .mc-pick .lst{max-height:300px;overflow:auto}
      .mc-fm{display:grid;grid-template-columns:96px minmax(260px,1fr);gap:10px 12px;align-items:center;margin:14px 0 4px;font-size:14px}
      .mc-fm input,.mc-fm select,.mc-fm textarea{width:100%;box-sizing:border-box;border:1px solid var(--border);border-radius:8px;background:var(--bg3);color:var(--text);padding:7px 10px;font:inherit;font-size:14px}
      .mc-fm textarea{min-height:60px;resize:vertical} .mc-err{color:var(--bad);font-size:13px;min-height:18px;margin-top:6px}`;
    document.head.appendChild(st);
  }
  const root = () => document.getElementById('mktcal-root');

  async function render() {
    const R = root(); if (!R) return; css();
    if (window._mcNext) { const [d, sku] = window._mcNext; window._mcNext = null; const x = pd(d); S.month = iso(new Date(x.getFullYear(), x.getMonth(), 1)); S.sel = d; S.sku = sku || ''; }
    const my = ++S.seq;
    const ch = document.getElementById('filterChannel')?.value || '', sub = document.getElementById('filterSubChannel')?.value || '';
    if (!R.querySelector('.mc-wrap')) R.innerHTML = `<div class="mc-wrap"><div class="mc-box"><div class="mc-g">${Array.from({ length: 35 }, () => '<div class="mc-sk"></div>').join('')}</div></div><div class="mc-box" style="min-height:500px"></div></div>`;
    let D;
    try { D = await Auth.rpc('mkt_calendar', { p_month: S.month, p_ch: ch || null, p_sub: sub || null, p_sku: S.sku || null }); }
    catch (e) { if (my === S.seq) R.innerHTML = `<div class="mc-box"><div class="mc-none">โหลดข้อมูลไม่ได้: ${esc(e.message)}</div></div>`; return; }
    if (my !== S.seq) return;
    S.D = prep(D || {}, ch);
    const td = todayISO(), y = add(td, -1);
    if (!S.sel || S.sel < S.D.m0 || S.sel > S.D.m1) S.sel = y >= S.D.m0 && y <= S.D.m1 ? y : td >= S.D.m0 && td <= S.D.m1 ? td : S.D.m1 < td ? S.D.m1 : S.D.m0;
    draw();
  }

  function prep(D, ch) {
    const day = {}, chd = {};
    (D.sales || []).forEach(r => { const d = String(r.d).slice(0, 10); day[d] = (day[d] || 0) + (+r.r || 0); (chd[d] = chd[d] || {})[r.ch] = (chd[d][r.ch] || 0) + (+r.r || 0); });
    const avg = (d, c) => { let t = 0; for (let i = 1; i <= 7; i++) { const k = add(d, -i); t += c ? ((chd[k] || {})[c] || 0) : (day[k] || 0); } return t / 7; };
    // (2026-12-15) เลือก Channel แถบบน → งาน KOL / แคมเปญ ตามช่องทางนั้นด้วย (Platform ในไฟล์ KOL: Tiktok → TikTok · Facebook / FB group → Facebook · อื่น ๆ เช่น Lemon8 / Twitter / Instagram ขึ้นเฉพาะทุกช่องทาง)
    const kolCh = pf => { const p = String(pf || '').trim().toLowerCase(); return p === 'tiktok' ? 'TikTok' : p === 'facebook' || p === 'fb group' ? 'Facebook' : p === 'shopee' ? 'Shopee' : p === 'lazada' ? 'Lazada' : ''; };
    if (ch) { D.kol = (D.kol || []).filter(r => kolCh(r.pf) === ch); D.camp = (D.camp || []).filter(c => !c.ch || c.ch === ch); }
    const by = k => { const m = {}; (D[k] || []).forEach(r => { const d = String(r.d).slice(0, 10); (m[d] = m[d] || []).push(r); }); return m; };
    return { m0: String(D.m0).slice(0, 10), m1: String(D.m1).slice(0, 10), today: String(D.today || todayISO()).slice(0, 10), day, chd, avg, up: by('up'), kol: by('kol'), live: by('live'), camp: D.camp || [], canEdit: !!D.can_edit, ch };
  }
  const campsOn = d => S.D.camp.filter(c => String(c.s).slice(0, 10) <= d && String(c.e).slice(0, 10) >= d);

  function cell(d) {
    const X = S.D, s = X.day[d] || 0, a = X.avg(d), isT = d === X.today, fut = d > X.today, k = X.kol[d] || [], l = X.live[d] || [], c = campsOn(d);
    let ev = '';
    if (k.length) ev += `<span class="mc-c k">KOL ${k.length} งาน${fut ? ' (แผน)' : ''}</span>`;
    l.forEach(r => ev += `<span class="mc-c l">Live แก้มบุ๋ม ${f(r.rev)}</span>`);
    c.slice(0, 2).forEach(r => ev += `<span class="mc-c e">${esc(r.n)}</span>`);
    if (c.length > 2) ev += `<span class="mc-more">+ แคมเปญอีก ${c.length - 2}</span>`;
    return `<button type="button" class="mc-d${d === S.sel ? ' sel' : ''}" data-d="${d}"><div class="mc-n">${pd(d).getDate()}${isT ? ' <small>วันนี้</small>' : ''}</div>
      ${!fut && (s || isT) ? `<div class="mc-s"><span class="${isT ? 'pt' : ''}">${f(s)}</span>${!isT && add(d, -7) >= START ? chip(s, a) : ''}</div>` : ''}${ev}</button>`;
  }

  function draw() {
    const X = S.D, R = root(); if (!R || !X) return;
    const first = pd(X.m0), lead = (first.getDay() + 6) % 7, nDays = pd(X.m1).getDate();
    let g = ['จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.', 'อา.'].map(h => `<div class="mc-h">${h}</div>`).join('');
    for (let i = 0; i < lead; i++) g += '<div class="mc-d out"></div>';
    for (let i = 0; i < nDays; i++) g += cell(add(X.m0, i));
    const canPrev = X.m0 > (typeof SALES_DATA_START !== 'undefined' ? SALES_DATA_START : '2026-01-01');
    const lg = `<span class="mc-c k">KOL</span><span class="mc-c l">Live</span><span class="mc-c e">แคมเปญ</span>`
      + tip('ตัวเลข = ยอดขายทั้งวัน ตามตัวกรอง Channel / Sub-channel แถบบน · ไม่นับตัวแทน / Modern Trade (ยอดเข้าเป็นก้อนตามวันอัปโหลด) · หักยกเลิก / คืนแล้ว · ป้าย = เทียบค่าเฉลี่ย 7 วันก่อนหน้า · วันนี้ยังไม่จบวันจึงไม่เทียบ · KOL = งานในไฟล์ทีม KOL ตามวันโพสต์ (หลังวันนี้ = แผน) · เลือก Channel แล้ว KOL / แคมเปญ แสดงเฉพาะช่องทางนั้น (Facebook รวม FB group · Lemon8 / Twitter / Instagram แสดงเฉพาะทุกช่องทาง) · Live = ไลฟ์ Presenter (แก้มบุ๋ม) ยอดทั้งไลฟ์ · แคมเปญ = ทีมเพิ่มเองบนหน้านี้');
    R.innerHTML = `<div class="mc-wrap"><div class="mc-box">
      <div class="mc-top"><button class="mc-nav" type="button" data-m="-1" aria-label="เดือนก่อน" ${canPrev ? '' : 'disabled'}>‹</button><h2>${TMF[first.getMonth()]} ${first.getFullYear() + 543}</h2><button class="mc-nav" type="button" data-m="1" aria-label="เดือนถัดไป">›</button>
        <div class="ui-dd mc-pick" id="mcPick"><button type="button" class="ui-dd-btn"><span>${S.sku ? esc(nm(S.sku)) : 'ทุกสินค้า'}</span></button>
          <div class="ui-dd-menu"><input type="search" placeholder="ค้นหาสินค้า / SKU" value="${esc(S.q)}"><div class="lst"></div></div></div>
        <div class="mc-lg">${lg}${X.canEdit ? '<button type="button" class="mc-add" id="mcAdd">+ เพิ่มแคมเปญ</button>' : ''}</div></div>
      <div class="mc-g">${g}</div></div>
      <div class="mc-box mc-p" id="mcPanel"></div></div>`;
    R.querySelectorAll('.mc-nav').forEach(b => b.onclick = () => { const d = pd(X.m0); d.setMonth(d.getMonth() + +b.dataset.m); S.month = iso(d); S.sel = null; render(); });
    R.querySelectorAll('.mc-d[data-d]').forEach(b => b.onclick = () => { S.sel = b.dataset.d; S.kp = 1; R.querySelectorAll('.mc-d.sel').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); panel(); });
    const add0 = document.getElementById('mcAdd'); if (add0) add0.onclick = () => form(null, S.sel);
    pick(); panel();
  }

  function pick() {
    const P = document.getElementById('mcPick'); if (!P) return;
    const inp = P.querySelector('input'), L = P.querySelector('.lst');
    const all = Object.keys(typeof productsMap !== 'undefined' ? productsMap : {}).filter(k => k && k !== '—').sort((a, b) => nm(a).localeCompare(nm(b), 'th'));
    const fill = () => { const q = inp.value.trim().toLowerCase(); S.q = inp.value;
      const list = all.filter(k => !q || k.toLowerCase().includes(q) || nm(k).toLowerCase().includes(q)).slice(0, 80);
      L.innerHTML = `<button type="button" class="ui-dd-item" data-v="" aria-selected="${!S.sku}">ทุกสินค้า</button>` + list.map(k => `<button type="button" class="ui-dd-item" data-v="${esc(k)}" aria-selected="${k === S.sku}">${esc(nm(k))} <small style="margin-left:auto;color:var(--text3)">${esc(k)}</small></button>`).join(''); };
    P.querySelector('.ui-dd-btn').onclick = e => { e.stopPropagation(); const o = P.classList.toggle('is-open'); if (o) { fill(); setTimeout(() => inp.focus(), 0); } };
    inp.oninput = fill; inp.onclick = e => e.stopPropagation();
    L.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; P.classList.remove('is-open'); S.sku = b.dataset.v; S.q = ''; render(); };
    if (!window._mcDocClick) { window._mcDocClick = 1; document.addEventListener('click', e => { const p = document.getElementById('mcPick'); if (p && !p.contains(e.target)) p.classList.remove('is-open'); }); }
  }

  function panel() {
    const X = S.D, d = S.sel, P = document.getElementById('mcPanel'); if (!P || !X || !d) return;
    const dt = pd(d), isT = d === X.today, fut = d > X.today, s = X.day[d] || 0, a = X.avg(d);
    const chRow = X.chd[d] || {}, rows = (X.ch ? [X.ch] : CHS).map(c => [c, chRow[c] || 0, X.avg(d, c)]).filter(r => r[1] || r[2]).sort((p, q) => q[1] - p[1]);
    const mx = Math.max(1, ...rows.map(r => r[1]));
    let h = `<h3>${WD[dt.getDay()]} ${dt.getDate()} ${TM[dt.getMonth()]} ${String(dt.getFullYear() + 543).slice(2)}</h3>
      <div class="sub">ยอดขายทั้งวัน · ${esc(X.ch || 'ทุกช่องทาง')}${S.sku ? ' · ' + esc(nm(S.sku)) : ''}${X.ch ? '' : ' · ไม่นับตัวแทน / Modern Trade'}${isT ? ' · วันนี้ยังไม่จบวัน' : ' · เทียบค่าเฉลี่ย 7 วันก่อนหน้า'}</div>`;
    if (!fut) {
      const cmpOk = !isT && add(d, -7) >= START;
      h += `<div style="display:flex;align-items:center;gap:10px"><span class="mc-big">${f(s)}</span>${cmpOk ? chip(s, a) : ''}</div>`;
      h += `<h4>แยกช่องทาง${tip('ยอดของแต่ละช่องทางวันนั้น · แถบ = เทียบกับช่องทางที่ขายมากสุดของวัน · ป้าย = เทียบค่าเฉลี่ย 7 วันก่อนหน้าของช่องทางนั้น')}</h4>`
        + (rows.length ? rows.map(([c, v, av]) => `<div class="mc-ch"><span><span class="mc-dot" style="background:${CH_C[c]}"></span>${c}<div class="mc-bar"><i style="width:${(v / mx * 100).toFixed(1)}%;background:${CH_C[c]}"></i></div></span><span class="n">${f(v)}</span>${cmpOk ? chip(v, av) : '<span></span>'}</div>`).join('') : '<div class="mc-none">ไม่มียอดขาย</div>');
    }
    const l = X.live[d] || [];
    if (l.length) h += `<h4><span class="mc-c l">Live</span> Presenter</h4>` + l.map(r => `<div class="mc-r"><span>แก้มบุ๋ม <small>· TikTok Presenter · ยอดทั้งไลฟ์</small></span><b>${f(r.rev)}</b></div>`).join('');
    const k = X.kol[d] || [];
    h += `<h4><span class="mc-c k">KOL</span> ${k.length ? f(k.length) + ' งาน' + (fut ? ' (แผน)' : '') : ''}${tip('งานในไฟล์ทีม KOL ตามวันโพสต์ · ตาม Channel แถบบน (ทุกช่องทาง = ทุก Platform ในไฟล์) · กดเพื่อดูแนวโน้มสินค้าที่ KOL ทำ')}</h4>`
      + (k.length ? k.slice((S.kp - 1) * PG, S.kp * PG).map(r => `<div class="mc-r${r.sku ? ' ck' : ''}" ${r.sku ? `data-sku="${esc(r.sku)}"` : ''}><span><span class="h">@${esc(r.h)}</span> <small>· ${esc(r.pf || '')} · ${esc(r.sku ? nm(r.sku) : r.p || '')}${r.t ? ' · ' + esc(r.t) : ''}</small></span><small>${esc(fut ? 'แผน' : r.pg || '—')}</small></div>`).join('') : '<div class="mc-none">ไม่มีงาน KOL</div>') + pager(k.length, S.kp, 'kol');
    const c = campsOn(d);
    h += `<h4><span class="mc-c e">แคมเปญ</span>${X.canEdit ? ' <button type="button" class="mc-add" id="mcAddDay" style="margin-left:auto;padding:4px 10px;font-size:12.5px">+ เพิ่ม</button>' : ''}</h4>`
      + (c.length ? c.map(r => `<div class="mc-r"><span>${esc(r.n)} <small>· ${esc(r.ch || 'ทุกช่องทาง')} · ${dL(r.s)}${r.e !== r.s ? ' – ' + dL(r.e) : ''}${r.note ? ' · ' + esc(r.note) : ''}</small></span>${X.canEdit ? `<span class="mc-act"><button type="button" data-ed="${r.id}">แก้</button><button type="button" data-del="${r.id}">ลบ</button></span>` : ''}</div>`).join('') : '<div class="mc-none">ไม่มีแคมเปญ</div>');
    if (!fut && !isT) {
      const u = X.up[d] || [];
      h += `<h4>สินค้าที่ขายขึ้นแรงวันนี้${tip('ยอดของสินค้า (รวมทุกตะกร้า) วันนั้น เทียบค่าเฉลี่ย 7 วันก่อนหน้า · แสดงสูงสุด 5 ตัว เฉพาะที่ยอดวันนั้นตั้งแต่ 5,000 และขึ้นอย่างน้อย 10% · กดเพื่อดูแนวโน้มสินค้า')}</h4>`
        + (u.length ? u.map(r => `<div class="mc-r ck" data-sku="${esc(r.k)}"><span>${esc(nm(r.k))} <small class="h">${esc(r.k)}</small></span><span><b>${f(r.r)}</b> ${chip(+r.r, +r.a)}</span></div>`).join('') : '<div class="mc-none">ไม่มีสินค้าที่ขึ้นแรง</div>');
    }
    P.innerHTML = h;
    P.querySelectorAll('[data-sku]').forEach(el => el.onclick = () => openTrend(el.dataset.sku));
    P.querySelectorAll('[data-pg="kol"]').forEach(b => b.onclick = () => { S.kp = +b.dataset.p; panel(); });
    P.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => form(S.D.camp.find(x => String(x.id) === b.dataset.ed)));
    P.querySelectorAll('[data-del]').forEach(b => b.onclick = () => del(S.D.camp.find(x => String(x.id) === b.dataset.del)));
    const ad = document.getElementById('mcAddDay'); if (ad) ad.onclick = () => form(null, d);
  }

  function openTrend(sku) {
    if (!sku) return;
    const X = S.D, fut = X.m0 > X.today, to = fut || X.m1 >= X.today ? X.today : X.m1, from = fut ? add(X.today, -29) : X.m0;   // เดือนอนาคต = 30 วันล่าสุด
    const go = () => window.prodTrend.open({ sku, from, to, ch: X.ch || null, sub: document.getElementById('filterSubChannel')?.value || null, chLabel: X.ch || 'ทุกช่องทาง (ไม่นับตัวแทน / Modern Trade)' });
    if (window.prodTrend) go(); else if (typeof loadProdTrendJs === 'function') loadProdTrendJs().then(go).catch(e => window.uiAlert && uiAlert('โหลดไม่สำเร็จ', { text: e.message, tone: 'bad' }));
  }

  function form(c, day) {
    const bg = document.createElement('div'); bg.className = 'ui-dlg-bg';
    const s0 = c ? String(c.s).slice(0, 10) : day || S.D.m0, e0 = c ? String(c.e).slice(0, 10) : s0;
    bg.innerHTML = `<div class="ui-dlg" role="dialog" aria-modal="true" style="max-width:480px;width:100%"><div class="hd"><span class="ic pri">+</span><div class="tx"><div class="t">${c ? 'แก้แคมเปญ' : 'เพิ่มแคมเปญ'}</div>
      <div class="mc-fm"><label for="mcfN">ชื่อแคมเปญ</label><input id="mcfN" maxlength="120" value="${esc(c ? c.n : '')}" placeholder="12.12 Mega Sale">
      <label for="mcfC">ช่องทาง</label><select id="mcfC"><option value="">ทุกช่องทาง</option>${CHS.map(x => `<option ${c && c.ch === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
      <label for="mcfS">วันเริ่ม</label><input id="mcfS" type="date" value="${s0}"><label for="mcfE">วันจบ</label><input id="mcfE" type="date" value="${e0}">
      <label for="mcfT">หมายเหตุ</label><textarea id="mcfT" maxlength="300" placeholder="ไม่บังคับ">${esc(c ? c.note || '' : '')}</textarea></div><div class="mc-err" id="mcfErr"></div>
      <div class="ft"><button type="button" class="btn ghost" data-v="0">ยกเลิก</button><button type="button" class="btn pri" data-v="1">บันทึก</button></div></div></div></div>`;
    document.body.appendChild(bg);
    try { window.UI && UI.enhanceDates && UI.enhanceDates(bg); } catch (e) { }
    const $ = id => bg.querySelector('#' + id), done = () => { document.removeEventListener('keydown', key, true); bg.remove(); };
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(); } };
    document.addEventListener('keydown', key, true);
    bg.addEventListener('mousedown', e => { if (e.target === bg) done(); });
    bg.querySelector('[data-v="0"]').onclick = done;
    const ok = bg.querySelector('[data-v="1"]');
    ok.onclick = async () => {
      const n = $('mcfN').value.trim(), s = $('mcfS').value, e = $('mcfE').value;
      if (!n) { $('mcfErr').textContent = 'ใส่ชื่อแคมเปญก่อน'; $('mcfN').focus(); return; }
      if (!s || !e || e < s) { $('mcfErr').textContent = 'วันจบต้องไม่ก่อนวันเริ่ม'; return; }
      ok.disabled = true; $('mcfErr').textContent = '';
      try { await Auth.rpc('mkt_campaign_save', { p_id: c ? c.id : null, p_name: n, p_channel: $('mcfC').value || null, p_start: s, p_end: e, p_note: $('mcfT').value.trim() || null }); done(); render(); }
      catch (er) { ok.disabled = false; $('mcfErr').textContent = er.message; }
    };
    setTimeout(() => $('mcfN').focus(), 0);
  }

  async function del(c) {
    if (!c) return;
    const y = await uiConfirm('ลบแคมเปญนี้?', { text: `${c.n} · ${dL(c.s)}${c.e !== c.s ? ' – ' + dL(c.e) : ''}`, ok: 'ลบ', tone: 'bad' });
    if (!y) return;
    try { await Auth.rpc('mkt_campaign_delete', { p_id: c.id }); render(); } catch (e) { uiAlert('ลบไม่สำเร็จ', { text: e.message, tone: 'bad' }); }
  }

  window.mktCal = { render };
})();
