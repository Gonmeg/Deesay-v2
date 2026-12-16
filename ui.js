/* ui.js — ตัวช่วยหน้าตากลางของ Deesay-v2 (ใช้คู่กับ ui.css ทุกหน้า)
   โหลดท้าย body:  script src="ui.js?v=20261007a" defer
   1) ตัวเลขในการ์ดย่อให้พอดีกล่องเองทุกขนาดจอ (ไม่ตัดเป็น 1.4M — แสดงเต็มเสมอ)
   3) Tooltip กราฟ (Chart.js) ทุกกราฟหน้าตาเดียวกัน + เส้นชี้วันแนวตั้ง — ใช้ title/label/footer callbacks เดิมของแต่ละกราฟได้เลย
      ใส่ plugins.tooltip.uiShare = true ถ้าอยากให้โชว์ % สัดส่วนต่อรวมในแต่ละแถว
   5) กล่องยืนยัน / แจ้งเตือน ของเว็บเอง: uiConfirm / uiAlert / uiPrompt (ท้ายไฟล์)
   4) Tooltip ตอนชี้เมาส์: ใส่ data-tip="ข้อความ" (หรือ title เดิม) ที่ปุ่ม/ไอคอน · ข้อความที่ถูกตัด "…" ใส่ class ui-trunc จะโชว์ชื่อเต็มเอง
   2) ช่องวันที่ / ช่องเดือน ทุกช่องแสดงแบบไทยเหมือนกันทุกเครื่อง: "7 ต.ค. 2569" / "ต.ค. 2569"
      ค่าจริงใน input ยังเป็น YYYY-MM-DD / YYYY-MM เหมือนเดิม โค้ดเดิมที่อ่าน .value หรือฟัง change ใช้ได้ทันที
      ช่องไหนอยากคงแบบเดิมให้ใส่ data-native */
