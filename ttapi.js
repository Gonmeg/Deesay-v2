// ttapi.js (2026-12-26) — เหลือเฉพาะส่วนของหน้า Creator Performance · ส่วนของหน้าภาพรวม TikTok ย้ายไป tthub.js
// ttapi.js (v20261113a) — ตารางช่องทาง: เพิ่มแถว รวมเฉพาะ Conversion คู่กับ รวมทั้งหมด · แถว Ads สร้างการรับรู้: มี %Ads เทียบยอดขายรวม + ยอดแยกตามบัญชี Ads · กราฟ GMV แสดงแกนตัวเลขซ้าย / ขวา
// ttapi.js (v20261105a) — ทราฟฟิกร้าน: วางโครงครั้งเดียวตั้งแต่เปิดหน้า (ตารางแยกแหล่งแสดงตั้งแต่แรก) · โหลดซ้ำ / เปลี่ยนช่วง แทนตัวเลขในที่เดิม — กันหน้าเด้ง
// ttapi.js (v20261021f) — คอลัมน์เป้าดูอย่างเดียว (tt_gmv_target_range) · ตั้งเป้าที่หน้าเป้าหมาย KPI › TikTok GMV
// ttapi.js (v20261021e) — เป้า GMV เป็นคอลัมน์ "เป้า" หน้าคอลัมน์ GMV (กดตัวเลขเพื่อแก้ เฉพาะผู้ดูแล) · เอาการ์ดเป้าออก
// ttapi.js (v20261021c) — เอาตาราง "ประสิทธิภาพแต่ละช่องทาง" ออก (ซ้ำกับมุมมอง GMV) · รอบ Live เรียงล่าสุดก่อน
// ttapi.js (v20261021a) — หน้าภาพรวม TikTok 2 มุมมอง (ยอดขายจริง / GMV ตาม TikTok) · ตารางแบ่งแบบ TikTok (แอฟฟิลิเอต / ผู้ขาย × ไลฟ์ / วิดีโอ / การ์ดสินค้า) + ค่า Ads
// ttapi.js (v20261006d) — (d) ตัวกรอง ทุกคน / KOL / Affiliate บนแถบด้านบน (dashboard: cpTypeOk) ใช้กับส่วน Commission + ป้ายประเภทหลังชื่อ (cpKindBadge)
// ttapi.js (v20261006c) — มุมมองใหม่จาก TikTok Shop API · โหลดครั้งแรกที่เปิดหน้าภาพรวม TikTok / Creator Performance
//   ภาพรวม TikTok  → ตาราง "ยอดขายแยกตามช่องทาง" จาก API (แทนช่อง Order Channel ในไฟล์) · ทราฟฟิกร้าน (Impression → เข้าชม → ยอด) · ผลงานรายรอบ Live
//   (v20261006c) ตัดส่วนที่ซ้ำ: GMV ในทราฟฟิก (ซ้ำกับกราฟยอดขาย / ตารางช่องทาง) · ยอดขายครีเอเตอร์ในส่วน Commission (ซ้ำกับการ์ดด้านบน) · Top 10 ครีเอเตอร์ 3 ตาราง (รวมเป็นตารางเดียวที่กรองได้)
//   Creator Performance (วิธีนับ API) → Commission ที่จ่ายจริงต่อครีเอเตอร์ · แยก Open (เปิด) / Target (ปิด) · คอนเทนต์ที่ขายได้
// RPC: tiktok_traffic_daily · tiktok_lives_list · creator_commission_api · creator_content_api
(function () {
  const num = v => Number(v) || 0;
  const pct = (a, b) => (b > 0 ? (a / b) * 100 : 0);
  const pctTxt = (a, b, d = 1) => (b > 0 ? pct(a, b).toFixed(d) + '%' : '—');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const baht = v => fmt(Math.round(num(v)));

  // ⓘ แบบเดียวกับทั้งเว็บ
  const info = (id, html) => `<span class="ads-info-wrap" style="position:relative;display:inline-block;"><span onclick="toggleFbeInfo('${id}')" aria-label="ดูคำอธิบายเพิ่มเติม" style="cursor:pointer;color:var(--text3);font-size:12px;font-weight:400;">ⓘ</span><div id="${id}" class="ads-info-popover" style="display:none;text-transform:none;letter-spacing:normal;font-family:'Sarabun',sans-serif;position:absolute;top:20px;left:0;background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:10px 12px;font-size:11px;line-height:1.6;white-space:normal;width:320px;z-index:50;box-shadow:0 4px 16px rgba(0,0,0,0.3);color:var(--text2);font-weight:400;">${html}</div></span>`;
  // (2026-11-03) หน้าตาแบบ C: ช่องตัวเลขในแถบเดียว (ui-metric) แทนการ์ดแยก
  const kpi = (title, value, sub, tip) => `<div class="ui-metric is-static"><span class="ui-metric-l">${title}${tip ? ' ' + tip : ''}</span><span class="ui-metric-v" data-fit>${value}</span><span class="sa-md"><span>${sub || '&nbsp;'}</span></span></div>`;
  function box(pageId, id, beforeId) {
    let el = document.getElementById(id);
    if (!el) {
      const page = document.getElementById(pageId); if (!page) return null;
      el = document.createElement('div'); el.id = id;
      let before = beforeId && document.getElementById(beforeId);
      while (before && before.parentElement && before.parentElement !== page) before = before.parentElement;   // ขึ้นไปถึงกล่องชั้นนอกสุดในหน้า
      if (before && before.parentElement === page) page.insertBefore(el, before); else page.appendChild(el);
    }
    return el;
  }
  // ตารางแบ่งหน้า (ตัวแบ่งหน้า + ต่อหน้า แบบเดียวกับทั้งเว็บ)
  const pagers = {};
  function pagedTable(key, rows, rowHtml, cols) {
    const st = (pagers[key] = pagers[key] || { page: 1 }); st.rows = rows; st.rowHtml = rowHtml; st.cols = cols;
    const size = pgSize(), total = Math.max(1, Math.ceil(rows.length / size));
    if (st.page > total) st.page = total;
    const body = document.getElementById(key + '-body');
    if (body) body.innerHTML = rows.length ? rows.slice((st.page - 1) * size, st.page * size).map(rowHtml).join('') : `<tr><td colspan="${cols}" class="empty">ไม่มีข้อมูลในช่วงนี้</td></tr>`;
    renderPagerHtml(key + '-pager', st.page, total, `ttApi.go_${key.replace(/-/g, '_')}`);
    window.ttApi['go_' + key.replace(/-/g, '_')] = p => { st.page = p; pagedTable(key, st.rows, st.rowHtml, st.cols); };
  }

  // ================= Creator Performance (วิธี API): Commission + คอนเทนต์ =================
  let _crSeq = 0, _crType = 'all', _crCh = 'all', _crArgs = null;
  const CT_LABEL = { open: 'เปิด', target: 'ปิด', both: 'เปิด + ปิด' };
  const kb = h => (typeof cpKindBadge === 'function' ? cpKindBadge(h) : '');   // (d) ป้าย KOL / Affiliate / บัญชีร้าน
  const ctBadge = t => `<span style="display:inline-block;padding:1px 8px;border-radius:10px;font-size:11px;background:${t === 'target' ? 'rgba(167,139,250,0.18)' : t === 'both' ? 'rgba(251,191,36,0.18)' : 'rgba(74,222,128,0.15)'};color:${t === 'target' ? '#a78bfa' : t === 'both' ? '#fbbf24' : '#4ade80'};">${CT_LABEL[t] || t}</span>`;
  async function renderCreatorExtras(from, to, on, handle) {
    _crArgs = [from, to, on, handle];
    const el = box('page-creatorperf', 'ttapi-creator', null);
    if (!el) return;
    const host = document.getElementById('cp-content'); if (host && el.parentNode !== host) host.appendChild(el);
    if (!on) { el.innerHTML = ''; el.style.display = 'none'; return; }
    el.style.display = 'block';
    const seq = ++_crSeq;
    el.innerHTML = `
      <div class="section-divider"><span><i class="ui-ic ic-money"></i> ครีเอเตอร์ · Commission · คอนเทนต์ (TikTok API) ${info('ttapi-cr-info', '<b>ที่มา:</b> Affiliate API ของ TikTok Shop — ทุกออเดอร์ที่ TikTok จ่าย Commission ให้ครีเอเตอร์<br><b>ยอดขาย</b> = ยอดสุทธิของออเดอร์ (ไม่นับยกเลิก / คืน) · 1 ออเดอร์นับให้ครีเอเตอร์ที่ได้ Commission มากสุด<br><b>Commission</b> = ที่ TikTok จ่ายครีเอเตอร์ · <b>Ads Commission</b> = ส่วนที่จ่ายผ่าน GMV Max<br><b>ยอดต่อ 1</b> = ยอดขาย ÷ (Commission + Ads Commission)<br><b>กรองช่องทาง</b> (Live / คลิป / โชว์เคส): ยอดขายเป็นของช่องทางนั้น แต่ Commission เป็นของทั้งคน (TikTok ไม่แยกตามช่องทาง) จึงไม่คำนวณ % และยอดต่อ 1<br><b>เปิด (Open Collaboration)</b> = ครีเอเตอร์คนไหนก็หยิบสินค้าไปขายได้ ตามอัตรา Commission ที่ร้านเปิดไว้<br><b>ปิด (Target Collaboration)</b> = ร้านเชิญครีเอเตอร์เฉพาะคน ตั้งอัตราเฉพาะ (ส่วนใหญ่คือ KOL ที่จ้าง — Commission จึงต่ำ เพราะจ่ายค่าจ้างแยก ดูหน้า KOL)<br><b>ตัวกรองด้านบน</b> ทุกคน / KOL / Affiliate ใช้กับส่วนนี้ด้วย · ป้ายหลังชื่อ = กลุ่มของครีเอเตอร์ (KOL = มีงานในไฟล์ทีม KOL)')}</span></div>
      <div id="ttapi-cr-kpis" class="ui-metrics sa-strip2" style="margin-bottom:16px;"></div>
      <div class="card" style="margin-bottom:16px;"><div class="section-header"><div class="section-title">เปิด vs ปิด</div></div>
        <div class="table-wrap"><table><thead><tr><th>แบบ</th><th>ครีเอเตอร์</th><th>ออเดอร์</th><th>ยอดขาย</th><th>สัดส่วนยอด</th><th>Commission</th><th>Ads Commission</th><th>% Commission</th><th>ยอดเฉลี่ย / คน</th><th>Commission เฉลี่ย / คน</th></tr></thead><tbody id="ttapi-ct-cmp"><tr><td colspan="10" class="empty">กำลังโหลด...</td></tr></tbody></table></div></div>
      <div class="card" style="margin-bottom:16px;"><div class="section-header"><div class="section-title">ครีเอเตอร์ทั้งหมด (กดชื่อเพื่อดูรายละเอียด)</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <div class="toggle-group">${[['all', 'ทุกช่องทาง'], ['live', 'Live'], ['video', 'คลิป'], ['other', 'โชว์เคส / ลิงก์']].map(([k, l]) => `<button class="toggle-btn ${_crCh === k ? 'active' : ''}" onclick="ttApi.setCrCh('${k}')">${l}</button>`).join('')}</div>
          <div class="toggle-group">${[['all', 'เปิด + ปิด'], ['open', 'เปิด'], ['target', 'ปิด']].map(([k, l]) => `<button class="toggle-btn ${_crType === k ? 'active' : ''}" onclick="ttApi.setCrType('${k}')">${l}</button>`).join('')}</div>
        </div></div>
        <div class="table-wrap"><table><thead><tr><th>ครีเอเตอร์</th><th>แบบ</th><th>ยอดขาย</th><th>ออเดอร์</th><th>Commission</th><th>Ads Commission</th><th>% ของยอด</th><th>ยอดต่อ 1</th>${_crType === 'all' ? '<th>Live / คลิป / อื่นๆ</th>' : ''}<th>คอนเทนต์</th></tr></thead><tbody id="ttapi-cr-body"><tr><td colspan="10" class="empty">กำลังโหลด...</td></tr></tbody></table></div><div id="ttapi-cr-pager"></div></div>
      <div class="card" style="margin-bottom:20px;"><div class="section-header"><div class="section-title">คอนเทนต์ที่ขายได้${handle ? ' — @' + esc(handle) : ''}</div></div>
        <div class="table-wrap"><table><thead><tr><th>ประเภท</th><th>ครีเอเตอร์</th><th>คอนเทนต์</th><th>ยอดขาย</th><th>ออเดอร์</th><th>Commission</th><th>ขายช่วง</th></tr></thead><tbody id="ttapi-ct-body"><tr><td colspan="7" class="empty">กำลังโหลด...</td></tr></tbody></table></div><div id="ttapi-ct-pager"></div></div>`;
    try {
      const [cr, ct] = await Promise.all([supaRpc('creator_commission_api', { p_from: from, p_to: to }, true), supaRpc('creator_content_api', { p_from: from, p_to: to, p_handle: handle || null, p_limit: 500 }, true)]);
      if (seq !== _crSeq) return;
      const typeOk = h => (typeof cpTypeOk === 'function' ? cpTypeOk(h) : true);   // (d) ตัวกรอง ทุกคน / KOL / Affiliate
      const base = handle ? cr.filter(r => r.creator === String(handle).toLowerCase()) : cr.filter(r => typeOk(r.creator));
      const ctRows = handle ? ct : ct.filter(r => typeOk(r.creator));
      const sum = (arr, k) => arr.reduce((t, r) => t + num(r[k]), 0);
      const S = { rev: sum(base, 'revenue'), com: sum(base, 'commission'), ads: sum(base, 'shop_ads_commission'), ct: sum(base, 'contents') };
      const op = base.filter(r => num(r.open_orders) > 0), tg = base.filter(r => num(r.target_orders) > 0);
      const O = { n: op.length, ord: sum(op, 'open_orders'), rev: sum(op, 'open_rev'), com: sum(op, 'open_com'), ads: sum(op, 'open_ads') };
      const G = { n: tg.length, ord: sum(tg, 'target_orders'), rev: sum(tg, 'target_rev'), com: sum(tg, 'target_com'), ads: sum(tg, 'target_ads') };
      document.getElementById('ttapi-cr-kpis').innerHTML =
        kpi('Commission', baht(S.com), pctTxt(S.com, S.rev) + ' ของยอดครีเอเตอร์ · ' + fmt(base.length) + ' คน') +
        kpi('เปิด (Open)', baht(O.rev), `${fmt(O.n)} คน · Commission ${baht(O.com)}`) +
        kpi('ปิด (Target)', baht(G.rev), `${fmt(G.n)} คน · Commission ${baht(G.com)}`) +
        kpi('Ads Commission (GMV Max)', baht(S.ads), '') +
        kpi('คอนเทนต์ที่ขายได้', fmt(S.ct), '');
      const cmpRow = (label, X) => `<tr><td>${label}</td><td>${fmt(X.n)}</td><td>${fmt(X.ord)}</td><td>${baht(X.rev)}</td><td>${pctTxt(X.rev, O.rev + G.rev)}</td><td>${baht(X.com)}</td><td>${X.ads ? baht(X.ads) : '—'}</td><td>${pctTxt(X.com, X.rev)}</td><td>${X.n ? baht(X.rev / X.n) : '—'}</td><td>${X.n ? baht(X.com / X.n) : '—'}</td></tr>`;
      const all = { n: base.length, ord: O.ord + G.ord, rev: O.rev + G.rev, com: O.com + G.com, ads: O.ads + G.ads };
      document.getElementById('ttapi-ct-cmp').innerHTML = cmpRow(ctBadge('open') + ' Open Collaboration', O) + cmpRow(ctBadge('target') + ' Target Collaboration', G) + cmpRow('<b>รวม</b>', all).replace('<tr>', '<tr style="font-weight:700;">');
      // ตารางรายคน: ทั้งหมด = ยอดรวมของคนนั้น · เปิด / ปิด = เฉพาะยอดแบบนั้น
      const pick = (r, k) => _crType === 'all' ? num(r[{ ord: 'orders', rev: 'revenue', com: 'commission', ads: 'shop_ads_commission' }[k]]) : num(r[_crType + '_' + { ord: 'orders', rev: 'rev', com: 'com', ads: 'ads' }[k]]);
      // กรองช่องทาง: ยอดเฉพาะช่องทางนั้น (Commission / ออเดอร์ยังเป็นของทั้งคน เพราะ TikTok ไม่แยก Commission ตามช่องทาง)
      const chRev = r => _crCh === 'all' ? null : num(r['rev_' + _crCh]);
      const rows = (_crType === 'all' ? base : _crType === 'open' ? op : tg)
        .map(r => ({ r, ord: pick(r, 'ord'), rev: chRev(r) ?? pick(r, 'rev'), com: pick(r, 'com'), ads: pick(r, 'ads') }))
        .filter(x => x.rev > 0).sort((x, y) => y.rev - x.rev);
      const bar = r => { const t = num(r.revenue) || 1; const seg = (v, c) => `<span style="display:inline-block;height:8px;width:${(num(v) / t * 100).toFixed(1)}%;background:${c};"></span>`;
        return `<div title="Live ${baht(r.rev_live)} · คลิป ${baht(r.rev_video)} · อื่นๆ ${baht(r.rev_other)}" style="width:120px;background:var(--bg3);border-radius:4px;overflow:hidden;display:flex;">${seg(r.rev_live, '#f472b6')}${seg(r.rev_video, '#60a5fa')}${seg(r.rev_other, '#c8a96e')}</div>`; };
      pagedTable('ttapi-cr', rows, x => { const r = x.r, cost = x.com + x.ads;
        return `<tr><td style="font-family:'Sarabun',sans-serif;font-size:11px;"><a href="javascript:void(0)" onclick="selectCpCreator('${esc(r.creator)}')" style="color:inherit;text-decoration:underline dotted;">@${esc(r.creator)}</a>${kb(r.creator)}</td><td>${ctBadge(r.collab)}</td><td>${baht(x.rev)}</td><td>${fmt(x.ord)}</td><td>${baht(x.com)}</td><td>${x.ads ? baht(x.ads) : '—'}</td><td>${_crCh === 'all' ? pctTxt(x.com, x.rev) : '—'}</td><td>${_crCh === 'all' && cost > 0 ? baht(x.rev / cost) : '—'}</td>${_crType === 'all' ? `<td>${bar(r)}</td>` : ''}<td>${fmt(r.contents)}</td></tr>`; }, _crType === 'all' ? 10 : 9);
      const TYPE = { LIVE: 'Live', VIDEO: 'คลิป', SHOWCASE: 'โชว์เคส', LINKSHARE: 'ลิงก์', SHOP: 'ร้าน' };
      pagedTable('ttapi-ct', ctRows, r => {
        const link = r.content_type === 'VIDEO' ? `<a href="https://www.tiktok.com/@${encodeURIComponent(r.creator)}/video/${encodeURIComponent(r.content_id)}" target="_blank" rel="noopener" style="color:var(--blue,#60a5fa);">เปิดคลิป ↗</a>`
          : `<span style="font-family:'Sarabun',sans-serif;font-size:11px;color:var(--text3);">${esc(r.content_id)}</span>`;
        return `<tr><td>${TYPE[r.content_type] || esc(r.content_type || '—')}</td><td style="font-family:'Sarabun',sans-serif;font-size:11px;">@${esc(r.creator)}${kb(r.creator)}</td><td>${link}</td><td>${baht(r.revenue)}</td><td>${fmt(r.orders)}</td><td>${baht(r.commission)}</td><td style="white-space:nowrap;">${r.first_date === r.last_date ? r.first_date : r.first_date + ' – ' + r.last_date}</td></tr>`;
      }, 7);
    } catch (e) {
      if (seq === _crSeq) document.getElementById('ttapi-cr-kpis').innerHTML = `<div class="error-banner" style="display:block;">โหลด Commission ไม่สำเร็จ: ${esc(e.message)}</div>`;
    }
  }

  function setCrType(t) { _crType = t; if (t !== 'all') _crCh = 'all'; if (_crArgs) renderCreatorExtras(..._crArgs); }
  function setCrCh(c) { _crCh = c; if (c !== 'all') _crType = 'all'; if (_crArgs) renderCreatorExtras(..._crArgs); }
  window.ttApi = { renderCreatorExtras, setCrType, setCrCh };
})();
