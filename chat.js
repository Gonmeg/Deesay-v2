// chat.js (2026-11-27) — หน้าแชท Facebook: รวมแชททุกเพจ + สร้างคำสั่งซื้อข้างแชท
// ข้อมูล: RPC chat_inbox_summary / chat_inbox_list / chat_thread / chat_products / chat_combo_prices / chat_customer_lookup / chat_order_create / chat_orders_list
//         ที่อยู่ไปรษณีย์จากไฟล์ th-address.json (ไฟล์เดียวกับที่โหลดเข้าตาราง th_address ใช้ตรวจตอนบันทึก)
// ระยะทดลอง: ยังไม่ส่งข้อความจากหน้านี้ (ตอบใน Facebook / Business Suite) · คำสั่งซื้อเก็บใน chat_orders ยังไม่เข้ายอดขายและ Warehouse
(function () {
  'use strict';
  try { if (localStorage.getItem('deesay_theme') === 'light') document.body.classList.add('light-theme'); } catch (e) {}   // ธีมที่เลือกไว้ (แบบเดียวกับ Warehouse)
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove('ch-boot')));
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const num = n => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const dayKey = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const fmtT = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  function fmtWhen(iso) {
    if (!iso) return '';
    const d = new Date(iso), now = new Date(), y = new Date(now); y.setDate(now.getDate() - 1);
    if (dayKey(d) === dayKey(now)) return fmtT(d);
    if (dayKey(d) === dayKey(y)) return 'เมื่อวาน ' + fmtT(d);
    return `${d.getDate()} ${MON[d.getMonth()]} ${fmtT(d)}`;
  }
  function fmtDay(d) {
    const now = new Date(), y = new Date(now); y.setDate(now.getDate() - 1);
    if (dayKey(d) === dayKey(now)) return 'วันนี้';
    if (dayKey(d) === dayKey(y)) return 'เมื่อวาน';
    return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear() + 543}`;
  }
  const mins = iso => Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  function initials(name) {
    const w = String(name || '').trim().split(/\s+/).filter(Boolean);
    const first = s => { const c = [...s]; return /^[เแโใไ]$/.test(c[0]) && c[1] ? c[1] : c[0]; };
    return w.length ? (first(w[0]) + (w[1] ? first(w[1]) : '')).toUpperCase() : '·';
  }
  const APP_LABEL = { '263902037430900': 'ตอบจาก Business Suite', '1658549758190315': 'ตอบจากระบบเรา', '542930903948328': 'ข้อความอัตโนมัติ Meta' };
  const META_AUTO = '542930903948328';   // (2026-12-21) ข้อความอัตโนมัติของ Meta (ตอบคอมเมนต์ใต้โพสต์ / ทักทาย)
  const PAYS = ['เก็บเงินปลายทาง', 'การโอนเงิน'];
  // (2027-01-02) chat.html?for=warehouse = เฉพาะฟอร์มสร้างคำสั่งซื้อ เปิดในแผงขวาของหน้า Warehouse (whchat.js) · ไม่มีแชทผูก: เลือกช่องทางเอง ใช้สูตรราคา / ที่อยู่ / สลิปชุดเดียวกับแอดมิน
  // for=admin = ฟอร์มเดียวกัน เปิดในแผงขวาของหน้าออเดอร์จากแชท สำหรับคำสั่งซื้อนอกกล่องแชท เช่น LINE
  const FOR = new URLSearchParams(location.search).get('for'), ADM = FOR === 'admin', WHB = ADM || FOR === 'warehouse';
  const tell = (type, d) => { try { parent.postMessage(Object.assign({ src: 'wh-bill', type }, d), location.origin); } catch (e) {} };

  const S = {
    view: 'inbox', tab: 'all', page: '', q: '', list: [], sel: null, thread: null, pages: [],
    products: [], prodBy: {}, parentName: {}, combos: {}, comboList: [], addr: null,
    drafts: {}, more: true, busy: false, lastMsgId: null, orders: [], oPage: 1, oSize: 50, perm: null,
  };

  // ───── เริ่มต้น ─────
  async function initWh() {
    document.body.classList.add('wh-bill'); window.LOAD_POP = false;
    try { S.perm = await Auth.require(ADM ? 'chat' : 'warehouse'); } catch (e) { return; }
    $('lb').onclick = () => $('lb').classList.remove('on');
    $('whX').onclick = () => tell('close'); document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const dd = document.querySelector('.ui-dd.is-open, .dd-list.on'); if (dd) { dd.classList.remove('is-open', 'on'); return; } if (!document.querySelector('.ui-dlg-bg, .lightbox.on')) tell('close'); }, true);
    S.sel = { page_id: '', psid: '' }; S.thread = { thread: { page_id: '', psid: '', name: '' }, messages: [], orders: [], bills: [], ad: null };
    loadAddr();
    try { const r = await Auth.rpc(ADM ? 'chat_bill_setup' : 'wh_bill_setup', {}); S.wh = r; useProducts(r.products, r.combos); tell('ready'); } catch (e) { $('of').innerHTML = `<div class="empty">โหลดข้อมูลไม่สำเร็จ: ${esc(e.message)}</div>`; }
  }
  // คำสั่งจากหน้า Warehouse: edit = เปิดบิลที่คลังสร้างมาแก้ · new = บิลใหม่ (ออกจากบิลที่กำลังแก้ / หน้าสรุปหลังสร้าง)
  if (WHB) window.addEventListener('message', e => {
    if (e.source !== parent || e.origin !== location.origin || !e.data || e.data.src !== 'wh-bill-do' || !S.wh) return;
    doWh(e.data);
  });
  const sigWh = f => JSON.stringify([f.ch, billBody(f)]), dirty = f => !!f.edit && !f.done && f.sig !== sigWh(f);   // แก้ค้างไว้ ยังไม่บันทึก
  async function doWh(m) {
    if (S.busy) { setTimeout(() => doWh(m), 200); return; }   // กำลังบันทึก = รอให้เสร็จก่อน
    const f = draft(); if (m.type === 'edit' && f.edit && !f.done && f.edit.order_no === m.no) return;   // เปิดบิลเดิมที่แก้ค้างไว้
    if (dirty(f) && !document.querySelector('.ui-dlg-bg') && !(await uiConfirm('ยังไม่ได้บันทึก', { text: `การแก้ไขบิล ${f.edit.order_no} ยังไม่ได้บันทึก`, ok: 'ไม่บันทึก', cancel: 'กลับไปแก้ไข', tone: 'bad' }))) return;
    if (m.type === 'edit') return editBill(m.no);
    if (m.type === 'new') { S.ebRq = (S.ebRq || 0) + 1; if (f.edit) endEdit(f); else if (f.done) nextWh(f); }
  }
  function nextWh(f) { if (f.edit) return endEdit(f); delete S.drafts[keyOf()]; const n = draft(); n.ch = f.ch; if (chOf(f).free) n.pay = PAYS[1]; renderForm(); }   // บิลถัดไปใช้ช่องทางเดิม
  function useProducts(p, c) {
    S.products = p || []; S.prodBy = {}; S.parentName = {};
    for (const x of S.products) { S.prodBy[x.sku] = x; if (!S.parentName[x.parent]) S.parentName[x.parent] = x.pname || x.name; }
    S.comboList = c || []; S.combos = {}; for (const x of S.comboList) S.combos[x.combo] = x;
    if (S.thread) renderForm();
  }
  (async function init() {
    if (WHB) return initWh();
    try { S.perm = await Auth.require('chat'); } catch (e) { return; }
    bindViews(); bindInbox(); bindOrders();
    loadAddr(); loadAllTags(); loadQuick(); bindResize();
    Promise.all([Auth.rpc('chat_products'), Auth.rpc('chat_combo_prices')]).then(([p, c]) => useProducts(p, c)).catch(e => setStatus('stInbox', 'โหลดสินค้าไม่ได้: ' + e.message, 'bad'));
    await refreshInbox(true);
    // (2026-12-22) หน้าแชทมีตัวบอกโหลดในช่องของตัวเองแล้ว → ปิดกล่อง "กำลังโหลดข้อมูล…" กลางจอหลังเปิดหน้าเสร็จ (เดิมขึ้นบังแชทเกือบทุกครั้งที่กด) · เมนูอื่น / ออกจากหน้า ยังขึ้นตามปกติ
    popFor();
    addEventListener('beforeunload', e => {
      if (S.sendQ.length) { e.preventDefault(); e.returnValue = ''; return; }   // ยังมีข้อความที่ส่งไม่เสร็จ = เบราว์เซอร์ถามก่อนปิด
      window.LOAD_POP = true; setTimeout(popFor, 9000);   // ไม่ได้ออกจริง (เช่น ดาวน์โหลดไฟล์) = กลับเป็นเหมือนเดิม
    });
    // รอบอัปเดตเบื้องหลัง: รอบก่อนยังไม่เสร็จ = ข้าม (เน็ตช้าคำขอไม่กองซ้อนกัน)
    let b1 = false, b2 = false;
    setInterval(async () => { if (b1 || S.view !== 'inbox' || document.hidden) return; b1 = true; try { await refreshInbox(false); } finally { b1 = false; } }, 30000);
    setInterval(async () => { if (b2 || S.view !== 'inbox' || !S.sel || document.hidden) return; b2 = true; try { await openThread(S.sel.page_id, S.sel.psid, true); } finally { b2 = false; } }, 15000);
  })();

  // ปุ่มสถานะข้างชื่อหน้า: "Updated HH:MM" · มีปัญหา = "1 alert" (ชี้ดูสาเหตุ)
  function setStatus(id, text, cls) { const el = $(id); if (!el) return; const bad = cls === 'bad'; el.textContent = bad ? '1 alert' : text; el.title = bad ? text : ''; el.className = 'wh-status' + (cls ? ' ' + cls : ''); }

  function bindViews() {
    document.querySelectorAll('.wh-side a[data-view]').forEach(a => a.onclick = () => setView(a.dataset.view));
    $('lb').onclick = () => $('lb').classList.remove('on');
  }
  const popFor = () => { window.LOAD_POP = S.view !== 'inbox'; };
  function setView(v) {
    S.view = v; popFor(); if (v !== 'orders') hideNew();
    document.querySelectorAll('.wh-side a[data-view]').forEach(a => a.classList.toggle('on', a.dataset.view === v));
    $('v-inbox').classList.toggle('on', v === 'inbox'); $('v-orders').classList.toggle('on', v === 'orders'); $('v-bcast').classList.toggle('on', v === 'bcast'); document.body.classList.toggle('ch-ord', v !== 'inbox');
    if (v === 'orders') loadOrders(); else if (v === 'bcast') openBcast(); else refreshInbox(false);
  }

  // ───── dropdown แบบเว็บ (ui.css .ui-dd) · items = [[ค่า, ข้อความ]] · กดซ้ำ = ปิด ─────
  function dd(el, items, value, onPick, width) {
    const cur = items.find(i => i[0] === value) || items[0];
    el.innerHTML = `<button type="button" class="ui-dd-btn"${width ? ` style="width:${width};justify-content:space-between"` : ''}><span>${esc(cur ? cur[1] : '')}</span></button><div class="ui-dd-menu">${items.map(([v, l]) => `<button type="button" class="ui-dd-item" data-v="${esc(v)}" aria-selected="${v === value}">${esc(l)}</button>`).join('')}</div>`;
    el.onclick = e => {
      const it = e.target.closest('.ui-dd-item');
      if (it) { el.classList.remove('is-open'); onPick(it.dataset.v); return; }
      if (e.target.closest('.ui-dd-btn')) { document.querySelectorAll('.ui-dd.is-open').forEach(x => x !== el && x.classList.remove('is-open')); el.classList.toggle('is-open'); }
    };
  }
  document.addEventListener('click', e => { if (!e.target.closest('.ui-dd')) document.querySelectorAll('.ui-dd.is-open').forEach(x => x.classList.remove('is-open')); if (!e.target.closest('.srchw')) closeSearch(); });

  // ───── กล่องแชท: แถบบน + รายการ ─────
  function bindInbox() {
    $('tabs').onclick = e => { const b = e.target.closest('button[data-t]'); if (!b || b.dataset.t === S.tab) return; S.tab = b.dataset.t; document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('on', x === b)); S.list = []; S.more = true; loadList(true); };
    let qt = null;
    $('fQ').oninput = () => { clearTimeout(qt); qt = setTimeout(() => { S.q = $('fQ').value.trim(); S.list = []; S.more = true; loadList(true); }, 400); };
    $('lst').onclick = e => {
      const more = e.target.closest('#lstMore'); if (more) { loadList(false); return; }
      const tq = e.target.closest('[data-tq]'); if (tq) { $('fQ').value = '#' + tq.dataset.tq; S.q = $('fQ').value; S.list = []; S.more = true; loadList(true); return; }   // กดแท็ก = ค้นหาแท็กนี้
      const it = e.target.closest('.it'); if (!it) return;
      openThread(it.dataset.page, it.dataset.psid, false);
    };
  }

  let sumSeq = 0, listSeq = 0;   // (2026-11-30) ใช้เฉพาะคำตอบของคำขอล่าสุด
  async function refreshInbox(first) {
    const my = ++sumSeq;
    const lst = first ? null : loadList(true, true);   // (2026-12-22) ตัวเลขด้านบนกับรายการแชทโหลดพร้อมกัน (เดิมรอต่อคิวกัน)
    try {
      const sm = await Auth.rpc('chat_inbox_summary', { p_page: S.page || null });
      S.pages = sm.pages || [];
      if (first) renderPageDd();   // รายชื่อเพจเหมือนกันทุกคำขอ → วาดเสมอ (กันช่องเลือกเพจว่าง)
      if (my !== sumSeq) return;
      $('kCust').textContent = num(sm.customers);
      $('kAds').textContent = num(sm.from_ads);
      $('kNoAds').textContent = num(Math.max(0, (sm.customers || 0) - (sm.from_ads || 0)));
      $('kWait').textContent = num(sm.waiting);
      $('kFirst').textContent = sm.median_first_reply_min == null ? '—' : sm.median_first_reply_min + ' นาที';
      $('tWait').textContent = sm.waiting ? sm.waiting : '';
      setStatus('stInbox', 'Updated ' + fmtT(new Date()));
      await (lst || loadList(true, false));
    } catch (e) { setStatus('stInbox', 'โหลดไม่ได้: ' + e.message, 'bad'); }
  }
  // ชื่อเพจตามที่ตั้งใน Facebook (เมฆขอ 27 พ.ย.) · ไม่มีชื่อ = ชื่อย่อ
  const pgName = id => { const p = S.pages.find(x => x.id === id); return p ? (p.name || p.label) : ''; };
  function renderPageDd() {
    const items = [['', `ทุกเพจ (${S.pages.length})`], ...S.pages.map(p => [p.id, p.name || p.label])];
    dd($('fPage'), items, S.page, v => { S.page = v; renderPageDd(); S.list = []; S.more = true; refreshInbox(false); }, '260px');
  }

  async function loadList(reset, keepScroll) {
    const box = $('lst'), top = box.scrollTop, my = ++listSeq;
    try {
      const before = reset ? null : (S.list.length ? S.list[S.list.length - 1].last_at : null);
      const want = reset ? Math.max(50, keepScroll ? S.list.length : 0) : 50;
      // แท็บรอตอบไม่มีปุ่มโหลดเพิ่ม → ขอทีเดียว 200 แชท (เดิม 50 แชทที่เหลือมองไม่เห็น)
      const rows = await Auth.rpc('chat_inbox_list', { p_tab: S.tab, p_page: S.page || null, p_q: S.q || null, p_limit: S.tab === 'waiting' ? 200 : Math.min(want, 200), p_before: before });
      if (my !== listSeq) return;
      S.list = reset ? rows : S.list.concat(rows);
      S.more = S.tab !== 'waiting' && rows.length >= (reset ? Math.min(want, 200) : 50);
      renderList();
      if (keepScroll) box.scrollTop = top;
    } catch (e) { if (my === listSeq) box.innerHTML = `<div class="empty">โหลดรายการแชทไม่ได้<br>${esc(e.message)}</div>`; }
  }
  // (2026-12-03) สถานะแชท (คิดจากฐานข้อมูล chat_inbox_list): ยังไม่เคยตอบ / ลูกค้าทักล่าสุด / เพจตอบล่าสุด / มีบิลใน 7 วัน
  const STT = { new: 'แชทใหม่', wait_admin: 'รอแอดมิน', wait_cust: 'รอลูกค้า', closed: 'ปิดการขายแล้ว', done: 'ไม่ต้องตอบ', unreachable: 'ติดต่อไม่ได้', spam: 'แบน / สแปม', sent: 'ลูกค้ายังไม่ตอบ', comment: 'คอมเมนต์ใต้โพสต์' };   // (2026-12-14) แบน / สแปม = ไม่เข้ารอตอบถาวร จนกว่าจะเอาออก   // (2026-12-08) ไม่ต้องตอบ / ติดต่อไม่ได้ (ลูกค้าบล็อกเพจ)
  // ลิงก์ Ads Manager ของ Ads ตัวนั้น (บัญชี act_xxx → ตัวเลข)
  const amUrl = (acct, ad) => acct && ad ? `https://adsmanager.facebook.com/adsmanager/manage/ads?act=${encodeURIComponent(String(acct).replace(/^act_/, ''))}&selected_ad_ids=${encodeURIComponent(ad)}` : '';
  function renderList() {
    const box = $('lst');
    if (!S.list.length) { box.innerHTML = `<div class="empty">${S.q ? 'ไม่พบแชทที่ตรงกับคำค้น' : S.tab === 'waiting' ? 'ไม่มีแชทที่รอตอบ' : S.tab === 'sent' ? 'ไม่มีแชทที่เพจส่งไปแล้วลูกค้ายังไม่ตอบ (7 วัน)' : 'ยังไม่มีแชท'}</div>`; return; }
    box.innerHTML = S.list.map(t => {
      const on = S.sel && S.sel.page_id === t.page_id && S.sel.psid === t.psid;
      const tm = t.waiting ? `<span class="tm wt">รอ ${mins(t.last_in_at)} นาที</span>` : `<span class="tm">${esc(fmtWhen(t.last_at))}</span>`;
      const ad = t.ad_id ? `<span class="tag ad" title="${esc((t.ad_title || '') + (t.ad_product ? ' · ' + t.ad_product : ''))}"><b>Ads</b> ${esc(t.ad_product || t.ad_title || '')}</span>` : '';
      const stt = t.state && STT[t.state] ? `<span class="stt ${t.state}">${STT[t.state]}</span>` : '';
      return `<div class="it${t.waiting ? ' wait' : ''}${on ? ' on' : ''}" data-page="${esc(t.page_id)}" data-psid="${esc(t.psid)}">
        <div class="av">${esc(initials(t.name))}</div>
        <div class="bd"><div class="r1"><span class="nm">${esc(t.name || 'ลูกค้า ··' + String(t.psid).slice(-4))}</span>${tm}</div>
          <div class="r2">${stt}<span class="tag pg" style="--c:${esc(t.page_color || 'var(--ch-facebook)')}" title="${esc(pgName(t.page_id) || t.page_label || '')}"><span>${esc(pgName(t.page_id) || t.page_label || t.page_id)}</span></span>${ad}</div>
          <div class="pv">${esc(t.preview || '')}</div>${t.last_by && !t.waiting ? `<div class="lby">ตอบล่าสุด · ${esc(t.last_by)}</div>` : ''}${(t.tags || []).length ? `<div class="r3">${t.tags.slice(0, 3).map(g => `<button type="button" class="tgs" data-tq="${esc(g)}" title="ค้นหาแท็กนี้">#${esc(g)}</button>`).join('')}${t.tags.length > 3 ? `<span class="tgs more">+${t.tags.length - 3}</span>` : ''}</div>` : ''}</div></div>`;
    }).join('') + (S.more ? `<div class="lst-more"><button class="wh-btn" id="lstMore">โหลดแชทเก่าเพิ่ม</button></div>` : '');
  }

  // ───── แชท 1 ห้อง ─────
  // (2026-11-30) แชทที่โหลดอยู่ (S.thread) ตรงกับแชทที่เลือก (S.sel) ไหม — ระหว่างสลับแชท ฟอร์ม / ช่องตอบต้องไม่ทำงานกับแชทเก่า
  const curThread = () => !!(S.thread && S.sel && S.thread.thread && S.thread.thread.page_id === S.sel.page_id && S.thread.thread.psid === S.sel.psid);
  let thSeq = 0, thDone = 0;   // (2026-12-22) คำตอบที่มาช้ากว่าคำขอใหม่กว่า = ทิ้ง (กันข้อความที่เพิ่งส่งหายไปชั่วคราว)
  async function openThread(page, psid, silent) {
    const my = ++thSeq;
    const same = S.sel && S.sel.page_id === page && S.sel.psid === psid;
    if (!silent) { S.sel = { page_id: page, psid }; renderList(); if (!same) { $('msgs').innerHTML = '<div class="sk"></div><div class="sk"></div>'; $('of').innerHTML = '<div class="sk"></div><div class="sk"></div>'; $('ofF').style.display = 'none'; $('cmpTx').value = S.cmp[page + ':' + psid] || ''; } }
    try {
      const d = await Auth.rpc('chat_thread', { p_page: page, p_psid: psid });
      if (!S.sel || S.sel.page_id !== page || S.sel.psid !== psid || my < thDone) return;
      thDone = my;
      const last = (d.messages.length ? d.messages[d.messages.length - 1].id : '') + ':' + (d.notes || []).map(n => n.id + (n.edited || '')).join(',') + ':' + (d.thread.done ? d.thread.done.at : '');   // Note ใหม่ / แก้ / ลบ · กดไม่ต้องตอบ = วาดใหม่
      const changed = !silent || last !== S.lastMsgId, was = curThread();   // was = แชทที่โหลดไว้ตรงกับที่เลือกอยู่แล้ว (ถ้าครั้งแรกโหลดพลาด รอบเงียบต้องวาดฟอร์มให้)
      S.thread = d; S.lastMsgId = last;
      const full = !silent || !same || !was;
      if (changed || !was) { renderThread(full); }
      if (full) { renderForm(); renderTags(); }
      syncComposer(full);
    } catch (e) { if (!silent && my >= thDone && S.sel && S.sel.page_id === page && S.sel.psid === psid) $('msgs').innerHTML = `<div class="empty">เปิดแชทไม่ได้<br>${esc(e.message)}</div>`; }
  }

  // (2026-12-03) แถบ Note ทั้งหมดของลูกค้าคนนี้ ด้านบนแชท — เห็นทันทีที่เปิดแชท (ล่าสุดก่อน · เกิน 2 อัน = กดดูทั้งหมด)
  S.ntOpen = false; S.ntEdit = null;
  const ntTools = n => n.can_edit ? `<span class="ntt"><button type="button" data-ned="${n.id}" title="แก้ Note">แก้</button><button type="button" data-ndel="${n.id}" title="ลบ Note">ลบ</button></span>` : '';
  function renderNoteBar() {
    const bar = $('ntBar'); if (!bar) return;
    const ns = (S.thread && S.thread.notes || []).slice().reverse();
    if (!ns.length) { bar.innerHTML = ''; bar.style.display = 'none'; return; }
    const keep = $('ntEdTx') ? $('ntEdTx').value : null;   // กำลังแก้อยู่ แล้วแชทวาดใหม่ (ข้อความใหม่เข้า) = ไม่ให้ที่พิมพ์ค้างหาย
    const ei = S.ntEdit ? ns.findIndex(n => n.id === S.ntEdit) : -1;
    const show = S.ntOpen || ei >= 2 ? ns : ns.slice(0, 2);
    bar.style.display = '';
    bar.innerHTML = `<div class="nh"><b>Note ภายใน (${ns.length})</b><span>ทีมเห็น ลูกค้าไม่เห็น · แก้ / ลบได้เฉพาะคนเขียน</span>${ns.length > 2 ? `<button type="button" class="lnk" id="ntMore">${S.ntOpen ? 'ย่อ' : 'ดูทั้งหมด'}</button>` : ''}</div>`
      + show.map(n => n.id === S.ntEdit
        ? `<div class="ni ned"><textarea class="wh-in" id="ntEdTx" maxlength="2000">${esc(n.text)}</textarea><div class="nedf"><button type="button" class="wh-btn sm" id="ntEdNo">ยกเลิก</button><button type="button" class="wh-btn sm pri" id="ntEdOk">บันทึก</button></div></div>`
        : `<div class="ni"><span class="nm2">${esc(fmtWhen(n.at))} · ${esc(n.by || '')}${n.edited ? ' · แก้ไขแล้ว' : ''}${ntTools(n)}</span>${esc(n.text)}</div>`).join('');
    const mb = $('ntMore'); if (mb) mb.onclick = () => { S.ntOpen = !S.ntOpen; renderNoteBar(); };
    const et = $('ntEdTx');
    if (et) {
      if (keep != null) et.value = keep;
      et.focus(); et.setSelectionRange(et.value.length, et.value.length);
      $('ntEdNo').onclick = () => { S.ntEdit = null; renderNoteBar(); };
      $('ntEdOk').onclick = () => saveNote(S.ntEdit, et.value);
      et.addEventListener('keydown', e => { if (e.key === 'Escape') { S.ntEdit = null; renderNoteBar(); } else if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); saveNote(S.ntEdit, et.value); } });
    }
  }
  async function reloadThread() { if (!S.sel) return; S.lastMsgId = null; await openThread(S.sel.page_id, S.sel.psid, true); }
  async function saveNote(id, text) {
    if (!text.trim()) return uiAlert('ยังไม่ได้พิมพ์ Note', { tone: 'bad' });
    try { await Auth.rpc('chat_notes_edit', { p_id: id, p_body: text }); S.ntEdit = null; await reloadThread(); }
    catch (e) { uiAlert('แก้ Note ไม่สำเร็จ', { text: e.message, tone: 'bad' }); }
  }
  // ปุ่มแก้ / ลบ Note (ทั้งในแถบ Note ด้านบน และ Note ที่แทรกในแชท)
  document.addEventListener('click', async e => {
    const ed = e.target.closest('[data-ned]'), dl = e.target.closest('[data-ndel]');
    if (ed) { S.ntEdit = Number(ed.dataset.ned); renderNoteBar(); $('ntBar').scrollTop = 0; return; }
    if (dl) {
      const id = Number(dl.dataset.ndel), n = (S.thread && S.thread.notes || []).find(x => x.id === id);
      if (!(await uiConfirm('ลบ Note นี้?', { text: n ? n.text.slice(0, 120) : '', ok: 'ลบ', tone: 'bad' }))) return;
      try { await Auth.rpc('chat_notes_del', { p_id: id }); if (S.ntEdit === id) S.ntEdit = null; await reloadThread(); }
      catch (x) { uiAlert('ลบ Note ไม่สำเร็จ', { text: x.message, tone: 'bad' }); }
    }
  });
  // (2026-12-08) ไม่ต้องตอบ: เอาออกจากรอตอบ (เช่น ลูกค้าบล็อก / แบน / ข้อความที่ไม่ต้องตอบ) · ลูกค้าทักมาใหม่ = กลับเข้ารอตอบเอง
  async function setDone(on) {
    if (!curThread()) return;
    const { page_id, psid } = S.thread.thread;
    try { await Auth.rpc('chat_thread_done', { p_page: page_id, p_psid: psid, p_on: on }); await reloadThread(); refreshInbox(false); }
    catch (e) { uiAlert('บันทึกไม่สำเร็จ', { text: e.message, tone: 'bad' }); }
  }
  // (2026-12-14) แบน / สแปม: ติดถาวร ลูกค้าทักมาอีกก็ไม่เข้ารอตอบ / ไม่นับเวลาตอบครั้งแรก จนกว่าแอดมินกดเอาออก
  async function setSpam(on) {
    if (!curThread()) return;
    const { page_id, psid, name } = S.thread.thread;
    if (on && !(await uiConfirm('ทำเครื่องหมาย แบน / สแปม?', { text: `${name || 'ลูกค้าคนนี้'} ทักมาอีกจะไม่เข้ารอตอบ และไม่นับในเวลาตอบครั้งแรก จนกว่าจะกดเอาออก`, ok: 'แบน / สแปม' }))) return;
    try { await Auth.rpc('chat_thread_spam', { p_page: page_id, p_psid: psid, p_on: on }); await reloadThread(); refreshInbox(false); }
    catch (e) { uiAlert('บันทึกไม่สำเร็จ', { text: e.message, tone: 'bad' }); }
  }
  // บิลที่เปิดในโปรแกรมเปิดบิลแล้ว (ส่งสรุปคำสั่งซื้อเข้าแชท "เลขที่คำสั่งซื้อ: OD…") → เตือนก่อนสร้างซ้ำ
  const billsOf = msgs => [...new Set(msgs.filter(m => m.dir === 'out' && m.text).map(m => (m.text.match(/เลขที่คำสั่งซื้อ\s*[:：]\s*([A-Z]{2}\d{8,})/) || [])[1]).filter(Boolean))];
  function renderThread(scrollBottom) {
    const { thread: t, ad } = S.thread;
    // (2026-12-03) Note ภายใน แทรกตามเวลา (ทีมเห็น ลูกค้าไม่เห็น)
    // แชทยาวเกิน 300 ข้อความ: Note ที่เก่ากว่าข้อความที่โหลดมา ไม่แทรกในแชท (ดูได้ที่แถบ Note ด้านบน)
    const from0 = S.thread.more && S.thread.messages.length ? new Date(S.thread.messages[0].at) : null;
    const messages = S.thread.messages.concat((S.thread.notes || []).filter(n => !from0 || new Date(n.at) >= from0).map(n => ({ id: n.id, kind: 'note', dir: 'note', at: n.at, text: n.text, by: n.by, edited: n.edited, can_edit: n.can_edit })))
      .sort((a, b) => new Date(a.at) - new Date(b.at));
    renderNoteBar();
    const ords = S.thread.orders || [];
    S.thread.bills = billsOf(messages);
    $('cvH').innerHTML = `<div class="av">${esc(initials(t.name))}</div>
      <div class="who"><div class="t1">${esc(t.name || 'ลูกค้า ··' + String(t.psid).slice(-4))}</div><div class="t2" title="${esc(t.sub_channel || '')}">เพจ ${esc(pgName(t.page_id) || t.page_label || t.sub_channel || '')}</div></div>
      <div class="meta">ทักครั้งแรก ${esc(fmtWhen(t.first_at))}${S.thread.bills.length ? ` · <span class="billed">เปิดบิลแล้ว ${esc(S.thread.bills.join(', '))}</span>` : ''}${ords.length ? ` · สร้างจากหน้านี้ ${ords.length} ครั้ง` : ''}<br>${t.spam ? `<span class="dn" title="ทำเครื่องหมายโดย ${esc(t.spam.by || '')}">แบน / สแปม · <button type="button" class="lnk" id="spamOff">เอาออก</button></span> ` : t.done ? `<span class="dn">${t.done.reason === 'unreachable' ? 'ติดต่อไม่ได้' : 'ไม่ต้องตอบ'} · ${esc(t.done.by || '')} <button type="button" class="lnk" id="doneOff">เอากลับเข้ารอตอบ</button></span> ` : t.waiting ? `<button type="button" class="fbl dnb" id="doneOn" title="เอาแชทนี้ออกจากรอตอบ (เช่น ลูกค้าบล็อก / แบนเพจ หรือข้อความที่ไม่ต้องตอบ) · ลูกค้าทักมาใหม่จะกลับเข้ารอตอบเอง">ไม่ต้องตอบ</button> ` : ''}${t.spam ? '' : `<button type="button" class="fbl dnb" id="spamOn" title="ลูกค้าที่แบน / สแปม: ไม่เข้ารอตอบอีก แม้ทักมาใหม่ และไม่นับในเวลาตอบครั้งแรก จนกว่าจะกดเอาออก">แบน / สแปม</button> `}${t.link ? `<a class="fbl" href="${esc(t.link)}" target="_blank" rel="noopener">เปิดใน Facebook ↗</a>` : ''}</div>`;
    { const a = $('doneOn'), b = $('doneOff'); if (a) a.onclick = () => setDone(true); if (b) b.onclick = () => setDone(false); }
    { const a = $('spamOn'), b = $('spamOff'); if (a) a.onclick = () => setSpam(true); if (b) b.onclick = () => setSpam(false); }
    const box = $('msgs'), atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 60;
    let html = '';
    // (2026-12-21) รูป Ads ขึ้นตรงจุดที่ลูกค้ากดเข้ามาแต่ละรอบ (adCard) · การ์ดบนสุดเหลือไว้เฉพาะตอนจุดที่กดเข้ามาเก่าเกินข้อความที่โหลด
    const ADS = S.thread.ads || {};
    const inlineAds = messages.some(m => m.ad_id && ADS[m.ad_id]);
    if (ad && !inlineAds) {
      html += `<div class="adcard"><div class="th">${ad.thumb ? `<img src="${esc(ad.thumb)}" alt="" loading="lazy" onerror="this.remove()">` : '▶'}</div>
        <div class="x">ลูกค้าทักมาจาก Ads <span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>Ads ที่พาลูกค้ามาแชท</b><br>Meta ส่งรหัส Ads มากับแชทตอนลูกค้ากดจาก Ads · สินค้าจับคู่จากชื่อคอนเทนต์ในชีททีม Ads (แบบเดียวกับหน้า Facebook Ads)</span></span><br><b>${esc(ad.title || ad.name || ad.ad_id)}</b>${ad.campaign ? ` · ${esc(ad.campaign)}` : ''}<br>สินค้า (ชีททีม Ads): <span class="p">${esc(ad.product || 'ยังไม่ได้จับคู่')}</span>${ad.account ? `<br><a class="amlink" href="${esc(amUrl(ad.account, ad.ad_id))}" target="_blank" rel="noopener">เปิด Ads นี้ใน Ads Manager ↗</a>` : ''}</div></div>`;
    }
    let lastDay = '', i = 0;
    const found = [], adShown = {};
    const adCard = (id, d) => { const a = ADS[id] || {};
      return `<div class="adcard"><div class="th">${a.thumb ? `<img src="${esc(a.thumb)}" alt="" loading="lazy" onerror="this.remove()">` : '▶'}</div>
        <div class="x">ลูกค้ากดมาจาก Ads · ${esc(fmtT(d))}<br><b>${esc(a.title || id)}</b><br>สินค้า (ชีททีม Ads): <span class="p">${esc(a.product || 'ยังไม่ได้จับคู่')}</span>${a.account ? `<br><a class="amlink" href="${esc(amUrl(a.account, id))}" target="_blank" rel="noopener">เปิด Ads นี้ใน Ads Manager ↗</a>` : ''}</div></div>`; };
    while (i < messages.length) {
      const m = messages[i], d = new Date(m.at), dk = dayKey(d);
      if (dk !== lastDay) { html += `<div class="day">${esc(fmtDay(d))}</div>`; lastDay = dk; }
      // จุดที่ลูกค้ากดมาจาก Ads (ทุกรอบ) → การ์ดรูป Ads · referral + ข้อความแรกของรอบเดียวกันโชว์ครั้งเดียว
      if (m.ad_id && m.dir === 'in' && ADS[m.ad_id] && !(adShown[m.ad_id] && d - adShown[m.ad_id] < 600000)) {
        adShown[m.ad_id] = d; html += adCard(m.ad_id, d);
      }
      if (m.kind === 'referral') { if (!ADS[m.ad_id]) html += `<div class="note-c">ลูกค้ากดมาจาก Ads · ${esc(fmtT(d))}</div>`; i++; continue; }
      // ข้อความอัตโนมัติของ Meta ที่ไม่มีลูกค้าทักมาก่อน 10 นาที = ลูกค้าคอมเมนต์ใต้โพสต์
      if (m.dir === 'out' && m.app_id === META_AUTO && !messages.some(x => x.dir === 'in' && new Date(x.at) <= d && d - new Date(x.at) < 600000)) {
        html += `<div class="note-c">ลูกค้าคอมเมนต์ใต้โพสต์ · Meta ส่งข้อความด้านล่างให้อัตโนมัติ (บรรทัดแรก = คำที่ลูกค้าคอมเมนต์) <span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>แชทจากคอมเมนต์</b><br>ลูกค้าคอมเมนต์ใต้โพสต์ แล้วระบบตอบอัตโนมัติของ Meta ทักไปทางแชท · Meta ไม่ส่งมาว่าเป็นโพสต์ไหน ดูโพสต์ได้จากปุ่มเปิดใน Facebook</span></span></div>`;
      }
      if (m.kind === 'note') { html += `<div class="b nt"><span class="nb">Note ภายใน · ${esc(m.by || '')} · ${esc(fmtT(d))}${m.edited ? ' · แก้ไขแล้ว' : ''}${ntTools(m)}</span>${esc(m.text)}</div>`; i++; continue; }
      // กลุ่มข้อความติดกันจากฝั่งเดียวกัน ภายใน 5 นาที → เวลาใต้กลุ่ม
      let j = i; const grp = [];
      while (j < messages.length && messages[j].kind !== 'referral' && messages[j].kind !== 'note' && messages[j].dir === m.dir && dayKey(new Date(messages[j].at)) === dk
             && !(j > i && ((messages[j].ad_id && messages[j].dir === 'in') || messages[j].app_id === META_AUTO))   // จุดเริ่มรอบใหม่ (Ads / คอมเมนต์) ขึ้นกลุ่มใหม่
             && new Date(messages[j].at) - new Date(messages[Math.max(i, j - 1)].at) < 300000) { grp.push(messages[j]); j++; }
      let cards = 0;   // การ์ดข้อความ (ปุ่ม / สินค้า / สรุปคำสั่งซื้อ) ติดกัน → รวมเป็นบรรทัดเดียว
      const flush = dir => { if (cards) html += `<div class="b ${dir} cardm">การ์ดข้อความ${cards > 1 ? ' ' + cards + ' รายการ' : ''} · ดูใน Facebook</div>`; cards = 0; };
      for (const x of grp) {
        const att = (x.att || []).filter(a => !(a.type === 'fallback' && x.text));
        const isCard = a => (a.type === 'template' || a.type === 'fallback') && !a.url;
        if (!x.text && att.length && att.every(isCard)) { cards += att.length; continue; }
        flush(x.dir);
        if (x.text) html += `<div class="b ${x.dir}">${esc(x.text)}</div>`;
        for (const a of att) {
          if (isCard(a)) { html += `<div class="b ${x.dir} cardm">การ์ดข้อความ · ดูใน Facebook</div>`; continue; }
          const kind = { image: 'รูปภาพ', video: 'วิดีโอ', audio: 'ข้อความเสียง', file: 'ไฟล์' }[a.type] || 'ไฟล์แนบ';
          html += a.type === 'image' && a.url ? `<div class="b att ${x.dir}"><img src="${esc(a.url)}" alt="" loading="lazy" data-full="${esc(a.url)}"></div>`
               : `<div class="b att ${x.dir}">${a.url ? `<a href="${esc(a.url)}" target="_blank" rel="noopener">${kind} ↗</a>` : `<a>${kind}</a>`}</div>`;
        }
        if (!x.text && !att.length) html += `<div class="b ${x.dir}" style="opacity:.7">${x.kind === 'postback' ? 'กดปุ่มเริ่มต้นแชท' : 'ข้อความ'}</div>`;
        if (x.dir === 'in' && x.text) { const a = parseAddress(x.text); if (a.ok) { found.push({ id: x.id, a }); html += `<div class="det" data-mid="${x.id}">📍 พบชื่อ เบอร์ ที่อยู่ในข้อความนี้ · <button type="button" data-use="${x.id}">ใช้กรอกฟอร์ม</button></div>`; } }
      }
      flush(m.dir);
      const last = grp[grp.length - 1], lb = last.dir === 'out' ? (last.by ? 'ตอบจากหน้านี้ · ' + last.by : APP_LABEL[last.app_id] || (last.app_id ? 'ข้อความอัตโนมัติ' : '')) : '';
      html += `<div class="st${last.dir === 'out' ? ' r' : ''}">${esc(fmtT(new Date(last.at)))}${lb ? ' · ' + esc(lb) : ''}</div>`;
      i = j;
    }
    box.innerHTML = html || '<div class="empty">ยังไม่มีข้อความ</div>';
    S.found = found;
    const stick = scrollBottom || atBottom;
    box.querySelectorAll('img[data-full]').forEach(im => { im.onclick = () => { $('lb').querySelector('img').src = im.dataset.full; $('lb').classList.add('on'); }; if (stick) im.onload = () => { if (box.scrollHeight - box.scrollTop - box.clientHeight < 400) box.scrollTop = box.scrollHeight; }; });
    box.querySelectorAll('button[data-use]').forEach(b => b.onclick = () => { const f = found.find(x => String(x.id) === b.dataset.use); if (f) { applyAddress(f.a, true); } });
    if (S.sendQ && S.sendQ.length) drawPending(false);
    if (scrollBottom || atBottom) box.scrollTop = box.scrollHeight;
  }

  async function fnCall(name, body) {
    const r = await fetch(window.SUPABASE_URL + '/functions/v1/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + Auth.token(), apikey: window.SUPABASE_ANON_KEY }, body: JSON.stringify(body) });
    let j = null; try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j || j.error) throw new Error((j && (j.error || j.message)) || ('เชื่อมต่อไม่ได้ (' + r.status + ')'));
    return j;
  }
  function showImg(url) { $('lb').querySelector('img').src = url; $('lb').classList.add('on'); }

  // ───── ตอบแชท (Edge Function fb-inbox-send) ─────
  // Meta: ตอบจากระบบได้ภายใน 24 ชม. หลังลูกค้าทักล่าสุด · แชทที่เริ่มจากกด Ads อาจได้ถึง 7 วัน (Meta ตัดสินสุดท้าย ส่งไม่ได้จะแจ้งกลับ)
  // (2026-11-27) แนบรูป (jpg / png / gif ไม่เกิน 5 MB) + อีโมจิ (เมฆขอ)
  S.cmp = {}; S.cmpImg = {}; S.sending = false; S.noteMode = false; S.qrImgs = {}; S.qr = [];
  const EMO = ['🙏', '😊', '🥰', '😍', '😘', '🤗', '😄', '😂', '😅', '🥺', '🙇‍♀️', '👍', '👌', '👇', '👉', '💖', '💕', '💜', '💙', '❤️', '✨', '🌸', '🎁', '🎉', '🔥', '⭐', '💯', '✅', '‼️', '❗', '🚚', '📦', '🛒', '💰', '💳', '📍', '📞', '⏰', '💄', '🧴'];
  function commentAt() {   // เวลาข้อความอัตโนมัติล่าสุดที่เกิดจากคอมเมนต์ (เงื่อนไขเดียวกับป้ายในแชท)
    const ms = (S.thread && S.thread.messages) || [];
    for (let i = ms.length - 1; i >= 0; i--) {
      const m = ms[i], d = new Date(m.at).getTime(); if (m.dir !== 'out' || m.app_id !== META_AUTO) continue;
      if (!ms.some(x => x.dir === 'in' && new Date(x.at) <= d && d - new Date(x.at) < 600000)) return d;
    }
    return 0;
  }
  function winOf(t, ad) {
    const now = Date.now(), lastIn = t.last_in_at ? new Date(t.last_in_at).getTime() : 0, left = lastIn + 864e5 - now;
    if (lastIn && left > 0) return { open: true, cls: left < 3600e3 ? 'warn' : '', txt: `ตอบได้อีก ${left >= 3600e3 ? Math.floor(left / 3600e3) + ' ชม. ' : ''}${Math.floor((left % 3600e3) / 60e3)} นาที` };
    const cAt = commentAt();   // (2027-01-01) คอมเมนต์ใต้โพสต์ไม่เกิน 7 วัน → ให้ลองส่ง Facebook เป็นคนตัดสิน
    if (cAt && now - cAt < 7 * 864e5) return { open: true, cls: 'warn', txt: `แชทจากคอมเมนต์ ลองส่งได้ถึง ${fmtWhen(new Date(cAt + 7 * 864e5).toISOString())} (ถ้า Facebook ไม่รับ ให้ตอบใน Business Suite)` };
    const adAt = ad && ad.at ? new Date(ad.at).getTime() : 0;
    if (lastIn && adAt && now - adAt < 7 * 864e5) return { open: true, cls: 'warn', txt: `แชทจาก Ads ตอบได้ถึง ${fmtWhen(new Date(adAt + 7 * 864e5).toISOString())} (ถ้า Meta ไม่รับ ให้ตอบใน Business Suite)` };
    return { open: false, cls: 'bad', txt: lastIn ? 'เกิน 24 ชม. หลังลูกค้าทักล่าสุดแล้ว — ตอบใน Business Suite (ปุ่ม "เปิดใน Facebook")' : 'ลูกค้ายังไม่ได้ทักเพจ — ส่งข้อความไม่ได้' };
  }
  function syncComposer(reset) {
    const tx = $('cmpTx'), bt = $('cmpBtn'), nt = $('cmpNote'); if (!tx || !S.thread) return;
    const k = keyOf(), w0 = winOf(S.thread.thread, S.thread.ad), img = S.cmpImg[k], qi = S.qrImgs[k] || [], nm = S.noteMode;
    const w = nm ? { open: true, cls: 'warn', txt: 'โหมด Note ภายใน — ข้อความนี้ทีมเห็น ไม่ส่งถึงลูกค้า' } : w0;
    if (reset) { tx.value = S.cmp[k] || ''; $('emoPop').classList.remove('on'); qrClose(); }
    tx.closest('.cmp').classList.toggle('notemode', nm); $('noteBtn').classList.toggle('on', nm); $('noteBtn').disabled = S.sending;
    tx.disabled = !w.open || S.sending;
    $('emoBtn').disabled = !w.open || S.sending; $('imgBtn').disabled = nm || !w.open || S.sending;
    tx.placeholder = nm ? 'Note ภายใน (ทีมเห็น ลูกค้าไม่เห็น) · Enter บันทึก' : w.open ? 'พิมพ์ตอบลูกค้า · / = คีย์ลัด · Enter ส่ง' : 'ตอบจากหน้านี้ไม่ได้แล้ว — กด "เปิดใน Facebook" ด้านบน';
    bt.disabled = !w.open || S.sending || (!tx.value.trim() && (nm || (!img && !qi.length)));
    bt.textContent = S.sending ? 'กำลังส่ง…' : nm ? 'บันทึก Note' : 'ส่ง';
    nt.className = w.cls; nt.textContent = w.txt;
    const n = tx.value.length; $('cmpCnt').textContent = n > 1500 ? `${num(n)} / 2,000` : '';
    const att = $('cmpAtt');
    att.innerHTML = nm || !w.open ? '' : (qi.length ? `<div class="att-chip"><span class="att-imgs">${qi.map(u => `<img src="${esc(u)}" alt="">`).join('')}</span><span>รูปจากคีย์ลัด ${qi.length} รูป<small>รูปจะส่งก่อนข้อความ</small></span><button type="button" id="qrDel" title="เอาออก" aria-label="เอารูปคีย์ลัดออก">×</button></div>` : '')
      + (img ? `<div class="att-chip"><img src="${esc(img.data)}" alt=""><span>${esc(img.name)}<small>รูปจะส่งก่อนข้อความ</small></span><button type="button" id="attDel" title="เอาออก" aria-label="เอารูปออก">×</button></div>` : '');
    att.style.display = att.innerHTML ? '' : 'none';
  }
  function insertAtCursor(tx, s) {
    const a = tx.selectionStart ?? tx.value.length, b = tx.selectionEnd ?? a;
    tx.value = tx.value.slice(0, a) + s + tx.value.slice(b); tx.focus(); tx.setSelectionRange(a + s.length, a + s.length);
    S.cmp[keyOf()] = tx.value; syncComposer(false);
  }
  (function bindComposer() {
    const tx = $('cmpTx'), pop = $('emoPop');
    pop.innerHTML = EMO.map(e => `<button type="button" data-emo="${e}">${e}</button>`).join('');
    tx.addEventListener('input', () => { S.cmp[keyOf()] = tx.value; syncComposer(false); });
    tx.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); sendMsg(); } else if (e.key === 'Escape') pop.classList.remove('on'); });
    tx.addEventListener('paste', e => {   // วางรูปจากคลิปบอร์ด = แนบรูป
      const it = [...(e.clipboardData && e.clipboardData.items || [])].find(x => x.kind === 'file' && /^image\//.test(x.type));
      if (it) { e.preventDefault(); pickImage(it.getAsFile()); }
    });
    $('emoBtn').onclick = () => pop.classList.toggle('on');   // กดซ้ำ = ปิด
    pop.onclick = e => { const b = e.target.closest('[data-emo]'); if (b) insertAtCursor(tx, b.dataset.emo); };
    document.addEventListener('click', e => { if (!e.target.closest('#emoPop, #emoBtn')) pop.classList.remove('on'); });
    $('imgBtn').onclick = () => $('cmpFile').click();
    $('cmpFile').onchange = () => { const f = $('cmpFile').files[0]; $('cmpFile').value = ''; if (f) pickImage(f); };
    $('cmpAtt').onclick = e => { if (e.target.closest('#attDel')) { delete S.cmpImg[keyOf()]; syncComposer(false); } else if (e.target.closest('#qrDel')) { delete S.qrImgs[keyOf()]; syncComposer(false); } else { const im = e.target.closest('img'); if (im) showImg(im.src); } };
    $('noteBtn').onclick = () => { S.noteMode = !S.noteMode; syncComposer(false); tx.focus(); };   // กดซ้ำ = กลับไปตอบลูกค้า
    $('qrBtn').onclick = () => loadQuick().then(openQuickManager);
    $('cmpBtn').onclick = sendMsg;
  })();
  function pickImage(file) {
    if (!S.thread || !winOf(S.thread.thread, S.thread.ad).open) return;
    if (!/^image\/(jpeg|png|gif)$/.test(file.type)) { uiAlert('แนบรูปไม่ได้', { text: 'ส่งได้เฉพาะรูป jpg / png / gif', tone: 'bad' }); return; }
    if (file.size > 5 * 1024 * 1024) { uiAlert('แนบรูปไม่ได้', { text: 'รูปใหญ่เกิน 5 MB', tone: 'bad' }); return; }
    const k = keyOf(), rd = new FileReader();
    rd.onload = () => { S.cmpImg[k] = { data: rd.result, name: file.name || 'รูปจากคลิปบอร์ด' }; if (keyOf() === k) { syncComposer(false); $('cmpTx').focus(); } };
    rd.readAsDataURL(file);
  }
  async function sendNote() {
    const tx = $('cmpTx'), text = tx.value.trim(), k = keyOf();
    if (!curThread() || S.sending || !text) return;
    const { page_id, psid } = S.thread.thread;
    S.sending = true; syncComposer(false);
    try {
      await Auth.rpc('chat_notes_add', { p_page: page_id, p_psid: psid, p_body: text });
      S.cmp[k] = ''; if (keyOf() === k) tx.value = '';
      S.sending = false; S.lastMsgId = null; if (S.sel && S.sel.psid === psid) await openThread(page_id, psid, true);
    } catch (e) { uiAlert('บันทึก Note ไม่สำเร็จ', { text: e.message, tone: 'bad' }); }
    finally { S.sending = false; syncComposer(false); if (keyOf() === k) tx.focus(); }
  }
  // (2026-12-22) ส่งแบบเข้าคิว: กดส่งแล้วช่องพิมพ์ว่างทันที พิมพ์ / ส่งต่อ / เปลี่ยนแชทได้เลย ไม่ต้องรอข้อความก่อนหน้าส่งเสร็จ
  //   แต่ละแชทมีคิวของตัวเอง ส่งตามลำดับที่กด · ส่งไม่สำเร็จ = ข้อความค้างในแชทพร้อมปุ่ม "ส่งใหม่ / ลบ" (ข้อความที่ต่อคิวอยู่หยุดรอด้วย ลำดับไม่สลับ)
  S.sendQ = []; const sendRun = {}; let jobSeq = 0;
  function sendMsg() {
    if (S.noteMode) return sendNote();
    const tx = $('cmpTx'), text = tx.value.trim(), k = keyOf(), img = S.cmpImg[k], qi = S.qrImgs[k] || [];
    if (!curThread() || S.sending || (!text && !img && !qi.length) || !winOf(S.thread.thread, S.thread.ad).open) return;
    const { page_id, psid, name } = S.thread.thread;
    S.sendQ.push({ id: ++jobSeq, k, page_id, psid, name, text, img, qi: qi.slice(), fail: '' });
    tx.value = ''; S.cmp[k] = ''; delete S.cmpImg[k]; delete S.qrImgs[k];
    $('emoPop').classList.remove('on'); syncComposer(false); drawPending(true); tx.focus();
    runSendQ(k);
  }
  // ข้อความที่กำลังส่ง (จาง ๆ) / ส่งไม่สำเร็จ ต่อท้ายแชท — วาดใหม่ทุกครั้งที่แชทวาดใหม่
  function drawPending(scroll) {
    const box = $('msgs'), k = keyOf(); box.querySelectorAll('.pend').forEach(x => x.remove());
    S.sendQ.forEach(j => {
      if (j.k !== k) return;
      const add = (cls, html) => { const d = document.createElement('div'); d.className = cls + ' pend'; d.innerHTML = html; box.appendChild(d); }, c = j.fail ? '' : ' sending';
      j.qi.forEach(u => add('b att out' + c, `<img src="${esc(u)}" alt="">`));
      if (j.img) add('b att out' + c, `<img src="${esc(j.img.data)}" alt="">`);
      if (j.text) add('b out' + c, esc(j.text));
      if (j.fail) add('st r pfail', `<b>ยังไม่ได้ส่ง</b> · <button type="button" class="lnk" data-resend="${j.id}">ส่งใหม่</button> · <button type="button" class="lnk" data-unsend="${j.id}">ลบ</button>`);
    });
    if (scroll) box.scrollTop = box.scrollHeight;
  }
  $('msgs').addEventListener('click', e => {
    const a = e.target.closest('[data-resend]'), d = e.target.closest('[data-unsend]'), id = Number(a ? a.dataset.resend : d ? d.dataset.unsend : 0), j = S.sendQ.find(x => x.id === id); if (!j) return;
    if (d) S.sendQ = S.sendQ.filter(x => x !== j); else { S.sendQ.forEach(x => { if (x.k === j.k) x.fail = ''; }); runSendQ(j.k); }   // ส่งใหม่ทั้งหมดของแชทนี้ตามลำดับเดิม
    drawPending(false);
  });
  function runSendQ(k) { return sendRun[k] || (sendRun[k] = sendLoop(k).finally(() => { delete sendRun[k]; })); }
  async function sendLoop(k) {
    let j;
    while ((j = S.sendQ.find(x => x.k === k && !x.fail))) {
      const { page_id, psid } = j; let sentImg = false;
      const here = () => S.sel && S.sel.page_id === page_id && S.sel.psid === psid;
      const redraw = () => { if (here()) { S.lastMsgId = null; return openThread(page_id, psid, true); } };
      try {
        while (j.qi.length) { await fnCall('fb-inbox-send', { page_id, psid, image: j.qi[0] }); sentImg = true; j.qi.shift(); }   // รูปจากคีย์ลัด ทีละรูป
        if (j.img) { await fnCall('fb-inbox-send', { page_id, psid, image: j.img.data }); sentImg = true; j.img = null; }
        if (j.text) await fnCall('fb-inbox-send', { page_id, psid, text: j.text });
        S.sendQ = S.sendQ.filter(x => x !== j);
        redraw(); if (sentImg) setTimeout(redraw, 2500);   // รูปรอข้อความสะท้อนจาก Meta ~1–2 วิ
        if (!S.sendQ.some(x => x.k === k)) loadList(true, true);
      } catch (e) {
        S.sendQ.forEach(x => { if (x.k === k) x.fail = e.message || 'ส่งไม่สำเร็จ'; });
        if (here()) drawPending(true);
        if (!j.quiet) uiAlert(sentImg ? 'ส่งรูปแล้ว แต่ข้อความยังไม่ได้ส่ง' : 'ส่งไม่สำเร็จ', { text: (here() ? '' : `แชทของ ${j.name || 'ลูกค้า ··' + String(psid).slice(-4)}\n`) + e.message, tone: 'bad' });
        if (/รับข้อความไม่ได้/.test(e.message)) refreshInbox(false);   // (2026-12-08) ลูกค้าบล็อกเพจ → ออกจากรอตอบแล้ว
        if (sentImg || /รับข้อความไม่ได้/.test(e.message)) redraw();
      }
    }
  }

  // ───── แฮชแท็กลูกค้า (เมฆขอ 27 พ.ย.) — ติดที่แชท (เพจ + ลูกค้า) · ค้นหาในรายการแชทด้วย #แท็ก ─────
  S.allTags = [];
  function loadAllTags() { Auth.rpc('chat_tags_all').then(r => { S.allTags = r || []; }).catch(() => {}); }
  function renderTags() {
    const bar = $('tagBar'); if (!S.thread) { bar.innerHTML = ''; return; }
    const tags = S.thread.thread.tags || [];
    bar.innerHTML = `<span class="tg-l">แท็ก <span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>แท็กลูกค้า</b><br>ติดป้ายให้ลูกค้าคนนี้ (ในเพจนี้) เช่น #สนใจแต่ยังไม่ซื้อ · #VIP · #ส่งของแล้ว — ทุกคนที่ใช้หน้าแชทเห็นเหมือนกัน<br>ค้นหา: พิมพ์ # ตามด้วยชื่อแท็กในช่องค้นหาด้านซ้าย หรือกดแท็กในรายการแชท · ติดได้ไม่เกิน 10 แท็กต่อคน</span></span></span>
      ${tags.map((t, i) => `<span class="tg">#${esc(t)}<button type="button" data-tdel="${i}" title="เอาแท็กออก" aria-label="เอาแท็กออก">×</button></span>`).join('')}
      <span class="tg-add"><button type="button" class="lnk" id="tgAddBtn">+ เพิ่มแท็ก</button><span class="tg-in" id="tgIn" style="display:none"><input class="wh-in" id="tgTx" placeholder="#พิมพ์แท็ก แล้วกด Enter" maxlength="41" autocomplete="off"><span class="tg-sug" id="tgSug"></span></span></span>`;
  }
  async function setTags(tags) {
    const t = S.thread.thread, k = keyOf();
    try {
      const r = await Auth.rpc('chat_tags_set', { p_page: t.page_id, p_psid: t.psid, p_tags: tags });
      if (keyOf() !== k) return;
      t.tags = r || [];
      const li = S.list.find(x => x.page_id === t.page_id && x.psid === t.psid); if (li) { li.tags = t.tags; renderList(); }
      renderTags(); loadAllTags();
    } catch (e) { uiAlert('บันทึกแท็กไม่ได้', { text: e.message, tone: 'bad' }); }
  }
  (function bindTags() {
    const bar = $('tagBar');
    const sug = () => {
      const q = ($('tgTx').value || '').replace(/^[#＃\s]+/, '').trim().toLowerCase(), have = new Set((S.thread.thread.tags || []).map(x => x.toLowerCase()));
      const hits = S.allTags.filter(x => !have.has(x.tag.toLowerCase()) && (!q || x.tag.toLowerCase().includes(q))).slice(0, 8);
      $('tgSug').innerHTML = hits.map(x => `<button type="button" data-tadd="${esc(x.tag)}">#${esc(x.tag)} <small>${num(x.n)}</small></button>`).join('');
      $('tgSug').style.display = hits.length ? '' : 'none';
    };
    const add = v => { v = String(v || '').replace(/^[#＃\s]+/, '').trim(); if (!v) return; const cur = S.thread.thread.tags || []; if (cur.some(x => x.toLowerCase() === v.toLowerCase())) { renderTags(); return; } setTags([...cur, v]); };
    bar.addEventListener('click', e => {
      const d = e.target.closest('[data-tdel]'); if (d) { const cur = [...(S.thread.thread.tags || [])]; cur.splice(Number(d.dataset.tdel), 1); setTags(cur); return; }
      const a = e.target.closest('[data-tadd]'); if (a) { add(a.dataset.tadd); return; }
      if (e.target.id === 'tgAddBtn') { $('tgAddBtn').style.display = 'none'; $('tgIn').style.display = ''; $('tgTx').focus(); sug(); }
    });
    bar.addEventListener('input', e => { if (e.target.id === 'tgTx') sug(); });
    bar.addEventListener('keydown', e => {
      if (e.target.id !== 'tgTx') return;
      if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); add(e.target.value); }
      else if (e.key === 'Escape') renderTags();
    });
    bar.addEventListener('focusout', e => { if (e.target.id === 'tgTx') setTimeout(() => { if (!bar.contains(document.activeElement) && $('tgIn') && $('tgIn').style.display !== 'none' && !$('tgTx').value.trim()) renderTags(); }, 200); });
  })();

  // ───── ที่อยู่: ฐานข้อมูลไปรษณีย์ + แยกที่อยู่จากข้อความ ─────
  async function loadAddr() {
    try {
      const j = await (await fetch('th-address.json?v=2')).json();
      const byZip = {}, provs = new Set(), all = [];
      for (const [prov, ams] of j.data) { provs.add(prov); for (const [dist, subs] of ams) for (const [sub, zip] of subs) { const x = { sub, dist, prov, zip }; (byZip[zip] ||= []).push(x); all.push(x); } }
      S.addr = { byZip, provs: [...provs], all };
      if (S.thread) renderForm();
    } catch (e) { S.addr = { byZip: {}, provs: [], all: [], err: true }; if (S.thread) renderForm(); }
  }
  // แยก ชื่อ / เบอร์ / ที่อยู่ จากข้อความลูกค้า — ต้องมีเบอร์โทร + รหัสไปรษณีย์ที่มีจริง · ตำบล อำเภอ จังหวัดเลือกจากรหัสไปรษณีย์ (ตรงกับคำในข้อความ)
  const MARK = '(?:ต\\.|ตำบล|แขวง|อ\\.|อำเภอ|เขต|จ\\.|จังหวัด)';
  const ORDERW = /^(เก็บ(เงิน)?ปลายทาง|ปลายทาง|cod|โอน(แล้ว|ชำระ)?(ค่ะ|คะ|ครับ)?|ค่ะ|คะ|ครับ|สั่ง.*|โปร.*|-.*)$/i;
  const reEsc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function parseAddress(text) {
    const byZip = S.addr && S.addr.byZip; if (!byZip) return { ok: false };
    const raw = String(text || '').replace(/\r/g, '');
    const phoneM = raw.match(/(?:\+?66[\s-]?|0)\d(?:[\s-]?\d){7,8}(?!\d)/);
    if (!phoneM) return { ok: false };
    const noPhone = raw.replace(phoneM[0], ' ');
    const zips = [...noPhone.matchAll(/(^|\D)([1-9]\d{4})(?!\d)/g)].map(m => m[2]).filter(z => byZip[z]);
    if (!zips.length) return { ok: false };
    const zip = zips[zips.length - 1];
    let phone = phoneM[0].replace(/\D/g, ''); if (phone.startsWith('66')) phone = '0' + phone.slice(2);
    const flat = noPhone.replace(/\s+/g, ' '), cands = byZip[zip];
    // (2027-01-01) ตำบลต้องเจอจริงในข้อความ: คำหลัง ต./ตำบล/แขวง ก่อน ไม่มีค่อยหาชื่อตำบลหลังตัดชื่ออำเภอ จังหวัด ถนน ซอยออก · ชื่อยาวสุดที่ตรง · ไม่แน่ใจ = เว้นว่างให้แอดมินเลือก
    //   เดิมนับว่าชื่อตำบลตรงแม้คำนั้นเป็นชื่ออำเภอ / จังหวัด (เช่น ต.หอคำ อ.เมืองบึงกาฬ → ได้ตำบลบึงกาฬ)
    const mkSub = flat.match(/(?:ต\.|ตำบล|แขวง)\s*([ก-๙][ก-๙.-]*)/), dScore = c => (flat.includes(c.dist) ? 2 : 0) + (flat.includes(c.prov) ? 1 : 0);
    const longest = a => { const n = Math.max(0, ...a.map(c => c.sub.length)); return a.filter(c => c.sub.length === n); };
    let hits;
    if (mkSub) hits = longest(cands.filter(c => mkSub[1].startsWith(c.sub)));
    else if (cands.length === 1) hits = cands;
    else {
      let tx = flat.replace(/(ถนน|ถ\.|ซอย|ซ\.|หมู่บ้าน|บ้าน|คอนโด|อาคาร)\s*[^\s]+/g, ' ');
      const cut = w => { const i = tx.lastIndexOf(w); if (i >= 0) tx = tx.slice(0, i) + ' ' + tx.slice(i + w.length); };
      for (const w of new Set(cands.map(c => c.prov))) cut(w);
      for (const w of [...new Set(cands.map(c => c.dist))].sort((a, b) => b.length - a.length)) cut(w);
      const all = cands.filter(c => tx.includes(c.sub));
      hits = all.filter(c => !all.some(o => o.sub !== c.sub && o.sub.includes(c.sub)));
    }
    if (hits.length > 1 && hits.every(c => c.sub === hits[0].sub)) { const m = Math.max(...hits.map(dScore)); hits = hits.filter(c => dScore(c) === m); }   // ชื่อตำบลซ้ำในรหัสเดียวกัน → ดูอำเภอ
    const sure = hits.length === 1, best = sure ? hits[0] : [...cands].sort((a, b) => dScore(b) - dScore(a))[0];
    const clean = l => l.replace(phoneM[0], ' ').replace(new RegExp('(^|\\D)' + zip + '(?!\\d)'), '$1 ').replace(/(โทร(ศัพท์)?|เบอร์(โทร)?|tel\.?|mobile)\s*[:：.]?/gi, ' ').replace(/\s+/g, ' ').trim();
    const lines = raw.split('\n').map(clean).filter(Boolean);
    const isName = l => !/\d/.test(l) && !new RegExp('(^|\\s)' + MARK).test(l) && !/(หมู่|ซอย|ซ\.|ถนน|ถ\.|บ้านเลขที่|หมู่บ้าน|คอนโด|อาคาร|ชั้น)/.test(l) && !ORDERW.test(l) && /[ก-๙a-z]/i.test(l) && l.length <= 60
      && !(best && l.includes(best.prov) && l.length < best.prov.length + 4);
    const pref = /^(ชื่อ(ผู้รับ)?|ผู้รับ|คุณ|k\.|นาย|นาง|น\.ส\.|นางสาว|ด\.ช\.|ด\.ญ\.)/i;
    let ni = lines.findIndex(l => isName(l) && pref.test(l)); if (ni < 0) ni = lines.findIndex(isName);
    let name = '', rest;
    if (ni >= 0) { name = lines[ni]; rest = lines.filter((_, i) => i !== ni); }
    else {   // ข้อความบรรทัดเดียว (ชื่ออยู่ตรงไหนก็ได้): ชื่อ = กลุ่มคำที่ไม่มีตัวเลข ไม่ใช่คำบอกที่อยู่ / ตำบล อำเภอ จังหวัด / คำลงท้าย
      const one = lines.join(' '), tk = one.split(/\s+/).filter(Boolean);
      const KW = /^(ม\.|หมู่|ซ\.|ซอย|ถ\.|ถนน|ต\.|ตำบล|แขวง|อ\.|อำเภอ|เขต|จ\.|จังหวัด|กทม|กรุงเทพ|บ้านเลขที่|เลขที่|ที่อยู่|ส่ง|อาคาร|คอนโด|ชั้น)/;
      const BARE = /^(ม\.|หมู่|หมู่บ้าน|ซ\.|ซอย|ถ\.|ถนน|อาคาร|คอนโด)$/, END = /^(เก็บ|ปลายทาง|cod|โอน|ค่ะ|คะ|ครับ|นะ|จ้า|ด้วย)/i;
      const place = w => best && [best.sub, best.dist, best.prov].some(p => w.replace(/^(ต\.|อ\.|จ\.|แขวง|เขต|ตำบล|อำเภอ|จังหวัด)/, '') === p || w.includes(p));
      const runs = []; let cur = [], skip = false;
      tk.forEach((w, i) => {
        const bad = /\d/.test(w) || KW.test(w) || place(w) || END.test(w) || skip;
        skip = BARE.test(w);
        if (bad) { if (cur.length) runs.push(cur); cur = []; } else cur.push(i);
      });
      if (cur.length) runs.push(cur);
      const pick = runs.find(r => pref.test(tk[r[0]])) || runs.find(r => r.length <= 4);
      if (pick) { name = pick.map(i => tk[i]).join(' '); rest = [tk.filter((_, i) => !pick.includes(i) && !END.test(tk[i])).join(' ')]; } else rest = [one];
    }
    name = name.replace(/^(ชื่อ(ผู้รับ)?|ผู้รับ)\s*[:：]?\s*/, '').replace(/^(คุณ|k\.)\s*/i, '').replace(/[,，:：\-]+$/, '').trim();
    let line = rest.filter(l => !ORDERW.test(l)).join(' ');
    const cuts = [], mk = line.match(new RegExp('(^|\\s)' + MARK)); if (mk) cuts.push(mk.index + mk[1].length);
    if (best) for (const w of sure ? [best.sub, best.dist, best.prov] : [best.dist, best.prov]) { const i = line.search(new RegExp('(^|\\s)' + reEsc(w))); if (i >= 0) cuts.push(i); }
    for (const w of ['กรุงเทพฯ', 'กรุงเทพ', 'กทม']) { const i = line.indexOf(w); if (i > 0) cuts.push(i); }
    let tail = '';   // ส่วนตำบล อำเภอ จังหวัดที่ลูกค้าพิมพ์ — ถ้าระบบไม่แน่ใจ โชว์ให้แอดมินเลือกตำบลตาม
    if (cuts.length) { const at = Math.min(...cuts); tail = line.slice(at).trim(); line = line.slice(0, at); }
    line = line.replace(/^(ส่ง(ที่)?|ที่อยู่(จัดส่ง)?|บ้านเลขที่)\s*[:：]?\s*/, '').replace(/\s{2,}/g, ' ').replace(/^[\s,，-]+|[\s,，-]+$/g, '').trim();
    return { ok: true, name, phone, line, zip, sub: sure ? best.sub : '', dist: sure ? best.dist : '', prov: sure ? best.prov : '', sure, tail: sure ? '' : tail };
  }

  // ───── ฟอร์มสร้างคำสั่งซื้อ (แยกตามแชท ไม่หายเมื่อสลับไปแชทอื่น) ─────
  const keyOf = () => S.sel ? S.sel.page_id + ':' + S.sel.psid : '';
  function draft() {
    const k = keyOf();
    if (!S.drafts[k]) {
      const f = S.drafts[k] = { step: 1, lines: [], price: null, priceEdited: false, disc: 0, ship: 0, sets: [], pay: PAYS[0], payFrom: '', name: '', phone: '', line: '', sub: '', dist: '', prov: '', zip: '', note: '', autoFilledFrom: null, cust: null, done: null };
      // วิธีชำระเงินจากข้อความลูกค้าล่าสุดที่พูดถึง (เช่น "โอนค่ะ" / "เก็บปลายทาง") · แอดมินเปลี่ยนได้
      const ms = (curThread() && S.thread.messages) || [];
      for (let i = ms.length - 1; i >= 0; i--) {
        const x = ms[i]; if (x.dir !== 'in' || !x.text || x.text.length > 60) continue;
        if (/โอน|transfer/i.test(x.text)) { f.pay = PAYS[1]; f.payFrom = x.text.trim(); break; }
        if (/ปลายทาง|\bcod\b/i.test(x.text)) { f.pay = PAYS[0]; f.payFrom = x.text.trim(); break; }
      }
    }
    return S.drafts[k];
  }
  function comboKey(lines) {
    const by = {};
    for (const l of lines) by[l.parent] = (by[l.parent] || 0) + (Number(l.qty) || 0);
    return Object.keys(by).sort().map(p => p + 'x' + by[p]).join('+');
  }
  // (2026-12-22 แอดมินขอผ่านเมฆ) ราคาที่ระบบเติม: ราคาชุดใช้เฉพาะชุดที่แอดมินกดเลือก · ของนอกชุด = ราคาเต็มเสมอ แล้วแอดมินใส่ส่วนลดเอง
  //   เดิมดูทั้งตะกร้า ถ้าไปตรงกับชุดที่เคยขายก็ได้ราคาลด ไม่ตรงก็ราคาเต็ม → ราคาไม่แน่นอน
  const parts = combo => combo.split('+').map(x => x.match(/^(.*)x(\d+)$/)).filter(Boolean).map(m => [m[1], Number(m[2])]);
  function suggest(f) {
    if (!f.lines.length) return { price: 0, how: '' };
    if (WHB && chOf(f).free) return { price: 0, how: 'ช่องทางนี้ไม่นับเป็นยอดขาย ระบบใส่ยอด 0', noPrice: [], hit: null };
    const left = {}; for (const l of f.lines) left[l.parent] = (left[l.parent] || 0) + (Number(l.qty) || 0);
    let setSum = 0, nSet = 0;
    for (const k of f.sets || []) {   // ชุดที่ถูกลดจำนวน / เอาของออกจนไม่ครบ = ไม่ใช่ชุดแล้ว คิดราคาเต็ม
      const c = S.combos[k], ps = parts(k); if (!c || !ps.every(([p, q]) => left[p] >= q)) continue;
      ps.forEach(([p, q]) => { left[p] -= q; }); setSum += Number(c.price); nSet++;
    }
    let full = 0, nFull = 0; const noPrice = [];
    for (const l of [...f.lines].reverse()) {   // ของที่เพิ่มทีหลัง = นอกชุด
      const n = Math.min(left[l.parent] || 0, Number(l.qty) || 0); if (!n) continue; left[l.parent] -= n;
      const p = S.prodBy[l.sku] || S.products.find(x => x.parent === l.parent); if (p && p.gift) continue;
      nFull += n; const rsp = Number(p && p.rsp || 0); if (!rsp) noPrice.push(p ? p.name : l.sku || l.parent); full += rsp * n;
    }
    const how = nSet ? `ราคาชุด ${num(setSum)} (รวมค่าส่งแล้ว)${nFull ? ` + นอกชุดราคาเต็ม ${num(full)}` : ''}` : 'ราคาเต็มรวมทุกชิ้น';
    const hit = !nSet && S.combos[comboKey(f.lines)];   // คีย์เองแล้วตรงกับชุดที่ขายบ่อย → บอกไว้ให้กดใช้ ไม่ลดให้เอง
    return { price: setSum + full, how, noPrice: [...new Set(noPrice)], hit: hit && Number(hit.price) < setSum + full ? hit : null };
  }
  // (2027-01-01 เมฆขอ) ตำบล อำเภอ จังหวัด เลือกหรือพิมพ์เองได้ — ไม่ตรงฐานข้อมูลไปรษณีย์ = เตือนให้ตรวจ แต่บันทึกได้
  const hasRow = (sub, dist, prov, zip) => ((S.addr && S.addr.byZip[zip]) || []).some(c => c.sub === sub && c.dist === dist && c.prov === prov);
  const addrValid = f => hasRow(f.sub, f.dist, f.prov, f.zip);
  const provOk = f => !S.addr || S.addr.err || S.addr.provs.includes(f.prov);
  const addrOk = f => /^[1-9]\d{4}$/.test(f.zip) && !!f.sub && !!f.dist && !!f.prov && provOk(f);
  const rowsOf = f => S.addr ? S.addr.all.filter(c => c.sub === f.sub && c.dist === f.dist && c.prov === f.prov) : [];   // ตำบลนี้มีในฐานข้อมูล แต่ใช้รหัสอื่น
  const zipBad = f => !!S.addr && !S.addr.err && f.zip.length === 5 && !S.addr.byZip[f.zip] && !addrOk(f);
  function cleanPlace(key, v) {
    v = String(v || '').replace(/\s+/g, ' ').trim();
    if (key === 'sub') return v.replace(/^(ต\.|ตำบล|แขวง)\s*/, '');
    if (key === 'dist') return v.replace(/^(อ\.|อำเภอ|เขต)\s*/, '');
    v = v.replace(/^(จ\.|จังหวัด)\s*/, '');
    return /^(กทม\.?|ก\.ท\.ม\.?|กรุงเทพ(ฯ|มหานคร)?)$/.test(v) ? 'กรุงเทพมหานคร' : v;
  }
  function addrStat(f) {   // [สี, ข้อความ]
    if (!S.addr) return ['', 'กำลังโหลดฐานข้อมูลไปรษณีย์…'];
    if (S.addr.err) return addrOk(f) ? ['', ''] : ['no', 'โหลดฐานข้อมูลไปรษณีย์ไม่ได้ พิมพ์ตำบล อำเภอ จังหวัดเอง หรือรีเฟรชหน้า'];
    if (!f.zip && !f.sub) return ['', 'ใส่รหัสไปรษณีย์แล้วเลือกตำบล หรือพิมพ์ชื่อตำบลได้เลย'];
    if (addrValid(f)) return ['ok', '✓ ตำบล อำเภอ จังหวัด และรหัสไปรษณีย์ ตรงกันตามฐานข้อมูลไปรษณีย์'];
    if (!/^[1-9]\d{4}$/.test(f.zip)) return ['no', 'ใส่รหัสไปรษณีย์ 5 หลัก'];
    if (!f.sub && f.tail) return ['no', `ลูกค้าพิมพ์ว่า "${esc(f.tail)}" เลือกตำบลให้ตรง`];
    if (!f.sub) return ['no', S.addr.byZip[f.zip] ? 'เลือกตำบล หรือพิมพ์เอง' : 'ไม่พบรหัสไปรษณีย์นี้ในฐานข้อมูล ตรวจเลขอีกครั้ง หรือพิมพ์ชื่อตำบลเพื่อค้นหา'];
    if (!f.dist || !f.prov) return ['no', 'ใส่อำเภอและจังหวัด'];
    if (!provOk(f)) return ['no', 'ไม่พบจังหวัดนี้ ตรวจตัวสะกดอีกครั้ง'];
    const z = [...new Set(rowsOf(f).map(x => x.zip))];
    if (z.length) return ['warn', `รหัส ${esc(f.zip)} ไม่ตรงกับตำบลนี้ (ฐานข้อมูลใช้ ${esc(z.join(' / '))})<br>${z.map(x => `<button type="button" class="lnk" data-usezip="${esc(x)}">ใช้ ${esc(x)}</button>`).join(' ')} หรือถ้าลูกค้ายืนยันรหัส ${esc(f.zip)} ใช้ต่อได้`];
    return ['warn', 'ไม่พบตำบล อำเภอ จังหวัดชุดนี้ในฐานข้อมูลไปรษณีย์<br>ตรวจกับลูกค้าอีกครั้ง ถ้าถูกต้องใช้ต่อได้'];
  }
  const phoneOk = p => /^0\d{8,9}$/.test(String(p || '').replace(/\D/g, ''));
  function missing(f) {
    const m = [];
    if (f.slipBusy) m.push('รอแนบสลิปให้เสร็จ');
    if (WHB && !f.ch) m.push('ช่องทาง');
    if (WHB && f.lines.length && f.pay === PAYS[0] && !(calc(f).total > 0)) m.push('ยอดเก็บปลายทาง');
    if (!f.lines.length) m.push('สินค้า');
    if (f.lines.some(l => !l.sku)) m.push('เลือกเฉดสินค้า');
    if (f.price == null || f.price < 0) m.push('ราคาสินค้ารวม');
    if (Number(f.disc) > Number(f.price)) m.push('ส่วนลดเกินราคา');
    if (!f.name.trim()) m.push('ชื่อผู้รับ');
    if (!phoneOk(f.phone)) m.push('เบอร์โทร');
    if (!f.line.trim() || !addrOk(f)) m.push('ที่อยู่');   // (2026-12-08) รวมเป็นคำเดียว ให้ข้อความไม่ล้น · ช่องที่ขาดเป็นสีแดงในฟอร์มอยู่แล้ว
    return m;
  }

  // ───── (2026-12-22) แก้บิลที่สร้างจากหน้านี้ได้ตลอด ไม่จำกัดเวลา · แก้จากแผงขวาของแชท หรือจากเมนู "ออเดอร์จากแชท" ─────
  function billsHtml() {
    const os = (S.thread && S.thread.orders) || []; if (!os.length) return '';
    const show = S.obAll === keyOf() ? os : os.slice(0, 2);
    return `<div class="obills"><div class="ob-h">บิลที่สร้างจากหน้านี้ (${num(os.length)}) <span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>บิลที่สร้างจากหน้านี้</b><br>บิลของลูกค้าคนนี้ แก้ไขได้จนกว่าคลังส่งเข้า Flash (สถานะกำลังแพ็ค) · ระบบเก็บประวัติก่อน / หลังแก้ และชื่อคนแก้ทุกครั้ง<br>ไม่รวมบิลจากโปรแกรมเปิดบิลเดิม (เลขที่ขึ้นต้น OD) ต้องแก้ในโปรแกรมนั้น</span></span>${os.length > 2 && show.length < os.length ? '<button type="button" class="lnk" id="obMore">ดูทั้งหมด</button>' : ''}</div>${show.map(o => `<div class="ob"><span><b>${esc(o.order_no)}</b><small>${esc(fmtWhen(o.at))}</small></span><b>${num(o.total)}</b><button type="button" class="wh-btn sm" data-edit-bill="${esc(o.order_no)}">แก้ไข</button></div>`).join('')}</div>`;
  }
  async function editBill(no) {
    if (!curThread() || S.busy) return;
    const k = keyOf(), rq = S.ebRq = (S.ebRq || 0) + 1; let o;
    try { o = await Auth.rpc('chat_order_get', { p_no: no }); } catch (e) { return uiAlert('เปิดบิลไม่ได้', { text: e.message, tone: 'bad' }); }
    if (LOCK[o.wh_st]) return uiAlert('แก้ไขบิลไม่ได้', { text: LOCK[o.wh_st] });
    if (keyOf() !== k || rq !== S.ebRq || !curThread()) return;
    const old = S.drafts[k]; delete S.drafts[k]; const f = draft();
    Object.assign(f, { ch: o.sub_channel, edit: o, back: old && !old.done && !old.edit ? old : old && old.back || null, step: 1,
      lines: (o.items || []).map(x => ({ sku: x.sku, parent: x.parent, qty: Number(x.qty) })), price: Number(o.subtotal), priceEdited: true, disc: Number(o.bill_discount), ship: Number(o.shipping),
      pay: o.payment_method, payFrom: '', name: o.recipient_name || '', phone: o.phone || '', line: o.address_line || '', sub: o.subdistrict || '', dist: o.district || '', prov: o.province || '', zip: o.zipcode || '', note: o.note || '',
      slip: o.slip_path ? { path: o.slip_path } : null });
    { const ck = comboKey(f.lines), c = S.combos[ck]; if (c && Number(c.price) === f.price) f.sets = [ck]; f.priceEdited = suggest(f).price !== f.price; }   // บิลเดิมเป็นราคาชุดอยู่แล้ว = ถือว่าเลือกชุดไว้
    if (o.slip_path) fnCall('chat-slip', { action: 'view', path: o.slip_path }).then(r => { if (f.slip && f.slip.path === o.slip_path) { f.slip.url = r.url; if (S.drafts[keyOf()] === f && !f.done && f.step === 2) renderForm(); } }).catch(() => {});
    lookupSoon(f, 0); renderForm(); f.sig = WHB ? sigWh(f) : ''; $('of').scrollTop = 0;
  }
  function endEdit(f) { const k = keyOf(); if (f.back) S.drafts[k] = f.back; else delete S.drafts[k]; renderForm(); }
  async function saveBill(f) {
    if (!curThread() || f !== S.drafts[keyOf()] || missing(f).length || S.busy) return;
    const t = S.thread.thread, c = calc(f), o = f.edit;
    if (!(await uiConfirm('บันทึกการแก้ไขบิล ' + o.order_no, { text: `${c.itemsTx}\nยอดเดิม ${num(o.total)} → ยอดใหม่ ${num(c.total)} (${f.pay})\nส่งถึง ${f.name} ${f.phone} · ${f.line} ${f.sub} ${f.dist} ${f.prov} ${f.zip}`, ok: 'บันทึก', tone: 'pri' }))) return;
    if (S.busy) return;
    S.busy = true; $('btnCreate').disabled = true; $('btnCreate').textContent = 'กำลังบันทึก…';
    try {
      f.done = await Auth.rpc('chat_order_update', { p_no: o.order_no, p: Object.assign(billBody(f), { edited_at: o.edited_at }, WHB ? { sub_channel: f.ch } : {}) });
      f.done.edited = true;
      if (WHB) tell('created', { no: o.order_no }); else openThread(t.page_id, t.psid, true);
    } catch (e) { uiAlert('บันทึกไม่ได้', { text: e.message, tone: 'bad' }); }
    finally { S.busy = false; if (curThread()) renderForm(); if (f.done) $('of').scrollTop = 0; }
  }
  const billBody = f => ({ items: f.lines.map(l => ({ sku: l.sku, qty: l.qty })),
    subtotal: f.price, bill_discount: f.disc || 0, shipping: f.ship || 0, suggested_price: suggest(f).price,
    payment_method: f.pay, recipient_name: f.name.trim(), phone: f.phone.replace(/\D/g, ''), address_line: f.line.trim(),
    subdistrict: f.sub, district: f.dist, province: f.prov, zipcode: f.zip, note: f.note,
    slip_path: f.pay === PAYS[1] && f.slip ? f.slip.path : null });

  // (2027-01-02) บิลที่สร้างจากคลัง: ช่องทาง = เพจขาย หรือกลุ่มที่ไม่นับเป็นยอดขาย (เคลม / รีวิว / Modern Trade ฯลฯ ยอด 0)
  const ME = ADM ? 'พนักงานขาย' : 'ผู้สร้างบิล';
  const chOf = f => (S.wh && S.wh.channels || []).find(x => x.v === f.ch) || {};
  const isZero = (f, c) => WHB && f.lines.length > 0 && !(c.total > 0);
  function chHtml(f) {
    const L = S.wh ? S.wh.channels : [], it = x => `<button type="button" class="ui-dd-item" data-ch="${esc(x.v)}" aria-selected="${x.v === f.ch}">${esc(x.label)}</button>`;
    return `<div class="wb-ch"><div class="fld"><label>ช่องทาง <span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>ช่องทาง</b>${ADM ? '<br><b>LINE</b> นับเป็นยอดขายกลุ่ม Facebook ตามชื่อช่องทางเดิม' : ''}<br><b>เพจขาย</b> นับเป็นยอดขาย Facebook ของเพจนั้น<br><b>ไม่นับเป็นยอดขาย</b> ระบบใส่ยอด 0 ให้ ใส่ยอดเองได้เมื่อมีการเก็บเงิน · ตัดสต็อกตามปกติ</span></span></label><div class="ui-dd" id="chDd"><button type="button" class="ui-dd-btn"><span>${esc(chOf(f).label || 'เลือกช่องทาง')}</span></button><div class="ui-dd-menu">${ADM ? `<div class="ui-dd-h">LINE</div>${L.filter(x => x.grp === 'line').map(it).join('')}` : ''}<div class="ui-dd-h">เพจขาย</div>${L.filter(x => !x.free && x.grp !== 'line').map(it).join('')}<div class="ui-dd-h">ไม่นับเป็นยอดขาย</div>${L.filter(x => x.free).map(it).join('')}</div></div></div>
      <div class="fld"><label>${ME}</label><div class="wb-me">${esc(f.edit ? f.edit.sales_admin || '' : S.wh && S.wh.me || '')}</div></div></div>`;
  }
  function pickCh(f, v) {
    const was = !!chOf(f).free; f.ch = v; const now = !!chOf(f).free;
    if (!was && now) { f.sale = { pay: f.pay, price: f.price, priceEdited: f.priceEdited, disc: f.disc, ship: f.ship, sets: f.sets }; Object.assign(f, { pay: PAYS[1], priceEdited: false, disc: 0, ship: 0, sets: [] }); }   // ไม่นับยอดขาย = ยอด 0 ทั้งบิล
    else if (was && !now) { Object.assign(f, f.sale || { pay: PAYS[0], priceEdited: false }); f.sale = null; }   // กลับเป็นเพจขาย = ราคา / การชำระเงินที่ใส่ไว้เดิม
    renderForm();
  }
  // ค่าที่ใช้ซ้ำในฟอร์ม (คำนวณใหม่ทุกครั้งที่ข้อมูลเปลี่ยน ไม่แก้ค่าในฟอร์ม)
  function calc(f) {
    const total = Number(f.price || 0) - Number(f.disc || 0) + Number(f.ship || 0);
    const s1 = f.lines.length && !f.lines.some(l => !l.sku), s3 = !!(f.name.trim() && phoneOk(f.phone) && f.line.trim() && addrOk(f));
    const itemsTx = f.lines.map(l => (S.prodBy[l.sku]?.name || S.parentName[l.parent] || l.parent) + ' ×' + l.qty + (S.prodBy[l.sku]?.gift ? ' (แถม)' : '')).join(' · ');
    return { total, s1, s3, itemsTx, sg: suggest(f) };
  }
  // หัวขั้นตอน (ไม่มีช่องกรอก → เปลี่ยนทั้งก้อนได้โดยไม่ทำให้ช่องที่กำลังพิมพ์หลุด)
  function headHtml(f, n, c) {
    const done = (n === 1 && c.s1) || (n === 2 && c.s1) || (n === 3 && c.s3);
    const H = {
      1: ['ตะกร้า', f.lines.length ? c.itemsTx : 'ค้นหาสินค้าแล้วกดใส่ตะกร้า', f.step !== 1 && f.lines.length ? `<span class="amt">${num(f.price)}</span><span class="ed">แก้</span>` : ''],
      2: ['การชำระเงิน', isZero(f, c) ? 'ไม่มียอดที่ต้องชำระ' : f.pay + (f.pay === PAYS[0] ? ' · ยอดเก็บ ' + num(c.total) : f.slip ? ' · แนบสลิปแล้ว' : ' · ยังไม่แนบสลิป'), f.step !== 2 ? '<span class="ed">แก้</span>' : ''],
      3: ['ที่อยู่จัดส่ง', c.s3 ? `${f.name} · ${f.sub} ${f.dist} ${f.prov} ${f.zip}` : f.autoFilledFrom ? 'ระบบแยกให้แล้ว ตรวจอีกครั้ง' : 'ชื่อ เบอร์ ที่อยู่ผู้รับ', f.step !== 3 && c.s3 ? '<span class="ed">แก้</span>' : ''],
      4: WHB && !f.edit ? ['ตรวจแล้วสร้าง', `${ADM ? 'สถานะบิล ' : 'บิลเข้าแท็บ'}${f.pay === PAYS[1] && !isZero(f, c) ? 'รอตรวจสลิป' : 'รอจัดส่ง'}หลังกดสร้าง`, ''] : f.edit ? ['ตรวจแล้วบันทึก', WHB ? `เลขที่ วันที่สั่ง ${ME} คงเดิม` : 'เลขที่ วันที่สั่ง พนักงานขาย คงเดิม', ''] : ['ตรวจแล้วสร้าง', 'เพจ · พนักงานขาย · Ads ระบบใส่ให้เอง', ''],
    }[n];
    return `<div class="stp-h${f.step === n ? ' open' : done ? ' done' : ''}" data-step="${n}"><i>${n}</i><div><b>${H[0]}</b><small>${esc(H[1])}</small></div>${H[2]}</div>`;
  }
  const hintHtml = (f, c) => !f.lines.length ? '' : (f.priceEdited ? `${f.edit && Number(f.price) === Number(f.edit.subtotal) ? 'ราคาเดิมในบิล' : 'แก้ราคาเอง'} · ระบบคิดได้ ${num(c.sg.price)} (${esc(c.sg.how)}) · <button type="button" class="lnk" id="priceReset">ใช้ราคาระบบ</button>` : esc(c.sg.how))
    + (c.sg.hit && Number(c.sg.hit.price) !== Number(f.price) ? `<br>ตรงกับชุดที่ขายบ่อย ราคา ${num(c.sg.hit.price)} · <button type="button" class="lnk" id="useSet">ใช้ราคาชุด</button>` : '')
    + (f.priceNote ? `<br><span class="no">${esc(f.priceNote)}</span>` : '')
    + (c.sg.noPrice && c.sg.noPrice.length ? `<br><span class="no">ไม่มีราคาเต็มในระบบ ใส่ราคาเอง: ${esc(c.sg.noPrice.join(', '))}</span>` : '');
  const payNoteHtml = (f, c) => isZero(f, c) ? 'ยอดบิล 0 ไม่ต้องเก็บเงินและไม่ต้องตรวจสลิป' : WHB && f.pay === PAYS[1] ? `ลูกค้าโอนก่อนส่ง · ${ADM ? 'คลังตรวจสลิปก่อนจัดส่ง' : 'บิลจะเข้าแท็บรอตรวจสลิปก่อน'}` : (f.pay === PAYS[0] ? `ขนส่งเก็บเงินปลายทาง <b>${num(c.total)}</b> (เท่ากับรวมทั้งสิ้น)` : 'ลูกค้าโอนก่อนส่ง · ตรวจสลิปในแชทก่อนกดสร้าง') + (f.payFrom ? `<br>ระบบเลือกให้จากข้อความลูกค้า "${esc(f.payFrom)}"` : '');
  const phStatHtml = f => f.phone ? (phoneOk(f.phone) ? '<span class="ok">✓ ถูกต้อง</span>' : '<span class="no">ต้องเป็น 9–10 หลัก ขึ้นต้นด้วย 0</span>') : '';
  const custHtml = f => f.cust ? (f.cust.orders ? `ลูกค้าเก่า · เคยสั่ง ${num(f.cust.orders)} ครั้ง (ล่าสุด ${esc(f.cust.last_date || '')})` : 'เบอร์นี้ยังไม่เคยสั่งซื้อ') : phoneOk(f.phone) ? 'กำลังเช็คประวัติลูกค้า…' : '';
  const oldAddrHtml = f => f.cust && f.cust.addresses && f.cust.addresses.length ? `<div class="chk">ที่อยู่เดิมของเบอร์นี้ (กดเพื่อใช้)</div><div class="oldaddr">${f.cust.addresses.map((a, i) => `<button type="button" data-oa="${i}">${esc(a.name)} · ${esc(a.line)} ${esc(a.sub)} ${esc(a.dist)} ${esc(a.prov)} ${esc(a.zip)}</button>`).join('')}</div>` : '';
  function s4Html(f, c) {
    const t = S.thread.thread, ad = S.thread.ad;
    if (WHB) return `<div class="kv"><span>ช่องทาง</span><b>${esc(chOf(f).label || '—')}</b></div><div class="kv"><span>${ME}</span><b>${esc(f.edit ? f.edit.sales_admin || '' : S.wh.me)}</b></div><div class="kv"><span>สินค้า</span><b>${esc(f.lines.length ? c.itemsTx : '—')}</b></div>
      <div class="kv"><span>${isZero(f, c) ? 'ยอดบิล' : f.pay === PAYS[0] ? 'ยอดเก็บปลายทาง' : 'ยอดโอน'}</span><b>${num(c.total)}</b></div>${f.pay === PAYS[1] && !isZero(f, c) ? `<div class="kv"><span>สลิป</span><b>${f.slip ? 'แนบแล้ว' : 'ยังไม่แนบ'}</b></div>` : ''}${f.edit ? '' : `<div class="kv"><span>${ADM ? 'สถานะบิล' : 'บิลเข้าแท็บ'}</span><b>${f.pay === PAYS[1] && !isZero(f, c) ? 'รอตรวจสลิป' : 'รอจัดส่ง'}</b></div>`}`;
    return `<div class="kv"><span>เพจ</span><b title="${esc(t.sub_channel || '')}">${esc(pgName(t.page_id) || t.sub_channel || '')}</b></div>
      <div class="kv"><span>พนักงานขาย</span><b>${esc(f.edit ? f.edit.sales_admin || '' : (S.perm && (S.perm.name || S.perm.email)) || '')}</b></div>
      <div class="kv"><span>ชื่อเฟซลูกค้า</span><b>${esc(t.name || '—')}</b></div>
      <div class="kv"><span>มาจาก Ads</span><b>${ad ? esc((ad.title || ad.ad_id) + (ad.product ? ' · ' + ad.product : '')) : 'ไม่ได้มาจาก Ads'}</b></div>
      <div class="kv"><span>สินค้า</span><b>${esc(f.lines.length ? c.itemsTx : '—')}</b></div>
      <div class="kv"><span>${f.pay === PAYS[0] ? 'ยอดเก็บปลายทาง' : 'ยอดโอน'}</span><b>${num(c.total)}</b></div>${f.pay === PAYS[1] ? `<div class="kv"><span>สลิป</span><b>${f.slip ? 'แนบแล้ว' : 'ยังไม่แนบ'}</b></div>` : ''}`;
  }

  // สลิปโอนเงิน: เลือกรูปที่ลูกค้าส่งในแชท หรืออัปโหลดจากเครื่อง → เก็บสำเนาไว้ในระบบ (Edge Function chat-slip · ลิงก์รูปของ Facebook หมดอายุเองได้)
  function slipHtml(f) {
    if (f.slipBusy) return '<div class="slip"><div class="slip-h">สลิปโอนเงิน</div><div class="chk">กำลังแนบสลิป…</div></div>';
    if (f.slip) return `<div class="slip"><div class="slip-h">สลิปโอนเงิน</div><div class="slip-sel"><button type="button" class="slip-img" id="slipView" title="กดดูรูปเต็ม"><img src="${esc(f.slip.src || f.slip.url || '')}" alt="สลิปที่แนบ"></button><div>✓ แนบแล้ว · <button type="button" class="lnk" id="slipView2">ดูรูปเต็ม</button> · <button type="button" class="lnk" id="slipDel">เอาออก</button></div></div></div>`;
    const imgs = [];
    for (const m of [...((S.thread && S.thread.messages) || [])].reverse()) { if (m.dir !== 'in') continue; (m.att || []).forEach((a, i) => { if (a.type === 'image' && a.url && imgs.length < 6) imgs.push({ id: m.id, i, url: a.url, at: m.at }); }); }
    return `<div class="slip"><div class="slip-h">สลิปโอนเงิน <small>(ถ้ามี)</small> <span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>แนบสลิป</b><br>${WHB ? 'เลือกรูปจากเครื่อง' : 'กดรูปที่ลูกค้าส่งในแชทนี้ (ใหม่สุดอยู่ซ้าย) หรืออัปโหลดรูปจากเครื่อง'} (jpg / png / webp ไม่เกิน 5 MB)<br>${WHB ? 'ระบบเก็บไว้กับคำสั่งซื้อ และแสดงในแท็บรอตรวจสลิป' : 'ระบบเก็บสำเนาไว้กับคำสั่งซื้อ ดูย้อนหลังได้ที่ "ออเดอร์จากแชท" (รูปในแชท Facebook หมดอายุเองได้)'}</span></span></div>
      ${imgs.length ? `<div class="slip-pick">${imgs.map(x => `<button type="button" data-slipmsg="${x.id}" data-idx="${x.i}" data-src="${esc(x.url)}" title="รูปจากลูกค้า ${esc(fmtWhen(x.at))}"><img src="${esc(x.url)}" alt="" loading="lazy"></button>`).join('')}</div>` : WHB ? '' : '<div class="chk">ลูกค้ายังไม่ได้ส่งรูปในแชทนี้</div>'}
      <label class="wh-btn sm slip-up">อัปโหลดจากเครื่อง<input type="file" id="slipFile" accept="image/jpeg,image/png,image/webp" hidden></label></div>`;
  }
  async function attachSlip(f, body, src) {
    if (f.slipBusy) return;
    f.slipBusy = true; renderForm();
    try { const r = await fnCall('chat-slip', body); f.slip = { path: r.path, url: r.url, src }; }
    catch (e) { uiAlert('แนบสลิปไม่สำเร็จ', { text: e.message, tone: 'bad' }); }
    finally { f.slipBusy = false; if (f === S.drafts[keyOf()]) renderForm(); }
  }

  // ───── หลังสร้างคำสั่งซื้อ: สรุปเป็นช่อง ๆ + ข้อความสรุปส่งให้ลูกค้าในแชท (เมฆขอ 27 พ.ย.) ─────
  const phoneFmt = p => { const d = String(p || '').replace(/\D/g, ''); return d.length === 10 ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : d.length === 9 ? `${d.slice(0, 2)}-${d.slice(2, 5)}-${d.slice(5)}` : d; };
  const addrTx = f => { const bkk = f.prov === 'กรุงเทพมหานคร'; return `${f.line} ${bkk ? 'แขวง' : 'ต.'}${f.sub} ${bkk ? 'เขต' : 'อ.'}${f.dist} ${bkk ? '' : 'จ.'}${f.prov} ${f.zip}`.replace(/\s+/g, ' ').trim(); };
  const lineName = l => (S.prodBy[l.sku] && S.prodBy[l.sku].name) || S.parentName[l.parent] || l.name || l.sku || l.parent;
  function summaryText(f) {
    const d = f.done, total = Number(f.price || 0) - Number(f.disc || 0) + Number(f.ship || 0), cod = f.pay === PAYS[0];
    const L = [`📦 สรุปคำสั่งซื้อ${d.edited ? ' (แก้ไข)' : ''} ${d.order_no}`, '━━━━━━━━━━━━━━', '🛍️ รายการสินค้า'];
    for (const l of f.lines) L.push(`• ${lineName(l)} × ${l.qty}${l.gift || (S.prodBy[l.sku] && S.prodBy[l.sku].gift) ? ' (ของแถม)' : ''}`);
    if (!total) L.push('', '✅ ไม่มีค่าใช้จ่าย');   // ส่งเคลม / รีวิว
    else L.push('', `💰 ราคาสินค้า ${num(f.price)} บาท`);
    if (total && Number(f.disc) > 0) L.push(`🎟️ ส่วนลด −${num(f.disc)} บาท`);
    if (total) L.push(`🚚 ค่าส่ง ${Number(f.ship) > 0 ? num(f.ship) + ' บาท' : 'ฟรี'}`, `✅ ยอดรวม ${num(total)} บาท`, '',
      cod ? `💵 ชำระเงิน: เก็บเงินปลายทาง ${num(total)} บาท` : `💳 ชำระเงิน: โอนเงิน${f.slip ? ' (ได้รับสลิปแล้ว)' : ''}`);
    L.push('━━━━━━━━━━━━━━', '📍 ที่อยู่จัดส่ง', `คุณ${f.name.replace(/^คุณ\s*/, '')}`, `โทร ${phoneFmt(f.phone)}`, addrTx(f));
    L.push('', total ? 'ขอบคุณที่สั่งซื้อกับ Deesay นะคะ 🙏' : 'ขอบคุณค่ะ 🙏', 'หากข้อมูลไม่ถูกต้อง แจ้งแอดมินได้เลยค่ะ');
    return L.join('\n');
  }
  function doneWh(f) {
    const c = calc(f), slip = f.done.wh_st ? f.done.wh_st === 'slip' : f.pay === PAYS[1] && c.total > 0, row = (k, v) => `<div class="rc-r"><span>${k}</span><b>${v}</b></div>`;
    return `<div class="rc"><div class="rc-h"><span class="rc-ok">✓</span><div><b>${f.edit ? 'บันทึกการแก้ไขแล้ว' : 'สร้างคำสั่งซื้อแล้ว'}</b><small>${ADM ? 'สถานะ ' : 'อยู่ในแท็บ'}${slip ? 'รอตรวจสลิป' : 'รอจัดส่ง'}</small></div></div>
      ${row('เลขที่', esc(f.done.order_no))}${row('ช่องทาง', esc(chOf(f).label))}${row('ยอดรวม', `<span class="rc-big">${num(c.total)}</span>`)}${c.total > 0 ? row('ชำระเงิน', esc(f.pay === PAYS[0] ? 'เก็บเงินปลายทาง' : 'โอนเงิน' + (f.slip ? ' · แนบสลิปแล้ว' : ' · ยังไม่แนบสลิป'))) : ''}
      ${row('สินค้า', f.lines.map(l => `${esc(lineName(l))} ×${l.qty}`).join('<br>'))}${row('ผู้รับ', `${esc(f.name)}<br><span class="rc-sub">${esc(phoneFmt(f.phone))}</span>`)}${row('ที่อยู่', esc(addrTx(f)))}</div>${ADM ? `
      <div class="rc-msg"><div class="rc-mh">ข้อความสรุปส่งให้ลูกค้า<button type="button" class="wh-btn sm pri" id="sumCopy" style="margin-left:auto">คัดลอกข้อความ</button></div><div class="rc-pre">${esc(summaryText(f))}</div></div>` : ''}
      <div class="rc-foot"><button type="button" class="wh-btn" id="whDone">ปิด</button><button type="button" class="wh-btn${ADM ? '' : ' pri'}" id="newOrd">${f.edit ? 'สร้างบิลใหม่' : 'สร้างบิลถัดไป'}</button></div>`;
  }
  function doneHtml(f) {
    if (WHB) return doneWh(f);
    const d = f.done, total = Number(f.price || 0) - Number(f.disc || 0) + Number(f.ship || 0), w = S.thread ? winOf(S.thread.thread, S.thread.ad) : { open: false };
    const row = (k, v) => `<div class="rc-r"><span>${k}</span><b>${v}</b></div>`;
    return `<div class="rc">
      <div class="rc-h"><span class="rc-ok">✓</span><div><b>${d.edited ? 'แก้ไขบิลแล้ว' : 'สร้างคำสั่งซื้อแล้ว'}</b><small>บันทึกที่ "ออเดอร์จากแชท" · ยังไม่เข้ายอดขายและ Warehouse</small></div></div>
      ${row('เลขที่', esc(d.order_no))}
      ${row('ยอดรวม', `<span class="rc-big">${num(total)}</span>`)}
      ${row('ชำระเงิน', esc(f.pay === PAYS[0] ? 'เก็บเงินปลายทาง' : 'โอนเงิน' + (f.slip ? ' · แนบสลิปแล้ว' : ' · ยังไม่แนบสลิป')))}
      ${row('สินค้า', f.lines.map(l => `${esc(lineName(l))} ×${l.qty}`).join('<br>'))}
      ${row('ผู้รับ', `${esc(f.name)}<br><span class="rc-sub">${esc(phoneFmt(f.phone))}</span>`)}
      ${row('ที่อยู่', esc(addrTx(f)))}
      ${row('พนักงานขาย', esc(f.edit ? f.edit.sales_admin || '' : (S.perm && (S.perm.name || S.perm.email)) || ''))}
    </div>
    <div class="rc-msg">
      <div class="rc-mh">ข้อความสรุปส่งให้ลูกค้า <span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>ส่งสรุปคำสั่งซื้อ</b><br>ส่งข้อความนี้เข้าแชทลูกค้าในนามเพจ (เหมือนตอบแชทปกติ · ต้องอยู่ในเวลาที่ Meta ให้ตอบ) · กด "แก้ก่อนส่ง" แล้วพิมพ์แก้ในกล่องนี้ได้เลย · แก้แค่ข้อความที่ส่งให้ลูกค้า ข้อมูลในบิลไม่เปลี่ยนตาม</span></span>${f.sumEditing ? `<span class="rc-cnt" id="sumCnt">${sumMsg(f).length} / 2000</span>` : f.sumText != null ? '<span class="rc-cnt">แก้ข้อความแล้ว</span>' : ''}</div>
      ${f.sumEditing ? `<textarea class="rc-pre rc-ta" id="sumTa" data-keep-bg maxlength="2000" spellcheck="false">${esc(sumMsg(f))}</textarea>` : `<div class="rc-pre">${esc(sumMsg(f))}</div>`}
      ${f.sumSent ? `<div class="rc-sent">✓ ส่งสรุปให้ลูกค้าแล้ว ${esc(f.sumSent)}</div>` : ''}
      <div class="rc-btns"><button type="button" class="wh-btn${f.sumSent ? '' : ' pri'}" id="sumSend" ${!w.open || f.sumBusy || !sumMsg(f).trim() ? 'disabled' : ''}>${f.sumBusy ? 'กำลังส่ง…' : f.sumSent ? 'ส่งอีกครั้ง' : 'ส่งสรุปให้ลูกค้า'}</button>${f.sumEditing ? '<button type="button" class="wh-btn" id="sumReset">ใช้ข้อความเดิม</button>' : '<button type="button" class="wh-btn" id="sumEdit">แก้ก่อนส่ง</button>'}</div>
      ${!w.open ? '<div class="chk no">เกินเวลาที่ Meta ให้ตอบจากระบบแล้ว — คัดลอกข้อความไปส่งใน Business Suite</div>' : ''}
    </div>
    <div class="rc-foot"><button type="button" class="lnk" id="goOrders">ดูใน "ออเดอร์จากแชท"</button><button type="button" class="wh-btn" id="edAgain">แก้ไขบิลนี้</button><button type="button" class="wh-btn" id="newOrd">เปิดบิลใหม่ให้ลูกค้าคนนี้</button></div>`;
  }
  // (2026-11-27) ข้อความสรุปที่จะส่ง = ข้อความที่แก้ในกล่อง (ถ้าแก้) ไม่งั้นใช้สรุปจากบิล
  const sumMsg = f => f.sumText != null ? f.sumText : summaryText(f);
  const growTa = ta => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 2 + 'px'; };
  async function sendSummary(f) {
    if (f.sumBusy || !S.thread) return;
    const { page_id, psid } = S.thread.thread, k = keyOf();
    if (f.sumSent && !(await uiConfirm('ส่งสรุปอีกครั้ง', { text: 'ส่งสรุปคำสั่งซื้อนี้ให้ลูกค้าไปแล้ว ต้องการส่งซ้ำไหม', ok: 'ส่งอีกครั้ง' }))) return;
    f.sumBusy = true; renderForm();
    try {
      const text = sumMsg(f).trim();
      if (!text) return;
      if (S.sendQ.some(x => x.k === k && x.fail)) throw new Error('มีข้อความก่อนหน้าที่ยังไม่ได้ส่งในแชทนี้ กด "ส่งใหม่" หรือ "ลบ" ก่อน');
      const j = { id: ++jobSeq, k, page_id, psid, name: S.thread.thread.name, text, img: null, qi: [], fail: '', quiet: true };   // เข้าคิวเดียวกับข้อความตอบ ลำดับไม่สลับ
      S.sendQ.push(j); drawPending(true); await runSendQ(k);
      if (S.sendQ.includes(j)) { const m = j.fail; S.sendQ = S.sendQ.filter(x => x !== j); if (keyOf() === k) drawPending(false); throw new Error(m || 'ส่งไม่สำเร็จ'); }
      f.sumSent = fmtT(new Date()); f.sumEditing = false;
      if (S.sel && S.sel.psid === psid) { S.lastMsgId = null; openThread(page_id, psid, true); }
      loadList(true, true);
    } catch (e) { uiAlert('ส่งสรุปไม่สำเร็จ', { text: e.message, tone: 'bad' }); }
    finally { f.sumBusy = false; if (keyOf() === k) renderForm(); }
  }

  function renderForm() {
    const of = $('of');
    if (!curThread() || (WHB && !S.wh)) return;
    const f = draft(), ad = S.thread.ad;
    if (f.price == null || !f.priceEdited) f.price = suggest(f).price;
    f.sys = suggest(f).price; f.sysQty = qtyOf(f);
    // ที่อยู่ในแชทล่าสุด → กรอกให้เองถ้าฟอร์มยังว่าง
    if (S.found && S.found.length && !f.name && !f.phone && !f.line && !f.zip) { applyAddress(S.found[S.found.length - 1].a, false); return; }
    const c = calc(f);
    const adParents = (ad && ad.parent_skus) || [];
    const combos = adParents.length ? S.comboList.filter(x => adParents.some(p => x.combo.split('+').some(y => y.replace(/x\d+$/, '') === p))).slice(0, 3) : [];
    const comboName = x => x.split('+').map(y => { const m = y.match(/^(.*)x(\d+)$/); return m ? `${S.parentName[m[1]] || m[1]} ${m[2]}` : y; }).join(' + ');
    let h = '';
    // ① ตะกร้า
    h += f.edit ? `<div class="ed-bar"><div><b>กำลังแก้บิล ${esc(f.edit.order_no)}</b><small>${esc(fmtWhen(f.edit.created_at))} · ${esc(f.edit.sales_admin || '')}${f.edit.edited_at ? ` · แก้ล่าสุด ${esc(fmtWhen(f.edit.edited_at))} โดย ${esc(f.edit.edited_by || '')}` : ''}</small>${f.edit.tracking_no ? '<small class="warn">บิลนี้มีเลขพัสดุแล้ว ถ้าของออกไปแล้วต้องแจ้งคลังด้วย</small>' : ''}</div><button type="button" class="wh-btn sm" id="edCancel">เลิกแก้</button></div>` : WHB ? '' : billsHtml();
    if (WHB) h += chHtml(f);
    h += headHtml(f, 1, c);
    h += `<div class="stp-b${f.step === 1 ? ' on' : ''}">
      <div class="srchw"><input class="wh-in srch" id="pQ" placeholder="ค้นหาสินค้า: ชื่อ / รหัส / เฉด" autocomplete="off"><div class="dd-list" id="pList"></div></div>
      ${combos.length ? `<div class="sug">ชุดที่ขายบ่อย <span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>ชุดที่ขายบ่อย</b><br>ชุดสินค้าบน Facebook ที่มีสินค้าของ Ads นี้ เรียงตามจำนวนออเดอร์ 30 วันล่าสุด (ไม่รวมตัวแทน / Modern Trade) · กดแล้วใส่ตะกร้าทั้งชุดในราคาชุด · ของที่เพิ่มนอกชุดคิดราคาเต็ม</span></span> · <b>${esc(ad.product || '')}</b> (สินค้าใน Ads นี้)</div>
        <div class="qs">${combos.map(x => `<button type="button" data-combo="${esc(x.combo)}"><span>${esc(comboName(x.combo))}</span><b>${num(x.price)}</b></button>`).join('')}</div>` : ''}
      <div class="bk">${f.lines.length ? f.lines.map((l, i) => {
        const p = S.prodBy[l.sku], kids = shadesOf(l.parent);
        return `<div class="bl"><div class="bn"><b title="${esc(p ? p.name : '')}">${esc(p ? p.name : (S.parentName[l.parent] || l.parent))}</b>
          <small>${l.sku ? `${p && p.gift ? '<i class="gift">ของแถม</i> ' : ''}${p && p.status === 'Discontinued' ? '<i class="old">เลิกผลิต</i> ' : ''}${esc(l.sku)} · ${p && p.stock != null ? 'คงเหลือ ' + num(p.stock) : 'ไม่มีข้อมูลสต็อก'}` : `<span class="no">เลือกเฉด:</span> ${kids.map(k => `<button type="button" class="lnk" data-shade="${i}" data-sku="${esc(k.sku)}"${k.stock != null && k.stock <= 0 ? ' disabled title="หมด"' : ''}>${esc(k.name.replace(k.pname, '').trim() || k.sku)}</button>`).join(' · ')}`}</small></div>
          <div class="stq"><button type="button" data-q="${i}" data-d="-1" aria-label="ลดจำนวน">−</button><input data-qi="${i}" value="${l.qty}" inputmode="numeric" aria-label="จำนวน"><button type="button" data-q="${i}" data-d="1" aria-label="เพิ่มจำนวน">+</button></div>
          <button type="button" class="rm" data-rm="${i}" title="เอาออก" aria-label="เอาออก">×</button></div>`;
      }).join('') : '<div class="empty">ยังไม่มีสินค้าในตะกร้า</div>'}</div>
      <div class="tot">
        <div class="rw"><span>ราคาสินค้ารวม <span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>ราคาสินค้ารวม (ยอดรวมสินค้า)</b><br><b>กดปุ่มชุดที่ขายบ่อย</b> = ราคาที่ชุดนั้นขายบ่อยที่สุดบน Facebook 30 วันล่าสุด (ไม่รวมตัวแทน / Modern Trade) เป็นยอดที่ลูกค้าจ่ายจริง <b>รวม</b>ค่าส่ง และหักส่วนลดแล้ว ไม่ต้องใส่ค่าส่งซ้ำ<br><b>สินค้าที่เพิ่มนอกชุด</b> = ราคาเต็มทุกชิ้น (ของแถม = 0) ระบบไม่ลดให้เอง · จะลดให้ลูกค้าใส่ที่ส่วนลดท้ายบิล<br>แอดมินแก้ราคาเองได้เสมอ<br>รวมทั้งสิ้น = ราคาสินค้ารวม − ส่วนลดท้ายบิล + ค่าส่ง (สูตรเดียวกับไฟล์ออเดอร์ Facebook)</span></span></span><input class="wh-in big" id="fPrice" inputmode="decimal" value="${f.lines.length ? f.price : ''}"></div>
        <div class="hint${f.priceEdited ? ' ed' : ''}" id="pHint">${hintHtml(f, c)}</div>
        <div class="rw"><span>ส่วนลดท้ายบิล <span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>ส่วนลดท้ายบิล</b><br>ส่วนลดทั้งบิล หักจากราคาสินค้ารวม ใส่เป็นจำนวนเงิน</span></span></span><input class="wh-in" id="fDisc" inputmode="decimal" value="${f.disc || 0}"></div>
        <div class="rw"><span>ค่าส่ง</span><input class="wh-in" id="fShip" inputmode="decimal" value="${f.ship || 0}"></div>
        <div class="rw sum"><span>รวมทั้งสิ้น</span><span id="fTotal">${num(c.total)}</span></div>
      </div>
      <div style="text-align:right;margin-top:8px"><button type="button" class="wh-btn" data-go="2">ต่อไป</button></div>
    </div>`;
    // ② การชำระเงิน
    h += headHtml(f, 2, c);
    h += `<div class="stp-b${f.step === 2 ? ' on' : ''}">
      <div class="seg">${PAYS.map(p => `<button type="button" data-pay="${esc(p)}" class="${f.pay === p ? 'on' : ''}">${p === PAYS[1] ? 'โอนเงิน' : p}</button>`).join('')}</div>
      <div class="pay-note" id="payNote">${payNoteHtml(f, c)}</div>
      ${f.pay === PAYS[1] && !isZero(f, c) ? slipHtml(f) : ''}
      <div style="text-align:right;margin-top:8px"><button type="button" class="wh-btn" data-go="3">ต่อไป</button></div>
    </div>`;
    // ③ ที่อยู่จัดส่ง
    const st = addrStat(f);
    h += headHtml(f, 3, c);
    h += `<div class="stp-b${f.step === 3 ? ' on' : ''}">
      ${f.autoFilledFrom ? `<div class="found">📍 กรอกจากข้อความลูกค้า ${esc(f.autoFilledFrom)} · ตรวจอีกครั้งก่อนสร้าง</div>` : ''}
      <button type="button" class="lnk" id="pasteTg">${f.pasteOpen ? '▾' : '▸'} วางข้อความที่อยู่เอง</button>
      <div class="pastebox${f.pasteOpen ? ' on' : ''}" style="margin-top:6px"><textarea class="wh-in" id="pasteTx" placeholder="วางชื่อ เบอร์ ที่อยู่ ที่ลูกค้าพิมพ์มา"></textarea><div style="text-align:right;margin-top:4px"><button type="button" class="wh-btn" id="pasteGo">แยกที่อยู่</button></div></div>
      <div style="height:6px"></div>
      <div id="oldAddr">${oldAddrHtml(f)}</div>
      <div class="fld"><label for="fName">ชื่อผู้รับ</label><input class="wh-in" id="fName" value="${esc(f.name)}" autocomplete="off"></div>
      <div class="fld"><label for="fPhone">เบอร์โทร <span id="phStat">${phStatHtml(f)}</span></label><input class="wh-in${f.phone && !phoneOk(f.phone) ? ' bad' : ''}" id="fPhone" value="${esc(f.phone)}" inputmode="tel" autocomplete="off"></div>
      <div class="fld"><label for="fLine">บ้านเลขที่ / หมู่ / ซอย / ถนน</label><input class="wh-in" id="fLine" value="${esc(f.line)}" autocomplete="off"></div>
      <div class="g2">
        <div class="fld"><label for="fZip">รหัสไปรษณีย์</label><input class="wh-in${zipBad(f) ? ' bad' : ''}" id="fZip" value="${esc(f.zip)}" inputmode="numeric" maxlength="5" autocomplete="off"></div>
        <div class="fld"><label for="fSub">ตำบล / แขวง</label><div class="ui-dd sub-dd" id="subDd"><input class="wh-in" id="fSub" value="${esc(f.sub)}" placeholder="เลือก / พิมพ์เอง" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="subMenu"><div class="ui-dd-menu" id="subMenu" role="listbox"></div></div></div>
        <div class="fld"><label for="fDist">อำเภอ / เขต</label><input class="wh-in" id="fDist" value="${esc(f.dist)}" autocomplete="off"></div>
        <div class="fld"><label for="fProv">จังหวัด</label><input class="wh-in${f.prov && !provOk(f) ? ' bad' : ''}" id="fProv" value="${esc(f.prov)}" autocomplete="off"></div>
      </div>
      <div class="chk ${st[0]}" id="addrStat">${st[1]}</div>
      <div class="chk" id="custLine">${custHtml(f)}</div>
      <div class="fld"><label for="fNote">หมายเหตุถึงคลัง / ขนส่ง (ถ้ามี)</label><input class="wh-in" id="fNote" value="${esc(f.note)}" placeholder="เช่น โทรก่อนส่ง" autocomplete="off"></div>
      <div style="text-align:right;margin-top:4px"><button type="button" class="wh-btn" data-go="4">ต่อไป</button></div>
    </div>`;
    // ④ ตรวจแล้วสร้าง
    h += headHtml(f, 4, c);
    h += `<div class="stp-b${f.step === 4 ? ' on' : ''}" id="s4">${s4Html(f, c)}</div>`;
    if (f.done) h = doneHtml(f);
    of.innerHTML = h;
    $('ofF').style.display = f.done ? 'none' : '';
    syncFoot(f);
    bindForm(f);
  }

  // แถบล่าง (ปุ่มสร้าง / สิ่งที่ยังขาด / เตือนบิลซ้ำ) + ป้ายลูกค้าเก่า-ใหม่
  function syncFoot(f) {
    const cust = $('custChip'), n = (S.thread.orders || []).length;
    if (f.cust) { cust.style.display = ''; cust.className = 'chip-new' + (f.cust.orders ? ' old' : ''); cust.textContent = f.cust.orders ? `ลูกค้าเก่า · ${num(f.cust.orders)} ครั้ง` : 'ลูกค้าใหม่'; }
    else { cust.style.display = n ? '' : 'none'; cust.className = 'chip-new old'; cust.textContent = `สร้างจากหน้านี้แล้ว ${n} ครั้ง`; }
    const bills = S.thread.bills || [];
    $('ofBill').style.display = bills.length && !f.done && !f.edit ? '' : 'none';
    $('ofBill').textContent = bills.length ? `แชทนี้เปิดบิลแล้ว ${bills.join(', ')} (สรุปคำสั่งซื้อในแชท) · ตรวจก่อนสร้างซ้ำ` : '';
    const miss = missing(f);
    $('btnCreate').disabled = !!miss.length || S.busy;
    if (!S.busy) $('btnCreate').textContent = f.edit ? 'บันทึกการแก้ไข' : 'สร้างคำสั่งซื้อ';
    $('ofT').textContent = f.edit ? 'แก้ไขบิล' : 'สร้างคำสั่งซื้อ';
    $('ofMiss').className = miss.length ? 'no' : ''; $('ofMiss').textContent = miss.length ? 'ยังขาด: ' + miss.join(' · ') : ''; $('ofMiss').title = $('ofMiss').textContent;
  }
  // อัปเดตเฉพาะส่วนที่แสดงผล ไม่สร้างช่องกรอกใหม่ (ช่องที่กำลังพิมพ์ / Tab ไปช่องถัดไป ไม่หลุด)
  function syncForm(f) {
    if (!S.thread || f.done || f !== S.drafts[keyOf()]) return;
    const c = calc(f), of = $('of');
    for (let n = 1; n <= 4; n++) { const el = of.querySelector(`.stp-h[data-step="${n}"]`); if (!el) continue; const tmp = document.createElement('div'); tmp.innerHTML = headHtml(f, n, c); if (tmp.firstChild.outerHTML !== el.outerHTML) el.replaceWith(tmp.firstChild); }   // ไม่เปลี่ยน = ไม่วาดใหม่ การกดที่ค้างอยู่ไม่หลุด
    const set = (id, html) => { const el = $(id); if (el && el.innerHTML !== html) el.innerHTML = html; };
    if ($('fTotal')) $('fTotal').textContent = num(c.total);
    if ($('pHint')) { set('pHint', hintHtml(f, c)); $('pHint').classList.toggle('ed', !!f.priceEdited); }
    set('payNote', payNoteHtml(f, c)); set('phStat', phStatHtml(f)); set('custLine', custHtml(f)); { const st = addrStat(f); set('addrStat', st[1]); if ($('addrStat')) $('addrStat').className = 'chk ' + st[0]; } set('oldAddr', oldAddrHtml(f)); set('s4', s4Html(f, c));
    if ($('fPhone')) $('fPhone').classList.toggle('bad', !!f.phone && !phoneOk(f.phone));
    if ($('fProv')) { $('fProv').classList.toggle('bad', !!f.prov && !provOk(f)); $('fZip').classList.toggle('bad', zipBad(f)); }
    syncFoot(f);
  }

  // ช่องตำบล: กดแล้วขึ้นตำบลของรหัสไปรษณีย์ที่ใส่ · พิมพ์ = ค้นทั้งประเทศ · ไม่มีในรายการก็ใช้ชื่อที่พิมพ์ได้
  const SUB_MAX = 8;
  function bindSub(f, fill) {
    const inp = $('fSub'), box = $('subDd'), menu = $('subMenu'); if (!inp) return;
    let rows = [], at = -1, all = false, last = '';
    const close = () => { box.classList.remove('is-open'); inp.setAttribute('aria-expanded', 'false'); at = -1; };
    const mark = () => menu.querySelectorAll('.ui-dd-item[data-i]').forEach(b => b.classList.toggle('at', Number(b.dataset.i) === at));
    const draw = q => {
      if (!S.addr) return; last = q;
      const inZip = S.addr.byZip[f.zip] || [], hit = x => !q || x.sub.includes(q);
      const a = inZip.filter(hit), near = inZip.length ? inZip[0].prov : '';
      const b = q.length >= 2 ? S.addr.all.filter(x => x.zip !== f.zip && x.sub.includes(q)).sort((x, y) => (y.sub === q) - (x.sub === q) || (y.prov === near) - (x.prov === near) || y.sub.startsWith(q) - x.sub.startsWith(q)) : [];
      const n = all ? a.length : Math.min(a.length, SUB_MAX); rows = [...a.slice(0, n), ...b.slice(0, a.length ? 5 : SUB_MAX)];
      const it = (x, i) => `<button type="button" class="ui-dd-item" role="option" tabindex="-1" data-i="${i}" aria-selected="${x.sub === f.sub && x.dist === f.dist && x.zip === f.zip}"><span>${esc(x.sub)}<small>${esc(x.dist)} · ${esc(x.prov)}${x.zip !== f.zip ? ' · ' + esc(x.zip) : ''}</small></span></button>`;
      let h = '';
      if (a.length) h += `<div class="ui-dd-h">รหัส ${esc(f.zip)}${q ? '' : ` (${num(a.length)} ตำบล)`}</div>` + rows.slice(0, n).map(it).join('') + (n < a.length ? `<button type="button" class="ui-dd-item more" tabindex="-1" data-all="1">ดูทั้งหมด ${num(a.length)} ตำบล</button>` : '');
      if (rows.length > n) h += `<div class="ui-dd-h">${f.zip ? 'รหัสไปรษณีย์อื่น' : 'ตำบลที่ตรงกับคำค้น'}</div>` + rows.slice(n).map((x, i) => it(x, n + i)).join('') + (b.length > rows.length - n ? `<div class="ui-dd-h">มีอีก ${num(b.length - rows.length + n)} ตำบล พิมพ์ชื่อเพิ่มเพื่อค้นหา</div>` : '');
      if (!rows.length) h = `<div class="ui-dd-h">${q ? 'ไม่มีในฐานข้อมูล ใช้ชื่อที่พิมพ์ได้ แล้วใส่อำเภอ จังหวัดเอง' : 'พิมพ์ชื่อตำบลเพื่อค้นหา'}</div>`;
      menu.innerHTML = h; if (at >= rows.length) at = -1; mark();
      document.querySelectorAll('.ui-dd.is-open').forEach(x => x !== box && x.classList.remove('is-open'));
      box.classList.add('is-open'); inp.setAttribute('aria-expanded', 'true');
      const of = $('of'), over = menu.getBoundingClientRect().bottom + 8 - of.getBoundingClientRect().bottom;   // รายการยาวเกินแผง → เลื่อนแผงให้เห็นรายการ
      if (over > 0) of.scrollTop += Math.min(over, Math.max(0, inp.getBoundingClientRect().top - of.getBoundingClientRect().top - 32));
    };
    const pick = x => { Object.assign(f, { sub: x.sub, dist: x.dist, prov: x.prov, zipFill: false }); if (!/^\d{5}$/.test(f.zip)) f.zip = x.zip; fill(); close(); syncForm(f); };   // มีรหัสอยู่แล้ว = ไม่เปลี่ยนให้เอง (บอกใต้ช่อง)
    inp.onfocus = inp.onclick = () => { if (!box.classList.contains('is-open')) { all = false; draw(''); } };
    inp.oninput = () => {
      const q = cleanPlace('sub', inp.value); if (q === f.sub) return;
      if (f.dist || f.prov) { f.dist = ''; f.prov = ''; $('fDist').value = ''; $('fProv').value = ''; }   // อำเภอ จังหวัดของตำบลเดิม ไม่ค้างไปกับตำบลใหม่
      f.sub = q; f.zipFill = false; at = -1; all = false;
      draw(q); syncForm(f);
    };
    inp.onblur = () => {   // พิมพ์ชื่อตำบลครบแล้วไปช่องอื่น → เติมอำเภอ จังหวัดให้ ถ้ามีที่เดียว
      close(); const was = f.dist + f.prov + f.zip;
      if (f.sub && !f.dist && !f.prov && S.addr) {
        let c = (S.addr.byZip[f.zip] || []).filter(x => x.sub === f.sub); if (!c.length) c = S.addr.all.filter(x => x.sub === f.sub);
        if (c.length && c.every(x => x.dist === c[0].dist && x.prov === c[0].prov)) { Object.assign(f, { dist: c[0].dist, prov: c[0].prov }); if (!f.zip && c.length === 1) f.zip = c[0].zip; }
      }
      fill(); if (f.dist + f.prov + f.zip !== was) setTimeout(() => syncForm(f), 250);   // รอให้การกดที่ทำให้ออกจากช่องนี้เสร็จก่อน ไม่งั้นหัวขั้นตอนถูกวาดใหม่แล้วปุ่มไม่ติด
    };
    inp.onkeydown = e => {
      const open = box.classList.contains('is-open');
      if (e.key === 'Escape' && open) { e.stopPropagation(); close(); }
      else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && open && rows.length) { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length; mark(); }
      else if (e.key === 'Enter' && !e.isComposing && open && at >= 0) { e.preventDefault(); pick(rows[at]); }
      else if (e.key === 'Enter' || e.key === 'Tab') close();
    };
    menu.onmousedown = e => e.preventDefault();   // กดในรายการแล้วช่องไม่หลุดโฟกัส
    menu.onclick = e => { e.stopPropagation(); if (e.target.closest('[data-all]')) { all = true; draw(last); return; } const b = e.target.closest('[data-i]'); if (b) pick(rows[b.dataset.i]); };
  }

  function bindForm(f) {
    const of = $('of');
    if (f.done && ADM) $('sumCopy').onclick = e => copySum(e.currentTarget, f);
    if (f.done && WHB) { const nx = () => nextWh(f); $('newOrd').onclick = nx; $('whDone').onclick = () => { nx(); tell('close'); }; return; }
    if (f.done) {
      $('newOrd').onclick = () => endEdit(f);   // แก้บิลเสร็จ = กลับไปบิลใหม่ที่กรอกค้างไว้ (ถ้ามี)
      $('goOrders').onclick = () => setView('orders');
      $('edAgain').onclick = () => editBill(f.done.order_no);
      $('sumSend').onclick = () => sendSummary(f);
      if ($('sumEdit')) $('sumEdit').onclick = () => { f.sumEditing = true; f.sumText = sumMsg(f); renderForm(); const ta = $('sumTa'); ta.focus(); ta.setSelectionRange(0, 0); };
      if ($('sumReset')) $('sumReset').onclick = () => { f.sumEditing = false; f.sumText = null; renderForm(); };
      const ta = $('sumTa');
      if (ta) {   // แก้ในกล่อง: กล่องยืดตามข้อความ (ไม่มีแถบเลื่อน) · พิมพ์แล้วไม่วาดใหม่ทั้งแผง เคอร์เซอร์ไม่หลุด
        growTa(ta);
        ta.oninput = () => { f.sumText = ta.value; growTa(ta); $('sumCnt').textContent = `${ta.value.length} / 2000`; $('sumSend').disabled = !winOf(S.thread.thread, S.thread.ad).open || f.sumBusy || !ta.value.trim(); };
      }
      return;
    }
    of.onclick = e => {
      const ci = e.target.closest('[data-ch]'); if (ci) { pickCh(f, ci.dataset.ch); return; }
      if (e.target.closest('#chDd .ui-dd-btn')) { $('chDd').classList.toggle('is-open'); return; }
      const sh = e.target.closest('.stp-h'); if (sh) { f.step = Number(sh.dataset.step); renderForm(); return; }
      const go = e.target.closest('[data-go]'); if (go) { f.step = Number(go.dataset.go); renderForm(); return; }
      const cb = e.target.closest('[data-combo]'); if (cb) { addCombo(f, cb.dataset.combo); return; }
      const q = e.target.closest('[data-q]'); if (q) { const l = f.lines[q.dataset.q]; l.qty = Math.max(1, Math.min(999, l.qty + Number(q.dataset.d))); afterLines(f); return; }
      const rm = e.target.closest('[data-rm]'); if (rm) { f.lines.splice(Number(rm.dataset.rm), 1); afterLines(f); return; }
      const shd = e.target.closest('[data-shade]'); if (shd) { if (shd.disabled) return; pickShade(f, Number(shd.dataset.shade), shd.dataset.sku); mergeLines(f); afterLines(f); return; }
      const pay = e.target.closest('[data-pay]'); if (pay) { f.pay = pay.dataset.pay; f.payFrom = ''; renderForm(); return; }
      const oa = e.target.closest('[data-oa]'); if (oa) { const a = f.cust.addresses[oa.dataset.oa]; Object.assign(f, { name: a.name, line: a.line, sub: a.sub, dist: a.dist, prov: a.prov, zip: a.zip }); renderForm(); return; }
      const sp0 = e.target.closest('[data-slipmsg]'); if (sp0) { attachSlip(f, { action: 'from_chat', msg_id: Number(sp0.dataset.slipmsg), idx: Number(sp0.dataset.idx) }, sp0.dataset.src); return; }
      if (e.target.closest('#slipView, #slipView2')) { if (f.slip) showImg(f.slip.url || f.slip.src); return; }
      if (e.target.closest('#slipDel')) { f.slip = null; renderForm(); return; }
      if (e.target.id === 'priceReset') { f.priceEdited = false; f.price = suggest(f).price; renderForm(); return; }
      if (e.target.id === 'useSet') { f.sets = [comboKey(f.lines)]; f.priceEdited = false; f.price = suggest(f).price; renderForm(); return; }
      if (e.target.id === 'pasteTg') { f.pasteOpen = !f.pasteOpen; renderForm(); return; }
      if (e.target.id === 'pasteGo') { const a = parseAddress($('pasteTx').value); if (a.ok) { applyAddress(a, true, 'ที่วางเอง'); } else uiAlert('แยกที่อยู่ไม่ได้', { text: 'ต้องมีเบอร์โทรและรหัสไปรษณีย์ 5 หลักในข้อความ' }); return; }
    };
    const num0 = v => { const n = Number(String(v).replace(/[^\d.]/g, '')); return isFinite(n) ? n : 0; };
    const pr = $('fPrice'); if (pr) pr.oninput = () => { f.price = num0(pr.value); f.priceEdited = !!f.lines.length; f.priceNote = ''; syncForm(f); };
    const ds = $('fDisc'); if (ds) ds.oninput = () => { f.disc = num0(ds.value); syncForm(f); };
    const sp = $('fShip'); if (sp) sp.oninput = () => { f.ship = num0(sp.value); syncForm(f); };
    of.querySelectorAll('input[data-qi]').forEach(inp => inp.onchange = () => { const l = f.lines[inp.dataset.qi]; l.qty = Math.max(1, Math.min(999, Math.round(num0(inp.value)) || 1)); afterLines(f); });
    const bindTx = (id, key) => { const el = $(id); if (!el) return; el.oninput = () => { f[key] = el.value; if (key === 'phone') lookupSoon(f); syncForm(f); }; };
    bindTx('fName', 'name'); bindTx('fPhone', 'phone'); bindTx('fLine', 'line'); bindTx('fNote', 'note');
    // Enter = ไปช่องถัดไป (กรอกด้วยคีย์บอร์ดได้ตลอด)
    const order = ['fName', 'fPhone', 'fLine', 'fZip', 'fSub', 'fDist', 'fProv', 'fNote'];
    order.forEach((id, i) => { const el = $(id); if (el) el.addEventListener('keydown', e => { if (e.key === 'Enter' && !(id === 'fSub' && $('subMenu').querySelector('.at') && $('subDd').classList.contains('is-open'))) { e.preventDefault(); const nx = $(order[i + 1]); if (nx) nx.focus(); } }); });
    const z = $('fZip'); if (z) z.oninput = () => {
      if (addrValid(f)) f.zipFill = true;   // ตำบลเดิมตรงกับรหัสเดิม → เปลี่ยนรหัสแล้วต้องเลือกใหม่ · ตำบลที่แอดมินเลือกข้ามรหัส / พิมพ์เอง → คงไว้
      f.zip = z.value.replace(/\D/g, '').slice(0, 5); if (z.value !== f.zip) z.value = f.zip;
      if (f.zip.length === 5 || !f.zip) {
        const c = (S.addr && S.addr.byZip[f.zip]) || [], same = c.filter(x => x.sub === f.sub);
        const pick = same.find(x => x.dist === f.dist) || (same.length === 1 ? same[0] : c.length === 1 && (f.zipFill || !f.sub) ? c[0] : null);
        if (pick) Object.assign(f, { sub: pick.sub, dist: pick.dist, prov: pick.prov });
        else if (f.zipFill) Object.assign(f, { sub: '', dist: '', prov: '' });
        f.zipFill = false; fillPlace();
      }
      syncForm(f);
    };
    const fillPlace = () => { [['fSub', 'sub'], ['fDist', 'dist'], ['fProv', 'prov'], ['fZip', 'zip']].forEach(([id, k]) => { const el = $(id); if (el && el.value !== f[k]) el.value = f[k]; }); };
    for (const [id, k] of [['fDist', 'dist'], ['fProv', 'prov']]) { const el = $(id); if (el) { el.oninput = () => { f[k] = cleanPlace(k, el.value); f.zipFill = false; syncForm(f); }; el.onchange = fillPlace; } }
    const st = $('addrStat'); if (st) st.onclick = e => { const b = e.target.closest('[data-usezip]'); if (b) { f.zip = b.dataset.usezip; fillPlace(); syncForm(f); } };
    bindSub(f, fillPlace);
    const sf = $('slipFile'); if (sf) sf.onchange = () => {
      const file = sf.files && sf.files[0]; sf.value = ''; if (!file) return;
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { uiAlert('แนบสลิปไม่ได้', { text: 'รับเฉพาะรูป jpg / png / webp', tone: 'bad' }); return; }
      if (file.size > 5 * 1024 * 1024) { uiAlert('แนบสลิปไม่ได้', { text: 'รูปใหญ่เกิน 5 MB', tone: 'bad' }); return; }
      const rd = new FileReader(); rd.onload = () => attachSlip(f, { action: 'upload', data: rd.result }, rd.result); rd.readAsDataURL(file);
    };
    bindSearch(f);
    $('btnCreate').onclick = () => f.edit ? saveBill(f) : createOrder(f);
    of.querySelectorAll('[data-edit-bill]').forEach(b => { b.onclick = () => editBill(b.dataset.editBill); });
    if ($('obMore')) $('obMore').onclick = () => { S.obAll = keyOf(); renderForm(); };
    if ($('edCancel')) $('edCancel').onclick = () => { endEdit(f); if (WHB) tell('close'); };
  }

  // ───── ค้นหาสินค้า ─────
  const nrm = s => String(s || '').toLowerCase().replace(/[\s\u0e4c]+/g, '');   // ไม่สนช่องว่างและการันต์ (ลิปมาสก์ = ลิปมาส์ก)
  const ALIAS = { DSTWB: 'ลิปทวิสท์ ลิปทวิสต์ twist', DSTWBSET: 'ลิปทวิสท์ ลิปทวิสต์ twist' };   // ชื่อที่แอดมินเรียก แต่ไม่มีในชื่อสินค้า
  function bindSearch(f) {
    const q = $('pQ'), list = $('pList'); if (!q) return;
    let hits = [], idx = 0;
    const show = () => {
      const k = nrm(q.value);
      if (!k) { list.classList.remove('on'); return; }
      const rank = p => (p.stock > 0 ? 0 : 2) + (p.status === 'Discontinued' ? 1 : 0);
      hits = S.products.filter(p => nrm(p.name).includes(k) || nrm(p.pname).includes(k) || nrm(p.sku).includes(k) || nrm(ALIAS[p.parent]).includes(k)).sort((a, b) => rank(a) - rank(b) || a.sku.localeCompare(b.sku)).slice(0, 30);
      idx = hits.findIndex(p => !(p.stock <= 0)); if (idx < 0) idx = 0;
      list.innerHTML = `<div class="dl-h">พบ ${num(hits.length)} รายการ</div>` + (hits.length ? hits.map((p, i) => {
        const out = p.stock != null && p.stock <= 0;
        return `<div class="dl${i === idx ? ' on' : ''}${out ? ' out' : ''}" data-i="${i}"><div><b>${esc(p.name)}${p.gift ? '<i class="gift">ของแถม</i>' : ''}${p.status === 'Discontinued' ? '<i class="old">เลิกผลิต</i>' : ''}</b><small>${esc(p.sku)} · ${p.stock == null ? 'ไม่มีข้อมูลสต็อก' : out ? 'หมด' : 'คงเหลือ ' + num(p.stock)}</small></div><span>${num(p.rsp)}</span></div>`;
      }).join('') + '<div class="dl-f">↑ ↓ เลือก · Enter ใส่ตะกร้า · Esc ปิด</div>' : '<div class="empty" style="padding:14px">ไม่พบสินค้า</div>');
      list.classList.add('on');
    };
    const pick = i => { const p = hits[i]; if (!p || (p.stock != null && p.stock <= 0)) return; f.lines.push({ sku: p.sku, parent: p.parent, qty: 1 }); mergeLines(f); q.value = ''; list.classList.remove('on'); afterLines(f, true); };
    q.oninput = show; q.onfocus = show;
    q.onkeydown = e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!hits.length) return; idx = (idx + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; list.querySelectorAll('.dl').forEach((x, i) => x.classList.toggle('on', i === idx)); list.querySelector('.dl.on')?.scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { e.preventDefault(); pick(idx); }
      else if (e.key === 'Escape') { list.classList.remove('on'); }
    };
    list.onclick = e => { const d = e.target.closest('.dl'); if (d) pick(Number(d.dataset.i)); };
  }
  function closeSearch() { const l = $('pList'); if (l) l.classList.remove('on'); }
  function mergeLines(f) {
    const out = [];
    for (const l of f.lines) { const same = l.sku && out.find(x => x.sku === l.sku); if (same) same.qty = Math.min(999, same.qty + l.qty); else out.push(l); }
    f.lines = out;
  }
  // (2027-01-01 เมฆแจ้ง) เฉดที่เลือกได้ = ทุกเฉดของสินค้านั้น รวมตัวที่สถานะ "เลิกผลิต" แต่ยังขายอยู่ (เช่น ทวิสท์ คุชชั่น) — เดิมตัดออก ชุดที่มีสินค้ากลุ่มนี้เลยไม่มีเฉดให้เลือก · หมดสต็อก = กดไม่ได้
  const shadesOf = parent => S.products.filter(x => x.parent === parent);
  // กดเฉด 1 ครั้ง = 1 ชิ้น (ชุด 2 ชิ้นเลือกคนละสีได้) · แถวที่ยังเลือกไม่ครบอยู่ที่เดิม กดซ้ำเฉดเดิม = เพิ่มจำนวนเฉดนั้น
  function pickShade(f, i, sku) {
    const l = f.lines[i]; if (!l || l.sku) return;
    if (l.qty > 1) { l.qty--; f.lines.splice(i + 1, 0, { sku, parent: l.parent, qty: 1 }); } else l.sku = sku;
  }
  const qtyOf = f => f.lines.reduce((n, l) => n + (Number(l.qty) || 0), 0);
  function afterLines(f, focusSearch) {
    // ชุดที่ถูกเอาของออกจนไม่ครบ = เลิกเป็นชุด (เพิ่มกลับทีหลังคิดราคาเต็ม ต้องกดเลือกชุดใหม่)
    const left = {}; for (const l of f.lines) left[l.parent] = (left[l.parent] || 0) + (Number(l.qty) || 0);
    f.sets = f.sets.filter(k => { const ps = parts(k); if (!ps.every(([p, q]) => left[p] >= q)) return false; ps.forEach(([p, q]) => { left[p] -= q; }); return true; });
    const sg = suggest(f).price, d = sg - Number(f.sys || 0);
    f.priceNote = '';
    // แก้ราคาเองไว้แล้ว: เพิ่มของ = บวกราคาเต็มของชิ้นนั้น · เอาของออก = กลับไปใช้ราคาที่ระบบคิด (หักราคาเต็มออกจากราคาที่ลดไว้จะต่ำเกินจริง)
    if (f.priceEdited && qtyOf(f) >= (f.sysQty || 0)) f.price = Math.max(0, Number(f.price || 0) + d);
    else { if (f.priceEdited && f.lines.length) f.priceNote = `เอาสินค้าออก ระบบคิดราคาใหม่ให้ (เดิม ${num(f.price)}) ตรวจราคาอีกครั้ง`; f.price = sg; f.priceEdited = false; }
    if (!f.lines.length) { f.sets = []; f.price = 0; }
    renderForm(); if (focusSearch) setTimeout(() => $('pQ')?.focus(), 0); }
  function addCombo(f, combo) {
    for (const part of combo.split('+')) {
      const m = part.match(/^(.*)x(\d+)$/); if (!m) continue;
      const kids = shadesOf(m[1]);
      const only = kids.length === 1 ? kids[0].sku : null;
      f.lines.push({ sku: only, parent: m[1], qty: Number(m[2]) });
    }
    f.sets.push(combo); mergeLines(f); afterLines(f);
  }

  function applyAddress(a, rerender, from) {
    const f = draft();
    Object.assign(f, { name: a.name || f.name, phone: a.phone || f.phone, line: a.line || f.line, zip: a.zip || f.zip, sub: a.sub, dist: a.dist, prov: a.prov, tail: a.tail || '', zipFill: false });
    f.autoFilledFrom = from || 'ในแชท'; f.pasteOpen = false;
    if (f.step < 3 && rerender) f.step = 3;
    lookupSoon(f, 0);
    renderForm();
  }
  function lookupSoon(f, delay) {
    clearTimeout(f._lkT);
    const ph0 = String(f.phone || '').replace(/\D/g, '');
    if (f.cust && f.cust._ph === ph0) return;   // เบอร์เดิม ไม่ต้องเช็คซ้ำ
    f.cust = null;
    if (!phoneOk(f.phone)) return;
    const ph = f.phone.replace(/\D/g, '');
    f._lkT = setTimeout(async () => {
      try { const r = await Auth.rpc('chat_customer_lookup', { p_phone: ph }); if (f.phone.replace(/\D/g, '') === ph) { f.cust = Object.assign(r || {}, { _ph: ph }); syncForm(f); } } catch (e) {}
    }, delay == null ? 700 : delay);
  }

  async function createOrder(f) {
    if (!curThread() || f !== S.drafts[keyOf()]) return;   // (2026-11-30) กันกดสร้างออเดอร์ของแชทเก่าระหว่างสลับแชท
    const miss = missing(f); if (miss.length || S.busy) return;
    const t = S.thread.thread, total = Number(f.price) - Number(f.disc || 0) + Number(f.ship || 0);
    const ok = await uiConfirm('สร้างคำสั่งซื้อ', { text: `${WHB ? chOf(f).label : t.name || ''} · ${comboKey(f.lines)} · รวม ${num(total)}${WHB && !(total > 0) ? '' : ` (${f.pay})`}\nส่งถึง ${f.name} ${f.phone} · ${f.line} ${f.sub} ${f.dist} ${f.prov} ${f.zip}`, ok: 'สร้าง', tone: 'pri' });
    if (!ok) return;
    S.busy = true; $('btnCreate').disabled = true; $('btnCreate').textContent = 'กำลังบันทึก…';
    try {
      const r = await Auth.rpc('chat_order_create', { p: Object.assign(WHB ? { [ADM ? 'adm' : 'wh']: true, sub_channel: f.ch } : { page_id: t.page_id, psid: t.psid }, billBody(f)) });
      f.done = r;
      if (WHB) tell('created', { no: r.order_no }); else openThread(t.page_id, t.psid, true);
    } catch (e) { uiAlert('บันทึกไม่ได้', { text: e.message }); }
    finally { S.busy = false; renderForm(); if (f.done) $('of').scrollTop = 0; }
  }

  // ───── (2026-12-03) คีย์ลัด: พิมพ์ / ในช่องพิมพ์ → เลือกข้อความ + รูปที่ตั้งไว้ ─────
  let qrAt = 0;   // คีย์ลัดที่คนอื่นเพิ่งตั้ง → โหลดใหม่เมื่อเกิน 1 นาที
  function loadQuick() { qrAt = Date.now(); return Auth.rpc('chat_quick_list').then(r => { S.qr = r || []; }).catch(() => {}); }
  let qrSel = 0, qrList = [];
  function qrClose() { const p = $('qrPop'); if (p) p.classList.remove('on'); qrList = []; }
  function qrDraw() {
    const p = $('qrPop');
    p.innerHTML = `<div class="qh">คีย์ลัด · ↑ ↓ เลือก · Enter ใช้ · Esc ปิด</div>` + (qrList.length ? qrList.map((q, i) => `<div class="qi${i === qrSel ? ' on' : ''}" data-qi="${i}"><b>/${esc(q.keyword)}</b><span>${esc(q.body || '(รูปอย่างเดียว)')}</span>${q.n_img ? `<small style="color:var(--text3);flex:none">รูป ${q.n_img}</small>` : ''}</div>`).join('')
      : `<div class="qe">${S.qr.length ? 'ไม่พบคีย์ลัดที่ตรงกัน' : 'ยังไม่มีคีย์ลัด — กดปุ่ม ⚡ ข้างช่องพิมพ์เพื่อตั้ง'}</div>`);
    p.classList.add('on');
    const on = p.querySelector('.qi.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  }
  async function qrUse(q) {
    const tx = $('cmpTx'), k = keyOf(); if (!q || !k) return;
    tx.value = q.body || ''; S.cmp[k] = tx.value; delete S.qrImgs[k];
    qrClose(); syncComposer(false); tx.focus(); tx.setSelectionRange(tx.value.length, tx.value.length);
    if (q.n_img) {   // รูปดึงตอนเลือกใช้ (รายการคีย์ลัดไม่ส่งรูปมา — โหลดเร็ว)
      try { const full = await Auth.rpc('chat_quick_get', { p_id: q.id }); if (keyOf() === k && full) { S.qrImgs[k] = (full.images || []).slice(0, 3); syncComposer(false); } }
      catch (e) { uiAlert('โหลดรูปของคีย์ลัดไม่ได้', { text: e.message, tone: 'bad' }); }
    }
  }
  (function bindQuick() {
    const tx = $('cmpTx');
    tx.addEventListener('input', () => {
      const m = !S.noteMode && tx.value.match(/^\/(\S*)$/);
      if (!m) { qrClose(); return; }
      const w = m[1].toLowerCase();
      if (Date.now() - qrAt > 60000) { loadQuick().then(() => { if ($('qrPop').classList.contains('on') || /^\/\S*$/.test(tx.value)) tx.dispatchEvent(new Event('input')); }); }
      qrList = S.qr.filter(q => q.keyword.includes(w)).sort((a, b) => (b.keyword.startsWith(w) ? 1 : 0) - (a.keyword.startsWith(w) ? 1 : 0)).slice(0, 30);
      qrSel = 0; qrDraw();
    });
    tx.addEventListener('keydown', e => {   // ทำงานก่อนตัวส่งข้อความ (capture) เฉพาะตอนเปิดรายการคีย์ลัด
      if (!$('qrPop').classList.contains('on')) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopImmediatePropagation(); if (qrList.length) { qrSel = (qrSel + (e.key === 'ArrowDown' ? 1 : -1) + qrList.length) % qrList.length; qrDraw(); } }
      else if ((e.key === 'Enter' || e.key === 'Tab') && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); e.stopImmediatePropagation(); if (qrList.length) qrUse(qrList[qrSel]); }   // ไม่มีคีย์ลัดที่ตรง = ไม่ส่ง "/คำ" ไปหาลูกค้า
      else if (e.key === 'Escape') { e.stopImmediatePropagation(); qrClose(); }
    }, true);
    $('qrPop').addEventListener('mousedown', e => { const it = e.target.closest('[data-qi]'); if (it) { e.preventDefault(); qrUse(qrList[Number(it.dataset.qi)]); } });
    document.addEventListener('click', e => { if (!e.target.closest('#qrPop, #cmpTx')) qrClose(); });
  })();
  // ย่อรูปก่อนเก็บ (ด้านยาวไม่เกิน 1280 px · jpg) — รูปคีย์ลัดเก็บในฐานข้อมูล
  function shrinkImg(file) {
    return new Promise((res, rej) => {
      const rd = new FileReader();
      rd.onerror = () => rej(new Error('อ่านรูปไม่ได้'));
      rd.onload = () => { const im = new Image(); im.onerror = () => rej(new Error('อ่านรูปไม่ได้'));
        im.onload = () => { const r = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement('canvas');
          c.width = Math.round(im.width * r); c.height = Math.round(im.height * r);
          const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', 0.85)); };
        im.src = rd.result; };
      rd.readAsDataURL(file);
    });
  }
  // หน้าต่างตั้งคีย์ลัด (ทุกคนที่ใช้หน้าแชทตั้งได้ · ใช้ร่วมกันทั้งทีม)
  function openQuickManager() {
    const bg = document.createElement('div'); bg.className = 'qm-bg';
    let ed = null;   // null = รายการ · {} = ฟอร์ม
    const close = () => { bg.remove(); document.removeEventListener('keydown', onKey, true); $('cmpTx').focus(); };
    const onKey = e => { if (e.key !== 'Escape' || document.querySelector('.ui-dlg-bg')) return; e.preventDefault(); e.stopPropagation(); if (ed) { ed = null; draw(); } else close(); };   // กล่องยืนยันเปิดอยู่ = ให้กล่องนั้นจัดการเอง
    function draw() {
      if (!ed) {
        bg.innerHTML = `<div class="qm" role="dialog" aria-modal="true"><div class="qm-h">คีย์ลัด (${S.qr.length})<button type="button" data-x title="ปิด">✕</button></div><div class="qm-b">
          <div class="qm-sec" style="font-weight:400;color:var(--text3)">พิมพ์ <b>/</b> ตามด้วยคำในช่องพิมพ์ข้อความ แล้วเลือก — ข้อความและรูปจะเตรียมไว้ให้กดส่ง · ทั้งทีมใช้ชุดเดียวกัน</div>
          ${S.qr.length ? S.qr.map(q => `<div class="qm-row"><b>/${esc(q.keyword)}</b><span class="tx">${esc(q.body || '(รูปอย่างเดียว)')}</span>${q.n_img ? `<small style="color:var(--text3)">รูป ${q.n_img}</small>` : ''}<button type="button" class="wh-btn sm" data-ed="${q.id}">แก้</button><button type="button" class="wh-btn sm" data-del="${q.id}">ลบ</button></div>`).join('') : '<div class="empty" style="padding:24px 0">ยังไม่มีคีย์ลัด</div>'}
          </div><div class="qm-f"><button type="button" class="wh-btn" data-x>ปิด</button><button type="button" class="wh-btn pri" data-new>+ เพิ่มคีย์ลัด</button></div></div>`;
      } else {
        bg.innerHTML = `<div class="qm" role="dialog" aria-modal="true"><div class="qm-h">${ed.id ? 'แก้คีย์ลัด' : 'เพิ่มคีย์ลัด'}<button type="button" data-back title="กลับ">✕</button></div><div class="qm-b">
          <div class="qm-lb">คีย์ลัด (คำเดียว ไม่มีเว้นวรรค)</div><input class="wh-in" id="qmK" maxlength="30" placeholder="เช่น ราคา, โปร, ที่อยู่" value="${esc(ed.keyword || '')}">
          <div class="qm-lb">ข้อความ</div><textarea id="qmB" maxlength="2000" placeholder="ข้อความที่จะใส่ในช่องพิมพ์ (แก้ก่อนส่งได้)">${esc(ed.body || '')}</textarea>
          <div class="qm-lb">รูป (ไม่เกิน 3 รูป · ส่งก่อนข้อความ)</div>
          <div class="qm-imgs">${(ed.images || []).map((u, i) => `<div class="im"><img src="${esc(u)}" alt=""><button type="button" data-rm="${i}" title="เอาออก">×</button></div>`).join('')}${(ed.images || []).length < 3 ? '<button type="button" class="qm-add" data-addimg title="เพิ่มรูป">+</button>' : ''}</div>
          <input type="file" id="qmF" accept="image/jpeg,image/png,image/gif" hidden>
          </div><div class="qm-f"><button type="button" class="wh-btn" data-back>ยกเลิก</button><button type="button" class="wh-btn pri" data-save>บันทึก</button></div></div>`;
        const f = bg.querySelector('#qmF');
        f.onchange = async () => { const fl = f.files[0]; f.value = ''; if (!fl) return; if (!/^image\//.test(fl.type)) { uiAlert('ใช้ได้เฉพาะไฟล์รูป', { tone: 'bad' }); return; }
          keep(); try { ed.images = (ed.images || []).concat(await shrinkImg(fl)).slice(0, 3); draw(); } catch (x) { uiAlert('เพิ่มรูปไม่ได้', { text: x.message, tone: 'bad' }); } };
        setTimeout(() => bg.querySelector('#qmK').focus(), 0);
      }
    }
    const keep = () => { if (!ed) return; const k = bg.querySelector('#qmK'), b = bg.querySelector('#qmB'); if (k) ed.keyword = k.value; if (b) ed.body = b.value; };
    bg.addEventListener('mousedown', e => { if (e.target === bg) close(); });
    bg.addEventListener('click', async e => {
      const t = e.target;
      if (t.closest('[data-x]')) return close();
      if (t.closest('[data-back]')) { ed = null; return draw(); }
      if (t.closest('[data-new]')) { ed = { keyword: '', body: '', images: [] }; return draw(); }
      const eb = t.closest('[data-ed]'); if (eb) { try { const q = await Auth.rpc('chat_quick_get', { p_id: Number(eb.dataset.ed) }); ed = { ...q, images: [...(q.images || [])] }; draw(); } catch (x) { uiAlert('เปิดคีย์ลัดไม่ได้', { text: x.message, tone: 'bad' }); } return; }
      const db = t.closest('[data-del]'); if (db) { const q = S.qr.find(x => String(x.id) === db.dataset.del);
        if (!(await uiConfirm('ลบคีย์ลัด /' + q.keyword + ' ?', { text: 'ทั้งทีมจะใช้คีย์ลัดนี้ไม่ได้อีก', ok: 'ลบ', tone: 'bad' }))) return;
        try { await Auth.rpc('chat_quick_delete', { p_id: q.id }); await loadQuick(); draw(); } catch (x) { uiAlert('ลบไม่สำเร็จ', { text: x.message, tone: 'bad' }); } return; }
      if (t.closest('[data-addimg]')) { keep(); return bg.querySelector('#qmF').click(); }
      const rm = t.closest('[data-rm]'); if (rm) { keep(); ed.images.splice(Number(rm.dataset.rm), 1); return draw(); }
      const sv = t.closest('[data-save]'); if (sv) { keep(); sv.disabled = true;
        try { await Auth.rpc('chat_quick_save', { p_id: ed.id || null, p_keyword: ed.keyword, p_body: ed.body, p_images: ed.images || [] }); await loadQuick(); ed = null; draw(); toastMsg && toastMsg('บันทึกคีย์ลัดแล้ว'); }
        catch (x) { sv.disabled = false; uiAlert('บันทึกไม่สำเร็จ', { text: x.message, tone: 'bad' }); } }
    });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(bg); draw();
  }
  const toastMsg = window.toastMsg || null;

  // ───── (2026-12-03) ลากเส้นแบ่งปรับความกว้าง รายการแชท / ช่องสร้างคำสั่งซื้อ · ความสูงช่องพิมพ์ (จำต่อเครื่อง) ─────
  function bindResize() {
    const g = document.querySelector('.ch-grid'); if (!g) return;
    let W = {}; try { W = JSON.parse(localStorage.getItem('chat_cols') || '{}') || {}; } catch (e) {}
    const save = () => { try { localStorage.setItem('chat_cols', JSON.stringify(W)); } catch (e) {} };
    // (2026-12-08) ขนาดตัวอักษรทั้งหน้า (zoom ที่ .ch-main) · ความกว้างที่ลากเก็บเป็นค่าก่อนย่อ/ขยาย จึงต้องหารด้วย zoom ตอนลาก
    const zOf = () => (window.deesayZoom ? window.deesayZoom() : 1);   // ขนาดตัวอักษร: ตั้งที่ โปรไฟล์ของฉัน (เมนูฟันเฟือง)
    const MIN = { l: 220, r: 260 }, FOLD = 40;
    const apply = () => { const z = zOf(); document.documentElement.style.setProperty('--chz', z);
      const gw = g.getBoundingClientRect().width / z, side = k => W['f' + k] ? FOLD : (W[k] || 340);
      const mxOf = k => Math.max(MIN[k], gw - 28 - 380 - side(k === 'l' ? 'r' : 'l'));   // ช่องแชทกลางเหลืออย่างน้อย 380 px เสมอ
      ['l', 'r'].forEach(k => { const v = W['f' + k] ? FOLD : W[k] ? Math.min(W[k], mxOf(k)) : 0, cv = k === 'l' ? '--cl' : '--cr';
        if (v) g.style.setProperty(cv, v + 'px'); else g.style.removeProperty(cv);
        const col = k === 'l' ? g.children[0] : $('ordCard'); col.classList.toggle('folded', !!W['f' + k]);
        g.querySelector(`.ch-rs[data-rs="${k}"]`).classList.toggle('off', !!W['f' + k]); }); };
    window.addEventListener('resize', apply);
    apply();
    g.querySelectorAll('.ch-rs').forEach(h => {
      const side = h.dataset.rs, col = side === 'l' ? g.children[0] : $('ordCard');
      h.addEventListener('pointerdown', e => {
        if (W['f' + side]) return;
        e.preventDefault(); h.setPointerCapture(e.pointerId); h.classList.add('on'); document.body.classList.add('ch-rsz');
        const z = zOf(), x0 = e.clientX, w0 = col.getBoundingClientRect().width / z, other = (side === 'l' ? $('ordCard') : g.children[0]).getBoundingClientRect().width / z, max = Math.max(MIN[side], g.getBoundingClientRect().width / z - 28 - 380 - other);
        const mv = ev => { const w = Math.round(Math.max(MIN[side], Math.min(max, w0 + (side === 'l' ? 1 : -1) * (ev.clientX - x0) / z))); W[side] = w; apply(); };
        const up = () => { h.classList.remove('on'); document.body.classList.remove('ch-rsz'); h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); save(); };
        h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
      });
      h.addEventListener('dblclick', () => { delete W[side]; apply(); save(); });   // ดับเบิลคลิก = ค่าเริ่มต้น
    });
    // พับ / กาง รายการแชท และช่องสร้างคำสั่งซื้อ
    g.addEventListener('click', e => { const f = e.target.closest('[data-fold],[data-unfold]'); if (!f) return;
      const k = f.dataset.fold || f.dataset.unfold; W['f' + k] = !!f.dataset.fold; apply(); save(); });
    window.addEventListener('deesay-zoom', apply);   // เปลี่ยนขนาดตัวอักษรที่โปรไฟล์ = เห็นทันที
    const tx = $('cmpTx');
    try { const hh = Number(localStorage.getItem('chat_tx_h2')); if (hh >= 44 && hh <= 320) tx.style.height = hh + 'px'; } catch (e) {}
    tx.addEventListener('pointerup', () => { const hh = Math.round(tx.getBoundingClientRect().height / zOf()); if (hh >= 44) try { localStorage.setItem('chat_tx_h2', String(hh)); } catch (e) {} });
  }

  // ───── (2026-12-08) บรอดแคส: ส่งหาลูกค้าที่ทักมาใน 24 ชม. พร้อมกัน · ตั้งเวลาได้ (ส่งจริงโดย Edge Function fb-broadcast ทุก 1 นาที) ─────
  const BC = { page: '', tags: [], body: '', imgs: [], when: 'now', at: '', cnt: null, list: [], busy: false, timer: null };
  const BST = { scheduled: 'รอส่ง', sending: 'กำลังส่ง', done: 'ส่งเสร็จ', cancelled: 'ยกเลิก' };
  const pad2 = n => String(n).padStart(2, '0'), dtLocal = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  function openBcast() {
    if (!BC.page) BC.page = S.page || (S.pages[0] && S.pages[0].id) || '';
    renderBcForm(); bcCount(); bcLoad();
    clearInterval(BC.timer); BC.timer = setInterval(() => { if (S.view !== 'bcast') { clearInterval(BC.timer); return; } if (!document.hidden) { bcLoad(); bcCount(); } }, 15000);
  }
  function renderBcForm() {
    const box = $('bcForm'), tags = S.allTags || [];
    box.innerHTML = `
      <div><span class="lb">เพจ</span><div class="ui-dd" id="bcPage"></div></div>
      <div><span class="lb">ส่งหาลูกค้าที่มีแท็ก <small>· ไม่เลือก = ทุกคนที่ส่งได้</small></span>${tags.length ? `<div class="bc-tags" id="bcTags">${tags.slice(0, 40).map(g => { const k = g.tag || g; return `<button type="button" data-tg="${esc(k)}" class="${BC.tags.includes(k) ? 'on' : ''}">#${esc(k)}</button>`; }).join('')}</div>` : '<small style="color:var(--text3)">ยังไม่มีแท็ก</small>'}</div>
      <div class="bc-cnt" id="bcCnt">กำลังนับ…</div>
      <div><label class="lb" for="bcTx">ข้อความ <small>· พิมพ์ {ชื่อ} = ชื่อลูกค้า</small></label><textarea class="wh-in" id="bcTx" maxlength="2000" placeholder="เช่น สวัสดีค่ะ คุณ{ชื่อ} โปรส่งท้ายปี...">${esc(BC.body)}</textarea></div>
      <div><span class="lb">รูป <small>· ไม่เกิน 3 รูป ส่งก่อนข้อความ</small></span><div class="bc-imgs" id="bcImgs">${BC.imgs.map((u, i) => `<div class="im"><img src="${esc(u)}" alt=""><button type="button" data-rm="${i}" aria-label="เอารูปออก">×</button></div>`).join('')}${BC.imgs.length < 3 ? '<button type="button" class="add" id="bcAdd" title="เพิ่มรูป">+</button>' : ''}<input type="file" id="bcFile" accept="image/jpeg,image/png,image/gif" hidden></div></div>
      <div><span class="lb">เวลาส่ง</span><div class="bc-when"><span class="wh-seg" id="bcWhen"><button type="button" data-w="now" class="${BC.when === 'now' ? 'on' : ''}">ส่งทันที</button><button type="button" data-w="later" class="${BC.when === 'later' ? 'on' : ''}">ตั้งเวลา</button></span>${BC.when === 'later' ? `<input class="wh-in" type="datetime-local" id="bcAt" value="${esc(BC.at)}" min="${dtLocal(new Date())}" max="${dtLocal(new Date(Date.now() + 7 * 864e5))}">` : ''}</div></div>
      <button class="wh-btn pri" id="bcGo" style="height:40px">${BC.when === 'later' ? 'ตั้งเวลาส่ง' : 'ส่งบรอดแคส'}</button>`;
    dd($('bcPage'), S.pages.map(p => [p.id, p.name || p.label]), BC.page, v => { BC.page = v; renderBcForm(); bcCount(); }, '100%');
    const tx = $('bcTx'); tx.oninput = () => { BC.body = tx.value; };
    const tg = $('bcTags'); if (tg) tg.onclick = e => { const b = e.target.closest('[data-tg]'); if (!b) return; const k = b.dataset.tg; BC.tags = BC.tags.includes(k) ? BC.tags.filter(x => x !== k) : [...BC.tags, k]; b.classList.toggle('on'); bcCount(); };
    $('bcWhen').onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; BC.when = b.dataset.w; if (BC.when === 'later' && !BC.at) BC.at = dtLocal(new Date(Date.now() + 3600e3)); renderBcForm(); renderBcCnt(); };
    const at = $('bcAt'); if (at) at.onchange = () => { BC.at = at.value; };
    $('bcImgs').onclick = e => { const rm = e.target.closest('[data-rm]'); if (rm) { BC.imgs.splice(Number(rm.dataset.rm), 1); renderBcForm(); renderBcCnt(); return; } if (e.target.closest('#bcAdd')) $('bcFile').click(); };
    $('bcFile').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 8 * 1024 * 1024) return uiAlert('รูปใหญ่เกิน 8 MB', { tone: 'bad' }); try { BC.imgs.push(await shrinkImg(f)); renderBcForm(); renderBcCnt(); } catch (x) { uiAlert('อ่านรูปไม่ได้', { text: x.message, tone: 'bad' }); } };
    $('bcGo').onclick = bcCreate;
    renderBcCnt();
  }
  function renderBcCnt() {
    const el = $('bcCnt'); if (!el) return;
    const c = BC.cnt;
    el.innerHTML = !c ? 'กำลังนับ…' : `ส่งได้ตอนนี้ <b>${num(c.now)}</b> คน <span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>ใครได้รับบ้าง</b><br>ลูกค้าของเพจนี้ที่ทักมาใน 24 ชม. ล่าสุด${BC.tags.length ? ' และมีแท็กที่เลือก' : ''}<br><b>ไม่รวม</b> แชทที่รอตอบ ${num(c.waiting)} คน (ตอบก่อนแล้วค่อยส่ง) แชทที่ทำเครื่องหมาย แบน / สแปม และลูกค้าที่รับข้อความไม่ได้</span></span>`
      + (BC.when === 'later' ? '<br><small>ตั้งเวลาไว้ = ระบบเลือกคนที่ทักมาใน 24 ชม. ณ เวลาที่ส่งจริง จำนวนอาจต่างจากตอนนี้</small>' : '');
  }
  let bcCntSeq = 0;
  async function bcCount() {
    if (!BC.page) return; const my = ++bcCntSeq;
    try { const c = await Auth.rpc('chat_bc_count', { p_page: BC.page, p_tags: BC.tags }); if (my === bcCntSeq) { BC.cnt = c; renderBcCnt(); } }
    catch (e) { const el = $('bcCnt'); if (el) el.textContent = 'นับไม่ได้: ' + e.message; }
  }
  async function bcCreate() {
    const body = ($('bcTx').value || '').trim();
    if (!BC.page) return uiAlert('ยังไม่ได้เลือกเพจ', { tone: 'bad' });
    if (!body && !BC.imgs.length) return uiAlert('ยังไม่ได้พิมพ์ข้อความหรือใส่รูป', { tone: 'bad' });
    let at = null;
    if (BC.when === 'later') { const d = new Date(BC.at); if (!BC.at || isNaN(d)) return uiAlert('ยังไม่ได้เลือกเวลาส่ง', { tone: 'bad' }); if (d < new Date()) return uiAlert('เวลาส่งผ่านไปแล้ว', { tone: 'bad' }); at = d.toISOString(); }
    const n = BC.cnt ? BC.cnt.now : 0;
    if (BC.when === 'now' && !n) return uiAlert('ตอนนี้ยังไม่มีลูกค้าที่ส่งได้', { text: 'ส่งได้เฉพาะลูกค้าที่ทักมาใน 24 ชม. และไม่ได้รอตอบ', tone: 'bad' });
    const pg = (S.pages.find(p => p.id === BC.page) || {}).name || '';
    const ok = await uiConfirm(BC.when === 'now' ? `ส่งบรอดแคสหา ${num(n)} คน?` : 'ตั้งเวลาส่งบรอดแคส?', { text: `เพจ ${pg}${BC.tags.length ? ' · แท็ก ' + BC.tags.map(t => '#' + t).join(' ') : ''}${BC.when === 'later' ? ' · ส่ง ' + fmtWhen(at) : ''}${BC.imgs.length ? ' · รูป ' + BC.imgs.length + ' รูป' : ''} · ส่งแล้วยกเลิกข้อความที่ถึงลูกค้าแล้วไม่ได้`, ok: BC.when === 'now' ? 'ส่งเลย' : 'ตั้งเวลา' });
    if (!ok) return;
    const b = $('bcGo'); b.disabled = true;
    try {
      await Auth.rpc('chat_bc_create', { p_page: BC.page, p_body: body, p_images: BC.imgs, p_tags: BC.tags, p_at: at });
      if (BC.when === 'now') fnCall('fb-broadcast', {}).catch(() => {});   // เริ่มทันที (ถ้าไม่ทัน รอบ 1 นาทีจะส่งต่อเอง)
      BC.body = ''; BC.imgs = []; BC.when = 'now'; BC.at = ''; renderBcForm(); bcLoad(); toastMsg && toastMsg(at ? 'ตั้งเวลาส่งแล้ว' : 'เริ่มส่งแล้ว');
      setTimeout(bcLoad, 4000);
    } catch (e) { uiAlert('สร้างบรอดแคสไม่สำเร็จ', { text: e.message, tone: 'bad' }); b.disabled = false; }
  }
  async function bcLoad() {
    try {
      BC.list = await Auth.rpc('chat_bc_list') || [];
      setStatus('stBc', 'Updated ' + fmtT(new Date()));
      const box = $('bcList');
      box.innerHTML = !BC.list.length ? '<div class="empty">ยังไม่มีบรอดแคส</div>' : `<table class="or-t bc-t"><thead><tr><th>เวลาส่ง</th><th>เพจ / ข้อความ</th><th>สถานะ</th><th>ส่งแล้ว</th><th>ข้าม <span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>ข้าม</b><br>ตอนจะส่ง ลูกค้าเกิน 24 ชม. แล้ว / ทักมาใหม่รอแอดมินตอบ / บล็อกเพจ</span></span></th><th>ไม่สำเร็จ</th><th>โดย</th><th></th></tr></thead><tbody>`
        + BC.list.map(x => `<tr><td>${esc(fmtWhen(x.at))}</td><td class="bc-tx" title="${esc(x.body)}"><small>${esc(pgName(x.page_id) || '')}${x.n_img ? ' · รูป ' + x.n_img : ''}${(x.tags || []).length ? ' · ' + esc(x.tags.map(t => '#' + t).join(' ')) : ''}</small><div class="tx">${esc(x.body || '(รูปอย่างเดียว)')}</div></td>
          <td><span class="bc-st ${esc(x.status)}" title="${esc(x.err || (x.cancelled_by ? 'ยกเลิกโดย ' + x.cancelled_by : ''))}">${BST[x.status] || x.status}</span></td>
          <td>${x.status === 'scheduled' ? '—' : num(x.sent) + ' / ' + num(x.total)}</td><td>${x.status === 'scheduled' ? '—' : num(x.skipped)}</td><td>${x.status === 'scheduled' ? '—' : (x.failed ? `<b style="color:var(--bad)">${num(x.failed)}</b>` : '0')}</td>
          <td>${esc(x.by || '')}</td><td>${x.can_cancel ? `<button type="button" class="wh-btn sm" data-bcx="${x.id}">ยกเลิก</button>` : ''}</td></tr>`).join('') + '</tbody></table>';
      box.onclick = async e => { const c = e.target.closest('[data-bcx]'); if (!c) return;
        if (!(await uiConfirm('ยกเลิกบรอดแคสนี้?', { text: 'ข้อความที่ส่งถึงลูกค้าไปแล้วยกเลิกไม่ได้ · คนที่ยังไม่ได้ส่งจะไม่ได้รับ', ok: 'ยกเลิกบรอดแคส', tone: 'bad' }))) return;
        try { await Auth.rpc('chat_bc_cancel', { p_id: Number(c.dataset.bcx) }); bcLoad(); } catch (x) { uiAlert('ยกเลิกไม่สำเร็จ', { text: x.message, tone: 'bad' }); } };
    } catch (e) { setStatus('stBc', 'โหลดไม่ได้: ' + e.message, 'bad'); }
  }

  // ───── ออเดอร์จากแชท ─────
  const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  function bindOrders() {
    const t = new Date(); $('oFrom').value = isoDate(t); $('oTo').value = isoDate(t);
    try { const v = Number(localStorage.getItem('chat_page_size')); if ([50, 100, 250].includes(v)) S.oSize = v; } catch (e) {}
    const dirty = () => $('oGo').classList.add('dirty');
    $('oFrom').addEventListener('change', dirty); $('oTo').addEventListener('change', dirty);
    $('oGo').onclick = () => { if ($('oFrom').value > $('oTo').value) { uiAlert('ช่วงวันที่ไม่ถูกต้อง', { text: 'วันเริ่มต้องไม่เกินวันสุดท้าย' }); return; } S.oPage = 1; loadOrders(); };
    $('oXls').onclick = exportXls; $('oNew').onclick = () => { if (nb && !nb.hidden) hideNew(); else newBill(); };
    $('oQ').addEventListener('keydown', e => { if (e.key === 'Enter') { S.oPage = 1; loadOrders(); } });   // (2026-12-03) ค้นหาออเดอร์: Enter = ค้นหา (ทุกวันที่)
    $('oQ').addEventListener('input', () => { $('oGo').classList.add('dirty'); });
    $('oWrap').onclick = async e => {
      const cp = e.target.closest('[data-copy]'); if (cp) return copyBtn(cp);
      const sc = e.target.closest('[data-bsum]'); if (sc) { const o = S.orders.find(x => String(x.id) === sc.dataset.bsum); if (o) copySum(sc, sumOf(o)); return; }
      const be = e.target.closest('[data-bedit]'); if (be) return editFromOrders(S.orders.find(o => String(o.id) === be.dataset.bedit));
      const cx = e.target.closest('[data-bcancel]'); if (cx) return cancelBill(S.orders.find(o => String(o.id) === cx.dataset.bcancel));
      const te = e.target.closest('[data-tedit]'); if (te) return editTracking(S.orders.find(o => String(o.id) === te.dataset.tedit));
      const ts = e.target.closest('[data-tsend]'); if (ts) return sendTracking(S.orders.find(o => String(o.id) === ts.dataset.tsend));
      const b = e.target.closest('[data-slip]'); if (!b) return; try { showImg((await fnCall('chat-slip', { action: 'view', path: b.dataset.slip })).url); } catch (x) { uiAlert('เปิดสลิปไม่ได้', { text: x.message, tone: 'bad' }); } };
    $('oSt').onclick = e => { const b = e.target.closest('button[data-st]'); if (b) { S.oSt = b.dataset.st; S.oPage = 1; renderOrders(); } };
    $('oPgBtns').onclick = e => { const b = e.target.closest('button[data-p]'); if (b) { S.oPage += Number(b.dataset.p); renderOrders(); window.scrollTo(0, 0); } };
    $('oPgSize').onclick = e => { const b = e.target.closest('button[data-v]'); if (!b) return; S.oSize = Number(b.dataset.v); try { localStorage.setItem('chat_page_size', String(S.oSize)); } catch (e2) {} S.oPage = 1; renderOrders(); };
  }
  // ───── (2027-01-02) สร้างคำสั่งซื้อนอกกล่องแชท (LINE ฯลฯ): แผงขวา = ฟอร์มเดียวกัน (chat.html?for=admin) · ปิดแล้วเปิดใหม่ ข้อมูลที่กรอกค้างยังอยู่ ─────
  let nb = null, nbReady = false, nbTodo = null;
  const nbAsk = m => { nbTodo = m; if (nbReady) { nb.firstChild.contentWindow.postMessage(Object.assign({ src: 'wh-bill-do' }, m), location.origin); nbTodo = null; } };
  function newBill(no) {   // no = แก้บิลที่สร้างจากแผงนี้
    if (!nb) { nb = document.createElement('aside'); nb.className = 'or-new'; nb.setAttribute('role', 'dialog'); nb.setAttribute('aria-label', 'สร้างคำสั่งซื้อ'); nb.innerHTML = '<iframe src="chat.html?for=admin" aria-label="สร้างคำสั่งซื้อ"></iframe>'; document.body.appendChild(nb); }
    else if (!nbReady && nb.hidden) nb.firstChild.src = 'chat.html?for=admin';   // ครั้งก่อนโหลดไม่สำเร็จ = โหลดใหม่
    try { nb.firstChild.contentDocument.body.classList.toggle('light-theme', document.body.classList.contains('light-theme')); } catch (e) { /* ยังโหลดไม่เสร็จ */ }
    nb.hidden = false; nb.classList.remove('in'); void nb.offsetWidth; nb.classList.add('in'); nb.firstChild.focus(); nbAsk(no ? { type: 'edit', no } : { type: 'new' });
  }
  const hideNew = () => { if (nb) nb.hidden = true; };
  window.addEventListener('message', e => {
    if (!nb || e.origin !== location.origin || e.source !== nb.firstChild.contentWindow || !e.data || e.data.src !== 'wh-bill') return;
    if (e.data.type === 'ready') { nbReady = true; if (nbTodo) nbAsk(nbTodo); }
    if (e.data.type === 'close') { hideNew(); $('oNew').focus(); }
    if (e.data.type === 'created') {
      if (!S.orders.some(o => o.order_no === e.data.no)) {   // บิลใหม่ต้องเห็นในตารางเสมอ: ล้างคำค้น / สถานะ และให้ช่วงวันที่มีวันนี้
        const d = isoDate(new Date()); S.oSt = ''; S.oPage = 1; $('oQ').value = '';
        if (!($('oFrom').value <= d && d <= $('oTo').value)) { $('oFrom').value = d; $('oTo').value = d; for (const k of ['oFrom', 'oTo']) $(k).dispatchEvent(new Event('change', { bubbles: true })); }
      }
      loadOrders();
    }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nb && !nb.hidden && !document.querySelector('.ui-dlg-bg, .lightbox.on')) hideNew(); });
  // แก้บิลจากตาราง → เปิดแชทของลูกค้าคนนั้น แล้วเปิดบิลในแผงขวา
  async function editFromOrders(o) {
    if (!o) return;
    if (o.psid === 'admin') return newBill(o.order_no);   // บิลนอกแชท = แก้ในแผงขวาของหน้านี้
    setView('inbox'); $('v-inbox').querySelectorAll('[data-unfold="r"]').forEach(b => { if (b.offsetParent) b.click(); });
    await openThread(o.page_id, o.psid, false);
    if (curThread() && S.sel.page_id === o.page_id && S.sel.psid === o.psid) editBill(o.order_no);
  }
  async function loadOrders() {
    setStatus('stOrders', 'กำลังโหลด…', 'ld');
    try {
      const from = $('oFrom').value, to = $('oTo').value, q = $('oQ').value.trim();
      S.orders = await Auth.rpc('chat_orders_list', { p_from: from, p_to: to, p_q: q || null }) || [];
      S.oQuery = q;
      S.ordersRange = [from, to];
      $('oGo').classList.remove('dirty');
      setStatus('stOrders', 'Updated ' + fmtT(new Date())); renderOrders();
    } catch (e) { setStatus('stOrders', 'โหลดไม่ได้: ' + e.message, 'bad'); $('oWrap').innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
  }
  // ───── (2027-01-01) สถานะบิลในคลัง (chat_orders.wh_st) · บิลจากแชทเข้าหน้า Warehouse เอง (whchat.js) ─────
  const WST = { slip: ['รอตรวจสลิป', 'warn'], fix: ['สลิปต้องแก้ไข', 'bad'], ready: ['รอจัดส่ง', ''], pack: ['กำลังแพ็ค', ''], wait: ['ได้เลขพัสดุแล้ว', 'good'], cancel: ['ยกเลิก', ''] };
  const LOCK = { pack: 'คลังส่งบิลนี้เข้า Flash แล้ว แจ้งคลังให้กด "ย้ายกลับรอจัดส่ง" ก่อนแก้ไข', wait: 'บิลนี้มีเลขพัสดุแล้ว', cancel: 'บิลนี้ถูกยกเลิกแล้ว' };
  const canCancel = o => ['slip', 'fix', 'ready', 'pack'].includes(o.wh_st) || (o.wh_st === 'wait' && o.ship_day === isoDate(new Date()));
  function stCell(o) {
    const w = WST[o.wh_st]; if (!w) return '—';
    return `<span class="st-p ${w[1]}">${w[0]}</span>${(o.wh_st === 'fix' || o.wh_st === 'cancel') && o.wh_note ? `<small class="st-n">${esc(o.wh_note)}</small>` : ''}`;
  }
  async function cancelBill(o) {
    if (!o) return;
    const out = o.wh_st === 'pack' || o.wh_st === 'wait';
    const note = await uiPrompt('ยกเลิกบิล ' + o.order_no, { text: `${o.recipient_name} · ${num(o.total)}\nไม่นับเป็นยอดขายและไม่จัดส่ง ยกเลิกแล้วเปิดกลับไม่ได้${out ? '\nบิลนี้ส่งเข้า Flash แล้ว แจ้งคลังให้แยกพัสดุออกด้วย' : ''}`, placeholder: 'เหตุผลที่ยกเลิก', ok: 'ยกเลิกบิล' });
    if (note === null) return;
    if (!note.trim()) { uiAlert('ระบุเหตุผล', { text: 'คลังต้องทราบเหตุผลที่ยกเลิก' }); return; }
    try { await Auth.rpc('chat_order_cancel', { p_no: o.order_no, p_note: note.trim() }); } catch (x) { uiAlert('ยกเลิกไม่สำเร็จ', { text: x.message, tone: 'bad' }); }
    loadOrders();
  }
  // บิลสลิปต้องแก้ไขของวันอื่น แสดงเสมอจนกว่าจะแก้ แต่ไม่รวมในยอดและไฟล์ของช่วงวันที่ที่เลือก
  const oldFix = o => { if (o.wh_st !== 'fix' || S.oQuery || !S.ordersRange) return false; const d = isoDate(new Date(o.created_at)); return d < S.ordersRange[0] || d > S.ordersRange[1]; };
  function renderOrders() {
    const flow = S.orders.some(o => o.wh_st); $('oSt').style.display = flow ? '' : 'none'; if (!flow) S.oSt = '';
    $('oSt').innerHTML = [['', 'ทั้งหมด'], ...Object.entries(WST).map(([k, v]) => [k, v[0]])].map(([k, t]) => `<button type="button" data-st="${k}"${(S.oSt || '') === k ? ' class="on"' : ''}>${t} <small>${num(k ? S.orders.filter(o => o.wh_st === k).length : S.orders.length)}</small></button>`).join('');
    const rows = S.oSt ? S.orders.filter(o => o.wh_st === S.oSt) : S.orders, pages = Math.max(1, Math.ceil(rows.length / S.oSize)); S.oPage = Math.min(S.oPage, pages);
    if (!rows.length) { $('oWrap').innerHTML = `<div class="empty">${S.oSt ? `ไม่มีบิลสถานะ${WST[S.oSt][0]}ในรายการนี้` : S.oQuery ? 'ไม่พบคำสั่งซื้อที่ตรงกับคำค้น (ค้นทุกวันที่)' : 'ยังไม่มีคำสั่งซื้อในช่วงวันที่นี้'}</div>`; $('oPagerBox').style.display = 'none'; return; }
    const part = rows.slice((S.oPage - 1) * S.oSize, S.oPage * S.oSize);
    const sum = rows.reduce((s, o) => s + (o.wh_st === 'cancel' || oldFix(o) ? 0 : Number(o.total || 0)), 0), nc = rows.filter(o => o.wh_st === 'cancel').length, nf = rows.filter(oldFix).length;
    const pgLabel = sub => { const p = S.pages.find(x => x.sub === sub); return p ? (p.name || p.label) : String(sub || '').replace(/^\d+\. /, '').replace(/^Line (- )?/, 'LINE ').replace('My Shop', 'MyShop'); };
    const items = c => String(c || '').split('+').map(x => { const m = x.match(/^(.*)x(\d+)$/); return m ? `${(S.prodBy[m[1]] || {}).name || m[1]} ×${m[2]}` : x; }).join(' · ');
    const payShort = p => p === PAYS[0] ? 'เก็บปลายทาง' : p === PAYS[1] ? 'โอนเงิน' : p;
    // ผู้รับเดียวกัน (เบอร์ + ชื่อ) ที่ยังไม่ได้เลขพัสดุ → เตือนให้ตรวจว่าสั่งซ้ำหรือไม่
    const rk = o => `${o.phone}|${String(o.recipient_name || '').replace(/\s/g, '')}`, same = {};
    S.orders.forEach(o => { if (['slip', 'fix', 'ready', 'pack'].includes(o.wh_st)) (same[rk(o)] ||= []).push(o.order_no); });
    const twin = o => { const l = (['slip', 'fix', 'ready', 'pack'].includes(o.wh_st) && same[rk(o)] || []).filter(n => n !== o.order_no); return l.length ? `<small class="st-w" title="${esc(l.join('\n'))}">ผู้รับเดียวกับบิล ${esc(l.slice(0, 2).map(n => n.split('-').pop()).join(', '))}${l.length > 2 ? ` +${l.length - 2}` : ''}</small>` : ''; };
    const stTh = `<th>สถานะ <span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>สถานะ</b><br><b>รอตรวจสลิป</b> บิลโอนเงินที่คลังยังไม่ยืนยันสลิป<br><b>สลิปต้องแก้ไข</b> คลังส่งกลับพร้อมเหตุผล แก้บิลแล้วกลับไปรอตรวจสลิป · แสดงทุกวันที่จนกว่าจะแก้<br><b>รอจัดส่ง</b> เก็บปลายทาง หรือยืนยันสลิปแล้ว ยังแก้บิลได้<br><b>กำลังแพ็ค</b> คลังส่งเข้า Flash แล้ว แก้บิลไม่ได้<br><b>ได้เลขพัสดุแล้ว</b> อยู่ในแท็บรอเข้ารับของคลัง ส่งเลขให้ลูกค้าได้จากคอลัมน์เลขพัสดุ<br><b>ยกเลิก</b> ไม่นับเป็นยอดขาย</span></span></th>`;
    $('oWrap').innerHTML = `<table class="or-t${flow ? ' flow' : ''}"><thead><tr><th>เลขที่ / เวลา</th>${flow ? stTh : ''}<th>ช่องทาง</th><th>ผู้รับ</th><th>สินค้า</th><th>รวมทั้งสิ้น</th><th>ชำระเงิน</th><th>เลขพัสดุ</th><th>พนักงานขาย</th></tr></thead><tbody>${part.map(o => `<tr${o.wh_st === 'cancel' ? ' class="off"' : ''}>
      <td class="nw">${cpy(o.order_no, 'เลขคำสั่งซื้อ')}<small>${esc(fmtWhen(o.created_at))}${LOCK[o.wh_st] ? '' : ` · <button type="button" class="lnk" data-bedit="${o.id}">แก้ไขบิล</button>`}${canCancel(o) ? ` · <button type="button" class="lnk" data-bcancel="${o.id}" style="color:var(--bad)">ยกเลิกบิล</button>` : ''}</small>${o.psid === 'admin' && o.wh_st !== 'cancel' ? `<small><button type="button" class="lnk" data-bsum="${o.id}">คัดลอกสรุป</button></small>` : ''}${o.edited_at ? `<small class="edt">แก้ล่าสุด ${esc(fmtWhen(o.edited_at))}<br>โดย ${esc(o.edited_by || '')}</small>` : ''}${o.ad_id && o.ad_account ? `<small><a class="amlink" href="${esc(amUrl(o.ad_account, o.ad_id))}" target="_blank" rel="noopener" title="เปิด Ads ที่ลูกค้ากดมา">Ads Manager ↗</a></small>` : ''}</td>${flow ? `<td>${stCell(o)}</td>` : ''}<td class="pg" title="${esc(o.sub_channel)}">${esc(pgLabel(o.sub_channel))}</td><td class="l rcp">${esc(o.recipient_name)}<small>${cpy(o.phone, 'เบอร์โทร')}</small><small>${esc(o.province)}</small>${twin(o)}</td><td class="l it2" title="${esc(o.sku_promotion_child)}">${esc(items(o.sku_promotion_child))}</td>
      <td class="nw" title="ยอดรวมสินค้า ${num(o.subtotal)} − ส่วนลดท้ายบิล ${num(o.bill_discount)} + ค่าส่ง ${num(o.shipping)}"><b>${num(o.total)}</b>${Number(o.bill_discount) ? `<small>ลด ${num(o.bill_discount)}</small>` : ''}${Number(o.shipping) ? `<small>ค่าส่ง ${num(o.shipping)}</small>` : ''}</td><td class="nw">${esc(payShort(o.payment_method))}${o.slip_path ? `<small><button type="button" class="lnk" data-slip="${esc(o.slip_path)}">ดูสลิป</button></small>` : ''}</td><td class="trk">${trkCell(o)}</td><td class="nw">${esc(o.sales_admin || '')}</td></tr>`).join('')}</tbody>
      <tfoot><tr><td>รวม</td><td colspan="${flow ? 4 : 3}" style="text-align:left">${num(rows.length - nc - nf)} คำสั่งซื้อ${nc || nf ? ` (ไม่รวม${[nc ? `ยกเลิก ${num(nc)} บิล` : '', nf ? `สลิปต้องแก้ไขของวันอื่น ${num(nf)} บิล` : ''].filter(Boolean).join(' · ')})` : ''}</td><td>${num(sum)}</td><td colspan="3"></td></tr></tfoot></table>`;
    $('oPagerBox').style.display = '';
    $('oPgInfo').textContent = `แสดง ${num((S.oPage - 1) * S.oSize + 1)}–${num(Math.min(S.oPage * S.oSize, rows.length))} จาก ${num(rows.length)} คำสั่งซื้อ`;
    $('oPgBtns').innerHTML = pages > 1 ? `<button class="wh-btn sm" data-p="-1" ${S.oPage <= 1 ? 'disabled' : ''}>‹ ก่อนหน้า</button><span>หน้า ${S.oPage} / ${pages}</span><button class="wh-btn sm" data-p="1" ${S.oPage >= pages ? 'disabled' : ''}>ถัดไป ›</button>` : '';
    [...$('oPgSize').children].forEach(b => b.classList.toggle('on', Number(b.dataset.v) === S.oSize));
  }
  // ───── (2026-12-03) เลขพัสดุ: แอดมินวางเลขเอง (ระหว่างรอระบบขนส่ง) แล้วกดส่งให้ลูกค้าในแชท ─────
  // ส่งแบบ "อัปเดตหลังการขาย" ของ Meta (POST_PURCHASE_UPDATE) → ส่งได้แม้เกิน 24 ชม. หลังลูกค้าทักล่าสุด
  const COURIERS = [['Flash Express', 'https://www.flashexpress.co.th/fle/tracking'], ['Kerry Express', 'https://th.kex-express.com/th/track/'], ['J&T Express', 'https://www.jtexpress.co.th/service/track'], ['ไปรษณีย์ไทย', 'https://track.thailandpost.co.th/'], ['อื่น ๆ', '']];
  const trackUrl = c => (COURIERS.find(x => x[0] === c) || [])[1] || '';
  // กดเพื่อคัดลอก (เลขคำสั่งซื้อ / เบอร์โทร / เลขพัสดุ) · ไอคอนเปลี่ยนเป็น ✓ ชั่วครู่
  const CPI = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
  const cpy = (v, what) => v ? `<button type="button" class="cpy" data-copy="${esc(v)}" title="กดเพื่อคัดลอก${what}">${esc(v)}${CPI}</button>` : '';
  async function copyBtn(b) {
    await copyText(b.dataset.copy);
    b.classList.add('ok'); setTimeout(() => b.classList.remove('ok'), 1200);
  }
  async function copySum(b, f) { const t = b.textContent; if (!(await copyText(summaryText(f)))) return uiAlert('คัดลอกไม่สำเร็จ', { text: 'เลือกข้อความสรุปแล้วคัดลอกเอง', tone: 'bad' }); b.textContent = '✓ คัดลอกแล้ว'; clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = b._l; }, 1500); b._l ||= t; }
  // บิลในตาราง → ข้อมูลแบบเดียวกับฟอร์ม (ใช้ข้อความสรุปชุดเดียวกัน)
  const sumOf = o => ({ done: { order_no: o.order_no, edited: !!o.edited_at }, price: o.subtotal, disc: o.bill_discount, ship: o.shipping, pay: o.payment_method, slip: o.slip_path, lines: o.items || [],
    name: o.recipient_name, phone: o.phone, line: o.address_line, sub: o.subdistrict, dist: o.district, prov: o.province, zip: o.zipcode });
  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; }
    catch (e) { let ok = false; const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try { ok = document.execCommand('copy'); } catch (e2) {} a.remove(); return ok; }
  }
  function trkCell(o) {
    if (o.wh_st) return !o.tracking_no ? '—' : `${esc(o.courier || '')}<small>${cpy(o.tracking_no, 'เลขพัสดุ')}</small>${o.wh_st === 'cancel' || o.psid === 'admin' ? '' : `<small>${o.tracking_sent_at ? `แจ้งลูกค้าแล้ว ${esc(fmtWhen(o.tracking_sent_at))}` : `<button type="button" class="lnk" data-tsend="${o.id}">ส่งให้ลูกค้า</button>`}</small>`}`;   // เลขมาจากคลัง แก้ที่นี่ไม่ได้
    if (!o.tracking_no) return `<button type="button" class="lnk" data-tedit="${o.id}">+ ใส่เลขพัสดุ</button>`;
    return `${esc(o.courier || '')}<small>${cpy(o.tracking_no, 'เลขพัสดุ')}</small><small>${o.tracking_sent_at ? `แจ้งลูกค้าแล้ว ${esc(fmtWhen(o.tracking_sent_at))}` : `<button type="button" class="lnk" data-tsend="${o.id}">ส่งให้ลูกค้า</button>`} · <button type="button" class="lnk" data-tedit="${o.id}">แก้</button></small>`;
  }
  const trackText = o => `แจ้งเลขพัสดุ คำสั่งซื้อ ${o.order_no}\nขนส่ง: ${o.courier || '-'}\nเลขพัสดุ: ${o.tracking_no}${trackUrl(o.courier) ? `\nเช็คสถานะพัสดุ: ${trackUrl(o.courier)}` : ''}\nขอบคุณที่สั่งซื้อค่ะ 🙏`;
  function editTracking(o) {
    if (!o) return;
    const bg = document.createElement('div'); bg.className = 'qm-bg';
    bg.innerHTML = `<div class="qm" style="width:min(460px,100%)" role="dialog" aria-modal="true"><div class="qm-h">เลขพัสดุ · ${esc(o.order_no)}<button type="button" data-x title="ปิด">✕</button></div><div class="qm-b">
      <div class="qm-lb">ขนส่ง</div><select class="wh-in" id="tkC">${COURIERS.map(([c]) => `<option${(o.courier || 'Flash Express') === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>
      <div class="qm-lb">เลขพัสดุ</div><input class="wh-in" id="tkN" value="${esc(o.tracking_no || '')}" placeholder="วางเลขพัสดุ" autocomplete="off">
      <div style="font-size:12px;color:var(--text3);margin-top:10px">ผู้รับ ${esc(o.recipient_name)} · ${esc(o.phone)}</div></div>
      <div class="qm-f"><button type="button" class="wh-btn" data-x>ยกเลิก</button><button type="button" class="wh-btn" data-sv="0">บันทึก</button><button type="button" class="wh-btn pri" data-sv="1">บันทึก + ส่งให้ลูกค้า</button></div></div>`;
    const close = () => bg.remove();
    bg.addEventListener('mousedown', e => { if (e.target === bg) close(); });
    bg.addEventListener('click', async e => {
      if (e.target.closest('[data-x]')) return close();
      const b = e.target.closest('[data-sv]'); if (!b) return;
      const c = bg.querySelector('#tkC').value, n = bg.querySelector('#tkN').value.replace(/\s/g, '').toUpperCase();
      if (!n) { bg.querySelector('#tkN').classList.add('bad'); return; }
      b.disabled = true;
      try {
        await Auth.rpc('chat_order_tracking_set', { p_id: o.id, p_courier: c, p_tracking: n });
        const changed = o.tracking_no !== n; o.courier = c; o.tracking_no = n; if (changed) o.tracking_sent_at = null;
        close(); renderOrders();
        if (b.dataset.sv === '1') sendTracking(o);
      } catch (x) { b.disabled = false; uiAlert('บันทึกไม่สำเร็จ', { text: x.message, tone: 'bad' }); }
    });
    document.body.appendChild(bg); setTimeout(() => bg.querySelector('#tkN').focus(), 0);
  }
  async function sendTracking(o) {
    if (!o || !o.tracking_no) return;
    const text = trackText(o);
    if (!(await uiConfirm('ส่งเลขพัสดุให้ ' + (o.customer_fb_name || o.recipient_name) + ' ?', { text, ok: 'ส่ง' }))) return;
    try {
      await fnCall('fb-inbox-send', { page_id: o.page_id, psid: o.psid, shipping: true, order_id: o.id });   // ข้อความสร้างที่ระบบหลังบ้านจากคำสั่งซื้อ (แบบเดียวกับที่แสดงให้ยืนยัน)
      o.tracking_sent_at = new Date().toISOString(); renderOrders();
    } catch (x) { uiAlert('ส่งไม่สำเร็จ', { text: x.message, tone: 'bad' }); }
  }
  function exportXls() {
    const list = S.orders.filter(o => !oldFix(o));
    if (!list.length) { uiAlert('ยังไม่มีข้อมูล', { text: 'ไม่มีคำสั่งซื้อในช่วงวันที่ที่เลือก' }); return; }
    if (!window.XLSX) { uiAlert('ยังโหลดตัวสร้างไฟล์ไม่เสร็จ', { text: 'ลองกดอีกครั้งในอีกสักครู่' }); return; }
    // (2026-11-27) หัวคอลัมน์ / รูปแบบเหมือนไฟล์ออเดอร์ Facebook ที่นำเข้าในหน้าอัปโหลด (โปรแกรมเปิดบิลเดิม)
    // สินค้า = "SKU (จำนวน), SKU (จำนวน)" · วันที่ = ปี ค.ศ. "YYYY-MM-DD HH:mm:ss" (เวลาไทย) · ชื่อลูกค้า = ชื่อผู้รับ
    const dt = iso => { const d = new Date(iso); return `${isoDate(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
    const skuQty = c => String(c || '').split('+').map(x => { const m = x.match(/^(.*)x(\d+)$/); return m ? `${m[1]} (${m[2]})` : x; }).join(', ');
    const rows = list.map(o => ({
      'เลขที่คำสั่งซื้อ': o.order_no, 'วันที่สั่งซื้อ': dt(o.created_at), 'ชื่อช่องทางการขาย': o.sub_channel,
      'ชื่อลูกค้า': o.recipient_name, 'เบอร์โทร': o.phone, 'ที่อยู่': o.address_line, 'ตำบล/ แขวง': o.subdistrict, 'เขต/ อำเภอ': o.district,
      'จังหวัด': o.province, 'รหัสไปรษณีย์': o.zipcode, 'รหัสสินค้า (SKU) (จำนวน)': skuQty(o.sku_promotion_child),
      'ยอดรวมสินค้า': Number(o.subtotal), 'ส่วนลดท้ายบิล': Number(o.bill_discount), 'ค่าขนส่ง': Number(o.shipping), 'รวมทั้งสิ้น': Number(o.total),
      'การชำระเงิน': o.payment_method, 'สลิป': o.slip_path ? 'แนบแล้ว' : '', 'พนักงานขาย': o.sales_admin || '', 'หมายเหตุ': o.note || '', 'ชื่อเฟซ': o.customer_fb_name || '', 'รหัส Ads': o.ad_id || '', 'สถานะ': (WST[o.wh_st] || [''])[0], 'เลขพัสดุ': o.tracking_no || '' }));
    const ws = XLSX.utils.json_to_sheet(rows), wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'ออเดอร์จากแชท');
    const [rf, rt] = S.ordersRange || [$('oFrom').value, $('oTo').value];
    XLSX.writeFile(wb, `ออเดอร์จากแชท_${rf}_${rt}.xlsx`);
  }
})();