(function () {
  'use strict';
  const MS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const ML = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  const WD = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
  const pad = n => String(n).padStart(2, '0');
  // กล่องลอย (ปฏิทิน / tooltip) วางที่ <html> ไม่ใช่ <body> เพราะ dashboard ย่อ body ด้วย zoom บนจอเล็ก → วางใน body แล้วตำแหน่งเพี้ยน
  const portal = el => { el.classList.toggle('ui-light', document.body.classList.contains('light-theme')); if (el.parentNode !== document.documentElement) document.documentElement.appendChild(el); return el; };
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = s => { const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, m[3] ? +m[3] : 1) : null; };
  const showDate = s => { const d = parse(s); return d ? d.getDate() + ' ' + MS[d.getMonth()] + ' ' + (d.getFullYear() + 543) : ''; };
  const showMonth = s => { const d = parse(s); return d ? MS[d.getMonth()] + ' ' + (d.getFullYear() + 543) : ''; };

  /* ───────── 1) ตัวเลขพอดีกล่อง ───────── */
  const FIT_SEL = '.ui-metric-v, .kpi-value, [data-fit]';
  const MIN_PX = 14;
  function groupOf(el) {
    return el.closest('[data-fit-group], .ui-metrics') || (el.closest('.card') || el).parentElement || document.body;
  }
  function fitAll() {
    const els = [...document.querySelectorAll(FIT_SEL)].filter(el => el.offsetParent !== null);
    const groups = new Map();
    els.forEach(el => { el.style.fontSize = ''; el.style.whiteSpace = ''; const g = groupOf(el); (groups.get(g) || groups.set(g, []).get(g)).push(el); });
    groups.forEach(list => {
      let size = Infinity;
      list.forEach(el => {
        el.style.whiteSpace = 'nowrap';
        let s = parseFloat(getComputedStyle(el).fontSize);
        const w = el.clientWidth;
        if (!w) return;
        if (el.scrollWidth > w + 1) s = Math.max(MIN_PX, Math.floor(s * w / el.scrollWidth));
        size = Math.min(size, s);
      });
      if (!isFinite(size)) return;
      list.forEach(el => {
        const base = parseFloat(getComputedStyle(el).fontSize);
        if (size < base) el.style.fontSize = size + 'px';
        if (el.scrollWidth > el.clientWidth + 1) el.style.whiteSpace = 'normal';   // ยาวมากจริงๆ ถึงขนาดเล็กสุดแล้ว → ให้ขึ้นบรรทัดใหม่แทนการล้น
      });
    });
  }
  let fitQueued = false;
  function queueFit() { if (fitQueued) return; fitQueued = true; requestAnimationFrame(() => { fitQueued = false; fitAll(); }); }


  /* ───────── 3) Tooltip กราฟ ───────── */
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function chartTip(context) {
    const { chart, tooltip } = context;
    const host = chart.canvas.parentNode;
    let el = host.querySelector(':scope > .ui-ctip');
    if (!el) { el = document.createElement('div'); el.className = 'ui-ctip'; host.appendChild(el); }
    if (tooltip.opacity === 0 || !tooltip.dataPoints || !tooltip.dataPoints.length) { el.style.opacity = 0; return; }
    const pts = tooltip.dataPoints, opt = chart.options.plugins.tooltip || {};
    const share = !!opt.uiShare, total = pts.reduce((s, p) => s + (+p.parsed.y || 0), 0);
    const hasPrev = pts.some(z => z.dataset && z.dataset._prev);
    const rows0 = (tooltip.body || []).map((b, i) => {
      const p = pts[i] || {}, ds = p.dataset || {}, lab = ds.label || '';
      let line = (b.lines || []).join(' '), name = line, val = '';
      if (lab && line.startsWith(lab + ': ')) { name = lab; val = line.slice(lab.length + 2); }
      else { const k = line.lastIndexOf(': '); if (k > 0) { name = line.slice(0, k); val = line.slice(k + 2); } }
      const lc = (tooltip.labelColors || [])[i] || {};
      const col = typeof ds.borderColor === 'string' ? ds.borderColor : (lc.borderColor || lc.backgroundColor || 'var(--accent)');
      const pct = share && total ? ((+p.parsed.y || 0) / total * 100).toFixed(1) + '%' : '';
      // (2026-11-20) ลูกศรเทียบกับเส้นเทียบของตัวเดียวกัน (dataset._k ตรงกัน): เขียว = ดีกว่า · แดง = แย่กว่า · dataset._inv = true ยิ่งน้อยยิ่งดี · null = ไม่ตัดสิน (เทา)
      let arrow = '';
      if (hasPrev) { const q = !ds._prev && ds._k != null ? pts.find(z => z.dataset && z.dataset._prev && z.dataset._k === ds._k) : null, cv = +p.raw, pv = q ? +q.raw : NaN;
        const dir = q && p.raw != null && q.raw != null && isFinite(cv) && isFinite(pv) && cv !== pv ? (cv > pv ? 1 : -1) : 0;
        arrow = `<em class="ui-ctip-a${dir ? (ds._inv == null ? '' : (dir > 0) !== !!ds._inv ? ' up' : ' dn') : ''}">${dir > 0 ? '▲' : dir < 0 ? '▼' : ''}</em>`; }
      return [!!ds._prev, `<div class="ui-ctip-r${ds._prev ? ' is-prev' : ''}"><i${/tiktok/i.test(name) ? ' class="ui-tt"' : ''} style="--c:${esc(col)}"></i><span>${esc(name)}</span><b>${esc(val)}</b>${share ? `<em>${pct}</em>` : arrow}</div>`];
    });
    // (2026-11-20) เส้นเทียบ (dataset._prev) แยกไว้ใต้เส้นคั่น พร้อมหัวข้อบอกว่าเทียบกับวันไหน (dataset._prevTitles[index])
    const prevRows = rows0.filter(r => r[0]).map(r => r[1]).join('');
    const pDs = (pts.find(q => q.dataset && q.dataset._prev) || {}).dataset, pIdx = (pts[0] || {}).dataIndex, pTitle = pDs && pDs._prevTitles ? pDs._prevTitles[pIdx] : '';
    const rows = rows0.filter(r => !r[0]).map(r => r[1]).join('') + (prevRows ? `<div class="ui-ctip-sep">${esc(pTitle || 'ช่วงเทียบ')}</div>${prevRows}` : '');
    const foot = (tooltip.footer || []).filter(Boolean).map(f => {
      const k = f.lastIndexOf(': ');
      return k > 0 ? `<div class="ui-ctip-f"><span>${esc(f.slice(0, k))}</span><b>${esc(f.slice(k + 2))}</b></div>` : `<div class="ui-ctip-f"><span>${esc(f)}</span></div>`;
    }).join('');
    el.innerHTML = `<div class="ui-ctip-h">${esc((tooltip.title || []).join(' '))}</div>${rows}${foot}`;
    const w = el.offsetWidth, h = el.offsetHeight, x = tooltip.caretX, ox = chart.canvas.offsetLeft, oy = chart.canvas.offsetTop;
    let left = x + 16; if (left + w > chart.width) left = x - w - 16;
    const top = Math.max(0, Math.min(tooltip.caretY - h / 2, chart.height - h));
    el.style.left = (ox + Math.max(0, left)) + 'px'; el.style.top = (oy + top) + 'px'; el.style.opacity = 1;
  }
  const crosshair = {
    id: 'uiCrosshair',
    afterDatasetsDraw(chart) {
      if (chart.config.type !== 'line') return;
      const act = chart.tooltip && chart.tooltip.getActiveElements ? chart.tooltip.getActiveElements() : [];
      if (!act.length) return;
      const x = act[0].element.x, { top, bottom } = chart.chartArea, ctx = chart.ctx;
      ctx.save(); ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--text3').trim() || '#888';
      ctx.globalAlpha = .55; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke(); ctx.restore();
    }
  };
  function setupCharts() {
    if (!window.Chart || window.Chart.__ui) return;
    window.Chart.__ui = true;
    window.Chart.register(crosshair);
    const t = window.Chart.defaults.plugins.tooltip;
    t.enabled = false; t.external = chartTip;
  }
  setupCharts();

  /* ───────── 4) Tooltip ตอนชี้เมาส์ ───────── */
  let tipEl = null, tipFor = null;
  function hideTip() { if (tipEl) tipEl.classList.remove('is-on'); tipFor = null; }
  function placeTip(t) {
    const r = t.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    let top = r.top - h - 8; if (top < 8) top = r.bottom + 8;
    if (top + h > innerHeight - 8) top = Math.max(8, innerHeight - h - 8);
    tipEl.style.top = top + 'px';
    tipEl.style.left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 8)) + 'px';
  }
  function showTip(t, text, img, html) {
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'ui-tip'; tipEl.setAttribute('role', 'tooltip'); }
    portal(tipEl); tipFor = t;
    // (2026-10-14) data-tip-img = ภาพตอนชี้เมาส์ (เช่น ภาพแอด / ปกคลิป) · ข้อความใน data-tip แสดงใต้ภาพ
    if (img) {
      tipEl.textContent = ''; tipEl.classList.add('has-img');
      const im = document.createElement('img'); im.className = 'ui-tip-img'; im.alt = ''; im.referrerPolicy = 'no-referrer';
      im.onload = () => { if (tipFor === t) placeTip(t); };
      im.onerror = () => { im.replaceWith(Object.assign(document.createElement('div'), { className: 'ui-tip-noimg', textContent: 'โหลดภาพไม่ได้ (ลิงก์ภาพอาจหมดอายุ)' })); if (tipFor === t) placeTip(t); };
      im.src = img; tipEl.appendChild(im);
      if (text) { const c = document.createElement('div'); c.textContent = text; tipEl.appendChild(c); }
    } else if (html) { tipEl.classList.remove('has-img'); tipEl.classList.add('is-html'); tipEl.innerHTML = text; }   // ⓘ แบบเดิม (เนื้อหาจากโค้ดเว็บเอง)
    else { tipEl.classList.remove('has-img', 'is-html'); tipEl.textContent = text; }
    if (!html) tipEl.classList.remove('is-html');
    placeTip(t);
    tipEl.classList.add('is-on');
  }
  // (2026-10-20) ⓘ แบบเดิมที่ต้อง "คลิก" (.ads-info-wrap + กล่อง .ads-info-popover) → ชี้เมาส์แล้วขึ้นกล่องเดียวกับ data-tip ทั้งเว็บ
  //   เฉพาะกล่องที่ปุ่มเป็นไอคอน ⓘ (กล่องที่เป็นปุ่มเลือก เช่น "เลือกสินค้า" ยังคลิกเหมือนเดิม)
  function infoWrap(el) {
    const w = el && el.closest && el.closest('.ads-info-wrap'); if (!w) return null;
    const icon = [...w.children].find(c => c.tagName === 'SPAN' && c.textContent.trim() === 'ⓘ'); if (!icon) return null;
    const p = w.querySelector('.ads-info-popover, [id^="tip-"]'); if (!p || p.contains(el)) return null;
    const html = p.innerHTML.trim(); return html ? [w, html, null, true] : null;
  }
  // (2026-12-09) ⓘ แบบแบ่งหัวข้อ: <span class="ui-i" data-ib='{"t":"หัวข้อ","d":"อธิบาย 1 บรรทัด","y":["นับ"],"n":["ไม่นับ"],"r":[["สูตร","..."]],"s":"ที่มา"}'>ⓘ</span>
  //   สร้างจากโค้ดด้วย uiInfo({...}) · ป้ายหัวตาราง uiBasis() = หักยกเลิก / คืนแล้ว · uiBasis('TikTok') = ตัวเลขที่ TikTok นับ (รวมยกเลิก / คืน)
  const escH = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function ibHtml(o) {
    const row = (k, v) => `<span class="ui-ib-k">${escH(k)}</span><span>${v}</span>`;
    let g = '';
    if (o.y && o.y.length) g += row('นับ', o.y.map(x => `<span class="ui-ib-m y">✓</span>${escH(x)}`).join('<br>'));
    if (o.n && o.n.length) g += row('ไม่นับ', o.n.map(x => `<span class="ui-ib-m n">✕</span>${escH(x)}`).join('<br>'));
    (o.r || []).forEach(x => { g += row(x[0], escH(x[1])); });
    return `<div class="ui-ib">${o.t ? `<div class="ui-ib-t">${escH(o.t)}</div>` : ''}${o.d ? `<div class="ui-ib-d">${escH(o.d)}</div>` : ''}`
      + `${g ? `<div class="ui-ib-g">${g}</div>` : ''}${o.s ? `<div class="ui-ib-s">ที่มา: ${escH(o.s)}</div>` : ''}</div>`;
  }
  window.uiInfo = o => `<span class="ui-i" data-ib="${escH(JSON.stringify(o))}">ⓘ</span>`;
  const BASIS_NET = { t: 'ยอดขายจริง', y: ['ออเดอร์ที่ขายสำเร็จ'], n: ['ยกเลิก', 'คืนเงิน / คืนสินค้า'] };
  window.uiBasis = plat => plat
    ? `<span class="ui-basis gross" data-ib="${escH(JSON.stringify({ t: `ตัวเลขที่ ${plat} นับ`, d: `ใช้ดูผลของ Ads ตามที่ ${plat} รายงาน ไม่ใช่ยอดขายจริง`, y: ['ออเดอร์ที่ลูกค้ากดสั่ง', 'ยกเลิก / คืนภายหลัง'], r: [['ต่างจากยอดจริง', 'ยังไม่หักยกเลิก / คืน จึงมักสูงกว่ายอดขายจริง · ไม่ใช้รวมกับยอดขาย']] }))}">${escH(plat)} นับ · รวมยกเลิก</span>`
    : `<span class="ui-basis" data-ib="${escH(JSON.stringify(BASIS_NET))}">หักยกเลิก / คืนแล้ว</span>`;
  function tipTarget(e) {
    const ib = e.target.closest && e.target.closest('[data-ib]');
    if (ib) { try { return [ib, ibHtml(JSON.parse(ib.getAttribute('data-ib'))), null, true]; } catch (_) { return null; } }
    const iw = infoWrap(e.target); if (iw) return iw;
    const t = e.target.closest && e.target.closest('[data-tip], [data-tip-img], [title], .ui-trunc');
    if (!t) return null;
    // (2026-10-14) title ของเบราว์เซอร์ (กล่องดำ) → ย้ายไปใช้กล่อง tooltip กลางหน้าตาเดียวกันทั้งเว็บ
    //   โค้ดหน้าไหนตั้ง title ใหม่ทีหลัง (หรือล้างเป็นค่าว่าง) ก็ตามทันในการชี้ครั้งถัดไป · ช่องกรอกข้อมูลคง title เดิมของเบราว์เซอร์
    if (t.hasAttribute('title') && !(t instanceof SVGElement) && !/^(SELECT|INPUT|TEXTAREA|OPTION)$/.test(t.tagName)) {
      const v = t.getAttribute('title'); t.removeAttribute('title');
      if (v && v.trim()) { t.setAttribute('data-tip', v); t.dataset.tipT = '1'; }
      else if (t.dataset.tipT) { t.removeAttribute('data-tip'); delete t.dataset.tipT; return null; }
      if (!t.hasAttribute('data-tip')) return null;
    }
    if (t.hasAttribute('data-tip-img')) return [t, t.getAttribute('data-tip') || '', t.getAttribute('data-tip-img')];
    if (t.hasAttribute('data-tip')) return [t, t.getAttribute('data-tip')];
    return t.scrollWidth > t.clientWidth + 1 ? [t, t.textContent.trim()] : null;
  }
  document.addEventListener('mouseover', e => { const r = tipTarget(e); if (!r) { if (tipFor && !tipFor.contains(e.target)) hideTip(); return; } if (r[0] !== tipFor) showTip(r[0], r[1], r[2], r[3]); });
  // คลิก ⓘ แบบเดิม: ไม่เปิดกล่องลอยแบบเก่าแล้ว (กันค้าง / หน้าตาไม่เหมือนกัน) · แตะบนมือถือ = โชว์ tooltip เดียวกัน
  document.addEventListener('click', e => { const r = infoWrap(e.target); if (!r) return; e.stopPropagation(); e.preventDefault(); if (tipFor === r[0]) hideTip(); else showTip(r[0], r[1], r[2], r[3]); }, true);
  document.addEventListener('focusin', e => { const r = tipTarget(e); if (r) showTip(r[0], r[1], r[2], r[3]); });
  document.addEventListener('focusout', hideTip);
  addEventListener('scroll', hideTip, true);

  /* ───────── 2) ช่องวันที่ / เดือน ───────── */
  let pop = null, popFor = null, view = null;
  function closePop() { if (pop) { pop.remove(); pop = null; popFor = null; } }

  function setValue(input, v) {
    input.value = v;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function inRange(input, s) {
    const min = input.getAttribute('min'), max = input.getAttribute('max');
    return !(min && s < min) && !(max && s > max);
  }
  function place(btn) {
    const r = btn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    let top = r.bottom + 6; if (top + h > innerHeight - 8 && r.top - h - 6 > 8) top = r.top - h - 6;
    pop.style.top = top + 'px';
    pop.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
  }
  function drawDay(input, btn) {
    const sel = input.value, today = iso(new Date());
    const first = new Date(view.getFullYear(), view.getMonth(), 1), start = new Date(first); start.setDate(1 - first.getDay());
    let cells = '';
    for (let i = 0; i < 42; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const s = iso(d), out = d.getMonth() !== view.getMonth(), ok = inRange(input, s);
      cells += `<button type="button" class="ui-cal-d${out ? ' is-out' : ''}${s === today ? ' is-today' : ''}" data-v="${s}"${s === sel ? ' aria-selected="true"' : ''}${ok ? '' : ' disabled'}>${d.getDate()}</button>`;
    }
    pop.innerHTML = `<div class="ui-cal-h"><button type="button" class="ui-cal-nav" data-nav="-1" aria-label="เดือนก่อน">‹</button>
      <b>${ML[view.getMonth()]} ${view.getFullYear() + 543}</b><button type="button" class="ui-cal-nav" data-nav="1" aria-label="เดือนถัดไป">›</button></div>
      <div class="ui-cal-w">${WD.map(w => `<span>${w}</span>`).join('')}</div><div class="ui-cal-g">${cells}</div>
      <div class="ui-cal-f"><button type="button" class="ui-cal-link" data-v="${today}"${inRange(input, today) ? '' : ' disabled'}>วันนี้</button></div>`;
    place(btn);
  }
  function drawMonth(input, btn) {
    const sel = input.value, y = view.getFullYear(), now = new Date(), cur = now.getFullYear() + '-' + pad(now.getMonth() + 1);
    let cells = '';
    for (let m = 0; m < 12; m++) {
      const s = y + '-' + pad(m + 1), ok = inRange(input, s);
      cells += `<button type="button" class="ui-cal-m${s === cur ? ' is-today' : ''}" data-v="${s}"${s === sel ? ' aria-selected="true"' : ''}${ok ? '' : ' disabled'}>${MS[m]}</button>`;
    }
    pop.innerHTML = `<div class="ui-cal-h"><button type="button" class="ui-cal-nav" data-nav="-12" aria-label="ปีก่อน">‹</button>
      <b>${y + 543}</b><button type="button" class="ui-cal-nav" data-nav="12" aria-label="ปีถัดไป">›</button></div><div class="ui-cal-mg">${cells}</div>`;
    place(btn);
  }
  function open(input, btn) {
    if (popFor === input) { closePop(); return; }
    closePop();
    const isMonth = input._uiKind === 'month';
    view = parse(input.value) || parse(input.getAttribute('max')) || new Date();
    view = new Date(view.getFullYear(), view.getMonth(), 1);
    pop = document.createElement('div'); pop.className = 'ui-cal'; pop.setAttribute('role', 'dialog');
    portal(pop); popFor = input;
    const draw = () => (isMonth ? drawMonth : drawDay)(input, btn);
    pop.addEventListener('click', e => {
      e.stopPropagation();   // คลิกในปฏิทินไม่ให้เมนูอื่นของหน้า (เช่น เมนูช่วงวันที่) ปิดตัวเอง
      const nav = e.target.closest('[data-nav]');
      if (nav) { view.setMonth(view.getMonth() + +nav.dataset.nav); draw(); return; }
      const pick = e.target.closest('[data-v]');
      if (pick && !pick.disabled) { setValue(input, pick.dataset.v); closePop(); btn.focus(); }
    });
    draw();
    const s = pop.querySelector('[aria-selected="true"]') || pop.querySelector('.is-today:not([disabled])'); if (s) s.focus();
  }

  function enhance(input) {
    if (input._uiBtn || input.hasAttribute('data-native')) return;
    const kind = input.getAttribute('type');
    input._uiKind = kind;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ui-datebtn';
    btn.setAttribute('aria-label', input.getAttribute('aria-label') || input.title || (kind === 'month' ? 'เลือกเดือน' : 'เลือกวันที่'));
    btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg><span></span>';
    const label = btn.querySelector('span');
    const sync = () => {
      const v = input.value;
      label.textContent = (kind === 'month' ? showMonth(v) : showDate(v)) || (kind === 'month' ? 'เลือกเดือน' : 'เลือกวันที่');
      btn.classList.toggle('is-empty', !v);
      btn.disabled = input.disabled;
    };
    // โค้ดเดิมที่สั่ง input.value = '...' → ปุ่มเปลี่ยนตามทันที
    const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    Object.defineProperty(input, 'value', { configurable: true, get() { return proto.get.call(this); }, set(v) { proto.set.call(this, v); sync(); } });
    new MutationObserver(sync).observe(input, { attributes: true, attributeFilter: ['disabled', 'value'] });
    input.addEventListener('change', sync);
    input.classList.add('ui-native-hidden');
    input.setAttribute('tabindex', '-1');
    input.after(btn);
    input._uiBtn = btn;
    btn.addEventListener('click', () => open(input, btn));
    sync();
  }
  function enhanceAll(root) {
    (root || document).querySelectorAll('input[type="date"], input[type="month"]').forEach(enhance);
  }

  document.addEventListener('click', e => { if (pop && !pop.contains(e.target) && !(popFor && popFor._uiBtn && popFor._uiBtn.contains(e.target))) closePop(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && pop) { const b = popFor && popFor._uiBtn; closePop(); if (b) b.focus(); } });
  addEventListener('resize', () => { closePop(); queueFit(); });
  addEventListener('scroll', e => { if (pop && !pop.contains(e.target)) closePop(); }, true);

  function start() {
    setupCharts();
    enhanceAll();
    fitAll();
    new MutationObserver(muts => {
      for (const m of muts) for (const n of m.addedNodes) if (n.nodeType === 1) {
        if (n.matches && n.matches('input[type="date"], input[type="month"]')) enhance(n); else if (n.querySelector) enhanceAll(n);
      }
      queueFit();
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    if (document.fonts) document.fonts.ready.then(queueFit);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  // (2026-11-18) % ค่า Ads เป็นตัวหลัก · ROAS ตัวเล็กข้าง ๆ — ใช้ตัวเดียวทุกหน้า (ค่า Ads ÷ ยอดขาย · ยิ่งต่ำยิ่งดี)
  window.adPctOf = (rev, ads) => rev > 0 && ads > 0 ? ads / rev * 100 : null;
  // (2026-12-15) ตัวเลขดี / ไม่ดี แบบเดียวทั้งเว็บ: j = 1 ดี / -1 ไม่ดี / 0 หรือ null ปกติ · dir = 1 สูงกว่าค่าที่เทียบ (▲) / -1 ต่ำกว่า (▼) / 0 ไม่มีลูกศร
  window.uiGBc = (j, dir) => j > 0 || j < 0 ? (j > 0 ? 'ui-gd' : 'ui-bd') + (dir > 0 ? ' hi' : dir < 0 ? ' lo' : '') : '';
  window.uiGB = (html, j, dir) => { const c = window.uiGBc(j, dir); return c ? `<span class="${c}">${html}</span>` : html; };
  // % ค่า Ads ยิ่งต่ำยิ่งดี: ดี = ต่ำกว่าเกณฑ์ (▼) · ไม่ดี = สูงกว่าเกณฑ์ (▲) · j (ไม่บังคับ) = 1 ดี / -1 ไม่ดี
  const adpB = (txt, j) => j > 0 || j < 0 ? `<b class="${window.uiGBc(j, j > 0 ? -1 : 1)}">${txt}</b>` : `<b>${txt}</b>`;
  window.adPctHtml = (rev, ads, j) => { const p = window.adPctOf(rev, ads); return p == null ? '—' : `<span class="ui-adp">${adpB(p.toFixed(1) + '%', j)}<small><span class="ui-adp-w">ROAS </span>${(rev / ads).toFixed(2)}x</small></span>`; };
  // จากค่า ROAS ตรง ๆ (เช่นตัวเลขที่ Platform นับให้) · col = สีของตัว % (ถ้ามี) · lbl = คำนำหน้าตัวเล็ก (ค่าเริ่ม ROAS)
  window.adPctR = (r, col, lbl) => !(r > 0) || !isFinite(r) ? '—' : `<span class="ui-adp">${col === 'var(--good)' || col === 'var(--green)' ? adpB((100 / r).toFixed(1) + '%', 1) : col === 'var(--bad)' || col === 'var(--red)' ? adpB((100 / r).toFixed(1) + '%', -1) : `<b${col ? ` style="color:${col};"` : ''}>${(100 / r).toFixed(1)}%</b>`}<small><span class="ui-adp-w">${lbl || 'ROAS'} </span>${(+r).toFixed(2)}x</small></span>`;
  window.adPctChip = (cur, prev, tip) => { if (cur == null || prev == null) return `<span class="ui-chip"${tip ? ` title="${String(tip).replace(/"/g, '&quot;')}"` : ''}>—</span>`; const d = cur - prev;
    return `<span class="ui-chip ${Math.abs(d) < 0.5 ? '' : d < 0 ? 'up' : 'dn'}"${tip ? ` title="${String(tip).replace(/"/g, '&quot;')}"` : ''}>${+d.toFixed(1) > 0 ? '▲ ' : +d.toFixed(1) < 0 ? '▼ ' : ''}${Math.abs(d).toFixed(1)}</span>`; };   // (2026-12-15) เมฆเลือก: ▲▼ + ตัวเลขเปล่า (เดิม +1.7 pt)
  // (2026-12-15) ป้ายเทียบ "ช่วงเดียวกันของเดือนก่อน" ในตาราง / การ์ด — ใช้ตัวเดียวทุกหน้า
  //   uiCmp(ค่านี้, ค่าเดือนก่อน, { dir: 1 สูงขึ้น = ดี / -1 ต่ำลง = ดี / 0 ไม่ตัดสิน (เทา), pt: true = ตัวเลขเป็น % → บอกส่วนต่างของ % ตรง ๆ, tip: ข้อความตอนชี้ })
  //   เปลี่ยนน้อยกว่า 3% (หรือ % ต่างไม่ถึง 0.3) = เทา · ไม่มีค่าเดือนก่อน = ไม่แสดง (คืน '')
  window.uiCmp = (cur, prev, o) => {
    o = o || {}; if (cur == null || prev == null || !isFinite(cur) || !isFinite(prev)) return '';
    const esc = t => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    let txt, small, s;
    if (o.pt) { s = cur - prev; txt = Math.abs(s).toFixed(1); small = Math.abs(s) < 0.3; }   // (เมฆเลือก) ตัวเลขที่เป็น % อยู่แล้ว: บอกส่วนต่างเป็นหน่วย ไม่มี % (21.5% → 22.1% = ▲0.6) · ค่าทั้งสองอยู่ในข้อความตอนชี้
    else { if (!prev) return ''; s = (cur - prev) / Math.abs(prev) * 100; if (!isFinite(s)) return ''; const a1 = +Math.abs(s).toFixed(1); txt = (a1 >= 999 ? '999+' : a1.toFixed(a1 >= 100 ? 0 : 1)) + '%'; small = Math.abs(s) < 3; }
    if (txt === '0.0%' || txt === '0.0') s = 0;
    const ar = s > 0 ? '▲' : s < 0 ? '▼' : '';
    const cls = small || !o.dir ? '' : (s > 0) === (o.dir > 0) ? ' up' : ' dn';
    return `<span class="ui-chip ui-cmp${cls}"${o.tip ? ` data-tip="${esc(o.tip)}"` : ''}>${ar}${ar ? ' ' : ''}${txt}</span>`;
  };
  window.UI = { fit: queueFit, enhanceDates: enhanceAll, showDate, showMonth, setupCharts };
})();

