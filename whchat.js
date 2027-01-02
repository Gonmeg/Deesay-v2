// whchat.js (2027-01-01) — หน้า Warehouse > คำสั่งซื้อ > Facebook: บิลจากแชท (FBC-) เข้าคลังเอง ไม่ต้อง Upload ไฟล์
//   รอตรวจสลิป (บิลโอนเงิน) → รอจัดส่ง (COD เข้าทันที) → ส่งออกไฟล์ Flash → กำลังแพ็ค → นำเข้าเลขพัสดุ → รอเข้ารับ
//   ข้อมูล / เปลี่ยนสถานะผ่าน RPC wh_chat_* ทั้งหมด (ยอดขาย + รายการคลัง + สต็อก คิดในฐานข้อมูล) · wh_chat_list ตอบ on:false = ยังไม่เปิดใช้ หน้าเดิมทำงานเหมือนเดิม
//   warehouse.js เรียก: load / rows / tabs / render / bar / sub / act
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const num = v => Number(v || 0).toLocaleString('en-US');
  const p2 = n => String(n).padStart(2, '0');
  const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const when = v => { const d = new Date(v), t = `${p2(d.getHours())}:${p2(d.getMinutes())}`; return d.toDateString() === new Date().toDateString() ? t : `${d.getDate()} ${MON[d.getMonth()]} ${t}`; };
  const info = (t, h) => ` <span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>${t}</b><br>${h}</span></span>`;
  const W = { on: false, rows: [], fix: 0, cur: '', ok: {}, url: {}, sel: {}, look: {}, open: false, multi: null, busy: false, pg: 1, shown: null };   // shown = บิลที่อยู่บนจอตอนนี้ (เลข ยอด สลิป) — ยืนยันได้เฉพาะบิลนี้
  try { (JSON.parse(localStorage.getItem('wh_slip_seen')) || []).forEach(x => { W.look[x] = 1; }); } catch (e) { /* */ }
  const saw = p => { if (W.look[p]) return; W.look[p] = 1; try { localStorage.setItem('wh_slip_seen', JSON.stringify(Object.keys(W.look).slice(-500))); } catch (e) { /* */ } };   // จำไว้ในเครื่อง เปิดหน้าใหม่ไม่หาย
  const sig = b => `${b.no}|${b.total}|${b.slip}|${(b.dup || []).join()}`;   // ยอด / สลิปเปลี่ยน = ต้องติ๊กตรวจใหม่
  const oid = (v, what) => window.whOid(v, what);   // ปุ่มคัดลอกแบบเดียวกับแท็บอื่น
  const mkey = L => L.map(sig).join('~');   // รายการที่เลือก / ยอด / สลิปเปลี่ยน = ต้องติ๊กตรวจใหม่
  const TAB = { slip: 'slip', ready: 'ship', pack: 'pack', wait: 'collect', cancel: 'cancel' };

  async function load() {
    const j = await Auth.rpc('wh_chat_list', {}) || {};
    W.on = !!j.on; W.rows = j.rows || []; W.fix = j.fix || 0;
    const v = $('v-print'); if (v) v.classList.toggle('fb-flow', W.on);
  }
  const PG = 20, MAXSEL = 40;
  const ofTab = t => W.rows.filter(b => TAB[b.st] === t);
  const bill = no => W.rows.find(b => b.no === no);
  // รูปแบบเดียวกับ FBW.orders · cst = สถานะของบิลจากแชท (ไม่มี = มาจากไฟล์ที่ Upload)
  const rows = t => ofTab(t).map(b => ({ id: b.no, shop: b.page, st: 'AWAITING_SHIPMENT', t: Math.floor(new Date(b.t).getTime() / 1000), carrier: b.car || 'Flash Express', tracking: b.trk || '', pay: b.pay, cod: b.pay === 'cod', ns: '', name: b.name || '', phone: b.phone || '', cst: b.st, exp: b.exp_at, cat: b.cancel_at, memo: b.note || '', lines: [{ sku: b.sku, pname: b.page }] }));
  const pcs = s => String(s || '').split('+').map(x => x.replace(/x(\d+)$/, '\u00a0×\u00a0$1')).join(' + ');

  // ───── ข้อความใต้เลขคำสั่งซื้อ / ช่องขนส่ง ─────
  const keyOf = b => `${b.phone}|${String(b.name || '').replace(/\s/g, '')}`;
  function sub(o) {
    const b = o.cst && bill(o.id); if (!b) return o.cst ? '' : '<div class="wc-pl"><span class="wh-pill">จากไฟล์ Upload</span></div>';
    const L = [];
    if (b.pay === 'tr' && b.slip_by) L.push(`<span class="wh-pill" title="${esc(`${b.slip_by} · ${when(b.slip_at)}`)}">โอนเงิน · ยืนยันสลิปแล้ว</span>`);
    if (b.st === 'ready' || b.st === 'pack') {
      const same = W.rows.filter(x => x.st !== 'cancel' && x.st !== 'wait' && keyOf(x) === keyOf(b));
      if (same.length > 1) L.push(`<span class="wh-pill cod" title="${esc(same.map(x => x.no).join('\n'))}">ผู้รับเดียวกัน ${same.length} บิล</span>`);
    }
    if (b.own) L.push(`<span class="wh-pill" title="ผู้สร้างบิล ${esc(b.admin || '')}">สร้างจากคลัง</span>${b.st === 'ready' ? ` <button type="button" class="wc-no" data-whedit="${esc(b.no)}">แก้ไขบิล</button>` : ''}`);
    return L.length ? `<div class="wc-pl">${L.join(' ')}</div>` : '';
  }
  function carSub(o) {
    const b = o.cst && bill(o.id); if (!b) return '';
    if (b.st === 'pack') return `<div class="wc-pl"><span class="wh-pill cod">รอเลขพัสดุ</span></div><div class="wh-sub">ส่งออก ${esc(when(b.exp_at))}</div>`;
    if (b.st === 'cancel') return `<div class="wc-pl"><span class="wh-pill bad">ยกเลิก ${esc(when(b.cancel_at))}</span>${b.exp_at ? '' : ' <span class="wh-pill">ยังไม่ได้ส่งเข้า Flash</span>'}</div><div class="wh-sub">${esc(b.note || '')}</div>`;
    return '';
  }

  // ───── แท็บรอตรวจสลิป ─────
  function render(state) {   // state: 'load' กำลังโหลด · 'err' โหลดไม่สำเร็จ
    const box = $('wcSlip'); if (!box) return; W.shown = null; W.multi = null;
    if (state) { box.innerHTML = `<div class="wh-empty" style="display:block">${state === 'load' ? 'กำลังโหลด…' : 'โหลดข้อมูลไม่สำเร็จ <button type="button" class="wh-btn sm" id="wcRe">โหลดอีกครั้ง</button>'}</div>`; return; }
    const L = ofTab('slip');
    if (!L.length) { box.innerHTML = `<div class="wh-empty" style="display:block">ไม่มีบิลโอนเงินที่รอตรวจสลิป${W.fix ? ` · ส่งกลับให้แอดมินแก้ไข ${num(W.fix)} บิล` : ''}</div>`; return; }
    if (!L.some(b => b.no === W.cur)) W.cur = '';   // ไม่ได้กดออเดอร์ = ไม่มีแผงตรวจ
    Object.keys(W.sel).forEach(n => { const x = L.find(b => b.no === n); if (!x || sig(x) !== W.sel[n]) delete W.sel[n]; });   // บิลที่ย้ายไปแล้ว / ยอดหรือสลิปเปลี่ยน = เอาออกจากที่เลือก
    const M = L.filter(b => W.sel[b.no]);
    const k = L.findIndex(b => b.no === W.cur), b = L[k];
    const pages = Math.ceil(L.length / PG); if (b && W.seen !== b.no) W.pg = Math.floor(k / PG) + 1; W.seen = W.cur; W.pg = Math.min(Math.max(1, W.pg), pages);
    const part = L.slice((W.pg - 1) * PG, W.pg * PG), can = part.filter(x => x.slip), allOn = can.length > 0 && can.every(x => W.sel[x.no]);
    W.multi = M.length ? { key: mkey(M), list: M.map(x => ({ no: x.no, total: x.total, slip: x.slip, dup: x.dup, name: x.name })) } : null;
    box.innerHTML = `<div class="wh-bar"><span class="n">${M.length ? `เลือกแล้ว ${num(M.length)} บิล` : `${num(L.length)} บิลรอตรวจสลิป`}</span><span class="m">${M.length ? `ยอดรวม ${num(M.reduce((a, x) => a + Number(x.total), 0))}` : 'กดที่บิลเพื่อดูสลิป'}</span><span class="sp"></span>${M.length ? `<button type="button" class="wh-btn" id="wcClr"${W.busy ? ' disabled' : ''}>ล้างที่เลือก</button>` : ''}<button type="button" class="wh-btn pri" id="wcOkN"${M.length && !W.busy ? '' : ' disabled'}>ยืนยันสลิป${M.length ? ` ${num(M.length)} บิล` : ''}</button></div>
      <table class="wh-t"><thead><tr><th><input type="checkbox" id="wcAll" aria-label="เลือกทุกบิลในหน้านี้"${allOn ? ' checked' : ''}${can.length && !W.busy ? '' : ' disabled'}></th><th>เวลาสั่ง</th><th>เลขคำสั่งซื้อ</th><th class="l">ชื่อลูกค้า</th><th>เบอร์โทร</th><th class="l">สินค้า (SKU × จำนวน)</th><th>ยอดบิล</th><th>สถานะสลิป${info('สถานะสลิป', '<b>เปิดดูแล้ว</b> กดที่บิลและรูปสลิปแสดงแล้วในเครื่องนี้<br><b>ยังไม่ได้เปิดดู</b> ยังไม่เคยกดดูสลิปของบิลนี้ในเครื่องนี้<br><b>สลิปซ้ำ</b> ไฟล์รูปเดียวกับสลิปของบิลอื่น')}</th><th>พนักงานขาย</th></tr></thead><tbody>${part.map(x => `<tr class="pick ${x.no === W.cur ? 'on' : W.sel[x.no] ? 'sel' : ''}" data-no="${esc(x.no)}"><td><input type="checkbox" data-sel="${esc(x.no)}" aria-label="เลือก ${esc(x.no)}"${W.sel[x.no] ? ' checked' : ''}${x.slip && !W.busy ? '' : ' disabled'}></td><td class="nw">${esc(when(x.t))}</td><td class="nw">${oid(x.no)}</td><td class="l"><button type="button" class="wc-no" aria-expanded="${x.no === W.cur}" title="ดูสลิป">${esc(x.name)}</button><div class="wh-sub">${esc(x.prov)}</div></td><td class="nw">${x.phone ? oid(x.phone, 'เบอร์โทร') : '—'}</td><td class="l">${esc(pcs(x.sku))}</td><td><b>${num(x.total)}</b></td><td class="nw">${slipSt(x)}</td><td class="nw">${esc(x.admin || '—')}</td></tr>`).join('')}</tbody></table>${pages > 1 ? `<div class="wh-pager"><span>${num(L.length)} บิล</span><span class="pg"><button class="wh-btn sm" data-pg="-1" type="button"${W.pg <= 1 ? ' disabled' : ''}>‹ ก่อนหน้า</button><span>หน้า ${W.pg} / ${pages}</span><button class="wh-btn sm" data-pg="1" type="button"${W.pg >= pages ? ' disabled' : ''}>ถัดไป ›</button></span></div>` : ''}
      ${W.fix ? `<div class="wh-sub" style="margin-top:10px">ส่งกลับให้แอดมินแก้ไขแล้ว ${num(W.fix)} บิล · กลับมาที่นี่เมื่อแอดมินแก้บิล</div>` : ''}${b ? panel(b, k, L) : ''}`;
    W.open = !!b;
    if (b && b.slip && !W.url[b.slip]) view(b.slip);
  }
  // แผงตรวจสลิปเลื่อนออกมาจากด้านขวา เมื่อกดที่บิล
  function panel(b, k, L) {
    const ck = W.ok[sig(b)] || [false, false], u = W.url[b.slip];
    W.shown = { no: b.no, total: b.total, slip: b.slip, dup: b.dup, sig: sig(b) };
    return `<aside class="wc-d${W.open ? '' : ' in'}" role="dialog" aria-label="ตรวจสลิป ${esc(b.no)}" tabindex="-1"><div class="wc-h"><b>${oid(b.no)}</b><span class="r"><button type="button" class="wh-btn sm" data-go="${k - 1}" aria-label="บิลก่อนหน้า"${k > 0 && !W.busy ? '' : ' disabled'}>‹</button> ${k + 1} / ${L.length} <button type="button" class="wh-btn sm" data-go="${k + 1}" aria-label="บิลถัดไป"${k < L.length - 1 && !W.busy ? '' : ' disabled'}>›</button></span><button type="button" class="wh-btn sm" id="wcX" aria-label="ปิดแผงตรวจสลิป">✕</button></div>
      <div class="wh-sub wc-pg">${esc(b.page.replace(/^\d+\. (FB - \w - )?/, '').replace(/^Line (- )?/, 'LINE '))} · ${esc(when(b.t))}</div>
      <div class="wc-b"><button type="button" class="wc-img" id="wcImg"${u && (u.url || u.err) ? '' : ' disabled'}>${!b.slip ? 'ไม่ได้แนบสลิป' : u && u.url ? `<img src="${esc(u.url)}" alt="สลิปของบิล ${esc(b.no)}"><span>ดูรูปเต็ม</span>` : u && u.err ? `${esc(u.err)}<span><u>โหลดอีกครั้ง</u></span>` : 'กำลังโหลดสลิป…'}</button>
      <div><div class="wh-sub">ยอดที่ต้องได้รับ</div><div class="wc-amt">${num(b.total)}</div>
      <div class="wc-kv"><span>ผู้รับ</span><div>${esc(b.name)} · ${esc(b.prov)}</div><span>เบอร์โทร</span><div>${b.phone ? oid(b.phone, 'เบอร์โทร') : '—'}</div><span>สินค้า</span><div>${esc(pcs(b.sku))}</div><span>พนักงานขาย</span><div>${esc(b.admin || '—')}</div>${b.memo ? `<span>หมายเหตุ</span><div>${esc(b.memo)}</div>` : ''}<span>สลิปซ้ำ${info('สลิปซ้ำ', 'เทียบไฟล์รูปกับสลิปของทุกบิล ถ้าเป็นรูปเดียวกันจะแสดงเลขบิลที่ซ้ำ<br><b>ไม่รวม</b> รูปที่ถ่ายหรือบันทึกหน้าจอใหม่')}</span><div>${b.dup ? `<b class="wc-bad">รูปเดียวกับ ${esc(b.dup.join(', '))}</b>` : 'ไม่พบ'}</div></div>
      <div class="wc-ck"><label><input type="checkbox" data-c="0"${ck[0] ? ' checked' : ''}> ${b.dup ? 'ยอดเงินตรงกับยอดรวมของบิลที่ใช้สลิปนี้' : 'ยอดเงินตรงกับบิล'}</label><label><input type="checkbox" data-c="1"${ck[1] ? ' checked' : ''}> ชื่อบัญชีผู้รับเป็นบัญชีของร้าน</label></div></div></div>
      <div class="wc-f">${b.own ? `<button type="button" class="wh-btn" id="wcOwnX"${W.busy ? ' disabled' : ''}>ยกเลิกบิล</button><button type="button" class="wh-btn" data-whedit="${esc(b.no)}"${W.busy ? ' disabled' : ''}>แก้ไขบิล</button>` : `<button type="button" class="wh-btn" id="wcBack"${W.busy ? ' disabled' : ''}>ส่งกลับให้แก้ไข</button>`}<button type="button" class="wh-btn pri" id="wcOk"${!W.busy && ck[0] && ck[1] && b.slip && u && u.url ? '' : ' disabled'}>ยืนยันสลิป</button></div></aside>`;
  }
  const close = () => { W.cur = ''; render(); };
  // ป้ายสถานะสลิป (ตาราง + กล่องยืนยันหลายบิล ใช้ชุดเดียวกัน)
  const slipSt = b => !b.slip ? '<span class="wh-pill cod">ไม่มีสลิป</span>' : (W.look[b.slip] ? '<span class="wh-pill good">✓ เปิดดูแล้ว</span>' : '<span class="wh-pill cod">ยังไม่ได้เปิดดู</span>') + (b.dup ? `<div class="wc-pl"><span class="wh-pill bad" title="รูปเดียวกับ ${esc(b.dup.join(', '))}">สลิปซ้ำ</span></div>` : '');
  function askMany() {   // กล่องยืนยันหลายบิล: 1 บิล 1 บรรทัด · บิลที่ต้องระวังอยู่บนสุด
    if (!W.multi || W.busy) return;
    W.cur = ''; render();
    if (!W.multi) { uiAlert('รายการเปลี่ยนแปลงระหว่างตรวจ', { text: 'บิลที่เลือกถูกย้ายหรือแก้ไขแล้ว เลือกใหม่อีกครั้ง' }); return; }
    const S = W.multi, rank = b => b.dup ? 0 : W.look[b.slip] ? 2 : 1, L = S.list.slice().sort((a, b) => rank(a) - rank(b)), un = L.filter(b => !W.look[b.slip]).length, dn = L.filter(b => b.dup).length, PG = 10, pages = Math.ceil(L.length / PG); let pg = 1;
    const draw = () => {
      $('dlg').innerHTML = `<h2>ยืนยันสลิป ${num(L.length)} บิล</h2><div class="s">ยอดเงินต้องตรงกับบิลและโอนเข้าบัญชีของร้านทุกบิล · ยืนยันแล้วย้ายไปรอจัดส่งและนับเป็นยอดขาย</div>
        <div class="wc-k"><span><b>${num(L.reduce((a, b) => a + Number(b.total), 0))}</b>ยอดรวม</span><span><b>${num(L.length - un)}</b>เปิดดูแล้ว</span><span><b class="${un ? 'wc-wn' : ''}">${num(un)}</b>ยังไม่ได้เปิดดู</span><span><b class="${dn ? 'wc-bad' : ''}">${num(dn)}</b>สลิปซ้ำ</span></div>
        <table class="wh-t"><thead><tr><th class="l">เลขคำสั่งซื้อ</th><th class="l">ชื่อลูกค้า</th><th>ยอดบิล</th><th>สถานะสลิป</th><th></th></tr></thead><tbody>${L.slice((pg - 1) * PG, pg * PG).map(b => `<tr><td class="l nw">${esc(b.no)}</td><td class="l">${esc(b.name)}</td><td><b>${num(b.total)}</b></td><td class="nw">${slipSt(b)}${b.dup ? b.dup.map(n => `<div class="wh-sub">รูปเดียวกับ ${esc(n)}</div>`).join('') : ''}</td><td class="nw"><button type="button" class="wh-btn sm" data-see="${esc(b.no)}" aria-label="ดูสลิป ${esc(b.no)}">ดูสลิป</button></td></tr>`).join('')}</tbody></table>${pages > 1 ? `<div class="wh-pager"><span>${num(L.length)} บิล</span><span class="pg"><button class="wh-btn sm" data-p="-1" type="button"${pg <= 1 ? ' disabled' : ''}>‹ ก่อนหน้า</button><span>หน้า ${pg} / ${pages}</span><button class="wh-btn sm" data-p="1" type="button"${pg >= pages ? ' disabled' : ''}>ถัดไป ›</button></span></div>` : ''}
        <div class="wh-act" style="margin-top:18px"><button class="wh-btn" id="wcNo" type="button">ยกเลิก</button><button class="wh-btn pri" id="wcGoN" type="button">ยืนยัน ${num(L.length)} บิล</button></div>`;
      const end = () => $('ov').classList.remove('on');
      $('dlg').querySelectorAll('[data-p]').forEach(x => { x.onclick = () => { pg += Number(x.dataset.p); draw(); }; });
      $('dlg').querySelectorAll('[data-see]').forEach(x => { x.onclick = () => { end(); W.cur = x.dataset.see; render(); }; });   // บิลที่ติ๊กไว้ยังอยู่ ปิดแผงแล้วกดยืนยันต่อได้
      $('wcNo').onclick = end; $('wcGoN').onclick = () => { end(); decideMany(S); };
    };
    draw(); $('ov').classList.add('on'); $('wcNo').focus();
  }
  async function decideMany(S) {
    if (W.busy) return;
    if (!W.multi || W.multi.key !== S.key) { uiAlert('รายการเปลี่ยนแปลงระหว่างตรวจ', { text: 'ตรวจยอดและสลิปอีกครั้ง' }); return; }
    await run(async () => {
      let n = 0; const bad = [];   // ทีละบิล: บิลที่ไม่ผ่าน (แอดมินเพิ่งแก้ / คนอื่นย้ายไปแล้ว) ไม่ทำให้บิลอื่นหยุด
      for (const b of S.list) { const go = $('wcOkN'); if (go) go.textContent = `กำลังยืนยัน ${n + bad.length + 1} / ${S.list.length}`; try { await Auth.rpc('wh_chat_slip', { p_no: b.no, p_ok: true, p_note: null, p_total: b.total, p_slip: b.slip }); delete W.sel[b.no]; delete W.ok[sig(b)]; n++; } catch (e) { bad.push(`${b.no} ${e.message}`); } }
      if (bad.length) throw new Error(`ยืนยันแล้ว ${num(n)} บิล · ไม่สำเร็จ ${num(bad.length)} บิล\n${bad.slice(0, 8).join('\n')}${bad.length > 8 ? `\nและอีก ${num(bad.length - 8)} บิล` : ''}`);
      return `ยืนยันสลิป ${num(n)} บิล ย้ายไปรอจัดส่งแล้ว`;
    }, 'ยืนยันไม่ครบทุกบิล');
  }
  function pickSel(nos, on) {
    const L = nos.map(bill).filter(b => b && b.st === 'slip' && b.slip), add = on ? L.filter(b => !W.sel[b.no]) : [], room = MAXSEL - Object.keys(W.sel).length;
    if (on) add.slice(0, room).forEach(b => { W.sel[b.no] = sig(b); }); else L.forEach(b => delete W.sel[b.no]);
    render(); if (add.length > room) uiAlert(`เลือกได้ครั้งละ ${MAXSEL} บิล`, { text: 'ยืนยันชุดนี้ก่อน แล้วเลือกชุดถัดไป' });
  }
  async function view(path) {
    W.url[path] = { ld: 1 };
    try {
      const r = await fetch(window.SUPABASE_URL + '/functions/v1/chat-slip', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + Auth.token(), apikey: window.SUPABASE_ANON_KEY }, body: JSON.stringify({ action: 'view', path }) });
      const j = await r.json().catch(() => ({})); if (!r.ok || !j.url) throw new Error(j.error || 'เปิดสลิปไม่ได้');
      W.url[path] = { url: j.url }; setTimeout(() => delete W.url[path], 50 * 60000);   // ลิงก์ใช้ได้ 1 ชม.
    } catch (e) { W.url[path] = { err: e.message }; }
    const b = bill(W.cur); if (b && b.slip === path) render();
  }
  async function decide(ok) {
    const b = W.shown; if (!b || W.busy) return; let note = null;
    { const a = W.ok[b.sig]; if (ok && !(a && a[0] && a[1])) return; }
    if (ok && b.dup && !(await uiConfirm('สลิปซ้ำ', { text: `สลิปของ ${b.no} เป็นรูปเดียวกับ ${b.dup.join(', ')}\nยืนยันว่าลูกค้าโอนยอดรวมหลายบิลใน 1 สลิปแล้ว`, ok: 'ยืนยันสลิป', tone: 'bad' }))) return;
    if (!ok) { note = await uiPrompt('ส่งกลับให้แก้ไข', { text: `${b.no} · แอดมินเห็นเหตุผลนี้ในหน้าออเดอร์จากแชท`, placeholder: 'เช่น ยอดไม่ตรงกับบิล', ok: 'ส่งกลับ' }); if (note === null) return; if (!note.trim()) { uiAlert('ระบุเหตุผล', { text: 'แอดมินต้องทราบว่าต้องแก้ไขส่วนใด' }); return; } }
    if (!W.shown || W.shown.sig !== b.sig) { uiAlert('บิลนี้เปลี่ยนแปลงระหว่างตรวจ', { text: 'ตรวจยอดและสลิปอีกครั้ง' }); return; }
    const L = ofTab('slip'), i = L.findIndex(x => x.no === b.no), nx = L[i + 1] || L[i - 1];
    await run(async () => { await Auth.rpc('wh_chat_slip', { p_no: b.no, p_ok: ok, p_note: note, p_total: b.total, p_slip: b.slip }); delete W.ok[b.sig]; if (W.cur === b.no) W.cur = nx ? nx.no : ''; return ok ? `${b.no} ย้ายไปรอจัดส่งแล้ว` : `ส่ง ${b.no} กลับให้แอดมินแล้ว`; }, 'บันทึกไม่สำเร็จ');
  }
  // ทำงาน → โหลดใหม่เสมอ (สำเร็จหรือไม่ก็ตาม เพราะอาจมีคนอื่นย้ายไปแล้ว)
  async function run(fn, bad) {
    if (W.busy) return; W.busy = true; let msg = '', err = null; document.querySelectorAll('#wcSlip input').forEach(e => { e.disabled = true; }); ['wcOk', 'wcOkN', 'wcClr', 'wcBack', 'goBtn', 'backBtn', 'wcAgain', 'wcCx'].forEach(i => { const e = $(i); if (e) e.disabled = true; });
    try { msg = await fn(); } catch (e) { err = e; }
    try { await window.whAfterLz('facebook'); } finally { W.busy = false; }
    if (window.whFbRedraw) window.whFbRedraw();
    if (err) uiAlert(bad, { text: err.message, tone: 'bad' }); else if (msg) window.whToast(msg);
  }

  // ───── ไฟล์ Flash ─────
  const clip = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n) : s; };
  const addr = b => `${b.addr} ${b.sub} ${b.dist} ${b.prov}`.replace(/\s+/g, ' ').trim();
  function remark(b) {   // "SKU (จำนวน), …" ไม่เกิน 80 ตัวอักษร · ยาวเกิน = ตัดท้ายแล้วบอกจำนวนรายการที่เหลือ
    const L = (b.items || []).map(i => `${i.sku} (${i.qty})`); let s = L.join(', ');
    for (let k = L.length - 1; s.length > 80 && k > 0; k--) s = `${L.slice(0, k).join(', ')} +${L.length - k} รายการ`;
    return clip(s, 80);
  }
  function goods(b) {   // ชื่อ | ขนาด | สี | จำนวน · ได้ 5 ช่อง เกินนั้นรวมไว้ช่องที่ 5
    const f = i => { const m = /^(.*\S)\s+(\d{2})$/.exec(i.name || ''), nm = (m ? m[1] : i.name || i.sku).replace(/\|/g, ' '); return [nm, m ? m[2] : '-', i.qty]; };
    const L = (b.items || []).map(f), out = L.slice(0, L.length > 5 ? 4 : 5).map(([n, c, q]) => `${n} | S/1 | ${c} | ${q}`);
    if (L.length > 5) { const r = L.slice(4); out.push(`${r.map(([n, c, q]) => `${n}${c === '-' ? '' : ' ' + c} ${q} ชิ้น`).join(' และ ')} | S/1 | - | ${r.reduce((a, x) => a + x[2], 0)}`); }
    return out;
  }
  function check(b) {   // ข้อจำกัดของแบบฟอร์ม Flash → เหตุผลที่ส่งออกไม่ได้
    const e = [];
    if (String(b.name).length > 50) e.push('ชื่อผู้รับเกิน 50 ตัวอักษร');
    if (addr(b).length > 300) e.push('ที่อยู่เกิน 300 ตัวอักษร');
    if (!/^0\d{8,9}$/.test(b.phone)) e.push('เบอร์โทรไม่ถูกต้อง');
    if (!/^\d{5}$/.test(b.zip)) e.push('รหัสไปรษณีย์ไม่ถูกต้อง');
    if (b.pay === 'cod' && (!Number.isInteger(Number(b.total)) || b.total < 0 || b.total > 50000)) e.push('ยอด COD ต้องเป็นจำนวนเต็ม 1–50,000');
    return e;
  }
  const A = i => XLSX.utils.encode_col(i);
  function book(list) {
    const F = window.FLASH_FORM, n = F.head[0].length;
    const data = list.map(b => { const r = Array(n).fill(null), g = goods(b);
      r[0] = b.no; r[1] = b.name; r[2] = addr(b); r[3] = b.zip; r[4] = b.phone; if (b.pay === 'cod' && Number(b.total) > 0) r[7] = Number(b.total); g.forEach((x, i) => { r[8 + i] = x; });
      r[13] = 'เครื่องสำอางค์'; r[14] = 1; r[23] = 'Standard'; r[24] = 'payment by sender'; r[25] = remark(b); return r; });
    const ws = XLSX.utils.aoa_to_sheet([...F.head, ...data]);
    data.forEach((r, k) => [0, 1, 2, 3, 4, 25].forEach(c => { const x = ws[A(c) + (k + 3)]; if (x) x.z = '@'; }));
    ws['!cols'] = F.head[0].map((_, i) => ({ wch: i === 2 ? 50 : 18 })); ws['!rows'] = [{ hpt: 60 }, { hpt: 60 }];
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, F.sheet); return wb;
  }
  function saveFile(list) { const d = new Date(); XLSX.writeFile(book(list), `Flash_${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}_${p2(d.getHours())}${p2(d.getMinutes())}_${list.length}.xlsx`, { bookSST: true }); }
  async function exportFlash(ids, again) {
    if (W.busy) return;
    if (!window.XLSX || !window.FLASH_FORM) { uiAlert('ยังโหลดตัวสร้างไฟล์ไม่เสร็จ', { text: 'กดอีกครั้งในอีกสักครู่' }); return; }
    try { await load(); } catch (e) { uiAlert('ส่งออกไม่สำเร็จ', { text: e.message, tone: 'bad' }); return; }   // ข้อมูลล่าสุดก่อนตรวจ (แอดมินอาจเพิ่งแก้บิล)
    const L = ids.map(bill).filter(b => b && b.st === (again ? 'pack' : 'ready')), nFile = ids.filter(x => !/^FBC-/.test(x)).length;
    if (!L.length) { uiAlert('ไม่มีบิลที่ส่งออกได้', { text: 'สถานะของบิลที่เลือกเปลี่ยนไปแล้ว' }); window.whAfterLz('facebook'); return; }
    if (L.length > 1000) { uiAlert('เลือกได้ครั้งละ 1,000 บิล', { text: `เลือกอยู่ ${num(L.length)} บิล` }); return; }
    const bad = L.map(b => [b, check(b)]).filter(x => x[1].length), good = L.filter(b => !bad.some(x => x[0] === b));
    const cod = good.filter(b => b.pay === 'cod'), eng = good.filter(b => /[A-Za-z]/.test(addr(b)));
    const many = good.filter(b => (b.items || []).length > 5);
    const line = [`${num(good.length)} บิล · COD ${num(cod.length)} บิล ยอดเก็บเงิน ${num(cod.reduce((a, b) => a + Number(b.total), 0))}`];
    if (!again) line.push('บิลย้ายไปกำลังแพ็ค และตัดสต็อกของวันนี้');
    if (nFile) line.push(`ไม่รวมคำสั่งซื้อจากไฟล์ Upload ${num(nFile)} รายการ`);
    if (bad.length) line.push(`ส่งออกไม่ได้ ${num(bad.length)} บิล แจ้งแอดมินแก้ไข:\n` + bad.slice(0, 8).map(([b, e]) => `${b.no} ${e.join(', ')}`).join('\n') + (bad.length > 8 ? `\nและอีก ${num(bad.length - 8)} บิล` : ''));
    if (eng.length) line.push(`ที่อยู่มีตัวอักษรอังกฤษ ตรวจใน Flash อีกครั้ง: ${eng.slice(0, 8).map(b => b.no).join(', ')}${eng.length > 8 ? ` และอีก ${num(eng.length - 8)} บิล` : ''}`);
    if (many.length) line.push(`สินค้าเกิน 5 รายการ รวมไว้ในช่องที่ 5: ${many.slice(0, 8).map(b => b.no).join(', ')}`);
    if (!good.length) { uiAlert('ส่งออกไฟล์ Flash ไม่ได้', { text: line.filter(x => x.startsWith('ส่งออกไม่ได้')).join('\n'), tone: 'bad' }); return; }
    if (!(await uiConfirm(again ? 'ส่งออกไฟล์ Flash อีกครั้ง' : 'ส่งออกไฟล์ Flash', { text: line.join('\n') + (again ? '\nหากนำเข้าไฟล์เดิมใน Flash ไปแล้ว การนำเข้าซ้ำจะได้พัสดุซ้ำ' : ''), ok: `ส่งออก ${num(good.length)} บิล`, tone: bad.length || again ? 'bad' : 'pri' }))) return;
    await run(async () => {
      const r = await Auth.rpc('wh_chat_export', { p_nos: good.map(b => b.no), p_again: !!again }) || [];
      if (!r.length) throw new Error('บิลที่เลือกถูกย้ายไปแล้ว ตรวจรายการอีกครั้ง');
      saveFile(r);
      const late = r.filter(b => check(b).length); if (late.length) throw new Error(`ส่งออกไฟล์แล้ว แต่มีบิลที่แอดมินเพิ่งแก้ไขและข้อมูลไม่ตรงแบบฟอร์ม ตรวจก่อนนำเข้า Flash:\n${late.map(b => `${b.no} ${check(b).join(', ')}`).join('\n')}`);
      return `ส่งออก ${num(r.length)} บิลแล้ว${r.length < good.length ? ` · ข้าม ${num(good.length - r.length)} บิลที่สถานะเปลี่ยนไปแล้ว` : ''}`;
    }, 'ส่งออกไม่สำเร็จ');
  }

  // ───── นำเข้าเลขพัสดุ (ไฟล์คำสั่งซื้อที่ Export จาก Flash) ─────
  function pick() { let f = $('wcFile'); if (!f) { f = document.createElement('input'); f.type = 'file'; f.id = 'wcFile'; f.accept = '.xlsx,.xls,.csv'; f.hidden = true; document.body.appendChild(f); f.onchange = () => { const x = f.files[0]; f.value = ''; if (x) read(x); }; } f.click(); }
  function parse(wb) {
    for (const n of wb.SheetNames) {
      const g = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '', raw: false });
      for (let h = 0; h < Math.min(g.length, 5); h++) {
        const H = g[h].map(x => String(x).trim()), no = H.indexOf('เลขออเดอร์'), tk = H.indexOf('เลขพัสดุ'), cd = H.indexOf('ยอดCOD'), ss = [H.indexOf('Order status'), H.indexOf('สถานะงานรับ')].filter(i => i >= 0); if (no < 0 || tk < 0) continue;
        return g.slice(h + 1).map(r => ({ no: String(r[no] || '').trim().toUpperCase(), trk: String(r[tk] || '').replace(/\s/g, '').toUpperCase(), cod: cd < 0 ? null : Number(String(r[cd] || '0').replace(/,/g, '')) || 0, cx: ss.some(i => /ยกเลิก|cancel/i.test(String(r[i] || ''))) })).filter(r => (r.no || r.trk) && !r.cx);   // พัสดุที่ยกเลิกใน Flash ไม่นำเข้า (บิลที่ย้ายกลับแล้วส่งออกใหม่ จะมี 2 แถว)
      }
    }
    throw new Error('ไฟล์นี้ไม่มีคอลัมน์ "เลขออเดอร์" และ "เลขพัสดุ" ใช้ไฟล์รายการคำสั่งซื้อที่ Export จาก Flash');
  }
  // จับคู่กับบิลในกำลังแพ็ค · ตรวจยอด COD เทียบบิล
  function match(F) {
    const all = {}, dup = {}, R = { ok: [], bad: [], same: 0, other: 0, left: [] };
    F.forEach(r => { if (all[r.no] && all[r.no].trk !== r.trk) dup[r.no] = 1; all[r.no] = r; });
    const used = {}; Object.values(all).forEach(r => { (used[r.trk] ||= []).push(r.no); });
    Object.values(all).forEach(r => {
      const b = bill(r.no);
      if (!/^FBC-/.test(r.no)) { R.other++; return; }   // บิลจากโปรแกรมเดิม / ไม่มีเลขออเดอร์
      if (dup[r.no]) return R.bad.push([r.no, b && b.name, 'มีเลขพัสดุมากกว่า 1 เลขในไฟล์ จะไม่นำเข้า']);
      if (b && b.st === 'wait' && b.trk === r.trk) { R.same++; return; }
      if (!b) return R.bad.push([r.no, '', 'ไม่พบบิลในกำลังแพ็ค จะไม่นำเข้า']);
      if (b.st !== 'pack') return R.bad.push([r.no, b.name, b.st === 'wait' ? `มีเลขพัสดุ ${b.trk} แล้ว จะไม่นำเข้า` : b.st === 'cancel' ? 'บิลถูกยกเลิกแล้ว ให้ยกเลิกพัสดุใน Flash' : 'บิลยังไม่ได้ส่งออกไฟล์ Flash จะไม่นำเข้า']);
      if (!/^[A-Z0-9]{8,30}$/.test(r.trk)) return R.bad.push([r.no, b.name, 'ไม่มีเลขพัสดุในไฟล์']);
      if (used[r.trk].length > 1) return R.bad.push([r.no, b.name, `เลขพัสดุ ${r.trk} ซ้ำกับบิลอื่นในไฟล์ จะไม่นำเข้า`]);
      const want = b.pay === 'cod' ? Number(b.total) : 0;
      if (r.cod !== null && r.cod !== want) return R.bad.push([r.no, b.name, `ยอด COD ใน Flash ${num(r.cod)} ไม่ตรงกับบิล ${num(want)} จะไม่นำเข้า`]);
      R.ok.push({ no: r.no, trk: r.trk });
    });
    const seen = new Set(Object.keys(all)); R.left = ofTab('pack').filter(b => !seen.has(b.no)); R.n = Object.keys(all).length;
    return R;
  }
  async function read(file) {
    try {
      const wb = XLSX.read(new Uint8Array(await file.arrayBuffer()), { type: 'array' }); const F = parse(wb);
      await load();   // สถานะล่าสุดก่อนจับคู่
      dialog(file.name, match(F));
    } catch (e) { uiAlert('อ่านไฟล์ไม่สำเร็จ', { text: e.message, tone: 'bad' }); }
  }
  function dialog(fname, R) {
    const L = [...R.bad, ...R.left.map(b => [b.no, b.name, 'ไม่อยู่ในไฟล์ คงสถานะรอเลขพัสดุ'])], PG = 10; let pg = 1;
    const note = [R.same ? `นำเข้าไปแล้ว ${num(R.same)} บิล` : '', R.other ? `ไม่ใช่บิลจากแชท ${num(R.other)} รายการ` : ''].filter(Boolean).join(' · ');
    const draw = () => {
      const pages = Math.max(1, Math.ceil(L.length / PG));
      $('dlg').innerHTML = `<h2>นำเข้าเลขพัสดุ</h2><div class="s">${esc(fname)} · ${num(R.n)} รายการ${note ? ' · ' + note : ''}</div>
        <div class="wc-k"><span><b>${num(R.ok.length)}</b>จับคู่กับบิลได้</span><span><b class="${R.bad.length ? 'wc-bad' : ''}">${num(R.bad.length)}</b>นำเข้าไม่ได้</span><span><b>${num(R.left.length)}</b>ไม่อยู่ในไฟล์</span></div>
        ${L.length ? `<table class="wh-t"><thead><tr><th class="l">เลขคำสั่งซื้อ</th><th class="l">ชื่อลูกค้า</th><th class="l">รายละเอียด</th></tr></thead><tbody>${L.slice((pg - 1) * PG, pg * PG).map(([a, b, c]) => `<tr><td class="l nw">${oid(a)}</td><td class="l">${esc(b || '—')}</td><td class="l">${esc(c)}</td></tr>`).join('')}</tbody></table>${pages > 1 ? `<div class="wh-pager"><span>${num(L.length)} รายการ</span><span class="pg"><button class="wh-btn sm" data-p="-1" type="button"${pg <= 1 ? ' disabled' : ''}>‹ ก่อนหน้า</button><span>หน้า ${pg} / ${pages}</span><button class="wh-btn sm" data-p="1" type="button"${pg >= pages ? ' disabled' : ''}>ถัดไป ›</button></span></div>` : ''}` : ''}
        <div class="wh-act" style="margin-top:18px"><button class="wh-btn" id="wcNo" type="button">ยกเลิก</button><button class="wh-btn pri" id="wcGo" type="button"${R.ok.length ? '' : ' disabled'}>นำเข้าเลขพัสดุ ${num(R.ok.length)} บิล</button></div>`;
      const close = () => $('ov').classList.remove('on');
      $('dlg').querySelectorAll('[data-p]').forEach(x => { x.onclick = () => { pg += Number(x.dataset.p); draw(); }; });
      $('dlg').querySelectorAll('[data-copy]').forEach(x => { x.onclick = () => window.whCopy(x.dataset.copy); });
      $('wcNo').onclick = close;
      $('wcGo').onclick = async () => { $('wcGo').disabled = true; await run(async () => { const r = await Auth.rpc('wh_chat_track', { p_rows: R.ok }); close(); return `นำเข้าเลขพัสดุ ${num(r.n)} บิลแล้ว${(r.miss || []).length ? ` · ข้าม ${num(r.miss.length)} บิลที่สถานะเปลี่ยนไปแล้ว` : ''}`; }, 'นำเข้าไม่สำเร็จ'); const g = $('wcGo'); if (g) g.disabled = false; };
    };
    draw(); $('ov').classList.add('on');
  }

  // ───── ปุ่มเหนือตาราง ─────
  async function back(ids, tab) {
    if (tab === 'collect') {
      const C = ids.map(bill).filter(b => b && b.st === 'wait'); if (!C.length) return;
      if (!(await uiConfirm('ย้ายกลับกำลังแพ็ค', { text: `${num(C.length)} บิล · ใช้เมื่อเลขพัสดุไม่ถูกต้อง\nเลขพัสดุเดิมถูกล้างและรอนำเข้าใหม่ หากแอดมินแจ้งลูกค้าไปแล้ว ต้องแจ้งเลขใหม่`, ok: 'ย้ายกลับ', tone: 'pri' }))) return;
      return run(async () => { const r = await Auth.rpc('wh_chat_back', { p_nos: C.map(b => b.no), p_to: 'pack' }); return `ย้ายกลับ ${num(r.n)} บิลแล้ว`; }, 'ย้ายกลับไม่สำเร็จ');
    }
    const L = ids.map(bill).filter(b => b && (tab === 'pack' ? b.st === 'pack' : b.st === 'ready' && b.pay === 'tr' && Number(b.total) > 0)); if (!L.length) return;
    const pack = tab === 'pack';
    if (!(await uiConfirm(pack ? 'ย้ายกลับรอจัดส่ง' : 'ย้ายกลับรอตรวจสลิป', { text: pack ? `${num(L.length)} บิล · ออกจากรายการคลังและคืนสต็อก\nหากนำเข้าไฟล์ใน Flash แล้ว ให้ยกเลิกพัสดุใน Flash ด้วย` : `${num(L.length)} บิล · ไม่นับเป็นยอดขายจนกว่าจะยืนยันสลิปอีกครั้ง`, ok: 'ย้ายกลับ', tone: 'pri' }))) return;
    await run(async () => { const r = await Auth.rpc('wh_chat_back', { p_nos: L.map(b => b.no), p_to: pack ? 'ready' : 'slip' }); return `ย้ายกลับ ${num(r.n)} บิลแล้ว`; }, 'ย้ายกลับไม่สำเร็จ');
  }
  // ยกเลิกบิลที่รอจัดส่ง (COD และโอนเงิน) · ย้อนกลับไม่ได้ ต้องให้แอดมินเปิดบิลใหม่
  async function cancelBills(ids) {
    if (W.busy) return;
    try { await load(); } catch (e) { uiAlert('ยกเลิกไม่สำเร็จ', { text: e.message, tone: 'bad' }); return; }   // ข้อมูลล่าสุดก่อนยืนยัน (แอดมินอาจเพิ่งแก้บิล)
    const L = ids.map(bill).filter(b => b && (b.st === 'ready' || (b.own && b.st === 'slip'))), tr = L.filter(b => b.st === 'ready' && b.pay === 'tr' && Number(b.total) > 0);   // ยืนยันสลิปแล้ว = ได้รับเงินแล้ว
    if (!L.length) { uiAlert('ไม่มีบิลที่ยกเลิกได้', { text: 'สถานะของบิลที่เลือกเปลี่ยนไปแล้ว' }); window.whAfterLz('facebook'); return; }
    const note = await uiPrompt('ยกเลิกบิล', { text: `${L.slice(0, 5).map(b => `${b.no} · ${b.name} · ${num(b.total)}`).join('\n')}${L.length > 5 ? `\nและอีก ${num(L.length - 5)} บิล` : ''}\n\nออกจากยอดขาย และย้อนกลับไม่ได้${L.every(b => b.own) ? '' : ' · แอดมินเห็นเหตุผลในหน้าออเดอร์จากแชท'}${tr.length ? `\nลูกค้าโอนเงินแล้ว ${num(tr.length)} บิล แจ้งแอดมินเรื่องคืนเงิน` : ''}`, placeholder: 'เหตุผล เช่น ลูกค้าขอยกเลิก', ok: `ยกเลิก ${num(L.length)} บิล`, cancel: 'ไม่ยกเลิก', tone: 'bad' });
    if (note === null) return; if (!note.trim()) { uiAlert('ระบุเหตุผล', { text: 'ใส่สาเหตุที่ยกเลิกบิล' }); return; }
    await run(async () => { const r = await Auth.rpc('wh_chat_cancel', { p_nos: L.map(b => b.no), p_note: note }); if (!r.n) throw new Error('บิลที่เลือกถูกย้ายไปแล้ว ตรวจรายการอีกครั้ง'); return `ยกเลิก ${num(r.n)} บิลแล้ว${r.skip ? ` · ข้าม ${num(r.skip)} บิลที่สถานะเปลี่ยนไปแล้ว` : ''}`; }, 'ยกเลิกไม่สำเร็จ');
  }
  function bar(tab, sel) {   // เรียกท้าย renderSel ของ warehouse.js
    W.cur = ''; W.open = false;   // ออกจากแท็บรอตรวจสลิป = ปิดแผง
    const B = sel.map(o => o.cst && bill(o.id)).filter(Boolean), go = $('goBtn'), bk = $('backBtn'), pk = $('pickBtn'), x = $('xOrd'), ag = $('wcAgain'), cx = $('wcCx');
    const show = (e, on) => { if (e) e.style.display = on ? '' : 'none'; };
    show(x, false); show(ag, tab === 'pack'); show(cx, tab === 'ship'); if (cx) cx.disabled = !B.length; show(pk, tab !== 'cancel'); show(go, tab === 'ship' || tab === 'pack'); show(bk, tab !== 'cancel');
    if (tab === 'ship') {
      const tr = B.filter(b => b.pay === 'tr' && Number(b.total) > 0).length;
      go.textContent = 'ส่งออกไฟล์ Flash'; go.disabled = !B.length; bk.textContent = 'ย้ายกลับรอตรวจสลิป'; bk.disabled = !tr; go.title = sel.length && !B.length ? 'คำสั่งซื้อจากไฟล์ Upload ไม่ต้องส่งออก' : '';
      bk.title = B.length && !tr ? 'ใช้กับบิลโอนเงินเท่านั้น' : '';
    } else if (tab === 'pack') { go.textContent = 'นำเข้าเลขพัสดุ'; go.disabled = false; bk.textContent = 'ย้ายกลับรอจัดส่ง'; bk.disabled = !B.length; bk.title = ''; go.title = ''; ag.disabled = !B.length; }
    else if (tab === 'collect') { bk.textContent = 'ย้ายกลับกำลังแพ็ค'; bk.disabled = !B.length; bk.title = 'ใช้เมื่อเลขพัสดุไม่ถูกต้อง'; }
    if (W.busy) [go, bk, ag, cx].forEach(e => { e.disabled = true; });
    const T = { ship: ['รอจัดส่ง', 'บิลจากแชท (COD เข้าทันที · โอนเงินเข้าหลังยืนยันสลิป) และออเดอร์จากไฟล์ที่ Upload วันนี้<br><b>นับเป็นยอดขาย Facebook</b> ตามวันที่สั่งซื้อ · สต็อกตัดในวันที่ส่งออกไฟล์ Flash'],
      pack: ['กำลังแพ็ค', 'บิลที่ส่งออกไฟล์ Flash แล้วและรอเลขพัสดุ · ตัดสต็อกในวันที่ส่งออก<br>นำเข้าไฟล์ใน Flash แล้ว Export รายการคำสั่งซื้อจาก Flash มานำเข้าที่ปุ่ม "นำเข้าเลขพัสดุ"'],
      collect: ['รอเข้ารับ', 'บิลที่ได้เลขพัสดุแล้ว แสดง 48 ชั่วโมงหลังนำเข้าเลขพัสดุ<br>เลขพัสดุแสดงในหน้าออเดอร์จากแชทของแอดมินทันที'],
      cancel: ['บิลที่ยกเลิก', 'บิลที่ยกเลิกหลังส่งออกไฟล์ Flash ให้แยกสินค้ากลับเข้าคลังและยกเลิกพัสดุใน Flash<br>บิลที่คลังยกเลิกตอนรอจัดส่ง มีป้าย "ยังไม่ได้ส่งเข้า Flash" ไม่ต้องทำอะไรเพิ่ม · แสดง 7 วัน<br><b>ไม่รวม</b>ในยอดขายและสต็อกที่ตัดแล้ว ไม่ต้องลงรับสินค้าตีกลับ'] }[tab];
    const n = $('selN'); if (T && n) { if (tab === 'cancel') { const q = ofTab('cancel').filter(b => b.exp_at).length; n.textContent = q ? `แยกสินค้ากลับเข้าคลัง และยกเลิกพัสดุใน Flash ${num(q)} บิล` : `บิลที่ยกเลิก ${num(ofTab('cancel').length)} บิล`; } n.insertAdjacentHTML('beforeend', info(T[0], T[1])); }
  }
  function act(k, tab, ids) { if (k === 'again') exportFlash(ids, true); else if (k === 'cancel') cancelBills(ids); else if (k === 'back') back(ids, tab); else if (tab === 'pack') pick(); else exportFlash(ids); }
  function bind() {
    const box = $('wcSlip'); if (!box) return;
    box.addEventListener('click', e => {
      const cp = e.target.closest('[data-copy]'); if (cp) return window.whCopy(cp.dataset.copy);
      if (e.target.closest('input')) return;   // ช่องติ๊ก → change
      const tr = e.target.closest('tr[data-no]'); if (tr) { if (W.busy || e.detail > 1) return; const no = tr.dataset.no; W.cur = W.cur === no ? '' : no; render(); const d = box.querySelector('.wc-d'); if (d) d.focus({ preventScroll: true }); return; }   // กดบิลเดิมซ้ำ = ปิด
      if (e.target.closest('#wcX')) return close();
      const g = e.target.closest('[data-go]'); if (g) { const x = ofTab('slip')[+g.dataset.go]; if (x) { W.cur = x.no; render(); } return; }
      if (e.target.closest('#wcOkN')) return askMany(); if (e.target.closest('#wcClr')) { W.sel = {}; return render(); }
      if (e.target.closest('#wcOk')) return decide(true); if (e.target.closest('#wcBack')) return decide(false); if (e.target.closest('#wcOwnX')) return cancelBills([W.shown.no]);
      if (e.target.closest('#wcRe')) { render('load'); return window.whAfterLz('facebook'); }
      const pb = e.target.closest('[data-pg]'); if (pb) { W.pg += Number(pb.dataset.pg); W.cur = ''; return render(); }
      const zm = e.target.closest('#wcImg'); if (zm) { const p = (W.shown || {}).slip, u = W.url[p]; if (u && u.err) { delete W.url[p]; return render(); } if (u && u.url) { const d = document.createElement('div'); d.className = 'wc-lb'; d.innerHTML = `<img src="${esc(u.url)}" alt="สลิปขนาดเต็ม">`; const end = () => { d.remove(); document.removeEventListener('keydown', k); }, k = ev => { if (ev.key === 'Escape') end(); }; d.onclick = end; document.addEventListener('keydown', k); document.body.appendChild(d); } }
    });
    box.addEventListener('load', e => { const p = W.shown && W.shown.slip; if (p && e.target.matches('#wcImg img') && !W.look[p]) { saw(p); render(); } }, true);   // รูปสลิปแสดงจริงแล้ว = เปิดดูแล้ว
    box.addEventListener('change', e => {
      if (e.target.id === 'wcAll') return pickSel([...box.querySelectorAll('[data-sel]')].map(x => x.dataset.sel), e.target.checked);
      if (e.target.dataset.sel) return pickSel([e.target.dataset.sel], e.target.checked);
      const c = e.target.closest('[data-c]'); if (!c) return;
      if (!W.shown) return; const a = (W.ok[W.shown.sig] ||= [false, false]); a[+c.dataset.c] = c.checked; const u = W.url[W.shown.slip]; $('wcOk').disabled = !(!W.busy && a[0] && a[1] && u && u.url); });
  }
  // Esc = ปิดแผง (ถ้าเปิดกล่องยืนยัน / รูปเต็มอยู่ ปิดอันนั้นก่อน)
  document.addEventListener('keydown', e => { const b = $('wcSlip'); if (e.key === 'Escape' && $('wcGoN') && $('ov').classList.contains('on')) return $('wcNo').click(); if (e.key === 'Escape' && W.cur && !W.busy && b && b.offsetParent && !document.querySelector('.ui-dlg-bg, .wc-lb')) close(); }, true);
  // ───── (2027-01-02) สร้างคำสั่งซื้อจากคลัง: แผงขวา = ฟอร์มเดียวกับแอดมิน (chat.html?for=warehouse) · ปิดแล้วเปิดใหม่ ข้อมูลที่กรอกค้างยังอยู่ =====
  let nb = null, ready = false, todo = null;
  const ask = m => { todo = m; if (ready) { nb.firstChild.contentWindow.postMessage(Object.assign({ src: 'wh-bill-do' }, todo), location.origin); todo = null; } };   // แผงยังโหลดไม่เสร็จ = รอสัญญาณ ready
  function newBill(no) {   // no = แก้บิลที่คลังสร้าง
    if (W.cur) close();
    if (!nb) { nb = document.createElement('aside'); nb.className = 'wc-d wc-new'; nb.setAttribute('role', 'dialog'); nb.setAttribute('aria-label', 'สร้างคำสั่งซื้อ'); nb.innerHTML = '<iframe src="chat.html?for=warehouse" aria-label="สร้างคำสั่งซื้อ"></iframe>'; document.body.appendChild(nb); }
    else if (!ready && nb.hidden) nb.firstChild.src = 'chat.html?for=warehouse';   // ครั้งก่อนโหลดไม่สำเร็จ = โหลดใหม่
    try { nb.firstChild.contentDocument.body.classList.toggle('light-theme', document.body.classList.contains('light-theme')); } catch (e) { /* ยังโหลดไม่เสร็จ */ }
    nb.hidden = false; nb.classList.remove('in'); void nb.offsetWidth; nb.classList.add('in'); nb.firstChild.focus(); ask(no ? { type: 'edit', no } : { type: 'new' });
  }
  const hideNew = () => { if (nb) nb.hidden = true; };
  window.addEventListener('message', e => {
    if (!nb || e.origin !== location.origin || e.source !== nb.firstChild.contentWindow || !e.data || e.data.src !== 'wh-bill') return;
    if (e.data.type === 'ready') { ready = true; if (todo) ask(todo); }
    if (e.data.type === 'close') { hideNew(); const b = $('wcNew'); if (b) b.focus(); }
    if (e.data.type === 'created') window.whAfterLz('facebook');
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nb && !nb.hidden && !document.querySelector('.ui-dlg-bg, .wc-lb')) hideNew(); });
  { const b = $('wcNew'); if (b) b.onclick = e => { e.stopPropagation(); if (nb && !nb.hidden) hideNew(); else newBill(); }; }
  document.addEventListener('click', e => { const b = e.target.closest('[data-whedit]'); if (!b) return; e.stopPropagation(); if (!W.busy) newBill(b.dataset.whedit); }, true);   // ก่อนตัวเลือกแถวของตาราง
  bind();
  window.WHC = { get on() { return W.on; }, load, rows, count: t => ofTab(t).length, render, close: () => { hideNew(); W.cur = ''; W.open = false; const d = document.querySelector('#wcSlip .wc-d'); if (d) d.remove(); }, sub, carSub, bar, act, _t: { book, parse, match, goods, remark, check, W } };
})();
