// auth.js — ด่านล็อกอินใช้ร่วมทุกหน้า (dashboard / upload / admin / health)
// วิธีใช้: ใส่ <script src="config.js"></script><script src="auth.js"></script> ใน <head>
//   แล้วเรียก  Auth.require('dashboard')  (หรือ 'upload' / 'admin' / 'health') ก่อนโหลดข้อมูล
//   - ยังไม่ล็อกอิน → เด้งไป login.html (กลับมาหน้าเดิมหลังล็อกอิน)
//   - ล็อกอินแล้วแต่ยังไม่มีสิทธิ์หน้านี้ → หน้า "รอเมฆเปิดสิทธิ์" (ออกจากระบบได้)
//   - ผ่านแล้ว → คืนค่าสิทธิ์ { email, name, is_admin, pages, can_upload, can_admin }
// ฟังก์ชันอื่น: Auth.canPage('overview') · Auth.perm · Auth.token() · Auth.signOut() · Auth.client (supabase-js)

// รายชื่อหน้าใน dashboard.html (ใช้ทั้งกรองเมนูซ้าย และตารางติ๊กสิทธิ์ใน admin.html) — เพิ่มหน้าใหม่ที่นี่ที่เดียว
window.DEESAY_PAGES = [
  { id: 'home',         name: 'หน้าแรก (สรุปประจำวัน)', group: 'ยอดขาย' },
  { id: 'overview',     name: 'ภาพรวมยอดขาย',        group: 'ยอดขาย' },
  { id: 'channel',      name: 'แยกตาม Channel',       group: 'ยอดขาย' },
  { id: 'kpi',          name: 'เป้าหมาย KPI',          group: 'ยอดขาย' },
  { id: 'fbhub',        name: 'ภาพรวม Facebook',       group: 'Facebook' },
  { id: 'crm',          name: 'CRM',                   group: 'Facebook' },
  { id: 'flow',         name: 'เส้นทางซื้อซ้ำ',        group: 'Facebook' },
  { id: 'neverbought',  name: 'ลูกค้าที่ยังไม่ซื้อ',     group: 'Facebook' },
  { id: 'fbengage',     name: 'Engagement รายวัน',     group: 'Facebook' },
  { id: 'fbads',        name: 'Facebook Ads',          group: 'Facebook' },
  { id: 'tthub',        name: 'ภาพรวม TikTok',         group: 'TikTok' },
  { id: 'ttcontent',    name: 'ผลงานคอนเทนต์',         group: 'TikTok' },
  { id: 'ttads',        name: 'TikTok Ads',            group: 'TikTok' },
  { id: 'prtest',       name: 'PR Performance',             group: 'TikTok' },
  { id: 'livesearch',   name: 'ค้นหา Live',            group: 'TikTok' },
  { id: 'creatorperf',  name: 'Creator Performance',   group: 'TikTok' },
  { id: 'shhub',        name: 'ภาพรวม Shopee',         group: 'Shopee / Lazada' },
  { id: 'shads',        name: 'Shopee Ads',            group: 'Shopee / Lazada' },
  { id: 'lzhub',        name: 'ภาพรวม Lazada',         group: 'Shopee / Lazada' },
  { id: 'mthub',        name: 'ภาพรวม Modern Trade',   group: 'Modern Trade' },
  { id: 'skurev',       name: 'แนวโน้มสินค้า',          group: 'สินค้า / การตลาด' },
  { id: 'cost',         name: 'Business Insight',      group: 'สินค้า / การตลาด' },
  { id: 'mktlive',      name: 'MKT Tracking',          group: 'สินค้า / การตลาด' },
  { id: 'skuanalysis',  name: 'เจาะสินค้า',             group: 'สินค้า / การตลาด' },
  { id: 'adperf',       name: 'Ad Performance',        group: 'สินค้า / การตลาด' },
  { id: 'kol',          name: 'KOL',                   group: 'สินค้า / การตลาด' },
  { id: 'mktcal',       name: 'ปฏิทินการตลาด',          group: 'สินค้า / การตลาด' },
  { id: 'mktcal_edit',  name: 'ปฏิทินการตลาด: เพิ่ม / แก้แคมเปญ', group: 'สินค้า / การตลาด' },
  { id: 'supply',       name: 'Supply Chain',          group: 'สินค้า / การตลาด' },
  { id: 'products',     name: 'สินค้า & ราคา (แก้ได้เฉพาะคนที่มีสิทธิ์จัดการสินค้า)', group: 'สินค้า / การตลาด' },
  { id: 'promo',        name: 'ขอโปรโมชั่น',            group: 'สินค้า / การตลาด' },
  { id: 'exec',         name: 'ผู้บริหาร: อนุมัติโปร + ค่าธรรมเนียมช่องทาง (เห็นต้นทุน)', group: 'ผู้บริหาร' },
];
// ปุ่มลัด "ให้แบบพนักงานทั่วไป" ใน admin.html = หน้าชุดนี้ (แก้ได้ตามใจ)
window.DEESAY_STAFF_PAGES = ['overview', 'channel', 'fbhub', 'tthub', 'ttcontent', 'shhub', 'lzhub', 'skurev', 'skuanalysis'];