/* (2026-10-20) กล่องยืนยัน / แจ้งเตือน / ถามข้อความ ของเว็บเอง แทน confirm / alert / prompt ของเบราว์เซอร์
   (กล่องของเบราว์เซอร์มีชื่อเว็บ "… บอกว่า" และแต่งสีไม่ได้)
   uiConfirm(หัวข้อ, { text, ok, cancel, tone: 'good' | 'bad' | 'pri', icon }) → Promise<true/false>
   uiAlert(หัวข้อ, { text, tone, icon })                                       → Promise (ปิดแล้ว)
   uiPrompt(หัวข้อ, { text, value, placeholder, ok, type })                     → Promise<ข้อความ | null>
   Enter = ยืนยัน · Esc / คลิกนอกกล่อง = ยกเลิก */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function open(o) {
    return new Promise(res => {
      if (!o.text && /\n/.test(o.title || '')) { const t = String(o.title), i = t.indexOf('\n'); o = { ...o, title: t.slice(0, i).trim(), text: t.slice(i + 1).trim() }; }
      const tone = o.tone || 'pri', single = !!o.single, inp = !!o.input;
      const icon = o.icon || (tone === 'good' ? '✓' : tone === 'bad' ? '!' : 'i');
      const prev = document.activeElement;
      const bg = document.createElement('div'); bg.className = 'ui-dlg-bg';
      bg.innerHTML = `<div class="ui-dlg" role="dialog" aria-modal="true"><div class="hd"><span class="ic ${tone}">${esc(icon)}</span><div class="tx"><div class="t">${esc(o.title || '')}</div>${o.text ? `<div class="b">${esc(o.text)}</div>` : ''}</div></div>`
        + (inp ? `<input class="in" type="${o.type === 'password' ? 'password' : 'text'}" value="${esc(o.value || '')}" placeholder="${esc(o.placeholder || '')}">` : '')
        + `<div class="ft">${single ? '' : `<button type="button" class="btn ghost" data-v="0">${esc(o.cancel || 'ยกเลิก')}</button>`}<button type="button" class="btn ${tone}" data-v="1">${esc(o.ok || 'ตกลง')}</button></div></div>`;
      const field = bg.querySelector('.in');
      const done = v => { document.removeEventListener('keydown', onKey, true); bg.remove(); try { prev && prev.focus && prev.focus(); } catch (e) {} res(v); };
      const yes = () => done(inp ? field.value : single ? undefined : true), no = () => done(inp ? null : single ? undefined : false);
      const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); no(); } else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); yes(); } };
      bg.addEventListener('mousedown', e => { if (e.target === bg) no(); });
      bg.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => b.dataset.v === '1' ? yes() : no()));
      document.addEventListener('keydown', onKey, true);
      document.body.appendChild(bg);
      setTimeout(() => { if (field) { field.focus(); field.select(); } else bg.querySelector('[data-v="1"]').focus(); }, 0);
    });
  }
  window.uiConfirm = (title, o = {}) => open({ ...o, title });
  window.uiAlert = (title, o = {}) => open({ ...o, title, single: true });
  window.uiPrompt = (title, o = {}) => open({ ...o, title, input: true });
})();

