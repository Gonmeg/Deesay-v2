// ttkpi.js (v20261215a) — หน้า TikTok Ads แท็บ C-Ads / PR-Awareness: ตัวชี้วัดหลักเทียบ baseline + กราฟรายวัน + Campaign + คลิป (คำผลประเมิน)
// ข้อมูลทั้งแท็บ = RPC tt_kpi_page ครั้งเดียว (Supabase สรุปให้)
//   ค่า Ads / Impression / Reach / Clicks / ดู 2-6 วินาที / Product view = จากระบบ (tiktok_campaign_daily · คลิป = tiktok_ad_daily)
//   Assisted add to cart / page view / purchases / GMV = ไฟล์ Ads Manager ที่อัปในหน้าอัปโหลด (tiktok_assisted_daily) — ช่วงที่ยังไม่มีไฟล์ขึ้น "—"
//   C-Ads = Campaign ประเภท Brand consideration · PR / Awareness = Video views + Reach + Engagement (บัญชี Fimiq B / Awareness / PR)
//   baseline = ค่ารวมของช่วงย้อนหลังก่อนวันเริ่มที่เลือก (3 เดือน / 6 เดือน / 1 ปี · เปิดหน้าใหม่ = 3 เดือน) · ดี / ไม่ดี = เทียบ baseline (ต่างไม่ถึง 3% = เท่าเดิม)
//   คำสรุปรายคลิป = ตามตารางที่ผู้ดูแลระบบอนุมัติ 15 ธ.ค. 2569 (สรุปรวม → จุดแรกที่หลุด → คำเตือน Frequency / CPM)
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const num = v => (v == null || v === '' ? null : +v);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n0 = v => v == null || !isFinite(v) ? '—' : Math.round(v).toLocaleString('en-US');
  const n2 = v => v == null || !isFinite(v) ? '—' : (+v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pc = (v, d = 1) => v == null || !isFinite(v) ? '—' : (v * 100).toFixed(d) + '%';
  const div = (a, b) => (a == null || b == null || !b) ? null : a / b;
  const tip = t => `<span class="pr-i" data-tip="${esc(String(t).replace(/<\/?b>/g, ''))}">ⓘ</span>`;   // ⓘ แสดงเป็นตัวหนังสือล้วน
  const TH_M = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const dTh = s => { const [y, m, d] = String(s).split('-').map(Number); return `${d} ${TH_M[m - 1]} ${y + 543}`; };
  const BASES = [[90, '3 เดือนก่อนหน้า'], [180, '6 เดือนก่อนหน้า'], [365, '1 ปีก่อนหน้า']];   // เปิดหน้าใหม่ = 3 เดือนเสมอ (ไม่จำค่า) · ใช้ค่าเดียวกันทุก Funnel (window.ttBaseDays)
  const TAB_NAME = { cads: 'C-Ads', pr: 'PR / Awareness' };
  const MIN_IMP = 5000;   // คลิปที่ Impression ไม่ถึง = ยังไม่ตัดสิน

  let tab = 'cads', baseDays = 90, sel = 'hook', clipPage = 1, campSort = { k: 'sp', d: -1 }, clipSort = { k: 'sp', d: -1 };
  let D = null, KEY = '', seq = 0;
  let clipQ = '', clipF = 'all', clipQF = 'all', openClip = null, clipMet = 'hook';
  const CLIP_DAY = {};
  let FAT = null;   // สัญญาณคลิปล้า (RPC tt_kpi_fatigue)   // คลิป|แท็บ|ช่วง → แถวรายวัน (โหลดตอนกดแถว)
  const BK = { good: ['ผลดี', 'up', 'ผลดีทุกขั้น / ผลดีถึงขั้นเข้าหน้าสินค้า (ยังประเมินขั้นใส่ตะกร้าไม่ได้ เพราะช่วง baseline ยังไม่มีไฟล์ Assisted) / ผลดี'], fix: ['ควรปรับปรุง', 'n', 'มีอย่างน้อย 1 ขั้นที่ต่ำกว่า baseline ควรปรับตามคำแนะนำ'], stop: ['ควรหยุดใช้', 'dn', 'Hook rate, Hold rate และ CTR ต่ำกว่า baseline ทั้งหมด (คลิปที่ไม่มีลิงก์สินค้า: Hook rate, Hold rate และอัตราเข้าโปรไฟล์)'], few: ['ข้อมูลไม่เพียงพอ', 'n', `Impression ยังไม่ถึง ${MIN_IMP.toLocaleString('en-US')} จึงยังไม่ประเมิน`] };
  let optCols = JSON.parse(localStorage.getItem('ttkCols') || '[]');

  // ---------- คิดตัวเลขจากผลรวม ----------
  // แถว: sp imp reach clk w2 w6 pdp atc ppv buy gmv sp_a
  const T = a => ({ sp: num(a[0]), imp: num(a[1]), reach: num(a[2]), clk: num(a[3]), w2: num(a[4]), w6: num(a[5]), pdp: num(a[6]), atc: num(a[7]), ppv: num(a[8]), buy: num(a[9]), gmv: num(a[10]), sp_a: num(a[11]) });
  const sumT = rows => rows.reduce((s, r) => { for (const k of Object.keys(r)) if (k !== 'date') s[k] = (r[k] == null ? s[k] : (s[k] || 0) + r[k]); return s; }, { sp: 0, imp: 0, reach: 0, clk: 0, w2: 0, w6: 0, pdp: 0, atc: null, ppv: null, buy: null, gmv: null, sp_a: null });
  const K = {   // ตัวชี้วัดหลัก: v = ค่า · hi = มากดี / น้อยดี · cmp = ค่าที่ใช้เทียบ baseline (ถ้าต่างจากค่าหลัก)
    hook: { l: 'Hook rate', f: pc, hi: 1, v: t => div(t.w2, t.imp), tip: 'ดูคลิปถึง 2 วินาที ÷ Impression · วัดว่า 2 วินาทีแรกดึงความสนใจได้เพียงใด' },
    hold: { l: 'Hold rate', f: pc, hi: 1, v: t => div(t.w6, t.w2), tip: 'ดูถึง 6 วินาที ÷ ดูถึง 2 วินาที · บอกว่าคนที่หยุดดูแล้ว ดูต่อไหม' },
    ctr: { l: 'CTR', f: v => pc(v, 2), hi: 1, v: t => div(t.clk, t.imp), tip: 'Clicks ÷ Impression' },
    pv: { l: 'Product view', f: n0, hi: 1, cnt: 1, v: t => t.pdp, tip: 'จำนวนครั้งที่เข้าหน้าสินค้าจาก Ads (TikTok นับในวันที่ดู) · ค่าเทียบ = เฉลี่ยต่อวัน เทียบกับเฉลี่ยต่อวันของช่วง baseline' },
    atc: { l: 'Assisted add to cart', f: n0, hi: 1, cnt: 1, v: t => t.atc, asst: 1, tip: 'ใส่ตะกร้าแบบ Assisted (28 วัน, Shop) จากไฟล์ Ads Manager ที่อัปโหลด · ค่าเทียบ = เฉลี่ยต่อวัน (นับเฉพาะวันที่มีไฟล์) · ช่วงที่ยังไม่มีไฟล์ = —' },
    atcpv: { l: 'Assist to page view', f: pc, hi: 1, v: t => div(t.atc, t.ppv), asst: 1, tip: 'Assisted add to cart ÷ Assisted product page view · เข้าหน้าสินค้าแล้วใส่ตะกร้ากี่ %' },
    freq: { l: 'Frequency', f: v => v == null ? '—' : v.toFixed(2), hi: 0, v: t => div(t.imp, t.reach), tip: 'Impression ÷ Reach = เฉลี่ยต่อวัน (Reach นับรายวันต่อ Campaign แล้วรวมกัน คนเดิมหลายวันนับซ้ำ) · ยิ่งสูง = คนเดิมเห็นซ้ำมาก ไม่ดี' },
    cpm: { l: 'CPM', f: n2, hi: 0, v: t => div(t.sp, t.imp) * 1000 || null, tip: 'ค่า Ads ÷ Impression × 1,000 · ยิ่งต่ำยิ่งดี' },
    cvr: { l: 'CVR', f: v => pc(v, 2), hi: 1, v: t => div(t.buy, t.ppv), asst: 1, tip: 'Conversion rate = Assisted purchases ÷ Assisted product page view' },
    gmv: { l: 'GMV', f: n0, hi: 1, v: t => t.gmv, cmp: t => div(t.gmv, t.sp_a), cf: v => v == null ? '—' : v.toFixed(2), cl: 'ROAS', asst: 1, cads: 1, tip: 'ยอดขายแบบ Assisted (28 วัน) ที่ TikTok นับให้ Ads ไม่ใช่ยอดขายจริงของร้าน · ป้ายเทียบใช้ ROAS = GMV ÷ ค่า Ads ของวันที่มีไฟล์' }
  };
  const keys = () => Object.keys(K);
  const cmpV = (k, t) => (K[k].cmp ? K[k].cmp(t) : K[k].v(t));
  const GB = (txt, v, b, j) => (typeof uiGB === 'function' ? uiGB(txt, j || 0, v > b ? 1 : -1) : txt);   // ป้ายดี / แย่ กลางของเว็บ (ui.css .ui-gd / .ui-bd)
  const PVR = t => div(t.pv, t.imp);   // อัตราเข้าโปรไฟล์ = เข้าโปรไฟล์ ÷ Impression (ใช้กับคลิปที่ไม่มีลิงก์สินค้า)
  const cmpHi = k => (K[k].cmp ? (k === 'gmv' ? 1 : 0) : K[k].hi);
  // 1 = ดีกว่า · -1 = แย่กว่า · 0 = ต่างไม่ถึง 3% · null = ไม่มีข้อมูล
  function judge(v, b, hi) { if (v == null || b == null || !isFinite(v) || !isFinite(b) || !b) return null; const d = (v - b) / Math.abs(b); if (Math.abs(d) < 0.03) return 0; return (hi ? d > 0 : d < 0) ? 1 : -1; }
  function chip(v, b, hi) {
    const j = judge(v, b, hi); if (j == null) return '<span class="ui-chip">—</span>';
    const d = (v - b) / Math.abs(b); if (j === 0) return '<span class="ui-chip">เท่าเดิม</span>';
    return `<span class="ui-chip ${j > 0 ? 'up' : 'dn'}">${d > 0 ? '▲' : '▼'} ${Math.abs(d * 100).toFixed(0)}%</span>`;
  }

  // ---------- คำสรุปรายคลิป (ตารางที่อนุมัติ 15 ธ.ค.) ----------
  const STAGE = [
    ['H', '2 วินาทีแรกดึงความสนใจได้น้อย', 'ปรับภาพเปิดหรือประโยคแรก และเพิ่มข้อความบนจอ'],
    ['O', 'ผู้ชมออกก่อน 6 วินาที', 'เข้าสู่เนื้อหาหลักให้เร็วขึ้น ลดช่วงเกริ่นนำ'],
    ['C', 'ผู้ชมดูแต่ไม่คลิก', 'เพิ่ม CTA แสดงสินค้า ราคา หรือ Promotion'],
    ['P', 'ต้นทุนต่อการเข้าหน้าสินค้าสูง', null],
    ['A', 'เข้าหน้าสินค้าแต่ไม่ใส่ตะกร้า', 'ปรับหน้าสินค้า (ราคา Promotion รีวิว ตัวเลือกสี) ให้สอดคล้องกับเนื้อหาคลิป'],
    ['V', 'ใส่ตะกร้าแต่ไม่สั่งซื้อ', 'เพิ่ม Promotion หรือคูปองเพื่อปิดการขาย และตรวจสอบค่าจัดส่ง'],
    ['R', 'ยอดขายไม่คุ้มค่า Ads', 'ลดงบประมาณ หรือย้ายงบไปยังคลิปที่มีผลดีกว่า']
  ];
  function diagnose(c, B) {
    if ((c.imp || 0) < MIN_IMP) return { cls: 'n', b: 'few', t: 'ข้อมูลไม่เพียงพอ', a: [`Impression ยังไม่ถึง ${n0(MIN_IMP)} จึงยังไม่ประเมิน`] };
    const ok = j => j == null ? null : j >= 0;
    if (c.nl) {   // คลิปไม่มีลิงก์สินค้า: ดู Hook → Hold → อัตราเข้าโปรไฟล์ เทียบ baseline ของคลิปไม่มีลิงก์ในแท็บเดียวกัน
      const f = { H: ok(judge(K.hook.v(c), K.hook.v(B), 1)), O: ok(judge(K.hold.v(c), K.hold.v(B), 1)), F: ok(judge(PVR(c), PVR(c.BP), 1)) };
      const o = (cls, t) => ({ cls, b: cls === 'up' ? 'good' : cls === 'dn' ? 'stop' : 'fix', t, a: [], f });
      if (f.H && f.O && f.F) return o('up', 'ผลดีทุกขั้น');
      if (f.H === false && f.O === false && f.F === false) return o('dn', 'ควรหยุดใช้');
      if (f.H === false) return o('n', STAGE[0][1]);
      if (f.O === false) return o('n', STAGE[1][1]);
      if (f.F === false) return o('n', 'ผู้ชมดูแต่ไม่เข้าโปรไฟล์');
      return o('up', 'ผลดี');
    }
    const f = {
      H: ok(judge(K.hook.v(c), K.hook.v(B), 1)), O: ok(judge(K.hold.v(c), K.hold.v(B), 1)), C: ok(judge(K.ctr.v(c), K.ctr.v(B), 1)),
      P: ok(judge(div(c.sp, c.pdp), div(B.sp, B.pdp), 0)),
      A: c.atc == null ? null : ok(judge(div(c.atc, c.ppv), div(B.atc, B.ppv), 1)),
      V: c.buy == null ? null : ok(judge(div(c.buy, c.ppv), div(B.buy, B.ppv), 1)),
      R: tab !== 'cads' || c.gmv == null ? null : ok(judge(div(c.gmv, c.sp_a), div(B.gmv, B.sp_a), 1))
    };
    const cpmHi = judge(div(c.sp, c.imp), div(B.sp, B.imp), 0) === -1;
    const warn = [];
    // ค. คำเตือนเพิ่ม (ความช้ำ / คลิปล้า ดูจากสัญญาณ 4 ตัวใน fatigue())
    if (cpmHi && f.H === false) warn.push('CPM สูงและ Hook rate ต่ำ ระบบจึงกระจายคลิปได้น้อย → ควรปรับช่วงเปิดก่อน');
    else if (cpmHi) warn.push('CPM สูงในช่วงนี้ ไม่ได้เกิดจากคลิป → ติดตามผลหลังช่วง Promotion');
    const P_fix = cpmHi ? 'CPM สูง → ตรวจสอบกลุ่มเป้าหมาย' : 'CPM ปกติ → ตรวจสอบสินค้าที่ผูกกับคลิป';
    const has = x => x != null, allKnown = ['H', 'O', 'C', 'P', 'A', 'V', 'R'].filter(k => has(f[k]));
    const first = STAGE.find(s => f[s[0]] === false);
    const fixOf = s => s[0] === 'P' ? P_fix : s[2];
    const out = (cls, t, a) => ({ cls, b: cls === 'up' ? 'good' : cls === 'dn' ? 'stop' : 'fix', t, a: [...a, ...warn].slice(0, 2), f });
    // ก. คำสรุปรวม
    if (f.H && f.O && f.C && f.A && (f.V !== false) && (f.R !== false) && allKnown.every(k => f[k])) return out('up', 'ผลดีทุกขั้น', ['เพิ่มงบประมาณได้ และติดตามผลต่อ 2–3 วัน']);
    if (f.H && f.O && f.C && (f.A === false || f.V === false)) return out('n', 'คลิปดี ปัญหาอยู่ที่สินค้า / Promotion', ['ไม่ต้องปรับคลิป → ตรวจสอบราคา Promotion และหน้าสินค้า']);
    if (f.H === false && f.C && f.A) return out('n', 'ผู้ชมที่ดูต่อมีการซื้อ ควรปรับเฉพาะช่วงเปิด', ['ปรับ 2 วินาทีแรกแล้วใช้ต่อ (คุ้มค่าที่สุดในการปรับ)']);
    if (f.H && f.O && f.C === false) return out('n', 'ช่วงเปิดดี แต่ไม่นำไปสู่สินค้า', ['เพิ่ม CTA แสดงสินค้า ราคา หรือ Promotion ช่วงท้าย']);
    if (f.H === false && f.O === false && f.C === false) return out('dn', 'ควรหยุดใช้', ['ผลต่ำกว่า baseline ทุกขั้น → หยุดงบประมาณ และใช้แนวคิดใหม่']);
    if (first) return out('n', first[1], [fixOf(first)]);
    if (f.A == null) return out('up', 'ผลดีถึงขั้นเข้าหน้าสินค้า', [c.atc == null ? 'Hook / Hold / CTR / ต้นทุนเข้าหน้าสินค้า ผ่าน baseline · รอไฟล์ Assisted เพื่อประเมินขั้นใส่ตะกร้า' : 'Hook / Hold / CTR / ต้นทุนเข้าหน้าสินค้า ผ่าน baseline · ช่วง baseline ยังไม่มีไฟล์ Assisted จึงยังประเมินขั้นใส่ตะกร้าไม่ได้']);
    return out('up', 'ผลดี', ['ผ่าน baseline → ติดตามผลต่อ']);
  }


  // ---------- คลิปล้า: ดู 4 สัญญาณพร้อมกัน (ตกลงกับผู้ดูแลระบบ 15 ธ.ค. 2569) ----------
  // ค่ารายวันเฉลี่ย 3 วัน (กันวันเดียวแกว่ง) · วันล่าสุด = วันสุดท้ายของช่วงที่เลือก
  //  1 Hook rate ลดลง ≥ 20% จากจุดสูงสุดในช่วง 3–7 วันก่อน
  //  2 Frequency 7 วัน (Impression 7 วัน ÷ คนที่เห็น 7 วัน ไม่นับคนซ้ำในแต่ละ Ad · คลิปที่ใช้หลาย Ad นับรวมทุก Ad จึงต่ำกว่าจริงเล็กน้อย) สูงกว่าค่ากลางของแท็บ และสูงขึ้น ≥ 15% จาก 7 วันก่อน
  //  3 CPM สูงขึ้น ≥ 15% จาก 7 วันก่อน
  //  4 CVR (Assisted purchases ÷ Assisted page view) ลดลง ≥ 20% จากจุดสูงสุดในช่วง 3–7 วันก่อน · นับถึงวันล่าสุดที่มีไฟล์ Assisted
  //  ผิดปกติ 1–3 = เริ่มช้ำ ระดับ 1–3 · ครบ 4 (หรือ 3/3 เมื่อยังไม่มี CVR) = ช้ำแล้ว
  const FSIG = [['hook', 'Hook rate', 1], ['freq', 'Frequency 7 วัน', 0], ['cpm', 'CPM', 0], ['cvr', 'CVR', 1]];
  function fatSeries(id) {
    const a = FAT && FAT.clips && FAT.clips[String(id)]; if (!a) return null;
    const g = {}; a.forEach(r => { g[r[0]] = { sp: +r[1] || 0, imp: +r[2] || 0, w2: +r[3] || 0, imp7: num(r[4]), reach7: num(r[5]), ppv: num(r[6]), buy: num(r[7]) }; });
    const rows = []; for (let t = new Date(FAT.from); t <= new Date(FAT.to); t.setDate(t.getDate() + 1)) { const k = t.toISOString().slice(0, 10); rows.push(Object.assign({ date: k }, g[k] || { sp: 0, imp: 0, w2: 0, imp7: null, reach7: null, ppv: null, buy: null })); }
    const sm = (i, f, mn) => { if (i < 2) return null; let x = 0, y = 0, has = false; for (let j = i - 2; j <= i; j++) { const v = f(rows[j]); if (v) { has = true; x += v[0]; y += v[1]; } } return has && y >= mn ? x / y : null; };
    const S = {
      hook: rows.map((r, i) => sm(i, r => [r.w2, r.imp], 1000)),
      freq: rows.map(r => r.imp7 >= 1000 && r.reach7 ? r.imp7 / r.reach7 : null),
      cpm: rows.map((r, i) => { const v = sm(i, r => [r.sp, r.imp], 1000); return v == null ? null : v * 1000; }),
      cvr: rows.map((r, i) => sm(i, r => r.ppv == null ? null : [r.buy || 0, r.ppv], 30))
    };
    return { rows, S };
  }
  function fatigue(id) {
    const fs = fatSeries(id); if (!fs) return null;
    // วันล่าสุด = วันสุดท้ายที่คลิปนี้มี Impression · ถ้าหยุดยิงก่อนวันล่าสุดของข้อมูลเกิน 3 วัน = หยุดยิงแล้ว (ไม่นับเป็นคลิปล้า แต่ยังดูสัญญาณตอนหยุดได้)
    const { rows, S } = fs, bF = FAT.base_freq7 != null ? +FAT.base_freq7 : null;
    let L = -1; for (let i = rows.length - 1; i >= 0; i--) if (rows[i].imp > 0) { L = i; break; }
    if (L < 0) return { off: 1, few: 1, sig: {}, n: 0, of: 0, L: -1, ...fs };
    const E = rows.findIndex(r => r.date === FAT.last), off = E >= 0 && L < E - 3;
    if (rows.slice(Math.max(0, L - 2), L + 1).reduce((s, r) => s + r.imp, 0) < 1000) return { off: 1, few: 1, sig: {}, n: 0, of: 0, L, ...fs };
    const peakDrop = (arr, at) => { if (at == null || arr[at] == null) return null; let pk = null, pi = null; for (let i = 0; i <= at - 3; i++) if (arr[i] != null && (pk == null || arr[i] > pk)) { pk = arr[i]; pi = i; } return pk == null || !pk ? null : { cur: arr[at], pk, pi, at, d: 1 - arr[at] / pk }; };
    const rise = (arr, at) => (arr[at] == null || arr[at - 7] == null || !arr[at - 7]) ? null : { cur: arr[at], prev: arr[at - 7], at, pi: at - 7, d: arr[at] / arr[at - 7] - 1 };
    let La = null; for (let i = L; i >= 0; i--) if (S.cvr[i] != null) { La = i; break; }
    const sig = {};
    const h = peakDrop(S.hook, L); sig.hook = h && Object.assign(h, { hit: h.d >= 0.2, txt: h.d >= 0 ? `${pc(h.cur)} ต่ำกว่าจุดสูงสุดของคลิป ${(h.d * 100).toFixed(0)}% (สูงสุด ${pc(h.pk)} วันที่ ${dTh(rows[h.pi].date)})` : `${pc(h.cur)} สูงกว่าจุดสูงสุดเดิม (${pc(h.pk)})` });
    const f = rise(S.freq, L); sig.freq = f && Object.assign(f, { hit: bF != null && f.cur > bF && f.d >= 0.15, txt: `${f.cur.toFixed(2)} (7 วันก่อน ${f.prev.toFixed(2)} · ค่ากลางของแท็บ ${bF == null ? '—' : bF.toFixed(2)})` });
    const m = rise(S.cpm, L); sig.cpm = m && Object.assign(m, { hit: m.d >= 0.15, txt: `${n2(m.cur)} (7 วันก่อน ${n2(m.prev)} · ${m.d >= 0 ? '+' : ''}${(m.d * 100).toFixed(0)}%)` });
    const v = La != null && La >= L - 7 ? peakDrop(S.cvr, La) : null; sig.cvr = v && Object.assign(v, { hit: v.d >= 0.2, txt: v.d >= 0 ? `${pc(v.cur, 2)} ต่ำกว่าจุดสูงสุดของคลิป ${(v.d * 100).toFixed(0)}% (สูงสุด ${pc(v.pk, 2)} · ข้อมูลถึง ${dTh(rows[La].date)})` : `${pc(v.cur, 2)} สูงกว่าจุดสูงสุดเดิม (ข้อมูลถึง ${dTh(rows[La].date)})` });
    const ks = FSIG.map(x => x[0]).filter(k => sig[k]), n = ks.filter(k => sig[k].hit).length, of = ks.length;
    // ระดับ: ผิดปกติ 1–3 สัญญาณ = เริ่มช้ำ ระดับ 1–3 · ผิดปกติครบ 4 (หรือครบ 3 เมื่อยังไม่มีข้อมูล CVR) = ช้ำแล้ว
    const lvl = off ? null : (n === 4 || (of === 3 && !sig.cvr && n === 3)) ? 't' : n >= 1 ? 'w' : null;
    return { sig, n, of, lvl, off, L, rows, S, bF };
  }
  const FAT_T = { t: ['คลิปช้ำแล้ว', 'ควรพักงบประมาณ หรือเปลี่ยนเป็นคลิปใหม่'], w: ['คลิปเริ่มช้ำ', 'ติดตามผลต่อ 2–3 วัน และเตรียมคลิปใหม่'] };

  // ---------- โหลด ----------
  async function load() {
    const from = getDateValue('From'), to = getDateValue('To');
    const k = [tab, from, to, baseDays].join('|');
    if (k === KEY && D) { ++seq; return D; }
    const my = ++seq;
    const [d, fz] = await Promise.all([
      supaRpc('tt_kpi_page', { p_from: from, p_to: to, p_base_days: baseDays, p_tab: tab }),
      supaRpc('tt_kpi_fatigue', { p_from: from, p_to: to, p_base_days: baseDays, p_tab: tab }).catch(() => null)
    ]);
    if (my !== seq) return null;
    FAT = fz && fz.clips ? fz : null;
    if (FAT) FAT.last = Object.values(FAT.clips).reduce((m, a) => a.reduce((mm, r) => (+r[2] > 0 && r[0] > mm ? r[0] : mm), m), '');
    if (!d || !Array.isArray(d.daily)) throw new Error((d && (d.message || d.error)) || 'ไม่มีข้อมูล');
    KEY = k; D = d; clipPage = 1; openClip = null; return d;
  }

  function css() {
    if ($('ttkCss')) return;
    const s = document.createElement('style'); s.id = 'ttkCss';
    s.textContent = `
      #ttkpi-root:not([hidden]) { display:flex; flex-direction:column; gap:16px; }
      .ttk-kpi { grid-template-columns:repeat(5, minmax(0,1fr)) !important; }
      .ttk-kpi .ui-metric-d { display:flex; gap:6px; align-items:center; flex-wrap:wrap; margin-top:6px; }
      .ttk-kpi .ui-metric-d small { color:var(--text3); font-size:12px; }
      .ttk-hd { display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:10px; flex-wrap:wrap; }
      .ttk-hd h2 { margin:0; font-size:16px; font-weight:700; display:flex; gap:6px; align-items:center; }
      .ttk-tbl th, .ttk-tbl td { text-align:center !important; padding:9px 8px; }
      .ttk-tbl th.l, .ttk-tbl td.l { text-align:left !important; }
      .ttk-tbl th[data-k] { cursor:pointer; user-select:none; }
      #ttkClipTbl th { white-space:normal; line-height:1.3; }
      #ttkClipTbl th, #ttkClipTbl td { padding-left:6px; padding-right:6px; } #ttkClipTbl th:not(.l) { min-width:64px; }
      .ttk-nc { display:inline-block; padding:1px 7px; border-radius:6px; background:var(--bg3); color:var(--text3); font-size:12px; white-space:nowrap; }
      .ttk-clip { display:flex; gap:10px; align-items:center; }
      .ttk-cr b { font-weight:600; } .ttk-cr small { display:block; color:var(--text3); font-size:12px; max-width:170px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .ttk-cov { position:relative; flex:none; width:36px; height:64px; border-radius:6px; background:var(--bg3); display:flex; align-items:center; justify-content:center; color:var(--text3); font-size:11px; }
      .ttk-cov img { width:100%; height:100%; object-fit:cover; border-radius:6px; display:block; }
      .ttk-pop { display:none; position:absolute; left:46px; top:-60px; width:150px; height:267px; border-radius:10px; overflow:hidden; box-shadow:var(--sh); z-index:30; background:var(--bg3); }
      .ttk-pop img { width:100%; height:100%; object-fit:cover; }
      .ttk-cov:hover .ttk-pop { display:block; }
      .ttk-v { display:inline-block; padding:1px 8px; border-radius:6px; font-size:12px; font-weight:700; white-space:nowrap; }
      .ttk-v.up { background:var(--up-bg); color:var(--good); } .ttk-v.dn { background:var(--dn-bg); color:var(--bad); } .ttk-v.n { background:var(--bg3); color:var(--text2); }
      .ttk-dg { width:220px; max-width:220px; white-space:normal !important; }
      .ttk-dg small { display:block; margin-top:3px; color:var(--text2); font-size:12px; line-height:1.45; }
      .ttk-empty { padding:28px; text-align:center; color:var(--text3); }
      .ttk-cols { position:relative; }
      .ttk-cols .ui-dd-menu { left:auto; right:0; min-width:240px; }
      .ttk-cols label { display:flex; gap:8px; align-items:center; padding:6px 10px; font-size:var(--fs-sm); cursor:pointer; border-radius:var(--r-sm); }
      .ttk-cols label:hover { background:var(--bg3); }
      #ttkKpi .ui-metric[aria-pressed="true"]::before { transform:scaleX(1); }
      .ttk-sum { display:grid; grid-template-columns:1fr 1.9fr; gap:14px; margin:4px 0 14px; }
      .ttk-sg { background:var(--bg); border-radius:10px; padding:12px 14px; }
      body.light-theme .ttk-sg { background:var(--bg3); }
      .ttk-sg-h { display:flex; align-items:center; gap:6px; font-weight:700; font-size:14px; margin-bottom:10px; }
      .ttk-sg-h small { margin-left:auto; font-weight:400; font-size:12px; color:var(--text3); }
      .ttk-sg-bar { display:flex; height:8px; border-radius:4px; overflow:hidden; background:var(--border); margin:8px 0 10px; }
      .ttk-sg-bar i { display:block; height:100%; }
      .ttk-sg-it { display:grid; gap:6px; }
      .ttk-sg-it .it { text-align:left; border:1px solid transparent; background:var(--bg2); border-radius:8px; padding:8px 10px; cursor:pointer; font:inherit; color:var(--text); display:flex; flex-direction:column; gap:1px; min-width:0; }
      .ttk-sg-it .it:hover { border-color:var(--accent); } .ttk-sg-it .it:focus-visible { outline:2px solid var(--accent); }
      .ttk-sg-it .it[aria-pressed="true"] { border-color:var(--accent); background:var(--accent-soft); }
      .ttk-sg-it .l { display:flex; align-items:flex-start; gap:6px; font-size:13px; color:var(--text2); line-height:1.35; }
      .ttk-sg-it .l i { margin-top:5px; } .ttk-sg-it b em { font-style:normal; font-size:12px; font-weight:500; color:var(--text3); }
      .ttk-sg-it .l i { width:8px; height:8px; border-radius:50%; flex:none; }
      .ttk-sg-it b { font-size:20px; font-weight:700; line-height:1.25; }
      .ttk-sg-it small { font-size:12px; color:var(--text3); line-height:1.4; }
      .ttk-sum .g i, .ttk-sg-bar .g { background:var(--good); } .ttk-sum .r i, .ttk-sg-bar .r { background:var(--bad); }
      .ttk-sum .w i, .ttk-sg-bar .w { background:var(--warn, #d9a33a); } .ttk-sum .o i, .ttk-sg-bar .o { background:var(--text3); }
      .ttk-sum .n i, .ttk-sg-bar .n { background:var(--text3); opacity:.55; } .ttk-sum .x i, .ttk-sg-bar .x { background:var(--text3); opacity:.3; }
      .ttk-sg-it .g b { color:var(--good); } .ttk-sg-it .r b { color:var(--bad); } .ttk-sg-it .w b { color:var(--warn, #d9a33a); }
      .ttk-sg-it .wide { grid-column:span 2; display:grid !important; grid-template-columns:auto 1fr; column-gap:12px; align-items:start; }
      .ttk-sg-it .wide .l, .ttk-sg-it .wide b, .ttk-sg-it .wide small { grid-column:1; }
      .ttk-sg-it .lv { grid-column:2; grid-row:1 / span 3; display:flex; flex-direction:column; gap:4px; }
      .ttk-sg-it .lv button { display:flex; justify-content:space-between; align-items:center; gap:8px; height:24px; padding:0 8px; border:1px solid var(--border); border-radius:6px; background:transparent; color:var(--text2); font:inherit; font-size:12px; cursor:pointer; }
      .ttk-sg-it .lv button b { font-size:13px; font-weight:700; color:var(--warn, #d9a33a); line-height:1; }
      .ttk-sg-it .lv button[aria-pressed="true"] { border-color:var(--accent); background:var(--accent-soft); color:var(--text); }
      #ttkClipWrap { overflow:visible; }
      #ttkClipTbl thead th { position:sticky; top:var(--ttk-top, 0px); z-index:6; background:var(--bg2); box-shadow:0 1px 0 var(--border); }
      .ttk-ctl { display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
      .ttk-q { height:34px; width:240px; padding:0 12px; border:1px solid var(--border); border-radius:var(--r-sm); background:var(--bg2); color:var(--text); font:inherit; font-size:var(--fs-sm); }
      .ttk-q:focus { outline:none; border-color:var(--accent); }
      .ttk-fdd .ui-dd-menu { left:auto; right:0; min-width:300px; max-height:none; }
      .ttk-fdd .ui-dd-item small { margin-left:auto; color:var(--text3); }
      .ttk-fdd .ui-dd-item[aria-selected="true"] small { display:none; }
      #ttkClipTbl tbody tr.ttk-row { cursor:pointer; }
      #ttkClipTbl tbody tr.ttk-row:hover td { background:var(--bg3); }
      #ttkClipTbl tbody tr.ttk-row.is-open td { background:var(--accent-soft); }
      #ttkClipTbl tbody tr.ttk-exp td { background:var(--accent-soft); padding:4px 14px 16px; }
      .ttk-exp-in { background:var(--bg2); border-radius:var(--r-md, 10px); padding:12px 14px; }
      .ttk-mets { display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px; }
      .ttk-mets button { height:28px; padding:0 10px; border:1px solid var(--border); border-radius:14px; background:var(--bg2); color:var(--text2); font:inherit; font-size:13px; cursor:pointer; }
      .ttk-mets button[aria-pressed="true"] { background:var(--accent-soft); color:var(--accent-text); border-color:var(--accent); font-weight:600; }
      .ttk-ft { display:inline-block; margin-left:6px; padding:1px 7px; border-radius:6px; font-size:12px; font-weight:700; white-space:nowrap; }
      .ttk-ft.t { background:var(--dn-bg); color:var(--bad); } .ttk-ft.w { background:var(--bg3); color:var(--warn, #d9a33a); }
      .ttk-fat-hd { display:flex; align-items:center; gap:8px; margin-bottom:8px; font-weight:700; font-size:14px; }
      .ttk-mets button em { font-style:normal; font-size:11px; margin-left:6px; color:var(--text3); font-weight:600; }
      .ttk-mets button em.hit { color:var(--bad); } .ttk-mets .sep { width:1px; background:var(--border); margin:4px 4px; }
      .ttk-exp-note b.hit { color:var(--bad); }
      .ttk-v.wn { background:var(--bg3); color:var(--warn, #d9a33a); }
      .ttk-q-c { width:120px; max-width:130px; white-space:normal !important; } .ttk-q-c small { display:block; margin-top:3px; color:var(--text2); font-size:12px; line-height:1.45; }
      .ttk-exp-note { font-size:12px; color:var(--text3); margin-top:6px; text-align:left; }
    `;
    document.head.appendChild(s);
  }

  // ---------- แถบบน: baseline ----------
  function baseBar() {
    const g = $('ttBaseGroup'); if (!g) return;
    const cur = BASES.find(b => b[0] === baseDays) || BASES[0];
    g.innerHTML = `<div class="ui-dd" id="ttkBaseDd"><button class="ui-dd-btn" type="button" onclick="ttKpi.ddToggle('ttkBaseDd', event)"><small>Baseline</small> ${cur[1]}</button>
      <div class="ui-dd-menu"><div class="ui-dd-h">เทียบกับค่าเฉลี่ยของช่วง</div>${BASES.map(b => `<button class="ui-dd-item" type="button" aria-selected="${b[0] === baseDays}" onclick="ttKpi.setBase(${b[0]})">${b[1]}</button>`).join('')}</div></div>
      ${tip('baseline = ค่ารวมของช่วงก่อนวันเริ่มที่เลือก ใช้ตัดสินว่าดี (เขียว) / ไม่ดี (แดง) · ต่างไม่ถึง 3% = เท่าเดิม (เทา)')}`;
  }
  function ddToggle(id, ev) {
    if (ev) ev.stopPropagation();
    const el = $(id); if (!el) return; const open = !el.classList.contains('is-open');
    document.querySelectorAll('.ui-dd.is-open').forEach(x => x.classList.remove('is-open'));
    if (open) { el.classList.add('is-open'); setTimeout(() => document.addEventListener('click', function h(e) { if (!el.contains(e.target)) { el.classList.remove('is-open'); document.removeEventListener('click', h); } }), 0); }
  }

  // ---------- วาด ----------
  function skeleton(root) {
    root.innerHTML = `
      <section class="ui-metrics sa-hero sa-hero3" id="ttkHero">${'<div class="ui-metric is-static"><span class="ui-metric-l">&nbsp;</span><span class="ui-metric-v">—</span><span class="ui-metric-d">&nbsp;</span></div>'.repeat(3)}</section>
      <div class="ttk-hd" style="margin-bottom:-6px"><h2>ตัวชี้วัดหลัก เทียบ baseline ${tip('เขียว = ดีกว่า baseline · แดง = แย่กว่า · เทา = ต่างไม่ถึง 3% · Frequency / CPM / ต้นทุนต่อครั้ง ยิ่งต่ำยิ่งดี · กดการ์ดเพื่อดูรายวัน')}</h2><span class="sa-note">กดการ์ดเพื่อดูกราฟรายวัน · <span id="ttkBaseNote"></span> · <a href="upload.html#ttassist" style="color:var(--accent-text, var(--accent))">อัปไฟล์ Assisted</a> <span id="ttkAsstTo"></span></span></div>
      <section class="ui-metrics ttk-kpi" id="ttkKpi" style="min-height:206px"></section>
      <section class="card sa-panel"><div class="ttk-hd"><h2 id="ttkChTitle">&nbsp;</h2><div class="ui-legend" id="ttkLegend"></div></div><div class="chart-wrap" style="height:280px"><canvas id="ttkChart"></canvas></div></section>
      <section class="card sa-panel"><div class="ttk-hd"><h2>แยกตาม Campaign ${tip('เขียว / แดง = ดีกว่า / แย่กว่า baseline ของตัวชี้วัดนั้น · แถวรวมอยู่ท้ายตารางเสมอ')}</h2>
        <div class="ui-dd ttk-cols" id="ttkColsDd"><button class="ui-dd-btn" type="button" onclick="ttKpi.ddToggle('ttkColsDd', event)"><i class="ui-ic ic-gear"></i> Metrics เพิ่มเติม <small id="ttkColsN"></small></button><div class="ui-dd-menu" id="ttkColsMenu"></div></div></div>
        <div class="table-wrap" style="overflow-x:auto"><table class="ui-table sa-tbl ttk-tbl" data-no-page data-no-sort id="ttkCampTbl"><tbody><tr><td class="ttk-empty">กำลังโหลด…</td></tr></tbody></table></div></section>
      <section class="card sa-panel"><div class="ttk-hd"><h2>แยกตามคลิป ${tip(`คลิปที่ใช้ใน ${TAB_NAME[tab]} ในช่วงที่เลือก · ชี้รูปปกเพื่อดูภาพใหญ่ · ผลประเมิน อ่านจากตัวชี้วัดหลักเทียบ baseline ตามลำดับ เห็นคลิป → ดูต่อ → กด → เข้าหน้าสินค้า → ใส่ตะกร้า → ซื้อ · คลิปที่ไม่มีลิงก์สินค้า (ไม่มีผู้เข้าหน้าสินค้าเลยในช่วงที่เลือก เช่น KOL ที่ยิงแบบ Video views) ประเมินจาก Hook rate → Hold rate → อัตราเข้าโปรไฟล์ (เข้าโปรไฟล์ ÷ Impression) แทน · อัตราเข้าโปรไฟล์เทียบกับ baseline ของคลิปไม่มีตะกร้าด้วยกัน · คลิปที่ Impression ไม่ถึง ${n0(MIN_IMP)} ยังไม่ตัดสิน`)}</h2>
        <div class="ttk-ctl"><input class="ttk-q" id="ttkQ" type="search" placeholder="ค้นหาชื่อคลิป / ครีเอเตอร์" oninput="ttKpi.search(this.value)">
          <div class="ui-dd ttk-fdd" id="ttkFDd"><button class="ui-dd-btn" type="button" onclick="ttKpi.ddToggle('ttkFDd', event)"><small>ผลประเมิน</small> <span id="ttkFLbl">ทั้งหมด</span></button><div class="ui-dd-menu" id="ttkFMenu"></div></div>
          <div class="ui-dd ttk-fdd" id="ttkQDd"><button class="ui-dd-btn" type="button" onclick="ttKpi.ddToggle('ttkQDd', event)"><small>แนวโน้มคลิป</small> <span id="ttkQLbl">ทั้งหมด</span></button><div class="ui-dd-menu" id="ttkQMenu"></div></div>
          <span id="ttkClipN" style="color:var(--text3);font-size:13px"></span></div></div>
        <section class="ttk-sum" id="ttkClipSum" style="min-height:112px"></section>
        <div class="table-wrap" id="ttkClipWrap"><table class="ui-table sa-tbl ttk-tbl" data-no-page data-no-sort id="ttkClipTbl"><tbody><tr><td class="ttk-empty">กำลังโหลด…</td></tr></tbody></table></div><div id="ttkClipPager"></div></section>`;
  }

  function model(d) {
    const daily = (d.daily || []).map(r => Object.assign({ date: r[0] }, T(r.slice(1))));
    const tot = sumT(daily);
    const B = T(d.base || []); B.days = num((d.base || [])[12]); B.adays = num((d.base || [])[13]);
    const CB = (() => { const a = d.clip_base || []; return { sp: num(a[0]), imp: num(a[1]), reach: num(a[2]), clk: num(a[3]), w2: num(a[4]), w6: num(a[5]), pdp: num(a[6]), atc: B.atc, ppv: B.ppv, buy: B.buy, gmv: B.gmv, sp_a: B.sp_a }; })();
    const camps = (d.camps || []).map(r => Object.assign({ id: r[0], name: r[1] }, T(r.slice(2))));
    const clips = (d.clips || []).map(r => ({ id: r[0], handle: r[1], title: r[2], sp: num(r[3]), imp: num(r[4]), reach: num(r[5]), clk: num(r[6]), w2: num(r[7]), w6: num(r[8]), pdp: num(r[9]), atc: num(r[10]), ppv: num(r[11]), buy: num(r[12]), gmv: num(r[13]), ncamp: num(r[14]), h3: r[15] || [], sp_a: num(r[16]), pv: num(r[17]) }));
    // แท็บที่มีไฟล์ Assisted แล้ว: Campaign / คลิปที่ไม่มีแถวในไฟล์ = ใส่ตะกร้า 0 (ไฟล์ส่งเฉพาะแถวที่มีตัวเลข)
    if (tot.atc != null) { camps.forEach(x => { if (x.atc == null) x.atc = 0; }); clips.forEach(x => { if (x.atc == null) x.atc = 0; }); }
    // แยกคลิปมีลิงก์สินค้า / ไม่มีลิงก์ (ไม่มีคนเข้าหน้าสินค้าเลยในช่วงที่เลือก) · Hook / Hold / CTR ใช้ baseline รวม · อัตราเข้าโปรไฟล์เทียบ baseline ของคลิปไม่มีลิงก์
    const G = d.clip_base_g, gB = (a, lk) => Object.assign({ sp: num(a[0]), imp: num(a[1]), reach: num(a[2]), clk: num(a[3]), w2: num(a[4]), w6: num(a[5]), pdp: num(a[6]), pv: num(a[7]), n: num(a[8]) },
      lk ? { atc: B.atc, ppv: B.ppv, buy: B.buy, gmv: B.gmv, sp_a: B.sp_a } : { atc: null, ppv: null, buy: null, gmv: null, sp_a: null });
    const BL = CB, BN = G && G.nl && num(G.nl[8]) > 0 && num(G.nl[1]) > 0 ? gB(G.nl, 0) : null;
    clips.forEach(c => { c.nl = !!(BN && G && !(c.pdp > 0) && !(c.ppv > 0) && !(c.atc > 0)); c.B = CB; c.BP = BN; c.dg = diagnose(c, c.B); c.ft = fatigue(c.id); });
    return { daily, tot, B, CB, BL, BN, camps, clips, sales: num(d.tt_sales), dataTo: d.data_to, asstTo: d.assisted_to, bf: d.base_from, bt: d.base_to };
  }

  function renderHero(M) {
    const pct = div(M.tot.sp, M.sales);
    $('ttkHero').innerHTML = `
      <div class="ui-metric is-static"><span class="ui-metric-l">ค่า Ads ${TAB_NAME[tab]} ${tip(tab === 'cads' ? '<b>รวม</b> Campaign ประเภท Brand consideration (C-Ads) ทุกบัญชี · <b>ไม่รวม</b> GMV Max / Product sales, Campaign PR และ Campaign ที่พาคนเข้า Live' : '<b>รวม</b> Campaign ประเภท Video views / Reach / Engagement (PR / Awareness) ทุกบัญชี · <b>ไม่รวม</b> GMV Max / Product sales, C-Ads และ Campaign ที่พาคนเข้า Live · ตัวเลขเดียวกับชั้น Awareness ในหน้า PR Performance')}</span><span class="ui-metric-v">${n0(M.tot.sp)}</span><span class="ui-metric-d">${M.camps.length} Campaign · ${M.clips.length} คลิป</span></div>
      <div class="ui-metric is-static"><span class="ui-metric-l">ยอดขายจริง TikTok ${tip('ยอดขายร้าน TikTok ทั้งหมด รวม VAT · <b>ไม่รวม</b> ยกเลิก / คืน · ตัวเลขเดียวกับหน้าภาพรวมยอดขาย')}</span><span class="ui-metric-v">${n0(M.sales)}</span><span class="ui-metric-d">${dTh(getDateValue('From'))} – ${dTh(getDateValue('To'))}</span></div>
      <div class="ui-metric is-static"><span class="ui-metric-l">% ค่า ${TAB_NAME[tab]} ต่อยอดขาย ${tip('ค่า Ads ของแท็บนี้ ÷ ยอดขายจริง TikTok ช่วงเดียวกัน')}</span><span class="ui-metric-v">${pc(pct, 2)}</span><span class="ui-metric-d">${tab === 'cads' && M.tot.gmv != null ? `GMV ที่ TikTok นับให้ ${n0(M.tot.gmv)}` : '&nbsp;'}</span></div>`;
  }

  function renderKpi(M) {
    const ks = keys(); if (!ks.includes(sel) || (K[sel].cads && tab !== 'cads')) sel = 'hook';
    $('ttkAsstTo').textContent = M.asstTo ? `(มีถึง ${dTh(M.asstTo)})` : '(ยังไม่มีไฟล์)';
    $('ttkBaseNote').textContent = M.B.days ? `baseline ${dTh(M.bf)} – ${dTh(M.bt)} (${M.B.days} วันที่มี Ads)` : 'baseline: ช่วงก่อนหน้าไม่มีข้อมูล';
    $('ttkKpi').innerHTML = ks.map(k => {
      const m = K[k];
      if (m.cads && tab !== 'cads') return `<div class="ui-metric is-static"><span class="ui-metric-l">${m.l} ${tip('Campaign PR / Awareness ไม่ได้วัดที่ยอดขาย จึงไม่แสดง GMV')}</span><span class="ui-metric-v">—</span><span class="ui-metric-d"><small>ไม่วัดในแท็บนี้</small></span></div>`;
      const v = m.v(M.tot), noA = m.asst && M.tot.atc == null;
      if (m.cnt) {   // ยอดนับ: แสดงยอด + เฉลี่ยต่อวัน เทียบ baseline ต่อวัน (ไม่คิดกับค่า Ads)
        const nd = M.daily.filter(r => k === 'atc' ? r.atc != null : r.imp > 0).length, bd = k === 'atc' ? M.B.adays : M.B.days;
        const av = noA || !nd ? null : v / nd, bv = bd ? (k === 'atc' ? M.B.atc : M.B.pdp) / bd : null;
        const sub = noA ? '<small>รอไฟล์ Assisted</small>' : `${chip(av, bv, 1)} <small>วันละ ${n0(av)} · baseline ${n0(bv)}</small>`;
        return `<button class="ui-metric" type="button" aria-pressed="${k === sel}" onclick="ttKpi.pick('${k}')"><span class="ui-metric-l"><span class="ui-tick"></span>${m.l} ${tip(m.tip)}</span><span class="ui-metric-v">${noA ? '—' : m.f(v)}</span><span class="ui-metric-d">${sub}</span></button>`;
      }
      const cv = cmpV(k, M.tot), cb = cmpV(k, M.B);
      const sub = noA ? '<small>รอไฟล์ Assisted</small>' : m.cmp ? `<small>${m.cl}</small> ${chip(cv, cb, cmpHi(k))} <small>${m.cf(cv)} · baseline ${m.cf(cb)}</small>` : `${chip(v, K[k].v(M.B), m.hi)} <small>baseline ${m.f(K[k].v(M.B))}</small>`;
      return `<button class="ui-metric" type="button" aria-pressed="${k === sel}" onclick="ttKpi.pick('${k}')"><span class="ui-metric-l"><span class="ui-tick"></span>${m.l} ${tip(m.tip)}</span><span class="ui-metric-v">${noA ? '—' : m.f(v)}</span><span class="ui-metric-d">${sub}</span></button>`;
    }).join('');
    $('ttkKpi').querySelectorAll('.ui-metric').forEach(b => b.classList.toggle('is-on', b.getAttribute('aria-pressed') === 'true'));
  }

  function renderChart(M) {
    const m = K[sel], from = getDateValue('From'), to = getDateValue('To');
    const span = Math.round((new Date(to) - new Date(from)) / 86400000) + 1, monthly = span > 31;
    let rows = M.daily;
    if (monthly) { const g = {}; rows.forEach(r => { const k = r.date.slice(0, 7); (g[k] = g[k] || []).push(r); }); rows = Object.keys(g).sort().map(k => Object.assign(sumT(g[k]), { date: k })); }
    const isPct = ['hook', 'hold', 'ctr', 'atcpv', 'cvr'].includes(sel);
    const val = t => { if ((t.imp || 0) < 100) return null; const v = m.v(t); return v == null ? null : isPct ? +(v * 100).toFixed(2) : +(+v).toFixed(2); };
    // นับถึงวันสุดท้ายที่มีข้อมูล Assisted (ตัวชี้วัดที่ใช้ไฟล์)
    const labels = rows.map(r => monthly ? `${TH_M[+r.date.slice(5, 7) - 1]} ${(+r.date.slice(0, 4) + 543) % 100}` : `${+r.date.slice(8)}/${+r.date.slice(5, 7)}`);
    const data = rows.map(r => (m.asst && r.atc == null) ? null : val(r));
    const bAll = m.v(M.B);
    const bDays = sel === 'pv' ? M.B.days : M.B.adays;
    const bLine = sel === 'pv' || sel === 'atc' || sel === 'gmv' ? (bAll != null && bDays ? (sel === 'pv' ? M.B.pdp : sel === 'atc' ? M.B.atc : M.B.gmv) / bDays * (monthly ? 30 : 1) : null) : (bAll == null ? null : isPct ? bAll * 100 : bAll);
    $('ttkChTitle').innerHTML = `${m.l} ${monthly ? 'รายเดือน' : 'รายวัน'} ${tip(m.tip + (['pv', 'atc', 'gmv'].includes(sel) ? ' · เส้น baseline = ค่าเฉลี่ยต่อวันของช่วง baseline (Assisted นับเฉพาะวันที่มีไฟล์)' + (monthly ? ' × 30' : '') : ''))}`;
    const acc = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#c8a96e', bc = isLightTheme() ? '#8a8aa0' : '#70708a';
    $('ttkLegend').innerHTML = `<span style="--c:${acc}"><i></i>${TAB_NAME[tab]}</span>${bLine != null ? `<span style="--c:${bc}"><i style="background:repeating-linear-gradient(90deg,${bc} 0 4px,transparent 4px 7px)"></i>baseline</span>` : ''}`;
    const ds = [{ label: m.l, data, borderColor: acc, backgroundColor: acc, spanGaps: true }];
    if (bLine != null) ds.push({ label: 'baseline', data: labels.map(() => +(+bLine).toFixed(2)), borderColor: bc, backgroundColor: bc, borderDash: [5, 4], borderWidth: 1.5 });
    makeChart('ttkChart', 'line', labels, ds, { legend: { display: false }, scales: { y: { ticks: { color: chartTickColor(), font: { family: 'Sarabun', size: 10 }, maxTicksLimit: 6, callback: v => isPct ? v + '%' : (+v).toLocaleString('en-US') }, grid: { color: chartGridColor() }, border: { display: false } } },
      tooltip: { callbacks: { label: c => `${c.dataset.label}: ${c.parsed.y == null ? '—' : isPct ? c.parsed.y.toFixed(2) + '%' : c.parsed.y.toLocaleString('en-US', { maximumFractionDigits: 2 })}` } } });
  }

  // ---------- ตาราง Campaign ----------
  const OPT = {   // คอลัมน์เลือกเพิ่ม (Metrics เดิมที่มีอยู่)
    imp: ['Impression', t => n0(t.imp)], reach: ['Reach', t => n0(t.reach)], clk: ['Clicks', t => n0(t.clk)],
    w2: ['ดู 2 วินาที', t => n0(t.w2)], w6: ['ดู 6 วินาที', t => n0(t.w6)], cpc: ['CPC', t => n2(div(t.sp, t.clk))],
    cpv: ['ค่า Ads ต่อ Product view', t => n2(div(t.sp, t.pdp))], ppv: ['Assisted page view', t => n0(t.ppv)], buy: ['Assisted purchases', t => n0(t.buy)],
    cvr: ['CVR', t => pc(div(t.buy, t.ppv), 2)], roas: ['ROAS (Assisted)', t => { const v = div(t.gmv, t.sp_a); return v == null ? '—' : v.toFixed(2); }]
  };
  function colsMenu() {
    const n = optCols.length; $('ttkColsN').textContent = n ? n : '';
    $('ttkColsMenu').innerHTML = Object.keys(OPT).map(k => `<label><input type="checkbox" ${optCols.includes(k) ? 'checked' : ''} onchange="ttKpi.toggleCol('${k}')"> ${OPT[k][0]}</label>`).join('');
  }
  function cell(k, t, B) {
    const m = K[k]; if (m.asst && t.atc == null) return '<td>—</td>';
    const v = m.v(t), j = m.cmp || m.cnt ? null : judge(v, m.v(B), m.hi);
    return `<td>${GB(m.f(v), v, m.v(B), j)}</td>`;
  }
  function renderCamps(M) {
    const cols = ['hook', 'hold', 'ctr', 'pv', 'atc', 'freq', 'cpm'].concat(tab === 'cads' ? ['gmv'] : []);
    const sv = (t, k) => k === 'name' ? (t.name || '') : k === 'sp' ? t.sp : K[k] ? K[k].v(t) : null;
    const rows = M.camps.slice().sort((a, b) => { const x = sv(a, campSort.k), y = sv(b, campSort.k); if (typeof x === 'string') return campSort.d * x.localeCompare(y); return campSort.d * ((x ?? -Infinity) - (y ?? -Infinity)); });
    const arrow = k => campSort.k === k ? (campSort.d < 0 ? ' ▾' : ' ▴') : '';
    const head = `<thead><tr><th class="l" data-k="name">Campaign${arrow('name')}</th><th data-k="sp">ค่า Ads${arrow('sp')}</th>${cols.map(k => `<th data-k="${k}">${K[k].l}${K[k].cmp || K[k].cnt ? '' : ' ' + tip(`baseline ${K[k].f(K[k].v(M.B))}`)}${arrow(k)}</th>`).join('')}${optCols.map(k => `<th>${OPT[k][0]}</th>`).join('')}</tr></thead>`;
    if (!rows.length) { $('ttkCampTbl').innerHTML = head + `<tbody><tr><td class="ttk-empty" colspan="${cols.length + 2 + optCols.length}">ไม่มี Campaign ${TAB_NAME[tab]} ในช่วงนี้</td></tr></tbody>`; return; }
    const tr = (t, cls) => `<tr${cls ? ` class="${cls}"` : ''}><td class="l">${cls ? `รวม ${rows.length} Campaign` : esc(String(t.name || t.id).trim().replace(/^Kratair_/, ''))}</td><td>${n0(t.sp)}</td>${cols.map(k => cls ? `<td>${K[k].asst && t.atc == null ? '—' : K[k].f(K[k].v(t))}</td>` : cell(k, t, M.B)).join('')}${optCols.map(k => `<td>${OPT[k][1](t)}</td>`).join('')}</tr>`;
    $('ttkCampTbl').innerHTML = head + `<tbody>${rows.map(r => tr(r)).join('')}</tbody><tfoot>${tr(M.tot, 'ui-sum')}</tfoot>`;
    $('ttkCampTbl').querySelectorAll('th[data-k]').forEach(th => th.onclick = () => { const k = th.dataset.k; campSort = { k, d: campSort.k === k ? -campSort.d : -1 }; renderCamps(M); });
  }

  // ---------- ตารางคลิป ----------
  function thumb(id) {
    const TM = typeof TTA_THUMBS !== 'undefined' ? TTA_THUMBS : null, t = TM && TM[String(id)];
    if (!t || !t.thumb) return `<span class="ttk-cov">▶</span>`;
    return `<span class="ttk-cov"><img src="${esc(t.thumb)}" alt="" loading="lazy"><span class="ttk-pop"><img src="${esc(t.thumb)}" alt=""></span></span>`;
  }
  function creator(c) {
    const n = String(c.handle || '').trim(), HM = typeof TT_HANDLE_MAP !== 'undefined' ? TT_HANDLE_MAP : null, u = HM && n ? HM[n.toLowerCase()] : null;
    const sub = [u && u.toLowerCase() !== n.replace(/\s+/g, '').toLowerCase() ? n : null, c.title].filter(Boolean).join(' · ');
    return `<b>${u ? '@' + esc(u) : esc(n || '—')}</b><small>${esc(sub || '—')}</small>`;
  }
  // ค้นหา: ชื่อแสดง / @username / แคปชัน / รหัสคลิป
  function hay(c) {
    const n = String(c.handle || ''), HM = typeof TT_HANDLE_MAP !== 'undefined' ? TT_HANDLE_MAP : null, u = HM && n ? HM[n.trim().toLowerCase()] : '';
    return [n, u, c.title, c.id].filter(Boolean).join(' ').toLowerCase();
  }
  const ftL = c => c.ft && c.ft.lvl;
  // คุณภาพคลิป: na = ไม่มีข้อมูล · off = หยุดใช้งาน · ok = ปกติ · w1–w3 = เริ่มช้ำ ระดับ 1–3 · t = ช้ำแล้ว
  const qOf = c => { const F = c.ft; return !F || F.few || (!F.off && !F.of) ? 'na' : F.off ? 'off' : F.lvl === 't' ? 't' : F.lvl === 'w' ? 'w' + F.n : 'ok'; };
  const Q_L = { na: 'ไม่มีข้อมูล', off: 'หยุดใช้งาน', ok: 'ปกติ', w1: 'เริ่มช้ำ ระดับ 1', w2: 'เริ่มช้ำ ระดับ 2', w3: 'เริ่มช้ำ ระดับ 3', t: 'ช้ำแล้ว', w: 'เริ่มช้ำ (ทุกระดับ)' };
  const Q_RANK = { t: 5, w3: 4, w2: 3, w1: 2, ok: 1, off: 0, na: -1 };
  const passQ = c => clipQF === 'all' || (clipQF === 'w' ? /^w/.test(qOf(c)) : qOf(c) === clipQF);
  const passF = c => passQ(c) && (clipF === 'all' || (clipF.startsWith('k:') ? (clipF === 'k:nl') === !!c.nl : clipF.startsWith('b:') ? c.dg.b === clipF.slice(2) : c.dg.t === clipF.slice(2)));
  function qCell(c) {
    const q = qOf(c), F = c.ft;
    if (q === 'na') return '<td class="l ttk-q-c"><span class="ttk-v n">—</span><small>ยังไม่มีข้อมูลพอ</small></td>';
    const bad = FSIG.filter(x => F.sig[x[0]] && F.sig[x[0]].hit).map(x => x[1]);
    const cls = q === 't' ? 'dn' : q[0] === 'w' ? 'wn' : 'n';
    const sub = q === 'off' ? `วันสุดท้าย ${dTh(F.rows[F.L].date)}` : bad.length ? 'ผิดปกติ: ' + bad.join(', ') : `ปกติทั้ง ${F.of} สัญญาณ`;
    return `<td class="l ttk-q-c"><span class="ttk-v ${cls}">${Q_L[q]}</span><small>${esc(sub)}</small></td>`;
  }
  // แถบสรุปเหนือตารางคลิป: 2 กลุ่ม (ผลประเมิน | คุณภาพคลิป) · แถบสี = สัดส่วนค่า Ads · กดรายการเพื่อกรอง กดซ้ำเพื่อยกเลิก
  function renderSum(M) {
    const tot = M.clips.reduce((s, c) => s + (c.sp || 0), 0) || 0;
    const grp = (title, tipTxt, items, cur, fn) => {
      return `<div class="ttk-sg"><div class="ttk-sg-h">${title} ${tip(tipTxt)}<small>กดการ์ดเพื่อกรองตาราง</small></div>
        <div class="ttk-sg-it" style="grid-template-columns:repeat(${items.reduce((n, x) => n + (x.lv ? 2 : 1), 0)}, minmax(0,1fr))">${items.map(x => `<div ${x.lv ? '' : 'role="button" tabindex="0" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();this.click()}" '}class="it ${x.c}${x.lv ? ' wide' : ''}" aria-pressed="${cur === x.v}" onclick="ttKpi.${fn}('${x.v}', 1)" title="${esc(x.t)}"><span class="l"><i></i>${x.l}</span><b>${n0(x.n)} <em>คลิป</em></b><small>ค่า Ads ${pc(x.sh, 0)}</small>${x.lv ? `<span class="lv">${x.lv.map(([k, n]) => `<button type="button" aria-pressed="${cur === 'w' + k}" onclick="event.stopPropagation();ttKpi.${fn}('w${k}', 1)">ระดับ ${k}<b>${n0(n)}</b></button>`).join('')}</span>` : ''}</div>`).join('')}</div></div>`;
    };
    const mk = (v, l, c, cs, t, sub) => { const sp = cs.reduce((s, x) => s + (x.sp || 0), 0); return { v, l, c, n: cs.length, sh: tot ? sp / tot : 0, t: t + ' · ค่า Ads ' + n0(sp), sub }; };
    const A = Object.keys(BK).filter(b => b !== 'few').map(b => mk('b:' + b, BK[b][0], b === 'good' ? 'g' : b === 'stop' ? 'r' : b === 'fix' ? 'o' : 'n', M.clips.filter(c => c.dg.b === b), BK[b][2]));
    const qs = q => M.clips.filter(c => q === 'w' ? /^w/.test(qOf(c)) : qOf(c) === q);
    const Q = [mk('ok', 'ปกติ', 'g', qs('ok'), 'ทุกสัญญาณปกติ'),
      Object.assign(mk('w', 'เริ่มช้ำ', 'w', qs('w'), 'ผิดปกติ 1–3 สัญญาณ (ระดับ = จำนวนสัญญาณที่ผิดปกติ)'), { lv: [1, 2, 3].map(n => [n, qs('w' + n).length]) }),
      mk('t', 'ช้ำแล้ว', 'r', qs('t'), 'ผิดปกติครบ 4 สัญญาณ (หรือครบ 3 เมื่อยังไม่มีข้อมูล CVR)'),
      mk('off', 'หยุดใช้งาน', 'n', qs('off'), 'ไม่มี Impression เกิน 3 วันก่อนวันล่าสุดของข้อมูล จึงไม่นับ')
];
    const qTip = '4 สัญญาณ (เฉลี่ย 3 วัน ณ วันสุดท้ายที่คลิปมี Impression): Hook rate ต่ำกว่าจุดสูงสุดของคลิปเอง (ใน 28 วันล่าสุด ไม่นับ 3 วันล่าสุด) ≥ 20% · Frequency 7 วัน (ไม่นับคนซ้ำ) สูงกว่าค่ากลางของแท็บ และขึ้น ≥ 15% จาก 7 วันก่อน · CPM ขึ้น ≥ 15% จาก 7 วันก่อน · CVR ต่ำกว่าจุดสูงสุดของคลิปเอง ≥ 20% (ต้องมีไฟล์ Assisted · คลิปที่ไม่มีลิงก์สินค้าดู 3 สัญญาณ) · <b>นับซ้อน</b>กับกลุ่มผลประเมิน · กดเพื่อกรอง กดซ้ำเพื่อยกเลิก';
    $('ttkClipSum').innerHTML = grp('ผลประเมิน', `อ่านจากตัวชี้วัดหลักเทียบ baseline · คลิปที่ Impression ไม่ถึง ${n0(MIN_IMP)} ไม่นับในกลุ่มใด (ตารางแสดง —) · กดเพื่อกรองตารางคลิป กดซ้ำเพื่อยกเลิก`, A, clipF, 'filter') + grp('แนวโน้มคลิป', 'สถานะของคลิปตลอดอายุการใช้งาน · ' + qTip, Q, clipQF, 'qfilter');
  }
  function renderFMenu(M) {
    const cnt = {}, vb = {}; M.clips.forEach(c => { cnt[c.dg.t] = (cnt[c.dg.t] || 0) + 1; vb[c.dg.t] = c.dg.b; });
    const it = (v, l, n) => `<button class="ui-dd-item" type="button" aria-selected="${clipF === v}" data-v="${esc(v)}" onclick="ttKpi.filter(this.dataset.v)">${esc(l)} <small>${n0(n)}</small></button>`;
    let h = it('all', 'ทั้งหมด', M.clips.length) + '<div class="ui-dd-h">กลุ่ม</div>' + Object.keys(BK).filter(b => b !== 'few').map(b => it('b:' + b, BK[b][0], M.clips.filter(c => c.dg.b === b).length)).join('');
    if (M.BN) h += '<div class="ui-dd-h">ประเภทคลิป</div>' + it('k:lk', 'มีลิงก์สินค้า', M.clips.filter(c => !c.nl).length) + it('k:nl', 'ไม่มีลิงก์สินค้า', M.clips.filter(c => c.nl).length);
    h += '<div class="ui-dd-h">ตามผลประเมิน</div>' + Object.keys(BK).filter(b => b !== 'few').flatMap(b => Object.keys(cnt).filter(t => vb[t] === b).sort((x, y) => cnt[y] - cnt[x]).map(t => it('v:' + t, t, cnt[t]))).join('');
    $('ttkFMenu').innerHTML = h;
    const qi = (v, n) => `<button class="ui-dd-item" type="button" aria-selected="${clipQF === v}" onclick="ttKpi.qfilter('${v}')">${v === 'all' ? 'ทั้งหมด' : Q_L[v]} <small>${n0(n)}</small></button>`;
    const qn = v => M.clips.filter(c => v === 'all' ? 1 : v === 'w' ? /^w/.test(qOf(c)) : qOf(c) === v).length;
    $('ttkQMenu').innerHTML = ['all', 'ok', 'w', 'w1', 'w2', 'w3', 't', 'off'].map(v => qi(v, qn(v))).join('');
    $('ttkQLbl').textContent = clipQF === 'all' ? 'ทั้งหมด' : Q_L[clipQF];
    $('ttkFLbl').textContent = clipF === 'all' ? 'ทั้งหมด' :  clipF === 'k:lk' ? 'มีลิงก์สินค้า' : clipF === 'k:nl' ? 'ไม่มีลิงก์สินค้า' : clipF.startsWith('b:') ? BK[clipF.slice(2)][0] : clipF.slice(2);
  }
  function renderClips(M) {
    renderSum(M); renderFMenu(M);
    const tb = document.querySelector('.topbar'); document.documentElement.style.setProperty('--ttk-top', (tb ? tb.offsetHeight : 0) + 'px');
    const q = clipQ.trim().toLowerCase();
    const sv = (c, k) => k === 'sp' ? c.sp : k === 'pvr' ? PVR(c) : k === 'q' ? Q_RANK[qOf(c)] : k === 'dg' ? (c.dg.cls === 'up' ? 2 : c.dg.cls === 'n' ? 1 : 0) : K[k] ? K[k].v(c) : null;
    const list = M.clips.filter(c => passF(c) && (!q || hay(c).includes(q))).sort((a, b) => clipSort.d * ((sv(a, clipSort.k) ?? -Infinity) - (sv(b, clipSort.k) ?? -Infinity)));
    const ps = pgSize(), pages = Math.max(1, Math.ceil(list.length / ps)); if (clipPage > pages) clipPage = pages;
    const rows = list.slice((clipPage - 1) * ps, clipPage * ps);
    const arrow = k => clipSort.k === k ? (clipSort.d < 0 ? ' ▾' : ' ▴') : '';
    $('ttkClipN').textContent = list.length === M.clips.length ? `${n0(list.length)} คลิป` : `${n0(list.length)} จาก ${n0(M.clips.length)} คลิป`;
    const cl = (k, c, txt) => { if (c.nl && k === 'ctr') return txt; const v = K[k].v(c), b = K[k].v(c.B); return GB(txt, v, b, judge(v, b, K[k].hi)); };
    const pvrCell = c => { const v = PVR(c); if (!c.nl) return `<td>${pc(v, 2)}</td>`; const b = PVR(c.BP); return `<td>${GB(pc(v, 2), v, b, judge(v, b, 1))}</td>`; };
    const bt = k => { const v = x => x ? K[k].f(K[k].v(x)) : '—'; return tip(`baseline ${v(M.CB)}`); };
    const pvt = tip(`เข้าโปรไฟล์ ÷ Impression${M.BN ? ` · baseline (คลิปไม่มีตะกร้า) ${pc(PVR(M.BN), 2)}` : ''}`);
    const head = `<thead><tr><th class="l">ครีเอเตอร์ / คลิป</th><th data-k="sp">ค่า Ads${arrow('sp')}</th><th data-k="hook">Hook rate ${bt('hook')}${arrow('hook')}</th><th data-k="hold">Hold rate ${bt('hold')}${arrow('hold')}</th><th data-k="ctr">CTR ${bt('ctr')}${arrow('ctr')}</th><th data-k="pvr">เข้าโปรไฟล์ ${pvt}${arrow('pvr')}</th><th data-k="pv">Product view${arrow('pv')}</th><th data-k="atc">Assisted ATC${arrow('atc')}</th><th data-k="atcpv">Assist to page view ${tip(`Assisted add to cart ÷ Assisted product page view · baseline ${M.CB ? K.atcpv.f(K.atcpv.v(M.CB)) : '—'}`)}${arrow('atcpv')}</th><th class="l" data-k="q">แนวโน้มคลิป ${tip('สถานะของคลิปตลอดอายุการใช้งาน ดูจากแนวโน้มย้อนหลัง 28 วัน ณ วันสุดท้ายที่คลิปมี Impression')}${arrow('q')}</th><th class="l" data-k="dg">ผลประเมิน${arrow('dg')}</th></tr></thead>`;
    if (!rows.length) { $('ttkClipTbl').innerHTML = head + `<tbody><tr><td class="ttk-empty" colspan="11">${M.clips.length ? 'ไม่มีคลิปที่ตรงกับตัวกรอง / คำค้นหา' : `ไม่มีคลิป ${TAB_NAME[tab]} ในช่วงนี้`}</td></tr></tbody>`; renderPagerHtml('ttkClipPager', 1, 1, 'ttKpiClipGo'); return; }
    $('ttkClipTbl').innerHTML = head + '<tbody>' + rows.map(c => `<tr class="ttk-row${openClip === c.id ? ' is-open' : ''}" data-id="${esc(c.id)}" title="กดเพื่อดูกราฟรายวันของคลิปนี้">
      <td class="l"><div class="ttk-clip">${thumb(c.id)}<div class="ttk-cr">${creator(c)}</div></div></td>
      <td>${n0(c.sp)}</td><td>${cl('hook', c, pc(K.hook.v(c)))}</td><td>${cl('hold', c, pc(K.hold.v(c)))}</td><td>${cl('ctr', c, pc(K.ctr.v(c), 2))}</td>
      ${pvrCell(c)}${c.nl ? '<td><span class="ttk-nc">ไม่มีตะกร้า</span></td><td>—</td><td>—</td>' : `<td>${n0(c.pdp)}</td><td>${n0(c.atc)}</td><td>${c.atc == null ? pc(K.atcpv.v(c)) : cl('atcpv', c, pc(K.atcpv.v(c)))}</td>`}
      ${qCell(c)}<td class="l ttk-dg">${c.dg.b === 'few' ? `<span class="ttk-v n">—</span><small>Impression ไม่ถึง ${n0(MIN_IMP)} ยังไม่ประเมิน</small>` : `<span class="ttk-v ${c.dg.cls}">${esc(c.dg.t)}</span>`}</td></tr>` +
      (openClip === c.id ? `<tr class="ttk-exp"><td colspan="11"><div class="ttk-exp-in" id="ttkExp"><div class="ttk-empty" style="height:330px">กำลังโหลด…</div></div></td></tr>` : '')).join('') + '</tbody>';
    $('ttkClipTbl').querySelectorAll('th[data-k]').forEach(th => th.onclick = () => { const k = th.dataset.k; clipSort = { k, d: clipSort.k === k ? -clipSort.d : -1 }; renderClips(M); });
    $('ttkClipTbl').querySelectorAll('tr.ttk-row').forEach(tr => tr.onclick = () => { openClip = openClip === tr.dataset.id ? null : tr.dataset.id; renderClips(M); });
    renderPagerHtml('ttkClipPager', clipPage, pages, 'ttKpiClipGo');
    if (openClip && rows.some(c => c.id === openClip)) clipTimeline(M, M.clips.find(c => c.id === openClip));
  }

  // ---------- กราฟรายวันของคลิป (กดแถว) ----------
  // ช่วง = ที่เลือกบนแถบบน แต่อย่างน้อย 28 วันย้อนจากวันสุดท้าย (ดูว่าคลิปเริ่มช้ำหรือยัง) · นับเฉพาะ Ads ใน Campaign ของแท็บนี้
  // ตัวเลือกกราฟในแถวคลิป: 4 ตัวแรก = สัญญาณคลิปล้า (เส้นเฉลี่ย 3 วัน + เส้นประเกณฑ์) · ที่เหลือ = รายวัน + เส้นประ baseline
  const CM = {
    hook: ['Hook rate', 1, 1], freq: ['Frequency 7 วัน', 0, 1], cpm: ['CPM', 0, 1], cvr: ['CVR', 1, 1],
    hold: ['Hold rate', 1, 0], ctr: ['CTR', 1, 0], atcpv: ['Assist to page view', 1, 0], pvr: ['อัตราเข้าโปรไฟล์', 1, 0], sp: ['ค่า Ads', 0, 0]
  };
  async function clipDaily(M, c) {
    const to = getDateValue('To'), f0 = getDateValue('From');
    const back = new Date(to); back.setDate(back.getDate() - 27); const b0 = back.toISOString().slice(0, 10);
    const from = f0 < b0 ? f0 : b0, key = [c.id, tab, from, to].join('|');
    if (CLIP_DAY[key]) return { rows: CLIP_DAY[key], from, to };
    const camps = M.camps.map(x => x.id).filter(Boolean);
    const H = { apikey: window.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + authJwt() }, U = window.SUPABASE_URL + '/rest/v1/';
    const ads = !camps.length ? [] : await fetchAllRows(`${U}tiktok_ad_daily?select=stat_date,ad_id,spend,impressions,reach,clicks,video_watched_2s,video_watched_6s,pdp_views,profile_visits&item_id=eq.${encodeURIComponent(c.id)}&campaign_id=in.(${camps.join(',')})&stat_date=gte.${from}&stat_date=lte.${to}&order=stat_date.asc,ad_id.asc`, H);
    const ids = [...new Set(ads.map(r => r.ad_id))];
    const asst = !ids.length ? [] : await fetchAllRows(`${U}tiktok_assisted_daily?select=stat_date,ad_id,assisted_atc,assisted_ppv&level=eq.ad&ad_id=in.(${ids.join(',')})&stat_date=gte.${from}&stat_date=lte.${to}&order=stat_date.asc,ad_id.asc`, H);
    const g = {};
    for (const r of ads) { const d = g[r.stat_date] = g[r.stat_date] || { date: r.stat_date, sp: 0, imp: 0, reach: 0, clk: 0, w2: 0, w6: 0, pdp: 0, pv: 0, atc: null, ppv: null };
      d.sp += +r.spend || 0; d.imp += +r.impressions || 0; d.reach += +r.reach || 0; d.clk += +r.clicks || 0; d.w2 += +r.video_watched_2s || 0; d.w6 += +r.video_watched_6s || 0; d.pdp += +r.pdp_views || 0; d.pv += +r.profile_visits || 0; }
    for (const r of asst) { const d = g[r.stat_date]; if (!d) continue; d.atc = (d.atc || 0) + (+r.assisted_atc || 0); d.ppv = (d.ppv || 0) + (+r.assisted_ppv || 0); }
    const rows = []; for (let t = new Date(from); t <= new Date(to); t.setDate(t.getDate() + 1)) { const k = t.toISOString().slice(0, 10); rows.push(g[k] || { date: k, sp: 0, imp: 0, reach: 0, clk: 0, w2: 0, w6: 0, pdp: 0, pv: 0, atc: null, ppv: null }); }
    CLIP_DAY[key] = rows; return { rows, from, to };
  }
  async function clipTimeline(M, c) {
    const box = () => $('ttkExp'), F = c.ft;
    if (!F && (clipMet === 'freq' || clipMet === 'cvr')) clipMet = 'hook';
    if (c.nl ? ['cvr', 'atcpv', 'ctr'].includes(clipMet) : clipMet === 'pvr') clipMet = 'hook';
    const useF = !!(F && CM[clipMet][2]);
    let res = null;
    if (!useF) { try { res = await clipDaily(M, c); } catch (e) { if (box()) box().innerHTML = `<div class="ttk-empty">โหลดไม่สำเร็จ: ${esc(e.message || e)}</div>`; return; } }
    if (!box() || openClip !== c.id) return;
    const isP = CM[clipMet][1], g = useF ? F.sig[clipMet] : null;
    // สถานะรวม
    const head = !F || (!F.off && !F.of && !F.few) ? '<small style="font-weight:400;color:var(--text3)">ยังไม่มีข้อมูล Reach 7 วันของคลิปนี้</small>'
      : F.off ? `<span class="ttk-v n">${F.few ? 'Impression 3 วันล่าสุดไม่ถึง 1,000' : `หยุดใช้งานแล้ว (วันสุดท้าย ${dTh(F.rows[F.L].date)})`}</span>${F.few ? '' : ` <small style="font-weight:400;color:var(--text2)">ผิดปกติ ${F.n} จาก ${F.of} สัญญาณ ณ วันที่หยุด</small>`}`
      : F.lvl ? `<span class="ttk-v ${F.lvl === 't' ? 'dn' : 'wn'}">${Q_L[qOf(c)]}</span> <small style="font-weight:400;color:var(--text2)">ผิดปกติ ${F.n} จาก ${F.of} สัญญาณ</small>` : `<span class="ttk-v n">ปกติ</span> <small style="font-weight:400;color:var(--text2)">ผิดปกติ ${F.n} จาก ${F.of} สัญญาณ</small>`;
    const pill = k => { const fs = CM[k][2] && F, sg = fs && F.sig[k], st = !fs ? '' : !sg ? '<em class="na">ไม่มีข้อมูล</em>' : sg.hit ? '<em class="hit">ผิดปกติ</em>' : '<em>ปกติ</em>';
      if (CM[k][2] && !F && (k === 'freq' || k === 'cvr')) return '';
      return `<button type="button" aria-pressed="${k === clipMet}" onclick="event.stopPropagation();ttKpi.clipMet('${k}')">${CM[k][0]}${st}</button>`; };
    const note = useF ? (g ? `${CM[clipMet][0]} ${esc(g.txt)} · ${g.hit ? '<b class="hit">ผิดปกติ</b>' : 'ปกติ'}` : clipMet === 'cvr' ? 'CVR ยังไม่มีข้อมูล Assisted เพียงพอ (Assisted page view 3 วัน ≥ 30)' : `${CM[clipMet][0]} ข้อมูลไม่เพียงพอ`) + ` · เส้น = ค่าเฉลี่ย 3 วัน · ${clipMet === 'freq' ? 'เส้นประ = จุดเตือน (ค่ากลางของแท็บ)' : clipMet === 'cpm' ? 'เส้นประ = จุดเตือน (CPM 7 วันก่อน + 15%)' : 'เส้นจุด = จุดสูงสุดของคลิป · ผิดปกติเมื่อต่ำกว่าจุดสูงสุด ≥ 20%'}`
      : `${dTh(res.from)} – ${dTh(res.to)} · ใช้งาน ${n0(res.rows.filter(t => t.sp > 0).length)} วัน · เส้นประ = baseline ${clipMet === 'pvr' ? 'ของคลิปไม่มีตะกร้า' : 'ของแท็บ'} · วันที่ Impression ไม่ถึง 100 ไม่แสดงค่า`;
    box().innerHTML = `<div class="ttk-fat-hd">แนวโน้มคลิป ${head} ${tip('ดู 4 สัญญาณพร้อมกัน (เฉลี่ย 3 วัน ณ วันสุดท้ายที่คลิปมี Impression): Hook rate ต่ำกว่าจุดสูงสุดของคลิปเอง (ใน 28 วันล่าสุด ไม่นับ 3 วันล่าสุด) ≥ 20% · Frequency 7 วัน (Impression 7 วัน ÷ คนที่เห็น 7 วัน ไม่นับคนซ้ำในแต่ละ Ad · คลิปที่ใช้หลาย Ad นับรวมทุก Ad จึงต่ำกว่าจริงเล็กน้อย) สูงกว่าค่ากลางของแท็บ และขึ้น ≥ 15% จาก 7 วันก่อน · CPM ขึ้น ≥ 15% จาก 7 วันก่อน · CVR ต่ำกว่าจุดสูงสุดของคลิปเอง ≥ 20% · ผิดปกติ 1–3 สัญญาณ = เริ่มช้ำ ระดับ 1–3 · ครบ 4 (หรือครบ 3 เมื่อยังไม่มีข้อมูล CVR) = ช้ำแล้ว · เส้นประ = จุดเตือน · กดชื่อตัวชี้วัดเพื่อดูกราฟ')}</div>
      <div class="ttk-hd" style="margin-bottom:6px"><div class="ttk-mets">${(c.nl ? ['hook', 'freq', 'cpm'] : ['hook', 'freq', 'cpm', 'cvr']).map(pill).join('')}<span class="sep"></span>${(c.nl ? ['hold', 'pvr', 'sp'] : ['hold', 'ctr', 'atcpv', 'sp']).map(pill).join('')}</div><div class="ui-legend" id="ttkExpLg"></div></div>
      <div class="chart-wrap" style="height:240px"><canvas id="ttkExpCh"></canvas></div>
      <div class="ttk-exp-note">${note}</div>`;
    box().onclick = e => e.stopPropagation();
    const acc = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#c8a96e', bad = getComputedStyle(document.body).getPropertyValue('--bad').trim() || '#e5484d', bc = isLightTheme() ? '#8a8aa0' : '#70708a';
    const col = g && g.hit ? bad : acc;
    let rows, data, ref, refL, pk = null;
    const sc = v => v == null ? null : isP ? +(v * 100).toFixed(2) : +(+v).toFixed(2);
    if (useF) {
      rows = F.rows; data = F.S[clipMet].map(sc);
      ref = !g ? null : clipMet === 'freq' ? F.bF : clipMet === 'cpm' ? g.prev * 1.15 : null; refL = 'จุดเตือน';
      pk = g && (clipMet === 'hook' || clipMet === 'cvr') ? g.pk : null;
    } else {
      rows = res.rows;
      data = rows.map(t => { if (clipMet === 'sp') return +t.sp.toFixed(2); if ((t.imp || 0) < 100) return null; return sc(clipMet === 'pvr' ? PVR(t) : K[clipMet].v(t)); });
      ref = clipMet === 'sp' ? null : clipMet === 'pvr' ? PVR(c.BP) : K[clipMet].v(c.B); refL = 'baseline';
    }
    const labels = rows.map(r => `${+r.date.slice(8)}/${+r.date.slice(5, 7)}`);
    const lbl = CM[clipMet][0];
    const ds = [{ label: lbl, data, borderColor: col, backgroundColor: col, spanGaps: true }];
    if (pk != null) ds.push({ label: 'จุดสูงสุดของคลิป', data: labels.map(() => sc(pk)), borderColor: acc, backgroundColor: acc, borderDash: [2, 3], borderWidth: 1.2 });
    if (ref != null) ds.push({ label: refL, data: labels.map(() => sc(ref)), borderColor: bc, backgroundColor: bc, borderDash: [5, 4], borderWidth: 1.5 });
    $('ttkExpLg').innerHTML = `<span style="--c:${col}"><i></i>${lbl}</span>${pk != null ? `<span style="--c:${acc}"><i style="background:repeating-linear-gradient(90deg,${acc} 0 2px,transparent 2px 5px)"></i>จุดสูงสุดของคลิป</span>` : ''}${ref != null ? `<span style="--c:${bc}"><i style="background:repeating-linear-gradient(90deg,${bc} 0 4px,transparent 4px 7px)"></i>${refL}</span>` : ''}`;
    const fmt = v => isP ? v + '%' : (+v).toLocaleString('en-US');
    makeChart('ttkExpCh', 'line', labels, ds, { legend: { display: false }, scales: {
        y: { ticks: { color: col, font: { family: 'Sarabun', size: 10 }, maxTicksLimit: 5, callback: fmt }, grid: { color: chartGridColor() }, border: { display: false } } },
      tooltip: { filter: x => pk == null || x.datasetIndex === 0, callbacks: {
        label: x => `${x.dataset.label}: ${x.parsed.y == null ? '—' : isP ? x.parsed.y.toFixed(2) + '%' : x.parsed.y.toLocaleString('en-US', { maximumFractionDigits: 2 })}`,
        footer: items => { const x = items.find(i => i.datasetIndex === 0); if (pk == null || !x || x.parsed.y == null) return ''; const p = sc(pk), d = (x.parsed.y - p) / p * 100; return Math.abs(d) < 0.05 ? 'เท่ากับจุดสูงสุดของคลิป' : `${d < 0 ? 'ลดลง' : 'สูงขึ้น'} ${Math.abs(d).toFixed(1)}% จากจุดสูงสุด (${isP ? p.toFixed(2) + '%' : p})`; } } } });
  }

  let MODEL = null;
  window.addEventListener('resize', () => { const tb = document.querySelector('.topbar'); document.documentElement.style.setProperty('--ttk-top', (tb ? tb.offsetHeight : 0) + 'px'); });
  window.ttKpiClipGo = p => window.ttKpi && window.ttKpi.clipGo(p);   // ชื่อเดียว (ไม่มีจุด) ให้ setPgSize เรียกได้
  async function render(t) {
    if (t) tab = t;
    baseDays = window.ttBaseDays || 90;   // ใช้ช่วง baseline เดียวกันทุก Funnel
    const root = $('ttkpi-root'); if (!root) return;
    css(); baseBar();
    if (!root.dataset.tab || root.dataset.tab !== tab) { root.dataset.tab = tab; clipQ = ''; clipF = 'all'; clipQF = 'all'; openClip = null; skeleton(root); colsMenu(); }
    let d;
    try { d = await load(); } catch (e) { root.innerHTML = `<div class="ttk-empty">โหลดข้อมูลไม่สำเร็จ: ${esc(e.message || e)}</div>`; root.dataset.tab = ''; return; }
    if (!d) return;
    MODEL = model(d);
    renderHero(MODEL); renderKpi(MODEL); renderChart(MODEL); renderCamps(MODEL); renderClips(MODEL);
    if (typeof loadTtHandleMap === 'function' && (typeof TT_HANDLE_MAP === 'undefined' || !TT_HANDLE_MAP)) { try { await loadTtHandleMap(); if (MODEL) renderClips(MODEL); } catch (e) {} }
    if (typeof loadTtaThumbs === 'function') { try { const my = MODEL; await loadTtaThumbs(my.clips.map(c => c.id)); if (MODEL === my) renderClips(MODEL); } catch (e) {} }
  }

  window.ttKpi = {
    render, ddToggle,
    pick(k) { sel = k; if (MODEL) { renderKpi(MODEL); renderChart(MODEL); } },
    setBase(n) { baseDays = window.ttBaseDays = n; document.querySelectorAll('.ui-dd.is-open').forEach(x => x.classList.remove('is-open')); render(); },
    toggleCol(k) { optCols = optCols.includes(k) ? optCols.filter(x => x !== k) : optCols.concat(k); localStorage.setItem('ttkCols', JSON.stringify(optCols)); colsMenu(); if (MODEL) renderCamps(MODEL); },
    clipGo(p) { clipPage = p; if (MODEL) renderClips(MODEL); },
    search(v) { clipQ = v || ''; clipPage = 1; if (MODEL) renderClips(MODEL); },
    qfilter(v, fromCard) { clipQF = fromCard && clipQF === v ? 'all' : v; clipPage = 1; document.querySelectorAll('.ui-dd.is-open').forEach(x => x.classList.remove('is-open')); if (MODEL) renderClips(MODEL); },
    filter(v, fromCard) { clipF = fromCard && clipF === v ? 'all' : v; clipPage = 1; document.querySelectorAll('.ui-dd.is-open').forEach(x => x.classList.remove('is-open')); if (MODEL) renderClips(MODEL); },
    clipMet(k) { clipMet = k; if (MODEL && openClip) { const c = MODEL.clips.find(x => x.id === openClip); if (c) clipTimeline(MODEL, c); } },
    _diagnose: diagnose
  };
})();