// (2026-12-04) ป๊อปอัป "กำลังโหลดข้อมูล…" ใช้ทุกหน้า (ทุกหน้าโหลด auth.js) — นับคำขอไปฐานข้อมูล (ตาราง / RPC / Edge Function / ไฟล์) ที่ผู้ใช้เป็นคนเริ่ม
//   = 15 วินาทีแรกหลังเปิดหน้า หรือภายใน 2 วินาทีหลังกด / พิมพ์ / เลือก · งานอัปเดตเบื้องหลัง (ทุก 1–5 นาที) ไม่ขึ้น
//   (2026-12-22) เปิดหน้า / กดเมนู = ขึ้นแทบทันที (0.15 วิ) รวมช่วงเช็คสิทธิ์ + โหลดไฟล์โค้ดของหน้า · ออกไปหน้าไฟล์อื่น = ขึ้นเลย (เดิมหน้าค้างนิ่ง 0.4–1.3 วิ ก่อนขึ้น)
//   (2026-12-23) ปุ่ม "ค้นหา" = 0.15 วิ เหมือนเมนู · กดเมนูระหว่างที่ข้อมูลชุดก่อนยังโหลดอยู่ก็ขึ้น
//   การกดอย่างอื่น ขึ้นเมื่อรอเกิน 0.4 วินาที (โหลดเร็วไม่กระพริบ) · ไม่รับการกด กดอย่างอื่นได้ · รอเกิน 6 วินาที ย่อเป็นกล่องเล็กมุมขวาล่าง · ปิดเฉพาะหน้า: window.LOAD_POP = false
(function () {
  if (window.__loadPop || !window.fetch) return; window.__loadPop = 1;
  const T0 = Date.now(); let act = 0, n = 0, lastTrack = 0, lastEnd = 0, showT = 0, slowT = 0, hideT = 0, capT = 0, hidAt = 0, navAt = 0, miniAt = 0, watchT = 0, sup = 0, dueAt = 0, el = null;
  // หน้าที่มีกล่องรอของตัวเองเปิดอยู่ (Warehouse / หน้าจอโหลดครั้งแรกของ dashboard) = ไม่ขึ้นป๊อปอัปซ้อนอีกชั้น
  const ownLoader = () => !!document.querySelector('#ldOv.on, #ldOv2.on');
  const bootOv = () => !!document.querySelector('#loadingOverlay:not(.hidden)');   // หน้าจอโหลดเต็มจอของ dashboard — ปิดแล้วยังโหลดไม่เสร็จ = ป๊อปอัปขึ้นต่อทันที ไม่เว้นช่วงว่าง
  const MENU = '.nav-item, .sb-gi, .sb-fly button, .wh-side a';   // เมนูซ้ายทุกระบบ
  // นับว่า "ผู้ใช้เริ่ม" เฉพาะการกดจริง (isTrusted) · พิมพ์ในช่องกรอก / แชท ไม่นับ ยกเว้น Enter (กันป๊อปอัปขึ้นตอนพิมพ์แล้วรอบดึงเบื้องหลังมาตรงจังหวะ)
  const typing = t => t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  // (2026-12-23) ปุ่ม "ค้นหา" ทุกหน้า = ขึ้นเร็วเท่ากดเมนู
  const isNav = t => { if (!t || !t.closest) return false; if (t.closest(MENU)) return true; const b = t.closest('button'); return !!b && b.textContent.trim() === 'ค้นหา'; };
  const WH = /warehouse/.test(location.pathname);   // Warehouse เปิดกล่องของตัวเองตอนกดเมนู (รู้ว่าเมนูไหนมีข้อมูลแล้ว)
  const acted = (e, go) => { act = Date.now(); if (isNav(e.target)) { navAt = act; if (n > 0 && go && !WH && !e.target.closest('button.sb-gi')) again(); } };
  // (2026-12-23) กดเมนูตอนข้อมูลที่เริ่มดึงไว้ก่อนแล้วยังมาไม่ครบ (หน้าอื่นเริ่มดึงไว้แล้ว) = ไม่มีคำขอใหม่ให้นับ → ต้องสั่งขึ้นเอง · เลิกพักป๊อปอัปจากกล่องของหน้าในรอบก่อน
  function again() {
    sup = 0;
    if (isOn()) { if (el.classList.contains('mini')) { el.classList.remove('mini'); el.querySelector('b').textContent = 'กำลังโหลดข้อมูล…'; timers(el); } return; }
    clearTimeout(showT); dueAt = Date.now() + 150; showT = setTimeout(show, 150);
  }
  addEventListener('pointerdown', e => { if (e.isTrusted) acted(e); }, true);
  addEventListener('click', e => { if (e.isTrusted) acted(e, true); }, true);   // กดค้างนานแล้วปล่อย = นับจากตอนปล่อย (หน้าเปลี่ยนตอนนั้น)
  addEventListener('change', e => { if (e.isTrusted) act = Date.now(); }, true);
  addEventListener('keydown', e => { if (e.isTrusted && (e.key === 'Enter' || !typing(e.target))) acted(e); }, true);
  const ours = u => { const b = String(window.SUPABASE_URL || ''); return !!b && u.indexOf(b) === 0 && u.indexOf('/auth/v1/') < 0; };
  function box() {
    if (el && el.isConnected) return el;
    const st = document.createElement('style');
    st.textContent = '.ld-pop{position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;background:rgba(10,14,20,.28);opacity:0;visibility:hidden;pointer-events:none;transition:opacity .18s,visibility .18s}'   // พื้นหลังมืดลงนิดเดียว · ไม่รับการกด (กดอย่างอื่นได้ระหว่างรอ)
      + '.ld-pop.on{opacity:1;visibility:visible}.ld-pop.nobg,.ld-pop.mini{background:none}'
      + '.ld-pop.mini{align-items:flex-end;justify-content:flex-end;padding:0 22px 22px 0}.ld-pop.mini>div{min-width:0;gap:10px;padding:10px 16px 10px 12px;border-radius:12px;font-size:14px}.ld-pop.mini i{width:18px;height:18px;border-width:2px}'   // รอเกิน 6 วิ = ย่อเป็นกล่องเล็กมุมขวาล่าง ไม่บังข้อมูลที่โหลดเสร็จแล้ว
      + '.ld-pop>div{display:flex;align-items:center;gap:16px;min-width:300px;padding:22px 30px 22px 24px;border-radius:16px;background:var(--bg2,#19212C);color:var(--text,#E8ECF1);box-shadow:var(--sh,0 14px 32px -14px rgba(0,0,0,.6)),0 20px 60px -20px rgba(0,0,0,.45);border:1px solid var(--border,transparent);font:500 16px/1.4 Sarabun,sans-serif;transform:translateY(6px) scale(.98);transition:transform .18s}'
      + '.ld-pop.on>div{transform:none}'
      + '.ld-pop i{width:28px;height:28px;border-radius:50%;border:3px solid var(--accent-soft,rgba(212,176,114,.25));border-top-color:var(--accent,#D4B072);animation:ldspin .8s linear infinite;flex:none}'
      + '.ld-pop b{font-weight:600}.ld-pop small{display:block;margin-top:2px;color:var(--text2,#9AA6B2);font-size:13px;font-weight:400}.ld-pop small:empty{display:none}'
      + '@keyframes ldspin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.ld-pop i{animation-duration:2.4s}.ld-pop>div{transform:none;transition:none}}@media print{.ld-pop{display:none!important}}';
    document.head.appendChild(st);
    el = document.createElement('div'); el.className = 'ld-pop'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
    el.innerHTML = '<div><i></i><div><b>กำลังโหลดข้อมูล…</b><small></small></div></div>';
    document.body.appendChild(el); return el;
  }
  const isOn = () => !!(el && el.classList.contains('on'));
  function show() {
    showT = 0; dueAt = 0; if (window.LOAD_POP === false || n <= 0) return;
    if (!document.body) { showT = setTimeout(show, 30); return; }
    if (bootOv()) { showT = setTimeout(show, 60); return; }   // รอหน้าจอโหลดเต็มจอปิดก่อน
    if (sup || ownLoader()) { sup = 1; return; }   // หน้ามีกล่องรอของตัวเองในรอบโหลดนี้ = ไม่ขึ้นของเราเลยจนโหลดรอบนี้เสร็จ (ไม่ขึ้น 2 แบบต่อกัน)
    if (act <= hidAt && Date.now() - hidAt < 1200) { showT = setTimeout(show, 1200 - (Date.now() - hidAt)); return; }   // เพิ่งปิด (ของเราหรือของหน้า) = รออีกนิด ไม่ขึ้นต่อกันทันที (ผู้ใช้กดใหม่หลังปิด = ขึ้นได้เลย)
    const e = box(); clearTimeout(hideT); e.querySelector('small').textContent = ''; e.querySelector('b').textContent = 'กำลังโหลดข้อมูล…'; e.classList.remove('mini');
    e.classList.toggle('nobg', !!document.querySelector('.ui-dlg-bg, .wh-ov.on'));   // มีกล่องยืนยัน / หน้าจอรอของหน้าเองเปิดอยู่ = ไม่มืดซ้อน 2 ชั้น
    e.classList.add('on');
    clearInterval(watchT); watchT = setInterval(() => { if (!isOn()) return clearInterval(watchT); if (bootOv()) { el.classList.remove('on'); clearInterval(watchT); if (n > 0 && !showT) showT = setTimeout(show, 60); return; }
      if (ownLoader()) { el.classList.remove('on'); hidAt = Date.now(); clearInterval(watchT); sup = 1; } }, 100);
    timers(e);
  }
  function timers(e) {
    clearTimeout(slowT); slowT = setTimeout(() => { if (n > 0) { miniAt = Date.now(); e.classList.add('mini'); e.querySelector('b').textContent = 'ยังโหลดข้อมูลบางส่วนอยู่…'; } }, 6000);
    clearTimeout(capT); capT = setTimeout(() => { if (el) el.classList.remove('on'); }, 60000);   // ค้างเกิน 1 นาที = ซ่อนเอง (งานยาว เช่น พิมพ์ใบปะหน้า หน้านั้นมีตัวบอกของตัวเอง)
  }
  function done() {
    sup = 0;
    clearTimeout(showT); showT = 0; clearTimeout(slowT); clearTimeout(capT);
    if (isOn()) hideT = setTimeout(() => { if (n <= 0 && el) { el.classList.remove('on'); hidAt = Date.now(); } }, 700);   // (2026-12-04) รอ 0.7 วิ (เดิม 0.2) เผื่อหน้าดึงชุดถัดไปต่อ = ขึ้นครั้งเดียวจนเสร็จ ไม่กระพริบหาย-ขึ้นซ้ำ
  }
  // เริ่มนับงาน 1 ชิ้น → คืนฟังก์ชันที่เรียกเมื่องานนั้นจบ
  function begin(wait) {
    const now = Date.now(); lastTrack = now;
    if (wait == null) wait = now - navAt < 2000 && navAt > hidAt ? (now - navAt < 250 ? Math.max(0, navAt + 150 - now) : 150) : !hidAt && now - T0 < 15000 && act <= T0 ? 100 : act <= hidAt && now - hidAt < 2500 ? 1200 : 400;   // เพิ่งปิดไปและผู้ใช้ไม่ได้กดใหม่ = ขึ้นใหม่เฉพาะเมื่อรอนานจริง (กันขึ้นซ้ำ ๆ) · เปิดหน้าครั้งแรก = ขึ้นต่อจากช่วงเช็คสิทธิ์เลย
    if (isOn() && el.classList.contains('mini') && navAt > miniAt) { el.classList.remove('mini'); el.querySelector('b').textContent = 'กำลังโหลดข้อมูล…'; timers(el); }   // งานเก่ายังโหลดค้างเป็นกล่องเล็ก แล้วกดเมนูใหม่ = กลับมาขึ้นกลางจอ
    if (!n && dueAt && !isOn() && now - lastEnd < 300) wait = Math.min(wait, Math.max(30, dueAt - now));   // (2026-12-23) หน้าดึงทีละชุดต่อกัน = นับเวลารอต่อจากชุดแรก (เดิมเริ่มนับใหม่ทุกชุด กล่องเลยขึ้นช้า / ไม่ขึ้นเลย)
    if (++n === 1 && isOn()) { clearTimeout(hideT); timers(el); }
    else if (!isOn() && (n === 1 || wait < 400)) { clearTimeout(showT); dueAt = now + wait; showT = setTimeout(show, wait); }
    let ended = false; return () => { if (ended) return; ended = true; lastEnd = Date.now(); if (--n <= 0) { n = 0; done(); } };
  }
  // นับ: 15 วิแรกหลังเปิดหน้า · 2 วิหลังผู้ใช้กด · ต่อจากคำขอที่นับอยู่ (เริ่มภายใน 1 วิ หรือภายใน 1.5 วิหลังชุดก่อนจบ = หน้าดึงทีละชุดต่อกัน)
  const byUser = now => now - T0 < 15000 || now - act < 2000 || (n > 0 && now - lastTrack < 1000) || now - lastEnd < 1500;
  const f0 = window.fetch;
  window.fetch = function (input) {
    let u = ''; try { u = typeof input === 'string' ? input : (input && input.url) || String(input || ''); } catch (e) { }
    if (!ours(u) || !byUser(Date.now())) return f0.apply(this, arguments);
    const end = begin();
    let p; try { p = f0.apply(this, arguments); } catch (e) { end(); throw e; }
    p.then(end, end); return p;
  };
  // (2026-12-22) ไฟล์โค้ดรายหน้า (sales.js, kpi.js …) โหลดตอนกดเมนูครั้งแรก — นับเป็นงานที่รออยู่ด้วย
  new MutationObserver(ms => { for (const m of ms) for (const s of m.addedNodes) if (s.tagName === 'SCRIPT' && s.src && document.readyState !== 'loading' && byUser(Date.now())) { const end = begin(); s.addEventListener('load', end); s.addEventListener('error', end); } })
    .observe(document.documentElement, { childList: true, subtree: true });
  // (2026-12-22) ไปหน้าไฟล์อื่น (Dashboard → อัปโหลด / Warehouse / ตั้งค่า): หน้าเดิมค้างอยู่จนไฟล์ใหม่มาถึง → ขึ้นเลยตั้งแต่กด · กดแล้วไม่ได้ออกจริง (ดาวน์โหลด / กดยกเลิก) หายเองใน 8 วิ · กด Back กลับมาไม่ค้าง
  let leave = null; const stay = () => { if (leave) { leave(); leave = null; } };
  addEventListener('beforeunload', () => { if (leave || Date.now() - act > 2000) return; leave = begin(0); setTimeout(stay, 8000); });
  addEventListener('pageshow', e => { if (e.persisted) { stay(); if (el) el.classList.remove('on'); } });
  // เปิดหน้า = เริ่มนับตั้งแต่ไฟล์นี้โหลด จนถึง Auth.require (ยกเว้นหน้าล็อกอิน) · หน้าที่ไม่ได้เรียก Auth.require ปล่อยเองใน 8 วิ · Warehouse มีกล่องรอของตัวเองขึ้นต่อ จึงรอ 0.4 วิ (เช็คสิทธิ์เร็ว = ไม่ขึ้น 2 กล่องต่อกัน)
  if (!/login/.test(location.pathname)) { const b = window.__loadBoot = begin(/warehouse/.test(location.pathname) ? 400 : 50); setTimeout(b, 8000); }
  window.__loadBegin = begin;   // ใช้ใน Auth.require (ช่วงเช็คสิทธิ์ก่อนเริ่มดึงข้อมูล)
})();