/* (2026-10-26) กันหน้าเด้งตอนโหลดข้อมูลใหม่ — ใช้ทุกหน้า (dashboard / upload / admin / health)
   ต้นเหตุ: หลายหน้าเปลี่ยนกล่องเป็นข้อความ "กำลังโหลด…" ระหว่างรอข้อมูล กล่องจึงยุบเหลือบรรทัดเดียว แล้วยืดกลับตอนข้อมูลมา → ทั้งหน้าเด้ง
   วิธีแก้กลาง: ตอนกล่องถูกเปลี่ยนเป็นข้อความกำลังโหลด ล็อกความสูงกล่องไว้เท่าเดิม (ถ้าเป็นแถวในตาราง ล็อกที่กรอบตาราง)
   แล้วปล่อยคืนทันทีที่ข้อมูลจริงเขียนลงกล่องนั้น (หรือกล่องข้างใน / กล่องที่ครอบ) · กันค้าง: ปล่อยเองหลัง 12 วินาที */
(function () {
  const D = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  if (!D || !D.set || Element.prototype.__uiHoldPatched) return;
  Object.defineProperty(Element.prototype, '__uiHoldPatched', { value: true });
  const PH = /กำลังโหลด|กำลังคำนวณ|กำลังดึง|loading/i, TBL = { TBODY: 1, THEAD: 1, TFOOT: 1, TR: 1, TABLE: 1 }, HELD = new Set();
  const release = t => {
    if (!HELD.has(t)) return; HELD.delete(t); clearTimeout(t.__uiHoldTimer);
    const prev = t.__uiHoldPrev || ''; requestAnimationFrame(() => { t.style.minHeight = prev; });
  };
  Object.defineProperty(Element.prototype, 'innerHTML', {
    configurable: true, enumerable: D.enumerable, get: D.get,
    set(v) {
      let hold = null;
      try {
        const s = typeof v === 'string' ? v : '';
        if (s && s.length < 700 && PH.test(s) && this.isConnected) {
          const t = TBL[this.tagName] ? (((this.closest && this.closest('table')) || this).parentElement || this) : this;
          const h = t.offsetHeight;
          if (h > 80 && !HELD.has(t)) { t.__uiHoldPrev = t.style.minHeight || ''; t.style.minHeight = h + 'px'; HELD.add(t); clearTimeout(t.__uiHoldTimer); t.__uiHoldTimer = setTimeout(() => release(t), 12000); }
        } else if (HELD.size) {
          hold = [...HELD].filter(t => t === this || t.contains(this) || this.contains(t));
        }
      } catch (e) { hold = null; }
      D.set.call(this, v);
      if (hold && hold.length) hold.forEach(release);
    }
  });
})();

