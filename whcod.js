// whcod.js (2026-12-21) — หน้า Warehouse: กระทบยอด COD กับ Flash
// ทีมคลังอัปไฟล์จาก Flash 2 แบบ (อัปพร้อมกันหลายไฟล์ได้ · ระบบดูหัวตารางเองว่าเป็นไฟล์ไหน):
//   1) shipping-<รหัส>-<วันที่>.xlsx = ค่าส่งรายพัสดุ (COD Amount, ค่าขนส่ง, COD Fee, Vat COD, ห่างไกล, Total) → flash_parcel
//   2) cod-report-<รหัส>-<วันที่>.xlsx (แท็บ รายละเอียด) = ยอด COD ที่ Flash โอนเข้า → flash_cod
// อัปไฟล์เดิมซ้ำ = ทับข้อมูลพัสดุเดิม (ยึดเลขพัสดุ) ไม่นับซ้ำ
// จับคู่: เลขพัสดุ → ออเดอร์ Facebook (wh_fb_day) · พัสดุตีกลับ (Parcel Type = Return) → พัสดุขาไปที่ Order No. เดียวกัน · ออเดอร์ตีกลับ → รายการรับคืนจากชีทตีกลับ (fb_return_orders) หรือหน้ารับสินค้าตีกลับ (wh_ret)
// ข้อมูลทั้งหมดผ่าน RPC flash_put / flash_recon / flash_log_list (Supabase · สิทธิ์ wh_can_use)
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const n0 = v => Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const n2 = v => Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const TH_M = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const thd = s => { if (!s) return '—'; const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return `${d} ${TH_M[m - 1]} ${String(y + 543).slice(2)}`; };
  const LATE = 7;   // ค้างเกินกี่วันนับจากวันที่รับงาน = ต้องตาม
  const C = { from: null, to: null, rows: null, outside: [], flt: 'follow', q: '', page: 1, size: 25, calSeq: 0, acct: null, accts: [], all: [], allOut: [], busy: false, seq: 0, loaded: false };
  const info = (t, b) => `<span class="ads-info-wrap"><span>ⓘ</span><span class="ads-info-popover"><b>${t}</b><br>${b}</span></span>`;
  const today = () => ymd(new Date());
  const ageOf = d => Math.round((new Date(today() + 'T00:00:00') - new Date(String(d).slice(0, 10) + 'T00:00:00')) / 864e5);

  // ───── อ่านไฟล์ ─────
  const norm = s => String(s ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
  function toDate(v) {
    if (v == null || v === '') return null;
    if (v instanceof Date && !isNaN(v)) return ymd(v);
    if (typeof v === 'number' && v > 20000 && v < 80000) { const d = new Date(Math.round((v - 25569) * 864e5)); return d.toISOString().slice(0, 10); }
    const s = String(v).trim(); let m;
    if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
    if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/))) { let y = +m[3]; if (y > 2400) y -= 543; return `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; }   // วัน/เดือน/ปี
    return null;
  }
  const numv = v => { if (v == null || v === '') return 0; const x = Number(String(v).replace(/[,฿\s]/g, '')); return isFinite(x) ? x : 0; };
  // หาแถวหัวตาราง (แถวแรก ๆ ที่มีคำที่ต้องการครบ)
  function findHead(aoa, need) {
    for (let i = 0; i < Math.min(aoa.length, 15); i++) { const h = (aoa[i] || []).map(norm); if (need.every(k => h.includes(k))) return i; }
    return -1;
  }
  const SHIP = { pickup_date: 'วันที่รับงาน', acct: 'รหัส', tracking: 'tracking', order_no: 'order no.', parcel_type: 'parcel type', recipient: 'ผู้รับ', cod_amount: 'cod amount', freight: 'ค่าขนส่ง', remote: 'ห่างไกล', insurance: 'ประกัน', box_shield: 'box shield', ontime: 'ontime', happy_return: 'happy return', fuel: 'ค่าน้ำมัน', cod_fee: 'cod fee', vat_cod: 'vat cod', oversize: 'oversize', return_fee: 'ค่าตีกลับ', ppod_fee: 'ppod fee', total: 'total', remark: 'remark 1' };
  const CODF = { acct: 'id ผู้ส่ง', tracking: 'เลขพัสดุ', order_no: 'order no.', pickup_date: 'pick up time', dest_date: 'destination date', transfer_date: 'วันที่โอน cod', cod: 'cod' };
  // ไฟล์ฟ้าใส (ส่งผ่านระบบรวมขนส่ง ไม่มีรหัสบัญชี Flash ในไฟล์) · Export Shipping (ค่าส่งรายพัสดุ) + COD Export (ยอดเก็บเงินปลายทางที่ยืนยันแล้ว) → เก็บเป็นรหัส "ฟ้าใส"
  const SHIP_FS = { carrier: 'ขนส่ง', tracking: 'หมายเลขพัสดุ', order_no: 'หมายเลขคำสั่งซื้อ', recipient: 'ผู้รับ', status: 'สถานะการจัดส่ง', cod_amount: 'ยอดเงิน cod', cod_fee: 'ค่าธรรมเนียม cod', remote: 'ค่าธรรมเนียมพื้นที่ห่างไกล', tourist: 'ค่าธรรมเนียมพื้นที่ท่องเที่ยว', insurance: 'ค่าประกันสินค้า', freight: 'ค่าจัดส่งจริง', return_fee: 'ราคาตีกลับ', total: 'ค่าจัดส่งจริงทั้งหมด', pickup_date: 'วันที่จัดส่ง', created: 'วันที่สร้างหมายเลขพัสดุ', remark: 'สินค้า' };
  const COD_FS = { carrier: 'ขนส่ง', transfer_date: 'วันที่ยืนยัน', pickup_date: 'วันที่สร้าง', tracking: 'หมายเลขพัสดุ', cod: 'ยอดเก็บเงินปลายทาง' };
  const fsAcct = c => /flash/i.test(c || '') || !c ? 'ฟ้าใส' : 'ฟ้าใส · ' + c;
  const postFsShip = o => { o.acct = fsAcct(o.carrier); o.remote = (o.remote || 0) + (o.tourist || 0); if (!o.pickup_date) o.pickup_date = o.created;
    o.parcel_type = /return|ตีกลับ|ส่งคืน/i.test(o.status || '') ? 'ตีกลับ' : 'Pick Up'; ['carrier', 'tourist', 'created', 'status'].forEach(k => delete o[k]); };
  const postFsCod = o => { o.acct = fsAcct(o.carrier); delete o.carrier; };
  const NUMK = new Set(['tourist', 'cod_amount', 'freight', 'remote', 'insurance', 'box_shield', 'ontime', 'happy_return', 'fuel', 'cod_fee', 'vat_cod', 'oversize', 'return_fee', 'ppod_fee', 'total', 'cod']);
  const DATEK = new Set(['pickup_date', 'dest_date', 'transfer_date', 'created']);
  const FMTS = [['ship', SHIP, ['tracking', 'cod amount', 'ค่าขนส่ง', 'total']], ['cod', CODF, ['เลขพัสดุ', 'วันที่โอน cod', 'cod']],
    ['ship', SHIP_FS, ['หมายเลขพัสดุ', 'ยอดเงิน cod', 'ค่าจัดส่งจริงทั้งหมด'], postFsShip], ['cod', COD_FS, ['หมายเลขพัสดุ', 'ยอดเก็บเงินปลายทาง', 'วันที่ยืนยัน'], postFsCod]];
  function parseBook(wb) {
    for (const name of wb.SheetNames) {
      const aoa = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: '', raw: true });
      for (const [kind, map, need, post] of FMTS) {
        const hi = findHead(aoa, need); if (hi < 0) continue;
        const h = aoa[hi].map(norm), idx = {}; Object.entries(map).forEach(([k, lab]) => { const j = h.indexOf(lab); if (j >= 0) idx[k] = j; });
        if (kind === 'ship' && idx.pickup_date == null) continue;
        const rows = [];
        aoa.slice(hi + 1).forEach(r => {
          const o = {}; Object.entries(idx).forEach(([k, j]) => { const v = r[j]; o[k] = NUMK.has(k) ? numv(v) : DATEK.has(k) ? toDate(v) : String(v ?? '').trim(); });
          if (!o.tracking || !/^[A-Z0-9-]{8,}$/i.test(o.tracking)) return;
          if (post) post(o);
          if (kind === 'ship' && !o.pickup_date) return;
          rows.push(o);
        });
        if (rows.length) return { kind, rows };
      }
    }
    return null;
  }
  async function upload(files) {
    if (C.busy || !files.length) return; C.busy = true; const st = $('codUpSt'); st.className = 'wh-sub'; const msgs = []; let bad = false;
    try {
      for (const f of files) {
        st.textContent = `กำลังอ่าน ${f.name}…`;
        let p; try { p = parseBook(XLSX.read(await f.arrayBuffer(), { type: 'array', cellDates: true })); } catch (e) { p = null; }
        if (!p) { bad = true; msgs.push(`${f.name}: ไม่ใช่ไฟล์ Flash ที่ระบบรู้จัก (shipping / cod-report ของ Deesay หรือ Export Shipping / COD Export ของฟ้าใส)`); continue; }
        st.textContent = `กำลังบันทึก ${f.name} (${n0(p.rows.length)} รายการ)…`;
        let r = null, done = 0;
        try { for (let i = 0; i < p.rows.length; i += 2000) { r = await Auth.rpc('flash_put', { p_kind: p.kind, p_rows: p.rows.slice(i, i + 2000), p_file: f.name, p_batch: r ? r.batch : null }); done = Math.min(p.rows.length, i + 2000); } }   // ไฟล์ใหญ่ส่งทีละ 2,000 แถว รวมเป็นไฟล์เดียวในประวัติ
        catch (e) { bad = true; msgs.push(`${f.name}: บันทึกได้ ${n0(done)} จาก ${n0(p.rows.length)} พัสดุ แล้วหยุด (${e.message || e}) · อัปไฟล์นี้ซ้ำได้ ไม่นับซ้ำ`); continue; }
        const tot = r.rows || 0, amt = Number(r.amount || 0); const ac = (p.rows.find(x => x.acct) || {}).acct; if (ac) C.acct = ac;   // อัปไฟล์รหัสไหน เปิดรหัสนั้นให้ดู
        msgs.push(`${f.name}: ${ac ? 'รหัส ' + ac + ' · ' : ''}${p.kind === 'ship' ? 'ค่าส่ง' : 'ยอด COD'} ${n0(tot)} พัสดุ · ${p.kind === 'ship' ? 'ค่าส่งรวม ' + n2(amt) : 'ยอดโอน ' + n0(amt)}`);
      }
    } catch (e) { bad = true; msgs.push('บันทึกไม่สำเร็จ: ' + (e.message || e)); }
    C.busy = false; st.className = 'wh-sub ' + (bad ? 'bad' : 'ok'); st.innerHTML = msgs.map(esc).join('<br>');
    loadLog(); load(true);
  }

  // ───── สถานะรายพัสดุ ─────
  function enrich(r) {
    r.ret = r.parcel_type === 'Return'; if (Math.abs(Number(r.other_fee)) < 0.05) r.other_fee = 0;   // ส่วนต่างปัดเศษของ Flash (Total ≠ ผลบวกช่องอื่น ±0.01) ไม่นับเป็นค่าอื่น
    r.cod = !r.ret && Number(r.cod_amount) > 0; r.age = ageOf(r.pickup_date);
    if (r.ret) r.st = 'rp';                                           // พัสดุตีกลับ (ขากลับ)
    else if (r.got != null) r.st = Math.abs(Number(r.got) - Number(r.cod_amount)) > 0.009 ? 'diff' : 'ok';
    else if (r.ret_tracking || r.stock_tab || r.parcel_type === 'ตีกลับ') r.st = 'ret';            // ขาไปที่ Flash ส่งคืน หรือรับคืนแล้ว (ชีทตีกลับ / หน้ารับสินค้าตีกลับ) = ไม่ต้องตามเงิน
    else if (!r.cod) r.st = 'nocod';
    else r.st = r.age > LATE ? 'late' : 'wait';
    r.follow = r.st === 'diff' || (!r.claim && (r.st === 'late' || (r.st === 'ret' && !r.stock_tab)));   // Flash ส่งคืนแล้วแต่ร้านยังไม่ได้รับของ (ไม่อยู่ในชีทตีกลับ / หน้ารับสินค้าตีกลับ) = ยังต้องตาม · อยู่ในรายการเคลมแล้ว = ตามที่หน้ารับสินค้าตีกลับ
    return r;
  }
  const PILL = r => ({
    ok: '<span class="wh-pill">เงินเข้าแล้ว</span>',
    diff: `<span class="wh-pill bad">ยอดเข้าไม่ตรง ${Number(r.got) - Number(r.cod_amount) > 0 ? '+' : '−'}${n0(Math.abs(Number(r.got) - Number(r.cod_amount)))}</span>`,
    late: `<span class="wh-pill bad">ยังไม่เข้า · ${r.age} วัน</span>`,
    wait: `<span class="wh-pill">ยังไม่เข้า · ${r.age} วัน</span>`,
    ret: `<span class="wh-pill ${r.stock_tab || r.claim ? 'cod' : 'bad'}">${r.stock_tab || r.claim ? 'ตีกลับ' : 'ตีกลับ · ยังไม่ได้รับของ'}</span><div class="wh-sub ell" title="${[r.ret_date ? 'Flash ส่งคืน ' + thd(r.ret_date) : '', r.stock_tab ? 'บันทึกรับคืนแล้ว' : r.claim ? 'อยู่ในรายการเคลม' : 'ยังไม่บันทึกรับคืน'].filter(Boolean).join(' · ')}">${[r.ret_date ? 'Flash ส่งคืน ' + thd(r.ret_date) : '', r.stock_tab ? 'บันทึกรับคืนแล้ว' : r.claim ? 'อยู่ในรายการเคลม' : 'ยังไม่บันทึกรับคืน'].filter(Boolean).join(' · ')}</div>`,
    rp: `<span class="wh-pill cod">พัสดุตีกลับ</span><div class="wh-sub">${r.orig_tracking ? 'ขาไป <span class="mono">' + esc(r.orig_tracking) + '</span>' : 'ไม่พบพัสดุขาไป'}</div>`,
    nocod: '<span class="wh-pill">ไม่เก็บเงินปลายทาง</span>',
  })[r.st];
  const FLT = [['follow', 'ต้องตาม', r => r.follow], ['wait', 'ยังไม่เข้า', r => r.st === 'late' || r.st === 'wait'], ['diff', 'ยอดไม่ตรง', r => r.st === 'diff'], ['ret', 'ตีกลับ', r => r.st === 'ret'], ['nofb', 'ไม่พบใน Facebook', r => !r.order_id && r.cod], ['note', 'มีโน้ต', r => !!r.note_kind], ['all', 'ทั้งหมด', () => true]];

  // ───── โหลด / แสดง ─────
  async function load(force) {
    const f = $('codFrom').value, t = $('codTo').value; $('codBtn').classList.remove('dirty');
    if (!f || !t || t < f) { $('stCod').textContent = 'เลือกช่วงวันที่ให้ถูกต้อง'; $('stCod').classList.add('bad'); return; }
    if (!force && C.loaded && C.from === f && C.to === t) return;
    const my = ++C.seq; $('stCod').textContent = 'กำลังโหลด…'; $('stCod').classList.remove('bad'); $('stCod').classList.add('ld');
    try {
      const j = await Auth.rpc('flash_recon', { p_from: f, p_to: t }); if (my !== C.seq) return;
      C.from = f; C.to = t; C.loaded = true; C.all = (j.rows || []).map(enrich).sort((a, b) => (a.pickup_date < b.pickup_date ? -1 : a.pickup_date > b.pickup_date ? 1 : a.tracking < b.tracking ? -1 : 1)); C.allOut = j.cod_outside || [];
      C.accts = j.accts || []; if (!C.accts.some(a => a.acct === C.acct)) C.acct = C.accts.length ? C.accts[0].acct : null;
      $('stCod').classList.remove('ld');
      applyAcct();
    } catch (e) { if (my !== C.seq) return; $('stCod').classList.remove('ld'); $('stCod').classList.add('bad'); $('stCod').textContent = 'โหลดไม่สำเร็จ: ' + (e.message || e); }
  }
  // ───── แยกตามรหัสบัญชี Flash (ไม่ปนกัน) · ทุกตัวเลขในหน้าเป็นของรหัสที่เลือก ─────
  function applyAcct() {
    const a = C.acct, x = C.accts.find(z => z.acct === a) || {};
    $('codAcct').innerHTML = C.accts.map(z => `<button type="button" data-v="${esc(z.acct)}" class="${z.acct === a ? 'on' : ''}">${esc(z.acct)}</button>`).join('');
    $('codAcct').style.display = C.accts.length ? '' : 'none';
    C.rows = (C.all || []).filter(r => (r.acct || null) === a); C.outside = (C.allOut || []).filter(r => (r.acct || null) === a); C.page = 1;
    $('stCod').textContent = x.last_ship || x.last_cod ? `ค่าส่งถึง ${x.last_ship ? thd(x.last_ship) : '—'} · โอนถึง ${x.last_cod ? thd(x.last_cod) : '—'}` : 'ยังไม่มีไฟล์ Flash';
    C.cal = []; render();
    const my = ++C.calSeq; Auth.rpc('flash_cod_cal', { p_from: C.from, p_to: C.to, p_acct: a }).then(c => { if (my === C.calSeq) { C.cal = c || []; renderCal(); } }).catch(() => {});
  }
  function render() {
    const R = C.rows || [], cod = R.filter(r => r.cod && r.st !== 'ret');
    const need = cod.reduce((s, r) => s + Number(r.cod_amount), 0), got = cod.reduce((s, r) => s + Number(r.got || 0), 0);
    const pend = cod.filter(r => r.st === 'late' || r.st === 'wait'), late = pend.filter(r => r.st === 'late');
    const rets = R.filter(r => r.st === 'ret'), retCod = rets.reduce((s, r) => s + Number(r.cod_amount), 0), fee = R.reduce((s, r) => s + Number(r.total), 0);
    const diff = cod.filter(r => r.st === 'diff');
    const set = (id, v, sub) => { $(id).innerHTML = v; $(id + 'S').innerHTML = sub; };
    set('codK1', n0(need), `${n0(cod.length)} พัสดุ COD`);
    set('codK2', n0(got), need ? `${Math.floor(got / need * 1000) / 10}% ของยอดที่ต้องได้${diff.length ? ` · ยอดไม่ตรง ${diff.length} พัสดุ` : ''}` : '—');
    set('codK3', `<span class="uline" data-go="wait">${n0(pend.reduce((s, r) => s + Number(r.cod_amount), 0))}</span>`, `${n0(pend.length)} พัสดุ · ${late.length ? `<span class="bad-t uline" data-go="follow" title="ยอด ${n0(late.reduce((s, r) => s + Number(r.cod_amount), 0))}">เกิน ${LATE} วัน ${n0(late.length)} พัสดุ</span>` : `ไม่มีค้างเกิน ${LATE} วัน`}`);
    set('codK4', `<span class="uline" data-go="ret">${n0(rets.length)}</span>`, `ยอด COD ${n0(retCod)}`);
    const out = R.filter(r => !r.ret).length; set('codK5', n2(fee), out ? `${n0(out)} พัสดุขาไป · เฉลี่ย ${n2(fee / out)} ต่อพัสดุ` : '—');
    // รายวัน (ตามวันที่รับงาน) · 2 ตาราง: ยอด COD / ค่าส่งที่ต้องจ่าย Flash · แยกรหัสบัญชี Flash (หัวกลุ่ม + ยอดรวมกลุ่ม) เมื่อมีมากกว่า 1 รหัส
    const Z = () => ({ n: 0, cn: 0, need: 0, got: 0, pend: 0, pn: 0, late: 0, ret: 0, fr: 0, cf: 0, rm: 0, vat: 0, oth: 0, tot: 0 });
    const add = (o, r) => { o.n++; if (r.cod && r.st !== 'ret') { o.cn++; o.need += +r.cod_amount; o.got += +(r.got || 0); } if (r.st === 'late' || r.st === 'wait') { o.pend += +r.cod_amount; o.pn++; if (r.st === 'late') o.late++; } if (r.st === 'ret') o.ret++;
      o.fr += +r.freight; o.cf += +r.cod_fee; o.rm += +r.remote; o.vat += +r.vat_cod; o.oth += +r.other_fee + +r.return_fee; o.tot += +r.total; };
    const G = {}, T = Z(); R.forEach(r => { const a = r.acct || 'ไม่ระบุรหัส', g = G[a] || (G[a] = { t: Z(), d: {} }); add(g.d[r.pickup_date] || (g.d[r.pickup_date] = Z()), r); add(g.t, r); add(T, r); });
    const accts = Object.keys(G).sort(), multi = accts.length > 1, dash = (v, f) => v ? f(v) : '—';
    const codRow = (o, hl) => `<td>${dash(o.cn, n0)}</td><td>${dash(o.need, n0)}</td><td>${dash(o.got, n0)}</td><td>${o.pend ? `<span class="${hl && o.late ? 'bad-t' : ''}">${n0(o.pend)}</span>${hl ? `<span class="pn">${o.pn} พัสดุ</span>` : ''}` : '—'}</td><td>${dash(o.ret, n0)}</td>`;
    const oth = Math.abs(T.oth) >= 0.005, m2 = v => Math.abs(v) < 0.005 ? '—' : n2(v);   // ไม่มีค่าอื่น ๆ ทั้งช่วง = ซ่อนคอลัมน์ · แถวรายวันที่เป็น 0 แสดง —
    $('codFeeH').innerHTML = `<tr><th class="l">วันที่รับงาน</th><th>พัสดุ (ขาไป + ขากลับ)</th><th>ค่าขนส่ง</th><th>COD Fee</th><th>ห่างไกล</th><th>VAT COD</th>${oth ? '<th>อื่น ๆ</th>' : ''}<th>รวม</th></tr>`;
    const feeRow = (o, hl) => `<td>${n0(o.n)}</td><td>${m2(o.fr, hl)}</td><td>${m2(o.cf, hl)}</td><td>${m2(o.rm, hl)}</td><td>${m2(o.vat, hl)}</td>${oth ? `<td>${m2(o.oth, hl)}</td>` : ''}<td>${hl ? m2(o.tot) : `<b>${m2(o.tot)}</b>`}</td>`;
    const body = (fn, keep) => accts.filter(a => keep(G[a].t)).map(a => (multi ? `<tr class="ui-grp"><td class="l">รหัส <span class="mono">${esc(a)}</span></td>${fn(G[a].t, false)}</tr>` : '') + Object.keys(G[a].d).sort().filter(d => keep(G[a].d[d])).map(d => `<tr><td class="l">${thd(d)}</td>${fn(G[a].d[d], true)}</tr>`).join('')).join('');
    $('codDayB').innerHTML = body(codRow, o => o.cn || o.ret); const noCod = !T.cn && !T.ret; $('codFeeB').innerHTML = body(feeRow, () => true);   // ตาราง COD ไม่แสดงวันที่ไม่มีพัสดุ COD / ตีกลับ
    $('codDayF').innerHTML = R.length && !noCod ? `<tr><td class="l">รวม${multi ? 'ทุกรหัส' : ''}</td>${codRow(T, false)}</tr>` : ''; $('codFeeF').innerHTML = R.length ? `<tr><td class="l">รวม${multi ? 'ทุกรหัส' : ''}</td>${feeRow(T, false)}</tr>` : '';
    ['codDayE', 'codFeeE'].forEach(id => { $(id).style.display = R.length ? 'none' : ''; $(id).textContent = 'ยังไม่มีพัสดุ Flash ในช่วงนี้ · กด "อัปไฟล์" เพื่อเพิ่มไฟล์ค่าส่ง Flash'; });
    if (R.length && noCod) { $('codDayE').style.display = ''; $('codDayE').textContent = 'รหัสนี้ไม่มีพัสดุเก็บเงินปลายทางในช่วงนี้ · ดูค่าส่งได้ที่แท็บค่าส่งต้องจ่าย Flash'; }
    $('codOut').style.display = C.outside.length ? '' : 'none';
    $('codOut').innerHTML = C.outside.length ? `มียอดโอน COD ${n0(C.outside.length)} พัสดุ (${n0(C.outside.reduce((s, r) => s + Number(r.cod), 0))}) ที่ยังไม่มีในไฟล์ค่าส่ง · อัปไฟล์ค่าส่งของวันนั้นเพิ่ม ${info('ยอดโอนที่ไม่มีไฟล์ค่าส่ง', 'พัสดุในไฟล์ยอด COD ที่วันรับงานอยู่ในช่วงที่เลือก แต่ยังไม่พบในไฟล์ค่าส่ง (shipping) · ยังไม่นับในตัวเลขด้านบน')}` : '';
    renderCal(); renderList();
  }
  // ปฏิทินยอดโอน COD (ตามวันที่ Flash โอน) — แบบแท็บปฏิทินรายเดือนในไฟล์ cod-report · 1 เดือน 1 ตาราง จันทร์–อาทิตย์
  function renderCal() {
    const by = {}; (C.cal || []).forEach(x => { by[String(x.d).slice(0, 10)] = x; });
    const [fy, fm] = C.from.split('-').map(Number), [ty, tm] = C.to.split('-').map(Number), out = [];
    const DOW = ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัส', 'ศุกร์', 'เสาร์', 'อาทิตย์'];
    for (let y = fy, m = fm; y < ty || (y === ty && m <= tm); m === 12 ? (y++, m = 1) : m++) {
      const first = new Date(y, m - 1, 1), nd = new Date(y, m, 0).getDate(), lead = (first.getDay() + 6) % 7; let cells = '', tn = 0, ta = 0, td = 0;
      for (let i = 0; i < lead; i++) cells += '<td class="e"></td>';
      for (let d = 1; d <= nd; d++) {
        const k = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, x = by[k], inR = k >= C.from && k <= C.to;
        if (x) { tn += +x.n; ta += +x.amt; td++; }
        cells += `<td class="${inR ? '' : 'out'}${x ? ' has' : ''}"><div class="dn">${d}</div>${x ? `<div class="wh-sub">${n0(x.n)} พัสดุ</div><b>${n0(x.amt)}</b>` : ''}</td>`;
        if ((lead + d) % 7 === 0 && d < nd) cells += '</tr><tr>';
      }
      for (let i = (lead + nd) % 7; i && i < 7; i++) cells += '<td class="e"></td>';
      out.push(`<div class="cod-cal-m"><div class="cod-cal-h"><b>${['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'][m - 1]} ${y + 543}</b><span class="wh-sub">รวม ${n0(tn)} พัสดุ · ${n0(ta)} · โอน ${td} วัน</span></div>
        <table class="cod-cal"><thead><tr>${DOW.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody><tr>${cells}</tr></tbody></table></div>`);
    }
    $('codCal').innerHTML = out.join('');
    $('codCalE').style.display = (C.cal || []).length ? 'none' : '';
  }
  function curList() {
    const f = FLT.find(x => x[0] === C.flt) || FLT[0], q = C.q.toUpperCase().split(/[\s,]+/).filter(Boolean);
    return (C.rows || []).filter(f[2]).filter(r => !q.length || q.some(k => String(r.tracking).includes(k) || String(r.order_id || '').toUpperCase().includes(k) || String(r.order_no || '').toUpperCase().includes(k)));
  }
  function renderList() {
    const R = C.rows || [];
    $('codFlt').innerHTML = FLT.map(([k, l, fn]) => `<button type="button" data-v="${k}" class="${C.flt === k ? 'on' : ''}">${l} · ${n0(R.filter(fn).length)}</button>`).join('');
    const L = curList(), pages = Math.max(1, Math.ceil(L.length / C.size)); if (C.page > pages) C.page = pages;
    const part = L.slice((C.page - 1) * C.size, C.page * C.size);
    $('codListB').innerHTML = part.map(r => `<tr><td>${thd(r.pickup_date)}</td><td class="mono">${esc(r.tracking)}</td><td class="l">${r.order_id ? `<span class="mono">${esc(r.order_id)}</span><div class="wh-sub ell" title="${esc(r.page || '')}">${esc(r.page || '')}</div>` : `<span class="wh-sub">ไม่พบในไฟล์ Facebook</span>${r.recipient ? `<div class="wh-sub">ผู้รับ ${esc(r.recipient)}</div>` : ''}`}</td><td class="l"><span class="ell" title="${esc(r.remark || '')}">${esc(r.remark || '—')}</span></td><td>${r.cod ? n0(r.cod_amount) : '—'}</td><td>${r.got != null ? n0(r.got) : '—'}</td><td>${r.transfer_date ? thd(r.transfer_date) : '—'}</td><td>${PILL(r)}</td><td>${n2(r.total)}</td><td class="l">${noteHtml(r)}</td></tr>`).join('');
    $('codListE').style.display = L.length ? 'none' : ''; $('codListE').textContent = R.length ? 'ไม่มีพัสดุตามตัวกรองนี้' : 'ยังไม่มีพัสดุ Flash ในช่วงนี้';
    $('codPgInfo').textContent = L.length ? `${n0((C.page - 1) * C.size + 1)}–${n0(Math.min(C.page * C.size, L.length))} จาก ${n0(L.length)}` : '';
    $('codPgBtns').innerHTML = pages > 1 ? `<button class="wh-btn sm" data-p="-1" ${C.page <= 1 ? 'disabled' : ''}>‹ ก่อนหน้า</button><span>หน้า ${C.page} / ${pages}</span><button class="wh-btn sm" data-p="1" ${C.page >= pages ? 'disabled' : ''}>ถัดไป ›</button>` : '';
    [...$('codPgSize').children].forEach(b => b.classList.toggle('on', Number(b.dataset.v) === C.size));
  }
  // ───── โน้ตรายพัสดุ (ทีมเห็นร่วมกัน · flash_note) ─────
  const NOTE = { lost: 'สูญหาย', not_ours: 'ตีกลับไม่ใช่ของร้าน', claim: 'รอเคลม', other: 'อื่น ๆ' };   // เรื่องเคลมย้ายไปหน้ารับสินค้าตีกลับ
  const CLM = { open: ['รอเคลม', 'cod'], paid: ['ได้รับยอดเคลมแล้ว', 'good'], reject: ['เคลมไม่ได้', ''] };
  const noteHtml = r => r.claim   // เคลมอยู่ที่หน้ารับสินค้าตีกลับที่เดียว ที่นี่แสดงสถานะ
    ? `<span class="wh-pill ${CLM[r.claim][1]}">${CLM[r.claim][0]}</span><button class="wh-link" type="button" data-claim="${esc(r.tracking)}" style="display:block;margin-top:2px">แสดงรายการเคลม</button>${r.note ? `<button class="cod-nt on" type="button" data-nt="${esc(r.tracking)}" title="${esc(r.note)}"><span class="wh-sub ell">${esc(r.note)}</span></button>` : ''}`
    : r.note_kind
    ? `<button class="cod-nt on" type="button" data-nt="${esc(r.tracking)}" title="${esc((r.note ? r.note + ' · ' : '') + String(r.note_by || '').split('@')[0] + (r.note_at ? ' · ' + thd(ymd(new Date(r.note_at))) : ''))}"><span class="wh-pill${r.note_kind === 'lost' ? ' bad' : r.note_kind === 'claim' ? ' cod' : ''}">${NOTE[r.note_kind]}</span>${r.note ? `<span class="wh-sub ell">${esc(r.note)}</span>` : ''}</button>`
    : `<button class="wh-btn sm" type="button" data-nt="${esc(r.tracking)}">+ โน้ต</button>`;
  const goRet = tr => { C.loaded = false; WHRET.open(tr); };   // กลับมาหน้านี้ = โหลดใหม่ ให้เห็นสถานะเคลมล่าสุด
  function noteDlg(tr) {
    const r = (C.rows || []).find(x => x.tracking === tr); if (!r) return; let k = r.note_kind || 'other';
    $('dlg').innerHTML = `<h2>โน้ตพัสดุ</h2><div class="s"><span class="mono">${esc(r.tracking)}</span>${r.order_id ? ' · ' + esc(r.order_id) : ''} · รับงาน ${thd(r.pickup_date)}${r.cod ? ' · COD ' + n0(r.cod_amount) : ''}</div>
      ${r.order_id ? '<div class="wh-note" style="display:flex;align-items:center;gap:12px;margin:0 0 4px"><span>พัสดุสูญหาย ชำรุด หรือได้รับสินค้าไม่ถูกต้อง บันทึกที่หน้ารับสินค้าตีกลับ</span><button class="wh-btn" id="ntGo" type="button" style="margin-left:auto;white-space:nowrap">ส่งเข้ารายการเคลม</button></div>' : `<div class="wh-seg" id="ntK">${Object.entries(NOTE).filter(([v]) => v === 'lost' || v === 'other' || v === k).map(([v, l]) => `<button type="button" data-v="${v}" class="${k === v ? 'on' : ''}">${l}</button>`).join('')}</div>`}
      <textarea class="wh-in" id="ntTx" rows="3" maxlength="500" placeholder="หมายเหตุอื่นที่ให้ทีมเห็นร่วมกัน" style="height:auto;margin:12px 0;padding:8px 10px;resize:vertical;font-family:inherit;font-weight:400">${esc(r.note || '')}</textarea>
      <div class="wh-sub" id="ntSt" style="margin-bottom:10px"></div>
      <div class="wh-act">${r.note_kind ? '<button class="wh-btn" id="ntDel" type="button" style="margin-right:auto">ลบโน้ต</button>' : ''}<button class="wh-btn" id="ntX" type="button">ยกเลิก</button><button class="wh-btn pri" id="ntOk" type="button">บันทึก</button></div>`;
    $('dlg').classList.remove('wide'); $('ov').classList.add('on');
    const close = () => $('ov').classList.remove('on');
    if ($('ntK')) $('ntK').onclick = e => { const b = e.target.closest('button'); if (!b) return; k = b.dataset.v; [...$('ntK').children].forEach(x => x.classList.toggle('on', x === b)); };
    if ($('ntGo')) $('ntGo').onclick = () => { close(); goRet(tr); };
    const save = async kind => {
      if (kind && k === 'other' && !$('ntTx').value.trim()) { $('ntSt').textContent = 'กรอกหมายเหตุก่อนบันทึก'; $('ntTx').focus(); return; }
      $('ntSt').textContent = 'กำลังบันทึก…'; const bs = [...$('dlg').querySelectorAll('.wh-act button')]; bs.forEach(b => b.disabled = true);
      try { const n = await Auth.rpc('flash_note_set', { p_tracking: tr, p_kind: kind ? k : null, p_note: $('ntTx').value });
        Object.assign(r, n ? { note_kind: n.kind, note: n.note, note_by: n.by_email, note_at: n.at } : { note_kind: null, note: null, note_by: null, note_at: null }); close(); renderList(); }
      catch (e) { $('ntSt').textContent = 'บันทึกไม่สำเร็จ: ' + (e.message || e); bs.forEach(b => b.disabled = false); }
    };
    $('ntOk').onclick = () => save(true); $('ntX').onclick = close; if ($('ntDel')) $('ntDel').onclick = () => save(false);
  }
  const ST_TX = { ok: 'เงินเข้าแล้ว', diff: 'ยอดเข้าไม่ตรง', late: 'ยังไม่เข้า (ค้างเกิน ' + LATE + ' วัน)', wait: 'ยังไม่เข้า', ret: 'ตีกลับ', retw: 'ตีกลับ · ยังไม่ได้รับของ', rp: 'พัสดุตีกลับ (ขากลับ)', nocod: 'ไม่เก็บเงินปลายทาง' };
  function download() {
    const L = curList(); if (!L.length) return;
    const aoa = [['วันที่รับงาน', 'เลขพัสดุ', 'Order No. (Flash)', 'เลขคำสั่งซื้อ', 'เพจ', 'Parcel Type', 'สินค้า', 'COD', 'เงินเข้า', 'วันที่โอน', 'สถานะ', 'ค้าง (วัน)', 'พัสดุตีกลับ / ขาไป', 'แหล่งที่บันทึกรับคืน', 'เคลม', 'โน้ต', 'รายละเอียดโน้ต', 'ค่าขนส่ง', 'COD Fee', 'ห่างไกล', 'VAT COD', 'อื่น ๆ', 'ค่าส่งรวม']];
    L.forEach(r => aoa.push([r.pickup_date, r.tracking, r.order_no || '', r.order_id || '', r.page || '', r.parcel_type || '', r.remark || '', +r.cod_amount, r.got != null ? +r.got : '', r.transfer_date || '', ST_TX[r.st === 'ret' && !r.stock_tab && !r.claim ? 'retw' : r.st], r.st === 'late' || r.st === 'wait' ? r.age : '', r.ret ? r.orig_tracking || '' : r.ret_tracking || '', r.stock_tab || '', r.claim ? CLM[r.claim][0] : '', r.note_kind ? NOTE[r.note_kind] : '', r.note || '', +r.freight, +r.cod_fee, +r.remote, +r.vat_cod, +r.other_fee + +r.return_fee, +r.total]));
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), 'data');
    XLSX.writeFile(wb, `กระทบยอดCOD_Flash_${(FLT.find(x => x[0] === C.flt) || FLT[0])[1]}_${C.from}_${C.to}.xlsx`);
  }
  async function loadLog() {
    try {
      const L = await Auth.rpc('flash_log_list', { p_limit: 10 }) || [];
      $('codLogB').innerHTML = L.map(l => `<tr><td class="l">${thd(ymd(new Date(l.at)))} ${new Date(l.at).toTimeString().slice(0, 5)}</td><td class="l">${l.kind === 'ship' ? 'ค่าส่งรายพัสดุ' : 'ยอด COD ที่โอนเข้า'}</td><td class="l">${esc(l.file_name || '—')}</td><td>${l.d_from ? thd(l.d_from) + (l.d_to !== l.d_from ? ' – ' + thd(l.d_to) : '') : '—'}</td><td>${n0(l.rows)}</td><td>${l.kind === 'ship' ? 'ค่าส่ง ' + n2(l.amount) : 'COD ' + n0(l.amount)}</td><td class="l">${esc(String(l.by_email || '').split('@')[0])}</td></tr>`).join('');
      $('codLogE').style.display = L.length ? 'none' : '';
    } catch (e) { $('codLogB').innerHTML = ''; $('codLogE').style.display = ''; $('codLogE').textContent = 'โหลดประวัติไม่สำเร็จ'; }
  }

  function init() {
    if (C.inited) return; C.inited = true;
    const d = new Date(); $('codFrom').value = ymd(new Date(d.getFullYear(), d.getMonth(), 1)); $('codTo').value = ymd(d); $('codTo').max = ymd(d);
    ['codFrom', 'codTo'].forEach(id => $(id).addEventListener('change', () => $('codBtn').classList.add('dirty')));
    $('codBtn').onclick = () => load(true);
    $('codFile').onchange = e => { const fs = [...e.target.files]; e.target.value = ''; upload(fs); };
    $('codFlt').onclick = e => { const b = e.target.closest('button'); if (!b) return; C.flt = b.dataset.v; C.page = 1; renderList(); };
    $('codQ').oninput = e => { C.q = e.target.value.trim(); C.page = 1; renderList(); };
    $('codPgBtns').onclick = e => { const b = e.target.closest('button'); if (b) { C.page += Number(b.dataset.p); renderList(); $('codListCard').scrollIntoView({ block: 'start' }); } };
    $('codPgSize').onclick = e => { const b = e.target.closest('button'); if (b) { C.size = Number(b.dataset.v); C.page = 1; renderList(); } };
    $('codXls').onclick = download;
    $('codAcct').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.v === C.acct) return; C.acct = b.dataset.v; applyAcct(); };
    $('codTab').onclick = e => { const b = e.target.closest('button'); if (!b) return; const v = b.dataset.v; [...$('codTab').children].forEach(x => x.classList.toggle('on', x === b)); document.querySelectorAll('#v-cod .cod-pane, #v-cod .cod-ti').forEach(x => { x.hidden = x.dataset.p !== v; }); };
    $('codListB').onclick = e => { const b = e.target.closest('[data-nt]'); if (b) noteDlg(b.dataset.nt); const c = e.target.closest('[data-claim]'); if (c) goRet(c.dataset.claim); };
    document.querySelector('#v-cod .wh-kp').onclick = e => { const g = e.target.closest('[data-go]'); if (!g) return; C.flt = g.dataset.go; C.page = 1; renderList(); $('codListCard').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    if (window.UI && UI.enhanceDates) UI.enhanceDates($('v-cod'));
  }
  window.WHCOD = { show() { init(); load(false); loadLog(); } };
})();
