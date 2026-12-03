// admtargets.js (v20261022c) — ตัวเลขเต็มทุกช่อง (ไม่ย่อเป็น k / M)
// admtargets.js (v20261022b) — คอลัมน์ "รวม 12 เดือน" + เตือนเมื่อแผนรายเดือนไม่เท่าเป้าทั้งปี · ยกยอดเฉพาะส่วนที่ขาด
// admtargets.js (v20261022a) — หน้า Admin › "ตั้งเป้ายอดขาย" (ตารางแบบ Excel)
// แถว = ช่องทางย่อย (TikTok: แอฟฟิลิเอต / ผู้ขาย ไลฟ์ / วิดีโอ / การ์ดสินค้า · Facebook: เพจ · Shopee / Lazada: ร้าน) · คอลัมน์ = ทั้งปี + 12 เดือน
//   พิมพ์ "ทั้งปี" → 12 เดือนแบ่งตามจำนวนวันให้เอง · พิมพ์ทับรายเดือน = ล็อกเดือนนั้น (สีส้ม) เดือนที่เหลือแบ่งส่วนที่เหลือ รวมเท่าทั้งปี
//   ลบให้ว่าง: ช่องเดือน = กลับไปแบ่งอัตโนมัติ · ช่องทั้งปี = ลบเป้าแถวนั้น · Enter / กดที่อื่น = บันทึก · Esc = ยกเลิก
//   ใช้ได้เฉพาะผู้ดูแลระบบ + คนที่มีสิทธิ์แก้ KPI · RPC kpi_sales_targets / kpi_sales_targets_save (ตรวจสิทธิ์ฝั่งเซิร์ฟเวอร์)
(function () {
  'use strict';
  const CHS = ['TikTok', 'Facebook', 'Shopee', 'Lazada'];
  const MS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n0 = v => v == null || isNaN(+v) ? '' : Math.round(+v).toLocaleString('en-US');
  const short = v => { v = +v || 0; const a = Math.abs(v); return a >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : a >= 1e3 ? Math.round(v / 1e3) + 'k' : String(Math.round(v)); };
  const thisYear = () => new Date(Date.now() + 7 * 3600000).getUTCFullYear();
  let S = { ch: 'TikTok', year: thisYear(), data: null, seq: 0, embed: false, onSave: null };   // (2026-12-03) embed = แสดงในหน้าเป้าหมาย KPI (ช่องทาง / ปี ใช้ของหน้านั้น)

  async function load() {
    const my = ++S.seq, box = $('atBody'); if (!box) return;
    box.innerHTML = '<div class="at-empty">กำลังโหลด…</div>';
    try { const d = await Auth.rpc('kpi_sales_targets', { p_year: S.year, p_channel: S.ch }); if (my !== S.seq) return; S.data = d; draw(); }
    catch (e) { box.innerHTML = `<div class="at-empty" style="color:var(--red,#dc2626);">โหลดไม่สำเร็จ: ${esc(e.message || e)}</div>`; }
  }
  // (2026-12-03) บันทึกทีละรายการตามลำดับที่แก้ — คำตอบของรอบก่อนจะไม่ทับผลของรอบหลัง
  let saveQ = Promise.resolve();
  function save(p) { const y = S.year, ch = S.ch; saveQ = saveQ.then(() => saveNow(p, y, ch)).catch(() => {}); return saveQ; }
  async function saveNow(p, y, ch) {
    const box = $('atBody'), same = () => S.year === y && S.ch === ch; if (box && same()) box.style.opacity = '.6';
    try { const d = await Auth.rpc('kpi_sales_targets_save', { p_year: y, p_channel: ch, p }); if (same()) S.data = d; if (S.onSave) S.onSave(); }
    catch (e) { if (typeof uiAlert === 'function') uiAlert('บันทึกไม่สำเร็จ', { text: e.message || String(e), tone: 'bad' }); else console.error(e); }
    if (box) box.style.opacity = ''; if (same()) draw();
  }
  function edit(td, cur, onSave) {
    if (td.querySelector('input')) return;
    td.innerHTML = `<input class="at-in" inputmode="numeric" value="${cur == null ? '' : n0(cur)}">`;
    const inp = td.querySelector('input'); inp.focus(); inp.select();
    let done = false;
    const fin = ok => { if (done) return; done = true; if (!ok) return draw(); const v = String(inp.value || '').replace(/[^\d.]/g, ''); onSave(v === '' ? null : String(Math.round(+v))); };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') fin(true); else if (e.key === 'Escape') fin(false); else if (e.key === 'Tab') { e.preventDefault(); fin(true); } });
    inp.addEventListener('blur', () => fin(true));
  }
  window.atAnnual = (td, k) => { const r = S.data.rows.find(x => x.k === k); edit(td, r && r.annual, v => save({ annual: { [k]: v } })); };
  window.atMonth = (td, k, i) => {
    const r = S.data.rows.find(x => x.k === k); if (!r) return;
    const m = (r.months || [])[i]; const ym = `${S.year}-${String(i + 1).padStart(2, '0')}`;
    edit(td, m && m.is_override ? m.plan : (m && m.plan != null ? Math.round(+m.plan) : null), v => save({ months: { [ym]: { [k]: v } } }));
  };
  window.atCh = c => { S.ch = c; load(); syncHash(); };
  window.atYear = y => { S.year = +y; load(); syncHash(); };
  const syncHash = () => { if (S.embed) return; try { history.replaceState(null, '', `#targets?ch=${encodeURIComponent(S.ch)}&y=${S.year}`); } catch (e) {} };

  function draw() {
    const box = $('atBody'); if (!box || !S.data) return;
    const rows = S.data.rows || [];
    const tot = { annual: 0, m: Array(12).fill(0) };
    rows.forEach(r => { tot.annual += +r.annual || 0; (r.months || []).forEach((x, i) => { tot.m[i] += +x.plan || 0; }); });
    const bad = [];
    const body = rows.map(r => {
      const has = r.annual != null && +r.annual > 0;
      const sumM = (r.months || []).reduce((a, x) => a + (+x.plan || 0), 0), diff = has ? Math.round(sumM - +r.annual) : 0;
      const nOv = (r.months || []).filter(x => x.is_override).length;
      if (has && Math.abs(diff) >= 1) bad.push({ label: r.label, diff });
      const chk = !has ? '<td class="at-chk">—</td>'
        : Math.abs(diff) < 1 ? `<td class="at-chk ok" data-tip="${nOv ? 'แก้เอง ' + nOv + ' เดือน · เดือนที่เหลือปรับให้แล้ว รวมเท่าเป้าทั้งปีพอดี' : 'แบ่งอัตโนมัติ รวมเท่าเป้าทั้งปีพอดี'}">✓ พอดี</td>`
        : `<td class="at-chk ng" data-tip="${diff > 0 ? 'เดือนที่แก้เองรวมกันเกินเป้าทั้งปี เดือนที่เหลือเลยเป็น 0 แล้วก็ยังเกิน' : 'แก้เองครบทุกเดือน แต่รวมกันไม่ถึงเป้าทั้งปี'}">⚠ ${diff > 0 ? 'เกิน' : 'ขาด'} ${n0(Math.abs(diff))}</td>`;
      return `<tr><td class="l" title="${esc(r.label)}">${esc(r.label)}<div class="at-sub">ทำได้ปีนี้ ${n0(r.ytd) || 0}</div></td>
        <td class="at-an" onclick="atAnnual(this,'${esc(r.k)}')" data-tip="พิมพ์เป้าทั้งปี · ลบให้ว่าง = ลบเป้าแถวนี้">${has ? n0(r.annual) : '<span class="at-add">＋ ตั้งเป้า</span>'}</td>
        ${(r.months || []).map((x, i) => `<td class="${x.is_override ? 'at-ov' : ''}${has ? '' : ' at-off'}"${has ? ` onclick="atMonth(this,'${esc(r.k)}',${i})" data-tip="${x.is_override ? 'แก้เอง · ลบให้ว่าง = กลับไปแบ่งอัตโนมัติ' : 'แบ่งอัตโนมัติ · พิมพ์ทับเพื่อล็อกเดือนนี้'}"` : ''}>${x.plan != null ? n0(x.plan) : '—'}</td>`).join('')}${chk}</tr>`;
    }).join('');
    const yrs = [S.year - 1, S.year, S.year + 1].map(v => `<option value="${v}"${v === S.year ? ' selected' : ''}>ปี ${v + 543}</option>`).join('');
    const warn = bad.length ? `<div class="at-warn">⚠ แผนรายเดือนไม่เท่าเป้าทั้งปี ${bad.length} แถว: ${bad.map(b => `<b>${esc(b.label)}</b> ${b.diff > 0 ? 'เกิน' : 'ขาด'} ${n0(Math.abs(b.diff))}`).join(' · ')} — ปรับเดือนที่แก้เอง หรือแก้เป้าทั้งปีให้ตรงกัน</div>` : '';
    box.innerHTML = (S.embed ? `<div class="at-top"><b style="font-size:13px;">ตั้งเป้า ${esc(S.ch)} ปี ${S.year + 543}</b></div>` : '') + `<div class="at-top"${S.embed ? ' style="display:none;"' : ''}><div class="at-pills">${CHS.map(c => `<button type="button" class="at-pill${c === S.ch ? ' on' : ''}" onclick="atCh('${c}')">${c}</button>`).join('')}</div>
        <span style="flex:1;"></span><select class="at-yr" onchange="atYear(this.value)">${yrs}</select>
        <a class="at-link" href="dashboard.html?page=kpi&tab=sales">ดูผลที่หน้าเป้าหมาย KPI ↗</a></div>${warn}
      <div class="at-wrap"><table class="at-tbl"><thead><tr><th class="l">${S.ch === 'Facebook' ? 'เพจ' : S.ch === 'TikTok' ? 'แถว (GMV ตาม TikTok)' : 'ร้าน'}</th><th>ทั้งปี</th>${MS.map(m => `<th>${m}</th>`).join('')}<th>รวม 12 เดือน</th></tr></thead>
      <tbody>${body || '<tr><td colspan="15" class="at-empty">ไม่มีข้อมูล</td></tr>'}</tbody>
      <tfoot><tr><td class="l">รวม</td><td>${tot.annual ? n0(tot.annual) : '—'}</td>${tot.m.map(v => `<td>${v ? n0(v) : '—'}</td>`).join('')}<td></td></tr></tfoot></table></div>
      <div class="at-hint">พิมพ์ช่อง <b>ทั้งปี</b> → 12 เดือนแบ่งตามจำนวนวันให้เอง · แก้รายเดือนได้ พิมพ์ทับ (ช่องสีส้ม = แก้เอง) เดือนที่ยังไม่ได้แก้จะปรับให้รวมเท่าทั้งปีเอง · ช่อง <b>รวม 12 เดือน</b> บอกว่าพอดีกับเป้าทั้งปีไหม · Enter บันทึก · Esc ยกเลิก<br>
      เดือนไหนทำไม่ถึง ส่วนที่ขาดยกไปเพิ่มเป้าเดือนถัดไปให้อัตโนมัติ · เดือนที่ทำเกิน ไม่ไปลดเป้าเดือนอื่น (ดูที่หน้าเป้าหมาย KPI)</div>`;
  }

  // (2026-12-03) หน้าเป้าหมาย KPI › ปุ่ม "ตั้งเป้า" — ใช้ช่องทาง / ปีของหน้านั้น · onSave = ให้หน้านั้นโหลดผลใหม่ตอนปิด
  window.openTargetsFor = (ch, y, onSave) => { S.embed = true; S.onSave = onSave || null; if (CHS.includes(ch)) S.ch = ch; if (+y > 2000) S.year = +y; load(); };
  // เปิดจากลิงก์ admin.html#targets?ch=Facebook&y=2026
  window.openAdminTargets = () => {
    const m = /#targets\?(.*)$/.exec(location.hash || ''); if (m) { const q = new URLSearchParams(m[1]); if (CHS.includes(q.get('ch'))) S.ch = q.get('ch'); if (+q.get('y') > 2000) S.year = +q.get('y'); }
    load();
  };

  if (!$('atStyle')) {
    const st = document.createElement('style'); st.id = 'atStyle'; st.textContent = `
.at-top { display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:12px; }
.at-pills { display:flex; gap:6px; } .at-pill { border:1px solid var(--border, #e5e7eb); background:transparent; border-radius:20px; padding:6px 14px; font-size:13px; color:inherit; cursor:pointer; font-family:inherit; opacity:.8; }
.at-pill.on { background:#b8862f; border-color:#b8862f; color:#fff; font-weight:700; opacity:1; }
.at-yr { border:1px solid var(--border, #e5e7eb); background:transparent; color:inherit; border-radius:9px; padding:6px 10px; font-family:inherit; font-size:13px; }
.at-link { font-size:12.5px; color:#b8862f; text-decoration:none; }
.at-wrap { overflow-x:auto; }
.at-tbl { width:100%; border-collapse:collapse; font-size:12px; min-width:1400px; }   /* ตัวเลขยอดขายเต็ม ไม่ย่อ */
.at-tbl th { font-size:11px; opacity:.65; font-weight:600; padding:8px 4px; border-bottom:1px solid var(--border, #e5e7eb); text-align:center; }
.at-tbl td { padding:9px 4px; border-bottom:1px solid var(--border, #e5e7eb); text-align:center; font-variant-numeric:tabular-nums; white-space:nowrap; cursor:pointer; }
.at-tbl th.l, .at-tbl td.l { text-align:left; width:260px; max-width:260px; overflow:hidden; text-overflow:ellipsis; cursor:default; }
.at-sub { font-size:10.5px; opacity:.55; font-weight:400; }
.at-tbl td.at-an { font-weight:700; background:rgba(184,134,47,.10); border-left:1px solid rgba(184,134,47,.35); border-right:1px solid rgba(184,134,47,.35); }
.at-tbl td.at-ov { background:rgba(245,158,11,.16); font-weight:700; }
.at-tbl td.at-off { opacity:.4; cursor:default; }
.at-tbl td:hover:not(.l):not(.at-off) { outline:1.5px solid #b8862f; outline-offset:-2px; }
.at-tbl tfoot td { font-weight:700; cursor:default; border-bottom:0; }
.at-add { opacity:.55; font-weight:400; }
.at-in { width:100%; max-width:120px; text-align:right; padding:4px 6px; font-size:12.5px; border:1.5px solid #b8862f; border-radius:6px; background:var(--bg, #fff); color:inherit; font-family:inherit; }
.at-hint { font-size:11.5px; opacity:.6; margin-top:10px; line-height:1.6; }
.at-empty { padding:24px; text-align:center; opacity:.6; }
.at-tbl td.at-chk { cursor:default; font-weight:700; font-size:12px; } .at-tbl td.at-chk.ok { color:#16a34a; } .at-tbl td.at-chk.ng { color:#dc2626; background:rgba(220,38,38,.08); }
.at-warn { background:rgba(220,38,38,.08); border:1px solid rgba(220,38,38,.35); color:#b91c1c; border-radius:10px; padding:9px 12px; font-size:12.5px; margin-bottom:12px; line-height:1.6; }`;
    document.head.appendChild(st);
  }
})();
