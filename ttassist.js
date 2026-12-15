// ttassist.js (v20261215a) — หน้าอัปโหลด: เมนู "TikTok Assisted" รับไฟล์ export จาก TikTok Ads Manager → tiktok_assisted_daily (RPC tiktok_assisted_upload)
// ใช้เฉพาะคอลัมน์ Assisted (ใส่ตะกร้า / เข้าหน้าสินค้า / ซื้อ / ยอดขาย แบบ 28 วัน) · ค่า Ads / Impression ใช้จากระบบ ไม่อ่านจากไฟล์
// รองรับไฟล์ระดับ Ad (มี Ad ID หรือ Ad name — ระบบหา Ad จากชื่อให้) และระดับ Campaign (มี Campaign ID หรือชื่อ)
// วันที่: คอลัมน์วันที่ (Breakdown: Day) หรือชื่อไฟล์แบบวันเดียว "…-2026-12-08 to 2026-12-08.xlsx" (export ทีละวัน)
// ไฟล์ระดับ Ad ที่มีชื่อบัญชี = ภาพรวมทั้งบัญชีของวันนั้น: อัปแล้วแทนที่ข้อมูล Ad ของวัน+บัญชีนั้นทั้งหมด (ส่งเฉพาะแถวที่ไม่เป็น 0)
// อัปช่วงเดิมซ้ำได้: วัน + Ad / Campaign เดียวกัน = เขียนทับ (ตัวเลข Assisted นับย้อน 28 วัน จึงควรอัปทุกสัปดาห์ แบบย้อน 28 วัน)
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n0 = v => v == null ? '—' : Math.round(v).toLocaleString('en-US');
  const norm = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const numOf = v => { if (v == null || v === '' || v === '-') return null; const n = parseFloat(String(v).replace(/,/g, '')); return isFinite(n) ? n : null; };
  // หัวคอลัมน์ที่รู้จัก (ตัวพิมพ์เล็ก ตัดช่องว่างซ้ำ) — TikTok เปลี่ยนชื่อได้ จึงจับหลายแบบ
  const COLS = {
    date: h => /^(date|day|by day|stat time|stat_time_day|time|วันที่)$/.test(h) || /^(date|day)\b/.test(h),
    ad_id: h => /^ad id$/.test(h),
    ad_name: h => /^ad name$/.test(h),
    campaign_id: h => /^campaign id$/.test(h),
    campaign_name: h => /^campaign name$/.test(h),
    item_id: h => /^(video id|tiktok video id|post id|tiktok post id|item id)$/.test(h),
    assisted_atc: h => /^assisted add to (basket|cart) \(shop\)$/.test(h),
    assisted_atc_unique: h => /^assisted unique add to (basket|cart) \(shop\)$/.test(h),
    assisted_ppv: h => /^assisted product page views \(shop\)$/.test(h),
    assisted_ppv_unique: h => /^assisted unique product page views \(shop\)$/.test(h),
    assisted_purchases: h => /^assisted purchases \(shop\)$/.test(h),
    assisted_gmv: h => /^assisted gross revenue \(shop\)$/.test(h),
    assisted_shop_pv: h => /^assisted shop page views \(shop\)$/.test(h)
  };
  const TH_M = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const thD = s => { const [y, m, d] = String(s || '').split('-').map(Number); return y ? `${d} ${TH_M[m - 1]} ${y + 543}` : '—'; };
  let parsed = [];   // [{ file, account, level, rows, from, to, err }]

  function toIsoDate(v) {
    if (v == null || v === '') return null;
    if (v instanceof Date && !isNaN(v)) { const z = n => String(n).padStart(2, '0'); return `${v.getFullYear()}-${z(v.getMonth() + 1)}-${z(v.getDate())}`; }
    if (typeof v === 'number' && v > 30000 && v < 80000) { const d = new Date(Math.round((v - 25569) * 86400000)); return d.toISOString().slice(0, 10); }
    const s = String(v).trim(); let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/); if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
    m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/); if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;   // วัน/เดือน/ปี
    return null;
  }
  const accountOf = name => (String(name).replace(/^.*[\\/]/, '').match(/^(.+?)-(Campaign|Ad|Ad[ _]?group)[ _]Report/i) || [])[1] || String(name).replace(/\.[^.]+$/, '');

  async function readFile(f) {
    const buf = await f.arrayBuffer();
    const wb = XLSX.read(buf, { type: 'array', cellDates: true });
    const ws = wb.Sheets[wb.SheetNames[0]];
    const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null });
    const txt = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: null });   // รหัส (Ad ID / Campaign ID / Video ID) อ่านเป็นข้อความ กันเลขยาวเพี้ยน
    const hi = aoa.findIndex(r => (r || []).some(c => norm(c) === 'campaign name' || norm(c) === 'ad name' || norm(c) === 'ad id'));
    if (hi < 0) return { file: f.name, err: 'ไม่พบหัวตาราง (Campaign name / Ad ID) — เช็คว่าเป็นไฟล์ export จาก TikTok Ads Manager' };
    const head = aoa[hi].map(norm), idx = {};
    for (const k of Object.keys(COLS)) idx[k] = head.findIndex(h => COLS[k](h));
    let fileDate = null;
    if (idx.date < 0) {
      const m = String(f.name).match(/(\d{4}-\d{2}-\d{2})\s*to\s*(\d{4}-\d{2}-\d{2})/i);
      if (m && m[1] === m[2]) fileDate = m[1];
      else return { file: f.name, err: m ? 'ไฟล์นี้รวมหลายวันแต่ไม่แยกรายวัน — export ทีละวัน หรือเลือกแยกรายวัน (Breakdown: Day)' : 'ไฟล์ไม่มีวันที่ — export ทีละวัน (ชื่อไฟล์มีวันที่) หรือเลือกแยกรายวัน (Breakdown: Day)' };
    }
    if (idx.assisted_atc < 0 && idx.assisted_ppv < 0) return { file: f.name, err: 'ไม่พบคอลัมน์ Assisted (เช่น Assisted add to basket (shop))' };
    const level = idx.ad_id >= 0 || idx.ad_name >= 0 ? 'ad' : 'campaign';
    if (level === 'campaign' && idx.campaign_id < 0 && idx.campaign_name < 0) return { file: f.name, err: 'ไม่พบ Ad ID / Ad name / Campaign ID / Campaign name' };
    const account = accountOf(f.name);
    const extraIdx = head.map((h, i) => [h, i]).filter(([h, i]) => /^assisted /.test(h) && !Object.values(idx).includes(i) && !/\(website\)/.test(h));
    const rows = [], dates = new Set(); let total = 0;
    if (fileDate) dates.add(fileDate);
    for (let ri = hi + 1; ri < aoa.length; ri++) {
      const r = aoa[ri], rt = txt[ri] || [];
      if (!r || r.every(c => c == null || c === '')) continue;
      const first = norm(r[0]); if (/^total/.test(first)) continue;
      const d = fileDate || toIsoDate(r[idx.date]); if (!d) continue;
      dates.add(d); total++;
      const g = k => idx[k] >= 0 ? r[idx[k]] : null, gt = k => idx[k] >= 0 && rt[idx[k]] != null ? String(rt[idx[k]]).trim() : null;
      const adId = gt('ad_id'), adName = g('ad_name') != null ? String(g('ad_name')).trim() : null;
      const cId = gt('campaign_id');
      const cName = g('campaign_name') != null ? String(g('campaign_name')).trim() : null;
      const entity = level === 'ad' ? (adId && adId !== '-' ? adId : (adName ? 'name:' + adName : null)) : (cId || (cName ? 'name:' + cName : null));
      if (!entity || entity === '-') continue;
      for (const v of [adId, cId, gt('item_id')]) if (v != null && v !== '' && v !== '-' && !/^\d{6,}$/.test(v)) return { file: f.name, err: `รหัส (Ad / Campaign / Video ID) ถูกแปลงเป็นตัวเลข เช่น ${v} — ตอน export เลือกให้รหัสเป็นข้อความ หรือเปิดไฟล์ CSV ตรงจาก Ads Manager โดยไม่บันทึกผ่าน Excel` };
      const vals = ['assisted_atc', 'assisted_atc_unique', 'assisted_ppv', 'assisted_ppv_unique', 'assisted_purchases', 'assisted_gmv', 'assisted_shop_pv'].map(k => numOf(g(k)));
      if (vals.every(v => !v)) continue;   // แถวที่เป็น 0 ทั้งหมดไม่ต้องส่ง
      const extra = {}; extraIdx.forEach(([h, i]) => { const v = numOf(r[i]); if (v != null) extra[h] = v; });
      rows.push({ stat_date: d, level, entity_id: entity, account_name: account, campaign_id: cId, campaign_name: cName, ad_id: adId && adId !== '-' ? adId : null, ad_name: adName,
        item_id: gt('item_id'),
        assisted_atc: numOf(g('assisted_atc')), assisted_atc_unique: numOf(g('assisted_atc_unique')), assisted_ppv: numOf(g('assisted_ppv')), assisted_ppv_unique: numOf(g('assisted_ppv_unique')),
        assisted_purchases: numOf(g('assisted_purchases')), assisted_gmv: numOf(g('assisted_gmv')), assisted_shop_pv: numOf(g('assisted_shop_pv')), extra });
    }
    if (!dates.size) return { file: f.name, err: 'ไม่มีแถวข้อมูลที่มีวันที่' };
    const ds = [...dates].sort();
    // ระดับ Ad + รู้บัญชี: แทนที่ทั้งวันของบัญชีนั้น (แถวที่หายไปหรือกลายเป็น 0 จะไม่ค้างของเก่า)
    const replace = level === 'ad' && account ? ds.map(d => ({ stat_date: d, account_name: account })) : null;
    return { file: f.name, account, level, rows, total, replace, from: ds[0], to: ds[ds.length - 1], atc: rows.reduce((s, r) => s + (r.assisted_atc || 0), 0) };
  }

  function renderPreview() {
    const ok = parsed.filter(p => !p.err);
    $('taPreview').innerHTML = !parsed.length ? '' : `<table class="ui-table" style="margin-top:14px"><thead><tr><th>ไฟล์</th><th>บัญชี</th><th>ระดับ</th><th style="text-align:center">ช่วงวันที่</th><th style="text-align:center">แถวที่มีตัวเลข</th><th style="text-align:center">Assisted add to cart</th></tr></thead><tbody>${parsed.map(p => p.err
      ? `<tr><td>${esc(p.file)}</td><td colspan="5" style="color:var(--bad)">${esc(p.err)}</td></tr>`
      : `<tr><td>${esc(p.file)}</td><td>${esc(p.account)}</td><td>${p.level === 'ad' ? 'Ad (รายคลิป)' : 'Campaign'}</td><td style="text-align:center">${thD(p.from)} – ${thD(p.to)}</td><td style="text-align:center">${n0(p.rows.length)} / ${n0(p.total)}</td><td style="text-align:center">${n0(p.atc)}</td></tr>`).join('')}</tbody></table>`;
    $('taGo').disabled = !ok.length;
    $('taMsg').textContent = ok.length ? `พร้อมอัป ${ok.length} ไฟล์ · วันที่ซ้ำกับที่อัปไว้จะถูกเขียนทับ` : '';
  }

  async function onFiles(files) {
    parsed = []; $('taMsg').textContent = 'กำลังอ่านไฟล์…';
    for (const f of files) { try { parsed.push(await readFile(f)); } catch (e) { parsed.push({ file: f.name, err: 'อ่านไฟล์ไม่ได้: ' + e.message }); } }
    renderPreview();
  }

  async function upload() {
    const ok = parsed.filter(p => !p.err); if (!ok.length) return;
    $('taGo').disabled = true; let n = 0, unm = 0, unmA = 0, fi = 0;
    const cleared = new Set();   // วัน + บัญชีที่ล้างของเก่าไปแล้วในรอบนี้ (หลายไฟล์ของวันเดียวกันจะไม่ลบกันเอง)
    try {
      for (const p of ok) {
        fi++;
        for (let i = 0; i === 0 || i < p.rows.length; i += 2000) {
          $('taMsg').textContent = `กำลังอัปไฟล์ ${fi} / ${ok.length}: ${p.file}…`;
          const { data, error } = await Auth.client.rpc('tiktok_assisted_upload', { p_rows: p.rows.slice(i, i + 2000), p_file: p.file, p_replace: i === 0 && p.replace ? p.replace.filter(x => { const k = x.stat_date + '|' + x.account_name; if (cleared.has(k)) return false; cleared.add(k); return true; }) : null });
          if (error) throw new Error(p.file + ': ' + error.message);
          n += (data && data.rows) || 0; unm += (data && data.unmatched_campaigns) || 0; unmA += (data && data.unmatched_ads) || 0;
        }
      }
      $('taMsg').textContent = `อัปเสร็จ ${ok.length} ไฟล์ ${n0(n)} แถว` + (unm ? ` · ${n0(unm)} แถวหา Campaign ในระบบไม่เจอ` : '') + (unmA ? ` · ${n0(unmA)} แถวหา Ad ในระบบไม่เจอ (ไม่ขึ้นในหน้า TikTok Ads)` : ''); parsed = []; $('taFile').value = ''; renderPreview(); loadStatus();
    } catch (e) { $('taMsg').textContent = 'อัปไม่สำเร็จ: ' + e.message; $('taGo').disabled = false; }
  }

  async function loadStatus() {
    const el = $('taStatus'); if (!el) return;
    const { data, error } = await Auth.client.rpc('tiktok_assisted_status');
    if (error) { el.innerHTML = `<div style="color:var(--bad)">${esc(error.message)}</div>`; return; }
    el.innerHTML = !data || !data.length ? '<div style="color:var(--text3);padding:10px 0">ยังไม่มีข้อมูลที่อัป</div>'
      : `<table class="ui-table"><thead><tr><th>บัญชี</th><th>ระดับ</th><th style="text-align:center">มีข้อมูล</th><th style="text-align:center">จำนวนวัน</th><th style="text-align:center">แถว</th><th style="text-align:center">อัปล่าสุด</th></tr></thead><tbody>${data.map(r => `<tr><td>${esc(r.account_name || '—')}</td><td>${r.level === 'ad' ? 'Ad (รายคลิป)' : 'Campaign'}</td><td style="text-align:center">${thD(r.date_from)} – ${thD(r.date_to)}</td><td style="text-align:center">${n0(r.days)}</td><td style="text-align:center">${n0(r.rows)}</td><td style="text-align:center">${r.last_upload ? new Date(r.last_upload).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}</td></tr>`).join('')}</tbody></table>`;
  }

  function mount() {
    const p = $('ttAssistPanel'); if (!p || p.dataset.ready) { loadStatus(); return; }
    p.dataset.ready = '1';
    p.innerHTML = `<div class="card">
      <div class="section-title">อัปไฟล์ Assisted จาก TikTok Ads Manager</div>
      <div style="font-size:13px;color:var(--text2);line-height:1.7;margin-bottom:12px">
        วิธี export: Ads Manager → Reporting / Campaign → เลือกระดับ <b>Ad</b> · ใส่คอลัมน์ Ad name (มี Ad ID ด้วยยิ่งดี) และคอลัมน์ Assisted (shop) · <b>export ทีละวัน</b> (ไม่ต้องแก้ชื่อไฟล์) หรือช่วงหลายวันแบบแยกรายวัน (Breakdown: Day) · เลือกหลายไฟล์พร้อมกันได้ · ไม่ต้องมี Cost
        <span class="ui-i" data-tip="ระบบใช้เฉพาะคอลัมน์ Assisted (ใส่ตะกร้า / เข้าหน้าสินค้า / ซื้อ / ยอดขาย) · ค่า Ads และ Impression ใช้จากระบบเหมือนเดิม · ตัวเลข Assisted นับย้อน 28 วัน วันเก่ายังเปลี่ยนได้ จึงควรอัปวันเดิมซ้ำทุกสัปดาห์ (ย้อน 28 วัน) วันที่ซ้ำจะถูกแทนที่ทั้งวัน · ชื่อบัญชีและวันที่อ่านจากชื่อไฟล์ (เช่น Fimiq B-Campaign Report-2026-12-08 to 2026-12-08.xlsx) · ไฟล์ที่ไม่มี Ad ID ระบบหา Ad จากชื่อ Ad ในบัญชีเดียวกัน">ⓘ</span>
      </div>
      <input type="file" id="taFile" accept=".xlsx,.xls,.csv" multiple>
      <div id="taPreview"></div>
      <div style="display:flex;gap:10px;align-items:center;margin-top:14px"><button class="btn btn-primary" id="taGo" disabled>อัปโหลด</button><span id="taMsg" style="font-size:13px;color:var(--text2)"></span></div>
    </div>
    <div class="card" style="margin-top:14px"><div class="section-title">ข้อมูลที่อัปแล้ว</div><div id="taStatus"></div></div>`;
    $('taFile').addEventListener('change', e => onFiles([...e.target.files]));
    $('taGo').addEventListener('click', upload);
    loadStatus();
  }
  window.ttAssist = { mount, _readFile: readFile };
})();
