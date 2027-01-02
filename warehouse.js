// warehouse.js (2026-11-23) — หน้า Warehouse: พิมพ์ใบปะหน้า TikTok จากระบบเราเอง (สั่งจัดส่ง + ดึงใบปะหน้า) / สรุปการจัดส่ง / ประวัติการพิมพ์
// ข้อมูลทั้งหมดมาจาก Edge Function `wh-labels` (อ่านสดจาก TikTok + ตารางประวัติ wh_print_log) — หน้านี้ไม่อ่านตารางตรง ๆ
// ช่วงทดสอบ: เข้าได้เฉพาะบัญชีผู้ดูแลระบบ
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const fmtDT = d => `${d.getDate()} ${MON[d.getMonth()]} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const fmtT = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const toLocalInput = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const num = n => Number(n || 0).toLocaleString('en-US');
  const CHUNK = 20;   // จำนวนคำสั่งซื้อต่อ 1 ครั้งที่ส่งให้ระบบหลังบ้าน

  // (2026-12-01) ตัวเลือกวันที่แบบ Dashboard: ปุ่มเดียว → แผง ซ้าย = ช่วงลัด (วันนี้ / เมื่อวาน / …) · ขวา = เลือกวัน (ปฏิทินกลาง ui.js)
  //   ค่าจริงยังอยู่ใน <input type=date> เดิม (โค้ดเดิมอ่าน .value ได้เหมือนเดิม) · เลือกแล้วปุ่มค้นหามีจุดแดง → กดค้นหาจึงโหลด
  const DMON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const ymdL = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const daysAgo = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return ymdL(d); };
  const DAYP = [[0, 'วันนี้'], [1, 'เมื่อวาน'], [2, '2 วันก่อน'], [3, '3 วันก่อน']];
  function dayLabel(v) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); if (!m) return 'เลือกวันที่';
    const tag = (DAYP.find(([n]) => daysAgo(n) === v) || [])[1];
    return `${+m[3]} ${DMON[+m[2] - 1]} ${+m[1] + 543}${tag ? ' · ' + tag : ''}`;
  }
  function mkDay(id, btnId) {
    const inp = document.getElementById(id); if (!inp || inp._day) return; inp._day = true;
    const dd = document.createElement('div'); dd.className = 'ui-dd drp wh-day'; dd.id = id + 'Dd';
    dd.innerHTML = `<button class="ui-dd-btn drp-btn" type="button"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg><span></span></button>
      <div class="ui-dd-menu drp-menu"><div class="drp-l"><div class="ui-dd-h">ช่วงลัด</div>${DAYP.map(([n, l]) => `<button class="ui-dd-item" type="button" data-n="${n}">${l}</button>`).join('')}</div>
      <div class="drp-r"><div class="ui-dd-h">เลือกวัน</div><div class="drp-custom"></div><button class="wh-btn pri sm drp-ok" type="button">ตกลง</button></div></div>`;
    const host = inp.parentNode; host.insertBefore(dd, inp); if (host.style && host.style.width) host.style.width = '';
    dd.querySelector('.drp-custom').appendChild(inp); inp.classList.remove('wh-in');
    const lab = dd.querySelector('.drp-btn span'), sb = () => btnId && document.getElementById(btnId);
    const sync = () => {
      lab.textContent = dayLabel(inp.value);
      dd.querySelectorAll('.drp-l [data-n]').forEach(b => { const v = daysAgo(+b.dataset.n); b.disabled = (inp.min && v < inp.min) || (inp.max && v > inp.max); b.setAttribute('aria-selected', v === inp.value ? 'true' : 'false'); });
    };
    const pick = v => { if (v === inp.value) { dd.classList.remove('is-open'); return; } inp.value = v; inp.dispatchEvent(new Event('change', { bubbles: true })); dd.classList.remove('is-open'); };
    inp.addEventListener('change', () => { sync(); const b = sb(); if (b) b.classList.toggle('dirty', inp.value !== inp._applied); });   // เลือกกลับเป็นวันที่แสดงอยู่ = จุดแดงหาย
    dd.querySelector('.drp-btn').onclick = () => { const open = !dd.classList.contains('is-open'); document.querySelectorAll('.wh-day.is-open').forEach(x => x.classList.remove('is-open')); dd.classList.toggle('is-open', open); if (open) { sync(); fitMenu(); } };
    // (2026-12-02) เมนูชิดขวาปุ่มเป็นค่าเริ่ม · ถ้าล้นซ้ายเลยขอบเนื้อหา (ตัวกรองแรกของแถว) ให้ชิดซ้ายแทน
    const fitMenu = () => { const m = dd.querySelector('.drp-menu'); m.style.left = ''; m.style.right = ''; const r = dd.getBoundingClientRect(), main = dd.closest('.wh-main') || document.body, ml = main.getBoundingClientRect().left;
      if (r.right - m.offsetWidth < ml + 8) { m.style.left = '0'; m.style.right = 'auto'; } };
    dd.querySelector('.drp-l').onclick = e => { const b = e.target.closest('[data-n]'); if (b && !b.disabled) pick(daysAgo(+b.dataset.n)); };
    dd.querySelector('.drp-ok').onclick = () => dd.classList.remove('is-open');
    const b0 = sb(); if (b0) b0.addEventListener('click', () => { b0.classList.remove('dirty'); inp._applied = inp.value; });
    inp._daySync = () => { if (inp._applied === undefined) inp._applied = inp.value; sync(); }; sync();
  }
  // (2026-12-19) ช่วงวันที่แบบ Dashboard (สรุปการจัดส่ง / ประวัติการพิมพ์): ช่วงลัด + รายเดือน + กำหนดเอง ตั้งแต่–ถึง
  //   ค่าจริงอยู่ใน <input type=date> 2 ช่อง (from = id เดิม · to = id ใหม่) · เลือกแล้วปุ่มค้นหามีจุดแดง → กดค้นหาจึงโหลด
  const RNGP = [['today', 'วันนี้'], ['yesterday', 'เมื่อวาน'], ['7d', '7 วันที่แล้ว'], ['30d', '30 วันที่แล้ว'], ['thisMonth', 'เดือนนี้'], ['lastMonth', 'เดือนที่แล้ว'], ['3m', '3 เดือนที่แล้ว'], ['ytd', 'ปีนี้']];
  const WH_M0 = '2026-11';   // เดือนแรกที่มีประวัติการพิมพ์ในระบบ (23 พ.ย. 69)
  function rngOf(p) {
    const t = new Date(); t.setHours(0, 0, 0, 0); const y = t.getFullYear(), mo = t.getMonth(), m3 = new Date(t); m3.setMonth(m3.getMonth() - 3);
    return ({ tomorrow: [daysAgo(-1), daysAgo(-1)], today: [ymdL(t), ymdL(t)], yesterday: [daysAgo(1), daysAgo(1)], '7d': [daysAgo(6), ymdL(t)], '30d': [daysAgo(29), ymdL(t)], thisMonth: [ymdL(new Date(y, mo, 1)), ymdL(t)],
      lastMonth: [ymdL(new Date(y, mo - 1, 1)), ymdL(new Date(y, mo, 0))], '3m': [ymdL(m3), ymdL(t)], ytd: [`${y}-01-01`, ymdL(t)] })[p];
  }
  function rngText(a, b) {   // "7 ธ.ค. 2569" · "1–7 ธ.ค. 2569" · "1 พ.ย. – 7 ธ.ค. 2569"
    if (!a || !b) return 'เลือกช่วงเวลา';
    const p = s => s.split('-').map(Number), [ya, ma, da] = p(a), [yb, mb, db] = p(b);
    if (a === b) return `${da} ${DMON[ma - 1]} ${ya + 543}`;
    if (ya === yb && ma === mb) return `${da}–${db} ${DMON[mb - 1]} ${yb + 543}`;
    if (ya === yb) return `${da} ${DMON[ma - 1]} – ${db} ${DMON[mb - 1]} ${yb + 543}`;
    return `${da} ${DMON[ma - 1]} ${ya + 543} – ${db} ${DMON[mb - 1]} ${yb + 543}`;
  }
  //   (2026-12-26) opt.all = มีตัวเลือก "ทั้งหมด" (ไม่กรองวันที่ ค่าว่าง) · opt.m0 = เดือนแรกที่เลือกได้ · opt.fut = เลือกวันล่วงหน้าได้ถึง max ของช่อง (หน้ารับสินค้าตีกลับ) — ใช้กับแท็บติดตามพัสดุ (whtrack.js)
  function mkRange(id, toId, btnId, opt = {}) {
    const M0 = opt.m0 || WH_M0, PS = opt.fut ? [['tomorrow', 'พรุ่งนี้'], ...RNGP] : RNGP;
    const inp = document.getElementById(id), inp2 = document.getElementById(toId); if (!inp || !inp2 || inp._day) return; inp._day = true;
    const dd = document.createElement('div'); dd.className = 'ui-dd drp wh-day wh-rng'; dd.id = id + 'Dd';
    dd.innerHTML = `<button class="ui-dd-btn drp-btn" type="button"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg><span></span></button>
      <div class="ui-dd-menu drp-menu"><div class="drp-l"><div class="ui-dd-h">ช่วงลัด</div>${(opt.all ? [['all', 'ทั้งหมด'], ...PS] : PS).map(([k, l]) => `<button class="ui-dd-item" type="button" data-p="${k}">${l}</button>`).join('')}</div>
      <div class="drp-r"><div class="ui-dd-h">รายเดือน</div><div class="drp-mon"></div><div class="ui-dd-h">กำหนดเอง</div><div class="drp-custom"></div><button class="wh-btn pri sm drp-ok" type="button">ใช้ช่วงนี้</button></div></div>`;
    const host = inp.parentNode; host.insertBefore(dd, inp); if (host.style && host.style.width) host.style.width = '';
    const cu = dd.querySelector('.drp-custom'), dash = document.createElement('span'); dash.textContent = '–'; dash.style.color = 'var(--text3)';
    cu.appendChild(inp); cu.appendChild(dash); cu.appendChild(inp2); inp.classList.remove('wh-in'); inp2.classList.remove('wh-in');
    inp.setAttribute('aria-label', 'ตั้งแต่วันที่'); inp2.setAttribute('aria-label', 'ถึงวันที่');
    const lab = dd.querySelector('.drp-btn span'), mon = dd.querySelector('.drp-mon'), sb = () => btnId && document.getElementById(btnId);
    let last = '', yr = 0;
    const wholeMonth = (a, b) => { if (!a || !b || a.slice(8) !== '01' || a.slice(0, 7) !== b.slice(0, 7)) return ''; const [y, m] = a.split('-').map(Number); return b === ymdL(new Date(y, m, 0)) ? a.slice(0, 7) : ''; };
    const drawMon = sel => {
      const max = ((opt.fut && inp.max) || ymdL(new Date())).slice(0, 7); if (!yr) yr = +((inp2.value || max).slice(0, 4)); const y = yr, minY = +M0.slice(0, 4), maxY = +max.slice(0, 4);
      let h = `<div class="drp-yr"><button type="button" data-y="-1" ${y <= minY ? 'disabled' : ''} aria-label="ปีก่อน">‹</button><b>${y + 543}</b><button type="button" data-y="1" ${y >= maxY ? 'disabled' : ''} aria-label="ปีถัดไป">›</button></div><div class="drp-mg">`;
      for (let m = 1; m <= 12; m++) { const k = y + '-' + String(m).padStart(2, '0'), ok = k >= M0 && k <= max; h += `<button type="button" data-m="${k}"${ok ? '' : ' disabled'}${k === sel ? ' aria-selected="true"' : ''}>${DMON[m - 1]}</button>`; }
      mon.innerHTML = h + '</div>';
    };
    const sync = () => {
      const a = inp.value, b = inp2.value, same = k => { const r = rngOf(k); return r && r[0] === a && r[1] === b; }, whole = wholeMonth(a, b);
      const hit = !a || !b || (whole && last === 'month') ? null : same(last) ? last : (PS.find(([k]) => same(k)) || [])[0] || null;
      lab.textContent = opt.all && !(a && b) ? (a ? 'ตั้งแต่ ' + rngText(a, a) : b ? 'ถึง ' + rngText(b, b) : 'ทั้งหมด') : !a || !b ? 'เลือกช่วงเวลา' : hit ? `${PS.find(([k]) => k === hit)[1]} · ${rngText(a, b)}` : whole ? `${DMON[+whole.slice(5) - 1]} ${+whole.slice(0, 4) + 543}` : rngText(a, b);
      dd.querySelectorAll('.drp-l [data-p]').forEach(x => x.setAttribute('aria-selected', x.dataset.p === (a || b ? hit : 'all') ? 'true' : 'false'));
      drawMon(whole);
      const s = sb(); if (s) s.classList.toggle('dirty', inp._applied !== undefined && `${a}|${b}` !== inp._applied);   // เลือกกลับเป็นช่วงที่แสดงอยู่ = จุดแดงหาย
    };
    const set = (a, b, how) => { const mx = inp.max || ''; if (mx && b > mx) b = mx; last = how; inp.value = a; inp2.value = b; [inp, inp2].forEach(x => x.dispatchEvent(new Event('change', { bubbles: true }))); dd.classList.remove('is-open'); };
    [inp, inp2].forEach(x => x.addEventListener('change', () => { if (inp.value && inp2.value && inp.value > inp2.value) { const t = inp.value; inp.value = inp2.value; inp2.value = t; } sync(); }));
    dd.querySelector('.drp-btn').onclick = () => { const open = !dd.classList.contains('is-open'); document.querySelectorAll('.wh-day.is-open').forEach(x => x.classList.remove('is-open')); dd.classList.toggle('is-open', open); if (open) { yr = 0; sync(); fitMenu(); } };
    const fitMenu = () => { const m = dd.querySelector('.drp-menu'); m.style.left = ''; m.style.right = ''; const r = dd.getBoundingClientRect(), main = dd.closest('.wh-main') || document.body, ml = main.getBoundingClientRect().left;
      if (r.right - m.offsetWidth < ml + 8) { m.style.left = '0'; m.style.right = 'auto'; } };
    dd.querySelector('.drp-l').onclick = e => { const x = e.target.closest('[data-p]'); if (x) { const r = x.dataset.p === 'all' ? ['', ''] : rngOf(x.dataset.p); set(r[0], r[1], x.dataset.p); } };
    mon.onclick = e => { e.stopPropagation(); const y = e.target.closest('[data-y]'); if (y && !y.disabled) { yr += +y.dataset.y; drawMon(wholeMonth(inp.value, inp2.value)); return; }
      const m = e.target.closest('[data-m]'); if (m && !m.disabled) { const [yy, mm] = m.dataset.m.split('-').map(Number); set(ymdL(new Date(yy, mm - 1, 1)), ymdL(new Date(yy, mm, 0)), 'month'); } };
    dd.querySelector('.drp-ok').onclick = () => dd.classList.remove('is-open');
    const b0 = sb(); if (b0) b0.addEventListener('click', () => { b0.classList.remove('dirty'); inp._applied = `${inp.value}|${inp2.value}`; });
    inp._daySync = () => { if (inp._applied === undefined) inp._applied = `${inp.value}|${inp2.value}`; sync(); }; sync();
  }
  document.addEventListener('click', e => { document.querySelectorAll('.wh-day.is-open').forEach(dd => { if (!dd.contains(e.target) && !e.target.closest('.ui-cal')) dd.classList.remove('is-open'); }); });
  if (!$('hisDate').value) $('hisDate').value = ymdL(new Date());
  if (!$('hisTo').value) $('hisTo').value = $('hisDate').value;
  [['stkDate', 'stkBtn'], ['upDate', 'upBtn']].forEach(([i, b]) => mkDay(i, b));
  [['sumDate', 'sumTo', 'sumBtn'], ['hisDate', 'hisTo', 'hisBtn']].forEach(([i, t, b]) => mkRange(i, t, b));
  mkRange('tkD1', 'tkD2', 'tkGo', { all: true });
  mkRange('retDate', 'retTo', 'retBtn', { fut: true, m0: '2026-12' });
  mkRange('rsmDate', 'rsmTo', 'rsmBtn', { m0: '2026-01' });

  const S = { platform: 'tiktok', shop: 'all', admin: false, view: 'print', tab: 'ship', raw: [], rows: [], printed: {}, names: {}, sel: new Set(), page: 1, size: 500, round: '1', pat: new Set(), pats: [], patAll: 0, basket: '', car: '', prf: '', busy: false, pickTab: 'sku', counts: {}, cxIn: true };
  S.q = []; S.pf = ''; S.pt = ''; S.pay = ''; S.pages = new Set();   // (2026-12-14) การชำระเงิน (cod / paid) · เพจ Facebook เลือกได้หลายเพจ
    // (2026-11-30) ค้นเลขคำสั่งซื้อ · ช่วงเวลาพิมพ์
  try { const z = Number(localStorage.getItem('wh_page_size2')); if ([50, 100, 250, 500].includes(z)) S.size = z; } catch (e) {}   // (2026-11-30) สูงสุด 500 ต่อหน้า · ค่าเริ่ม 500 (ใช้ key ใหม่ ทุกเครื่องเริ่มที่ 500)
  const cuts = (() => { try { return Object.assign({ c1: '10:30', c2: '16:00' }, JSON.parse(localStorage.getItem('wh_cuts') || '{}')); } catch (e) { return { c1: '10:30', c2: '16:00' }; } })();

  // (2026-11-24) Shopee ใช้ Edge Function แยก (wh-shopee) · หน้าพิมพ์ใบปะหน้าเรียกผ่าน apiP ให้ไปตาม Platform ที่เลือก
  // (2026-11-24) ร้าน = ตัวกรองในแถบตัวกรอง (เหมือนขนส่ง) · ดึงทั้ง 2 ร้านครั้งเดียวแล้วกรองในหน้า เปลี่ยนร้านไม่ต้องโหลดใหม่
  const SHOPS = [['566792331', 'Shopee Mall'], ['530338789', 'Shopee 24hr']], SHOPNAME = { 566792331: 'Mall', 530338789: '24hr' };
  const PL = p => ({ shopee: 'Shopee', lazada: 'Lazada', facebook: 'Facebook', fs_tiktok: 'TikTok', fs_shopee: 'Shopee', fs_facebook: 'Facebook' })[p || S.platform] || 'TikTok';
  // (2026-12-08) แบรนด์ Fasai: fs_tiktok / fs_shopee = ไฟล์ที่น้องคลังอัป (fsup.js) · fs_facebook = เพจ Fasai ในไฟล์ Facebook ของ Deesay (ฝั่ง Deesay ไม่แสดงเพจ Fasai)
  const BRANDS = { deesay: [['tiktok', 'TikTok'], ['shopee', 'Shopee'], ['lazada', 'Lazada'], ['facebook', 'Facebook']], fasai: [['fs_tiktok', 'TikTok'], ['fs_shopee', 'Shopee'], ['fs_facebook', 'Facebook / Line OA']] };
  const FSP = p => /^fs_/.test(p || S.platform), brandOf = p => FSP(p) ? 'fasai' : 'deesay';
  const isFsPage = pg => /fasai|ฟ้าใส/i.test(String(pg || ''));
  const FBV = p => ({ orders: async (d, f) => { const j = await window.FBW.orders(d, f); return { ...j, orders: (j.orders || []).filter(o => isFsPage(o.shop) === (p === 'fs_facebook') && !(window.WHC && WHC.on && /^FBC-/.test(o.id))) }; } });
  const CB = plat => (plat || S.platform) === 'facebook' && !!window.WHC && WHC.on;   // (2027-01-01) Facebook: บิลจากแชทเข้าคลังเอง มีแท็บสถานะครบ (whchat.js)
  const LZP = () => S.platform === 'lazada';   // (2026-12-01) Lazada = จากไฟล์ที่น้องคลังอัป (เมนู Upload) · ไม่มีสถานะ / ไม่พิมพ์ใบปะหน้า · พิมพ์ได้แค่รายการเตรียมสินค้า
  // (2026-12-01 รอบ 3) Facebook = จากไฟล์ Export Orders ที่น้องคลังอัป (fbup.js) แบบเดียวกับ Lazada · ร้าน = เพจ · ยังไม่พิมพ์ใบปะหน้า (รอเชื่อมขนส่ง)
  const FBP = () => S.platform === 'facebook' || S.platform === 'fs_facebook', FP = () => LZP() || FBP() || FSP();
  const FM = p => { p = p || S.platform; return p === 'facebook' || p === 'fs_facebook' ? FBV(p) : p === 'fs_tiktok' || p === 'fs_shopee' ? { orders: (d, f) => window.FSW.orders(p.slice(3), d, f) } : window.LZ; };
  const LZSHOPS = [['Lazada Mall', 'Lazada Mall'], ['Lazada 24hr', 'Lazada 24hr']];
  // (2026-11-25) Shopee ใช้เวลายืนยันคำสั่งซื้อ (ct = เวลาที่พร้อมให้เตรียมจัดส่ง: จ่ายออนไลน์ = เวลาชำระเงิน · เก็บเงินปลายทาง = เวลาสั่ง) กับรอบพิมพ์ / ช่วงเวลา / การเรียง · TikTok ใช้เวลาสั่งเหมือนเดิม
  const tOf = o => (S.platform === 'shopee' && o.ct) ? o.ct : o.t;
  const TW = () => S.platform === 'shopee' ? 'ยืนยัน' : 'สั่ง';   // เวลาสั่ง / เวลายืนยัน
  // (2026-11-25) ชื่อร้านบนหัวกระดาษรายการเตรียมสินค้า · TikTok เชื่อมร้านเดียว (Deesay Thailand)
  // (2026-12-02) Facebook: หัวกระดาษ = "Facebook" คำเดียว · ตารางออเดอร์ไม่มีคอลัมน์เพจ
  // (2026-12-14) หัวใบหยิบ Facebook: เพจที่ไม่ใช่เพจขาย (รีวิว / เคลม / สินค้าเสียหาย / ส่งกลับโรงงาน / ตัวแทน ฯลฯ) = ชื่อเพจ · เพจขายทั่วไป = Facebook · COD / โอนเงิน
  const fbHead = list => { const sp = [...new Set(list.filter(o => o.ns).map(o => o.shop))].sort(), n = list.filter(o => !o.ns), pt = [n.some(o => o.pay === 'cod') && 'COD', n.some(o => o.pay === 'tr') && 'โอนเงิน'].filter(Boolean);
    return [...sp, ...(n.length ? ['Facebook' + (pt.length ? ' · ' + pt.join(' + ') : '')] : [])].join(' + ') || 'Facebook'; };
  // (2027-01-02) รายการจาก wh-lists: ดึงพร้อมกันหลายช่วงเวลา + มีชุดที่เตรียมไว้ทุก 5 นาที (cache = true) · เรียกไม่ได้ = ใช้ทางเดิม
  const SHP = p => p === 'shopee';
  async function listOf(plat, tab, cache) {
    try { return await api({ action: 'list', plat, tab, cache: !!cache }, 'wh-lists'); }
    catch (e) { console.warn('wh-lists', e); return SHP(plat) ? api({ action: 'list', tab, from: null, to: null, shop: 'all' }, 'wh-shopee') : api({ action: 'list', tab, from: null, to: null }); }
  }
  // ยกเลิกหลังพิมพ์: หน้าคำสั่งซื้อและหน้าสต็อกใช้ผลชุดเดียวกัน (เดิมดึงแยกกัน 2 รอบ) · กำลังดึงอยู่ = รอผลเดียวกัน · strict = ยอดออกของคลัง ห้ามใช้เวลาพิมพ์ที่ยังไม่ได้แก้
  const CX = {};
  function cxOf(plat, force) {
    const c = CX[plat]; if (c && (c.wait || (!force && Date.now() - c.at < FRESH))) return c.p;
    const old = () => api({ action: 'cancelled', sc: true, strict: true, ...(SHP(plat) ? { shop: 'all' } : {}) }, SHP(plat) ? 'wh-shopee' : undefined);
    const n = CX[plat] = { at: Date.now(), wait: true };
    n.p = api({ action: 'cancelled', plat, strict: true }, 'wh-lists').catch(e => { console.warn('wh-lists', e); return old(); });
    n.p.then(() => { n.wait = false; }, () => { if (CX[plat] === n) delete CX[plat]; });
    return n.p;
  }
  const shopLabel = list => FBP() ? (FSP() ? 'Facebook · Fasai' : fbHead(list)) : FP() ? ([...new Set(list.map(o => o.shop).filter(Boolean))].join(' + ') || PL()) : S.platform !== 'shopee' ? 'TikTok · Deesay Thailand'
    : ([...new Set(list.map(o => o.shop).filter(Boolean).map(String))].map(id => (SHOPS.find(x => x[0] === id) || [id, 'Shopee ' + id])[1]).join(' + ') || 'Shopee');
  const apiP = body => S.platform === 'shopee' ? api({ ...body, shop: 'all' }, 'wh-shopee') : api(body);
  async function api(body, fn) {
    await fixReady();   // (2026-12-17) ตารางแปลงรหัสพร้อมก่อนแตกรายการสินค้า
    const r = await fetch(window.SUPABASE_URL + '/functions/v1/' + (fn || 'wh-labels'), { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + Auth.token(), apikey: window.SUPABASE_ANON_KEY }, body: JSON.stringify(body) });
    let j = null; try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j || j.error) throw new Error((j && j.error) || ('เชื่อมต่อไม่ได้ (' + r.status + ')'));
    if (body.action === 'cancelled') j.orders = (j.orders || []).filter(o => o.st !== 'DELIVERED' && o.st !== 'COMPLETED');   // (2027-01-02) ลูกค้าได้รับแล้วขอคืน = ไม่ใช่ยกเลิกหลังพิมพ์
    if (body.action === 'cancelled') await cxFirst(j).catch(e => { if (body.strict) throw e; console.warn('wh_print_info', e); });   // strict = ยอดออกของคลัง ห้ามใช้เวลาที่ยังไม่ได้แก้
    return j;
  }
  // (2026-12-26) ยกเลิกหลังพิมพ์: ระบบหลังบ้านดูประวัติแค่ 7 วัน พิมพ์ซ้ำใบเก่าจึงได้เวลาพิมพ์เป็นวันนี้ → ใช้เวลาพิมพ์ครั้งแรกจริง (ไม่นับเป็นยอดออกของวันนี้)
  //   พิมพ์ครั้งแรกเกิน 7 วัน และขนส่งรับไปแล้ว (ส่งไม่สำเร็จ / ตีกลับ) = ไม่ใช่ยกเลิกหลังพิมพ์ของช่วงนี้ ไม่แสดง
  async function cxFirst(j) {
    const L = (j.orders || []).filter(o => o.src === 'wh' && o.printed_at); if (!L.length) return;
    const m = await Auth.rpc('wh_print_info', { p_ids: L.map(o => String(o.id)) }) || {}, old = Date.now() / 1000 - 7 * 86400, drop = new Set();
    L.forEach(o => { const [, at, picked] = m[o.id] || []; if (!at || at * 1000 >= new Date(o.printed_at).getTime() - 1000) return; if (at < old && picked) drop.add(o); else o.printed_at = new Date(at * 1000).toISOString(); });
    if (drop.size) j.orders = j.orders.filter(o => !drop.has(o));
  }

  // (2026-12-17) รหัสที่ตั้งผิดใน Platform → รหัสจริง (ตาราง wh_sku_fix เช่น BODYBRUSH → TTBBR) ใช้ทั้งใบหยิบและยอดตัดสต็อก · ฝั่งฐานข้อมูล wh_stock_out_put แปลงซ้ำอีกชั้น
  const FIX = {}; let fixP = null;   // (2026-12-26) from_sku = 'เลขคำสั่งซื้อ:SKU' = แก้เฉพาะคำสั่งซื้อนั้น
  const fixReady = () => fixP || (fixP = Promise.resolve(Auth.client.from('wh_sku_fix').select('from_sku, to_sku')).then(({ data, error }) => { if (error) throw error; (data || []).forEach(r => { FIX[String(r.from_sku).toUpperCase()] = String(r.to_sku).toUpperCase(); }); }).catch(e => { fixP = null; console.warn('wh_sku_fix', e); }));
  const fx = c => FIX[c] || c;
  // ───── แปลงคำสั่งซื้อ: แตกรหัสชุด "AAAx1+BBBx2" เป็นสินค้าจริงทีละตัว ─────
  function splitSku(s) {
    const out = [];
    String(s || '').split('+').forEach(p => {
      p = p.trim(); if (!p) return;
      const m = p.match(/^(.*?)\s*[xX×]\s*(\d+)$/);
      out.push(m && m[1] ? { code: fx(m[1].trim().toUpperCase()), qty: Number(m[2]) } : { code: fx(p.toUpperCase()), qty: 1 });
    });
    return out.length ? out : [{ code: '(ไม่มี SKU)', qty: 1 }];
  }
  function derive(o) {
    const parts = {};
    (o.lines || []).forEach(l => { splitSku(l.sku).forEach(p => { const c = FIX[`${o.id}:${p.code}`] || p.code; parts[c] = (parts[c] || 0) + p.qty; }); });
    o.parts = parts; o.qty = Object.values(parts).reduce((a, b) => a + b, 0);
    // (2026-11-23) รูปแบบคำสั่งซื้อ = สินค้าทั้งหมดในออเดอร์ (SKU จริง × จำนวน) เรียงตามรหัส — ออเดอร์ที่สั่งเหมือนกันได้ค่าเดียวกัน
    o.pat = Object.keys(parts).sort().map(k => `${k} × ${parts[k]}`).join(' + ') || '(ไม่มีรายการสินค้า)';
    o.bnames = [...new Set((o.lines || []).map(l => l.pname || '(ไม่มีชื่อตะกร้า)'))];
    return o;
  }

  // ───── รอบพิมพ์ ─────
  function atTime(base, hhmm, dayOffset) { const [h, m] = hhmm.split(':').map(Number); const d = new Date(base); d.setDate(d.getDate() + (dayOffset || 0)); d.setHours(h, m, 0, 0); return d; }
  function setRound(v) {
    S.round = v;
    [...$('fRound').children].forEach(b => b.classList.toggle('on', b.dataset.v === v));
    const now = new Date();
    if (v === 'all') { $('fFrom').value = ''; $('fTo').value = ''; }   // (2026-11-23) ทั้งหมด = ไม่กรองเวลาสั่ง เห็นทุกคำสั่งซื้อในแต่ละสถานะ (ค่าเริ่มต้น)
    if (v === '1') { $('fFrom').value = ''; $('fTo').value = toLocalInput(atTime(now, cuts.c1, 0)); }   // (2026-11-23) รอบ 1 = ทุกคำสั่งซื้อที่สั่งก่อนเวลาตัดรอบ 1 วันนี้ ไม่มีเวลาเริ่ม (ค้างเสาร์-อาทิตย์ / วันหยุดเข้ารอบนี้เอง)
    if (v === '2') { $('fFrom').value = toLocalInput(atTime(now, cuts.c1, 0)); $('fTo').value = toLocalInput(atTime(now, cuts.c2, 0)); }
    dirty();
  }
  function dirty() { $('searchBtn').classList.add('dirty'); }   // (2026-11-24) ข้อความ "ไม่จำกัด" อยู่ในปุ่มเลือกเวลาแล้ว

  // ───── โหลดรายการ ─────
  // (2026-11-23) โหลด 3 แท็บพร้อมกัน (รอจัดส่ง / รอเข้ารับ / ยกเลิกหลังพิมพ์) ตัวเลขขึ้นครบทุกแท็บ · ระหว่างโหลดมีกล่อง "กำลังโหลด" บังหน้าไว้ เสร็จแล้วปิดเอง
  // จำผลแต่ละแท็บ / ช่วงเวลา ไว้ 5 นาที — สลับแท็บแล้วโชว์ทันที · กดค้นหา / พิมพ์เสร็จ = ดึงใหม่เสมอ
  // (2026-11-24) ความเร็ว: ดึงทั้งรายการครั้งเดียวต่อ Platform (ไม่ส่งช่วงเวลา) แล้วกรองรอบ / เวลาในหน้า → กดรอบ / สลับแท็บขึ้นทันที
  //   ข้อมูลเก่าเกิน 5 นาที = แสดงของเดิมไปก่อน แล้วอัปเดตเบื้องหลัง (ไม่บังหน้าจอ) · บังหน้าจอเฉพาะครั้งแรกที่ยังไม่มีข้อมูล
  const FRESH = 5 * 60 * 1000, LC = {}, PK = {}, PT = {};   // PT[platform] = { map: { order_id: เวลาพิมพ์ล่าสุด (ISO) } } จาก wh_print_log   // PK[platform] = { map: { order_id: { by, at, shop, snap } }, got } = คำสั่งซื้อในแท็บกำลังแพ็ค
  const TABS = ['ship', 'collect', 'cancel'], TNAME = { ship: 'รอจัดส่ง', pack: 'กำลังแพ็ค', collect: 'รอเข้ารับ', cancel: 'ยกเลิกหลังพิมพ์' };
  const dk = t => t === 'pack' ? 'ship' : t;   // กำลังแพ็ค = คำสั่งซื้อรอจัดส่งที่น้องย้ายมา (สถานะในแพลตฟอร์มยังเป็นรอจัดส่ง)
  const keyOf = (t, plat) => [plat || S.platform, (plat || S.platform) === 'facebook' ? 'ship' : dk(t)].join('#');   // Facebook โหลดทุกแท็บพร้อมกัน
  const fresh = t => { const c = LC[keyOf(t)]; return !!c && Date.now() - c.got < FRESH; };
  const packMap = plat => (PK[plat || S.platform] || {}).map || {};
  function rangeText() {
    const a = $('fFrom').value, b = $('fTo').value, f = v => fmtDT(new Date(v));
    if (!a && !b) return `ทั้งหมด · ไม่กรองเวลา${TW()}`;
    const r = S.round === '1' ? 'รอบ 1 · ' : S.round === '2' ? 'รอบ 2 · ' : '';
    return r + (a ? `${TW()} ${f(a)} – ${b ? f(b) : 'ตอนนี้'}` : `${TW()}ก่อน ${b ? f(b) : 'ตอนนี้'} (รวมที่ค้างจากวันก่อน)`);
  }
  // แถวของแต่ละแท็บ: รอจัดส่ง = ที่ยังไม่ย้าย · กำลังแพ็ค = ที่ย้ายมาแล้ว + ที่ไม่อยู่ในรอจัดส่งแล้ว (ถูกยกเลิก / จัดส่งที่อื่น) ใช้ข้อมูลที่เก็บไว้ตอนย้าย
  function rowsFor(t, plat) {
    plat = plat || S.platform; const c = LC[keyOf(t, plat)];
    if (!c) return null;
    if (CB(plat)) return (c.chat || {})[t] ? (t === 'ship' ? c.rows.concat(c.chat.ship) : c.chat[t]) : [];
    if (t === 'collect') return S.cxIn ? c.rows.concat(cxRows(plat, c.rows)) : c.rows;
    if (t !== 'ship' && t !== 'pack') return c.rows;
    const P = packMap(plat);
    if (t === 'ship') return c.rows.filter(o => !P[o.id]);
    if (!PK[plat]) return null;
    const ids = new Set(c.rows.map(o => o.id));
    const gone = Object.entries(P).filter(([id]) => !ids.has(id)).map(([id, p]) => derive({ ...(p.snap || {}), id, shop: p.shop || (p.snap || {}).shop || null, gone: true }));
    return c.rows.filter(o => P[o.id]).concat(gone);
  }
  // (2026-12-07) รอเข้ารับ + ยกเลิกหลังพิมพ์ (ปุ่ม "รวมยกเลิกหลังพิมพ์") — พิมพ์รายการเตรียมสินค้าให้ตรงกับใบที่พิมพ์ไปจริง แล้วแยกตัวที่ยกเลิกเข้าตีกลับ
  // เอาเฉพาะที่พิมพ์ตั้งแต่วันแรกของคำสั่งซื้อที่ยังรอเข้ารับ (ไม่มี = วันนี้) · ยกเลิกแล้วเท่านั้น (ลูกค้าขอยกเลิกยังอยู่ในรอเข้ารับอยู่แล้ว)
  function cxRows(plat, col) {
    const cx = LC[keyOf('cancel', plat)]; if (!cx) return [];
    const ids = new Set(col.map(o => o.id)), pm = (PT[plat] || {}).map || {};
    let from = new Date(); from.setHours(0, 0, 0, 0); from = from.getTime(); const lim = from - 864e5;   // ย้อนได้ไม่เกินเมื่อวาน (กันพัสดุค้างนานดึงยกเลิกหลายวันมาปน)
    col.forEach(o => { const v = pm[o.id] || o.printed_at; if (v) { const d = new Date(v); d.setHours(0, 0, 0, 0); if (d.getTime() < from) from = Math.max(lim, d.getTime()); } });
    return cx.rows.filter(o => o.st === 'CANCELLED' && !ids.has(o.id) && o.printed_at && new Date(o.printed_at).getTime() >= from).map(o => Object.assign(Object.create(o), { cxa: true }));
  }
  const PREP = () => !window.WHR || WHR.prep;   // (2027-01-02) กำลังดูรอจัดส่ง / กำลังแพ็ค / รอเข้ารับ / รอตรวจสลิป (ไม่ใช่ติดตามพัสดุ / รอรับคืน — whroute.js)
  const printedFor = (t, plat) => ((LC[keyOf(t, plat)] || {}).j || {}).printed || {};
  function showTab() {
    const rows = rowsFor(S.tab);
    if (!rows) { S.raw = []; S.rows = []; render(); $('empty').style.display = 'block'; $('empty').textContent = S.busy || S.lzBusy === S.platform ? 'กำลังโหลด…' : 'โหลดข้อมูลไม่ได้ กด "ค้นหา" อีกครั้ง'; if (S.tab === 'slip' && CB()) WHC.render(S.lzBusy ? 'load' : 'err'); return; }
    S.raw = rows; S.printed = printedFor(S.tab); S.names = (LC[keyOf(S.tab)] || {}).j?.names || S.names || {};
    fillOptions(); applyFilters(true);
    stamp();
  }
  function stamp() {   // เวลาที่ดึงข้อมูลชุดที่กำลังดูอยู่ · ระหว่างอัปเดตเบื้องหลังขึ้นว่า "กำลังอัปเดต…"
    const c = LC[keyOf(S.tab)];
    $('stPrint').classList.toggle('bad', !!S.err);
    $('stPrint').textContent = S.err ? '1 alert' : (S.busy || (CB() && S.lzBusy)) && c ? 'กำลังอัปเดต…' : c ? 'Updated ' + fmtT(new Date(c.got)) : 'กำลังโหลด…';
    $('stPrint').title = S.err || '';
    note('print', [[PL(), S.platform, c ? fmtT(new Date(c.got)) : '—', CB() ? 'บิลจากแชททุก 5 นาที · ไฟล์ที่ Upload' : FP() ? 'ตามไฟล์ที่ Upload' : 'ทุก 5 นาที']], CB() ? '' : 'ดึงจาก TikTok / Shopee ตอนเปิดหน้า · ตอนกดค้นหา · และทุก 5 นาทีระหว่างเปิดหน้านี้');
  }
  // (2026-11-26) ปุ่มสถานะข้อมูลแบบ Dashboard: กดแล้วขึ้น แหล่งข้อมูล / ข้อมูล ณ / รอบอัปเดต (+ เรื่องที่ต้องดู ถ้าโหลดไม่สำเร็จ)
  const NOTE = {}, CHC = { tiktok: 'var(--ch-tiktok)', shopee: 'var(--ch-shopee)' };
  function note(v, rows, meta) { NOTE[v] = { rows, meta }; }
  const ERR = { print: () => $('stPrint').title || $('stPrint').dataset.tip, summary: () => $('sumEmpty').textContent, stock: () => STK.err || $('stkEmpty').textContent, history: () => $('hisEmpty').textContent, track: () => $('stTrk').title };
  window.whNote = note; window.whCopy = t => copyText(t);
  function statusPop(chip) {
    let pop = $('whDg');
    if (!pop) { pop = document.createElement('div'); pop.id = 'whDg'; pop.className = 'dg-pop'; pop.hidden = true; document.body.appendChild(pop); pop.onclick = e => e.stopPropagation(); }
    if (!pop.hidden && pop._for === chip) { pop.hidden = true; return; }
    const v = chip.dataset.v || chip.closest('.wh-page').id.slice(2), n = NOTE[v] || { rows: [], meta: '' }, bad = chip.classList.contains('bad');
    const rows = n.rows.length ? '<div class="dg-rows"><span class="hd">แหล่งข้อมูล</span><span class="hd r">ข้อมูล ณ</span><span class="hd r">อัปเดต</span>'
      + n.rows.map(([nm, ch, at, sc]) => `<span class="nm"><i style="--c:${CHC[ch] || 'var(--text3)'}"></i>${esc(nm)}</span><span class="dt">${esc(at)}</span><span class="sc">${esc(sc)}</span>`).join('') + '</div>' : '';
    const err = bad ? `<div class="its"><div class="it bad"><i></i><div><b>โหลดข้อมูลไม่สำเร็จ</b><div>${esc((ERR[v] && ERR[v]()) || 'กดค้นหาอีกครั้ง')}</div></div></div></div>` : '';
    pop.innerHTML = `<h4>สถานะข้อมูล</h4>${rows}${err}${n.meta ? `<div class="meta">${n.meta}</div>` : ''}`;
    pop.hidden = false; pop._for = chip;
    const r = chip.getBoundingClientRect();
    pop.style.top = (r.bottom + 8) + 'px'; pop.style.left = Math.max(8, Math.min(r.left, innerWidth - pop.offsetWidth - 8)) + 'px';
  }
  // (2027-01-02) จัดส่งจากหน้านี้ระหว่างที่รายการชุดเก่ายังดึงไม่เสร็จ: ห้ามให้ผลชุดเก่าพาคำสั่งซื้อกลับมาอยู่รอจัดส่ง (กันพิมพ์ / แพ็คซ้ำ) · นับเป็นชุดเก่า = เริ่มดึงก่อนพิมพ์เสร็จ + 4 วิ
  const DONE = {}, doneIn = (plat, t0) => Object.values(DONE[plat] || {}).filter(d => t0 < d.at + 4000);
  function afterDone(plat, t, j, rows, t0) {
    const L = doneIn(plat, t0); if (!L.length || t === 'cancel') return rows;
    const ids = new Set(L.map(d => d.id)); j.printed = j.printed || {}; L.forEach(d => { j.printed[d.id] = Math.max(1, j.printed[d.id] || 0); });
    if (t === 'ship') return rows.filter(o => !ids.has(String(o.id)));
    const has = new Set(rows.map(o => String(o.id))); return rows.concat(L.filter(d => d.row && !has.has(d.id)).map(d => d.row));
  }
  async function loadPack(plat) {
    const t0 = Date.now(), j = await Auth.rpc('wh_pack_list', { p_platform: plat });
    const map = {}; (j || []).forEach(r => { map[r.order_id] = { by: r.by, at: r.at, shop: r.shop, snap: r.snap || {} }; });
    doneIn(plat, t0).forEach(d => delete map[d.id]);
    PK[plat] = { map, got: Date.now() };
  }
  // (2026-11-30) เวลาพิมพ์ล่าสุดต่อคำสั่งซื้อ (พิมพ์จากหน้านี้ 14 วันล่าสุด) · TikTok ที่จัดส่งจาก Seller Center ใช้เวลากดจัดส่ง (rts) แทน
  async function loadPT(plat) { const [j, t] = await Promise.all([Auth.rpc('wh_print_times', { p_platform: plat }), Auth.rpc('wh_print_trk', { p_platform: plat }).catch(() => ({}))]); PT[plat] = { map: j || {}, trk: t || {}, got: Date.now() }; }   // (2026-12-02) + เลขพัสดุจากประวัติพิมพ์
  const trkOf = (o, plat) => o.tracking || ((PT[plat || S.platform] || {}).trk || {})[o.id] || '';
  function printedAt(o) {
    const v = ((PT[S.platform] || {}).map || {})[o.id] || o.printed_at;
    if (v) return new Date(v).getTime();
    return rtsAt(o);
  }
  const rtsAt = o => S.platform === 'tiktok' && o.rts && S.tab !== 'ship' && S.tab !== 'pack' ? o.rts * 1000 : null;   // ไม่มีในประวัติการพิมพ์ของหน้านี้ = จัดส่งจาก Seller Center
  // (2026-12-01) Lazada: ออเดอร์ที่ต้องส่งวันนี้จากไฟล์ที่อัป (wh_lazada_get) · มีแค่แท็บรอจัดส่ง
  const chatRows = () => Object.fromEntries(['slip', 'ship', 'pack', 'collect', 'cancel'].map(t => [t, WHC.rows(t).map(derive)]));
  async function loadLz(force) {   // (2026-12-01 รอบ 3) ใช้กับ Facebook ด้วย (FM = แหล่งข้อมูลของ Platform ที่เลือก)
    const plat = S.platform;
    if (force !== true && fresh('ship')) { showTab(); return; }
    if (S.lzBusy === plat) { if (force === true) S.lzAgain = plat; return; } S.lzBusy = plat; S.err = ''; stamp();   // กำลังโหลดอยู่ + สั่งโหลดใหม่ (หลังอัปไฟล์) = โหลดซ้ำอีกรอบเมื่อรอบนี้เสร็จ
    try {
      if (plat === 'facebook' && window.WHC) await Promise.all([WHC.load(), fixReady()]);   // ต้องรู้ก่อนว่าเปิดใช้บิลจากแชทหรือยัง (กรอง FBC- ออกจากไฟล์)
      const [j] = await Promise.all([FM(plat).orders(ymdL(new Date()), force === true), fixReady()]);
      LC[keyOf('ship', plat)] = { j: { names: j.names, printed: {} }, rows: j.orders.map(derive), got: Date.now(), chat: CB(plat) ? chatRows() : null };
      if (S.platform === plat) tabsFb();
    } catch (e) { if (S.platform === plat) S.err = PL(plat) + ': ' + e.message; }
    if (S.lzBusy === plat) S.lzBusy = false;
    if (S.lzAgain === plat) { S.lzAgain = ''; return loadLz(true); }
    if (S.platform === plat) { countTabs(); showTab(); }
  }
  // (2027-01-02) ค้นหาทุกร้าน: โหลดรายการของ Platform ที่ยังไม่ได้เปิด (ชุดที่เตรียมไว้) · นับเป็นของเก่า เปิด Platform นั้นเมื่อไรดึงสดทันที
  const PEEK = {};
  function peek(plat) {
    const c0 = LC[keyOf('ship', plat)]; if ((c0 && (plat === S.platform || Date.now() - Math.max(c0.got, c0.pk || 0) < FRESH)) || BUSY[plat] || S.lzBusy === plat) return Promise.resolve();   // เก่าเกิน 5 นาที = ดึงใหม่ (got 0 = เปิด Platform นั้นแล้วยังดึงสดเสมอ)
    return PEEK[plat] ||= (async () => {
      const was = Object.fromEntries(['ship', 'collect'].map(t => [t, LC[keyOf(t, plat)]])), put = (t, c) => { const k = keyOf(t, plat); if (!LC[k] || (LC[k] === was[t] && plat !== S.platform)) LC[k] = { ...c, pk: Date.now() }; };
      if (['tiktok', 'shopee'].includes(plat)) {
        await Promise.all([loadPack(plat), loadPT(plat).catch(() => {})]);
        await Promise.all(['ship', 'collect'].map(async t => { const j = await listOf(plat, t, true); put(t, { j, rows: (j.orders || []).map(derive), got: 0 }); }));
      } else {
        if (plat === 'facebook' && window.WHC) await Promise.all([WHC.load(), fixReady()]);
        const [j] = await Promise.all([FM(plat).orders(ymdL(new Date())), fixReady()]);
        put('ship', { j: { names: j.names, printed: {} }, rows: j.orders.map(derive), got: 0, chat: CB(plat) ? chatRows() : null });
      }
    })().finally(() => { delete PEEK[plat]; });
  }
  window.whAfterLz = p => { p = p || 'lazada'; delete LC[keyOf('ship', p)]; if (p === 'facebook') { delete LC[keyOf('ship', 'fs_facebook')]; if (S.platform === 'fs_facebook') p = 'fs_facebook'; } /* (2026-12-08) ไฟล์ Facebook มีเพจ Fasai ด้วย */ const ud = ($('upDate') || {}).value; if (ud) { Auth.rpc('wh_stock_reopen', { p_day: ud }).catch(() => null); if (STK.filled) delete STK.filled[ud]; }   // (2026-12-02) อัป / ลบไฟล์ของวันไหน = ให้คิดยอดออกวันนั้นใหม่
    if (S.platform === p) return loadLz(true); };
  window.whToast = m => toast(m);
  window.whFbRedraw = () => { if (S.platform === 'facebook') S.tab === 'slip' ? showTab() : renderSel(); };
  // (2027-01-01) แท็บของ Facebook: เปิดใช้บิลจากแชทแล้ว = รอตรวจสลิป / รอจัดส่ง / กำลังแพ็ค / รอเข้ารับ / ยกเลิก · ยังไม่เปิด = รอจัดส่งอย่างเดียวเหมือนเดิม
  function tabsFb() { $('v-print').classList.toggle('is-chat', CB()); if (FP() && !CB()) S.tab = 'ship'; }
  // (2027-01-02) จำสถานะกำลังโหลดแยกราย Platform → สลับ Platform ระหว่างอัปเดตเบื้องหลังได้ทันที
  const BUSY = {}, AGAIN = {}; Object.defineProperty(S, 'busy', { get: () => !!BUSY[S.platform] });
  // มีรายการให้ดูแล้ว + อัปเดตเบื้องหลัง = ไม่ขึ้นกล่อง "กำลังโหลดข้อมูล" กลางจอ (ปุ่มสถานะข้างชื่อหน้าบอกว่ากำลังอัปเดต) · กดค้นหาเอง = ขึ้นตามเดิม
  Object.defineProperty(window, 'LOAD_POP', { configurable: true, get: () => !(S.view === 'print' && S.busy && !S.ask && PREP() && rowsFor(S.tab)) && !(window.WHR && WHR.quiet) });
  async function loadAll(force) {
    if (FP()) { $('searchBtn').classList.remove('dirty'); return loadLz(force); }
    if (BUSY[S.platform]) { if (force === true) AGAIN[S.platform] = true; countTabs(); showTab(); return; }
    $('searchBtn').classList.remove('dirty');
    const plat = S.platform;
    const need = TABS.filter(t => force === true || !fresh(t)), needPack = force === true || !PK[plat] || Date.now() - PK[plat].got > FRESH;
    if (!need.length && !needPack) { showTab(); return; }
    const first = !rowsFor(S.tab, plat);   // ยังไม่มีข้อมูลของแท็บที่เปิดอยู่ = บังหน้าจอรอ (ครั้งแรก) · มีแล้ว = อัปเดตเบื้องหลัง
    const errs = []; BUSY[plat] = true; S.err = ''; stamp(); let pre = false;
    const packP = needPack ? loadPack(plat).catch(e => { errs.push('กำลังแพ็ค: ' + e.message); }) : null;
    const st = {}; TABS.forEach(t => { st[t] = need.includes(t) ? 'wait' : 'ok'; });
    const head = `<h2>กำลังโหลดคำสั่งซื้อ</h2><div class="s">${PL(plat)}${plat === 'shopee' ? ' · ทั้ง 2 ร้าน' : ''} · ทุกคำสั่งซื้อ (เลือกรอบได้ทันทีหลังโหลด)</div>`;
    const draw = () => { if (plat !== S.platform) return; $('ldDlg').innerHTML = head + TABS.map(t => `<div class="r"><span>${TNAME[t]}</span>${st[t] === 'wait' ? '<span class="wh-spin"></span>' : st[t] === 'err' ? '<span class="pc2">โหลดไม่ได้</span>' : `<b>${num((rowsFor(t, plat) || []).length)}</b>`}</div>`).join(''); };
    if (!first) { countTabs(); showTab(); }
    if (first) { draw(); if (PREP()) $('ldOv').classList.add('on'); }   // เปิดสถานะอื่นอยู่ = โหลดเบื้องหลัง ไม่บังหน้าจอ
    const done = () => { if (plat !== S.platform) return; if (first && rowsFor(S.tab, plat)) $('ldOv').classList.remove('on'); countTabs(); showTab(); };
    await Promise.all(need.map(async t => {
      const t0 = Date.now(); try {
        // (2027-01-02) เปิดครั้งแรก = ขึ้นชุดที่เตรียมไว้ก่อน (หลังรู้ว่ารายการไหนอยู่กำลังแพ็ค) แล้วดึงสดเบื้องหลังต่อทันที
        const quick = first && force !== true;
        const j = t !== 'cancel' ? await listOf(plat, t, quick) : quick ? await api({ action: 'cancelled', plat, cache: true }, 'wh-lists').catch(() => cxOf(plat)) : await cxOf(plat, force === true);
        if (j.cached) { pre = true; await packP; }
        const rows = afterDone(plat, t, j, (j.orders || []).map(derive), t0);
        if (plat === 'shopee' && t !== 'cancel') rows.sort((x, y) => (x.ct || x.t) - (y.ct || y.t));   // (2026-11-25) Shopee เรียงตามเวลายืนยัน
        LC[keyOf(t, plat)] = { j, rows, got: j.cached ? Number(j.at) : t === 'cancel' && CX[plat] ? CX[plat].at : t0 }; st[t] = 'ok';
      } catch (e) { st[t] = 'err'; errs.push(TNAME[t] + ': ' + e.message); }
      if (first) draw(); done();
    }).concat(packP ? [packP] : [])
      .concat(need.length ? [loadPT(plat).catch(e => { errs.push('เวลาพิมพ์: ' + e.message); })] : []));   // เวลาพิมพ์โหลดไม่ได้ = ตัวกรองเวลาพิมพ์ใช้ได้เฉพาะที่มีเวลาในข้อมูลแพลตฟอร์ม
    // คำสั่งซื้อในกำลังแพ็คที่ไปอยู่รอเข้ารับแล้ว (จัดส่งจากที่อื่น เช่น Seller Center) = เอาออกจากกำลังแพ็คเอง
    const col = LC[keyOf('collect', plat)], P = packMap(plat);
    if (col) { const out = col.rows.filter(o => P[o.id]).map(o => o.id); if (out.length) { out.forEach(id => delete P[id]); Auth.rpc('wh_pack_remove', { p_platform: plat, p_ids: out }).catch(() => {}); } }
    BUSY[plat] = false;
    if (plat === S.platform) { S.err = errs.join(' · '); countTabs(); showTab(); }
    if (first && plat === S.platform) { if (errs.length && !rowsFor(S.tab, plat)) { $('ldDlg').insertAdjacentHTML('beforeend', `<div class="wh-note err">${errs.map(esc).join('<br>')}</div><div class="wh-act"><button class="wh-btn pri" id="ldClose" type="button">ปิด</button></div>`); $('ldClose').onclick = () => $('ldOv').classList.remove('on'); } else $('ldOv').classList.remove('on'); }
    const re = AGAIN[plat] || pre; AGAIN[plat] = false;
    if (plat === S.platform) { if (re) return loadAll(true); S.ask = false; } else if (re) TABS.forEach(t => { const c = LC[keyOf(t, plat)]; if (c) c.got = 0; });   // สลับไป Platform อื่นแล้ว = กลับมาเมื่อไรดึงใหม่
  }
  // (2026-11-23) ตัวกรองรูปแบบคำสั่งซื้อ (SKU) = รูปแบบที่มีจริงในแท็บที่เปิดอยู่ + จำนวนคำสั่งซื้อ เรียงมาก → น้อย · ตะกร้า = เฉพาะที่อยู่ในรูปแบบที่เลือก
  //   เลือกแล้วกรองทันที (กรองจากข้อมูลที่โหลดไว้ ไม่ดึง TikTok ใหม่)
  //   (2026-11-24) ขนส่ง = เฉพาะขนส่งที่มีตามตัวกรองอื่นที่เลือก + จำนวนคำสั่งซื้อ · เลือกขนส่งแล้วรูปแบบ / ตะกร้าก็แสดงเฉพาะของขนส่งนั้น
  const carOf = o => o.carrier || '-';
  function carCount() { const cc = {}; S.raw.forEach(o => { if (passes(o, S.printed, { car: true })) cc[carOf(o)] = (cc[carOf(o)] || 0) + 1; }); return cc; }
  function fillOptions() {
    if (S.platform === 'shopee' || FP()) {   // ร้าน + จำนวนคำสั่งซื้อตามตัวกรองอื่น (แสดงครบ 2 ร้านเสมอ แม้เป็น 0) · Facebook = เพจที่มีในรายการ
      const sc = {}; S.raw.forEach(o => { if (passes(o, S.printed, { shop: true })) sc[o.shop] = (sc[o.shop] || 0) + 1; });
      const list = FBP() ? [...new Set(S.raw.map(o => o.shop).filter(Boolean))].sort((a, b) => (sc[b] || 0) - (sc[a] || 0) || a.localeCompare(b)).map(p => [p, p]) : LZP() ? LZSHOPS : FSP() ? [] : SHOPS;
      if (FBP()) { S.pageList = list.map(([v]) => [v, sc[v] || 0]); [...S.pages].forEach(p => { if (!list.some(x => x[0] === p)) S.pages.delete(p); }); renderPages(); }
      else dd('fShop', [['all', 'ทั้ง 2 ร้าน'], ...list.map(([v, l]) => [v, `${l} · ${num(sc[v] || 0)}`])], S.shop, v => { S.shop = v; fillOptions(); applyFilters(); });
    }
    if (payOn()) { const pc = { cod: 0, paid: 0 }; let pa = 0; S.raw.forEach(o => { if (passes(o, S.printed, { pay: true })) { pa++; if (o.cod) pc.cod++; else if (!FBP() || o.pay === 'tr') pc.paid++; } });
      dd('fPay', [['', `ทั้งหมด · ${num(pa)}`], ['cod', `COD · ${num(pc.cod)}`], ['paid', `${FBP() ? 'โอนเงิน' : 'ชำระแล้ว'} · ${num(pc.paid)}`]], S.pay, v => { S.pay = v; fillOptions(); applyFilters(); }); }
    if (S.car && !carCount()[S.car]) S.car = '';
    const pc = {}; let all = 0;
    S.raw.forEach(o => { if (passes(o, S.printed, { pat: true, basket: true })) { pc[o.pat] = (pc[o.pat] || 0) + 1; all++; } });
    S.pats = Object.entries(pc).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); S.patAll = all;
    [...S.pat].forEach(p => { if (!pc[p]) S.pat.delete(p); });   // รูปแบบที่เลือกไว้แต่ไม่มีแล้วตามตัวกรองอื่น = เอาออก
    const bs = new Set(); S.raw.forEach(o => { if (passes(o, S.printed, { basket: true })) o.bnames.forEach(b => bs.add(b)); });
    if (S.basket && !bs.has(S.basket)) S.basket = '';
    dd('fBasket', [['', 'ทั้งหมด'], ...[...bs].sort().map(v => [v, v])], S.basket, v => { S.basket = v; fillOptions(); applyFilters(); });
    const cc = carCount(), cs = Object.keys(cc).sort((a, b) => a === '-' ? 1 : b === '-' ? -1 : a.localeCompare(b, 'en', { sensitivity: 'base' }));
    dd('fCarrier', [['', 'ทุกขนส่ง'], ...cs.map(c => [c, `${c === '-' ? 'ไม่ระบุ' : c} · ${num(cc[c])}`])], S.car, v => { S.car = v; fillOptions(); applyFilters(); });
    renderPat();
  }
  // (2026-11-23) dropdown แบบเว็บ (ui.css .ui-dd) แทน <select> ของ browser · items = [[ค่า, ข้อความ]] · กดปุ่มเดิมซ้ำ = ปิด
  // ───── ช่องวันที่ + เวลา / ช่องเวลา แบบเว็บ (2026-11-24) — แทนกล่องของ browser · หน้าตาเดียวกับปฏิทินกลาง (ui.css .ui-cal)
  // ค่าจริงยังอยู่ใน input เดิม (YYYY-MM-DDTHH:MM / HH:MM) โค้ดเดิมที่อ่าน .value / ฟัง input ใช้ได้เหมือนเดิม
  const MLONG = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'], WDAY = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
  const ymdOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const TP = { pop: null, inp: null };
  function tpClose() { if (TP.pop) { TP.pop.remove(); TP.pop = null; TP.inp = null; } }
  function tpLabel(inp) {
    const v = inp.value; if (!v) return inp.dataset.ph || 'เลือกเวลา';
    if (inp.type === 'time') return v.slice(0, 5) + ' น.';
    const d = new Date(v); return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear() + 543} · ${pad(d.getHours())}:${pad(d.getMinutes())} น.`;
  }
  function tpEnhance(inp) {
    if (!inp || inp._tpBtn) return;
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ui-datebtn';
    btn.innerHTML = inp.type === 'time' ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span></span>'
      : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg><span></span>';
    const sync = () => { btn.querySelector('span').textContent = tpLabel(inp); btn.classList.toggle('is-empty', !inp.value); };
    const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    Object.defineProperty(inp, 'value', { configurable: true, get() { return proto.get.call(this); }, set(v) { proto.set.call(this, v); sync(); } });
    inp.classList.add('ui-native-hidden'); inp.tabIndex = -1; inp.after(btn); inp._tpBtn = btn;
    btn.addEventListener('click', e => { e.stopPropagation(); if (TP.inp === inp) tpClose(); else tpOpen(inp, btn); });
    sync();
  }
  function tpOpen(inp, btn) {
    tpClose();
    const dt = inp.type === 'datetime-local';
    const parts = () => { const v = inp.value; if (!v) return null; const t = dt ? v.split('T')[1] || '00:00' : v; return { d: dt ? v.split('T')[0] : null, h: +t.slice(0, 2), m: +t.slice(3, 5) }; };
    const p0 = parts(), base = p0 && p0.d ? new Date(p0.d + 'T00:00:00') : new Date();
    let view = new Date(base.getFullYear(), base.getMonth(), 1), first = true;
    const pop = TP.pop = document.createElement('div'); TP.inp = inp;
    pop.className = 'ui-cal wh-tp' + (document.body.classList.contains('light-theme') ? ' ui-light' : '');
    pop.setAttribute('role', 'dialog'); document.documentElement.appendChild(pop);
    const fire = () => { inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); };
    const set = (d, h, m) => { inp.value = dt ? `${d}T${pad(h)}:${pad(m)}` : `${pad(h)}:${pad(m)}`; fire(); draw(); };
    const draw = () => {
      const p = parts(), today = ymdOf(new Date()), keep = [...pop.querySelectorAll('.wh-tp-col')].map(c => c.scrollTop);
      let cal = '';
      if (dt) {
        const start = new Date(view); start.setDate(1 - view.getDay()); let cells = '';
        for (let i = 0; i < 42; i++) { const d = new Date(start); d.setDate(start.getDate() + i); const s = ymdOf(d);
          cells += `<button type="button" class="ui-cal-d${d.getMonth() !== view.getMonth() ? ' is-out' : ''}${s === today ? ' is-today' : ''}" data-d="${s}"${p && p.d === s ? ' aria-selected="true"' : ''}>${d.getDate()}</button>`; }
        cal = `<div class="wh-tp-cal"><div class="ui-cal-h"><button type="button" class="ui-cal-nav" data-nav="-1" aria-label="เดือนก่อน">‹</button><b>${MLONG[view.getMonth()]} ${view.getFullYear() + 543}</b><button type="button" class="ui-cal-nav" data-nav="1" aria-label="เดือนถัดไป">›</button></div><div class="ui-cal-w">${WDAY.map(w => `<span>${w}</span>`).join('')}</div><div class="ui-cal-g">${cells}</div></div>`;
      }
      const col = (k, n, step, sel) => `<div class="wh-tp-col">${Array.from({ length: n / step }, (_, i) => i * step).map(v => `<button type="button" class="ui-cal-d" data-${k}="${v}"${sel === v ? ' aria-selected="true"' : ''}>${pad(v)}</button>`).join('')}</div>`;
      pop.innerHTML = `<div class="wh-tp-body">${cal}<div class="wh-tp-time"><div class="wh-tp-th"><span>ชั่วโมง</span><span>นาที</span></div><div class="wh-tp-cols">${col('h', 24, 1, p ? p.h : null)}${col('m', 60, 5, p ? p.m : null)}</div></div></div>`
        + `<div class="ui-cal-f wh-tp-f">${dt ? `<button type="button" class="ui-cal-link" data-act="clear">${inp.dataset.ph ? 'ไม่จำกัด' : 'ล้าง'}</button><button type="button" class="ui-cal-link" data-act="now">ปัจจุบัน</button>` : ''}<span class="sp"></span><button type="button" class="ui-cal-link" data-act="ok">ตกลง</button></div>`;
      if (dt) pop.querySelector('.wh-tp-cols').style.height = (pop.querySelector('.wh-tp-cal').offsetHeight - pop.querySelector('.wh-tp-th').offsetHeight) + 'px';   // คอลัมน์เวลาสูงเท่าปฏิทิน
      pop.querySelectorAll('.wh-tp-col').forEach((c, i) => { const s = c.querySelector('[aria-selected="true"]');
        c.scrollTop = first ? (s ? s.offsetTop - c.offsetTop - c.clientHeight / 2 + s.offsetHeight / 2 : 0) : keep[i]; });
      first = false;
      const r = btn.getBoundingClientRect(), w = pop.offsetWidth, hh = pop.offsetHeight;
      let top = r.bottom + 6; if (top + hh > innerHeight - 8 && r.top - hh - 6 > 8) top = r.top - hh - 6;
      pop.style.top = top + 'px'; pop.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
    };
    pop.addEventListener('click', e => {
      e.stopPropagation();
      const b = e.target.closest('button'); if (!b) return;
      const p = parts() || { d: ymdOf(new Date()), h: 0, m: 0 }, d = p.d || ymdOf(new Date());
      if (b.dataset.nav) { view.setMonth(view.getMonth() + +b.dataset.nav); draw(); }
      else if (b.dataset.d) set(b.dataset.d, p.h, p.m);
      else if (b.dataset.h != null) set(d, +b.dataset.h, p.m);
      else if (b.dataset.m != null) set(d, p.h, +b.dataset.m);
      else if (b.dataset.act === 'now') { const n = new Date(); view = new Date(n.getFullYear(), n.getMonth(), 1); set(ymdOf(n), n.getHours(), n.getMinutes()); }
      else if (b.dataset.act === 'clear') { inp.value = ''; fire(); tpClose(); btn.focus(); }
      else if (b.dataset.act === 'ok') { tpClose(); btn.focus(); }
    });
    draw();
  }
  document.addEventListener('click', e => { if (TP.pop && !TP.pop.contains(e.target)) tpClose(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && TP.pop) { const b = TP.inp && TP.inp._tpBtn; tpClose(); if (b) b.focus(); } });
  addEventListener('resize', tpClose);
  addEventListener('scroll', e => { if (TP.pop && !TP.pop.contains(e.target)) tpClose(); }, true);

  // (2026-11-24) Platform: TikTok / Shopee · Shopee เลือกร้านได้ (ทั้ง 2 ร้าน / Mall / 24hr) — เปลี่ยนแล้วโหลดรายการใหม่
  function drawPlat() {
    const br = brandOf(), plats = BRANDS[br];   // (2026-12-08) เลือกแบรนด์ก่อน แล้วเลือก Platform · คำว่า Platform อยู่นอกตัวเลือก
    [...$('fBrand').children].forEach(b => b.classList.toggle('on', b.dataset.v === br));
    $('fBrand').onclick = e => { const b = e.target.closest('button[data-v]'); if (!b || b.dataset.v === brandOf()) return; S.platform = b.dataset.v === 'fasai' ? 'fs_' + (['tiktok', 'shopee', 'facebook'].includes(S.platform) ? S.platform : 'tiktok') : S.platform.slice(3); /* Platform เดิมของอีกแบรนด์ (Lazada → TikTok) */ drawPlat(); switchList(); };
    dd('fPlatform', plats, S.platform, v => { if (v === S.platform) return; S.platform = v; drawPlat(); switchList(); });
    $('fShopF').style.display = S.platform === 'shopee' || LZP() || FBP() ? '' : 'none';
    $('fShop').style.display = FBP() ? 'none' : ''; $('fPage').style.display = FBP() ? '' : 'none'; $('fPayF').style.display = payOn() ? '' : 'none';
    $('v-print').classList.toggle('is-lz', FP()); if (S.tab === 'slip') S.tab = 'ship'; tabsFb();   // ตัวกรองการพิมพ์ / เวลาพิมพ์ไม่ใช้กับ Lazada (passes ข้ามให้) · ค่าที่ตั้งไว้ของ TikTok / Shopee ยังอยู่ครบ
    $('fFromL').textContent = `เวลา${TW()} ตั้งแต่`;   // (2026-11-25) Shopee = เวลายืนยัน
  }
  function switchList() { S.err = ''; S.sel.clear(); S.pat.clear(); S.pages.clear(); S.pay = ''; S.basket = ''; S.car = ''; S.shop = 'all'; S.page = 1; S.raw = []; S.rows = []; if (window.WHR) WHR.plat(); render(); loadAll(); }

  function dd(id, items, value, onPick) {
    const el = $(id), cur = items.find(x => x[0] === value) || items[0];
    el.innerHTML = `<button type="button" class="ui-dd-btn"><span>${esc(cur[1])}</span></button><div class="ui-dd-menu">${items.map(([v, l]) => `<button type="button" class="ui-dd-item" data-v="${esc(v)}" aria-selected="${v === cur[0]}">${esc(l)}</button>`).join('')}</div>`;
    el.title = cur[0] ? cur[1] : ''; el._pick = onPick;
  }
  const PRF = [['', 'ทั้งหมด'], ['0', 'ยังไม่พิมพ์'], ['1', 'พิมพ์แล้ว']];
  function renderPrf() { dd('fPrinted', PRF, S.prf, v => { S.prf = v; renderPrf(); fillOptions(); applyFilters(); }); }
  const normQ = t => String(t).toUpperCase().replace(/×/g, 'X').replace(/\s+/g, '');
  // (2026-11-24) รูปแบบคำสั่งซื้อ: ติ๊กเลือกได้หลายแบบ · ค้นหาแล้วเลือกทั้งหมดที่ค้นเจอได้ · ทั้งหมด = ล้างที่เลือก · กล่องไม่ปิดระหว่างเลือก
  function renderPat() {
    const n = S.pat.size, one = n === 1 ? [...S.pat][0] : '';
    $('fPatTx').textContent = !n ? 'ทุกรูปแบบ SKU' : one || `เลือก ${num(n)} รูปแบบ`; $('fPatBtn').title = [...S.pat].join('\n');
    const q = normQ($('fPatQ').value), items = S.pats.filter(([p]) => !q || normQ(p).includes(q));
    const allQ = q && items.length > 1 && items.every(([p]) => S.pat.has(p));
    $('fPatList').innerHTML = (q ? (items.length > 1 ? `<button type="button" data-p="__q" class="all${allQ ? ' on' : ''}"><i class="ck"></i><span>${allQ ? 'ยกเลิกที่ค้นเจอทั้งหมด' : 'เลือกทั้งหมดที่ค้นเจอ'}</span><small>${num(items.length)} รูปแบบ</small></button>` : '')
      : `<button type="button" data-p="" class="${n ? '' : 'on'}"><i class="ck"></i><span>ทั้งหมด</span><small>${num(S.patAll)} คำสั่งซื้อ</small></button>`)
      + items.map(([p, c]) => `<button type="button" data-p="${esc(p)}" class="${S.pat.has(p) ? 'on' : ''}"><i class="ck"></i><span>${esc(p)}</span><small>${num(c)} คำสั่งซื้อ</small></button>`).join('')
      + (q && !items.length ? '<div class="wh-dd-empty">ไม่พบรูปแบบที่มี SKU นี้</div>' : '');
  }
  // (2026-12-14) เพจ Facebook: ติ๊กเลือกได้หลายเพจ แบบตัวกรองรูปแบบคำสั่งซื้อ · ไม่ติ๊ก = ทุกเพจ
  const payOn = () => ['tiktok', 'shopee', 'facebook', 'fs_facebook'].includes(S.platform);
  function renderPages() {
    const n = S.pages.size, one = n === 1 ? [...S.pages][0] : '', L = S.pageList || [], all = L.reduce((a, x) => a + x[1], 0);
    $('fPageTx').textContent = !n ? 'ทุกเพจ' : one || `เลือก ${num(n)} เพจ`; $('fPageBtn').title = [...S.pages].join('\n');
    $('fPageList').innerHTML = `<button type="button" data-p="" class="${n ? '' : 'on'}"><i class="ck"></i><span>ทุกเพจ</span><small>${num(all)} คำสั่งซื้อ</small></button>`
      + L.map(([p, c]) => `<button type="button" data-p="${esc(p)}" class="${S.pages.has(p) ? 'on' : ''}"><i class="ck"></i><span>${esc(p)}</span><small>${num(c)} คำสั่งซื้อ</small></button>`).join('');
  }
  function passes(o, printed, skip = {}) {
    const b = S.basket, pr = S.prf;
    if (S.tab !== 'cancel' && S.tab !== 'slip' && !inRange(o)) return false;
    if (S.pat.size && !skip.pat && !S.pat.has(o.pat)) return false;
    if (b && !skip.basket && !(o.bnames || []).includes(b)) return false;
    if (S.car && !skip.car && carOf(o) !== S.car) return false;
    if (FBP() ? S.pages.size && !skip.shop && !S.pages.has(o.shop) : S.shop !== 'all' && !skip.shop && String(o.shop) !== S.shop) return false;
    if (S.pay && payOn() && !skip.pay && (S.pay === 'cod' ? !o.cod : o.cod || (FBP() && o.pay !== 'tr'))) return false;
    if (S.q.length && !S.q.some(q => String(o.id).toUpperCase().includes(q) || (trkOf(o) && String(trkOf(o)).toUpperCase().includes(q)))) return false;
    if (!FP() && (S.pf || S.pt)) { const t = printedAt(o); if (!t || (S.pf && t < new Date(S.pf).getTime()) || (S.pt && t >= new Date(S.pt).getTime())) return false; }
    const n = o.cxa ? 1 : printed[o.id] || 0;   // ยกเลิกหลังพิมพ์ = พิมพ์แล้ว
    if (FP()) return true;
    if (pr === '0' && n > 0) return false;
    if (pr === '1' && n === 0) return false;
    return true;
  }
  function inRange(o) {   // เวลาสั่งตามรอบ / ช่วงที่เลือก (เดิมส่งให้ระบบหลังบ้านกรอง · ตอนนี้กรองในหน้า)
    const a = $('fFrom').value, b = $('fTo').value;
    if (a && tOf(o) * 1000 < new Date(a).getTime()) return false;
    if (b && tOf(o) * 1000 >= new Date(b).getTime()) return false;
    return true;
  }
  function countTabs() {
    const cur = S.tab;
    ['ship', 'pack', 'collect', 'cancel'].forEach(t => { const r = rowsFor(t); S.tab = t; S.counts[t] = r ? r.filter(o => !o.cxa && passes(o, printedFor(t))).length : undefined; });   // เลขแท็บรอเข้ารับ ไม่นับยกเลิกหลังพิมพ์
    S.tab = cur; S.counts.slip = CB() ? WHC.count('slip') : undefined;   // รอตรวจสลิป ไม่ใช้ตัวกรอง
  }
  function applyFilters(keepPage) {
    S.rows = S.raw.filter(o => passes(o, S.printed));
    const keep = new Set(S.rows.filter(o => !o.gone).map(o => o.id)); S.sel = new Set([...S.sel].filter(id => keep.has(id)));
    if (keepPage !== true) S.page = 1;
    countTabs(); render();
  }

  // ───── ตาราง ─────
  function itemsHtml(o) {   // (2026-11-23) เรียงตามรหัส + คั่นด้วย "+" ให้ตรงกับตัวกรองรูปแบบคำสั่งซื้อ · ไม่มีป้าย "หลายรายการ" (ล้นช่อง)
    return Object.keys(o.parts).sort().map(k => `<b title="${esc(S.names[k] || '')}">${esc(k)}</b>\u00a0×\u00a0${o.parts[k]}`).join(' + ');
  }
  // ยกเลิกหลังพิมพ์นานเท่าไร (เวลายกเลิก − เวลาพิมพ์)
  function afterTxt(o) { const m = Math.max(0, Math.round((o.cancel_time * 1000 - new Date(o.printed_at).getTime()) / 60000)); return 'หลังพิมพ์ ' + (m < 60 ? `${m} นาที` : m < 1440 ? `${Math.round(m / 60)} ชม.` : `${Math.round(m / 1440)} วัน`); }
  function printedHtml(o) { const n = S.printed[o.id] || 0, t = printedAt(o), sub = t ? `<div class="wh-sub">${fmtDT(new Date(t))}</div>` : ''; return (n === 0 ? (t && t === rtsAt(o) && !((PT[S.platform] || {}).map || {})[o.id] ? '<span class="pc0">Seller Center</span>' : t ? '<span class="pc0">—</span>' : '<span class="pc0">ยังไม่พิมพ์</span>') : n === 1 ? '<span class="pc1">1</span>' : `<span class="pc2">${n}</span>`) + sub; }   // (2026-11-30) + เวลาพิมพ์ล่าสุด
  function render() {
    const cancel = S.tab === 'cancel' && !FP();
    $('v-print').classList.toggle('is-slip', S.tab === 'slip');
    if (window.WHR) WHR.draw();   // ตัวเลข + สถานะที่เลือกบนเส้นทางพัสดุ (whroute.js)
    if (S.tab === 'slip') { if (CB()) WHC.render(); return; }
    const pack = S.tab === 'pack' && !FP(), P = packMap();
    const infoCt = `<span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>เวลายืนยัน (Confirmed time)</b><br>เวลาที่คำสั่งซื้อพร้อมให้เตรียมจัดส่งใน Shopee<br>จ่ายออนไลน์ = เวลาที่ชำระเงินสำเร็จ<br>เก็บเงินปลายทาง (COD) = เวลาที่สั่งซื้อ<br>รอบพิมพ์ ช่วงเวลา และการเรียง ใช้เวลานี้<br>ตัวเล็กด้านล่าง = เวลาที่ลูกค้าสั่ง (แสดงเมื่อต่างกันเกิน 1 นาที)</span></span>`;
    const infoPk = `<span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>ย้ายมาเมื่อ</b><br>เวลาที่ย้ายคำสั่งซื้อจากรอจัดส่งมากำลังแพ็ค และชื่อบัญชีที่ย้าย</span></span>`;
    const whoShort = e => String(e || '').split('@')[0];
    const lastCell = o => pack ? (o.gone ? `<span class="wh-pill bad">ไม่อยู่ในรอจัดส่งแล้ว</span><div><button class="wh-btn sm" data-rm="${esc(o.id)}" type="button">เอาออก</button></div>`
      : `${P[o.id] && P[o.id].at ? fmtDT(new Date(P[o.id].at)) : '—'}<div class="wh-sub">${esc(whoShort(P[o.id] && P[o.id].by))}</div>`) : printedHtml(o);
    const info = `<span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>พิมพ์แล้ว (ครั้ง)</b><br>จำนวนครั้งที่ใบปะหน้าของคำสั่งซื้อนี้ถูกพิมพ์จากหน้านี้ รวมการพิมพ์ซ้ำ<br>ไม่นับการพิมพ์จาก Seller Center</span></span>`;
    // (2026-11-23) ยกเลิกหลังพิมพ์: รวมที่กดจัดส่ง / พิมพ์จาก Seller Center แล้วถูกยกเลิกก่อนขนส่งมารับ (src = sc)
    // (2026-11-23) บอกให้ชัดว่า "พิมพ์แล้ว" + ยกเลิกหลังพิมพ์นานเท่าไร (เช่น ระหว่างน้องพิมพ์ทีละ 250 ใบ แล้วลูกค้ายกเลิก)
    const infoSrc = `<span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>พิมพ์จาก</b><br>หน้านี้ = พิมพ์จากหน้า Warehouse (ตัวเลข = จำนวนครั้งที่พิมพ์)<br>Seller Center = กดจัดส่ง / พิมพ์ใบปะหน้าจาก Seller Center</span></span>`;
    const infoSt = `<span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>สถานะ</b><br>พิมพ์แล้ว · ยกเลิกแล้ว = ลูกค้ายกเลิกหลังพิมพ์ใบปะหน้า ขนส่งยังไม่มารับ พัสดุยังอยู่ในคลัง<br>พิมพ์แล้ว · ลูกค้าขอยกเลิก = มีคำขอยกเลิกค้างอยู่ อย่าเพิ่งส่งให้ขนส่ง</span></span>`;
    const lz = FP();
    $('thead').innerHTML = lz ? `<tr><th style="width:36px"><input type="checkbox" id="chkAll" title="เลือกทั้งหมดที่ค้นเจอ (ทุกหน้า)"></th><th>เวลาสั่ง</th><th>เลขคำสั่งซื้อ</th>${CB() ? '<th class="l">ชื่อลูกค้า</th><th>เบอร์โทร</th>' : ''}<th class="l">สินค้า (SKU × จำนวน)</th><th>จำนวนชิ้น</th>${FBP() || FSP() ? '' : '<th>ร้าน</th>'}<th>ขนส่ง / เลขพัสดุ</th></tr>` : cancel
      ? `<tr><th>พิมพ์ใบปะหน้าเมื่อ</th><th>ยกเลิกเมื่อ</th><th>เลขคำสั่งซื้อ</th><th class="l">สินค้าที่ต้องรับคืน (SKU × จำนวน)</th><th>จำนวนชิ้น</th><th>สถานะ ${infoSt}</th><th class="l">เหตุผลที่ยกเลิก</th><th>พิมพ์จาก ${infoSrc}</th></tr>`
      : `<tr><th style="width:36px"><input type="checkbox" id="chkAll" title="เลือกทั้งหมดที่ค้นเจอ (ทุกหน้า)"></th><th>เวลา${TW()}${S.platform === 'shopee' ? ' ' + infoCt : ''}</th><th>เลขคำสั่งซื้อ</th><th class="l">ตะกร้า</th><th class="l">สินค้า (SKU × จำนวน)</th><th>จำนวนชิ้น</th><th>การชำระเงิน</th><th>ขนส่ง / เลขพัสดุ</th><th>${pack ? 'ย้ายมาเมื่อ ' + infoPk : 'พิมพ์แล้ว (ครั้ง) ' + info}</th></tr>`;
    const pages = Math.max(1, Math.ceil(S.rows.length / S.size)); if (S.page > pages) S.page = pages;
    const view = S.rows.slice((S.page - 1) * S.size, S.page * S.size);
    $('tbody').innerHTML = view.map(o => lz
      ? `<tr class="pick ${S.sel.has(o.id) ? 'sel' : ''}" data-id="${esc(o.id)}"><td><input type="checkbox" ${S.sel.has(o.id) ? 'checked' : ''}></td><td>${o.t ? fmtDT(new Date(o.t * 1000)) : '—'}</td><td>${oidHtml(o.id)}${CB() ? WHC.sub(o) : ''}</td>${CB() ? `<td class="l">${esc(o.name || '—')}</td><td class="wc-nw">${o.phone ? oidHtml(o.phone, 'เบอร์โทร') : '—'}</td>` : ''}<td class="l">${itemsHtml(o)}</td><td>${o.qty}</td>${FBP() || FSP() ? '' : `<td>${esc(String(o.shop || '').replace('Lazada ', ''))}</td>`}<td>${esc(o.carrier || '—')}${trkHtml(o)}${o.cst ? WHC.carSub(o) : ''}</td></tr>`
      : cancel
      ? `<tr><td>${o.printed_at ? fmtDT(new Date(o.printed_at)) : '—'}</td><td>${o.cancel_time ? fmtDT(new Date(o.cancel_time * 1000)) + `<div class="wh-sub">${afterTxt(o)}</div>` : '—'}</td><td>${oidHtml(o.id)}${shopSub(o)}</td><td class="l">${itemsHtml(o)}</td><td>${o.qty}</td><td>${o.st === 'CANCELLED' ? '<span class="wh-pill bad">พิมพ์แล้ว · ยกเลิกแล้ว</span>' : '<span class="wh-pill cod">พิมพ์แล้ว · ลูกค้าขอยกเลิก</span>'}</td><td class="l">${esc(o.cancel_reason || (o.st === 'CANCELLED' ? 'ยกเลิกแล้ว' : 'มีคำขอยกเลิก'))}</td><td>${o.src === 'sc' ? 'Seller Center' : `หน้านี้ (${num(S.printed[o.id] || 1)} ครั้ง)`}</td></tr>`
      : `<tr class="${o.gone ? 'gone' : 'pick'}${o.cxa ? ' cxa' : ''} ${S.sel.has(o.id) ? 'sel' : ''}" data-id="${esc(o.id)}"><td>${o.gone ? '' : `<input type="checkbox" ${S.sel.has(o.id) ? 'checked' : ''}>`}</td><td>${fmtDT(new Date(tOf(o) * 1000))}${tOf(o) - o.t > 60 ? `<div class="wh-sub">สั่ง ${fmtDT(new Date(o.t * 1000))}</div>` : ''}</td><td>${oidHtml(o.id)}${shopSub(o)}</td><td class="l"><span class="wh-bk" title="${esc(o.bnames.join(' + '))}">${esc(o.bnames.join(' + '))}</span></td><td class="l">${itemsHtml(o)}</td><td>${o.qty}</td><td>${o.cod ? '<span class="wh-pill cod">COD</span>' : '<span class="wh-pill">ชำระแล้ว</span>'}</td><td>${esc(o.carrier || '—')}${trkHtml(o)}</td><td>${o.cxa ? `<span class="wh-pill bad">ยกเลิกหลังพิมพ์</span><div class="wh-sub">${o.cancel_time ? 'ยกเลิก ' + fmtDT(new Date(o.cancel_time * 1000)) : ''}</div>` : lastCell(o)}</td></tr>`).join('');
    const empty = !S.rows.length;
    $('empty').style.display = empty ? 'block' : 'none';
    if (empty) $('empty').textContent = lz ? (S.lzBusy ? 'กำลังโหลด…' : S.raw.length ? 'ไม่มีออเดอร์ตามตัวกรองที่เลือก' : CB() ? ({ pack: 'ไม่มีบิลที่รอเลขพัสดุ', collect: 'ไม่มีบิลที่ได้เลขพัสดุใน 48 ชั่วโมงล่าสุด', cancel: 'ไม่มีบิลที่ยกเลิกหลังส่งออกไฟล์ Flash (ย้อนหลัง 7 วัน)' }[S.tab] || 'ไม่มีบิลที่รอจัดส่ง') : 'ยังไม่มีออเดอร์ ' + PL() + (FSP() ? ' Fasai' : '') + ' ของวันนี้ — Upload ไฟล์ที่เมนู Upload') : cancel ? 'ไม่มีคำสั่งซื้อที่ถูกยกเลิกหลังจัดส่ง / พิมพ์ (ย้อนหลัง 7 วัน)' : pack && !Object.keys(P).length ? 'ยังไม่มีคำสั่งซื้อในกำลังแพ็ค — เลือกคำสั่งซื้อในรอจัดส่ง แล้วกด "ย้ายไปกำลังแพ็ค"' : 'ไม่มีคำสั่งซื้อตามเงื่อนไขที่เลือก';
    $('pgInfo').textContent = empty ? '' : `แสดง ${num((S.page - 1) * S.size + 1)}–${num(Math.min(S.page * S.size, S.rows.length))} จาก ${num(S.rows.length)} คำสั่งซื้อ`;
    $('pgBtns').innerHTML = pages > 1 ? `<button class="wh-btn sm" data-p="-1" ${S.page <= 1 ? 'disabled' : ''}>‹ ก่อนหน้า</button><span>หน้า ${S.page} / ${pages}</span><button class="wh-btn sm" data-p="1" ${S.page >= pages ? 'disabled' : ''}>ถัดไป ›</button>` : '';
    [...$('pgSize').children].forEach(b => b.classList.toggle('on', Number(b.dataset.v) === S.size));
    const nSel = S.rows.filter(o => !o.gone).length, all = $('chkAll'); if (all) { all.checked = nSel > 0 && S.sel.size === nSel; all.indeterminate = S.sel.size > 0 && S.sel.size < nSel; }
    renderSel();
  }
  function selected() { return S.rows.filter(o => S.sel.has(o.id)); }
  // (2026-11-30) กดเลขคำสั่งซื้อ = คัดลอก (ไม่ติ๊กเลือกแถว)
  const CPY = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
  const oidHtml = (id, what) => `<button type="button" class="wh-oid" data-copy="${esc(id)}" title="กดเพื่อคัดลอก${what || 'เลขคำสั่งซื้อ'}">${esc(id)}${CPY}</button>`;
  const trkHtml = o => trkOf(o) ? `<div class="wh-sub mono">${oidHtml(trkOf(o), 'เลขพัสดุ')}</div>` : '';
  window.whOid = oidHtml;
  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); }
    catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e2) {} a.remove(); }
    toast('คัดลอก ' + t + ' แล้ว');
  }
  const shopSub = o => o.shop ? `<div class="wh-sub">Shopee ${SHOPNAME[o.shop] || ''}</div>` : '';
  function summarize(list) {
    const sku = {}, pat = {}, skuC = {}, patC = {}, car = {}, skuX = {}; let qty = 0, qtyX = 0, nX = 0;
    list.forEach(o => {
      if (o.cxa) { nX++; qtyX += o.qty; for (const k in o.parts) skuX[k] = (skuX[k] || 0) + o.parts[k]; }
      const c = o.carrier || 'ไม่ระบุ'; qty += o.qty; car[c] = (car[c] || 0) + 1;
      for (const k in o.parts) { sku[k] = (sku[k] || 0) + o.parts[k]; (skuC[k] ??= {})[c] = (skuC[k][c] || 0) + o.parts[k]; }
      pat[o.pat] = (pat[o.pat] || 0) + 1; (patC[o.pat] ??= {})[c] = (patC[o.pat][c] || 0) + 1;
    });
    return { sku, pat, skuC, patC, cars: Object.keys(car).sort((a, b) => car[b] - car[a] || a.localeCompare(b)), qty, n: list.length, skuX, qtyX, nX };
  }
  function renderSel() {
    const cancel = S.tab === 'cancel' && !FP(), s = summarize(selected());
    $('selN').innerHTML = cancel ? `${num(S.rows.length)} คำสั่งซื้อที่พิมพ์ใบปะหน้าแล้วแต่ถูกยกเลิก · ต้องนำสินค้ากลับเข้าคลัง <span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>ยกเลิกหลังพิมพ์</b><br>พิมพ์ใบปะหน้าแล้ว (จากหน้านี้หรือ Seller Center) แต่ลูกค้ายกเลิกก่อนขนส่งเข้ารับ พัสดุจึงยังอยู่ในคลัง ต้องแยกออกจากกองพัสดุและนำสินค้ากลับเข้าคลัง<br>แสดงย้อนหลัง 7 วัน (หน้าสรุปการจัดส่งนับเฉพาะวันที่เลือก) · ไม่รวมพัสดุที่ขนส่งรับไปแล้ว</span></span>` : `เลือกแล้ว ${num(s.n)} คำสั่งซื้อ` + (() => { const pg = new Set(S.rows.slice((S.page - 1) * S.size, S.page * S.size).map(o => o.id)); let on = 0; S.sel.forEach(id => { if (pg.has(id)) on++; }); return s.n > on ? ` <span class="wh-selx">(ทุกหน้าตามตัวกรอง · หน้านี้ ${num(on)} · หน้าอื่น ${num(s.n - on)})</span>` : ''; })();   // (2026-12-01) ติ๊กเลือกทั้งหมด = ทุกหน้าที่ค้นเจอ ไม่ใช่แค่หน้านี้
    $('selM').textContent = cancel || !s.n ? '' : `รวม ${num(s.qty)} ชิ้น · ${Object.keys(s.sku).length} รายการสินค้า`;
    const cxi = $('cxIn'); if (cxi) { const on = S.tab === 'collect' && !FP(); cxi.style.display = on ? '' : 'none'; if (on) { cxi.querySelector('input').checked = S.cxIn; } }
    $('pickBtn').style.display = cancel ? 'none' : ''; $('goBtn').style.display = cancel || FP() ? 'none' : ''; $('backBtn').style.display = S.tab === 'pack' ? '' : 'none'; if (!CB()) { $('backBtn').textContent = 'ย้ายกลับรอจัดส่ง'; $('backBtn').title = ''; $('goBtn').title = ''; $('wcAgain').style.display = 'none'; $('wcCx').style.display = 'none'; if ($('xOrd')) $('xOrd').style.display = ''; }
    $('pickBtn').disabled = !s.n; $('goBtn').disabled = !s.n; $('backBtn').disabled = !s.n;
    // (2026-11-24) รอจัดส่ง = ย้ายไปกำลังแพ็ค · กำลังแพ็ค = จัดส่ง + พิมพ์ (และย้ายกลับ) · รอเข้ารับ = พิมพ์ซ้ำ
    $('goBtn').textContent = S.tab === 'collect' ? 'พิมพ์ใบปะหน้าซ้ำ' : S.tab === 'ship' ? 'ย้ายไปกำลังแพ็ค' : 'จัดส่ง + พิมพ์ใบปะหน้า';
    if (CB()) { WHC.bar(S.tab, selected()); return; }
    if (S.tab === 'pack' && !cancel) $('selN').insertAdjacentHTML('beforeend', ` <span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>กำลังแพ็ค</b><br>คำสั่งซื้อที่ย้ายมาจากรอจัดส่ง เพื่อแพ็คและพิมพ์ใบปะหน้ากลุ่มนี้ · ทุกเครื่องเห็นเหมือนกัน<br>สถานะใน ${PL()} ยังเป็นรอจัดส่ง จนกว่าจะกด "จัดส่ง + พิมพ์ใบปะหน้า" แล้วจะย้ายไปรอเข้ารับ<br>ถ้าจัดส่งจาก Seller Center แทน คำสั่งซื้อจะออกจากกำลังแพ็คเอง · "ไม่อยู่ในรอจัดส่งแล้ว" = ถูกยกเลิก หรือสถานะเปลี่ยน กด "เอาออก"</span></span>`);
  }

  // ───── กล่องรายการเตรียมสินค้า ─────
  // (2026-11-24) แยกตามขนส่ง: 1 คอลัมน์ต่อขนส่ง (หัวตาราง 2 ชั้น) + คอลัมน์รวม เมื่อมีมากกว่า 1 ขนส่ง · 0 = จางลง
  function pickTables(s) {
    const cs = s.cars, multi = cs.length > 1, z = v => v ? num(v) : '<span class="wh-z">0</span>';
    const cells = (byC, tot) => cs.map(c => `<td>${z((byC || {})[c] || 0)}</td>`).join('') + (multi ? `<td><b>${num(tot)}</b></td>` : '');
    const head = (lead, what) => `<thead><tr>${lead}<th colspan="${cs.length}">${what} แยกตามขนส่ง</th>${multi ? '<th rowspan="2">รวม</th>' : ''}</tr><tr>${cs.map(c => `<th class="wh-car">${esc(c)}</th>`).join('')}</tr></thead>`;
    const foot = (lead, byC, tot) => `<tfoot><tr>${lead}${cs.map(c => `<td>${num(byC[c] || 0)}</td>`).join('')}${multi ? `<td>${num(tot)}</td>` : ''}</tr></tfoot>`;
    const sumBy = m => { const o = {}; Object.values(m).forEach(x => { for (const c in x) o[c] = (o[c] || 0) + x[c]; }); return o; };
    // (2026-12-14) เอาคอลัมน์ "ยกเลิกแล้ว แยกเข้าตีกลับ" ออก (ทีมคลังขอ) · ยกเลิกหลังพิมพ์ยังหยิบรวมในยอด แล้วแยกเข้าตีกลับตามแท็บยกเลิกหลังพิมพ์
    const skuRows = Object.keys(s.sku).sort().map(k => `<tr><td class="l"><b>${esc(k)}</b></td><td class="l">${esc(S.names[k] || '—')}</td>${cells(s.skuC[k], s.sku[k])}<td class="tk"><span class="wh-tick"></span></td></tr>`).join('');   // (2026-12-01) ช่องติ๊ก หยิบครบ (ติ๊กบนกระดาษ)
    // (2026-11-23) แท็บ 2 = รูปแบบคำสั่งซื้อ (แทนตะกร้า / Promotion) — ไม่มีชื่อตะกร้า นับจำนวนคำสั่งซื้อต่อรูปแบบ เรียงมาก → น้อย
    const patRows = Object.entries(s.pat).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([p, n]) => `<tr><td class="l"><b>${esc(p)}</b></td>${cells(s.patC[p], n)}</tr>`).join('');
    return {
      sku: `<table class="wh-t wh-pk wh-pk-sku">${head('<th class="l" rowspan="2">SKU</th><th class="l" rowspan="2">ชื่อสินค้า</th>', 'จำนวนชิ้นที่ต้องหยิบ').replace('</tr><tr>', '<th rowspan="2" class="tk">หยิบครบ</th></tr><tr>')}<tbody>${skuRows}</tbody>${foot('<td class="l" colspan="2">รวม</td>', sumBy(s.skuC), s.qty).replace('</tr></tfoot>', '<td></td></tr></tfoot>')}</table>`,
      pat: `<table class="wh-t wh-pk">${head('<th class="l" rowspan="2">รูปแบบคำสั่งซื้อ (SKU × จำนวน)</th>', 'จำนวนคำสั่งซื้อ')}<tbody>${patRows}</tbody>${foot('<td class="l">รวม</td>', sumBy(s.patC), s.n)}</table>`,
      nSku: Object.keys(s.sku).length, nPat: Object.keys(s.pat).length,
    };
  }
  function openPick() {
    const list = selected(); if (!list.length) return;
    const s = summarize(list), t = pickTables(s), reprint = S.tab === 'collect', toPack = S.tab === 'ship' && !FP(), lz = FP();
    const when = fmtDT(new Date());
    $('dlg').innerHTML = `<h2>รายการเตรียมสินค้า</h2><div class="s">สรุปจากคำสั่งซื้อที่เลือก · ${esc(shopLabel(list))} · ${when}</div>
      <div class="wh-kp"><div><small>คำสั่งซื้อที่เลือก</small><b>${num(s.n)}</b></div><div><small>จำนวนสินค้า (รายการ)</small><b>${t.nSku}</b></div><div><small>จำนวนชิ้นรวม</small><b>${num(s.qty)}</b></div></div>
      <div class="wh-tabs" id="pkTabs"><button data-k="sku" type="button">สินค้าที่ต้องหยิบ<small>${t.nSku}</small></button><button data-k="pat" type="button">รูปแบบคำสั่งซื้อ<small>${t.nPat}</small></button></div>
      <div id="pkBody"></div>
      <div class="wh-note" id="pkNote">${toPack ? `ย้ายไปกำลังแพ็ค เพื่อแพ็คและพิมพ์ใบปะหน้ากลุ่มนี้ · สถานะใน ${PL()} ยังไม่เปลี่ยน ย้ายกลับได้` : reprint ? `พิมพ์ซ้ำ: สถานะใน ${PL()} ไม่เปลี่ยน ระบบจะนับจำนวนครั้งที่พิมพ์เพิ่ม${s.nX ? ` · คำสั่งซื้อที่ยกเลิกแล้ว ${num(s.nX)} ใบ ไม่มีใบปะหน้าให้พิมพ์ (ระบบข้ามให้) — หยิบตามรายการแล้วแยกเข้าตีกลับ` : ''}` : `เมื่อกด "ยืนยันจัดส่ง" คำสั่งซื้อทั้งหมดที่เลือกจะย้ายไปสถานะรอเข้ารับใน ${PL()} ทันที${S.platform === 'shopee' ? ' และนัดขนส่งเข้ารับที่คลังรอบเวลาแรกที่มี' : ''} และยกเลิกย้อนกลับไม่ได้`}</div>
      <div class="wh-act"><button class="wh-btn" id="pkClose" type="button">ยกเลิก</button><button class="wh-btn" id="pkX" type="button"><i class="ui-ic ic-dl"></i> Export</button><button class="wh-btn" id="pkPrint" type="button">พิมพ์รายการในแท็บนี้</button><button class="wh-btn pri" id="pkGo" type="button">${toPack ? 'ย้ายไปกำลังแพ็ค' : reprint ? 'พิมพ์ใบปะหน้าซ้ำ' : 'ยืนยันจัดส่ง + พิมพ์ใบปะหน้า'}</button></div>`;
    const show = k => { S.pickTab = k; [...$('pkTabs').children].forEach(b => b.classList.toggle('on', b.dataset.k === k)); $('pkBody').innerHTML = t[k]; };
    show(t[S.pickTab] ? S.pickTab : 'sku');
    $('pkTabs').onclick = e => { const b = e.target.closest('button'); if (b) show(b.dataset.k); };
    $('pkClose').onclick = closeDlg;
    $('pkX').onclick = () => { const tb = $('pkBody').querySelector('table'); if (tb) xTable(tb, (S.pickTab === 'pat' ? 'รูปแบบคำสั่งซื้อ_' : 'สินค้าที่ต้องหยิบ_') + PL()); };
    $('pkPrint').onclick = () => {
      const title = S.pickTab === 'sku' ? 'รายการเตรียมสินค้า — สินค้าที่ต้องหยิบ' : 'รายการเตรียมสินค้า — รูปแบบคำสั่งซื้อ';
      $('printArea').innerHTML = `<div class="shop">${esc(shopLabel(list))}</div><h2>${title}</h2><div class="s">${when} · ${num(s.n)} คำสั่งซื้อ · ${num(s.qty)} ชิ้น · ${esc(rangeText())}</div>${t[S.pickTab]}`;
      window.print();
    };
    if (lz) { $('pkGo').remove(); $('pkNote').textContent = CB() ? 'พิมพ์รายการเตรียมสินค้าของบิลที่เลือก · ใบปะหน้าพิมพ์จาก Flash หลังนำเข้าไฟล์' : FBP() ? 'Facebook: พิมพ์รายการเตรียมสินค้าได้อย่างเดียว · ใบปะหน้ายังพิมพ์จากระบบเดิม (รอเชื่อมขนส่ง)' : FSP() ? `${PL()} Fasai: พิมพ์รายการเตรียมสินค้าได้อย่างเดียว · ใบปะหน้าพิมพ์ใน ${PL()} Seller Center ของร้าน Fasai` : 'Lazada: พิมพ์รายการเตรียมสินค้าได้อย่างเดียว · ใบปะหน้าพิมพ์ใน Lazada Seller Center'; }
    else { const ok = list.filter(o => !o.cxa); if (!ok.length) $('pkGo').disabled = true;
      $('pkGo').onclick = () => toPack ? (closeDlg(), packMove(true, list)) : runPrint(reprint ? 'reprint' : 'ship', ok.map(o => o.id)); }
    $('ov').classList.add('on');
  }
  // ───── กำลังแพ็ค (2026-11-24) — เก็บในตาราง wh_packing ผ่าน RPC wh_pack_add / wh_pack_remove (ทุกเครื่องเห็นเหมือนกัน)
  const snapOf = o => ({ id: o.id, t: o.t, ct: o.ct || null, carrier: o.carrier || '', cod: !!o.cod, shop: o.shop || null, lines: (o.lines || []).map(l => ({ sku: l.sku, pname: l.pname })) });
  async function packMove(on, list) {
    const plat = S.platform; if (!list.length) return;
    try {
      // (2026-12-03) ส่งทีละ 500 รายการ — ฐานข้อมูลรับได้ครั้งละไม่เกิน 1,000 (เลือกทั้งหมด 2,000+ คำสั่งซื้อเคยขึ้น "รายการไม่ถูกต้อง")
      for (let i = 0; i < list.length; i += 500) {
        const part = list.slice(i, i + 500);
        if (on) await Auth.rpc('wh_pack_add', { p_platform: plat, p_items: part.map(o => ({ id: o.id, shop: o.shop ? String(o.shop) : null, snap: snapOf(o) })) });
        else await Auth.rpc('wh_pack_remove', { p_platform: plat, p_ids: part.map(o => o.id) });
      }
    } catch (e) { uiAlert(on ? 'ย้ายไปกำลังแพ็คไม่สำเร็จ' : 'ย้ายกลับไม่สำเร็จ', { text: e.message, tone: 'bad' }); return; }
    const P = (PK[plat] ??= { map: {}, got: Date.now() }).map, me = (Auth.perm || {}).email || '', now = new Date().toISOString();
    list.forEach(o => { if (on) P[o.id] = { by: me, at: now, shop: o.shop ? String(o.shop) : null, snap: snapOf(o) }; else delete P[o.id]; });
    S.sel.clear(); showTab();
    toast(on ? `ย้าย ${num(list.length)} คำสั่งซื้อไปกำลังแพ็คแล้ว` : `ย้าย ${num(list.length)} คำสั่งซื้อออกจากกำลังแพ็คแล้ว`);
  }
  const EYE_OFF = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.9 17.9A10 10 0 0 1 12 20c-7 0-10-8-10-8a18 18 0 0 1 4.1-5.9"/><path d="M9.9 4.2A9 9 0 0 1 12 4c7 0 10 8 10 8a18 18 0 0 1-2.2 3.2"/><path d="M14.1 14.1a3 3 0 1 1-4.2-4.2"/><path d="M2 2l20 20"/></svg>';
  const EYE = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-8 10-8 10 8 10 8-3 8-10 8-10-8-10-8z"/><circle cx="12" cy="12" r="3"/></svg>';
  function toast(msg) { const t = $('whToast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600); }
  // พิมพ์เสร็จ: อัปเดตในหน้าทันที (ไม่ต้องรอโหลดใหม่) แล้วค่อยดึงสดเบื้องหลัง
  function afterPrintLocal(action, okIds, plat) {
    const ok = new Set(okIds), shp = LC[keyOf('ship', plat)], col = LC[keyOf('collect', plat)];
    if (action === 'ship') { const D = DONE[plat] = DONE[plat] || {}; okIds.forEach(id => { D[id] = { id: String(id), at: Date.now(), row: shp ? shp.rows.find(o => String(o.id) === String(id)) : null }; }); }
    if (action === 'ship' && shp) {
      const moved = shp.rows.filter(o => ok.has(o.id)); shp.rows = shp.rows.filter(o => !ok.has(o.id));
      if (col) { moved.forEach(o => { o.st = 'AWAITING_COLLECTION'; }); const has = new Set(col.rows.map(o => String(o.id))); col.rows = col.rows.concat(moved.filter(o => !has.has(String(o.id)))); }
      const P = packMap(plat); okIds.forEach(id => delete P[id]);
    }
    const pt = (PT[plat] = PT[plat] || { map: {} }).map, nowIso = new Date().toISOString(); okIds.forEach(id => { pt[id] = nowIso; });   // (2026-11-30) เวลาพิมพ์ขึ้นทันที
    [shp, col].forEach(c => { if (!c) return; c.j.printed = c.j.printed || {}; okIds.forEach(id => { c.j.printed[id] = (c.j.printed[id] || 0) + 1; }); });
  }
  function closeDlg() { if (S.printing) return; $('ov').classList.remove('on'); $('dlg').classList.remove('wide'); const f = S.afterPrint; S.afterPrint = null; if (f) f(); }

  // ───── สั่งจัดส่ง + พิมพ์ใบปะหน้า ─────
  function b64ToU8(b) { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  async function runPrint(action, ids, plat, shopOf) {   // (2026-11-24) plat / shopOf ส่งมาจากประวัติการพิมพ์ · ไม่ส่ง = ตาม Platform ที่เลือกในหน้า
    if (S.printing || !ids.length) return;
    plat = plat || S.platform; shopOf = shopOf || Object.fromEntries((S.raw || []).map(o => [o.id, o.shop]));
    S.printing = true;
    const win = window.open('', '_blank');   // เปิดแท็บไว้ก่อน กัน browser บล็อก popup
    if (win) win.document.write('<title>ใบปะหน้า</title><p style="font-family:Sarabun,sans-serif;padding:24px">กำลังเตรียมใบปะหน้า… ห้ามปิดหน้านี้</p>');
    const batch = (crypto.randomUUID && crypto.randomUUID()) || '';
    const okAll = [], failAll = [], pdfs = []; let sheets = 0;
    $('dlg').innerHTML = `<h2>${action === 'ship' ? 'กำลังสั่งจัดส่งและเตรียมใบปะหน้า' : 'กำลังเตรียมใบปะหน้า'}</h2><div class="s" id="prg">เริ่มทำงาน…</div><div class="wh-note">ห้ามปิดหรือรีเฟรชหน้านี้จนกว่าจะเสร็จ</div>`;
    $('ov').classList.add('on');
    // (2026-12-24) จดไว้ก่อนส่งคำสั่งว่ากดจัดส่งชุดนี้ → พิมพ์ครั้งแรกบันทึกเป็น "จัดส่ง" เสมอ แม้สถานะใน Platform เปลี่ยนไปก่อน (เดิมบันทึกเป็นพิมพ์ซ้ำ ยอดหาย) · จดไม่ได้ / ช้าเกิน 3 วิ = พิมพ์ต่อตามปกติ
    if (action === 'ship' && batch) await Promise.race([Promise.resolve().then(() => Auth.rpc('wh_ship_press_put', { p_batch: batch, p_platform: plat === 'shopee' ? 'shopee' : 'tiktok', p_ids: ids.map(String) })).catch(e => console.warn('wh_ship_press_put', e)), new Promise(r => setTimeout(r, 3000))]);
    for (let i = 0; i < ids.length; i += CHUNK) {
      const part = ids.slice(i, i + CHUNK);
      $('prg').textContent = `ทำแล้ว ${num(i)} จาก ${num(ids.length)} คำสั่งซื้อ…`;
      try {
        const j = plat === 'shopee' ? await api({ action, order_ids: part, batch_id: batch, shop_of: Object.fromEntries(part.map(id => [id, shopOf[id]])) }, 'wh-shopee')
          : await api({ action, order_ids: part, batch_id: batch, doc: 'label_slip' });   // (2026-11-23) ใบปะหน้า + รายการสินค้าในหน้าเดียว (แบบ Seller Center)
        if (j.pdf) { pdfs.push(b64ToU8(j.pdf)); sheets += j.pages || 0; }
        const rs = j.results || [], bad = action === 'reprint' ? rs.filter(r => !r.ok).map(r => r.id) : [];
        if (bad.length && batch) try {   // (2026-12-26) Platform ไม่ให้ใบปะหน้าแล้ว (ยกเลิก / มีคำขอค้าง) → ใช้ไฟล์ที่เก็บไว้ 30 วัน + แจ้งเตือน · ไม่มีไฟล์ = แจ้งไม่สำเร็จตามเดิม
          const f = await api({ batch_id: batch, order_ids: bad }, 'wh-reprint');
          if (f.pdf) { pdfs.push(b64ToU8(f.pdf)); sheets += f.pages || 0; }
          (f.results || []).forEach(x => { const r = rs.find(y => y.id === x.id); if (r) Object.assign(r, { ok: true, error: null, warn: x.warn }); });
        } catch (e) { console.warn('wh-reprint', e); }
        rs.forEach(r => (r.ok ? okAll : failAll).push(r));
      } catch (e) { part.forEach(id => failAll.push({ id, ok: false, error: 'ไม่ได้รับคำตอบจากระบบ: ' + e.message + ' (ให้เช็คสถานะในรอเข้ารับก่อนกดซ้ำ)' })); }
    }
    if (action === 'reprint' && okAll.some(r => !r.warn)) try {   // พิมพ์ได้ตามปกติแต่คำสั่งซื้อยกเลิกแล้ว = แจ้งเตือนเหมือนกัน
      const m = await Auth.rpc('wh_print_info', { p_ids: okAll.map(r => String(r.id)) }) || {}; okAll.forEach(r => { if (!r.warn && (m[r.id] || [])[0]) r.warn = 'คำสั่งซื้อนี้ถูกยกเลิกแล้ว'; });
    } catch (e) { console.warn('wh_print_info', e); }
    let url = '';
    try {
      if (pdfs.length === 1) url = URL.createObjectURL(new Blob([pdfs[0]], { type: 'application/pdf' }));
      else if (pdfs.length > 1) {
        const out = await PDFLib.PDFDocument.create();
        for (const p of pdfs) { const src = await PDFLib.PDFDocument.load(p); (await out.copyPages(src, src.getPageIndices())).forEach(pg => out.addPage(pg)); }
        url = URL.createObjectURL(new Blob([await out.save()], { type: 'application/pdf' }));
      }
    } catch (e) { failAll.push({ id: '-', error: 'รวมไฟล์ใบปะหน้าไม่ได้: ' + e.message }); }
    if (url && win) win.location.href = url; else if (win) win.close();
    S.printing = false;
    $('dlg').innerHTML = `<h2>${action === 'ship' ? 'จัดส่ง + พิมพ์ใบปะหน้า' : 'พิมพ์ใบปะหน้าซ้ำ'}${okAll.length ? ' เสร็จแล้ว' : 'ไม่สำเร็จ'}</h2><div class="s">${fmtDT(new Date())}</div>
      <div class="wh-kp"><div><small>สำเร็จ</small><b>${num(okAll.length)}</b></div><div><small>ไม่สำเร็จ</small><b>${num(failAll.length)}</b></div></div>
      ${okAll.length ? `<div class="wh-note ok">ใบปะหน้า ${num(okAll.length)} คำสั่งซื้อ (${num(sheets)} แผ่น) เปิดในแท็บใหม่แล้ว ให้สั่งพิมพ์จากแท็บนั้น${sheets > okAll.length ? `<br>มี ${num(sheets - okAll.length)} แผ่นเป็นรายการสินค้าต่อ (ออเดอร์ที่มีสินค้า 3 รายการขึ้นไป) แผ่นนั้นมีเลขคำสั่งซื้อกำกับ ให้แปะคู่กับใบปะหน้าของออเดอร์เดียวกัน` : ''}${url ? ` · <a href="${url}" target="_blank" style="color:inherit">เปิดอีกครั้ง</a>` : ''}</div>` : ''}
      ${okAll.some(r => r.warn) ? `<div class="wh-note" style="color:var(--text);line-height:1.7"><b>แจ้งเตือน: ตรวจสอบสถานะก่อนส่งพัสดุ</b><br>${okAll.filter(r => r.warn).map(r => `${esc(r.id)} — ${esc(r.warn)}`).join('<br>')}</div>` : ''}
      ${failAll.length ? `<div class="wh-note err"><b>คำสั่งซื้อที่ไม่สำเร็จ</b><br>${failAll.map(f => `${esc(f.id)} — ${esc(/CANCELLED/.test(f.error || '') ? action === 'ship' ? 'คำสั่งซื้อถูกยกเลิกแล้ว ไม่ต้องจัดส่ง' : 'คำสั่งซื้อถูกยกเลิกแล้ว และไม่มีไฟล์ใบปะหน้าเก็บไว้ (เก็บ 30 วันหลังพิมพ์จากหน้านี้)' : f.error || '')}`).join('<br>')}</div>` : ''}
      <div class="wh-act"><button class="wh-btn pri" id="doneBtn" type="button">ปิด</button></div>`;
    // (2026-11-24 แก้บั๊ก) ปิดกล่องผลการพิมพ์ด้วยวิธีไหนก็ตาม (ปุ่มปิด / คลิกพื้นหลัง) ต้องล้างที่เลือก + ดึงข้อมูลใหม่เสมอ
    //   เดิมคลิกพื้นหลังแล้วข้ามขั้นนี้ → ตัวเลข "พิมพ์แล้ว" ยังเป็นของเก่า (ยังไม่พิมพ์) และคำสั่งซื้อยังถูกเลือกค้างไว้ → น้องพิมพ์ซ้ำ
    S.afterPrint = () => {
      S.sel.clear(); delete SC.d;
      afterPrintLocal(action, okAll.map(r => String(r.id)), plat);
      if (action === 'ship') Auth.rpc('wh_pack_remove', { p_platform: plat, p_ids: okAll.map(r => String(r.id)) }).catch(() => {});
      if (S.view === 'print') { if (plat === S.platform) showTab(); setTimeout(() => loadAll(true), 4000); } else loadHistory();   // ดึงสดเบื้องหลัง (ไม่บังหน้าจอ)
    };
    $('doneBtn').onclick = closeDlg;
  }

  // ───── สรุปการจัดส่ง ─────
  const SC = {};   // ผลสรุปล่าสุด { d: วันที่, j, got }
  // (2026-11-26) ตารางสรุปตารางเดียว: แถว = บริษัทขนส่ง (ชื่อเดียวกันข้าม Platform รวมแถวเดียว · ตัดคำว่า Thailand ท้ายชื่อ)
  //   คอลัมน์ = จำนวนต่อช่องทาง / ร้าน (ชี้ดูแยกสถานะ) + แยกตามสถานะ + รวม · ตัวเลขชุดเดียวกับการ์ดด้านบน
  const carKey = c => { const s = String(c || 'ไม่ระบุ').replace(/\s*thailand\s*$/i, '').trim().toLowerCase(); return /^flash\b/.test(s) ? 'flash express' : s; };   // (2026-12-02) Lazada เขียน "Flash TH TAP" = Flash Express
  function drawSummary() {   // (2026-12-01) เอาส่วน "ตามสถานะ" ออกจากตาราง
    const chans = SC.chans || [], tri = v => ({ w: v.wait_collect || 0, p: v.picked || 0, x: v.cancelled || 0, u: v.lz || 0 }), tot = r => r.w + r.p + r.x + r.u, add = (a, b) => { a.w += b.w; a.p += b.p; a.x += b.x; a.u += b.u; };   // u = Lazada (ไม่มีสถานะ)
    const m = new Map(), Z = () => ({ w: 0, p: 0, x: 0, u: 0 }), sv = (g, v) => g.u && !(g.w + g.p + g.x) ? '<span style="color:var(--text3)">—</span>' : num(v);
    chans.forEach((ch, ci) => Object.entries(ch.carriers || {}).forEach(([c, v]) => { const k = carKey(c); const g = m.get(k) || { name: c, by: chans.map(Z), t: Z() }; if (c.length < g.name.length) g.name = c; if (k === 'flash express') g.name = 'Flash Express'; const r = tri(v); add(g.by[ci], r); add(g.t, r); m.set(k, g); }));
    const rows = [...m.values()].sort((a, b) => tot(b.t) - tot(a.t)), T = Z(), TC = chans.map(Z);
    rows.forEach(g => { add(T, g.t); g.by.forEach((v, ci) => add(TC[ci], v)); });
    const cell = v => `<td title="${SC.rng ? num(tot(v)) + (v.u ? ' พัสดุ' : ' ออเดอร์') : v.u ? 'ตามไฟล์ Upload ' + num(v.u) + ' (ไม่มีสถานะ)' : `รอขนส่งเข้ารับ ${num(v.w)} · ขนส่งรับแล้ว ${num(v.p)} · ยกเลิกหลังพิมพ์ ${num(v.x)}`}">${tot(v) ? num(tot(v)) : '<span style="color:var(--text3)">—</span>'}</td>`;
    $('sumHead').innerHTML = `<tr><th class="l" rowspan="2">บริษัทขนส่ง</th><th colspan="${chans.length}" class="gs">ตามช่องทาง</th><th rowspan="2" class="gs">รวม</th></tr>
      <tr>${chans.map((c, i) => `<th${i === 0 ? ' class="gs"' : ''}${c.sub ? ` title="${esc(c.sub)}"` : ''}>${esc(c.name)}</th>`).join('')}</tr>`;
    $('sumBody').innerHTML = rows.map(g => `<tr><td class="l">${esc(g.name)}</td>${g.by.map((v, i) => cell(v).replace('<td', i === 0 ? '<td class="gs"' : '<td')).join('')}<td class="gs"><b>${num(tot(g.t))}</b></td></tr>`).join('');
    $('sumFoot').innerHTML = `<tr><td class="l">รวมทั้งหมด</td>${TC.map((v, i) => cell(v).replace('<td', i === 0 ? '<td class="gs"' : '<td')).join('')}<td class="gs">${num(tot(T))}</td></tr>`;
    let W = 0; chans.forEach(ch => { W += ch.wait || 0; });
    return { A: T.w, B: T.p, X: T.x, W, U: T.u };
  }
  // (2026-12-01) กดค้นหา / โหลดวันอื่น = กล่องโหลดกลางจอแบบหน้าคำสั่งซื้อ (แต่ละแหล่งข้อมูลขึ้นเครื่องหมายเมื่อเสร็จ) · เดิมตัวเลขเก่าค้างจนดูเหมือนไม่เปลี่ยน
  let LDP = 0;
  // กล่องแยกจาก #ldOv ของหน้าคำสั่งซื้อ (ตัวนั้นปิดเองเมื่อรายการออเดอร์โหลดเสร็จ → เคยปิดกล่องนี้ไปด้วย)
  const box = () => { let o = $('ldOv2'); if (!o) { o = document.createElement('div'); o.className = 'wh-ov'; o.id = 'ldOv2'; o.innerHTML = '<div class="wh-dlg wh-ld" id="ldDlg2"></div>'; document.body.appendChild(o); } return { o, d: $('ldDlg2') }; };
  // (2026-12-23) on = false: โหลดล่วงหน้าเบื้องหลัง ยังไม่เปิดกล่อง · กดเข้าเมนูระหว่างโหลด = show() เปิดกล่องต่อจากที่โหลดไปแล้ว (เดิมเห็นหน้าว่าง ไม่บอกว่ากำลังโหลด)
  function ldPop(title, day, names, on = true) {
    let id = 0, end = false; const st = {}; names.forEach(n => { st[n] = 'wait'; });
    const past = day !== ymdL(new Date()) && !sumOld(day);
    const draw = () => { if (!id || id !== LDP) return; box().d.innerHTML = `<h2>${esc(title)}</h2><div class="s">${esc(dayLabel(day))}${past ? ' · วันย้อนหลังดึงสดจาก Platform ใช้เวลาประมาณ 20–30 วินาที' : ''}</div>`
      + names.map(n => `<div class="r"><span>${esc(n)}</span>${st[n] === 'wait' ? '<span class="wh-spin"></span>' : st[n] === 'err' ? '<span class="pc2">โหลดไม่ได้</span>' : '<b class="ok">✓</b>'}</div>`).join(''); };
    const show = () => { if (end) return; id = ++LDP; draw(); box().o.classList.add('on'); }; if (on) show();
    return { show, mark: (n, ok) => { st[n] = ok ? 'ok' : 'err'; draw(); }, close: () => { end = true; if (id && id === LDP) box().o.classList.remove('on'); } };
  }
  const track = (p, pop, n) => p.then(v => { pop && pop.mark(n, !(v && v.error)); return v; }, e => { pop && pop.mark(n, false); throw e; });
  // (2026-12-19) เลือกหลายวัน = นับจากที่ระบบเก็บไว้ (wh_ship_range: ประวัติการพิมพ์ TikTok / Shopee + ไฟล์ Upload) · ไม่มีสถานะขนส่ง
  const SUMCH = [['TikTok'], ['Shopee Mall'], ['Shopee 24hr'], ['Lazada Mall'], ['Lazada 24hr'], ['Facebook'], ['ตัวแทน / MT / อื่น ๆ', 'จากไฟล์ Facebook · ไม่ใช่ยอดขาย'], ['Fasai', 'ไฟล์ Upload Fasai TikTok / Shopee + เพจ Fasai ในไฟล์ Facebook']];
  const sumMode = rng => { $('sumK1').style.display = rng ? 'none' : ''; $('sumK2').style.display = rng ? '' : 'none'; $('sumH').textContent = rng ? 'สรุปการจัดส่ง' : 'สรุปการจัดส่งวันนี้'; };
  async function loadSumRange(a, b, force) {
    const key = a + '|' + b;
    if (force !== true && (SC.pend === key || (SC.d === key && Date.now() - SC.got < FRESH))) { sumMode(true); return; }
    const my = SC.seq = (SC.seq || 0) + 1; SC.pend = key; SC.ld = null; sumMode(true);
    $('stSum').textContent = 'กำลังโหลด…'; $('stSum').classList.remove('bad');
    try {
      const j = await Auth.rpc('wh_ship_range', { p_from: a, p_to: b }); if (my !== SC.seq) return; SC.pend = null;
      const rows = j.rows || [], days = j.days || [];
      SC.rng = true; Object.assign(SC, { d: key, got: Date.now() });
      SC.chans = SUMCH.map(([name, sub]) => { const c = {}; rows.filter(r => r.ch === name).forEach(r => { (c[r.car] ||= { lz: 0 }).lz += Number(r.n) || 0; }); return { name, sub, carriers: c, wait: 0 }; });
      drawSummary();
      const sumOf = names => rows.filter(r => names.includes(r.ch)).reduce((t, r) => t + (Number(r.n) || 0), 0);
      const P = sumOf(['TikTok', 'Shopee Mall', 'Shopee 24hr']), lz = sumOf(['Lazada Mall', 'Lazada 24hr']), fb = sumOf(['Facebook', 'ตัวแทน / MT / อื่น ๆ']), fs = sumOf(['Fasai']);
      const dd = days.filter(x => Number(x.n) > 0), pk = dd.reduce(   // days = ต่อวันเฉพาะ TikTok + Shopee (ตรงกับตัวเลขหลัก)
        (m, x) => Number(x.n) > Number((m || {}).n || -1) ? x : m, null);
      $('rP').textContent = num(P);
      $('rPs').textContent = (lz + fb + fs) ? '+ ' + [lz ? `Lazada ${num(lz)}` : '', fb ? `Facebook ${num(fb)}` : '', fs ? `Fasai ${num(fs)}` : ''].filter(Boolean).join(' · ') + ' พัสดุ (ตามไฟล์ Upload)' + (j.self ? ` · Thailand Post / รับเอง ${num(j.self)} ไม่อยู่ในตาราง` : '') : '';
      $('rA').textContent = dd.length ? num(Math.round(P / dd.length)) : '—'; $('rAs').textContent = dd.length ? `จาก ${num(dd.length)} วันที่มีการจัดส่ง` : '';
      $('rM').textContent = pk ? num(pk.n) : '—'; $('rMs').textContent = pk ? dayLabel(pk.d).replace(/ · .*/, '') : '';
      const cut = a < '2026-11-23' ? 'มีข้อมูลตั้งแต่ 23 พ.ย. 69' : '';
      $('sumEmpty').style.display = cut ? 'block' : 'none'; $('sumEmpty').textContent = cut ? cut + ' · ช่วงก่อนหน้านั้นยังไม่ได้เก็บ' : '';
      $('stSum').textContent = 'Updated ' + fmtT(new Date()); $('stSum').title = '';
      note('summary', [['ประวัติการพิมพ์ + ไฟล์ Upload', '', fmtT(new Date()), 'ทันทีที่พิมพ์ / Upload']], 'เลือกหลายวัน: นับจากที่ระบบเก็บไว้ ไม่ดึงสดจาก Platform จึงไม่มีสถานะขนส่ง<br>เลือกวันเดียว: ดูสถานะขนส่งได้');
    } catch (e) { if (my !== SC.seq) return; SC.pend = null; $('stSum').textContent = '1 alert'; $('stSum').classList.add('bad'); $('sumBody').innerHTML = ''; $('sumFoot').innerHTML = ''; $('sumEmpty').style.display = 'block'; $('sumEmpty').textContent = 'โหลดข้อมูลไม่ได้: ' + e.message; }
  }
  // (2026-12-22) ดูวันเดียวที่ย้อนหลังเกิน 3 วัน = นับจากที่ระบบเก็บไว้ (wh_ship_day) ไม่ดึงสด
  //   Shopee ให้ค้นย้อนหลังได้แค่ 14 วัน · TikTok ตัดคำสั่งซื้อที่ปิดแล้ว (COMPLETED) ออกจากผลดึงสด วันเก่าจึงเคยขึ้นยอดต่ำกว่าจริง
  const sumOld = day => Math.round((new Date(todayL() + 'T00:00:00') - new Date(day + 'T00:00:00')) / 864e5) > 3;
  async function shipStored(day) {
    const r = await Auth.rpc('wh_ship_day', { p_day: day }), of = ch => { const c = {}; (r.rows || []).filter(x => x.ch === ch).forEach(x => { (c[x.car] ||= { wait_collect: 0, picked: 0, cancelled: 0 })[x.st] += Number(x.n) || 0; }); return c; };
    return { tt: { carriers: of('TikTok'), at: r.at }, sp: { shops: [566792331, 530338789].map(id => ({ shop: id, carriers: of('Shopee ' + SHOPNAME[id]) })), at: r.at } };
  }
  async function loadSummary(force) {
    const day = $('sumDate').value, to = $('sumTo').value || day, old = sumOld(day);
    if (to !== day) return loadSumRange(day, to, force);
    sumMode(false);
    if (force !== true && (SC.pend === day || (SC.d === day && Date.now() - SC.got < FRESH))) return;   // ผลเดิมยังแสดงอยู่ / กำลังโหลดวันเดียวกันอยู่ (โหลดล่วงหน้า) ไม่ต้องดึงซ้ำ
    const my = SC.seq = (SC.seq || 0) + 1; SC.pend = day;
    $('stSum').textContent = 'กำลังโหลด…'; $('stSum').classList.remove('bad'); const pop = SC.ld = force === true || SC.d !== day ? ldPop('กำลังโหลดสรุปการจัดส่ง', day, ['TikTok', 'Shopee', 'Lazada', 'Facebook', 'Fasai'], S.view === 'summary') : null;
    try {
      const d0 = Math.floor(new Date(day + 'T00:00:00').getTime() / 1000), st = old ? shipStored(day) : null, up = Auth.rpc('wh_ship_up', { p_day: day });
      // (2026-11-24) ทุกช่องทาง: TikTok (wh-labels) + Shopee 2 ร้าน (wh-shopee) โหลดพร้อมกัน · Shopee โหลดไม่ได้ = ยังแสดง TikTok แล้วแจ้งที่ปุ่มสถานะ
      const [j, js, u] = await Promise.all([track(st ? st.then(x => x.tt) : api({ action: 'summary', day_start: d0, sc: true }), pop, 'TikTok'), track(st ? st.then(x => x.sp) : api({ action: 'summary', day_start: d0 }, 'wh-shopee'), pop, 'Shopee').catch(e => ({ error: e.message })), track(up, pop, 'Lazada').catch(e => ({ error: e.message })), track(up, pop, 'Facebook').catch(() => 0), track(up, pop, 'Fasai').catch(() => 0)]);   // (2026-12-24) Lazada / Facebook / Fasai นับจากที่เดียวกับแบบหลายวัน (wh_ship_up): 1 พัสดุ = 1
      if (pop) pop.close(); if (my !== SC.seq) return; SC.pend = null;
      Object.assign(SC, { d: day, j, js, got: Date.now(), rng: false });
      // ยอดตามที่พิมพ์: รวมที่ถูกยกเลิกทีหลัง ให้ตรงกับจำนวนที่น้องพิมพ์จริง — แยก รอเข้ารับ / ขนส่งรับแล้ว / ยกเลิกหลังพิมพ์ · แต่ละช่องทางแยกตามขนส่ง
      SC.chans = [{ name: 'TikTok', carriers: j.carriers, wait: j.wait_ship }].concat((js.shops || []).map(x => ({ name: 'Shopee ' + (SHOPNAME[x.shop] || x.shop), carriers: x.carriers, wait: x.wait_ship })));
      // Lazada / Facebook / Fasai: ตามไฟล์ Upload ไม่มีสถานะ → ช่องสถานะเป็น —
      SC.lzErr = u.error ? 'Lazada / Facebook / Fasai โหลดไม่ได้: ' + u.error : '';
      // (2026-12-01) Lazada / Facebook แยกตามขนส่งในไฟล์ Upload (ไฟล์เก่าที่ยังไม่มีขนส่ง = "ไม่ระบุขนส่ง") · Facebook แยกเพจที่ไม่ใช่ยอดขาย (ตัวแทน / MT / เคลม / รีวิว) ออกอีกช่อง
      const UP = u.rows || [], upN = names => UP.filter(r => names.includes(r.ch)).reduce((t, r) => t + (Number(r.n) || 0), 0);
      SUMCH.slice(3).forEach(([name, sub]) => { const c = {}; UP.filter(r => r.ch === name).forEach(r => { (c[r.car] ||= { lz: 0 }).lz += Number(r.n) || 0; }); SC.chans.push({ name, sub, carriers: c, wait: 0 }); });
      SC.lzTotal = upN(['Lazada Mall', 'Lazada 24hr']); SC.fbTotal = upN(['Facebook', 'ตัวแทน / MT / อื่น ๆ']); SC.fsTotal = upN(['Fasai']); SC.fbSelf = Number(u.self) || 0;
      const { A, B, X, W, U } = drawSummary();
      const em = js.error || SC.lzErr ? [js.error ? 'Shopee โหลดไม่ได้: ' + js.error : '', SC.lzErr].filter(Boolean).join(' · ') : day < '2026-11-23' ? 'มีข้อมูลตั้งแต่ 23 พ.ย. 69 · ก่อนหน้านั้นยังไม่ได้เก็บ' : '';
      $('sumEmpty').style.display = em ? 'block' : 'none'; $('sumEmpty').textContent = em;
      $('sP').textContent = num(A + B + X); $('sPs').textContent = U ? '+ ' + [SC.lzTotal ? `Lazada ${num(SC.lzTotal)}` : '', SC.fbTotal ? `Facebook ${num(SC.fbTotal)}` : '', SC.fsTotal ? `Fasai ${num(SC.fsTotal)}` : ''].filter(Boolean).join(' · ') + ' พัสดุ (ตามไฟล์ Upload · ไม่มีสถานะ)' + (SC.fbSelf ? ` · Thailand Post / รับเอง ${num(SC.fbSelf)} ไม่อยู่ในตาราง` : '') : ''; $('sA').textContent = num(A); $('sB').textContent = num(B); $('sD').textContent = num(X); $('sC').textContent = old ? '—' : num(W);
      const se = [js.error ? 'Shopee โหลดไม่ได้: ' + js.error : '', SC.lzErr].filter(Boolean).join(' · '); $('stSum').textContent = se ? '1 alert' : 'Updated ' + fmtT(new Date(j.at || Date.now())); $('stSum').classList.toggle('bad', !!se); $('stSum').title = se;
      if (old) note('summary', [['ประวัติการพิมพ์ + ไฟล์ Upload', '', fmtT(new Date()), 'ทันทีที่พิมพ์ / Upload']], 'วันที่ย้อนหลังเกิน 3 วัน: นับจากที่ระบบเก็บไว้ ดูได้ตั้งแต่ 23 พ.ย. 69<br>สถานะขนส่ง = สถานะล่าสุดของคำสั่งซื้อ');
      else note('summary', [['TikTok', 'tiktok', fmtT(new Date(j.at || Date.now())), 'ทุก 5 นาที'], ['Shopee', 'shopee', js.at ? fmtT(new Date(js.at)) : '—', 'ทุก 5 นาที']], 'วันนี้: คิดไว้ล่วงหน้า 07:00–21:55 · กดจัดส่งจากหน้าพิมพ์แล้วอัปเดตทันที<br>วันอื่น / นอกเวลา: ดึงตอนกดค้นหา');
    } catch (e) { if (pop) pop.close(); if (my !== SC.seq) return; SC.pend = null; $('stSum').textContent = '1 alert'; $('stSum').classList.add('bad'); $('sumBody').innerHTML = ''; $('sumFoot').innerHTML = ''; $('sumEmpty').style.display = 'block'; $('sumEmpty').textContent = 'โหลดข้อมูลไม่ได้: ' + e.message; }
  }

  // ───── สต็อกวันนี้ (2026-11-23 ทดลองเทียบกับชีทตัดสต็อก · ยังไม่ใช้ตัดสต็อกจริง) ─────
  // ออกตามที่พิมพ์ = คำสั่งซื้อที่กดจัดส่งวันนั้น (wh-labels outday ชุดเดียวกับหน้าสรุป) แตกชุดเป็น SKU · ชีท = inventory_movements คลัง TikTok ประเภท sold วันเดียวกัน
  const STK = { page: 1, rows: [], seq: 0, rf: 'mv' };   // (2026-12-07) เริ่มที่ มีความเคลื่อนไหว
  async function sheetSold(day) {
    const out = {};
    for (let from = 0; ; from += 1000) {
      const { data, error } = await Auth.client.from('inventory_movements').select('sku, qty').eq('source', 'sheet').eq('location', 'TikTok').eq('move_type', 'sold').eq('move_date', day).or('voided.is.null,voided.eq.false').range(from, from + 999);
      if (error) throw new Error(error.message);
      (data || []).forEach(r => { const k = String(r.sku || '').trim().toUpperCase(); if (k) out[k] = (out[k] || 0) - Number(r.qty || 0); });
      if (!data || data.length < 1000) break;
    }
    return out;
  }
  // (2026-12-01) ยอดที่ต้องเหลือ คลังเล็ก: TikTok → TikTok · Shopee + Lazada → Marketplace · Facebook → Online (ทดลองในหน้าคลังเท่านั้น)
  const LOCS = [['TikTok', 'TikTok'], ['Marketplace', 'Marketplace (Shopee + Lazada)'], ['Online', 'Online (Facebook)']];
  // (2026-12-07) ส่งรายคำสั่งซื้อ: ระบบเก็บสะสม — พิมพ์แล้ว = ออกแล้ว ถูกยกเลิก / ตีกลับทีหลังไม่คืนเข้าสต็อกเอง (น้องบันทึกตีกลับเมื่อของกลับมา)
  //   plat: t TikTok · p Shopee · l Lazada · f Facebook · g ไฟล์ Facebook ที่ไม่ใช่ยอดขาย (ตัวแทน / MT / เคลม / รีวิว)
  function locOut(j, js, lz, fb) {
    const m = {}, put = (loc, plat, list) => (list || []).map(derive).forEach(o => { const id = String(o.id || ''); if (!id) return; const pl = typeof plat === 'function' ? plat(o) : plat, cx = o.st === 'CANCELLED';
      for (const c in o.parts) { const r = (m[loc + '|' + id + '|' + c] ||= { location: loc, plat: pl, order_id: id, sku: c, qty: 0, cx: false }); r.qty += o.parts[c]; if (cx) r.cx = true; } });
    put('TikTok', 't', j.orders); put('Marketplace', 'p', js.orders); put('Marketplace', 'l', lz); put('Online', o => o.ns ? 'g' : 'f', fb);
    return Object.values(m);
  }
  // (2026-12-07) ตารางออกตามใบปะหน้า จากยอดที่เก็บไว้ (ตรงกับสต็อกจริงเสมอ · ย้อนดูได้ทุกวัน)
  function fromStored(so) {
    const m = {}, k = { on: 0, oq: 0, cn: 0, cq: 0, sq: 0, tn: 0, tq: 0, pn: 0, pq: 0, ln: 0, lq: 0, fn: 0, fq: 0, gn: 0, gq: 0, xn: 0, xq: 0, tcn: 0, tcq: 0, pcn: 0, pcq: 0, lcn: 0, lcq: 0 }, row = c => (m[c] ||= { tt: 0, sp: 0, lz: 0, fb: 0, fo: 0, fs: 0, cx: 0, ctt: 0, csp: 0, sh: 0 });
    const col = { t: 'tt', p: 'sp', l: 'lz', f: 'fb', g: 'fo', x: 'fs', y: 'fs' }, seen = new Set(), seenC = new Set();   // (2026-12-08) x / y = Fasai TikTok / Shopee (ไฟล์ Upload)
    (so.orders || []).forEach(([pl, id, sku, q, cx]) => { const c = col[pl]; if (!c) return; if (pl === 'y') pl = 'x'; q = Number(q) || 0; row(sku)[c] += q; k.oq += q; k[pl + 'q'] += q;
      if (!seen.has(pl + id)) { seen.add(pl + id); k.on++; k[pl + 'n']++; }
      if (cx) { row(sku).cx += q; if (pl === 't') row(sku).ctt += q; if (pl === 'p') row(sku).csp += q; k.cq += q; if (k[pl + 'cq'] != null) k[pl + 'cq'] += q; if (!seenC.has(pl + id)) { seenC.add(pl + id); k.cn++; if (k[pl + 'cn'] != null) k[pl + 'cn']++; } } });
    if (!(so.orders || []).some(o => o[0] !== 'x' && o[0] !== 'y')) (so.agg || []).forEach(([loc, sku, q, cq]) => { if (loc === 'Fasai') return; const c = loc === 'TikTok' ? 'tt' : loc === 'Marketplace' ? 'sp' : 'fb', pl = c === 'tt' ? 't' : c === 'sp' ? 'p' : 'f'; q = Number(q) || 0; row(String(sku).toUpperCase())[c] += q; k.oq += q; k[pl + 'q'] += q; });   // วันก่อนเก็บรายคำสั่งซื้อ: Shopee + Lazada รวมช่อง Shopee
    return { k, rows: Object.keys(m).sort().map(c => [c, m[c]]) };
  }
  const todayL = () => ymdL(new Date());
  // (2026-12-07) ยกเลิกหลังพิมพ์ = ยังนับเป็นยอดออกของวันที่พิมพ์ (น้องลงตีกลับเอง) — Platform ตัดออกจากรายการจัดส่งของวันนั้น จึงเติมจากแท็บยกเลิกหลังพิมพ์ (ย้อนหลัง 7 วัน)
  async function cxLists() {
    if (STK.cxc && Date.now() - STK.cxc.at < FRESH && ['tiktok', 'shopee'].every(p => CX[p] && Date.now() - CX[p].at < FRESH)) return STK.cxc.p;   // เก็บเป็น promise · หลายวันเรียกพร้อมกันดึงครั้งเดียว
    const p = Promise.all([cxOf('tiktok'), cxOf('shopee')]).then(([t, sp]) => ({ t: (t && t.orders) || [], p: (sp && sp.orders) || [] }));
    STK.cxc = { at: Date.now(), p }; p.catch(() => { if (STK.cxc && STK.cxc.p === p) STK.cxc = null; });   // ดึงไม่ได้ = throw (ไม่เก็บค่าว่างไว้ · กันปิดวันโดยขาดยกเลิกหลังพิมพ์)
    return p;
  }
  async function cxFill(day, j, js) {
    const c = await cxLists();
    const put = (dst, list) => { if (!dst) return; dst.orders = dst.orders || []; const ids = new Set(dst.orders.map(o => String(o.id)));
      list.forEach(o => { if (o.st === 'CANCELLED' && o.printed_at && ymdL(new Date(o.printed_at)) === day && !ids.has(String(o.id))) { ids.add(String(o.id)); dst.orders.push({ ...o }); } }); };
    put(j, c.t); if (js && !js.error) put(js, c.p);
  }
  // วันก่อนหน้าที่ยังไม่ได้เก็บยอดออก (ตั้งแต่วันเริ่มเลิกพิมพ์ Sold) → คิดแล้วเก็บไว้ ทีละวัน (สูงสุด 7 วันต่อครั้ง)
  async function stockFill(days) {
    const ago = d => Math.round((new Date(todayL() + 'T00:00:00') - new Date(d + 'T00:00:00')) / 864e5), miss = [];
    STK.fillErr = '';
    await Promise.all((days || []).map(async d => {   // (2026-12-07) ดึงทุกวันพร้อมกัน (เดิมทีละวัน วันละ ~20 วินาที)   // (2026-12-02) แจ้งทุกวันที่ขาด (เดิมดูแค่ 7 วันล่าสุด)
      if (ago(d) > 3) { miss.push(d); return; }
      if (ago(d) < 2 && STK.filled && Date.now() - (STK.filled[d] || 0) < 30 * 60000) return;   // เมื่อวาน (ยังไม่ปิด) คิดใหม่ไม่เกินทุก 30 นาที
      (STK.filled ||= {})[d] = Date.now();   // TikTok ย้อนหลังได้ราว 3 วัน — เก่ากว่านั้นไม่เก็บ (กันบันทึกยอดออก 0 แล้วปิดวัน)
      $('stkSt').textContent = `กำลังเก็บยอดออกของวันที่ ${dayLabel(d)}…`;
      const d0 = Math.floor(new Date(d + 'T00:00:00').getTime() / 1000);
      try {   // (2026-12-02) ดึงไม่ได้ = แจ้งเตือน ไม่ล้มทั้งตาราง · ลองใหม่รอบถัดไป
        const [j, js, lz, fb] = await Promise.all([api({ action: 'outday', day_start: d0 }), api({ action: 'outday', day_start: d0 }, 'wh-shopee'), window.LZ ? LZ.day(d) : [], window.FBW ? FBW.day(d) : []]);
        if (!j || j.error || !js || js.error) throw new Error('ไม่ครบ');
        await cxFill(d, j, js);
        await Auth.rpc('wh_stock_out_put', { p_day: d, p_rows: locOut(j, js, lz, fb), p_final: ago(d) >= 2 });   // ปิดวันเมื่อผ่านไป 2 วัน · อัปไฟล์ Lazada / Facebook ของวันนั้นทีหลัง = เปิดวันให้คิดใหม่ (wh_stock_reopen)
      } catch (e) { STK.fillErr = `ดึงยอดออกวันที่ ${dayLabel(d)} ไม่ครบ (ลองกดค้นหาอีกครั้ง)`; delete STK.filled[d]; }   // ปิดวันเมื่อผ่านไป 2 วัน (ไฟล์ Upload Lazada / Facebook ของวันนั้นเข้าครบแล้ว) · เมื่อวานยังคิดใหม่ทุกครั้ง
    }));
    return miss.sort();
  }
  // (2026-12-01 รอบ 3) สต็อกจริง = สต็อกเล็ก + สต็อกใหญ่ · ยอดออกทุกช่องทางหักที่สต็อกเล็กก้อนเดียว (ไม่แยกคลังตามช่องทาง)
  //   ต้องเหลือ (เล็ก) = เหลือเมื่อวาน + เบิกจากใหญ่ + ตีกลับ − ออกวันนี้ (ออนไลน์จากระบบ + ตัวแทน / Modern Trade จาก Sold ในไฟล์ตัดสต็อก)
  //   ใหญ่ คงเหลือ = เหลือเมื่อวาน + รับเข้า − เบิกไปเล็ก · ยังไม่เคยนับ = — (นับครั้งแรกในหน้านี้ = ยอดตั้งต้น)
  async function stockSkus() {
    if (STK.plist) return STK.plist;
    const { data } = await Auth.client.from('products').select('child_sku,product_name,product_name_child,status,brand');
    STK.brandOf = {}; (data || []).forEach(p => { if (p.child_sku) STK.brandOf[String(p.child_sku).toUpperCase()] = p.brand || 'Deesay'; });   // (2026-12-02) แบรนด์ (ตั้งในหน้า สินค้า & ราคา)
    (data || []).forEach(p => { if (p.child_sku && !S.names[String(p.child_sku).toUpperCase()]) S.names[String(p.child_sku).toUpperCase()] = p.product_name_child || p.product_name || ''; });
    STK.allSkus = [...new Set((data || []).filter(p => p.child_sku).map(p => String(p.child_sku).toUpperCase()))];   // (2026-12-02) ช่องค้นหาในฟอร์ม = ทุกสินค้า (รวมเลิกขาย ที่ยังมีของออก / ตีกลับ)
    return (STK.plist = (data || []).filter(p => p.child_sku && !/discontinued|inactive/i.test(p.status || '')).map(p => String(p.child_sku).toUpperCase()));
  }
  async function loadReal(day, live, quiet) {
    STK.fillErr = ''; const my = STK.rseq = (STK.rseq || 0) + 1;   // (2026-12-02) ผลที่มาช้ากว่ารอบใหม่ / การบันทึก ทิ้งไป
    if (!STK.real || STK.real.day !== day) { STK.real = null; STK.drafts = {}; if (!quiet) drawReal(); }   // quiet = มีป๊อปอัปโหลดบังอยู่ ไม่วาดครึ่ง ๆ กลาง ๆ   // วันเดิม (รีเฟรชทุก 5 นาที): ตารางเดิมค้างไว้ ที่กรอกยังไม่บันทึกไม่หาย
    try {
      const ago = Math.round((new Date(todayL() + 'T00:00:00') - new Date(day + 'T00:00:00')) / 864e5);
      const putLive = () => live && ago <= 3 ? Auth.rpc('wh_stock_out_put', { p_day: day, p_rows: live, p_final: ago >= 2 }).catch(() => null) : null;   // (2026-12-07) เก็บหลังเติมวันก่อนหน้า (คำสั่งซื้อผูกวันแรกที่พบ) · ย้อนหลังได้ 3 วัน   // เก็บเฉพาะวันนี้ / เมื่อวาน (วันเก่ากว่านั้นปิดโดย stockFill · กันทับวันที่ปิดแล้วด้วยข้อมูลไม่ครบ)
      let [g, pl, mv, hid] = await Promise.all([Auth.rpc('wh_small_get', { p_day: day }), stockSkus(), Auth.rpc('wh_small_moves', { p_day: day }), Auth.rpc('wh_stock_hidden').catch(() => [])]);
      const fp = STK.fillP && STK.fillP.day === day ? STK.fillP.p : null; if (fp) STK.fillP = null;
      let miss = fp ? await fp : []; if (!fp && (g.need || []).length) miss = await stockFill(g.need);
      if (live && ago <= 3) await putLive();
      if ((g.need || []).length || (live && ago <= 3)) g = await Auth.rpc('wh_small_get', { p_day: day });
      const so = await Auth.rpc('wh_stock_out_orders', { p_day: day }).catch(() => null);   // (2026-12-07) ยอดออกที่เก็บไว้ (ตารางบน)
      if (STK.d !== day || my !== STK.rseq) return;
      STK.real = { day, g, pl, mv, miss, so, nost: !!so && !so.stored && ago > 3, noLive: !live && ago <= 1 && !(so && so.stored), hid: Array.isArray(hid) ? hid : [] }; if (!quiet) drawReal();
    } catch (e) { if (STK.d === day && my === STK.rseq) { STK.real = { err: e.message }; if (!quiet) drawReal(); } }
  }
  function drawReal() {
    const R = STK.real, el = $('realBody'), dr = (STK.drafts ||= {});
    if (!R || R.err) { el.innerHTML = ''; $('realHead').innerHTML = ''; $('realFoot').innerHTML = ''; $('stkSt').textContent = R ? 'โหลดยอดสต็อกไม่ได้: ' + R.err : 'กำลังโหลดยอดสต็อก…'; $('stkSt').className = 'wh-sub' + (R ? ' bad' : ''); return; }
    const g = R.g, fa = document.activeElement, fk = fa && fa.matches && fa.matches('#realBody input.cnt') ? fa.dataset.k : null;
    const on = {}; (g.rows || []).forEach(r => { on[r.sku] = { TikTok: r.o_tt || 0, Marketplace: r.o_mp || 0, Online: r.o_on || 0, Fasai: r.o_fs || 0 }; });   // (2026-12-08) + Fasai (ไฟล์ Upload)   // (2026-12-07) ยอดออกที่เก็บไว้ (สะสมรายคำสั่งซื้อ)
    const row = {}; (g.rows || []).forEach(r => { row[r.sku] = r; });
    const skus = [...new Set([...R.pl, ...Object.keys(row), ...Object.keys(on)])].sort();
    const val = (f, s, saved) => dr[f + '|' + s] != null ? dr[f + '|' + s] : saved;
    const isN = v => v != null && /^\d+$/.test(String(v).trim());
    const z = v => v ? num(v) : '<span class="pc0">0</span>', dash = '<span class="pc0">—</span>';
    const dif = d => d == null ? '' : d ? (d > 0 ? '+' : '') + num(d) : '✓';
    const inp = (f, s, v, ph) => `<input class="wh-in cnt${v != null && String(v).trim() !== '' && !isN(v) ? ' bad' : ''}" type="text" inputmode="numeric" data-k="${f}|${esc(s)}" value="${v != null && v !== '' ? esc(v) : ''}" placeholder="${ph || ''}">`;
    const T = { open: 0, w: 0, r: 0, ls: 0, lsm: 0, ctm: 0, lw: 0, lany: 0, out: 0, need: 0, bad: 0, bopen: 0, rc: 0, big: 0, badb: 0 }; let noBase = 0;
    const rf = STK.rf || '', rq = (STK.rq || '').trim().toUpperCase(); let shown = 0, nNeed = 0, nBad = 0, nTodo = 0;
    const hs = new Set(R.hid || []), nHid = skus.filter(s => hs.has(s) && (!STK.br || brOf(s) === STK.br)).length;   // (2026-12-02) SKU ที่กดซ่อน (ไม่มีสต็อกแล้ว) ไม่แสดง / ไม่นับในการ์ด · ดูได้ที่ตัวกรอง "ซ่อนไว้"
    const loc = STK.loc || 's';
    const body = skus.map(s => {
      if (STK.br && brOf(s) !== STK.br) return '';
      if ((rf === 'hid') !== hs.has(s)) return '';   // (2026-12-08) ปุ่มซ่อนกลับมา: SKU ที่ซ่อน ไม่แสดง / ไม่นับ · ดูได้ที่ตัวกรอง "ซ่อนไว้"
      const x = row[s] || { open: null, big: null, w: 0, r: 0, rc: 0, ls: 0, ls_m: 0, dealer: 0 }, o = on[s] || { TikTok: 0, Marketplace: 0, Online: 0, Fasai: 0 };
      const cnt = val('cnt', s, x.cnt), cntb = val('cntb', s, x.cntb), w = x.w || 0, r = x.r || 0, rc = x.rc || 0, ls = x.ls || 0, lsm = x.ls_m || 0, ct = x.ct || 0, ctm = x.ct_m || 0, lw = x.ls_w || 0;
      const out = R.noLive ? null : o.TikTok + o.Marketplace + o.Online + (o.Fasai || 0) + (x.dealer || 0), base = x.open != null, exp = base && out != null ? x.open + w + r - out - ct : null;   // (2026-12-07) ของหาย = แจ้งเท่านั้น ไม่หักสต็อก   // (2026-12-02) ยอดออกวันนี้โหลดไม่ครบ = ไม่คิดต้องเหลือ (เดิมใช้ 0 ตัวเลขผิดทั้งตาราง)
      const d = isN(cnt) && base && exp != null ? Number(cnt) - exp : null, bigNow = x.big != null ? x.big + rc - w : null, db = isN(cntb) && bigNow != null ? Number(cntb) - bigNow : null;
      const isNeed = exp != null && exp < 0, isBad = !!d || !!db, todo = !isN(cnt) && (!!(out || w || r || rc || ls) || (exp || 0) > 0), moved = !!(out || w || r || rc || ls || ct);   // (2026-12-07) ยังไม่นับ = มีของ / มีความเคลื่อนไหว (เลิกปุ่มซ่อน)
      if (isNeed) nNeed++; if (isBad) nBad++; if (todo) nTodo++;
      if (rq && !s.includes(rq) && !String(S.names[s] || '').toUpperCase().includes(rq)) return '';
      if ((rf === 'need' && !isNeed) || (rf === 'bad' && !isBad) || (rf === 'todo' && !todo) || (rf === 'mv' && !moved)) return '';
      shown++;
      if (base) T.open += x.open; else noBase++;
      T.w += w; T.r += r; T.ls += ls; T.lsm += lsm; T.ctm += ctm; T.lw += lw; if (lw) T.lany++; T.out += out || 0; T.rc += rc; if (exp != null && exp < 0) T.need++; if (d) T.bad++; if (x.big != null) { T.bopen += x.big; T.big += bigNow; } if (db) T.badb++;
      const tip = `TikTok ${num(o.TikTok)} · Shopee + Lazada ${num(o.Marketplace)} · ไฟล์ Facebook (รวมตัวแทน / MT / เคลม / รีวิว) ${num(o.Online)} · Fasai TikTok / Shopee ${num(o.Fasai || 0)}`;
      const hideBtn = rf === 'hid' ? `<td class="hc"><button type="button" class="wh-hide un" data-hide="${esc(s)}" title="แสดง SKU นี้กลับในตาราง">${EYE}<span>แสดง</span></button></td>`
        : `<td class="hc"><button type="button" class="wh-hide" data-hide="${esc(s)}" title="ซ่อน SKU นี้ (เช่น ไม่มีสต็อกแล้ว) · ดูได้ที่ตัวกรอง ซ่อนไว้" aria-label="ซ่อน ${esc(s)}">${EYE_OFF}</button></td>`;   // (2026-12-08) ปุ่มซ่อนกลับมา (น้องคลังถนัด) · ไอคอนจาง ชี้แถวแล้วชัด
      const head2 = `<tr><td class="l"><b>${esc(s)}</b></td><td class="l nm" title="${esc(S.names[s] || '')}">${esc(S.names[s] || '—')}</td>`;
      // (2026-12-07) แยกมุมมอง สต็อกเล็ก / สต็อกใหญ่ (เดิม 17 คอลัมน์ล้นจอ) · ของหาย = แจ้งเท่านั้น อยู่ท้ายตาราง
      if (loc === 'b') return head2 + `<td class="gs">${x.big != null ? num(x.big) : dash}</td><td>${z(rc)}</td><td>${z(w)}</td><td><b>${bigNow != null ? num(bigNow) : dash}</b></td>`
        + `<td>${inp('cntb', s, cntb, x.big == null ? 'นับตั้งต้น' : '')}</td><td class="df ${db ? 'pc2' : ''}">${dif(db)}</td>` + hideBtn + `</tr>`;
      return head2 + `<td class="gs">${base ? num(x.open) : dash}</td><td>${z(w)}</td><td>${z(r)}</td><td title="${tip}">${out == null ? dash : z(out)}</td>`
        + `<td>${!base || exp == null ? dash : exp < 0 ? '<span class="wh-pill bad">ต้องเบิก</span>' : `<b>${num(exp)}</b>`}</td>`
        + `<td>${inp('cnt', s, cnt, base ? '' : 'นับตั้งต้น')}</td><td class="df ${d ? 'pc2' : ''}">${dif(d)}</td>`
        + `<td class="gs">${z(ls)}</td><td>${z(lsm)}</td><td>${z(ctm)}</td><td class="${lw < 0 ? 'pc2' : ''}">${lw ? num(lw) : lsm || ctm ? '✓' : z(0)}</td>` + hideBtn + `</tr>`;
    }).join('');
    $('realHead').innerHTML = loc === 'b'
      ? `<tr><th class="l">SKU</th><th class="l">ชื่อสินค้า</th><th class="gs">เหลือเมื่อวาน</th><th>รับเข้า</th><th>เบิกออก</th><th>คงเหลือ</th><th>นับได้จริง</th><th>ต่าง</th><th class="hc"></th></tr>`
      : `<tr><th class="l" rowspan="2">SKU</th><th class="l" rowspan="2">ชื่อสินค้า</th><th class="gs" rowspan="2">เหลือเมื่อวาน</th><th rowspan="2">เบิกเข้า</th><th rowspan="2">ตีกลับ</th><th rowspan="2">ออกวันนี้</th><th rowspan="2">ต้องเหลือ</th><th rowspan="2">นับได้จริง</th><th rowspan="2">ต่าง</th><th colspan="4" class="wh-gh gs" title="หักสต็อกเมื่อทีมคลังตัดออก">ของหาย</th><th class="hc" rowspan="2"></th></tr>`
      + `<tr><th class="gs">วันนี้</th><th title="ตั้งแต่วันที่ 1 ของเดือน · เริ่มนับใหม่ทุกเดือน">สะสมเดือนนี้</th><th title="ตัดในหน้ารับเข้า / โอนคลัง">ตัดออกเดือนนี้</th><th title="แจ้งทั้งหมด − ตัดทั้งหมด รวมเดือนก่อน">รอตัด</th></tr>`;
    el.innerHTML = body || `<tr><td colspan="${loc === 'b' ? 9 : 14}" class="wh-sub" style="text-align:center;padding:14px">${rf === 'hid' ? 'ยังไม่มี SKU ที่ซ่อนไว้' : 'ไม่มีรายการตามตัวกรอง'}</td></tr>`;
    { $('kNeed').textContent = num(nNeed); $('kNeedS').textContent = nNeed ? 'สต็อกเล็กไม่พอ ต้องเบิกจากใหญ่' : 'สต็อกเล็กพอทุก SKU';
    $('kBad').textContent = num(nBad); $('kBadS').textContent = `ยังไม่นับ ${num(nTodo)} SKU`; }   // ตัวกรองซ่อนไว้: การ์ดคงค่าของ SKU ที่แสดงอยู่
    [...$('realF').children].forEach(b => b.classList.toggle('on', b.dataset.v === rf));
    const hb = $('realF').querySelector('[data-v="hid"]'); if (hb) hb.textContent = nHid ? `ซ่อนไว้ ${num(nHid)}` : 'ซ่อนไว้';
    [['need', 'ต้องเบิก', nNeed], ['bad', 'นับไม่ตรง', nBad], ['todo', 'ยังไม่นับ', nTodo]].forEach(([v, t, n]) => { const b = $('realF').querySelector(`[data-v="${v}"]`); if (b) b.textContent = n ? `${t} ${num(n)}` : t; });   // (2026-12-07) จำนวนอยู่ที่ปุ่มกรอง (เอาการ์ดออก)
    $('realFoot').innerHTML = loc === 'b'
      ? `<tr><td class="l" colspan="2">รวม ${num(shown)} SKU</td><td class="gs">${num(T.bopen)}</td><td>${num(T.rc)}</td><td>${num(T.w)}</td><td>${num(T.big)}</td><td></td><td>${T.badb ? `<span class="pc2">ไม่ตรง ${num(T.badb)}</span>` : ''}</td><td class="hc"></td></tr>`
      : `<tr><td class="l" colspan="2">รวม ${num(shown)} SKU</td><td class="gs">${num(T.open)}</td><td>${num(T.w)}</td><td>${num(T.r)}</td><td>${num(T.out)}</td><td>${T.need ? `<span class="pc2">ต้องเบิก ${num(T.need)} SKU</span>` : ''}</td><td></td><td>${T.bad ? `<span class="pc2">ไม่ตรง ${num(T.bad)}</span>` : ''}</td><td class="gs">${num(T.ls)}</td><td>${num(T.lsm)}</td><td>${num(T.ctm)}</td><td>${T.lany ? num(T.lw) : T.lsm || T.ctm ? '✓' : num(0)}</td><td class="hc"></td></tr>`;
    [...$('realLoc').children].forEach(b => b.classList.toggle('on', b.dataset.v === loc));
    if (fk) { const i = el.querySelector(`input.cnt[data-k="${CSS.escape(fk)}"]`); if (i) { i.focus(); const n = i.value.length; try { i.setSelectionRange(n, n); } catch (e) { /* */ } } }
 const warn = [R.nost ? 'วันนี้ไม่มียอดออกที่เก็บไว้ (ก่อนเริ่มใช้ระบบ)' : '', STK.fillErr || '', R.noLive ? 'ยอดออกของวันนี้โหลดไม่ครบ — ยังคิดต้องเหลือไม่ได้ กดค้นหาอีกครั้ง' : '', (R.miss || []).length ? `ยังไม่มียอดออกของ ${R.miss.map(dayLabel).join(', ')} (เกิน 3 วัน ดึงย้อนหลังไม่ได้) — ให้นับใหม่แล้วบันทึกเป็นยอดตั้งต้น` : ''].filter(Boolean);
    $('stkSt').className = 'wh-sub' + (warn.length ? ' bad' : '');
    $('stkSt').textContent = warn.length ? warn.join(' · ') : (noBase === skus.length ? 'ยังไม่มียอดตั้งต้น — นับสต็อกเล็กและใหญ่ กรอกช่อง "นับได้จริง" แล้วกดบันทึกผลนับ ระบบจะเริ่มคิดต่อจากวันนี้' : 'ออกวันนี้ = ทุกช่องทาง (ตัวแทน / MT อยู่ในไฟล์ Facebook) · ชี้ที่ตัวเลขเพื่อดูแยกช่องทาง');
    drawMoves();
  }
  // ───── ฟอร์ม เบิกจากใหญ่ / ตีกลับ / รับเข้าใหญ่ (ท้ายหน้า · บันทึกทีละรายการ) ─────
  const MK = { return: 'ตีกลับ / คืนเข้าเล็ก', over: 'นับเกิน (เพิ่มเข้าสต็อกเล็ก)', withdraw: 'เบิกจากใหญ่ → เล็ก', receive: 'รับเข้าสต็อกใหญ่', lost: 'ของหาย (แจ้งเท่านั้น ไม่หักสต็อก)' };   // (2026-12-04) ของหาย
  const mkOf = m => MK[m.kind === 'return' && /^นับเกิน/.test(m.note || '') ? 'over' : m.kind] || m.kind;   // (2026-12-29) นับเกิน = return + หมายเหตุขึ้นต้นด้วยคำนี้ (ฐานข้อมูลใช้แยกจากตีกลับ)
  const PRE = { over: ['return', 'นับเกิน'] };
  const retOff = () => { const f = ((STK.real || {}).g || {}).ret_from; return !!f && STK.d >= f; };   // (2026-12-28) ตั้งแต่วันที่เริ่มใช้ ตีกลับลงที่หน้ารับสินค้าตีกลับแห่งเดียว
  function mvKindDraw() { const off = retOff(), no = off ? ['return'] : ['over']; if (no.includes(STK.mvKind)) STK.mvKind = off ? '' : 'return'; dd('mvKind', [...(off ? [['', 'เลือกประเภท']] : []), ...Object.entries(MK).filter(([k]) => !no.includes(k))], STK.mvKind, v => { STK.mvKind = v; mvKindDraw(); }); }
  // (2026-12-02) รายการให้เลือกในฟอร์ม = ทุกสินค้า (รวมเลิกขาย) + SKU ที่มียอดนับ / ยอดออก (เช่น LIPMASK ที่ไม่มีในตารางสินค้า)
  const brOf = s => (STK.brandOf || {})[s] || 'ETC';   // ไม่มีในตารางสินค้า = ETC
  const mvSkus = () => { const R = STK.real || {}; return [...new Set([...(STK.allSkus || []), ...(R.pl || []), ...((R.g && R.g.rows) || []).map(r => r.sku), ...([]).map(r => r.sku)])].filter(Boolean).sort(); };
  function mvPop(show) {
    const q = $('mvSku').value.trim().toUpperCase(), pl = mvSkus(), pop = $('mvPop');
    if (!show) { pop.hidden = true; return; }
    const list = pl.filter(s => !q || s.includes(q) || String(S.names[s] || '').toUpperCase().includes(q)).slice(0, 40);
    STK.mvIdx = 0;
    pop.innerHTML = list.length ? list.map((s, i) => `<button type="button" data-s="${esc(s)}" class="${i ? '' : 'on'}"><b>${esc(s)}</b><span>${esc(S.names[s] || '')}</span></button>`).join('') : '<div class="wh-sub" style="padding:8px 10px">ไม่พบสินค้า</div>';
    pop.hidden = false;
  }
  function mvPick(s) { $('mvSku').value = s; $('mvSku').dataset.s = s; $('mvPop').hidden = true; $('mvQty').focus(); }
  function mvInit() {
    if (STK.mvInit) return; STK.mvInit = true; STK.mvKind = 'return'; mvKindDraw();
    const sk = $('mvSku');
    sk.addEventListener('input', () => { sk.dataset.s = ''; mvPop(true); });
    sk.addEventListener('focus', () => mvPop(true));
    sk.addEventListener('blur', () => setTimeout(() => { $('mvPop').hidden = true; const v = sk.value.trim().toUpperCase(); if (!sk.dataset.s && mvSkus().includes(v)) sk.dataset.s = v; }, 150));
    sk.addEventListener('keydown', e => {
      const bs = [...$('mvPop').querySelectorAll('button')];
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!bs.length) return; STK.mvIdx = (STK.mvIdx + (e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length; bs.forEach((b, i) => b.classList.toggle('on', i === STK.mvIdx)); bs[STK.mvIdx].scrollIntoView({ block: 'nearest' }); }
      if (e.key === 'Enter') { e.preventDefault(); const b = bs[STK.mvIdx]; if (!$('mvPop').hidden && b) mvPick(b.dataset.s); else $('mvQty').focus(); }
      if (e.key === 'Escape') $('mvPop').hidden = true;
    });
    $('mvPop').addEventListener('mousedown', e => { const b = e.target.closest('button[data-s]'); if (b) { e.preventDefault(); mvPick(b.dataset.s); } });
    $('mvQty').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, ''); });
    $('mvQty').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('mvNote').focus(); } });
    $('mvNote').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); saveMoves(); } });
    $('mvSave').onclick = saveMoves;
    $('mvPgBtns').onclick = e => { const b = e.target.closest('button[data-p]'); if (b) { STK.mvPage = (STK.mvPage || 1) + Number(b.dataset.p); drawMoves(); } };
    $('mvPgSize').onclick = e => { const b = e.target.closest('button[data-v]'); if (!b) return; STK.mvSize = Number(b.dataset.v); try { localStorage.setItem('wh_mv_size', String(STK.mvSize)); } catch (e2) { } STK.mvPage = 1; drawMoves(); };
    $('mvList').addEventListener('click', async e => { const b = e.target.closest('[data-mdel]'); if (!b) return; if (!(await uiConfirm('ลบรายการนี้', { text: b.dataset.t, ok: 'ลบ', tone: 'bad' }))) return;
      try { await Auth.rpc('wh_small_move_del', { p_id: Number(b.dataset.mdel) }); await reloadSmall(); toast('ลบรายการแล้ว'); } catch (err) { toast('ลบไม่สำเร็จ: ' + err.message); } });
  }
  async function saveMoves() {
    const pl = mvSkus(), sku = ($('mvSku').dataset.s || $('mvSku').value).trim().toUpperCase(), q = $('mvQty').value.trim(), note = $('mvNote').value.trim();
    if (!STK.mvKind) { toast('เลือกประเภทก่อน'); return; }
    if (!pl.includes(sku)) { toast('เลือกสินค้าจากรายการก่อน'); $('mvSku').focus(); return; }
    if (!/^\d+$/.test(q) || Number(q) <= 0) { toast('กรอกจำนวนชิ้น'); $('mvQty').focus(); return; }
    $('mvSave').disabled = true;
    try {
      await Auth.rpc('wh_small_move_add', { p_day: STK.d, p_rows: [PRE[STK.mvKind] ? { sku, qty: q, note: PRE[STK.mvKind][1] + (note ? ' · ' + note : ''), kind: PRE[STK.mvKind][0] } : { sku, qty: q, note, kind: STK.mvKind }] });
      toast(`บันทึก ${MK[STK.mvKind]} · ${sku} × ${num(q)}`);
      $('mvSku').value = ''; $('mvSku').dataset.s = ''; $('mvQty').value = ''; $('mvNote').value = ''; $('mvSku').focus();
      STK.mvPage = 1; await reloadSmall();
    } catch (e) { toast('บันทึกไม่สำเร็จ: ' + e.message); }
    finally { $('mvSave').disabled = false; }
  }
  async function reloadSmall() { const day = STK.d; if (!STK.real) return; STK.rseq = (STK.rseq || 0) + 1; const [g, mv] = await Promise.all([Auth.rpc('wh_small_get', { p_day: day }), Auth.rpc('wh_small_moves', { p_day: day })]); if (STK.d === day && STK.real) { STK.real.g = g; STK.real.mv = mv; drawReal(); } }
  const mvRow = m => `<tr><td>${fmtT(new Date(m.at))}</td><td class="l"><span class="mv-k">${esc(mkOf(m))}</span></td><td class="l"><b>${esc(m.sku)}</b></td><td class="l">${esc(S.names[m.sku] || '—')}</td><td><b>${num(m.qty)}</b></td><td class="l">${esc(m.note || '')}</td><td>${esc(String(m.by || '—').split('@')[0])}</td><td>${m.id == null ? '' : `<button class="wh-btn sm lz-del" type="button" data-mdel="${m.id}" data-t="${esc(mkOf(m) + ' · ' + m.sku + ' × ' + m.qty)}">ลบ</button>`}</td></tr>`;
  function drawMoves() {
    mvInit(); if (STK.mvOff !== retOff()) { STK.mvOff = retOff(); if (!STK.mvOff && !STK.mvKind) STK.mvKind = 'return'; mvKindDraw(); }
    const all = (STK.real || {}).mv || [];   // (2026-12-04) แบ่งหน้า · ค่าเริ่ม 10 รายการ เลือก 10 / 25 / 50 / 100 ได้
    if (!STK.mvSize) { STK.mvSize = 10; try { const z = Number(localStorage.getItem('wh_mv_size')); if ([10, 25, 50, 100].includes(z)) STK.mvSize = z; } catch (e) { } }
    const pages = Math.max(1, Math.ceil(all.length / STK.mvSize)); STK.mvPage = Math.min(Math.max(1, STK.mvPage || 1), pages);
    const mv = all.slice((STK.mvPage - 1) * STK.mvSize, STK.mvPage * STK.mvSize);
    $('mvPgInfo').textContent = all.length ? `${num(all.length)} รายการ` : '';
    $('mvPgBtns').innerHTML = pages > 1 ? `<button class="wh-btn sm" data-p="-1" ${STK.mvPage <= 1 ? 'disabled' : ''}>‹ ก่อนหน้า</button><span>หน้า ${STK.mvPage} / ${pages}</span><button class="wh-btn sm" data-p="1" ${STK.mvPage >= pages ? 'disabled' : ''}>ถัดไป ›</button>` : '';
    [...$('mvPgSize').children].forEach(b => b.classList.toggle('on', Number(b.dataset.v) === STK.mvSize));
    $('mvList').innerHTML = mv.length ? mv.map(mvRow).join('')
      : '<tr><td colspan="8" class="wh-sub" style="text-align:center;padding:12px">ยังไม่มีรายการของวันนี้</td></tr>';
  }

  async function saveCount() {
    const day = STK.d, cn = [], bad = [], snap = { ...(STK.drafts || {}) };
    Object.entries(snap).forEach(([k, v]) => { const i = k.indexOf('|'), f = k.slice(0, i), sku = k.slice(i + 1), t = String(v).trim(); if (t !== '' && !/^\d+$/.test(t)) { bad.push(sku); return; } cn.push({ location: f === 'cnt' ? 'SMALL' : 'BIG', sku, counted: t }); });
    if (bad.length) { toast(`ช่องนับของ ${bad.slice(0, 5).join(', ')}${bad.length > 5 ? ' …' : ''} ไม่ใช่ตัวเลข — แก้ก่อนบันทึก`); return; }   // (2026-12-02) เดิมข้ามเงียบ ๆ
    if (!cn.length) { toast('ยังไม่ได้กรอกผลนับ'); return; }
    STK.rseq = (STK.rseq || 0) + 1;
    $('cntSave').disabled = true;
    try {
      const n = await Auth.rpc('wh_stock_count_put', { p_day: day, p_rows: cn }); toast(`บันทึกผลนับแล้ว ${num(n)} ช่อง`);
      const g = await Auth.rpc('wh_small_get', { p_day: day }); if (STK.d === day && STK.real) { STK.real.g = g; Object.keys(snap).forEach(k => { if (STK.drafts[k] === snap[k]) delete STK.drafts[k]; }); drawReal(); }   // ที่พิมพ์ระหว่างบันทึกไม่หาย
    } catch (e) { $('stkSt').textContent = 'บันทึกไม่สำเร็จ: ' + e.message; $('stkSt').className = 'wh-sub bad'; }
    finally { $('cntSave').disabled = false; }
  }
  async function loadStock(force) {
    const day = $('stkDate').value; if (!day) return;
    if (force !== true && (STK.pend === day || (STK.d === day && Date.now() - STK.got < FRESH))) return;
    if (force === true) STK.plist = null;   // (2026-12-02) กดค้นหา = อ่านแบรนด์ / สินค้าใหม่
    const my = ++STK.seq; STK.pend = day; $('stStk').textContent = 'กำลังโหลด…'; $('stStk').classList.remove('bad'); const pop = STK.ld = force === true || STK.d !== day ? ldPop('กำลังโหลดสต็อกวันนี้', day, Math.round((new Date(todayL() + 'T00:00:00') - new Date(day + 'T00:00:00')) / 864e5) > 3 ? ['สต็อกจริง'] : ['TikTok', 'Shopee', 'Lazada', 'Facebook', 'สต็อกจริง'], S.view === 'stock') : null;   // กดค้นหาซ้ำระหว่างโหลด = ใช้ผลของครั้งล่าสุด
    try {
      const d0 = Math.floor(new Date(day + 'T00:00:00').getTime() / 1000), old = Math.round((new Date(todayL() + 'T00:00:00') - new Date(day + 'T00:00:00')) / 864e5) > 3;
      // (2026-11-30) TikTok + Shopee 2 ร้าน (ชุดเดียวกับหน้าสรุปการจัดส่ง) · Shopee โหลดไม่ได้ = ยังแสดง TikTok แล้วแจ้งที่ปุ่มสถานะ
      // (2026-12-07) เกิน 3 วัน = ใช้ยอดที่เก็บไว้ ไม่ดึงสด (Platform ดูย้อนหลังได้จำกัด)
      STK.fillP = old ? null : { day, p: Auth.rpc('wh_small_get', { p_day: day }).then(g => (g.need || []).length ? stockFill(g.need) : []).catch(() => []) };   // (2026-12-07) เติมวันก่อนหน้าพร้อมกับดึงวันนี้ (ไม่ต้องรอต่อกัน)
      const [j, js, sh, lz, fbAll] = old ? [{ orders: [], names: {} }, { orders: [], names: {} }, {}, [], []] : await Promise.all([track(api({ action: 'outday', day_start: d0 }), pop, 'TikTok'), track(api({ action: 'outday', day_start: d0 }, 'wh-shopee'), pop, 'Shopee').catch(e => ({ error: e.message })), Promise.resolve({}), window.LZ ? track(LZ.day(day), pop, 'Lazada').catch(e => { STK.lzErr = 'Lazada โหลดไม่ได้: ' + e.message; return []; }) : Promise.resolve([]), window.FBW ? track(FBW.day(day), pop, 'Facebook').catch(e => { STK.fbErr = 'Facebook โหลดไม่ได้: ' + e.message; return []; }) : Promise.resolve([])]);   // (2026-12-01) + Lazada จากไฟล์ที่น้องคลังอัป   // (2026-11-30) เอาการเทียบชีทตัดสต็อกออก (น้องคลังเช็คเอง)
      let cxOk = true; if (!old) await cxFill(day, j, js).catch(() => { cxOk = false; });   // ดึงยกเลิกหลังพิมพ์ไม่ได้ = ไม่บันทึกยอดออกรอบนี้
      if (my !== STK.seq) { if (pop) pop.close(); return; } STK.pend = null;   // (2026-12-02) ป๊อปอัปค้างจนสต็อกจริงโหลดเสร็จ แล้วทั้งหน้าขึ้นพร้อมกัน
      const fb = (fbAll || []).filter(o => !o.ns), fbn = (fbAll || []).filter(o => o.ns);   // (2026-12-01) เพจที่ไม่ใช่ยอดขาย (ตัวแทน / MT / เคลม / รีวิว) แยกคอลัมน์ · ยังตัดสต็อกจริง
      S.names = { ...S.names, ...(j.names || {}), ...(js.names || {}) };
      const m = {}, k = { on: 0, oq: 0, cn: 0, cq: 0, sq: 0, tn: 0, tq: 0, pn: 0, pq: 0, ln: 0, lq: 0, fn: 0, fq: 0, gn: 0, gq: 0, xn: 0, xq: 0, tcn: 0, tcq: 0, pcn: 0, pcq: 0, lcn: 0, lcq: 0 }, row = c => (m[c] ||= { tt: 0, sp: 0, lz: 0, fb: 0, fo: 0, fs: 0, cx: 0, ctt: 0, csp: 0, sh: 0 });   // (2026-11-30) ยกเลิกหลังพิมพ์แยกช่องทาง ctt / csp
      const add = (list, plat) => (list || []).map(derive).forEach(o => { const cx = o.st === 'CANCELLED'; k.on++; k.oq += o.qty; k[plat + 'n']++; k[plat + 'q'] += o.qty; if (cx) { k.cn++; k.cq += o.qty; k[plat + 'cn']++; k[plat + 'cq'] += o.qty; }
        for (const c in o.parts) { row(c)[plat === 't' ? 'tt' : plat === 'p' ? 'sp' : plat === 'f' ? 'fb' : plat === 'g' ? 'fo' : 'lz'] += o.parts[c]; if (cx) { row(c).cx += o.parts[c]; row(c)[plat === 't' ? 'ctt' : 'csp'] += o.parts[c]; } } });
      add(j.orders, 't'); add(js.orders, 'p'); add(lz, 'l'); add(fb, 'f'); add(fbn, 'g');
      for (const c in sh) { row(c).sh += sh[c]; k.sq += sh[c]; }
      STK.err = js.error ? 'Shopee โหลดไม่ได้: ' + js.error : '';
      const hasSheet = Object.keys(sh).length > 0, rows = Object.keys(m).sort().map(c => [c, m[c]]);
      Object.assign(STK, { d: day, got: Date.now(), k, hasSheet, page: 1, rows });   // (2026-11-24) เรียงตาม SKU A–Z
      const se0 = [STK.err, STK.lzErr, STK.fbErr].filter(Boolean).join(' · '), live = se0 || old || !cxOk ? null : locOut(j, js, lz, fbAll);
      await track(loadReal(day, live, !!pop), pop, 'สต็อกจริง'); if (pop) pop.close(); if (my !== STK.seq) return;
      if (STK.real && STK.real.so && STK.real.so.stored) { const b = fromStored(STK.real.so); STK.k = b.k; STK.rows = b.rows; }   // (2026-12-07) ตารางบน = ยอดที่เก็บไว้
      else if (STK.real && STK.real.so && (STK.real.so.orders || []).some(o => o[0] === 'x' || o[0] === 'y')) {   // (2026-12-08) ยังไม่เก็บวัน แต่มี Fasai (เก็บทันทีตอนอัป) = เติมคอลัมน์ Fasai
        const b = fromStored({ orders: STK.real.so.orders.filter(o => o[0] === 'x' || o[0] === 'y') }), mm = Object.fromEntries(STK.rows);
        b.rows.forEach(([c, r]) => { (mm[c] ||= { tt: 0, sp: 0, lz: 0, fb: 0, fo: 0, fs: 0, cx: 0, ctt: 0, csp: 0, sh: 0 }).fs += r.fs; });
        STK.rows = Object.keys(mm).sort().map(c => [c, mm[c]]); STK.k = { ...STK.k, on: STK.k.on + b.k.on, oq: STK.k.oq + b.k.oq, xn: b.k.xn, xq: b.k.xq }; }
      renderStock(); drawReal(); const se = [STK.err, STK.lzErr, STK.fbErr].filter(Boolean).join(' · '); STK.lzErr = ''; STK.fbErr = ''; $('stStk').textContent = se ? '1 alert' : 'Updated ' + fmtT(new Date(j.at || Date.now())); $('stStk').classList.toggle('bad', !!se); $('stStk').title = se;
      note('stock', [['ออกตามใบปะหน้า · TikTok', 'tiktok', fmtT(new Date(j.at || Date.now())), 'ทุก 5 นาที'], ['ออกตามใบปะหน้า · Shopee', 'shopee', js.at ? fmtT(new Date(js.at)) : '—', 'ทุก 5 นาที']], 'ออกตามใบปะหน้า วันนี้: คิดไว้ล่วงหน้า 07:00–21:55 · วันอื่น: ดึงตอนกดค้นหา');
    } catch (e) {
      if (pop) pop.close(); if (my !== STK.seq) return; STK.pend = null; STK.err = '';
      $('stStk').textContent = '1 alert'; $('stStk').classList.add('bad'); STK.rows = []; $('stkBody').innerHTML = ''; $('stkFoot').innerHTML = '';
      $('stkEmpty').style.display = 'block'; $('stkEmpty').textContent = 'โหลดข้อมูลไม่ได้: ' + e.message;
    }
  }
  function renderStock() {
    const { rows, k, hasSheet } = STK, size = Math.max(rows.length, 1),   // (2026-12-01) แสดงครบทุกรายการ ไม่แบ่งหน้า
     sgn = v => (v > 0 ? '+' : '') + num(v);
    $('kOut').textContent = num(k.oq); $('kOutS').textContent = STK.err ? `${num(k.on)} คำสั่งซื้อ · TikTok ${num(k.tq)} · Lazada ${num(k.lq)} · Facebook ${num(k.fq)} · ตัวแทน / MT / อื่น ๆ ${num(k.gq)} · Fasai ${num(k.xq)} · Shopee โหลดไม่ได้` : `${num(k.on)} คำสั่งซื้อ · TikTok ${num(k.tq)} · Shopee ${num(k.pq)} · Lazada ${num(k.lq)} · Facebook ${num(k.fq)} · ตัวแทน / MT / อื่น ๆ ${num(k.gq)} · Fasai ${num(k.xq)}`;
    $('kCx').textContent = num(k.cq); $('kCxS').textContent = `${num(k.cn)} คำสั่งซื้อ · TikTok ${num(k.tcq)} · Shopee ${STK.err ? '—' : num(k.pcq)}`;
    const pages = Math.max(1, Math.ceil(rows.length / size)); if (STK.page > pages) STK.page = pages;
    $('stkBody').innerHTML = rows.filter(([c]) => !STK.br || brOf(c) === STK.br).slice((STK.page - 1) * size, STK.page * size).map(([c, r]) => { const z = v => v ? num(v) : '<span class="pc0">0</span>';
      return `<tr><td class="l"><b>${esc(c)}</b></td><td class="l">${esc(S.names[c] || '—')}</td><td class="gs">${z(r.tt)}</td><td>${STK.err ? '—' : z(r.sp)}</td><td>${z(r.lz)}</td><td>${z(r.fb)}</td><td>${z(r.fo)}</td><td>${z(r.fs)}</td><td><b>${STK.err ? '—' : num(r.tt + r.sp + r.lz + r.fb + r.fo + (r.fs || 0))}</b></td><td class="gs gx">${z(r.ctt)}</td><td class="gx">${STK.err ? '—' : z(r.csp)}</td></tr>`; }).join('');
    if (STK.br) { const F = rows.filter(([c]) => brOf(c) === STK.br).reduce((a, [, r]) => { ['tt', 'sp', 'lz', 'fb', 'fo', 'fs', 'ctt', 'csp'].forEach(x => { a[x] += r[x] || 0; }); return a; }, { tt: 0, sp: 0, lz: 0, fb: 0, fo: 0, fs: 0, ctt: 0, csp: 0 });   // (2026-12-02) แถวรวมตามแบรนด์ที่เลือก
      $('stkFoot').innerHTML = `<tr><td class="l" colspan="2">รวม ${esc(STK.br)}</td><td class="gs">${num(F.tt)}</td><td>${STK.err ? '—' : num(F.sp)}</td><td>${num(F.lz)}</td><td>${num(F.fb)}</td><td>${num(F.fo)}</td><td>${num(F.fs)}</td><td>${STK.err ? '—' : num(F.tt + F.sp + F.lz + F.fb + F.fo + F.fs)}</td><td class="gs gx">${num(F.ctt)}</td><td class="gx">${STK.err ? '—' : num(F.csp)}</td></tr>`;
    } else
    $('stkFoot').innerHTML = rows.length ? `<tr><td class="l" colspan="2">รวม</td><td class="gs">${num(k.tq)}</td><td>${STK.err ? '—' : num(k.pq)}</td><td>${num(k.lq)}</td><td>${num(k.fq)}</td><td>${num(k.gq)}</td><td>${num(k.xq || 0)}</td><td>${STK.err ? '—' : num(k.oq)}</td><td class="gs gx">${num(k.tcq)}</td><td class="gx">${STK.err ? '—' : num(k.pcq)}</td></tr>` : '';
    $('stkTbl').classList.toggle('nosh', !hasSheet);   // ยังไม่มีชีทของวันนั้น: ซ่อนคอลัมน์ชีท / ต่าง (การ์ดบนบอกแล้วว่ายังไม่มี)
    const nV = STK.br ? rows.filter(([c]) => brOf(c) === STK.br).length : rows.length;
    $('stkEmpty').style.display = nV ? 'none' : 'block'; $('stkEmpty').textContent = STK.br ? `ไม่มีสินค้า ${STK.br} ออกในวันที่เลือก` : 'ไม่มีสินค้าออกในวันที่เลือก';
    $('stkPgInfo').textContent = nV ? `${num(nV)} SKU` : '';
    $('stkPgBtns').innerHTML = pages > 1 ? `<button class="wh-btn sm" data-p="-1" ${STK.page <= 1 ? 'disabled' : ''}>‹ ก่อนหน้า</button><span>หน้า ${STK.page} / ${pages}</span><button class="wh-btn sm" data-p="1" ${STK.page >= pages ? 'disabled' : ''}>ถัดไป ›</button>` : '';
  }

  // ───── ประวัติการพิมพ์ ─────
  let HIS = [];
  // (2026-12-02) ตัวกรอง วันที่พิมพ์ / Platform / เลขคำสั่งซื้อ (เดิมแสดงทุกรอบยาวเกินไป)
  const hisPlatOf = b => b.platform === 'shopee' ? 'shopee' : 'tiktok';
  function drawHistory() {
    const pf = S.hisPlat || '', qs = ($('hisQ').value || '').toUpperCase().split(/[\s,;]+/).filter(x => x.length >= 3);
    const keep = HIS.map((b, i) => [b, i]).filter(([b]) => (!pf || hisPlatOf(b) === pf) && (!qs.length || qs.some(q => (b.order_ids || []).some(id => String(id).toUpperCase().includes(q)))));
    $('hisBody').innerHTML = keep.map(([b, i]) => `<tr><td>${fmtDT(new Date(b.at))}</td><td>${b.platform === 'shopee' ? 'Shopee ' + [...new Set(Object.values(b.shop_of || {}).map(x => SHOPNAME[x]))].join(' + ') : 'TikTok'}</td><td class="l">${esc(b.by || '—')}</td><td>${num(b.ship)}</td><td>${num(b.reprint)}</td><td>${b.fail ? `<span class="pc2" title="${esc((b.fails || []).map(f => f.id + ' — ' + (f.error || '')).join('\n'))}">${num(b.fail)}</span>` : '0'}</td><td style="white-space:nowrap">${b.order_ids.length ? `<button class="wh-btn sm" data-i="${i}" data-a="all" type="button">พิมพ์ซ้ำทั้งรอบ</button> <button class="wh-btn sm" data-i="${i}" data-a="pick" type="button">เลือกบางรายการ</button>` : ''}</td></tr>`).join('');
    $('hisEmpty').style.display = keep.length ? 'none' : 'block';
    $('hisEmpty').textContent = S.hisById ? 'ไม่พบเลขคำสั่งซื้อนี้ในประวัติการพิมพ์' : HIS.length ? 'ไม่มีรอบพิมพ์ตามตัวกรอง' : 'ยังไม่มีประวัติการพิมพ์';
    const pages = S.hisById ? 1 : Math.max(1, Math.ceil((S.hisTotal || 0) / HIS_PG)), pg = S.hisPage || 1;   // (2026-12-19) แบ่งหน้าฝั่งฐานข้อมูล ทีละ 50 รอบ
    $('hisPgInfo').textContent = !S.hisById && S.hisTotal ? `${num(S.hisTotal)} รอบพิมพ์` : '';
    $('hisPgBtns').innerHTML = pages > 1 ? `<button class="wh-btn sm" data-p="-1" type="button" ${pg <= 1 ? 'disabled' : ''}>‹ ก่อนหน้า</button><span>หน้า ${pg} / ${pages}</span><button class="wh-btn sm" data-p="1" type="button" ${pg >= pages ? 'disabled' : ''}>ถัดไป ›</button>` : '';
    if (!S.hisById) { $('hisDate')._applied = `${$('hisDate').value}|${$('hisTo').value}`; $('hisBtn').classList.remove('dirty'); }   // ค้นด้วยเลขคำสั่งซื้อ = ค้นทุกวัน ไม่ใช้วันที่ → จุดแดงที่ปุ่มยังอยู่ถ้าเปลี่ยนวันไว้
  }
  function hisInit() {
    if (S.hisInit) return; S.hisInit = true;
    if (!$('hisDate').value) $('hisDate').value = ymdL(new Date());
    const pd = () => dd('hisPlat', [['', 'ทุก Platform'], ['tiktok', 'TikTok'], ['shopee', 'Shopee']], S.hisPlat || '', v => { S.hisPlat = v; pd(); if (S.hisById) drawHistory(); else loadHistory(); }); pd();
    $('hisBtn').addEventListener('click', () => loadHistory());
    $('hisPgBtns').onclick = e => { const b = e.target.closest('button[data-p]'); if (b) loadHistory((S.hisPage || 1) + Number(b.dataset.p)); };   // (2026-12-04) ค้นหา = ดึงประวัติของวันที่เลือกจากระบบ (เดิมดึงแค่ 1,000 แถวล่าสุด → เกินเมื่อวานหาไม่เจอ)
    let t; $('hisQ').addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { if (S.hisById && hisFullIds().join(',') === (S.hisKey || '')) drawHistory(); else loadHistory(); }, 300); });   // ชุดเลขเต็มเปลี่ยน = ค้นใหม่จากระบบ · (2026-12-19) เลขบางส่วน = ค้นในช่วงวันที่ฝั่งฐานข้อมูล (แบ่งหน้า)
    $('hisQ').addEventListener('keydown', e => { if (e.key === 'Enter') loadHistory(); });
    $('hisQ').addEventListener('paste', e => { const x = (e.clipboardData || window.clipboardData).getData('text'); if (!/[\r\n\t]/.test(x)) return; e.preventDefault(); const i = e.target; i.value = (i.value + ' ' + x.replace(/[\r\n\t]+/g, ' ')).trim(); loadHistory(); });
  }
  // เลขคำสั่งซื้อเต็ม (10 ตัวขึ้นไป) = ค้นทุกวันจากระบบ · พิมพ์ไม่ครบ = กรองในวันที่เลือก
  const hisFullIds = () => [...new Set(($('hisQ').value || '').toUpperCase().split(/[\s,;]+/).filter(x => /^[0-9A-Z]{10,}$/.test(x)))].slice(0, 200);
  const HIS_PG = 50;
  async function loadHistory(page) {
    hisInit(); S.hisPage = Number(page) > 0 ? Number(page) : 1;
    $('stHis').textContent = 'กำลังโหลด…'; $('stHis').classList.remove('bad');
    const seq = S.hisSeq = (S.hisSeq || 0) + 1;   // คำตอบที่มาช้ากว่าคำขอใหม่ = ทิ้ง
    try {
      const ids = hisFullIds(); S.hisKey = ids.join(',');
      const a = $('hisDate').value || ymdL(new Date()), b = $('hisTo').value || a, part = (($('hisQ').value || '').toUpperCase().split(/[\s,;]+/).find(x => x.length >= 3) || '');
      const j = ids.length ? await api({ action: 'history', q: ids })   // (2026-12-19) ช่วงวันที่ (วันเดียว / หลายวัน) = wh_print_hist แบ่งหน้าฝั่งฐานข้อมูล · เลขเต็ม = ค้นทุกวันแบบเดิม
        : await Auth.rpc('wh_print_hist', { p_from: a, p_to: b, p_plat: S.hisPlat || '', p_q: part, p_limit: HIS_PG, p_offset: (S.hisPage - 1) * HIS_PG });
      if (seq !== S.hisSeq) return; HIS = j.batches || []; S.hisTotal = ids.length ? HIS.length : Number(j.total) || 0;
      S.hisById = ids.length > 0; drawHistory();
      $('stHis').textContent = 'Updated ' + fmtT(new Date());
      note('history', [['ประวัติการพิมพ์', '', fmtT(new Date()), 'ทันทีที่พิมพ์']], 'บันทึกทุกครั้งที่กดพิมพ์จากหน้านี้ · ดึงใหม่ทุกครั้งที่เปิดหน้า');
    } catch (e) { if (seq !== S.hisSeq) return; $('stHis').textContent = '1 alert'; $('stHis').classList.add('bad'); $('hisBody').innerHTML = ''; $('hisEmpty').style.display = 'block'; $('hisEmpty').textContent = 'โหลดข้อมูลไม่ได้: ' + e.message; }
  }

  // (2026-11-26) พิมพ์ซ้ำ: เลือกเฉพาะบางเลขคำสั่งซื้อในรอบนั้น (ค้นเลขได้ · ติ๊กทั้งหมดได้)
  function openReprintPick(h) {
    const ids = [...new Set(h.order_ids)], pick = new Set();
    const plat = h.platform === 'shopee' ? 'Shopee ' + [...new Set(Object.values(h.shop_of || {}).map(x => SHOPNAME[x]))].join(' + ') : 'TikTok';
    $('dlg').innerHTML = `<h2>พิมพ์ซ้ำ เลือกบางรายการ</h2><div class="s">รอบที่พิมพ์ ${fmtDT(new Date(h.at))} · ${esc(plat)} · ${num(ids.length)} คำสั่งซื้อ</div>
      <div class="rp-top"><label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="rpAll"> เลือกทั้งหมด</label><input type="text" id="rpQ" placeholder="ค้นเลขคำสั่งซื้อ…"><span id="rpN" style="color:var(--text2)">เลือก 0 รายการ</span></div>
      <div class="rp-list" id="rpList">${ids.map(id => `<label data-id="${esc(id)}"><input type="checkbox" value="${esc(id)}"> ${esc(id)}</label>`).join('')}</div>
      <div class="wh-note">ขนส่งรับไปแล้วก็พิมพ์ซ้ำได้ — ใช้ไฟล์ใบปะหน้าที่ระบบเก็บไว้ 30 วัน (เฉพาะที่พิมพ์ตั้งแต่ 26 พ.ย. 69)</div>
      <div class="wh-act"><button class="wh-btn" id="rpClose" type="button">ยกเลิก</button><button class="wh-btn pri" id="rpGo" type="button" disabled>พิมพ์ซ้ำที่เลือก</button></div>`;
    const sync = () => { $('rpN').textContent = `เลือก ${num(pick.size)} รายการ`; $('rpGo').disabled = !pick.size; $('rpGo').textContent = pick.size ? `พิมพ์ซ้ำที่เลือก (${num(pick.size)})` : 'พิมพ์ซ้ำที่เลือก';
      const vis = [...document.querySelectorAll('#rpList label')].filter(l => l.style.display !== 'none'); $('rpAll').checked = vis.length > 0 && vis.every(l => pick.has(l.dataset.id)); };
    $('rpList').onchange = e => { const c = e.target; if (c.type !== 'checkbox') return; c.checked ? pick.add(c.value) : pick.delete(c.value); sync(); };
    $('rpAll').onchange = e => { document.querySelectorAll('#rpList label').forEach(l => { if (l.style.display === 'none') return; const c = l.querySelector('input'); c.checked = e.target.checked; e.target.checked ? pick.add(c.value) : pick.delete(c.value); }); sync(); };
    $('rpQ').oninput = e => { const q = e.target.value.trim(); document.querySelectorAll('#rpList label').forEach(l => { l.style.display = !q || l.dataset.id.includes(q) ? '' : 'none'; }); sync(); };
    $('rpClose').onclick = closeDlg;
    $('rpGo').onclick = () => { const sel = ids.filter(id => pick.has(id)); if (sel.length) runPrint('reprint', sel, h.platform, h.shop_of); };
    $('ov').classList.add('on');
  }

  // เปิดรายการจากผลค้นหา = พักตัวกรองเดิมไว้ เปลี่ยนสถานะแล้วใส่กลับ (ไม่ให้รอบพิมพ์ / ขนส่งที่เลือกไว้หายไปเอง)
  let KEEP = null; const KID = ['fFrom', 'fTo', 'fQ', 'fPtFrom', 'fPtTo'], KS = ['round', 'pay', 'basket', 'car', 'prf', 'pf', 'pt', 'ptq', 'shop'];
  function keepF() { KEEP = { s: KS.map(k => S[k]), pat: new Set(S.pat), pages: new Set(S.pages), q: S.q, v: KID.map(i => $(i).value), tx: $('fPtTx').textContent, on: [...$('fPtQuick').children].map(x => x.classList.contains('on')) }; }
  function backF() {
    const K = KEEP; if (!K) return; KEEP = null; setRound(K.s[0]); $('searchBtn').classList.remove('dirty'); KS.forEach((k, i) => { S[k] = K.s[i]; }); S.pat = K.pat; S.pages = K.pages; S.q = K.q; S.page = 1; S.sel.clear(); KID.forEach((i, n) => { $(i).value = K.v[n]; });
    $('fPtTx').textContent = K.tx; [...$('fPtQuick').children].forEach((x, i) => x.classList.toggle('on', K.on[i])); $('fQClr').style.display = $('fQ').value ? '' : 'none'; renderPrf();
  }
  function clearF() {   // ล้างตัวกรองทั้งหมดของรายการจัดส่ง
    setRound('all'); $('searchBtn').classList.remove('dirty'); S.pat.clear(); S.pages.clear(); S.pay = S.basket = S.car = S.prf = S.pf = S.pt = S.ptq = ''; S.shop = 'all'; S.q = []; S.page = 1;
    $('fQ').value = ''; $('fQClr').style.display = 'none'; $('fPtFrom').value = ''; $('fPtTo').value = ''; $('fPtTx').textContent = 'ทั้งหมด'; [...$('fPtQuick').children].forEach(x => x.classList.toggle('on', x.dataset.q === 'x')); renderPrf();
  }
  // ───── เมนู / ปุ่ม ─────
  function setView(v) {
    S.view = v; if (window.WHC) WHC.close();
    document.querySelectorAll('.wh-side a[data-view]').forEach(a => a.classList.toggle('on', a.dataset.view === v));
    document.querySelectorAll('.wh-page').forEach(p => p.classList.toggle('on', p.id === 'v-' + v));
    if ($('ldOv2')) $('ldOv2').classList.remove('on');   // กล่องของเมนูก่อนหน้า
    if (v === 'summary') { loadSummary(); if (SC.ld) SC.ld.show(); } if (v === 'history') loadHistory(); if (v === 'stock') { loadStock(); if (STK.ld) STK.ld.show(); if (!STK.pend && retOff()) reloadSmall().catch(() => {}); }   /* ตีกลับลงจากหน้าอื่น: เปิดเมนูแล้วอ่านยอดสต็อกเล็กใหม่ (ไม่ดึง Platform ซ้ำ) */ if (v === 'upload' && window.LZ) LZ.show(); if (v === 'upload' && window.FBW) FBW.show(); if (v === 'upload' && window.FSW) FSW.show(); if (v === 'cod' && window.WHCOD) WHCOD.show(); if (v === 'move' && window.WHMOVE) WHMOVE.show(); if (v === 'ret' && window.WHRET) WHRET.show(); if (v === 'retsum' && window.WHRETSUM) WHRETSUM.show();   // สรุป: ใช้ผลเดิมถ้ายังไม่เกิน 5 นาที · ประวัติ: อ่านจากตารางเรา เร็วอยู่แล้ว
  }
  function bind() {
    document.querySelectorAll('.wh-side a[data-view]').forEach(a => a.onclick = () => setView(a.dataset.view));
    $('themeBtn').onclick = () => { document.body.classList.toggle('light-theme'); try { localStorage.setItem('deesay_theme', document.body.classList.contains('light-theme') ? 'light' : 'dark'); } catch (e) {} };
    $('outBtn').onclick = () => Auth.signOut();
    $('fRound').onclick = e => { const b = e.target.closest('button'); if (!b) return; setRound(b.dataset.v); if (b.dataset.v !== 'c') { $('searchBtn').classList.remove('dirty'); S.sel.clear(); fillOptions(); applyFilters(); } };   // (2026-11-24) รอบ = กรองในหน้าทันที ไม่ดึงใหม่ · กำหนดเอง = ตั้งเวลาแล้วกดค้นหา
    ['fFrom', 'fTo'].forEach(id => $(id).addEventListener('input', () => { S.round = 'c'; [...$('fRound').children].forEach(b => b.classList.toggle('on', b.dataset.v === 'c')); dirty(); }));
    renderPrf(); drawPlat();
    document.addEventListener('click', e => {   // เปิด / ปิด / เลือก dropdown แบบเว็บ (ตะกร้า / การพิมพ์ / Platform) — กรองทันที ไม่ดึงใหม่
      const sel = e.target.closest('.wh-sel');
      document.querySelectorAll('.wh-sel.is-open').forEach(x => { if (x !== sel) x.classList.remove('is-open'); });
      if (!sel) return;
      const it = e.target.closest('.ui-dd-item');
      if (it) { sel.classList.remove('is-open'); sel._pick && sel._pick(it.dataset.v); return; }
      if (e.target.closest('.ui-dd-btn')) sel.classList.toggle('is-open');
    });
    $('fPatBtn').onclick = () => { const dd = $('fPat'), on = !dd.classList.contains('on'); dd.classList.toggle('on', on); if (on) { $('fPatQ').value = ''; renderPat(); $('fPatQ').focus(); } };
    $('fPatQ').oninput = renderPat;
    $('fPatQ').onkeydown = e => { if (e.key === 'Escape') $('fPat').classList.remove('on'); if (e.key === 'Enter') { const b = $('fPatList').querySelector('button[data-p]:not([data-p="__q"])') || $('fPatList').querySelector('button'); if (b) b.click(); } };
    $('fPatList').onclick = e => {
      const b = e.target.closest('button[data-p]'); if (!b) return; e.stopPropagation();   // กล่องเปิดค้างไว้ เลือกต่อได้
      const p = b.dataset.p, q = normQ($('fPatQ').value);
      if (p === '') S.pat.clear();
      else if (p === '__q') { const hit = S.pats.filter(([x]) => normQ(x).includes(q)).map(([x]) => x), all = hit.every(x => S.pat.has(x)); hit.forEach(x => all ? S.pat.delete(x) : S.pat.add(x)); }
      else S.pat.has(p) ? S.pat.delete(p) : S.pat.add(p);
      S.page = 1; fillOptions(); applyFilters();
    };
    document.addEventListener('click', e => { if (!e.target.closest('#fPat')) $('fPat').classList.remove('on'); });
    $('fPageBtn').onclick = () => { const dd = $('fPage'), on = !dd.classList.contains('on'); dd.classList.toggle('on', on); if (on) renderPages(); };
    $('fPageList').onclick = e => { const b = e.target.closest('button[data-p]'); if (!b) return; e.stopPropagation(); const p = b.dataset.p;   // กล่องเปิดค้างไว้ เลือกต่อได้
      if (p === '') S.pages.clear(); else S.pages.has(p) ? S.pages.delete(p) : S.pages.add(p);
      S.page = 1; fillOptions(); applyFilters(); };
    document.addEventListener('click', e => { if (!e.target.closest('#fPage')) $('fPage').classList.remove('on'); });
    // (2026-11-30) ค้นเลขคำสั่งซื้อ: วางได้หลายเลข (เว้นวรรค / ขึ้นบรรทัด / จุลภาค) · ค้นบางส่วนของเลขได้ · รวมเลขพัสดุ · กรองทันทีจากที่โหลดไว้
    $('fQ').addEventListener('paste', e => { const t = (e.clipboardData || window.clipboardData).getData('text'); if (!/[\r\n\t]/.test(t)) return; e.preventDefault(); const i = e.target, s = i.selectionStart, en = i.selectionEnd; i.value = i.value.slice(0, s) + t.replace(/[\r\n\t]+/g, ' ').trim() + ' ' + i.value.slice(en); i.dispatchEvent(new Event('input')); });   // วางหลายเลขจาก Excel / บรรทัดใหม่ → เว้นวรรค
    let qT; $('fQ').addEventListener('input', () => { clearTimeout(qT); qT = setTimeout(() => { S.q = [...new Set($('fQ').value.toUpperCase().split(/[\s,;]+/).filter(x => x.length >= 3))]; $('fQClr').style.display = $('fQ').value ? '' : 'none'; S.sel.clear(); fillOptions(); applyFilters(); }, 200); });
    $('fQClr').onclick = () => { $('fQ').value = ''; $('fQ').dispatchEvent(new Event('input')); $('fQ').focus(); };
    // (2026-11-30) เวลาพิมพ์: ช่วงเวลาที่พิมพ์ใบปะหน้าล่าสุด · กรองทันที
    const ptSync = () => { S.pf = $('fPtFrom').value; S.pt = $('fPtTo').value; const f = v => fmtDT(new Date(v));
      $('fPtTx').textContent = !S.pf && !S.pt ? 'ทั้งหมด' : S.pf && S.pt ? `${f(S.pf)} – ${fmtT(new Date(S.pt))}${new Date(S.pf).toDateString() === new Date(S.pt).toDateString() ? '' : ' (' + f(S.pt) + ')'}` : S.pf ? `ตั้งแต่ ${f(S.pf)}` : `ก่อน ${f(S.pt)}`;
      $('fPtBtn').title = $('fPtTx').textContent; [...$('fPtQuick').children].forEach(x => x.classList.toggle('on', x.dataset.q === (S.pf || S.pt ? S.ptq : 'x'))); S.ptq = ''; S.sel.clear(); fillOptions(); applyFilters(); };
    ['fPtFrom', 'fPtTo'].forEach(id => { tpEnhance($(id)); $(id).addEventListener('change', ptSync); });
    $('fPtBtn').onclick = () => $('fPt').classList.toggle('on');
    $('fPtQuick').onclick = e => { const b = e.target.closest('button[data-q]'); if (!b) return; const d0 = new Date(); d0.setHours(0, 0, 0, 0);
      const q = b.dataset.q, a = q === 'y' ? new Date(d0.getTime() - 86400000) : q === 'h' ? new Date(Date.now() - 3600000) : q === 'x' ? null : d0, z = q === 'y' ? d0 : null;
      $('fPtFrom').value = a ? toLocalInput(a) : ''; $('fPtTo').value = z ? toLocalInput(z) : ''; S.ptq = q; ptSync(); if (q === 'x') $('fPt').classList.remove('on'); };
    document.addEventListener('click', e => { if (!e.target.closest('#fPt')) $('fPt').classList.remove('on'); });
    $('roundCfgBtn').onclick = () => { $('cut1').value = cuts.c1; $('cut2').value = cuts.c2; $('roundCfg').classList.toggle('on'); };
    $('cutSave').onclick = () => { if ($('cut1').value) cuts.c1 = $('cut1').value; if ($('cut2').value) cuts.c2 = $('cut2').value; try { localStorage.setItem('wh_cuts', JSON.stringify(cuts)); } catch (e) {} $('roundCfg').classList.remove('on'); if (S.round !== 'c') setRound(S.round); };
    $('searchBtn').onclick = () => { S.sel.clear(); fillOptions(); applyFilters(); S.ask = true; Promise.resolve(loadAll(true)).finally(() => { if (!S.busy) S.ask = false; }); };   // ใช้ช่วงเวลาที่ตั้ง + ดึงข้อมูลสดจากแพลตฟอร์ม
    $('tbody').onclick = e => { const cp = e.target.closest('[data-copy]'); if (cp) { e.stopPropagation(); copyText(cp.dataset.copy); return; } const rm = e.target.closest('button[data-rm]'); if (rm) { const o = S.rows.find(x => x.id === rm.dataset.rm); if (o) packMove(false, [o]); return; } const tr = e.target.closest('tr.pick'); if (!tr) return; const id = tr.dataset.id; if (S.sel.has(id)) S.sel.delete(id); else S.sel.add(id); render(); };
    $('thead').onclick = e => { if (e.target.id !== 'chkAll') return; const can = S.rows.filter(o => !o.gone); if (S.sel.size === can.length) S.sel.clear(); else S.sel = new Set(can.map(o => o.id)); render(); };
    $('pgBtns').onclick = e => { const b = e.target.closest('button'); if (b) { S.page += Number(b.dataset.p); render(); window.scrollTo(0, 0); } };
    $('pgSize').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.size = Number(b.dataset.v); try { localStorage.setItem('wh_page_size2', String(S.size)); } catch (e2) {} S.page = 1; render(); };
    $('cxIn').querySelector('input').onchange = e => { S.cxIn = e.target.checked; S.sel.clear(); showTab(); };
    $('pickBtn').onclick = openPick; $('goBtn').onclick = () => CB() ? WHC.act('go', S.tab, [...S.sel]) : S.tab === 'ship' ? packMove(true, selected()) : openPick();
    $('backBtn').onclick = () => CB() ? WHC.act('back', S.tab, [...S.sel]) : packMove(false, selected());
    $('wcAgain').onclick = () => WHC.act('again', S.tab, [...S.sel]); $('wcCx').onclick = () => WHC.act('cancel', S.tab, [...S.sel]);
    // (2026-11-24) อัปเดตเบื้องหลังทุก 5 นาทีเมื่อเปิดหน้านี้อยู่ (ไม่บังหน้าจอ · ไม่ทำระหว่างพิมพ์ / เปิดกล่อง)
    setInterval(() => { if (document.visibilityState === 'visible' && S.view === 'print' && !S.busy && !S.printing && !$('ov').classList.contains('on') && (FP() ? !fresh('ship') : TABS.some(t => !fresh(t)))) loadAll(); const td = ymdOf(new Date()); if (document.visibilityState === 'visible' && !S.printing) { if (SC.d === td && $('sumDate').value === td && $('sumTo').value === td) loadSummary(); if (STK.d === td && $('stkDate').value === td) loadStock(); else if (STK.d && STK.d < td && STK.d === STK.today0) { STK.today0 = td; const sd = $('stkDate'); sd.max = td; sd.min = ymdOf(new Date(Date.now() - 3 * 86400000)); sd.value = td; sd._applied = td; sd.dispatchEvent(new Event('change', { bubbles: true })); if (S.view === 'stock') loadStock(true); } } }, 60000);   // (2026-12-02) เปิดค้างข้ามเที่ยงคืน → เลื่อนไปวันใหม่เอง (กันบันทึกผลนับ / เบิก ลงเมื่อวาน)   // (2026-11-30) สรุป / สต็อก ของวันนี้อัปเดตเบื้องหลังทุก 5 นาที (ข้อมูลเดิมยังแสดงระหว่างอัปเดต · วันอื่นไม่ดึงซ้ำ) → เปิดเมนูไม่ต้องรอ
    $('ov').onclick = e => { if (e.target === $('ov')) closeDlg(); };
    $('sumBtn').onclick = () => loadSummary(true);
    document.querySelectorAll('.wh-status').forEach(ch => {
      const ld = () => ch.classList.toggle('ld', /^กำลัง/.test(ch.textContent)); ld();
      new MutationObserver(ld).observe(ch, { childList: true, characterData: true, subtree: true });
      ch.onclick = e => { e.stopPropagation(); statusPop(ch); };
    });
    document.addEventListener('click', () => { const p = $('whDg'); if (p) p.hidden = true; });
    addEventListener('scroll', e => { const p = $('whDg'); if (p && !p.contains(e.target)) p.hidden = true; }, true);
    $('stkBtn').onclick = () => { STK.cxc = null; ['tiktok', 'shopee'].forEach(p => { if (CX[p] && !CX[p].wait) delete CX[p]; }); loadStock(true); };
    $('realLoc').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b || STK.loc === b.dataset.v) return; STK.loc = b.dataset.v; drawReal(); });   // (2026-12-07)
    $('realBody').addEventListener('input', e => { const i = e.target.closest('input.cnt'); if (!i) return; (STK.drafts ||= {})[i.dataset.k] = i.value.trim(); i.classList.toggle('bad', i.value.trim() !== '' && !/^\d+$/.test(i.value.trim())); });   // (2026-12-02) ไม่ตัดตัวอักษรทิ้งเอง (1.5 เคยกลายเป็น 15) · ไม่ใช่ตัวเลขล้วน = กรอบแดง
    $('realBody').addEventListener('change', e => { if (e.target.closest('input.cnt')) setTimeout(drawReal, 0); });   // รอให้โฟกัสย้ายไปช่องที่คลิกก่อนค่อยวาดใหม่   // คิดต้องเหลือ / ต่าง ใหม่เมื่อออกจากช่อง / กด Enter (โฟกัสอยู่ช่องถัดไป)
    $('realF').onclick = e => { const b = e.target.closest('button[data-v]'); if (b) { STK.rf = b.dataset.v; drawReal(); } };
    $('realQ').addEventListener('input', e => { STK.rq = e.target.value; drawReal(); });
    document.querySelectorAll('#v-stock .kq').forEach(k => { k.onclick = () => { STK.rf = STK.rf === k.dataset.f ? '' : k.dataset.f; drawReal(); $('realTbl').scrollIntoView({ behavior: 'smooth', block: 'start' }); }; });
    $('realBody').addEventListener('click', async e => { const b = e.target.closest('button[data-hide]'); if (!b || !STK.real) return; const s = b.dataset.hide, on = STK.rf !== 'hid'; b.disabled = true; STK.rseq = (STK.rseq || 0) + 1;
      try { await Auth.rpc('wh_stock_hide_set', { p_sku: s, p_hide: on }); const h = new Set(STK.real.hid || []); if (on) h.add(s); else h.delete(s); STK.real.hid = [...h]; drawReal(); toast(on ? `ซ่อน ${s} แล้ว · ดูได้ที่ตัวกรอง "ซ่อนไว้"` : `แสดง ${s} กลับในตารางแล้ว`); } catch (er) { b.disabled = false; b.textContent = 'ไม่สำเร็จ'; b.title = er.message; } });   // (2026-12-02) ซ่อน / แสดง SKU (ใช้ร่วมทุกคนที่มีสิทธิ์หน้านี้)
    $('realBody').addEventListener('keydown', e => { if (e.key !== 'Enter') return; const ins = [...$('realBody').querySelectorAll('input.cnt')], i = ins.indexOf(e.target); if (i >= 0) { e.preventDefault(); const nx = ins[i + 1]; if (nx) nx.focus(); else e.target.blur(); } });
    $('cntSave').onclick = saveCount;
    $('stkPgBtns').onclick = e => { const b = e.target.closest('button[data-p]'); if (b) { STK.page += Number(b.dataset.p); renderStock(); } };
    $('hisBody').onclick = e => { const b = e.target.closest('button'); if (b) { const h = HIS[Number(b.dataset.i)]; if (b.dataset.a === 'pick') openReprintPick(h); else runPrint('reprint', h.order_ids, h.platform, h.shop_of); } };
  }

  // ───── (2026-12-02) Export ทุกตาราง → ไฟล์ Excel (ข้อมูลตามตัวกรองที่แสดงอยู่) ─────
  const xDay = () => ymdL(new Date());
  function xSave(rows, name) {
    const ws = XLSX.utils.aoa_to_sheet(rows), wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'data'); XLSX.writeFile(wb, `${/\d{4}-\d\d-\d\d$/.test(name) ? name : name + '_' + xDay()}.xlsx`);   // ชื่อไฟล์ลงท้ายด้วยวันของข้อมูล (ไม่มี = วันนี้)
  }
  const xNum = t => { const v = String(t).replace(/\s+/g, ' ').trim(); if (v === '—') return ''; if (/^0\d/.test(v) || v.replace(/\D/g, '').length >= 12) return v;   // เลขยาว (เลขคำสั่งซื้อ / พัสดุ) / ขึ้นต้น 0 = เก็บเป็นข้อความ
    return /^[+−-]?[\d,]+(\.\d+)?$/.test(v) && /\d/.test(v) ? Number(v.replace(/[,+]/g, '').replace('−', '-')) : v; };
  function xTable(tbl, name) {   // ตาราง → แถว (หัวหลายชั้นต่อชื่อกลุ่มให้ · ช่องกรอก = ค่าที่พิมพ์ · ไม่เอา ⓘ / ปุ่ม)
    const c = tbl.cloneNode(true);
    c.querySelectorAll('.ads-info-wrap, .ads-info-popover, button:not(.wh-oid), svg').forEach(e => e.remove());
    c.querySelectorAll('tbody tr').forEach(tr => { if (tr.cells.length === 1 && tr.cells[0].colSpan > 1) tr.remove(); });   // แถว "ไม่มีรายการ" ไม่ใช่ข้อมูล
    c.querySelectorAll('input').forEach(i => { const sp = document.createElement('span'); sp.textContent = i.type === 'checkbox' ? '' : i.value; i.replaceWith(sp); });
    c.querySelectorAll('.wh-sub').forEach(e => { e.textContent = ' ' + e.textContent; });
    const grid = [], put = (r, col, v) => { (grid[r] ||= []); while (grid[r][col] !== undefined) col++; grid[r][col] = v; return col; };
    const groupRows = [...c.querySelectorAll('thead tr')].length;
    [...c.querySelectorAll('tr')].forEach((tr, r) => { let col = 0; [...tr.cells].forEach(td => {
      const rs = +td.rowSpan || 1, cs = +td.colSpan || 1, v = r < groupRows ? td.textContent.replace(/\s+/g, ' ').trim() : xNum(td.textContent);
      col = put(r, col, v); for (let i = 0; i < rs; i++) for (let j = 0; j < cs; j++) if (i || j) put(r + i, col + j, r < groupRows && cs > 1 ? v : ''); col += cs; }); });
    if (groupRows > 1) {   // หัว 2 ชั้น → แถวเดียว "กลุ่ม · คอลัมน์"
      const top = grid[0], low = grid[groupRows - 1]; grid.splice(0, groupRows, low.map((v, i) => top[i] && top[i] !== v && v !== '' ? `${top[i]} · ${v}` : (v || top[i] || '')));
    }
    let rows = grid.map(r => Array.from(r || [], v => v ?? '')).filter(r => r.some(v => v !== ''));
    const used = (rows[0] || []).map((_, i) => rows.some(r => r[i] !== '' && r[i] != null)); rows = rows.map(r => r.filter((_, i) => used[i]));   // ตัดคอลัมน์ว่าง (เช่นคอลัมน์ปุ่มซ่อน)
    if (rows.length < 2) { toast('ไม่มีข้อมูลให้ Export'); return; }
    xSave(rows, name);
  }
  function xOrders() {   // คำสั่งซื้อ: ทุกแถวตามตัวกรอง (ไม่ใช่แค่หน้าที่แสดง)
    if (!S.rows.length) { toast('ไม่มีข้อมูลให้ Export'); return; }
    const txt = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.replace(/\s+/g, ' ').trim(); };
    const rows = [['เวลาสั่ง', 'เลขคำสั่งซื้อ', 'Platform', 'ร้าน / เพจ', 'สินค้า (SKU × จำนวน)', 'จำนวนชิ้น', 'ขนส่ง', 'เลขพัสดุ']];
    S.rows.forEach(o => rows.push([o.t ? fmtDT(new Date(o.t * 1000)) : '', o.id, PL(), S.platform === 'shopee' ? ((SHOPS.find(x => x[0] === String(o.shop)) || [0, 'Shopee ' + (o.shop || '')])[1]) : String(o.shop || ''), txt(itemsHtml(o)), o.qty, o.carrier || '', trkOf(o) || '']));
    xSave(rows, 'ออเดอร์_' + PL());
  }
  function xInit() {
    const add = (tbl, name, fn) => { if (!tbl || tbl._x) return; tbl._x = 1; const d = document.createElement('div'); d.className = 'wh-xbar';
      d.innerHTML = '<button class="wh-btn sm" type="button"><i class="ui-ic ic-dl"></i> Export</button>'; d.firstChild.onclick = () => fn ? fn() : xTable(tbl, typeof name === 'function' ? name() : name);
      (tbl.closest('.wh-tw') || tbl).before(d); };
    add($('sumTbl'), () => 'สรุปการจัดส่ง_' + ($('sumDate').value || '') + ($('sumTo').value && $('sumTo').value !== $('sumDate').value ? '_' + $('sumTo').value : ''));
    add($('realTbl'), () => 'สต็อกจริง_' + ((STK.loc || 's') === 'b' ? 'สต็อกใหญ่' : 'สต็อกเล็ก') + (STK.d ? '_' + STK.d : ''));
    add($('stkTbl'), () => 'สินค้าออกแยกช่องทาง' + (STK.d ? '_' + STK.d : ''));
    { const mt = $('mvList') && $('mvList').closest('table'); add(mt, null, () => { const c = mt.cloneNode(true); c.querySelector('tbody').innerHTML = ((STK.real || {}).mv || []).map(mvRow).join(''); xTable(c, 'บันทึกสต็อก' + (STK.d ? '_' + STK.d : '')); }); }   // ทุกรายการ ไม่ใช่แค่หน้าที่แสดง
    document.querySelectorAll('#v-stock table.wh-t, #v-history table.wh-t, #v-upload table.wh-t').forEach(t => add(t, () => (t.closest('.wh-page') || {}).id === 'v-history' ? 'ประวัติการพิมพ์' + (($('hisDate') || {}).value ? '_' + $('hisDate').value + ($('hisTo').value && $('hisTo').value !== $('hisDate').value ? '_' + $('hisTo').value : '') : '') : (t.closest('.wh-page') || {}).id === 'v-upload' ? 'ประวัติ Upload' : 'รายการเบิก_ตีกลับ' + (STK.d ? '_' + STK.d : '')));
    const pb = $('xSlot'); if (pb && !$('xOrd')) { const b = document.createElement('button'); b.className = 'wh-btn'; b.id = 'xOrd'; b.type = 'button'; b.innerHTML = '<i class="ui-ic ic-dl"></i> ดาวน์โหลด Excel'; b.onclick = xOrders; pb.before(b); }
  }

  async function start() {
    try { if (localStorage.getItem('deesay_theme') === 'light') document.body.classList.add('light-theme'); } catch (e) {}
    const perm = await Auth.require('warehouse');   // (2026-11-23) ผู้ดูแลระบบ หรือคนที่ติ๊กช่อง Warehouse ในหน้าตั้งค่า
    S.admin = !!perm.is_admin;
    xInit();   // (2026-12-02) ปุ่ม Export ทุกตาราง
    const brd = () => dd('stkBr', [['', 'ทุกแบรนด์'], ['Deesay', 'แบรนด์: Deesay'], ['Fasai', 'แบรนด์: Fasai'], ['ETC', 'แบรนด์: ETC']], STK.br || '', v => { STK.br = v; brd(); if (STK.k) renderStock(); drawReal(); }); brd();   // (2026-12-02) กรองแบรนด์ทั้งหน้าสต็อก
    // มีแค่สิทธิ์ Warehouse (ไม่มีหน้าอื่น) = ซ่อนปุ่มกลับหน้าหลัก เพราะหน้าหลักจะพากลับมาที่นี่อยู่ดี
    if (!(perm.is_admin || perm.pages.some(x => x !== 'warehouse') || perm.can_upload || perm.can_admin || perm.can_edit_kpi)) document.querySelector('.wh-side .home')?.remove();
    $('whoMail').textContent = perm.email || '';
    bind();
    // (2027-01-02) สิ่งที่ whroute.js ใช้: เปลี่ยน Platform / สถานะ / กรองเลข · จำนวนนับทั้ง Platform ไม่ขึ้นกับตัวกรอง
    WHR.init({ S, PL, CB, rows: rowsFor, trk: trkOf, peek, dd,
      n: t => { if (t === 'slip') return CB() && LC[keyOf('ship')] ? WHC.count('slip') : null; const r = rowsFor(t); return r ? r.filter(o => !o.cxa).length : null; },
      tab(t, q) { if (q != null) { keepF(); clearF(); $('fQ').value = q; S.q = q ? [q.toUpperCase()] : []; $('fQClr').style.display = q ? '' : 'none'; } if (S.tab !== t) { S.tab = t; S.sel.clear(); } showTab(); if (!fresh(t)) loadAll(); },
      plat(p) { if (p === S.platform) return; S.platform = p; drawPlat(); switchList(); },
      unq: drop => { S.q = []; $('fQ').value = ''; $('fQClr').style.display = 'none'; if (drop) KEEP = null; else backF(); }, clear: () => { KEEP = null; clearF(); S.sel.clear(); fillOptions(); applyFilters(); },
      active: () => [S.round === 'c', !!S.pay && payOn(), !!S.basket && !FP(), !!S.prf && !FP(), !!(S.pf || S.pt) && !FP(), S.q.length > 0].filter(Boolean).length });
    const now = new Date(), ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; $('sumDate').value = ymd(now);
    STK.today0 = ymd(now); $('stkDate').value = ymd(now); $('stkDate').max = ymd(now); $('stkDate').min = '2026-11-30' /* (2026-12-07) ย้อนดูได้ทุกวันตั้งแต่นับตั้งต้น */; $('upDate').value = ymd(now); $('sumDate').max = ymd(now); $('sumTo').value = ymd(now); $('sumTo').max = ymd(now); $('hisDate').max = ymd(now); $('hisTo').max = ymd(now); ['sumDate', 'stkDate', 'upDate', 'hisDate'].forEach(id => $(id)._daySync && $(id)._daySync());   // ยอดตามที่พิมพ์ดูย้อนหลังได้ 3 วัน
    ['fFrom', 'fTo', 'cut1', 'cut2'].forEach(id => tpEnhance($(id)));   // (2026-11-24) ช่องวันที่ + เวลาแบบเว็บ
    setRound('all');   // (2026-11-23) เปิดหน้า = ทั้งหมด ไม่กรองเวลา
    render(); loadAll(); loadHistory(); loadSummary().then(() => loadStock());   // (2026-11-30) โหลดทุกเมนูพร้อมกันตอนเปิดหน้า (เดิมรอรายการพิมพ์เสร็จก่อน) → กดเมนูไหนก็ขึ้นทันที   // (2026-11-24) โหลดหน้าสรุป / สต็อกล่วงหน้า กดเข้าแล้วขึ้นทันที
  }
  start();
})();