// (2026-12-02) ล็อกหัวตารางทุกหน้า: เลื่อนลงแล้วหัวคอลัมน์ค้างใต้แถบบน (ไม่ต้องใส่อะไรในหน้า)
//   ตารางที่อยู่ในกล่องเลื่อนซ้ายขวา (overflow) ทำให้หัวค้างไม่ได้ → ตารางกว้างพอดีกล่อง = เปลี่ยนกล่องเป็น overflow:clip (หน้าตาเหมือนเดิม)
//   ตารางกว้างกว่ากล่อง = กล่องสูงไม่เกินจอ เลื่อนในกล่อง หัวค้างบนกล่อง · หัว 2 ชั้นซ้อนกันถูก
//   ข้าม: ตารางสั้น (ไม่เกินจอ) · ในแผงข้าง / กล่องป๊อปอัป / ที่พิมพ์ · ตารางที่ใส่ data-no-stick
(function () {
  'use strict';
  const BAR = '.topbar, .wh-top, .up-topbar, body > nav, .page-header';
  const SKIP = '[data-no-stick], .mk-tbl, .tr-dw, #trDw, .ui-modal, dialog, .wh-dlg, #dlg, #printArea, .ads-info-popover, .ui-dd-menu';
  const isScroll = v => /auto|scroll|hidden/.test(v);
  function barH() {
    let h = 0;
    document.querySelectorAll(BAR).forEach(e => { const cs = getComputedStyle(e); if ((cs.position === 'sticky' || cs.position === 'fixed') && e.offsetHeight && e.offsetHeight < innerHeight / 3) h = Math.max(h, (parseFloat(cs.top) || 0) + e.offsetHeight); });
    return h;
  }
  function fix(t, top) {
    let base = top;
    for (let p = t.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      const cs = getComputedStyle(p); if (!p.dataset.stk && !isScroll(cs.overflowX) && !isScroll(cs.overflowY)) continue;
      if (!p.dataset.stk && /auto|scroll/.test(cs.overflowY) && (cs.maxHeight !== 'none' || p.scrollHeight > p.clientHeight + 2)) {          // กล่อง / พื้นที่ที่ตั้งใจให้เลื่อนขึ้นลงอยู่แล้ว → ไม่แตะ หัวค้างบนกล่อง
        const r = p.getBoundingClientRect(); base = p.clientHeight >= innerHeight - 8 ? Math.max(0, top - Math.max(0, r.top)) : 0; break;   // พื้นที่เลื่อนทั้งหน้า = เว้นแถบบน
      }
      if (!p.dataset.stk) { p.dataset.ox = p.style.overflowX; p.dataset.oy = p.style.overflowY; }   // จำค่าเดิมไว้คืน
      const back = () => { p.style.overflowX = p.dataset.ox || ''; p.style.overflowY = p.dataset.oy || ''; p.style.maxHeight = ''; };
      const wide = t.scrollWidth > p.clientWidth + 1;
      if (!wide) { if (p.dataset.stk === 'box') back(); p.style.overflowX = 'clip'; if (/hidden|clip/.test(getComputedStyle(p).overflowY)) p.style.overflowY = 'clip'; p.dataset.stk = 'clip'; continue; }
      back();
      p.style.overflowX = 'auto'; p.style.overflowY = 'auto'; p.style.maxHeight = `calc(100vh - ${Math.round(top) + 16}px)`; p.dataset.stk = 'box'; base = 0; break;   // ตารางกว้าง → เลื่อนในกล่อง
    }
    let y = base;
    [...t.tHead.rows].forEach(row => {
      [...row.cells].forEach(c => {
        c.style.position = 'sticky'; c.style.top = y + 'px';
        const cs = getComputedStyle(c);
        const z = parseInt(cs.zIndex) || 0, lft = cs.position === 'sticky' && cs.left !== 'auto' && !c.dataset.stz;   // ช่องหัวที่ค้างซ้ายอยู่แล้ว (เช่นคอลัมน์วันที่) ต้องอยู่บนช่องอื่นเสมอ
        if (lft || c.dataset.stz === 'L') { c.dataset.stz = 'L'; c.style.zIndex = String(Math.max(z, 5)); } else { c.dataset.stz = 'N'; if (z < 3) c.style.zIndex = '3'; }
        const bg = cs.backgroundColor, a = (bg.match(/rgba\([^)]*,\s*([\d.]+)\)/) || [])[1];
        if (bg === 'transparent' || a === '0') c.style.setProperty('background-color', 'var(--bg2, #fff)', 'important');
        else if (a != null && +a < 1 && cs.backgroundImage === 'none') { c.style.setProperty('background-image', `linear-gradient(${bg},${bg})`, 'important'); c.style.setProperty('background-color', 'var(--bg2, #fff)', 'important'); }   // important = ชนะ CSS ที่ตั้ง !important ไว้ (เช่น หัวคอลัมน์ที่แก้ได้)   // สีกลุ่มโปร่งแสง → ซ้อนบนพื้นทึบ ตัวเลขข้างหลังไม่โผล่
      });
      if (row === t.tHead.rows[t.tHead.rows.length - 1]) [...row.cells].forEach(c => { if (!c.style.boxShadow) c.style.boxShadow = 'inset 0 -1px 0 var(--border)'; });   // เส้นใต้หัว (border-collapse หายตอนค้าง)
      y += row.offsetHeight;
    });
    t.dataset.stuck = '1';
  }
  let timer = 0;
  function run() {
    timer = 0;
    const top = barH(), H = innerHeight;
    document.querySelectorAll('table').forEach(t => {
      if (!t.tHead || !t.tHead.rows.length || !t.offsetParent || t.closest(SKIP)) return;
      if (!t.dataset.stuck && t.offsetHeight < H - top - 60) return;    // ตารางสั้น ไม่ต้องล็อก
      try { fix(t, top); } catch (e) { /* ข้ามตารางที่มีปัญหา ไม่ให้ทั้งหน้าพัง */ }
    });
  }
  const later = () => { if (!timer) timer = setTimeout(run, 200); };
  function start() {
    run();
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
    addEventListener('resize', later);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
