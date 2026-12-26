// ttcontent.js — (2026-12-26) หน้าผลงานคอนเทนต์ TikTok แบบใหม่ · โหลดหลัง sales.js และ hublists.js เสมอ (loadTtContentJs ใน dashboard.html)
//   กล่องบน: ยอดชมทั้งช่อง + กราฟรายวัน (กดตัวเลขเพื่อเปลี่ยนกราฟ) · คลิปทั้งหมด · ที่มาของยอดชม · ผู้ติดตามออนไลน์รายชั่วโมง · คอมเมนต์รอตอบ
// ที่มา: ตัวเลขทั้งช่องรายวัน = tiktok_account_daily · คลิป = tiktok_videos (ยอดสะสมถึงรอบดึงล่าสุด)
//   ผู้ติดตาม / ค่าเฉลี่ยกลุ่มความงาม / ชั่วโมงออนไลน์ / คอมเมนต์รอตอบ = RPC tiktok_content_page (ไม่ขึ้นกับช่วงวันที่)
// ยอดชมของคลิปเป็นยอดสะสม คลิปเก่ามีเวลาสะสมนานกว่า จึงไม่เทียบคลิปเดือนนี้กับเดือนก่อน
(function () {
  'use strict';
  const K = window._ovKit, { esc, num, css, chipS, buckets, mLbl } = K;
  const $ = id => document.getElementById('tc-' + id), info = (id, h) => fbeInfoIcon('tc-i-' + id, h), BL = '--ch-tiktok';
  const DATA_START = '2026-08-12', PER = 10, LS_COLS = 'ttc_cols_v2';   // ข้อมูลรายวันเริ่ม 11 ส.ค. 2026 (ผู้ติดตามสุทธิต้องมีวันก่อนหน้า 1 วัน)
  const S = window._ttcState = window._ttcState || { m: 'v', cmp: true, q: '', t: { k: 'views', d: -1, pg: 1, per: PER }, c: { ask: true, pg: 1, per: PER } };
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0), bkk = s => new Date(Date.parse(s) + 7 * 36e5).toISOString();   // เวลาไทย
  const safe = u => /^https:\/\//.test(u || '') ? u : '';
  const p2 = v => v == null ? '—' : (v * 100).toFixed(2) + '%', p1 = v => v == null ? '—' : (v * 100).toFixed(1) + '%', dash = v => v == null ? '—' : fmt(v);
  const ratio = (a, b) => b ? a / b : null, eng = x => x.lk + x.co + x.sh;

  // ===== ตัวเลขทั้งช่อง (กดเพื่อแสดงในกราฟ) =====
  const DAY_NOTE = 'นับตามวันที่เกิดขึ้นจริง <b>รวม</b>คลิปเก่าและคลิปใหม่ทุกคลิปของช่อง';
  const MET = {
    v: { l: 'ยอดชมทั้งช่อง', g: 'ยอดชม', tip: `จำนวนครั้งที่คลิปของช่องถูกรับชม ${DAY_NOTE}<br><b>รวม</b> ยอดชมจาก Ads · <b>ไม่รวม</b> คลิปของครีเอเตอร์ และ Live` },
    pv: { l: 'เข้าชมโปรไฟล์', g: 'เข้าชมโปรไฟล์', tip: 'จำนวนครั้งที่มีผู้เปิดหน้าโปรไฟล์ของช่อง ตามที่ TikTok นับ' },
    bio: { l: 'คลิกลิงก์ในโปรไฟล์', g: 'คลิกลิงก์ในโปรไฟล์', tip: 'จำนวนครั้งที่มีผู้คลิกลิงก์บนหน้าโปรไฟล์ของช่อง<br><b>ไม่รวม</b> การคลิกตะกร้าสินค้าในคลิป' },
    fo: { l: 'ผู้ติดตามเพิ่มสุทธิ', g: 'ผู้ติดตามเพิ่มสุทธิ', tip: 'ผู้ติดตามวันสุดท้ายของช่วง − ผู้ติดตามของวันก่อนเริ่มช่วง<br>หักผู้ที่เลิกติดตามแล้ว' },
    er: { l: 'Engagement Rate', g: 'Engagement Rate', tip: `<b>Engagement Rate</b> = (ไลก์ + คอมเมนต์ + แชร์) ÷ ยอดชม ของทั้งช่อง<br>${DAY_NOTE} และยอดชมจาก Ads<br><b>ค่าเฉลี่ยกลุ่มความงาม</b> เป็นค่าที่ TikTok คำนวณจากช่องในหมวดเดียวกัน` }
  };
  const TILES = ['pv', 'bio', 'fo', 'er'];

  // ===== คอลัมน์ของตารางคลิป =====
  const srcOf = n => x => x.src ? num((x.src.find(s => s.impression_source === n) || {}).percentage) : null;
  const COL = {
    views: ['ยอดชม', 'ยอดชมสะสมตั้งแต่โพสต์ถึงรอบข้อมูลล่าสุด <b>รวม</b>ยอดชมจาก Ads', x => x.v, dash],
    er: ['Engagement Rate', '(ไลก์ + คอมเมนต์ + แชร์) ÷ ยอดชมของคลิป', x => ratio(eng(x), x.v), p2],
    time: ['ดูเฉลี่ย (วินาที)', 'ระยะเวลารับชมเฉลี่ยต่อครั้ง', x => x.time, v => v == null ? '—' : v.toFixed(1)],
    full: ['ดูจนจบ', 'สัดส่วนการรับชมที่ดูจนจบคลิป คลิปสั้นมักสูงกว่าคลิปยาว', x => x.full, p1],
    foryou: ['จากหน้าฟีด', 'สัดส่วนยอดชมที่มาจากหน้าฟีด (For You)', srcOf('For You'), p1],
    search: ['จากการค้นหา', 'สัดส่วนยอดชมที่มาจากการค้นหา', srcOf('Search'), p1],
    date: ['วันที่โพสต์', 'วันและเวลาที่โพสต์คลิป', x => x.at, v => when(v)],
    perday: ['ยอดชมต่อวัน', 'ยอดชมสะสม ÷ จำนวนวันตั้งแต่โพสต์ ใช้เทียบคลิปใหม่กับคลิปเก่า', x => x.v / x.age, v => fmt(Math.round(v))],
    likes: ['ไลก์', 'จำนวนไลก์ของคลิป', x => x.lk, dash], comments: ['คอมเมนต์', 'จำนวนคอมเมนต์ของคลิป <b>รวม</b>คอมเมนต์ของร้าน', x => x.co, dash], shares: ['แชร์', 'จำนวนครั้งที่แชร์คลิป', x => x.sh, dash],
    lr: ['อัตราไลก์', 'ไลก์ ÷ ยอดชม', x => ratio(x.lk, x.v), p2], cr: ['อัตราคอมเมนต์', 'คอมเมนต์ ÷ ยอดชม', x => ratio(x.co, x.v), p2], sr: ['อัตราแชร์', 'แชร์ ÷ ยอดชม', x => ratio(x.sh, x.v), p2],
    hours: ['เวลารับชม (ชม.)', 'ระยะเวลารับชมรวมทุกครั้งของคลิป', x => x.hrs, v => v == null ? '—' : v.toLocaleString('en-US', { maximumFractionDigits: 1 })],
    follow: ['จากผู้ติดตาม', 'สัดส่วนยอดชมที่มาจากหน้ากำลังติดตาม', srcOf('Follow'), p1], profile: ['จากโปรไฟล์', 'สัดส่วนยอดชมที่มาจากหน้าโปรไฟล์ของช่อง', srcOf('Personal Profile'), p1],
    sound: ['จากหน้าเสียง', 'สัดส่วนยอดชมที่มาจากหน้าเสียงที่ใช้ในคลิป', srcOf('Sound'), p1], dm: ['จากข้อความ', 'สัดส่วนยอดชมที่มาจากการส่งคลิปทางข้อความ', srcOf('Direct Message'), p1], others: ['จากแหล่งอื่น', 'สัดส่วนยอดชมที่ TikTok ไม่ระบุแหล่ง', srcOf('Others'), p1]
  };
  const DEF = ['views', 'er', 'time', 'full', 'foryou', 'search'], MAXC = 9;
  let cols = (() => { try { const x = JSON.parse(localStorage.getItem(LS_COLS)).filter(k => COL[k]).slice(0, MAXC); return x.length ? x : [...DEF]; } catch (e) { return [...DEF]; } })();
  const saveCols = () => { try { localStorage.setItem(LS_COLS, JSON.stringify(cols)); } catch (e) {} };
  const when = s => { const b = bkk(s); return `${dLbl(b.slice(0, 10))} ${b.slice(11, 16)}`; };

  // คัดคอมเมนต์ที่เป็นคำถามจากคำในข้อความ
  const QW = ['ไหม', 'มั้ย', 'หรือ', 'ยังไง', 'เท่าไร', 'เท่าไหร่', 'กี่', 'ที่ไหน', 'อะไร', 'เมื่อไร', 'เมื่อไหร่', 'ราคา', 'ส่ง', 'สั่ง', 'ซื้อ', 'มีขาย', 'สอบถาม', '?'], isAsk = c => QW.some(w => String(c.text || '').includes(w));

  function injectCss() {
    K.injectCss(); if (document.getElementById('tc-css')) return;
    const st = document.createElement('style'); st.id = 'tc-css';
    st.textContent = `
.tc .ov2-big{font-size:48px}.tc .ov2-chart{height:236px}.tc .ov2-nums{grid-template-columns:repeat(6,minmax(0,1fr))}.tc-n,.tc .ov2-nums .ov2-pick{padding:14px 8px 16px 18px;border-left:1px solid var(--border);min-width:0}.tc .ov2-nums>:first-child{border-left:0;padding-left:24px}
.tc .ov2-nums b{display:block;font-size:24px;line-height:1.4;white-space:nowrap}.tc .ov2-nums .ov2-d{min-height:44px;align-content:flex-start}.tc .ov2-onl b{display:block;font-size:24px;line-height:1.4}.tc .ov2-pick{cursor:pointer}.tc .ov2-pick:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.tc-lg{display:flex;align-items:center;gap:6px 14px;font-size:13px;color:var(--text3)}.tc-lg i{display:inline-block;width:18px;height:3px;margin-right:6px;vertical-align:middle;background:var(${BL})}.tc-lg i.b{height:0;background:none;border-top:2px dashed var(--orange)}.tc-lg label{display:inline-flex;align-items:center;gap:6px;cursor:pointer}.tc-lg input{margin:0;accent-color:var(--accent)}body:not(.light-theme) .tc-lg input{color-scheme:dark}
.tc-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.tc-2>section{min-width:0}.tc-act{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.tc-act input[type=text]{width:220px;height:36px;box-sizing:border-box;padding:0 12px;border:1px solid var(--border);border-radius:6px;background:var(--bg);color:var(--text);font:inherit;font-size:13px}.tc-m{position:relative}.tc-m .metrics-panel{width:290px}
.tc-t{width:100%;border-collapse:collapse;table-layout:fixed;font-size:14px}.tc-t th{padding:0 4px 10px;font-size:13px;font-weight:500;color:var(--text3);text-align:center;white-space:nowrap;background:none;border:0;border-bottom:1px solid var(--border)}.tc-t td{height:74px;padding:0 6px;text-align:center;color:var(--text);background:none;border:0;border-bottom:1px solid var(--row-border,var(--border))}
.tc-t th:first-child,.tc-t td:first-child{text-align:left;padding-left:24px}.tc-t th:last-child,.tc-t td:last-child{padding-right:24px}.tc-t th button{border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer}.tc-t th button:hover,.tc-t th[aria-sort] button{color:var(--text)}
.tc-p{display:flex;align-items:center;gap:12px;min-width:0;color:inherit;text-decoration:none}.tc-th{flex:none;width:42px;height:56px;border-radius:4px;background:var(--bg3);overflow:hidden}.tc-th img{display:block;width:100%;height:100%;object-fit:cover}.tc-p>span:last-child{flex:1;min-width:0}.tc-p b{display:block;font-weight:600;line-height:1.7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tc-p:hover b{text-decoration:underline;text-underline-offset:3px}
.tc-t small{display:block;font-size:12px;line-height:1.5;color:var(--text3)}.tc-b{display:block;height:8px;margin:4px 8px 0;background:var(--bg3)}.tc-b i{display:block;height:100%;background:var(${BL})}.tc-e{display:block;line-height:1.7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tc-cm td{height:58px}.tc-w2{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;line-height:1.7;text-align:left;overflow-wrap:anywhere}.tc-lk{color:var(--text)}.tc-g{color:var(--text3);font-size:13px}.tc-t td.empty{padding:28px 24px;text-align:center!important;color:var(--text3)}.tc-pg{padding:0 24px 16px}
.tc-s{display:grid;grid-template-columns:128px minmax(0,1fr) 62px;align-items:center;gap:14px;padding:0 24px;height:42px;font-size:14px}.tc-s>span:nth-child(2){height:12px;background:var(--bg3)}.tc-s i{display:block;height:100%;background:var(${BL})}.tc-s b{text-align:right;font-size:16px}.tc-hc{position:relative;height:212px;margin:0 24px 16px}
.tc-seg{display:flex;gap:6px}.tc-seg button{border:1px solid var(--border);border-radius:6px;background:none;padding:6px 12px;font:inherit;font-size:13px;color:var(--text2);cursor:pointer}.tc-seg button:hover{color:var(--text)}.tc-seg button[aria-pressed="true"]{background:var(--bg3);border-color:var(--text3);color:var(--text);font-weight:700}
.tc.sk .ov2-big,.tc.sk .ov2-nums b,.tc.sk .ov2-onl b,.tc.sk .tc-s b{color:var(--text3);opacity:.5}.tc.sk .tc-pg{height:62px}
@media (max-width:1100px){.tc .ov2-nums{grid-template-columns:repeat(3,minmax(0,1fr))}.tc-2{grid-template-columns:minmax(0,1fr)}}
@media (max-width:700px){.tc .ov2-nums{grid-template-columns:repeat(2,minmax(0,1fr))}.tc-w{overflow-x:auto}.tc-w .tc-t{min-width:820px}}`;
    document.head.appendChild(st);
  }

  const blank = (n, c) => Array.from({ length: n }, () => `<tr><td colspan="${c}">&nbsp;</td></tr>`).join('');
  const SRC = [['foryou', 'หน้าฟีด (For You)'], ['search', 'การค้นหา'], ['profile', 'โปรไฟล์'], ['follow', 'ผู้ติดตาม'], ['x', 'อื่น ๆ']];
  function shell(root) {
    injectCss(); if (root.querySelector('.tc')) return;
    if (root._tc) ['chart', 'hc'].forEach(k => { if (root._tc[k]) { root._tc[k].destroy(); root._tc[k] = null; } });
    const pick = k => `<div class="ov2-pick" role="button" tabindex="0" style="--m:var(${BL})" data-tcm="${k}"><span class="ov2-lb">${MET[k].l}${info(k, MET[k].tip)}</span><b id="tc-${k}">—</b><span class="ov2-d" id="tc-${k}d">&nbsp;</span></div>`;
    const box = (id, l, tip) => `<div class="tc-n"><span class="ov2-lb">${l}${info(id, tip)}</span><b id="tc-${id}">—</b><span class="ov2-d" id="tc-${id}d">&nbsp;</span></div>`;
    root.innerHTML = `<div class="ov2 tc sk">
      <section class="ov2-box" aria-label="ตัวเลขหลัก"><div class="ov2-top"><div class="ov2-l"><div class="ov2-pick" role="button" tabindex="0" data-tcm="v"><span class="ov2-lb">${MET.v.l}${info('v', MET.v.tip)}</span><b class="ov2-big" id="tc-v">—</b><span class="ov2-d" id="tc-vd">&nbsp;</span></div>
        <div class="ov2-onl"><span class="ov2-lb">ยอดชมเฉลี่ยต่อวัน${info('av', 'ยอดชมทั้งช่อง ÷ จำนวนวันที่มีข้อมูล<br>บรรทัดล่างแบ่งช่วงที่เลือกเป็นครึ่งแรกและครึ่งหลัง เพื่อดูว่ายอดชมกำลังเพิ่มขึ้นหรือลดลง')}</span><b id="tc-av">—</b><span class="ov2-d" id="tc-avd" style="display:block;min-height:42px">&nbsp;</span></div></div>
        <div class="ov2-r"><div class="ov2-h"><h2><span id="tc-gt">ยอดชม</span><span id="tc-g">รายวัน</span>${info('g', 'กดตัวเลขในกล่องนี้เพื่อเปลี่ยนกราฟ<br><b>เส้นประ</b> = วันเดียวกันของช่วงก่อนหน้า<br>TikTok ส่งตัวเลขช้า 1–2 วัน')}</h2><span class="tc-lg" id="tc-leg">&nbsp;</span></div><div class="ov2-chart"><canvas id="tc-c"></canvas></div></div></div>
        <div class="ov2-nums">${TILES.map(pick).join('')}${box('n', 'คลิปที่โพสต์', 'จำนวนคลิปของช่องที่โพสต์ในช่วงที่เลือก<br><b>ไม่รวม</b> คลิปของครีเอเตอร์')}${box('un', 'คอมเมนต์รอตอบ', 'คอมเมนต์ของลูกค้าที่ช่องยังไม่ได้ตอบ <b>รวม</b>ทุกช่วงเวลา ไม่ขึ้นกับวันที่ที่เลือก<br><b>ไม่รวม</b> คอมเมนต์ของช่องเอง')}</div></section>
      <section class="ov2-box"><div class="ov2-h ov2-th"><h2>คลิปทั้งหมด${info('tb', 'คลิปที่โพสต์ในช่วงที่เลือก <b>ไม่รวม</b>คลิปของครีเอเตอร์<br><b>ยอดชม</b> เป็นยอดสะสมถึงรอบข้อมูลล่าสุด คลิปที่โพสต์ก่อนจึงมีเวลาสะสมยอดนานกว่า<br>ผลรวมไม่เท่ากับยอดชมทั้งช่อง เพราะยอดทั้งช่องรวมคลิปที่โพสต์ก่อนช่วงนี้')} <span class="ov2-sm" id="tc-ts" style="font-weight:400;margin-left:8px"></span></h2>
        <div class="tc-act"><input type="text" id="tc-q" placeholder="ค้นหาจากแคปชัน" aria-label="ค้นหาจากแคปชัน" value="${esc(S.q)}"><div class="tc-m"><button class="btn btn-ghost" type="button" id="tc-MetricsBtn" data-tccol aria-expanded="false">เลือกคอลัมน์</button><div class="metrics-panel" id="tc-mp" style="display:none"></div></div><button class="btn btn-ghost" type="button" data-tcx><i class="ui-ic ic-dl"></i> Export</button></div></div>
        <div class="tc-w"><table class="tc-t" id="tc-t" data-no-sort data-no-page><colgroup></colgroup><thead><tr><th>คลิป</th></tr></thead><tbody>${blank(PER, cols.length + 1)}</tbody></table></div><div class="tc-pg" id="tcPagert"></div></section>
      <div class="tc-2"><section class="ov2-box"><div class="ov2-h ov2-th"><h2>ที่มาของยอดชมคลิป${info('src', 'สัดส่วนยอดชมของคลิปที่โพสต์ในช่วงที่เลือก ถ่วงน้ำหนักตามยอดชมของแต่ละคลิป<br><b>ผู้ติดตาม</b> = หน้ากำลังติดตามเท่านั้น ผู้ติดตามที่เห็นคลิปในหน้าฟีดนับเป็นหน้าฟีด<br><b>อื่น ๆ</b> รวมหน้าเสียง ข้อความ และแหล่งที่ TikTok ไม่ระบุ<br><b>ไม่รวม</b> คลิปที่ TikTok ยังไม่ส่งข้อมูลที่มา')}</h2><span class="ov2-sm" id="tc-sn"></span></div>${SRC.map(([k, l]) => `<div class="tc-s"><span>${l}</span><span><i id="tc-sb-${k}" style="width:0"></i></span><b id="tc-s-${k}">—</b></div>`).join('')}<div style="height:16px"></div></section>
        <section class="ov2-box"><div class="ov2-h ov2-th"><h2>ผู้ติดตามออนไลน์รายชั่วโมง${info('hr', 'จำนวนผู้ติดตามที่ใช้งาน TikTok ในแต่ละชั่วโมง เฉลี่ย 30 วันล่าสุด (เวลาไทย) ไม่ขึ้นกับวันที่ที่เลือก<br><b>ตัวเลขแถวล่าง</b> = จำนวนคลิปที่โพสต์ในชั่วโมงนั้น ในช่วงที่เลือก')}</h2><span class="ov2-sm">ตัวเลขแถวล่าง = จำนวนคลิปที่โพสต์</span></div><div class="tc-hc"><canvas id="tc-h"></canvas></div></section></div>
      <section class="ov2-box"><div class="ov2-h ov2-th"><h2>คอมเมนต์รอตอบ${info('cm', 'คอมเมนต์ของลูกค้าที่ช่องยังไม่ได้ตอบ ณ รอบข้อมูลล่าสุด ไม่ขึ้นกับวันที่ที่เลือก เรียงล่าสุดก่อน<br><b>คำถาม</b> คัดจากคำในข้อความ เช่น ราคา สั่งซื้อ อาจคลาดเคลื่อนได้<br>หลังตอบใน TikTok แล้ว กด "อัปเดตคอมเมนต์" รายการที่ตอบแล้วจะหายไปจากตาราง (ใช้เวลา 1–2 นาที)')}</h2><div class="tc-act"><div class="tc-seg" id="tc-cf">&nbsp;</div><button class="btn btn-ghost" type="button" data-tcpull>อัปเดตคอมเมนต์</button></div></div>
        <div class="tc-w"><table class="tc-t" id="tc-cm" data-no-sort data-no-page><colgroup><col style="width:12%"><col style="width:17%"><col><col style="width:8%"><col style="width:29%"></colgroup><thead><tr><th>วันที่</th><th>ลูกค้า</th><th>ข้อความ</th><th>ไลก์</th><th>คลิป</th></tr></thead><tbody>${blank(5, 5)}</tbody></table></div><div class="tc-pg" id="tcPagerc"></div></section></div>`;
    if (root._tcBound) return; root._tcBound = true;
    const I = () => root._tc && root._tc.now ? root._tc : null;
    root.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);   // ภาพปกหมดอายุได้ → เหลือกรอบเทา
    root.addEventListener('input', e => { if (e.target.id !== 'tc-q') return; S.q = e.target.value; S.t.pg = 1; if (I()) drawT(I()); });
    root.addEventListener('change', e => { const x = e.target; if (x.dataset.tccmp !== undefined) { S.cmp = x.checked; if (I()) { drawChart(I()); const b = root.querySelector('[data-tccmp]'); if (b) b.focus(); } } else if (x.dataset.tcc) toggleCol(x.dataset.tcc, x.checked); });
    root.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.tcm) { e.preventDefault(); e.target.click(); } if (e.key === 'Escape') panel(false); });
    root.addEventListener('click', e => {
      const t = s => e.target.closest(s); if (t('.ads-info-wrap')) return; let x;
      if (t('[data-tccol]')) return panel($('mp').style.display === 'none');
      if ((x = t('[data-tcall]'))) { cols = [...DEF]; saveCols(); drawPanel(); if (I()) drawT(I()); return; }
      if (t('[data-tcpull]')) return pull(t('[data-tcpull]'));
      const i = I(); if (!i) return;
      if ((x = t('[data-tcm]'))) { S.m = x.dataset.tcm; return drawChart(i); }
      if ((x = t('[data-tcs]'))) { const k = x.dataset.tcs, q = S.t; Object.assign(q, { d: q.k === k ? -q.d : -1, k, pg: 1 }); drawT(i); const b = root.querySelector(`[data-tcs="${k}"]`); if (b) b.focus({ preventScroll: true }); return; }
      if ((x = t('[data-tcask]'))) { S.c.ask = x.dataset.tcask === '1'; S.c.pg = 1; drawC(i); const b = root.querySelector(`[data-tcask="${x.dataset.tcask}"]`); if (b) b.focus({ preventScroll: true }); return; }
      if (t('[data-tcx]')) exportT(i);
    });
    document.addEventListener('click', e => { const p = $('mp'); if (p && p.style.display !== 'none' && e.target.isConnected && !e.target.closest('.tc-m')) panel(false); });
    // ลากสลับลำดับคอลัมน์
    let drag = null; const row = e => e.target.closest && e.target.closest('#tc-mp [data-tcr]');
    root.addEventListener('dragstart', e => { const r = row(e); if (r) { drag = r.dataset.tcr; e.dataTransfer.effectAllowed = 'move'; } });
    root.addEventListener('dragover', e => { const r = row(e); if (r && drag && cols.includes(r.dataset.tcr)) e.preventDefault(); });
    root.addEventListener('drop', e => { const r = row(e); if (!r || !drag) return; e.preventDefault(); const to = r.dataset.tcr, i = cols.indexOf(to); if (to !== drag && i >= 0) { cols.splice(cols.indexOf(drag), 1); cols.splice(i, 0, drag); saveCols(); drawPanel(); if (I()) drawT(I()); } drag = null; });
  }

  // ===== แผงเลือกคอลัมน์ =====
  function panel(on) { const p = $('mp'); if (!p) return; p.style.display = on ? 'block' : 'none'; const b = p.parentElement.querySelector('[data-tccol]'); b.setAttribute('aria-expanded', !!on); if (on) drawPanel(); }
  function drawPanel() {
    const p = $('mp'), y = p.scrollTop, full = cols.length >= MAXC;
    p.innerHTML = `<div class="ov2-sm" style="margin-bottom:8px">เลือกได้สูงสุด ${MAXC} คอลัมน์ ลากเพื่อสลับลำดับ</div>` + [...cols, ...Object.keys(COL).filter(k => !cols.includes(k))].map(k => { const on = cols.includes(k); return `<label class="metrics-dragrow" data-tcr="${k}" ${on ? 'draggable="true"' : ''} title="${esc(COL[k][1].replace(/<[^>]+>/g, ''))}"><span class="drag-handle"${on ? '' : ' style="opacity:.25"'}>⠿</span><input type="checkbox" data-tcc="${k}" ${on ? 'checked' : ''} ${!on && full || on && cols.length === 1 ? 'disabled' : ''} style="accent-color:var(--accent)"><span style="font-size:13px;color:var(${on ? '--text' : '--text3'})">${COL[k][0]}</span></label>`; }).join('') + '<button class="btn btn-ghost" type="button" data-tcall style="width:100%;justify-content:center;margin-top:10px">คืนค่าเริ่มต้น</button>';
    p.scrollTop = y;
  }
  function toggleCol(k, on) {
    cols = on ? [...cols.filter(x => x !== k), k].slice(0, MAXC) : cols.filter(x => x !== k); if (!cols.length) cols = [...DEF];
    saveCols(); drawPanel(); const b = $('mp').querySelector(`[data-tcc="${k}"]`); if (b) b.focus();
    const r = root(); if (r && r._tc && r._tc.now) drawT(r._tc);
  }
  const root = () => document.getElementById('tc-root');

  // ===== โหลดข้อมูล (คำขอเดียวกันใช้ผลเดิม 10 นาที) =====
  let memo = {};
  const keep = (k, f) => { const m = memo[k]; if (m && Date.now() - m.at < 6e5) return m.p; const c = memo[k] = { at: Date.now(), p: f() }; c.p.catch(() => { if (memo[k] === c) delete memo[k]; }); return c.p; };
  const H = () => ({ apikey: window.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + authJwt() }), U = () => window.SUPABASE_URL + '/rest/v1/';
  const daily = () => keep('daily', async () => {
    const rows = await fetchAllRows(`${U()}tiktok_account_daily?select=stat_date,followers_count,video_views,profile_views,bio_link_clicks,likes,comments,shares&followers_count=gt.0&order=stat_date.asc`, H());
    let last = null; return rows.map(r => { const f = num(r.followers_count), x = { d: r.stat_date, v: num(r.video_views), pv: num(r.profile_views), bio: num(r.bio_link_clicks), fo: last == null ? null : f - last, e: num(r.likes) + num(r.comments) + num(r.shares), lk: num(r.likes), co: num(r.comments), sh: num(r.shares) }; last = f; return x; });
  });
  const videos = (a, b) => keep('v' + a + b, async () => {
    const rows = await fetchAllRows(`${U()}tiktok_videos?select=item_id,create_time,post_date,caption,thumbnail_url,share_url,video_views,likes,comments,shares,full_video_watched_rate,average_time_watched,total_time_watched,impression_sources&post_date=gte.${a}&post_date=lte.${b}&order=item_id.asc`, H());
    const nn = v => v == null ? null : num(v), now = Date.now();
    const L = rows.map(r => ({ id: r.item_id, at: r.create_time || r.post_date + 'T00:00:00+07:00', d: r.post_date, cap: String(r.caption || '').replace(/\s+/g, ' ').trim(), img: safe(r.thumbnail_url), url: safe(r.share_url), v: num(r.video_views), lk: num(r.likes), co: num(r.comments), sh: num(r.shares), full: nn(r.full_video_watched_rate), time: nn(r.average_time_watched), hrs: r.total_time_watched == null ? null : num(r.total_time_watched) / 3600, src: Array.isArray(r.impression_sources) && r.impression_sources.length ? r.impression_sources : null, hasT: !!r.create_time }));
    L.forEach(x => { x.age = Math.max(1, (now - Date.parse(x.at)) / 864e5); });
    // คลิปที่ไม่มีภาพปก → ใช้ภาพสำรองจาก tiktok_ad_covers
    const miss = L.filter(x => !x.img && /^\d+$/.test(x.id));
    try { for (let i = 0; i < miss.length; i += 150) { const c = await fetchAllRows(`${U()}tiktok_ad_covers?select=item_id,cover_url&found=eq.true&item_id=in.(${miss.slice(i, i + 150).map(x => x.id).join(',')})`, H()); const m = new Map(c.map(y => [String(y.item_id), safe(y.cover_url)])); miss.forEach(x => { x.img = x.img || m.get(x.id) || ''; }); } } catch (e) { console.warn('covers', e.message); }
    return L;
  });
  const extra = () => keep('x', async () => { let r = await supaRpc('tiktok_content_page', { p_days: 1 }); if (Array.isArray(r)) r = r[0]; r = (r && r.tiktok_content_page) || r; if (!r || r.code) throw new Error((r && r.message) || 'โหลดข้อมูลคอมเมนต์ไม่สำเร็จ'); return r; });

  // ===== กราฟ =====
  const agg = L => ({ n: L.length, v: sum(L, x => x.v), pv: sum(L, x => x.pv), bio: sum(L, x => x.bio), fo: L.some(x => x.fo != null) ? sum(L, x => x.fo || 0) : null, e: sum(L, x => x.e), get er() { return ratio(this.e, this.v); } });
  function drawChart(I) {
    const { from, to } = I.o, B = buckets(from, to), k = S.m, M = MET[k], cv = $('c'); if (!cv || !window.Chart) return;
    root().querySelectorAll('[data-tcm]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tcm === k));
    const key = d => B.monthly ? d.slice(0, 7) : d, val = a => !a || !a.length ? null : k === 'er' ? (r => r == null ? null : r * 100)(agg(a).er) : agg(a)[k], put = (m, i, x) => (m[i] = m[i] || []).push(x);
    const at = new Map(B.list.map((b, i) => [b, i])), C = [], P = []; I.now.L.forEach(x => put(C, at.get(key(x.d)), x));
    const days = I.P ? prevDayList(from, I.ct) : []; if (I.P) { const by = new Map(I.P.L.map(x => [x.d, x])); let d = from; days.forEach(p => { if (p && by.has(p)) put(P, at.get(key(d)), by.get(p)); d = dayAdd(d, 1); }); }
    const cur = B.list.map((b, i) => val(C[i])), prv = B.list.map((b, i) => val(P[i])), col = css(BL), pc = css('--text3'), one = B.list.length === 1, T = v => v == null ? '—' : k === 'er' ? v.toFixed(2) + '%' : fmt(v);
    const part = B.monthly && I.ct < endOfMonth(I.ct) ? at.get(key(I.ct)) : -1, hx = /^#[0-9a-f]{6}$/i.test(col);   // เดือนสุดท้ายยังไม่ครบ = เส้นประ
    const ds = [{ label: M.g, data: cur, borderColor: col, backgroundColor: hx && k === 'v' ? col + '14' : 'transparent', fill: hx && k === 'v', borderWidth: 2.4, pointRadius: one ? 4 : B.monthly ? 3 : 0, pointBackgroundColor: col, pointHoverRadius: 4, tension: 0, segment: { borderDash: c => c.p1DataIndex === part ? [5, 5] : undefined } }];
    if (I.P && S.cmp) ds.push({ label: I.PW, data: prv, borderColor: pc, backgroundColor: pc, borderWidth: 1.4, borderDash: [4, 4], pointRadius: one ? 3 : 0, pointHoverRadius: 3, tension: 0, _prev: true });
    const bm = k === 'er' && I.bm != null; if (bm) ds.push({ label: 'ค่าเฉลี่ยกลุ่มความงาม', data: B.list.map(() => I.bm * 100), borderColor: css('--orange'), backgroundColor: css('--orange'), borderWidth: 1.6, borderDash: [6, 4], pointRadius: 0, pointHoverRadius: 0 });
    $('gt').textContent = M.g; $('g').textContent = ' ' + (B.monthly ? 'รายเดือน' : 'รายวัน');
    $('leg').innerHTML = `<span><i></i>ช่วงที่เลือก</span>` + (bm ? '<span><i class="b"></i>ค่าเฉลี่ยกลุ่มความงาม</span>' : '') + (I.P ? `<label><input type="checkbox" data-tccmp ${S.cmp ? 'checked' : ''}>เส้นประ = ${I.PW}</label>` : '');
    if (I.chart) I.chart.destroy(); const old = cv.parentElement.querySelector(':scope > .ui-ctip'); if (old) old.remove();
    I.chart = new Chart(cv, { type: 'line', data: { labels: B.list.map(b => B.monthly ? mLbl(b) : dLbl(b)), datasets: ds }, options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, animation: false, layout: { padding: { top: 6, right: 6 } },
      plugins: { legend: { display: false }, tooltip: { itemSort: (a, b) => (b.raw || 0) - (a.raw || 0), callbacks: { label: t => t.dataset.label + ': ' + T(t.raw) } } },
      scales: { x: { grid: { display: false }, ticks: { color: pc, font: { family: 'Sarabun', size: 12 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 10 } }, y: { beginAtZero: true, border: { display: false }, grid: { color: css('--grid') || 'rgba(127,127,127,.12)' }, ticks: { color: pc, font: { family: 'Sarabun', size: 12 }, maxTicksLimit: 5, precision: k === 'er' ? undefined : 0, callback: v => k === 'er' ? (+v).toFixed(1) + '%' : fmt(v) } } } } });
  }
  const endOfMonth = d => dayAdd(shiftMonthISO(d.slice(0, 7) + '-01', 1), -1);
  function drawHours(I) {
    const cv = $('h'); if (!cv || !window.Chart) return; if (I.hc) { I.hc.destroy(); I.hc = null; }
    const m = new Map(((I.x && I.x.best_hours) || []).map(h => [+h.hour, num(h.count)])), post = Array(24).fill(0); I.V.forEach(x => { if (x.hasT) post[+bkk(x.at).slice(11, 13)]++; });
    const data = post.map((_, i) => m.has(i) ? m.get(i) : null), col = css(BL), tx = css('--text'), t3 = css('--text3'), top = data.reduce((b, v, i) => (v || 0) > (data[b] || 0) ? i : b, 0), hh = i => String(i).padStart(2, '0') + ':00';
    const marks = { id: 'tcMarks', afterDraw(c) { const g = c.ctx, x = c.scales.x, y = c.scales.y; g.save(); g.textAlign = 'center'; g.fillStyle = tx; g.font = '700 13px Sarabun';
      if (data[top]) g.fillText(`${hh(top)} ${fmt(data[top])}`, Math.min(Math.max(x.getPixelForValue(top), c.chartArea.left + 45), c.chartArea.right - 45), y.getPixelForValue(data[top]) - 11);
      post.forEach((n, i) => { if (n) g.fillText(fmt(n), x.getPixelForValue(i), c.height - 5); }); g.textAlign = 'left'; g.fillStyle = t3; g.font = '12px Sarabun'; g.fillText('โพสต์', 0, c.height - 5); g.restore(); } };
    I.hc = new Chart(cv, { type: 'line', plugins: [marks], data: { labels: post.map((_, i) => hh(i)), datasets: [{ label: 'ผู้ติดตามออนไลน์', data, borderColor: col, backgroundColor: col, borderWidth: 2.4, tension: 0, pointRadius: data.map((_, i) => i === top ? 4 : 0), pointHoverRadius: 4 }] }, options: { responsive: true, maintainAspectRatio: false, animation: false, interaction: { mode: 'index', intersect: false }, layout: { padding: { top: 22, right: 10, bottom: 22 } },
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: t => 'ผู้ติดตามออนไลน์: ' + dash(t.raw), afterBody: t => `คลิปที่โพสต์: ${fmt(post[t[0].dataIndex])}` } } }, scales: { x: { grid: { display: false }, ticks: { color: t3, font: { family: 'Sarabun', size: 12 }, maxRotation: 0, autoSkip: false, callback: (v, i) => i % 3 ? '' : hh(i) } }, y: { beginAtZero: true, border: { display: false }, grid: { color: css('--grid') || 'rgba(127,127,127,.12)' }, ticks: { color: t3, font: { family: 'Sarabun', size: 12 }, maxTicksLimit: 4, callback: v => fmt(v) } } } } });
  }

  // ===== ตาราง =====
  function pager(id, q, n, go, redraw) {
    const pages = Math.max(1, Math.ceil(n / q.per)), el = document.getElementById(id); renderPagerHtml(id, q.pg, pages, go);
    if (pages <= 1) el.innerHTML = n > PER ? `<div style="display:flex;margin-top:14px;font-size:12px;">${pgSizeSelectHtml('')}</div>` : '';
    const se = el.querySelector('select'); if (!se) return; se.removeAttribute('onchange'); se.value = String(q.per); se.onchange = () => { q.per = +se.value || PER; q.pg = 1; redraw(); };
  }
  const clamp = (q, n) => { q.pg = Math.min(Math.max(1, q.pg), Math.max(1, Math.ceil(n / q.per))); return (q.pg - 1) * q.per; };
  const go = (q, f) => p => { const r = root(), I = r && r._tc && r._tc.now && r._tc; if (I) { q.pg = p; f(I); } };
  window.tcGoT = go(S.t, I => drawT(I)); window.tcGoC = go(S.c, I => drawC(I));
  function rowsT(I) {
    const q = S.t, k = COL[q.k] && (cols.includes(q.k) || q.k === 'views') ? q.k : cols[0], f = COL[k][2], s = S.q.trim().toLowerCase(); q.k = k;
    return I.V.filter(x => !s || x.cap.toLowerCase().includes(s)).sort((a, b) => { const x = f(a), y = f(b); if (x == null || y == null) return (x == null) - (y == null) || b.v - a.v; return (x < y ? -1 : x > y ? 1 : 0) * q.d || b.v - a.v; });
  }
  function drawT(I) {
    const L = rowsT(I), q = S.t, T = $('t'), off = clamp(q, L.length), mx = Math.max(1, ...I.V.map(x => x.v)), tv = sum(I.V, x => x.v), n5 = [...I.V].sort((a, b) => b.v - a.v).slice(0, 5);
    $('ts').textContent = `${S.q.trim() ? fmt(L.length) + ' จาก ' : ''}${fmt(I.V.length)} คลิป${I.V.length > 5 && tv ? ` · 5 อันดับแรกคิดเป็น ${p1(sum(n5, x => x.v) / tv)} ของยอดชม` : ''}`;
    const many = cols.length > 6; T.querySelector('colgroup').innerHTML = `<col style="width:${many ? 26 : 33}%">` + cols.map(c => c === 'views' ? '<col style="width:14%">' : '<col>').join('');
    T.tHead.innerHTML = `<tr><th>คลิป</th>${cols.map(c => `<th${q.k === c ? ` aria-sort="${q.d < 0 ? 'descending' : 'ascending'}"` : ''} title="${esc(COL[c][1].replace(/<[^>]+>/g, ''))}"><button type="button" data-tcs="${c}">${COL[c][0]} ${q.k === c ? (q.d < 0 ? '▼' : '▲') : '⇅'}</button></th>`).join('')}</tr>`;
    T.tBodies[0].innerHTML = L.slice(off, off + q.per).map(x => `<tr><td><a class="tc-p"${x.url ? ` href="${esc(x.url)}" target="_blank" rel="noopener"` : ''} title="${esc(x.cap)}"><span class="tc-th">${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy">` : ''}</span><span><b>${esc(x.cap || 'ไม่มีแคปชัน')}</b><small>${x.hasT ? when(x.at) : dLbl(x.d)}</small></span></a></td>${cols.map(c => { const v = COL[c][3](COL[c][2](x)); return c === 'views' ? `<td><b>${v}</b><span class="tc-b"><i style="width:${(x.v / mx * 100).toFixed(1)}%"></i></span></td>` : c === 'er' ? `<td>${v}<small>ไลก์ ${fmt(x.lk)}</small></td>` : `<td>${v}</td>`; }).join('')}</tr>`).join('') || `<tr><td colspan="${cols.length + 1}" class="empty">${I.V.length ? 'ไม่พบคลิปที่ตรงกับคำค้นหา' : 'ไม่มีคลิปที่โพสต์ในช่วงที่เลือก'}</td></tr>`;
    pager('tcPagert', q, L.length, 'tcGoT', () => drawT(I));
  }
  function exportT(I) {
    const ks = [...cols, ...Object.keys(COL).filter(k => !cols.includes(k) && k !== 'date')].filter(k => k !== 'date');
    window.HubLists.save([['วันที่โพสต์', 'เวลา', 'แคปชัน', 'ลิงก์', ...ks.map(k => COL[k][0])], ...rowsT(I).map(x => [x.d, x.hasT ? bkk(x.at).slice(11, 16) : '', x.cap, x.url, ...ks.map(k => { const v = COL[k][2](x); return v == null ? '' : Math.round(v * 1e4) / 1e4; })])], `tiktok_content_${I.o.from}_${I.o.to}`);
  }
  function drawSrc(I) {
    const L = I.V.filter(x => x.src && x.v), t = sum(L, x => x.v); let r = 1;
    SRC.forEach(([k]) => { const s = !t ? null : k === 'x' ? Math.max(0, r) : sum(L, x => x.v * (COL[k][2](x) || 0)) / t; if (s != null) r -= s; $('s-' + k).textContent = p1(s); $('sb-' + k).style.width = Math.min(100, (s || 0) * 100).toFixed(1) + '%'; });
    $('sn').textContent = I.V.length ? `${fmt(L.length)}${L.length < I.V.length ? ` จาก ${fmt(I.V.length)}` : ''} คลิปที่โพสต์ช่วงนี้` : '';
  }
  function drawC(I) {
    const X = I.x, all = (X && X.unanswered) || [], q = S.c, asks = all.filter(isAsk), L = q.ask ? asks : all, off = clamp(q, L.length), n = X ? num(X.unanswered_count) : 0, seg = (v, l) => `<button type="button" data-tcask="${v}" aria-pressed="${q.ask === !!v}">${l}</button>`;
    $('cf').innerHTML = X ? seg(1, `คำถาม ${fmt(asks.length)}`) + seg(0, n > all.length ? `ล่าสุด ${fmt(all.length)} จาก ${fmt(n)}` : `ทั้งหมด ${fmt(all.length)}`) : '&nbsp;';
    $('cm').tBodies[0].innerHTML = L.slice(off, off + q.per).map(c => { const u = safe(c.share_url), cap = esc(c.caption || 'เปิดคลิป'), nm = esc(c.display_name || c.username || '—'); return `<tr><td class="tc-g">${c.comment_date ? dLbl(c.comment_date) : '—'}</td><td><span class="tc-e" title="${nm}">${nm}</span></td><td><span class="tc-w2" title="${esc(c.text)}">${esc(c.text || 'ไม่มีข้อความ')}</span></td><td>${fmt(num(c.likes))}</td><td>${u ? `<a class="tc-e tc-lk" href="${esc(u)}" target="_blank" rel="noopener" title="${cap}">${cap}</a>` : `<span class="tc-e">${cap}</span>`}</td></tr>`; }).join('') || `<tr><td colspan="5" class="empty">${!X ? 'โหลดคอมเมนต์ไม่สำเร็จ กรุณาเปิดหน้านี้ใหม่' : q.ask && all.length ? 'ไม่มีคำถามรอตอบ' : 'ไม่มีคอมเมนต์รอตอบ'}</td></tr>`;
    pager('tcPagerc', q, L.length, 'tcGoC', () => drawC(I));
  }

  // ดึงคอมเมนต์ล่าสุดจาก TikTok แล้วโหลดหน้าใหม่
  let pulling = false;
  async function pull(btn) {
    if (pulling) return; pulling = true; btn.disabled = true; btn.textContent = 'กำลังอัปเดต'; uiToast('กำลังอัปเดตคอมเมนต์ ใช้เวลา 1–2 นาที');
    try {
      const r = await fetch(`${window.SUPABASE_URL}/functions/v1/tiktok-organic?mode=sync&days=30`, { headers: { Authorization: 'Bearer ' + authJwt() } });
      if (!r.ok) throw new Error(r.status === 403 ? 'บัญชีนี้ไม่มีสิทธิ์อัปเดตข้อมูล' : 'กรุณาลองใหม่อีกครั้ง');
      memo = {}; uiToast('อัปเดตคอมเมนต์แล้ว'); if (typeof currentPage !== 'undefined' && currentPage === 'ttcontent') renderTtContent();
    } catch (e) { console.error('tiktok-organic', e); uiToast('อัปเดตไม่สำเร็จ ' + (/[ก-๙]/.test(e.message) ? e.message : 'กรุณาลองใหม่อีกครั้ง')); }
    pulling = false; const b = document.querySelector('#tc-root [data-tcpull]'); if (b) { b.disabled = false; b.textContent = 'อัปเดตคอมเมนต์'; }
  }

  // ===== หน้า · o = { root, from, to, alive } =====
  async function render(o) {
    shell(o.root); const { root: r, from, to } = o, I = r._tc = r._tc || {}, key = from + '|' + to;
    if (I.key !== key) { I.now = null; r.querySelector('.tc').classList.add('sk'); }
    const yd = dayAdd(fmtDateISO(new Date()), -1), cn = to < yd ? to : yd, Q = cn < from ? null : getPrevPeriodRange(from, cn);   // จำนวนคลิปเทียบถึงเมื่อวาน (ไม่ต้องรอตัวเลขรายวันที่ TikTok ส่งช้า)
    const X = extra().catch(e => { console.error('content extra', e); return null; }), [D, V, VP] = await Promise.all([daily(), videos(from, to), Q && Q.from >= DATA_START ? videos(Q.from, Q.to) : null]), x = await X; if (!o.alive()) return;
    if (I.key !== key) { S.t.pg = S.c.pg = 1; }
    const last = D.length ? D[D.length - 1].d : '', ct = last && last < to ? last : to, none = !last || ct < from, R = none ? null : getPrevPeriodRange(from, ct), cmp = !none && R.from >= DATA_START, cut = (a, b) => D.filter(y => y.d >= a && y.d <= b);
    const mk = L => Object.assign(agg(L), { L }); Object.assign(I, { key, o, ct, R, V, x, bm: x && x.benchmark && x.benchmark.average_engagement_rate != null ? num(x.benchmark.average_engagement_rate) : null, now: mk(cut(from, to)), P: cmp ? mk(cut(R.from, R.to)) : null, PW: prevShiftN(from, none ? to : ct) === 1 ? 'เดือนก่อน' : 'ช่วงก่อน' });
    // แจ้งเมื่อข้อมูลช้ากว่าปกติ (TikTok ส่งช้า 1–2 วันเป็นปกติ)
    if (window.pageNote) { const late = last && last < dayAdd(fmtDateISO(new Date()), -2); window.pageNote('ttcontent', 'fresh', late ? 'warn' : null, late ? `ข้อมูล TikTok มีถึง ${dLbl(last)}` : '', ''); }
    r.querySelector('.tc').classList.remove('sk'); const N = I.now, P = I.P, tip = cmp ? `เทียบ ${dLbl(from)} – ${dLbl(ct)} กับ ${dLbl(R.from)} – ${dLbl(R.to)}` : '';
    const noP = `<span>${none ? 'รอข้อมูลจาก TikTok' : 'ไม่มีข้อมูล' + I.PW}</span>`, vs = (a, b) => { if (!cmp || b == null) return noP; const h = b > 0 && a != null && b >= Math.abs(a) * .1 ? chipS((a - b) / b * 100, false, tip) : '<span class="ui-chip">—</span>'; return h + `<span>${I.PW} ${fmt(b)}</span>`; };
    const show = (k, a, b) => { $(k).textContent = none ? '—' : dash(a); $(k + 'd').innerHTML = vs(a, b); };
    ['v', 'pv', 'bio', 'fo'].forEach(k => show(k, N[k], P && P[k])); if (!none && ct < to) $('vd').insertAdjacentHTML('beforeend', `<span style="flex-basis:100%">ข้อมูลถึง ${dLbl(ct)}</span>`);
    $('er').textContent = none ? '—' : p2(N.er); const dif = N.er != null && I.bm != null ? N.er - I.bm : null;
    $('erd').innerHTML = dif == null ? noP : `<span class="ui-chip ${Math.abs(dif) < I.bm * .03 ? '' : dif > 0 ? 'up' : 'dn'}">${dif < 0 ? 'ต่ำกว่า' : 'สูงกว่า'}</span><span>กลุ่มความงาม ${p2(I.bm)}</span>${P && P.er != null ? `<span>${I.PW} ${p2(P.er)}</span>` : ''}`;
    const nd = N.L.length, h = nd >> 1, avg = L => fmt(Math.round(sum(L, y => y.v) / L.length)), sp = L => `${dLbl(L[0].d)} – ${dLbl(L[L.length - 1].d)}`; $('av').textContent = nd ? avg(N.L) : '—';
    $('avd').innerHTML = nd >= 6 ? [N.L.slice(0, h), N.L.slice(h)].map(L => `<span style="display:block">${sp(L)} เฉลี่ย ${avg(L)}</span>`).join('') : '&nbsp;';
    $('n').textContent = fmt(V.length); const nc = V.filter(y => y.d <= cn).length; $('nd').innerHTML = VP && VP.length ? (nc >= VP.length * .1 ? chipS((nc - VP.length) / VP.length * 100, false, `เทียบ ${dLbl(from)} – ${dLbl(cn)} กับ ${dLbl(Q.from)} – ${dLbl(Q.to)}`).replace(/ (up|dn)"/, '"') : '<span class="ui-chip">—</span>') + `<span>${prevShiftN(from, cn) === 1 ? 'เดือนก่อน' : 'ช่วงก่อน'} ${fmt(VP.length)}</span>` : `<span>${Q ? 'ไม่มีข้อมูลช่วงก่อน' : 'รอข้อมูลเข้าครบ'}</span>`;
    $('un').textContent = x ? fmt(num(x.unanswered_count)) : '—'; if (x) { const d30 = dayAdd(fmtDateISO(new Date()), -30), un = x.unanswered || []; $('und').innerHTML = `<span>30 วันล่าสุด ${fmt(un.filter(c => c.comment_date >= d30).length)}</span>`; }
    drawChart(I); drawT(I); drawSrc(I); drawHours(I); drawC(I);
  }
  window.TtContent = { shell, render };
})();