window.Auth = (function () {
  const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0/dist/umd/supabase.js';   // (2026-11-02) ล็อกเวอร์ชัน — เดิม @2 = ล่าสุดเสมอ ถ้าเขาออกเวอร์ชันใหม่ที่เปลี่ยนการทำงาน เว็บอาจพังเอง
  let client = null, session = null, perm = null;

  // โหลด supabase-js (UMD) ถ้าหน้านั้นยังไม่มี
  const ready = new Promise((resolve, reject) => {
    const make = () => { client = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }); resolve(client); };
    if (window.supabase?.createClient) return make();
    const s = document.createElement('script'); s.src = LIB; s.onload = make; s.onerror = () => reject(new Error('โหลด supabase-js ไม่ได้')); document.head.appendChild(s);
  });

  function thisPageUrl() { return (location.pathname.split('/').pop() || 'dashboard.html') + location.search + location.hash; }
  function goLogin() { location.replace('login.html?redirect=' + encodeURIComponent(thisPageUrl())); return new Promise(() => {}); } // ค้างไว้ ไม่ให้โค้ดหลังจากนี้รันต่อ

  // หน้าบอกว่ายังไม่มีสิทธิ์ / ถูกปิดใช้งาน (ธีมเดียวกับ dashboard)
  function showBlocked(title, msg) {
    document.documentElement.style.background = '#0a0a0f';
    const light = (() => { try { return localStorage.getItem('deesay_theme') === 'light'; } catch (e) { return false; } })();
    const bg = light ? '#f5f5f7' : '#0a0a0f', bg2 = light ? '#ffffff' : '#111118', border = light ? '#d8d8e0' : '#2a2a3a',
          text = light ? '#1a1a2e' : '#e8e8f0', text2 = light ? '#4a4a6a' : '#9090a8', accent = light ? '#b8892e' : '#c8a96e';
    document.body.innerHTML = `
      <div style="position:fixed;inset:0;background:${bg};display:flex;align-items:center;justify-content:center;font-family:'Sarabun',sans-serif;color:${text};z-index:99999;">
        <div style="background:${bg2};border:1px solid ${border};border-radius:16px;padding:36px 40px;max-width:420px;width:92%;text-align:center;">
          <div style="font-size:20px;font-weight:700;letter-spacing:2px;color:${accent};">DEESAY</div>
          <div style="font-size:20px;font-weight:600;margin:18px 0 8px;">${title}</div>
          <div style="font-size:14px;color:${text2};line-height:1.6;">${msg}</div>
          <div style="font-size:12px;color:${text2};margin-top:14px;">บัญชี: ${perm?.email || ''}</div>
          <div style="display:flex;gap:8px;justify-content:center;margin-top:22px;">
            <button onclick="location.reload()" style="padding:9px 16px;border-radius:8px;border:1px solid ${border};background:transparent;color:${text};font-family:inherit;font-size:13px;cursor:pointer;">ลองใหม่</button>
            <button onclick="Auth.signOut()" style="padding:9px 16px;border-radius:8px;border:none;background:${accent};color:#0a0a0f;font-weight:600;font-family:inherit;font-size:13px;cursor:pointer;">ออกจากระบบ</button>
          </div>
        </div>
      </div>`;
    return new Promise(() => {});
  }

  async function rpc(name, args) {
    const { data, error } = await client.rpc(name, args || {});
    if (error) throw new Error(error.message);
    return data;
  }

  // (2026-09-28) 'home' (หน้าแรก) เปิดให้ทุกคนที่ใช้งานได้เสมอ — ในหน้าจะโชว์เฉพาะส่วนของหน้าที่คนนั้นมีสิทธิ์
  // (2026-10-15) execfee (ค่าธรรมเนียมช่องทาง) ใช้สิทธิ์เดียวกับ exec (หน้าผู้บริหาร)
  // (2026-12-24) office (Deesay Office) เปิดทีละคน: ต้องติ๊กสิทธิ์นี้ตรงตัว — ผู้ดูแลระบบ / "ทุกหน้า" ไม่ได้อัตโนมัติ (ด่านเดียวกับ RPC office_page) · ตั้งที่ admin.html จึงไม่อยู่ในรายการ DEESAY_PAGES
  function canPage(id) { if (id === 'office') return !!perm && perm.is_active && perm.pages.includes('office'); if (id === 'execfee') id = 'exec'; if (id === 'ordprofit' || id === 'invvalue') id = 'cost'; /* (2026-10-26) กำไรต่อออเดอร์ ใช้สิทธิ์เดียวกับ Business Insight */ return !!perm && perm.is_active && (id === 'home' || perm.is_admin || perm.pages.includes('*') || perm.pages.includes(id)); }

  // ด่านหลัก — where = 'dashboard' | 'upload' | 'admin' | 'health' | 'warehouse' | 'chat' | 'hub'
  async function require(where) {
    const end = window.__loadBegin ? window.__loadBegin(where === 'warehouse' ? 400 : 150) : () => {}; if (window.__loadBoot) window.__loadBoot();   // (2026-12-22) ขึ้น "กำลังโหลดข้อมูล…" ตั้งแต่ช่วงเช็คสิทธิ์ ไม่ปล่อยหน้าว่าง
    try { return await gate(where, end); } finally { end(); }
  }
  async function gate(where, end) {
    await ready;
    const { data } = await client.auth.getSession();
    session = data.session;
    if (!session) return goLogin();
    client.auth.onAuthStateChange((ev, s) => { session = s; if (ev === 'SIGNED_OUT' || !s) goLogin(); });
    // อ่านสิทธิ์ — ถ้าเซิร์ฟเวอร์สะดุดชั่วคราว (เช่น กำลังโหลด schema ใหม่) ลองซ้ำเองก่อน ไม่เด้งคนออก
    let lastErr = null;
    for (const wait of [0, 1500, 3000, 5000, 8000]) {
      if (wait) await new Promise(r => setTimeout(r, wait));
      try { perm = await rpc('my_permissions'); lastErr = null; break; } catch (e) { lastErr = e; }
    }
    if (lastErr) { setTimeout(() => location.reload(), 15000); return end(), showBlocked('เชื่อมต่อไม่ได้ชั่วคราว', 'เซิร์ฟเวอร์ตอบช้า จะลองใหม่ให้เองใน 15 วินาที — หรือกด "ลองใหม่" ได้เลย<br><span style="font-size:11px;opacity:.7;">' + lastErr.message + '</span>'); }
    if (!perm.logged_in) return goLogin();
    perm.pages = perm.pages || [];
    if (!perm.is_active) return end(), showBlocked('บัญชีถูกปิดใช้งาน', 'ติดต่อผู้ดูแลระบบถ้าต้องการใช้งานต่อ');
    const ok = where === 'upload' ? (perm.is_admin || perm.can_upload)
             : where === 'admin'  ? (perm.is_admin || perm.can_admin || perm.can_edit_kpi)   // (2026-10-22) คนแก้ KPI เข้าได้เฉพาะแท็บตั้งเป้ายอดขาย
             : where === 'health' ? perm.is_admin
             // (2026-11-23) Warehouse = ติ๊กช่อง Warehouse ในหน้าตั้งค่า (เก็บเป็น 'warehouse' ในรายการหน้า · ไม่นับเป็นหน้า Dashboard · "ทุกหน้า" ไม่รวม Warehouse)
             : where === 'warehouse' ? (perm.is_admin || perm.pages.includes('warehouse'))
             // (2026-11-27) แชท Facebook (chat.html) = ผู้ดูแลระบบ หรือมี 'chat' ในรายการหน้า (ตรงกับ chat_can_use() ในฐานข้อมูล)
             : where === 'chat' ? (perm.is_admin || perm.pages.includes('chat'))
             : where === 'hub' ? (perm.is_admin || perm.pages.length > 0 || perm.can_upload || perm.can_admin || perm.can_edit_kpi)
             : (apps(perm).dash || apps(perm).mgmt);   // (2026-11-27) 'warehouse' / 'chat' ในรายการหน้า ไม่นับเป็นหน้า Dashboard · (2026-12-03) Management เปิดใน dashboard.html?app=exec
    // (2026-11-02) คนที่มีสิทธิ์แค่อัปโหลด / ตั้งค่า (ไม่มีหน้า dashboard) เปิดลิงก์หลักแล้วพาไปหน้าที่ใช้ได้เลย — ไม่ขึ้น "รอเปิดสิทธิ์"
    //   (ลิงก์หลักของเว็บพาไป dashboard ตั้งแต่ 2026-11-02 เดิมเป็นหน้าเมนูให้เลือกเอง)
    // (2026-12-03) มีแค่สิทธิ์ Management → เปิดโหมด Management (เดิมเห็นเมนู Dashboard ว่าง)
    if (ok && where === 'dashboard' && /dashboard\.html$/.test(location.pathname)) {   // เฉพาะ dashboard.html (m.html บนมือถือใช้ด่านเดียวกัน — ไม่พาไปมา)
      const isEx = new URLSearchParams(location.search).get('app') === 'exec', A = apps(perm);
      if (!isEx && !A.dash && A.mgmt) { location.replace('dashboard.html?app=exec' + location.hash); return new Promise(() => {}); }
      if (isEx && !A.mgmt) { location.replace('dashboard.html'); return new Promise(() => {}); }   // ไม่มีสิทธิ์ Management → Dashboard
    }
    if (!ok && where === 'dashboard') {
      if (perm.can_upload) { location.replace('upload.html'); return new Promise(() => {}); }
      if (perm.can_admin || perm.can_edit_kpi) { location.replace('admin.html'); return new Promise(() => {}); }   // คนแก้ KPI ที่ไม่เห็นหน้าเป้าหมาย KPI ยังตั้งเป้าที่หน้าตั้งค่าได้
      if (perm.pages.includes('warehouse')) { location.replace('warehouse.html'); return new Promise(() => {}); }
      if (perm.pages.includes('chat')) { location.replace('chat.html'); return new Promise(() => {}); }   // (2026-11-27) มีแค่สิทธิ์แชท Facebook
    }
    if (!ok) return end(), showBlocked('รอเปิดสิทธิ์ใช้งาน', where === 'dashboard' || where === 'hub'
      ? 'สมัครเรียบร้อยแล้ว — รอผู้ดูแลระบบเปิดสิทธิ์ให้ แล้วกด "ลองใหม่"'
      : 'บัญชีนี้ยังไม่ได้รับสิทธิ์เข้าหน้านี้ — ติดต่อผู้ดูแลระบบถ้าต้องใช้');
    return perm;
  }

  // (2026-11-27) ระบบที่คนนี้เข้าได้ — Dashboard / Warehouse / แชท Facebook (ใช้ร่วม hub.html + sidebar.js ให้ตรงกัน)
  //   'warehouse' / 'chat' เก็บในรายการหน้า แต่ไม่ใช่หน้า Dashboard · เข้าได้ตั้งแต่ 2 ระบบ = มีหน้าหลักให้เลือก
  function apps(p) {
    const pg = (p && p.pages) || [], adm = !!(p && p.is_admin);
    // (2026-12-03) Management (หน้าผู้บริหาร: exec / cost) แยกเป็นระบบของตัวเอง — ไม่นับเป็นหน้า Dashboard
    const MG = ['exec', 'cost'];
    const r = { dash: adm || pg.some(x => x !== 'warehouse' && x !== 'chat' && !MG.includes(x)), mgmt: adm || pg.includes('*') || pg.some(x => MG.includes(x)), wh: adm || pg.includes('warehouse'), chat: adm || pg.includes('chat') };
    r.withTools = r.dash || !!(p && (p.can_upload || p.can_admin || p.can_edit_kpi));   // อัปโหลด / ตั้งค่า อยู่ฝั่ง Dashboard
    r.count = (r.withTools ? 1 : 0) + (r.mgmt ? 1 : 0) + (r.wh ? 1 : 0) + (r.chat ? 1 : 0);
    return r;
  }

  async function signOut() { try { await ready; await client.auth.signOut(); } catch (e) {} location.replace('login.html'); }

  return { require, canPage, signOut, ready, rpc, apps,
    get perm() { return perm; }, get client() { return client; }, token() { return session?.access_token || null; } };
})();
