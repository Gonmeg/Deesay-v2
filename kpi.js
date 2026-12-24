// kpi.js (v20261224a) — หน้าตาใหม่: กราฟสะสมเทียบเป้า + คาดการณ์ · ช่องทาง = แถบเทียบเป้าถึงวันนี้ / เป้าเดือน · สินค้า = แถบผลต่างจากเป้า + % ทุกช่องทาง · ตั้งเป้า = เทียบยอดขายจริงเดือนก่อนทุกช่อง · คำทางการ (ต่ำกว่าเป้า / สูงกว่าเป้า) · สูตรเป้าและคาดการณ์ไม่เปลี่ยน
// kpi.js (v20261214a) — แต่ละช่องทางนับถึงวันล่าสุดที่ข้อมูลของตัวเองมี (เดิมตัดทุกช่องทางที่วันที่ช่องทางช้าสุดมี เช่น ไฟล์ Facebook มาช้า = ทั้งหน้าค้าง) · YEST = วันล่าสุดที่มีข้อมูล (data_to) · FULL = วันที่ครบทุกช่องทาง · บอกช่องทางที่ข้อมูลยังไม่ถึงบนแถบบน + การ์ด · กราฟวันที่ยังไม่ครบทุกช่องทางเป็นสีจาง
// kpi.js (v20261207a) — คาดการณ์สิ้นเดือน = ทำได้ + ยอดเฉลี่ยของวันที่เหลือใน 3 เดือนก่อน (dom_hist จาก kpi_page) · สินค้าแบ่งตามสัดส่วนยอด 3 เดือนก่อน · Modern Trade ยังไม่มียอดเดือนนี้ = ไม่นับใน "ควรได้ถึงวันนี้" + คาดการณ์ = เฉลี่ยทั้งเดือน 3 เดือนก่อน
// kpi.js (v20261125a) — คิดรวมทุกช่องทาง ไม่แยกออนไลน์ / ตัวแทน / MT แล้ว (เมฆขอ): การ์ด · กราฟ · ตารางช่องทาง · ตารางสินค้า ใช้สูตรเดียวกันทุกช่องทาง · การ์ดสรุป 4 ใบไม่ซ้ำกัน (ยอดขาย · เทียบเป้าถึงวันนี้ · คาดการณ์ · ต้องได้วันละ) · ⓘ สั้นลง
// kpi.js (v20261120a) — ตารางสินค้า: คำอธิบายตอนชี้ที่ช่องเหลือบรรทัดเดียว (คาดการณ์สิ้นเดือน)
// kpi.js (v20261118a) — ตารางสินค้า: ป้าย % = ทำได้ ÷ เป้าทั้งเดือน (เดิม = เทียบกับที่ควรได้ถึงวันนี้ ดูแล้วงง) · สียังบอกว่าเร็ว / ช้ากว่าที่ควรได้ถึงวันนี้
// kpi.js (v20261111a) — แสดงสินค้าเลิกผลิตที่ยังมียอดขายเป็นค่าเริ่ม (ติ๊กออกเพื่อซ่อน) · ซ่อนอยู่ = การ์ดบอกยอดเลิกผลิตที่ไม่ได้นับ
// kpi.js (v20261103e) — การ์ดเดือนปัจจุบัน: การ์ดละ 1 คำถาม (ทำได้ถึงวันนี้ · คาดการณ์สิ้นเดือน · ต้องได้วันละ) สูตรย้ายเข้า ⓘ
// kpi.js (v20261103d) — สถานะเดือนย้ายไปแถบบนข้างชื่อหน้า (แบบหน้าแรก)
// kpi.js (v20261103c) — กราฟค่าเริ่มเป็น "รายวัน" (แท่งเขียว / แดงเทียบเป้าต่อวัน + เส้นประเป้าต่อวัน) สลับเป็น "สะสม" ได้ · สรุปสั้นเหนือกราฟ
// kpi.js (v20261103b) — ตารางสินค้า × ช่องทาง: ช่องละ 2 บรรทัด (% ป้ายสีตัวใหญ่ + ทำได้ / เป้า) ไม่มีแถบ · ปุ่มเรียง "ขาดเป้ามากสุดก่อน"
// kpi.js (v20261103a) — ป้ายสถานะ / นำ-ช้า / ผลต่าง เป็น ui-chip แบบเดียวกับทุกหน้า (หน้าตาแบบ C · กล่อง / แถบตัวเลขใช้ชิ้นส่วนของหน้าแรกอยู่แล้ว)
// kpi.js (v20261030b) — สถานะเหลือ 2 สี (เขียว ≥100% · แดง <100%) ตัดช่วง "ตามเป้า / เกือบถึง" ออก
// kpi.js (v20261030a) — การ์ดสรุปเดือนปัจจุบัน: ป้าย "ทุกช่องทาง" / "ออนไลน์" ชัดขึ้น · บอกว่าเทียบเป้าไหน · คำอธิบาย ⓘ ภาษาง่ายขึ้น
// kpi.js (v20261027a) — ชื่อหน้าไม่ซ้ำในหน้า · ปุ่มติดตามผล / ตั้งเป้า อยู่แถบบน
// kpi.js (v20261021a) — วาดลงกล่อง #kpPaneMain (หน้า KPI มีแท็บ: เป้าสินค้า × ช่องทาง / TikTok GMV)
// kpi.js (v20261013b) — หน้า "เป้าหมาย KPI" · โหลดครั้งแรกที่กดเมนู
// เป้ารายเดือน ต่อสินค้า (parent) ต่อช่องทาง · กรอกเป็นชิ้น → เป้าเงิน = ชิ้น × ราคาเฉลี่ยต่อชิ้นจริง 3 เดือนก่อนเดือนเป้า (ล็อกเมื่อเดือนจบ: kpi_price_lock)
// ที่มา: RPC kpi_page(p_month) — ยอดจริงจาก mv_sku_daily (แหล่งเดียวกับเจาะสินค้า / แนวโน้มสินค้า) นับถึงเมื่อวาน · บันทึก: RPC kpi_set_targets (ตรวจสิทธิ์ + เก็บประวัติ)
// สิทธิ์แก้ = ผู้ดูแลระบบ + คนที่ติ๊ก "แก้เป้า KPI" ใน Admin · เดือนที่จบแล้วแก้ได้เฉพาะผู้ดูแลระบบ
(function () {
  'use strict';
  const CH = ['Facebook', 'TikTok', 'Shopee', 'Lazada', 'ตัวแทน', 'Modern Trade'];
  const ONLINE = ['Facebook', 'TikTok', 'Shopee', 'Lazada'];
  const isLumpy = c => c === 'ตัวแทน' || c === 'Modern Trade';   // ยอดเข้าเป็นก้อน / รายเดือน → นับวันที่ผ่านไปตามปฏิทิน (ไม่ใช้วันที่ข้อมูลล่าสุด · ไม่ปรับเศษวัน)
  const isBulk = c => false;   // (2026-11-25) คิดรวมทุกช่องทาง ไม่แยกออนไลน์ / ออฟไลน์ — ทุกช่องทางเทียบเป้าถึงวันนี้ + คาดการณ์แบบเดียวกัน
  const CHC = { Facebook: '--ch-facebook', TikTok: '--ch-tiktok', Shopee: '--ch-shopee', Lazada: '--ch-lazada', 'ตัวแทน': '--ch-dealer', 'Modern Trade': '--ch-mt' };
  const MIN_M = '2026-01';
  const MS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const ML = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  let TODAY = null, YEST = null, FULL = null, CUR = null, YEST_REAL = null, DATA_LAST = {};   // มาจากเซิร์ฟเวอร์ (เวลาไทย) · (2026-10-13) YEST = วันตัดยอดที่ข้อมูลครบทุกช่องทางหลัก

  const fmt = v => Math.round(+v || 0).toLocaleString('en-US');
  const money = v => (Math.round(v) < 0 ? '−' : '') + fmt(Math.abs(v));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const css = n => getComputedStyle(document.body).getPropertyValue(n).trim();
  const $ = id => document.getElementById(id);
  const onPage = () => typeof currentPage !== 'undefined' && currentPage === 'kpi';

  const mAdd = (mo, n) => { const [y, m] = mo.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  const dim = mo => { const [y, m] = mo.split('-').map(Number); return new Date(y, m, 0).getDate(); };
  const mLong = mo => ML[+mo.slice(5) - 1] + ' ' + (+mo.slice(0, 4) + 543);
  const mShort = mo => MS[+mo.slice(5) - 1];
  const dShort = iso => +iso.slice(8) + ' ' + MS[+iso.slice(5, 7) - 1];
  const dLong = iso => dShort(iso) + ' ' + (+iso.slice(0, 4) + 543);
  const state3 = mo => mo < CUR ? 'past' : mo === CUR ? 'cur' : 'future';
  const lastComplete = mo => { const a = mAdd(mo, -1), b = mAdd(CUR, -1); return a < b ? a : b; };
  const prev3 = mo => [mAdd(mo, -3), mAdd(mo, -2), mAdd(mo, -1)];

  /* ───── ข้อมูล (ชุดละเดือน จาก kpi_page) ───── */
  const CACHE = {};                              // CACHE[เดือน] = { A, DL, P, T, LOCK, HIST, me, at }
  let A = {}, DL = {}, HD = {}, P = {}, T = {}, LOCK = {}, HIST = [], ME = { can_edit: false, is_admin: false };
  function build(mo, d) {
    const a = {}, put = (m, s, c, q, r) => { ((a[m] ||= {})[s] ||= {})[c] = [+q, +r]; };
    (d.monthly || []).forEach(x => put(x[2], x[0], x[1], x[3], x[4]));
    const dl = {}; (d.daily || []).forEach(x => { (dl[x[0]] ||= {})[x[1]] = [+x[2], +x[3]]; });
    CH.forEach(c => {   // ปัดเศษรายวันให้รวมเท่ายอดเดือนพอดี (กราฟ = การ์ด)
      let mq = 0, mr = 0; Object.keys(a[mo] || {}).forEach(s => { const v = (a[mo][s] || {})[c]; if (v) { mq += v[0]; mr += v[1]; } });
      const days = Object.keys(dl[c] || {}).sort(); if (!days.length) return;
      let dq = 0, dr = 0; days.forEach(x => { dq += dl[c][x][0]; dr += dl[c][x][1]; });
      const last = dl[c][days[days.length - 1]]; last[0] += mq - dq; last[1] += mr - dr;
    });
    const p = {}; (d.products || []).forEach(x => { p[x[0]] = { sku: x[0], name: x[1] || x[0], status: x[2] || '', rsp: +x[3] || 0 }; });
    const t = {}; (d.targets || []).forEach(x => { ((t[x[0]] ||= {})[x[1]] ||= {})[x[2]] = +x[3]; });
    const lock = {}; (d.locks || []).forEach(x => { lock[x[0] + '|' + x[1]] = { v: +x[2], src: x[3] }; });
    const hist = (d.history || []).map(x => ({ ts: new Date(x[0]), who: x[1] || '', how: x[2] || '', mo, s: x[3], c: x[4], old: x[5], nu: x[6] }));
    const hd = {}; (d.dom_hist || []).forEach(x => { (hd[x[0]] ||= {})[+x[1]] = +x[2]; });   // (2026-12-07) ยอดเฉลี่ยต่อวันที่ของเดือน 3 เดือนก่อน
    return { A: a, DL: dl, HD: hd, P: p, T: t, LOCK: lock, HIST: hist, me: d.me || {}, at: Date.now() };
  }
  function use(mo) { const c = CACHE[mo]; A = c.A; DL = c.DL; HD = c.HD || {}; P = c.P; T = c.T; LOCK = c.LOCK; HIST = c.HIST; ME = c.me; }
  async function load(mo, force) {   // mo ว่าง = เดือนปัจจุบัน (เวลาไทยจากเซิร์ฟเวอร์)
    if (mo && !force && CACHE[mo] && Date.now() - CACHE[mo].at < 5 * 60 * 1000) { use(mo); return mo; }
    const n = new Date(), here = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-01';
    const d = await Auth.rpc('kpi_page', { p_month: mo ? mo + '-01' : here });
    TODAY = d.today; FULL = d.yest; YEST = d.data_to || d.yest; CUR = d.cur; mo = d.month; YEST_REAL = d.yest_real || d.yest; DATA_LAST = d.data_last || {};
    CACHE[mo] = build(mo, d); use(mo); return mo;
  }

  const act = (mo, s, c) => ((A[mo] || {})[s] || {})[c] || [0, 0];
  const isGift = s => !P[s] || P[s].status === 'GWP' || !(P[s].rsp > 0);
  const nameOf = s => P[s] ? P[s].name : s;
  // (2026-12-14) ช่องทางออนไลน์ที่ข้อมูลยังไม่ถึงวันล่าสุด → บอกบนหน้า
  const behind = K => K.st !== 'cur' ? [] : ONLINE.filter(c => (!S.F || S.F === c) && K.last[c] && K.last[c] < YEST);
  const upTo = K => S.F && !isLumpy(S.F) && K.last && K.last[S.F] ? K.last[S.F] : YEST;   // เลือกช่องทางเดียว = วันล่าสุดของช่องทางนั้น
  const behind2 = K => behind(K).filter(c => !S.F);
  const behindTxt = K => behind2(K).map(c => `${c} ถึง ${dShort(K.last[c])}`).join(' · ');
  const lastData = (mo, c) => { const days = Object.keys(DL[c] || {}).filter(d => d.startsWith(mo) && d <= YEST).sort(); return days.length ? days[days.length - 1] : null; };

  /* ราคาเฉลี่ยต่อชิ้น = 3 เดือนก่อนเดือนเป้า ในช่องทางนั้น → ไม่เคยขายในช่องนี้: เฉลี่ยช่องทางออนไลน์ → ไม่เคยขายเลย: RSP · เดือนที่จบแล้วใช้ราคาที่ล็อกไว้ */
  const PRICE = {};
  function price(mo, s, c) {
    const lk = mo === S.mo ? LOCK[s + '|' + c] : null;
    if (lk) return { v: lk.v, src: lk.src, ms: prev3(mo), locked: true };
    const k = mo + '|' + s + '|' + c + '|' + (CACHE[mo] ? CACHE[mo].at : 0); if (PRICE[k]) return PRICE[k];
    const ms = prev3(mo); let q = 0, r = 0, out;
    ms.forEach(m => { const v = act(m, s, c); if (v[0] > 0) { q += v[0]; r += v[1]; } });
    if (q > 0 && r > 0) out = { v: r / q, src: 'ch' };
    else {
      let q2 = 0, r2 = 0; ms.forEach(m => ONLINE.forEach(cc => { const v = act(m, s, cc); if (v[0] > 0) { q2 += v[0]; r2 += v[1]; } }));
      out = q2 > 0 && r2 > 0 ? { v: r2 / q2, src: 'online' } : { v: P[s] ? P[s].rsp : 0, src: 'rsp' };
    }
    out.ms = ms; return (PRICE[k] = out);
  }
  const priceNote = p => (p.src === 'ch' ? `ราคาเฉลี่ยจริง ${mShort(p.ms[0])}–${mShort(p.ms[2])} ในช่องทางนี้`
    : p.src === 'online' ? `ยังไม่เคยขายในช่องทางนี้ ใช้ราคาเฉลี่ยช่องทางออนไลน์ ${mShort(p.ms[0])}–${mShort(p.ms[2])}` : 'ยังไม่เคยขาย ใช้ราคาขายปลีก (RSP) ในหน้า Admin') + (p.locked ? ' · ล็อกแล้ว' : '');

  const nice = v => v < 1 ? 0 : v < 20 ? Math.round(v) : v < 200 ? Math.round(v / 5) * 5 : v < 2000 ? Math.round(v / 10) * 10 : Math.round(v / 50) * 50;
  const tq = (mo, s, c) => { const v = ((T[mo] || {})[s] || {})[c]; return v == null ? null : v; };
  const hasT = (mo, s) => !!(T[mo] && T[mo][s] && Object.keys(T[mo][s]).length);

  /* ───── สถานะหน้า ───── */
  const S = { mo: null, F: '', unit: 'rev', mode: 'track', sort: { k: 'gap', d: 1 }, page: 1, per: 25, q: '', st: '', showDisc: true, cv: 'cum', noOpen: false };   // (2026-11-11) ค่าเริ่ม = แสดงสินค้าเลิกผลิตที่ยังมียอดขาย (ยังขายของที่เหลือ ~1.6 ล้าน / เดือน) · ติ๊กออกเพื่อซ่อนได้   // cv = มุมมองกราฟ: cum สะสม (ค่าเริ่ม) / day รายวัน · เรียงสินค้าค่าเริ่ม = ต่ำกว่าเป้ามากสุดก่อน
  const ADDED = {}, UNDO = [];
  let saveMsg = '', histPage = 1;
  const canEdit = mo => !!ME.can_edit && (mo >= CUR || !!ME.is_admin);
  const myName = () => (window.Auth && Auth.perm && (Auth.perm.name || Auth.perm.email)) || 'คุณ';

  function soldRecently(mo, s) { return [...prev3(mo), mo].some(m => CH.some(c => act(m, s, c)[0] > 0)); }
  function rowSkus(mo) {
    return Object.keys(P).filter(s => !isGift(s) && (hasT(mo, s) || (ADDED[mo] && ADDED[mo].has(s)) ||
      (soldRecently(mo, s) && (['Existing', 'NPD'].includes(P[s].status) || S.showDisc || S.mode !== 'edit'))));
  }
  const rev3 = (mo, s) => prev3(mo).reduce((a, m) => a + CH.reduce((b, c) => b + act(m, s, c)[1], 0), 0);

  function ctx(mo) {
    const st = state3(mo), n = dim(mo), el = {}, last = {}, partial = {}, now = st === 'cur' ? (YEST && YEST.startsWith(mo) ? +YEST.slice(8) : 0) : st === 'past' ? n : 0;   // ต้นเดือนที่ยังไม่มีวันไหนครบ = 0
    CH.forEach(c => {
      if (st !== 'cur') { el[c] = st === 'past' ? n : 0; return; }
      const L = lastData(mo, c); last[c] = L; el[c] = isLumpy(c) ? now : (L ? +L.slice(8) : now);
      // (2026-10-13) วันล่าสุดยอดเข้ามาไม่ถึงครึ่งของวันปกติ (มัธยฐาน 7 วันก่อนหน้า) = ไฟล์/ข้อมูลวันนั้นยังไม่ครบ
      //   → นับวันนั้นเป็นเศษวันตามสัดส่วนที่เข้ามา ทั้ง "ควรได้ถึงวันนี้" และ "คาดการณ์" จะได้ไม่ดูช้ากว่าเป้าเกินจริง
      if (L && !isLumpy(c)) {
        const prev = Object.keys(DL[c] || {}).filter(d => d < L).sort().slice(-7).map(d => DL[c][d][1]).sort((x, y) => x - y);
        const med = prev.length >= 3 ? prev[Math.floor(prev.length / 2)] : 0, v = (DL[c][L] || [0, 0])[1];
        if (med > 0 && v < med * 0.5) { const f = Math.max(0, v / med); el[c] = +L.slice(8) - 1 + f; partial[c] = { d: L, f, v, med }; }
      }
    });
    // (2026-12-07) คาดการณ์: ยอดที่น่าจะได้ในวันที่เหลือ = ผลรวมยอดเฉลี่ยวันที่เดียวกันของ 3 เดือนก่อน (หักส่วนของวันล่าสุดที่เข้ามาแล้ว)
    //   Modern Trade ยอดมาเป็นก้อนหลังจบเดือน: ยังไม่มียอดเดือนนี้ = คาดการณ์ทั้งเดือนจากเฉลี่ย 3 เดือนก่อน และไม่นับใน "ควรได้ถึงวันนี้"
    const rest = {}, exOff = {}, b3 = {};
    if (st === 'cur') CH.forEach(c => {
      const H = HD[c]; if (!H || !Object.keys(H).length) return;
      if (isMonthly(c) && !last[c]) { exOff[c] = true; rest[c] = Object.values(H).reduce((a, v) => a + v, 0); }
      else { const e = el[c], w = Math.floor(e), fr = e - w; let r = 0; for (let d = w + 1; d <= n; d++) r += H[d] || 0; rest[c] = Math.max(0, r - fr * (H[w + 1] || 0)); }
      b3[c] = chP3(mo, c)[1];
    });
    return { mo, st, n, el, last, now, partial, rest, exOff, b3 };
  }
  const isMonthly = c => c === 'Modern Trade';
  // ยอด 3 เดือนก่อน [ชิ้น, บาท] — ใช้แบ่ง "วันที่เหลือ" ของช่องทางให้แต่ละสินค้าตามสัดส่วน
  const p3 = (mo, s, c) => prev3(mo).reduce((a, m) => { const v = act(m, s, c); return [a[0] + v[0], a[1] + v[1]]; }, [0, 0]);
  const chP3 = (mo, c, skip) => prev3(mo).reduce((a, m) => { Object.keys(A[m] || {}).forEach(s => { if (skip && skip.has(s)) return; const v = act(m, s, c); a[0] += v[0]; a[1] += v[1]; }); return a; }, [0, 0]);
  function cell(mo, s, c) { const [aq, ar] = act(mo, s, c), t = tq(mo, s, c), p = price(mo, s, c), [q3, r3] = p3(mo, s, c); return { aq, ar, tq: t, tr: t == null ? null : Math.round(t * p.v), p, q3, r3 }; }

  // รวมหลายช่องทาง: a ทำได้ · t เป้า · ex ควรได้ถึงวันนี้ (ออนไลน์) · pj คาดการณ์ (ออนไลน์) · ot/oa เป้า/ทำได้ ออนไลน์ · rate ต่อวัน
  function agg(K, cells, u) {
    let a = 0, t = 0, has = false, ex = 0, pj = 0, ot = 0, oa = 0, rate = 0;
    cells.forEach(({ c, x }) => {
      const av = u === 'rev' ? x.ar : x.aq, tv = u === 'rev' ? x.tr : x.tq;
      a += av; if (tv != null) { t += tv; has = true; }
      if (K.st === 'cur') {   // (2026-11-25) ทุกช่องทาง
        const e = K.el[c]; oa += av;
        if (tv != null) { ot += tv; if (!K.exOff[c]) ex += tv * e / K.n; }
        const rs = K.rest[c];
        if (rs != null && K.b3[c] > 0 && (x.r3 > 0 || isMonthly(c))) pj += av + rs * ((u === 'rev' ? x.r3 : x.q3) || 0) / K.b3[c];   // (2026-12-07) ทำได้ + วันที่เหลือ (เฉลี่ย 3 เดือนก่อน)
        else if (e > 0) pj += av / e * K.n;
        if (e > 0) rate += av / e;
      }
    });
    return { a, t: has ? t : null, ex, pj, ot, oa, rate, online: cells.some(x => !isBulk(x.c)) };
  }
  function tot(K, chs, u) {
    const cells = chs.map(c => {
      let aq = 0, ar = 0; Object.keys(A[K.mo] || {}).forEach(s => { const v = act(K.mo, s, c); aq += v[0]; ar += v[1]; });
      let q = 0, r = 0, has = false;
      Object.keys(T[K.mo] || {}).forEach(s => { const t = tq(K.mo, s, c); if (t != null) { has = true; q += t; r += Math.round(t * price(K.mo, s, c).v); } });
      const [q3, r3] = chP3(K.mo, c);
      return { c, x: { aq, ar, tq: has ? q : null, tr: has ? r : null, q3, r3 } };
    });
    return agg(K, cells, u);
  }
  const T_INFO = `<b>เป้าเดือน</b> = จำนวนชิ้นที่ตั้ง × ราคาเฉลี่ยต่อชิ้นจริง 3 เดือนก่อน (ในช่องทางนั้น) · ราคาล็อกเมื่อเดือนจบ`;
  const oU = u => u === 'rev' ? 'qty' : 'rev';
  const info = (id, html) => `<span class="ads-info-wrap" style="position:relative;display:inline-block;"><span class="hm-info" onclick="event.stopPropagation();toggleFbeInfo('${id}')" aria-label="ดูคำอธิบายเพิ่มเติม">ⓘ</span><div id="${id}" class="ads-info-popover hm-info-pop" style="display:none;" onclick="event.stopPropagation()">${html}</div></span>`;
  const dot = c => `<span class="ui-chdot${c === 'TikTok' ? ' ui-tt' : ''}" style="--c:var(${CHC[c]});"></span>`;
  const fmU = u => u === 'rev' ? money : v => fmt(v);

  /* ───── วาดทั้งหน้า ───── */
  function render() {
    if (!S.mo || !CACHE[S.mo] || !$('kpHead')) return;
    const sel = $('filterChannel'); S.F = sel && CH.includes(sel.value) ? sel.value : '';
    const K = ctx(S.mo);
    if (S.mode === 'edit' && !ME.can_edit) S.mode = 'track';
    renderTopbar();
    renderHead(K);
    renderNote(K);
    renderCards(K);
    if (S.mode === 'edit') renderEdit(K); else renderTrack(K);
    if (window.UI) UI.fit();
  }
  // (2026-10-07) ตัวเลือกเดือนแบบ Shopee ที่แถบบน (ปุ่มเดียว → ช่วงลัด + ตารางเดือน) — ตัวช่วยกลาง drpMonths อยู่ใน dashboard.html
  const PRESET_NAME = { m0: 'เดือนนี้', m1: 'เดือนที่แล้ว', n1: 'เดือนหน้า' };
  function renderTopbar() {
    if (!CUR || !S.mo) return;
    let hit = null;
    document.querySelectorAll('#kpMonthPresets [data-p]').forEach(b => { const on = presetMonth(b.dataset.p) === S.mo; if (on) hit = b.dataset.p; b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    const lab = $('kpMonthLabel'); if (lab) lab.textContent = (hit ? PRESET_NAME[hit] + ' · ' : '') + mLong(S.mo);
    if (typeof drpMonths === 'function') drpMonths('kpMonthGrid', { min: MIN_M, max: mAdd(CUR, 3), pick: 'kpPickMonth', sel: S.mo });
  }
  window.kpDrpOpen = () => renderTopbar();
  window.kpPickMonth = m => { if (typeof drpClose === 'function') drpClose('kpDrp'); goMonth(m); };
  const presetMonth = p => p === 'm0' ? CUR : p === 'm1' ? mAdd(CUR, -1) : mAdd(CUR, 1);
  function renderHead(K) {
    const bh = behindTxt(K);
    const cutTip = `ยอดขายนับถึงวันล่าสุดที่แต่ละช่องทางมีข้อมูล (ล่าสุด ${dLong(YEST)})` + (bh ? `<br>ยังไม่ถึง: ${bh} · การเทียบเป้าคิดถึงวันที่แต่ละช่องทางมี จึงยังเทียบกันได้` : '') + `<br><b>รวม</b> ${S.F ? esc(S.F) : 'ทุกช่องทาง'} · <b>ไม่รวม</b> ยอดของวันนี้`;
    const sub = K.st === 'cur' ? `ผ่านไป ${K.now} จาก ${K.n} วัน · นับยอดถึง ${dLong(upTo(K))}${bh ? ` · ${bh}` : ''} ${info('kp-i-cut', cutTip)}`
      : K.st === 'past' ? 'จบเดือนแล้ว · ผลสุดท้าย' : 'เดือนนี้ยังไม่เริ่ม · ใช้ตั้งเป้าล่วงหน้า';
    const lock = K.st === 'past' ? `<span class="ui-badge" data-tip="เดือนที่จบแล้วแก้เป้าได้เฉพาะผู้ดูแลระบบ"><i class="ui-ic ic-lock"></i> ล็อกแล้ว</span>` : '';
    const modeBtns = !ME.can_edit ? '' : `<div class="ui-presets" id="kpMode" role="group" aria-label="โหมดของหน้า">
        <button type="button" data-m="track" aria-pressed="${S.mode === 'track'}"><i class="ui-ic ic-chart"></i> ติดตามผล</button>
        <button type="button" data-m="edit" aria-pressed="${S.mode === 'edit'}"><i class="ui-ic ic-edit"></i> ตั้งเป้า</button></div>`;
    const unitBtns_unused = `<div class="ui-presets" role="group" aria-label="หน่วย">
        <button type="button" data-u="rev" aria-pressed="${S.unit === 'rev'}">ยอดขาย (บาท)</button>
        <button type="button" data-u="qty" aria-pressed="${S.unit === 'qty'}">จำนวนชิ้น</button></div>`;
    // (2026-10-27) ชื่อหน้า + เดือน อยู่แถบบนแล้ว (ไม่ซ้ำในหน้า) · ปุ่มติดตามผล / ตั้งเป้า ย้ายไปแถบบน (#kpModeSlot) เพราะเปลี่ยนทั้งหน้า
    const slot = document.getElementById('kpModeSlot');
    if (slot) slot.innerHTML = modeBtns;
    // (2026-11-03) สถานะเดือน (จบเดือนแล้ว / ผ่านไปกี่วัน / ยังไม่เริ่ม) ย้ายไปแถบบนข้างชื่อหน้า แบบหน้าแรก — ไม่ทำบรรทัดแยกในหน้า
    const ps = document.getElementById('pageSub');
    // แถบบนที่แคบ: เดือนปัจจุบันใช้ข้อความสั้น (รายละเอียดอยู่ใน ⓘ เดิม)
    const subTop = K.st === 'cur' ? `ผ่านไป ${K.now} / ${K.n} วัน · ยอดถึง ${dShort(upTo(K))}${bh ? ` <span class="ui-badge warn">${bh}</span>` : ''} ${info('kp-i-cut', cutTip)}` : sub;
    if (ps && onPage()) { ps.innerHTML = `· ${subTop}${lock ? ' ' + lock : ''}`; $('kpHead').innerHTML = slot ? '' : `<div class="kp-head-r">${modeBtns}</div>`; $('kpHead').style.display = slot ? 'none' : ''; }
    else $('kpHead').innerHTML = `<div><p style="margin:0;">${sub}${lock ? ' ' + lock : ''}</p></div>${slot ? '' : `<div class="kp-head-r">${modeBtns}</div>`}`;
  }
  function renderNote(K) {
    let h = '';
    if (K.st === 'cur' && S.mode === 'track') {
      // (2026-10-19) ช่องทางไหนมีถึงวันไหน → Data Guard ที่ปุ่มสถานะข้างชื่อหน้า (ที่เดียว) ไม่ทำแถบในหน้า
      const part = ONLINE.filter(c => (!S.F || S.F === c) && K.partial[c]);
      // (2026-10-15) แจ้งที่ปุ่มสถานะข้อมูลข้างชื่อหน้า แทนแถบในหน้า (ในตารางยังมีป้าย "เข้า xx%" ตรงช่องทางนั้น)
      if (window.pageNote) window.pageNote('kpi', 'partial', part.length ? 'warn' : null,
        part.map(c => `ยอด ${c} ของ ${dShort(K.partial[c].d)} ยังเข้าไม่ครบ`).join(' · '), '');
    }
    $('kpNote').innerHTML = h;
  }

  /* ───── หน้าตาแบบใหม่ (2026-12-24) — ชุดเดียวกับหน้าภาพรวมยอดขาย ─────
     ติดตามผล: กราฟสะสมเทียบเป้า + คาดการณ์ → ช่องทาง (แถบเทียบเป้าถึงวันนี้ / เป้าเดือน) → สินค้า (ผลต่างจากเป้า + % ทุกช่องทาง)
     สูตรเป้า / ควรได้ / คาดการณ์ ไม่เปลี่ยน */
  const mtWait = (K, c) => !!K.exOff[c];                                  // Modern Trade ที่ห้างยังไม่ส่งยอดเดือนนี้
  const paceR = (K, g) => K.st === 'cur' ? (g.ex > 0 ? g.a / g.ex : null) : K.st === 'past' ? (g.t > 0 ? g.a / g.t : null) : null;   // เทียบเป้าถึงวันนี้ · เดือนที่จบ = เทียบเป้าเดือน
  const gapOf = (K, g) => g.t == null ? null : K.st === 'cur' ? (g.ex > 0 ? g.oa - g.ex : null) : g.a - g.t;
  const sgn = (v, fm) => Math.round(v) === 0 ? '0' : (v > 0 ? '+' : '−') + fm(Math.abs(v));
  const pTxt = r => r >= 10 ? 'เกิน 999%' : (Math.max(0, r) * 100).toFixed(r > 0 && r < .01 ? 1 : 0) + '%';
  const rChip = r => r == null ? '<span class="ui-muted">—</span>' : `<span class="ui-chip ${r >= 1 ? 'up' : 'dn'}">${(r * 100).toFixed(1)}%</span>`;
  const chLbl = c => c === 'Modern Trade' ? 'MT' : esc(c);
  const stat = (l, v, d, i) => `<div><span class="kp2-lb">${l}${i || ''}</span><b>${v}</b><span class="kp2-s">${d || '&nbsp;'}</span></div>`;
  const kv = (l, v, cls) => `<div class="kp2-kv"><span>${l}</span><b${cls ? ` class="${cls}"` : ''}>${v}</b></div>`;
  const prodHit = (K, chs) => { const r = rowSkus(S.mo).map(s => paceR(K, agg(K, chs.map(c => ({ c, x: cell(S.mo, s, c) })).filter(z => !mtWait(K, z.c)), 'rev'))).filter(x => x != null); return `${r.filter(x => x >= 1).length} / ${r.length}`; };

  // แถบตัวเลขบนสุด: โหมดตั้งเป้า / เดือนที่ยังไม่เริ่ม
  function renderCards(K) {
    const box = $('kpCards'), on = S.mode === 'edit' || K.st === 'future';
    box.style.display = on ? '' : 'none'; if (!on) { box.innerHTML = ''; return; }
    const chs = S.F ? [S.F] : CH, R = tot(K, chs, 'rev'), lc = lastComplete(S.mo), lcR = lcRows(chs, 'rev'), rows = rowSkus(S.mo);
    const nT = rows.filter(s => chs.some(c => tq(S.mo, s, c) != null)).length, nC = rows.reduce((a, s) => a + chs.filter(c => tq(S.mo, s, c) != null).length, 0);
    box.innerHTML = `<div class="kp2-n is-top">
      ${stat(`เป้ายอดขาย ${mShort(S.mo)} `, R.t != null ? money(R.t) : '—', R.t != null ? 'คำนวณจากจำนวนชิ้น × ราคาเฉลี่ย' : 'ยังไม่ได้ตั้งเป้า', info('kp-i-tr', T_INFO))}
      ${stat(`เทียบยอดขายจริง ${mShort(lc)} `, R.t != null && lcR > 0 ? vsTxt(R.t, lcR) : '—', `${mShort(lc)} ${money(lcR)} (${lcName()})`, info('kp-i-vs', `<b>รวม</b> ยอดขายจริง ${mShort(lc)} เฉพาะ${lcName()}${S.F ? ' ในช่องทางนี้' : ' ทุกช่องทาง'}<br><b>ไม่รวม</b> สินค้าอื่น ของแถม และยกเลิก / คืน`))}
      ${stat('เป้าเฉลี่ยต่อวัน ', R.t != null ? money(R.t / K.n) : '—', `${K.n} วัน`, info('kp-i-day', 'เป้าเดือน ÷ จำนวนวันในเดือน'))}
      ${stat(`<span class="kp-saved" id="kpSaved">${saveMsg}</span>ตั้งเป้าแล้ว `, `${fmt(nT)} สินค้า`, `${fmt(nC)} ช่อง (สินค้า × ช่องทาง)`, info('kp-i-n', 'จำนวนสินค้าและจำนวนช่องที่ใส่เป้าของเดือนนี้'))}</div>`;
  }
  // ยอดขายจริงเดือนอ้างอิงของสินค้าที่ตั้งเป้าเดือนนี้ = เทียบสินค้าเดียวกัน (ยังไม่ได้ตั้งเป้าเลย = ทุกสินค้าในตาราง)
  const lcSkus = () => { const all = rowSkus(S.mo), t = all.filter(s => hasT(S.mo, s)); return t.length ? t : all; };
  const lcName = () => rowSkus(S.mo).some(s => hasT(S.mo, s)) ? 'สินค้าที่ตั้งเป้า' : 'สินค้าในตาราง';
  function lcRows(chs, u) { const lc = lastComplete(S.mo), L = lcSkus(); return L.reduce((a, s) => a + chs.reduce((b, c) => b + act(lc, s, c)[u === 'rev' ? 1 : 0], 0), 0); }
  const vsTxt = (a, b) => b > 0 ? (a / b >= 11 ? 'เกิน +999%' : `${a >= b ? '+' : '−'}${Math.abs((a / b - 1) * 100).toFixed(0)}%`) : '—';

  /* ───── โหมดติดตามผล ───── */
  function renderTrack(K) {
    let h = K.st === 'future' ? '' : heroPanel(K);
    if (!S.F) h += chPanel(K);
    h += `<section class="kp2-box" id="kpProdPanel">${prodPanel(K)}</section>`;
    $('kpMain').innerHTML = `<div class="kp2">${h}</div>`;
    if (K.st !== 'future') renderChart(K);
  }

  function heroPanel(K) {
    const chs = S.F ? [S.F] : CH, G = tot(K, chs, 'rev'), cur = K.st === 'cur', wait = S.F && mtWait(K, S.F), hasTgt = G.t > 0, none = cur && !K.now;   // none = วันแรกของเดือน ยังไม่มียอด
    const r = paceR(K, G), gap = gapOf(K, G), scope = S.F ? ' ' + esc(S.F) : '', rem = K.n - K.now, need = hasTgt && !wait && rem > 0 ? Math.max(0, (G.t - G.a) / rem) : null;
    const inc = `<br><b>รวม</b> ${S.F ? esc(S.F) : 'ทุกช่องทาง'} · <b>ไม่รวม</b> ยกเลิก / คืน${cur ? ' และยอดของวันนี้' : ''}`;
    const exT = cur ? `<b>เป้าถึงวันนี้</b> = เป้าเดือน ÷ ${K.n} วัน × จำนวนวันที่มีข้อมูลของแต่ละช่องทาง (ตัวแทนนับตามปฏิทิน)${!S.F && Object.keys(K.exOff).length ? ' (ไม่รวม Modern Trade ที่รอข้อมูลจากห้าง)' : ''}` : '<b>เป้าเดือน</b> = จำนวนชิ้นที่ตั้ง × ราคาเฉลี่ยต่อชิ้น';
    let left;
    if (wait) left = `<span class="kp2-lb">ยอดขาย${scope}</span><b class="kp2-wt">รอข้อมูลจากห้าง</b>${kv('เป้าเดือน', hasTgt ? money(G.t) : '—')}`;
    else if (!hasTgt) left = `<span class="kp2-lb">ยอดขาย${scope}</span><b class="kp2-big">${money(G.a)}</b><span class="kp2-s">ยังไม่ได้ตั้งเป้า</span>`;
    else if (none) left = `<span class="kp2-lb">ยอดขาย${scope}</span><b class="kp2-wt">ยังไม่มียอดของเดือนนี้</b>${kv('เป้าเดือน', money(G.t))}`;
    else left = `<span class="kp2-lb">ยอดขาย${scope}${S.F ? ' ' : ''}เทียบเป้า${cur ? 'ถึง ' + dShort(upTo(K)) : 'เดือน'} ${info('kp-i-a', `ยอดขาย ÷ ${cur ? 'เป้าถึงวันนี้' : 'เป้าเดือน'}<br>${exT}${inc}`)}</span><b class="kp2-big">${r != null ? (r * 100).toFixed(1) + '%' : '—'}</b>
      ${kv('ยอดขาย', money(G.a))}${kv(cur ? 'เป้าถึงวันนี้' : 'เป้าเดือน', money(cur ? G.ex : G.t))}${kv('ผลต่าง', gap != null ? sgn(gap, money) : '—', gap == null ? '' : gap >= 0 ? 'kp-c-good' : 'kp-c-bad')}`;
    if (cur) left += `<div class="kp2-l2"><span class="kp2-lb">คาดการณ์สิ้นเดือน ${info('kp-i-pj', `ยอดขายถึงวันนี้ + ยอดขายเฉลี่ยของวันที่เหลือ ใน 3 เดือนก่อน${inc.replace(' และยอดของวันนี้', '')}${!S.F || S.F === 'Modern Trade' ? '<br>Modern Trade ที่รอข้อมูล ใช้ยอดเฉลี่ยทั้งเดือนของ 3 เดือนก่อน' : ''}`)}</span><b>${G.pj > 0 ? money(G.pj) : '—'}</b><span class="kp2-s">${hasTgt && G.pj > 0 ? `${(G.pj / G.t * 100).toFixed(1)}% ของเป้าเดือน (${sgn(G.pj - G.t, money)})` : '&nbsp;'}</span></div>`;
    else { let bd = null, bv = -Infinity; const by = {}; chs.forEach(c => Object.keys(DL[c] || {}).forEach(d => { by[d] = (by[d] || 0) + DL[c][d][1]; })); Object.keys(by).forEach(d => { if (d.startsWith(K.mo) && by[d] > bv) { bv = by[d]; bd = d; } });
      if (bd && S.F !== 'Modern Trade') left += `<div class="kp2-l2"><span class="kp2-lb">วันที่ยอดขายสูงสุด ${info('kp-i-best', `วันที่ยอดขายรวมสูงที่สุดของเดือน${inc}`)}</span><b>${dShort(bd)}</b><span class="kp2-s">${money(bv)}</span></div>`; }
    const hit = stat(`สินค้าที่ถึงเป้า${cur ? 'ถึงวันนี้' : ''} `, wait || none ? '—' : prodHit(K, chs), 'เฉพาะสินค้าที่ตั้งเป้า', info('kp-i-hit', cur ? 'สินค้าที่ยอดขายตั้งแต่ 100% ของเป้าถึงวันนี้ ÷ สินค้าที่ตั้งเป้าทั้งหมด (คิดจากยอดขาย)' : 'สินค้าที่ยอดขายตั้งแต่ 100% ของเป้าเดือน ÷ สินค้าที่ตั้งเป้าทั้งหมด (คิดจากยอดขาย)'));
    const strip = cur ? stat('เป้าเดือน ', hasTgt ? money(G.t) : '—', wait ? '&nbsp;' : hasTgt ? `ทำได้แล้ว ${(G.a / G.t * 100).toFixed(1)}%` : 'ยังไม่ได้ตั้งเป้า', info('kp-i-tr', T_INFO))
        + stat('ยอดขายที่ต้องได้ต่อวัน ', need != null ? money(need) : '—', need === 0 ? 'ถึงเป้าเดือนแล้ว' : wait ? '&nbsp;' : rem > 0 ? `อีก ${rem} วัน` : 'ครบเดือนแล้ว', info('kp-i-need', `(เป้าเดือน − ยอดขาย) ÷ ${rem} วันที่เหลือ${!S.F && Object.keys(K.exOff).length ? '<br><b>รวม</b> เป้า Modern Trade ที่รอข้อมูลจากห้างด้วย' : ''}`))
        + stat('ยอดขายเฉลี่ยต่อวันปัจจุบัน ', G.rate > 0 ? money(G.rate) : '—', need > 0 && G.rate > 0 ? `${(G.rate / need * 100).toFixed(0)}% ของยอดที่ต้องได้ต่อวัน` : '&nbsp;', info('kp-i-rate', `ยอดขาย ÷ จำนวนวันที่มีข้อมูล คิดแยกแต่ละช่องทางแล้วรวมกัน`)) + hit
      : stat('ยอดขายเฉลี่ยต่อวัน ', money(G.a / K.n), `${K.n} วัน`, info('kp-i-avg', `ยอดขายทั้งเดือน ÷ ${K.n} วัน${inc}`)) + stat('เป้าเฉลี่ยต่อวัน ', hasTgt ? money(G.t / K.n) : '—', hasTgt ? `${K.n} วัน` : 'ยังไม่ได้ตั้งเป้า', info('kp-i-tday', 'เป้าเดือน ÷ จำนวนวันในเดือน'))
        + (S.F ? stat('จำนวนชิ้น ', fmt(tot(K, chs, 'qty').a), 'รวมของแถม', info('kp-i-q', `จำนวนชิ้นที่ขายทั้งเดือน${inc}`)) : (() => { const L = CH.map(c => tot(K, [c], 'rev')).filter(g => g.t > 0); return stat('ช่องทางที่ถึงเป้า ', `${L.filter(g => g.a >= g.t).length} / ${L.length}`, 'เฉพาะช่องทางที่ตั้งเป้า', info('kp-i-chhit', 'ช่องทางที่ยอดขายตั้งแต่ 100% ของเป้าเดือน ÷ ช่องทางที่ตั้งเป้า')); })()) + hit;
    return `<section class="kp2-box" aria-label="ยอดขายเทียบเป้า"><div class="kp2-top"><div class="kp2-l">${left}</div>
      <div class="kp2-r"><div class="kp2-h"><h2>${S.cv === 'cum' ? 'ยอดขายสะสมเทียบเป้า' : 'ยอดขายรายวันเทียบเป้า'} ${info('kp-i-ch', `<b>เป้า</b> แบ่งเท่ากันทุกวันในเดือน${cur ? '<br><b>คาดการณ์</b> ใช้ยอดขายเฉลี่ยของวันเดียวกันใน 3 เดือนก่อน ปลายเส้นเท่ากับคาดการณ์สิ้นเดือน<br>วันที่บางช่องทางยังไม่มีข้อมูล แสดงเป็นเส้นจุด' : ''}${inc}`)}</h2>
        <div class="kp2-h"><span class="kp2-s" id="kpLegend"></span>${wait ? '' : `<div class="ui-presets" id="kpCv" role="group" aria-label="มุมมองกราฟ"><button type="button" data-cv="day" aria-pressed="${S.cv !== 'cum'}">รายวัน</button><button type="button" data-cv="cum" aria-pressed="${S.cv === 'cum'}">สะสม</button></div>`}</div></div>
        <div class="kp2-chart" id="kpChartBox"></div></div></div>
      <div class="kp2-n">${strip}</div></section>`;
  }

  // ป้ายปลายเส้น (ยอด + ชื่อเส้น) วาดบนกราฟ ไม่ทับกัน
  const endLabels = { id: 'kpEnd', afterDatasetsDraw(ch) {
    const L = ch.options.plugins.kpEnd.items || [], a = ch.chartArea; if (!L.length || a.right - a.left < 420) return;
    const x = ch.ctx, font = 'Sarabun, sans-serif', tx = css('--text'), t2 = css('--text2'), bg = css('--bg2'), n = ch.data.labels.length;
    const put = (p, y, it, al, dx) => { x.textAlign = al; x.lineJoin = 'round'; x.lineWidth = 5; x.strokeStyle = bg;
      x.font = '600 13px ' + font; x.strokeText(it.v, p.x + dx, y); x.fillStyle = tx; x.fillText(it.v, p.x + dx, y);
      x.font = '400 12px ' + font; x.strokeText(it.l, p.x + dx, y + 17); x.fillStyle = t2; x.fillText(it.l, p.x + dx, y + 17); };
    x.save();
    const pts = L.map(it => ({ it, p: ch.getDatasetMeta(it.ds).data[it.i] })).filter(o => o.p);
    pts.forEach(({ it, p }) => { x.fillStyle = it.c; x.beginPath(); x.arc(p.x, p.y, 4, 0, 7); x.fill(); });
    const end = pts.filter(o => o.it.i === n - 1).sort((u, v) => u.p.y - v.p.y); let last = a.top - 40;
    end.forEach(o => { o.y = Math.max(o.p.y, last + 38); last = o.y; });
    const over = last + 20 - a.bottom; if (over > 0) for (let k = end.length - 1, lim = a.bottom - 20; k >= 0; k--) { end[k].y = Math.min(end[k].y, lim); lim = end[k].y - 38; }
    end.forEach(o => put(o.p, o.y, o.it, 'left', 12));
    pts.filter(o => o.it.i < n - 1).forEach(o => { const near = o.it.i > n - 7, y = o.it.up ? o.p.y - 30 : o.p.y + 26; put(o.p, Math.max(a.top + 12, Math.min(a.bottom - 22, y)), o.it, o.it.i < 3 ? 'left' : near || o.it.up ? 'right' : 'left', o.it.i < 3 ? 6 : near || o.it.up ? -6 : 10); });
    x.restore();
  } };

  function renderChart(K) {
    const box = $('kpChartBox'); if (!box) return;
    if (window._kpChart) { window._kpChart.destroy(); window._kpChart = null; }
    if (S.F && mtWait(K, S.F)) { box.innerHTML = '<div class="ui-empty kp2-mid"><b>รอข้อมูลจากห้าง</b></div>'; return; }
    box.innerHTML = '<canvas id="kpChart" role="img" aria-label="กราฟยอดขายเทียบเป้า"></canvas>';
    const scope = S.F ? [S.F] : CH, n = K.n, G = tot(K, scope, 'rev'), iso = d => K.mo + '-' + String(d).padStart(2, '0'), days = Array.from({ length: n }, (_, k) => k + 1);
    const lastD = K.st === 'past' ? n : Math.floor(Math.min(...scope.filter(c => !mtWait(K, c)).map(c => K.el[c])));   // วันที่ข้อมูลครบทุกช่องทาง
    // (2026-12-14) วันหลังวันที่ครบทุกช่องทาง = เส้นจุด · ยอดรวมของกราฟ = ตัวเลขหลัก
    const lastX = K.st === 'cur' ? (YEST && YEST.startsWith(K.mo) ? Math.max(lastD, ...scope.map(c => K.last[c] ? +K.last[c].slice(8) : 0)) : 0) : n;
    const missOn = d => K.st !== 'cur' ? [] : scope.filter(c => !isLumpy(c) && K.last[c] && K.last[c] < iso(d));
    const dayV = d => scope.reduce((a, c) => a + ((DL[c] || {})[iso(d)] || [0, 0])[1], 0);
    let cum = 0; const act1 = days.map(d => d > lastX ? null : dayV(d)), actC = act1.map(v => v == null ? null : (cum += v));
    const tx = css('--text'), t2 = css('--text2'), t3 = css('--text3'), ac = css('--accent'), font = { family: 'Sarabun', size: 12 }, hasTgt = G.t > 0, seg = { borderDash: c => c.p1DataIndex >= lastD ? [2, 3] : undefined };
    const ds = [], items = [];
    if (S.cv === 'cum') {
      ds.push({ label: 'ยอดขายสะสม', data: actC, borderColor: tx, borderWidth: 2.5, tension: .2, segment: seg });
      if (K.st === 'cur' && lastX > 0 && lastX < n && G.pj > 0) {   // รูปทรงตามยอดเฉลี่ยของวันเดียวกัน 3 เดือนก่อน · ปลายเส้น = คาดการณ์สิ้นเดือน
        const s0 = actC[lastX - 1], w = days.map(d => d <= lastX ? 0 : scope.reduce((a, c) => a + (mtWait(K, c) ? (d === n ? K.rest[c] || 0 : 0) : (HD[c] || {})[d] || 0), 0)), W = w.reduce((a, b) => a + b, 0);
        let run = 0; ds.push({ label: 'คาดการณ์', data: days.map(d => { if (d < lastX) return null; run += w[d - 1]; return s0 + (G.pj - s0) * (W > 0 ? run / W : (d - lastX) / (n - lastX)); }), borderColor: t2, borderDash: [4, 4], borderWidth: 2, tension: 0 });
        items.push({ ds: 1, i: n - 1, v: money(G.pj), l: 'คาดการณ์สิ้นเดือน', c: t2 });
      }
      if (lastX > 0) items.push({ ds: 0, i: lastX - 1, v: money(actC[lastX - 1]), l: lastX < n ? `ยอดขายสะสม ${dShort(iso(lastX))}` : 'ยอดขาย', c: tx, up: hasTgt && actC[lastX - 1] >= G.t * lastX / n });
      if (hasTgt) { ds.push({ label: 'เป้าสะสม', data: days.map(d => G.t * d / n), borderColor: ac, borderWidth: 2, tension: 0 }); items.push({ ds: ds.length - 1, i: n - 1, v: money(G.t), l: 'เป้าเดือน', c: ac }); }
    } else {
      ds.push({ label: 'ยอดขาย', data: act1, borderColor: tx, borderWidth: 2.5, tension: .25, cubicInterpolationMode: 'monotone', segment: seg });
      if (hasTgt) { ds.push({ label: 'เป้าเฉลี่ยต่อวัน', data: days.map(() => G.t / n), borderColor: ac, borderWidth: 2, tension: 0 }); items.push({ ds: 1, i: n - 1, v: money(G.t / n), l: 'เป้าเฉลี่ยต่อวัน', c: ac }); }
    }
    ds.forEach(d => Object.assign(d, { pointRadius: 0, pointHoverRadius: 4, backgroundColor: d.borderColor }));
    $('kpLegend').textContent = lastX > lastD ? 'เส้นจุด = บางช่องทางยังไม่มีข้อมูล' : '';
    const wide = box.clientWidth > 560;
    window._kpChart = new Chart($('kpChart'), { type: 'line', data: { labels: days.map(d => dShort(iso(d))), datasets: ds }, plugins: [endLabels],
      options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, layout: { padding: { right: wide ? 128 : 4, top: 12 } },
        plugins: { legend: { display: false }, kpEnd: { items: wide ? items : [] },
          tooltip: { itemSort: (a, b) => b.parsed.y - a.parsed.y, filter: c => c.parsed.y != null && !(c.dataset.label === 'คาดการณ์' && c.dataIndex === lastX - 1),
            callbacks: { title: it => it.length ? dLong(iso(it[0].dataIndex + 1)) : '', label: c => `${c.dataset.label}: ${money(c.parsed.y)}`,
              footer: it => { if (!it.length) return ''; const a = it.find(x => x.datasetIndex === 0), t = it.find(x => /^เป้า/.test(x.dataset.label)), ms = missOn(it[0].dataIndex + 1);
                return (a && t && t.parsed.y > 0 ? `เทียบเป้า: ${(a.parsed.y / t.parsed.y * 100).toFixed(1)}%` : '') + (a && ms.length ? `\nยังไม่รวม ${ms.join(', ')} (รอข้อมูล)` : ''); } } } },
        scales: { x: { grid: { display: false }, ticks: { color: t3, font, maxRotation: 0, autoSkip: true, maxTicksLimit: 11 } },
          y: { beginAtZero: true, grid: { color: css('--grid') }, border: { display: false }, ticks: { color: t3, font, maxTicksLimit: 6, callback: v => money(v) } } } } });
  }

  function chPanel(K) {
    const u = 'rev', cur = K.st === 'cur', rem = K.n - K.now, dash = '<span class="ui-muted">—</span>', L = CH.map(c => ({ c, g: tot(K, [c], u) })), T0 = tot(K, CH, u);
    const link = c => `<span class="kp2-ch is-link" onclick="kpSetChannel('${c}')" data-tip="ดูเฉพาะ ${esc(c)}">${dot(c)}${esc(c)}</span>`;
    if (K.st === 'future') {
      const lc = lastComplete(S.mo), row = (nm, g, la, t) => `<tr${t ? ' class="kp2-tot"' : ''}><td>${nm}</td><td>${g.t != null ? money(g.t) : dash}</td><td>${money(la)}</td><td>${g.t != null ? vsTxt(g.t, la) : dash}</td><td>${g.t != null ? money(g.t / K.n) : dash}</td></tr>`;
      return `<section class="kp2-box"><div class="kp2-h kp2-th"><h2>เป้าแยกตามช่องทาง</h2></div><div class="kp2-wrap"><table class="kp2-tb" data-no-sort data-no-page><thead><tr><th>ช่องทาง</th><th>เป้าเดือน</th><th>ยอดขายจริง ${mShort(lc)}</th><th>เทียบยอดขายจริง</th><th>เป้าเฉลี่ยต่อวัน</th></tr></thead><tbody>${L.map(({ c, g }) => row(link(c), g, lcRows([c], u))).join('')}</tbody><tfoot>${row('รวม', T0, lcRows(CH, u), 1)}</tfoot></table></div></section>`;
    }
    const mx = Math.max(...[...L.map(x => x.g), T0].filter(g => g.t > 0).map(g => Math.max(g.a, cur ? g.pj : 0) / g.t), 1), M = Math.max(1.16, Math.min(1.5, mx * 1.03)), W = v => Math.max(0, Math.min(100, v / M * 100)).toFixed(1);
    const lane = (g, col, wait) => g.t > 0 ? `<td class="kp2-ln" style="--y:${W(1)}%;${cur && !wait ? `--x:${W(g.ex / g.t)}%` : '--x:-9px'}"><div style="--c:${col}" data-tip="${esc(`ยอดขาย ${money(g.a)} (${(g.a / g.t * 100).toFixed(0)}% ของเป้าเดือน)${cur ? ` · คาดการณ์สิ้นเดือน ${money(g.pj)}` : ''}`)}">${cur ? `<u style="width:${W(g.pj / g.t)}%"></u>` : ''}<b style="width:${W(g.a / g.t)}%"></b></div></td>` : '<td class="kp2-ln" style="--x:-9px;--y:-9px"><small>ยังไม่ได้ตั้งเป้า</small></td>';
    const row = (nm, g, col, c) => {
      const wait = c && mtWait(K, c), gap = gapOf(K, g), need = g.t > 0 && rem > 0 ? Math.max(0, (g.t - g.a) / rem) : null;
      const lag = c && cur && !isLumpy(c) && K.last[c] && K.last[c] < YEST ? `<small class="kp2-w">ข้อมูลถึง ${dShort(K.last[c])}</small>` : c && K.partial[c] ? `<small class="kp2-w" data-tip="${esc(`${dShort(K.partial[c].d)} ยอดเข้ามา ${money(K.partial[c].v)} จากปกติประมาณ ${money(K.partial[c].med)} นับวันนั้นตามสัดส่วนที่เข้ามา`)}">${dShort(K.partial[c].d)} ข้อมูลเข้า ${Math.round(K.partial[c].f * 100)}%</small>` : '';
      return `<tr${c ? '' : ' class="kp2-tot"'}><td>${nm}${lag}</td><td><span class="v">${wait ? '—' : money(g.a)}</span><small>${g.t > 0 ? 'เป้า ' + money(g.t) : 'ไม่มีเป้า'}</small></td>${lane(g, col, wait)}
        <td>${wait ? '<small>รอข้อมูลจากห้าง</small>' : rChip(paceR(K, g))}</td><td><b>${gap != null ? sgn(gap, money) : dash}</b></td>${cur ? `<td>${wait || need == null ? dash : need === 0 ? '<small>ถึงเป้าเดือนแล้ว</small>' : `<b>${money(need)}</b><small>ปัจจุบัน ${money(g.rate)}</small>`}</td>
        <td>${g.pj > 0 ? `<b>${money(g.pj)}</b><small>${g.t > 0 ? (g.pj / g.t * 100).toFixed(0) + '% ของเป้าเดือน' : ''}</small>` : dash}</td>` : ''}</tr>`; };
    const x = K.now / K.n, tight = x > .78;
    const ax = `<div class="kp2-ax">${cur ? `<span style="left:${W(x)}%;${tight ? 'transform:translateX(calc(-100% - 4px))' : x < .12 ? 'transform:none' : ''}">เป้าถึงวันนี้</span>` : ''}<span style="left:${W(1)}%;${tight && cur ? 'transform:translateX(-8px)' : ''}">เป้าเดือน</span></div>`;
    const inf = `กดชื่อช่องทางเพื่อดูเฉพาะช่องทางนั้น<br>${cur ? `<b>เทียบเป้าถึงวันนี้</b> = ยอดขาย ÷ (เป้าเดือน ÷ ${K.n} วัน × จำนวนวันที่มีข้อมูล ตัวแทนนับตามปฏิทิน)<br><b>ต้องได้ต่อวัน</b> = (เป้าเดือน − ยอดขาย) ÷ ${rem} วันที่เหลือ แถวรวมนับเป้า Modern Trade ด้วย<br><b>คาดการณ์</b> = ยอดขาย + ยอดขายเฉลี่ยของวันที่เหลือ ใน 3 เดือนก่อน<br>` : ''}<b>รวม</b> สินค้าที่ไม่ได้ตั้งเป้าและของแถม · <b>ไม่รวม</b> ยกเลิก / คืน`;
    const col = cur ? [15, 11, 34, 10, 9, 10, 11] : [18, 14, 44, 12, 12];
    return `<section class="kp2-box"><div class="kp2-h kp2-th"><h2>ผลงานแยกตามช่องทาง ${info('kp-i-cht', inf)}</h2>${cur ? '<div class="kp2-key"><span><i></i>ยอดขาย</span><span><i class="is-pj"></i>คาดการณ์สิ้นเดือน</span></div>' : ''}</div>
      <div class="kp2-wrap"><table class="kp2-tb" data-no-sort data-no-page><colgroup>${col.map(w => `<col style="width:${w}%">`).join('')}</colgroup><thead><tr><th>ช่องทาง</th><th>ยอดขาย</th><th class="kp2-axh">${ax}</th><th>${cur ? 'เทียบเป้าถึงวันนี้' : 'เทียบเป้าเดือน'}</th><th>ผลต่าง</th>${cur ? '<th>ต้องได้ต่อวัน</th><th>คาดการณ์สิ้นเดือน</th>' : ''}</tr></thead>
      <tbody>${L.map(({ c, g }) => row(link(c), g, `var(${CHC[c]})`, c)).join('')}</tbody><tfoot>${row('รวม', T0, 'var(--text2)')}</tfoot></table></div></section>`;
  }

  function prodData(K) {
    const u = S.unit, chs = S.F ? [S.F] : CH, q = S.q.trim().toLowerCase();
    let rows = rowSkus(S.mo).map(s => {
      const cells = chs.map(c => ({ c, x: cell(S.mo, s, c) }));
      const g = agg(K, cells, u);
      return { s, cells, g, r3: rev3(S.mo, s) };
    });
    if (q) rows = rows.filter(r => (nameOf(r.s) + ' ' + r.s).toLowerCase().includes(q));
    return rows;
  }
  function sortRows(rows, K) {
    const { k, d } = K.st === 'future' && S.sort.k === 'gap' ? { k: 't', d: -1 } : S.sort, num = v => v == null ? -Infinity : v;
    const key = r => k === 'name' ? nameOf(r.s) : k === 't' ? num(r.g.t) : k === 'a' ? r.g.a : k === 'pct' ? (r.g.t ? r.g.a / r.g.t : -Infinity)
      : k === 'gap' ? num(r.gap) : k === 'pj' ? r.g.pj
      : k.startsWith('ch:') ? (r.cells.find(x => x.c === k.slice(3)) || { x: { ar: 0, aq: 0 } }).x[S.unit === 'rev' ? 'ar' : 'aq'] : k === 'price' ? r.cells[0].x.p.v : 0;
    return rows.sort((a, b) => { const x = key(a), y = key(b); if ((x === -Infinity) !== (y === -Infinity)) return x === -Infinity ? 1 : -1; const c = typeof x === 'string' ? x.localeCompare(y, 'th') : x === y ? 0 : x - y; return c !== 0 ? c * d : b.g.a - a.g.a; });
  }
  function nmCell(s) {
    const disc = P[s] && P[s].status === 'Discontinued' ? ' <span class="ui-badge" data-tip="สถานะ = เลิกผลิต (ยังขายของที่เหลือ ไม่สั่งเพิ่ม) · แก้ได้ในหน้า สินค้า & ราคา">เลิกผลิต</span>' : '';
    return `<td class="kp-nmc"><span class="kp-nm is-link" onclick="kpOpenSku('${s}')" data-tip="เปิดหน้าเจาะสินค้า">${esc(nameOf(s))}</span>${disc}<span class="ui-code kp-code">${esc(s)}</span></td>`;
  }
  function pager(N) {
    const pages = Math.max(1, Math.ceil(N / S.per)); if (S.page > pages) S.page = pages;
    const a = N ? (S.page - 1) * S.per + 1 : 0, b = Math.min(N, S.page * S.per);
    let btns = `<button type="button" data-pg="${S.page - 1}" ${S.page <= 1 ? 'disabled' : ''} aria-label="หน้าก่อน">‹</button>`;
    for (let p = 1; p <= pages; p++) btns += `<button type="button" data-pg="${p}"${p === S.page ? ' aria-current="page"' : ''}>${p}</button>`;
    btns += `<button type="button" data-pg="${S.page + 1}" ${S.page >= pages ? 'disabled' : ''} aria-label="หน้าถัดไป">›</button>`;
    return `<div class="ui-pager"><span>แสดง ${a}–${b} จาก ${N} สินค้า · ต่อหน้า <select class="kp-per" aria-label="จำนวนต่อหน้า">${[10, 25, 50, 100].map(v => `<option${v === S.per ? ' selected' : ''}>${v}</option>`).join('')}</select></span><div class="ui-pager-btns">${btns}</div></div>`;
  }
  const mEndK = mo => `${String(mo).slice(0, 7)}-${String(dim(String(mo).slice(0, 7))).padStart(2, '0')}`;
  // (2026-10-15) ยอดที่ทำได้ กดดูที่มาได้ (แยกเพจ / ร้าน · รายวัน)
  const trc = (v, c, sku, fm) => sku && v ? `<span class="pl-trace" data-tsales="${c}|${S.mo}-01|${mEndK(S.mo)}|${sku}">${fm(v)}</span>` : fm(v);
  function heat(K, c, x, sku, fm, u) {   // % = ยอดขาย ÷ เป้าเดือน (เมฆเลือก 18 พ.ย.) · สี = เทียบเป้าถึงวันนี้
    const g = agg(K, [{ c, x }], u);
    if (g.t == null || g.t <= 0) return g.a ? `<td class="kp2-hc"><div><b class="is-no">ไม่มีเป้า</b><small>${trc(g.a, c, sku, fm)}</small></div></td>` : '<td class="kp2-hc"><small>—</small></td>';
    if (mtWait(K, c)) return `<td class="kp2-hc" data-tip="${esc(`เป้าเดือน ${fm(g.t)}`)}"><small>รอข้อมูล</small></td>`;
    const r = paceR(K, g), lv = r == null ? '' : r >= 1 ? 'g1' : r < .5 ? 'b3' : r < .75 ? 'b2' : 'b1';
    return `<td class="kp2-hc"><div class="${lv}" data-tip="${esc(`เป้าเดือน ${fm(g.t)}${K.st === 'cur' ? ` · เป้าถึงวันนี้ ${fm(g.ex)} · คาดการณ์สิ้นเดือน ${fm(g.pj)}` : ''}`)}"><b>${pTxt(g.a / g.t)}</b><small>${trc(g.a, c, sku, fm)}</small></div></td>`;
  }

  function prodPanel(K) {
    const u = S.unit, fm = fmU(u), lc = lastComplete(S.mo), fut = K.st === 'future', cur = K.st === 'cur', chs = S.F ? [S.F] : CH, dash = '<span class="ui-muted">—</span>', i = u === 'rev' ? 1 : 0;
    const allR = prodData(K); let rows = allR.filter(r => r.g.t > 0); const noT = allR.filter(r => !(r.g.t > 0) && r.g.a).sort((a, b) => b.g.a - a.g.a);
    rows.forEach(r => { const g = agg(K, r.cells.filter(z => !mtWait(K, z.c)), u); r.gap = gapOf(K, g); r.pc = paceR(K, g); });
    const gaps = rows.map(r => r.gap || 0);   // สเกลคิดจากทุกสินค้า (ไม่ใช่เฉพาะหน้านี้ของตาราง)
    if (S.st) rows = rows.filter(r => r.pc != null && (S.st === 'good') === (r.pc >= 1));
    rows = sortRows(rows, K); const N = rows.length; S.page = Math.max(1, Math.min(S.page, Math.ceil(N / S.per))); const view = rows.slice((S.page - 1) * S.per, S.page * S.per);
    // แถบผลต่าง: 2 ฝั่งใช้สเกลเดียวกัน เส้นกลางเลื่อนตามข้อมูล แต่ละฝั่งมีที่อย่างน้อย 30%
    const neg = Math.max(0, ...gaps.map(v => -v)), pos = Math.max(0, ...gaps), z = neg + pos > 0 ? Math.max(30, Math.min(70, neg / (neg + pos) * 100)) : 50, U = Math.min(neg ? (z - 3) / neg : 9, pos ? (97 - z) / pos : 9);
    const bar = v => `<td class="kp2-z" style="--z:${z.toFixed(1)}%">${v ? `<i class="${v < 0 ? 'neg' : 'pos'}" style="width:${Math.max(.4, Math.abs(v) * U).toFixed(2)}%"></i>` : ''}</td>`;
    const tools = `<div class="kp-tools"><div class="ui-presets" id="kpUnit" role="group" aria-label="หน่วยของตารางสินค้า"><button type="button" data-u="rev" aria-pressed="${u === 'rev'}">ยอดขาย</button><button type="button" data-u="qty" aria-pressed="${u === 'qty'}">จำนวนชิ้น</button></div>
      ${fut ? '' : `<div class="ui-presets" id="kpStFilter" role="group" aria-label="กรองตามสถานะ">${[['', 'ทั้งหมด'], ['bad', 'ต่ำกว่าเป้า'], ['good', 'ถึงเป้า']].map(([k, l]) => `<button type="button" data-st="${k}" aria-pressed="${S.st === k}">${l}</button>`).join('')}</div>`}
      <input type="search" class="kp-search" id="kpSearch" placeholder="ค้นหาสินค้า / รหัส" value="${esc(S.q)}" aria-label="ค้นหาสินค้า"></div>`;
    const inf = `${fut ? '' : `<b>%</b> = ${u === 'rev' ? 'ยอดขาย' : 'จำนวนชิ้น'} ÷ เป้าเดือน<br><b>สีและผลต่าง</b> = เทียบ${cur ? 'เป้าถึงวันนี้ (เป้าเดือนตามจำนวนวันที่มีข้อมูล)' : 'เป้าเดือน'} เขียว = ตั้งแต่ 100% · แดงเข้มขึ้นเมื่อต่ำกว่า 75% และ 50%<br>`}<b>ไม่รวม</b> ยกเลิก / คืน${cur && !S.F && Object.keys(K.exOff).length ? ' · ผลต่างไม่รวม Modern Trade ที่รอข้อมูล' : ''}<br>แถวรวมนับสินค้าที่ไม่ได้ตั้งเป้าและของแถมด้วย<br>กดชื่อสินค้าเพื่อเปิดหน้าเจาะสินค้า`;
    const full = new Set(rowSkus(S.mo)), searching = !!S.q.trim();
    const colTot = (list, c) => list.reduce((a, s) => a + act(S.mo, s, c)[i], 0);
    // แถว "สินค้าที่ไม่ได้ตั้งเป้า" = ทุกสินค้าที่ไม่มีเป้า + ของแถม → แถวรวมเท่ากับตัวเลขหลักเสมอ
    const tset = new Set(rowSkus(S.mo).filter(s => chs.some(c => tq(S.mo, s, c) > 0))), restSkus = Object.keys(A[S.mo] || {}).filter(s => !tset.has(s)), restC = chs.map(c => colTot(restSkus, c)), restA = restC.reduce((a, b) => a + b, 0);
    const gift = restSkus.filter(s => !full.has(s)).reduce((a, s) => a + chs.reduce((b, c) => b + act(S.mo, s, c)[i], 0), 0);
    const T0 = tot(K, chs, u), T1 = agg(K, chs.filter(c => !mtWait(K, c)).map(c => { const g = tot(K, [c], 'rev'), q = tot(K, [c], 'qty'); return { c, x: { aq: q.a, ar: g.a, tq: q.t, tr: g.t, q3: 0, r3: 0 } }; }), u), gapT = gapOf(K, T1);
    const sTh = (l, k, cls, st) => `<th class="${cls || ''}" data-sort="${k}"${st || ''}${S.sort.k === k ? ` aria-sort="${S.sort.d < 0 ? 'descending' : 'ascending'}"` : ''}>${l}</th>`;
    const zh = `<th class="kp2-zh" style="--z:${z.toFixed(1)}%"><span>ต่ำกว่าเป้า</span><span>สูงกว่าเป้า</span></th>`, wait = S.F && mtWait(K, S.F), of = g => wait ? `<span class="v">—</span><small>${g.t > 0 ? 'เป้า ' + fm(g.t) : 'ไม่มีเป้า'}</small>` : `<span class="v">${fm(g.a)}</span><small>${g.t > 0 ? `${pTxt(g.a / g.t)} ของ ${fm(g.t)}` : 'ไม่มีเป้า'}</small>`;
    let head, body, foot, noRow, cw, nC;
    if (fut) {
      cw = S.F ? [30, 18, 18, 17, 17] : [18, ...chs.map(() => 11.5), 13]; nC = cw.length;
      const fc = (s, c) => { const t = agg(K, [{ c, x: cell(S.mo, s, c) }], u).t, la = act(lc, s, c)[i]; return `<td>${t != null ? `<b>${fm(t)}</b>` : dash}<small>${la ? `${mShort(lc)} ${fm(la)}` : '&nbsp;'}</small></td>`; };
      if (S.F) { head = sTh('สินค้า', 'name') + sTh('เป้าเดือน', 't') + `<th>ยอดขายจริง ${mShort(lc)}</th><th>เทียบยอดขายจริง</th>` + sTh('ราคาเฉลี่ยต่อชิ้น', 'price');
        body = view.map(r => { const la = act(lc, r.s, S.F)[i], p = r.cells[0].x.p; return `<tr>${nmCell(r.s)}<td><b>${fm(r.g.t)}</b></td><td>${fm(la)}</td><td>${vsTxt(r.g.t, la)}</td><td data-tip="${esc(priceNote(p))}">${money(p.v)}</td></tr>`; }).join('');
        foot = `<tr class="kp2-tot"><td>รวม</td><td>${T0.t != null ? fm(T0.t) : dash}</td><td>${fm(lcRows([S.F], u))}</td><td>${T0.t != null ? vsTxt(T0.t, lcRows([S.F], u)) : dash}</td><td></td></tr>`;
      } else { head = sTh('สินค้า', 'name') + chs.map(c => `<th>${dot(c)}${chLbl(c)}</th>`).join('') + sTh('เป้าเดือน', 't');
        body = view.map(r => `<tr>${nmCell(r.s)}${chs.map(c => fc(r.s, c)).join('')}<td><span class="v">${fm(r.g.t)}</span></td></tr>`).join('');
        foot = `<tr class="kp2-tot"><td>รวม</td>${chs.map(c => { const g = tot(K, [c], u); return `<td>${g.t != null ? fm(g.t) : dash}</td>`; }).join('')}<td><span class="v">${T0.t != null ? fm(T0.t) : '—'}</span></td></tr>`; }
      noRow = '';
    } else {
      head = sTh('สินค้า', 'name') + sTh(u === 'rev' ? 'ยอดขาย' : 'จำนวนชิ้น', 'a') + zh + sTh('ผลต่าง', 'gap');
      const base = r => `${nmCell(r.s)}<td>${of(r.g)}</td>${bar(r.gap)}<td><b>${r.gap != null ? sgn(r.gap, fm) : '—'}</b></td>`;
      const totB = `<td>รวม${restA && !wait ? '<small>รวมสินค้าที่ไม่ได้ตั้งเป้า</small>' : ''}</td><td>${of(T0)}</td><td></td><td>${gapT != null ? sgn(gapT, fm) : dash}</td>`;
      if (!S.F) {
        cw = [16, 12, 17.5, 8, ...chs.map((c, k) => k === chs.length - 1 ? 9 : 7.5)];
        head += chs.map(c => sTh(`${dot(c)}${chLbl(c)}`, 'ch:' + c)).join('');
        body = view.map(r => `<tr>${base(r)}${r.cells.map(({ c, x }) => heat(K, c, x, r.s, fm, u)).join('')}</tr>`).join('');
        foot = `<tr class="kp2-tot">${totB}${chs.map(c => { const g = tot(K, [c], u); return `<td>${mtWait(K, c) ? '<small>รอข้อมูล</small>' : `${g.t > 0 ? pTxt(g.a / g.t) : '—'}<small>${fm(g.a)}</small>`}</td>`; }).join('')}</tr>`;
      } else {
        const o = oU(u), fo = fmU(o); cw = cur ? [21, 14, 25, 10, 10, 10, 10] : [23, 16, 27, 12, 11, 11];
        head += `<th>${o === 'qty' ? 'จำนวนชิ้น' : 'ยอดขาย'}</th>${cur ? sTh(`คาดการณ์สิ้นเดือน`, 'pj') : ''}` + sTh('ราคาเฉลี่ยต่อชิ้น', 'price');
        const ext = (r, x) => { const g2 = agg(K, r.cells, o); return `<td>${wait ? '—' : fo(g2.a)}<small>${g2.t != null ? 'เป้า ' + fo(g2.t) : ''}</small></td>${cur ? `<td>${r.g.pj > 0 ? fm(r.g.pj) : dash}</td>` : ''}<td${x.p ? ` data-tip="${esc(priceNote(x.p))}"` : ''}>${x.p ? money(x.p.v) : ''}</td>`; };
        body = view.map(r => `<tr>${base(r)}${ext(r, r.cells[0].x)}</tr>`).join('');
        const g2 = tot(K, chs, o); foot = `<tr class="kp2-tot">${totB}<td>${wait ? '—' : fo(g2.a)}<small>${g2.t != null ? 'เป้า ' + fo(g2.t) : ''}</small></td>${cur ? `<td>${T0.pj > 0 ? fm(T0.pj) : dash}</td>` : ''}<td></td></tr>`;
      }
      nC = cw.length; const open = S.noOpen || searching, o2 = 1 - i, fo2 = o2 ? money : fmt, colsN = vals => S.F ? `<td></td><td></td><td>${fo2(restSkus.reduce((a, s) => a + act(S.mo, s, S.F)[o2], 0))}</td><td colspan="${nC - 5}"></td>` : `<td></td><td></td>${vals.map(v => `<td>${v ? fm(v) : dash}</td>`).join('')}`;
      const lst = open ? noT.map(r => `<tr class="kp2-sub">${nmCell(r.s)}<td>${S.F ? trc(r.g.a, S.F, r.s, fm) : fm(r.g.a)}</td>${S.F ? `<td></td><td></td><td>${fo2(act(S.mo, r.s, S.F)[o2])}</td><td colspan="${nC - 5}"></td>` : `<td></td><td></td>${r.cells.map(({ c, x }) => { const v = u === 'rev' ? x.ar : x.aq; return `<td>${v ? trc(v, c, r.s, fm) : dash}</td>`; }).join('')}`}</tr>`).join('')
        + (gift && !searching ? `<tr class="kp2-sub"><td>ของแถมและอื่น ๆ</td><td>${fm(gift)}</td><td colspan="${nC - 2}"></td></tr>` : '') : '';
      noRow = wait || S.st || (searching && !noT.length) ? '' : `${searching ? '' : `<tr class="kp2-no"><td><button type="button" class="kp2-ex" id="kpNoT" aria-expanded="${open}"><i>›</i>สินค้าที่ไม่ได้ตั้งเป้า</button></td><td><span class="v">${fm(restA)}</span><small>${fmt(noT.length)} สินค้า${gift ? ' และของแถม' : ''}</small></td>${colsN(restC)}</tr>`}${lst}`;
    }
    const empty = !N && !(searching && noT.length && !S.st) ? `<tr><td colspan="${nC}"><div class="ui-empty"><b>ไม่พบสินค้า</b>${S.q || S.st ? 'ลองล้างคำค้นหาหรือตัวกรอง' : 'เดือนนี้ยังไม่ได้ตั้งเป้าสินค้า'}</div></td></tr>` : '';
    const cta = fut && !Object.keys(T[S.mo] || {}).length && ME.can_edit ? `<div class="ui-status warn" style="margin:0 24px 12px;"><b>เดือนนี้ยังไม่มีเป้า</b><span>กด "ตั้งเป้า" ด้านบน แล้วเลือก "คัดลอกเป้าเดือนก่อน" หรือ "คำนวณจากยอดขายจริง"</span></div>` : '';
    return `<div class="kp2-h kp2-th"><h2>${fut ? 'เป้าแยกตามสินค้า' : 'ผลงานแยกตามสินค้า'}${S.F ? ` <span class="kp-scope-l">${dot(S.F)}${esc(S.F)}</span>` : ''} ${info('kp-i-pt', inf)}${fut ? '' : ` <span class="kp2-s">% = เทียบเป้าเดือน${cur && !S.F ? ' · สี = เทียบเป้าถึงวันนี้' : ''}</span>`}</h2>${tools}</div>${cta}
      <div class="kp2-wrap"><table class="kp2-tb is-prod" id="kpProdTbl" data-no-sort data-no-page><colgroup>${cw.map(w => `<col style="width:${w}%">`).join('')}</colgroup><thead><tr>${head}</tr></thead><tbody>${body}${noRow || ''}${empty}</tbody><tfoot>${foot}</tfoot></table></div>${N > 10 ? `<div class="kp2-pg">${pager(N)}</div>` : ''}`;
  }

  /* ───── โหมดตั้งเป้า ───── */
  let editOrder = null;   // ลำดับแถวคงที่ระหว่างกรอก (ไม่กระโดด)
  function editRows() {
    const q = S.q.trim().toLowerCase();
    let rows = rowSkus(S.mo);
    if (!editOrder || editOrder.mo !== S.mo) editOrder = { mo: S.mo, list: rows.slice().sort((a, b) => rev3(S.mo, b) - rev3(S.mo, a) || nameOf(a).localeCompare(nameOf(b), 'th')) };
    rows.forEach(s => { if (!editOrder.list.includes(s)) editOrder.list.push(s); });
    let list = editOrder.list.filter(s => rows.includes(s));
    if (q) list = list.filter(s => (nameOf(s) + ' ' + s).toLowerCase().includes(q));
    return list;
  }
  // เทียบกับยอดขายจริงเดือนล่าสุดที่จบแล้ว · เหลือง = เกิน 2 เท่าหรือไม่ถึงครึ่ง และต่างกันตั้งแต่ 10,000 บาท (ยอดเล็ก ๆ ไม่ต้องเตือน)
  const HOT_MIN = 10000;
  function vsLast(t, la) {
    if (!(la > 0)) return `ไม่มียอด ${mShort(lastComplete(S.mo))}`;
    const hot = (t / la >= 2 || t / la <= .5) && Math.abs(t - la) >= HOT_MIN;
    return `<span${hot ? ' class="kp2-hot"' : ''}>${vsTxt(t, la)}</span>`;
  }
  function cellNote(s, c) {
    const t = tq(S.mo, s, c); if (t == null) return '&nbsp;';
    const m = Math.round(t * price(S.mo, s, c).v); return `${money(m)} · ${vsLast(m, act(lastComplete(S.mo), s, c)[1])}`;
  }
  function renderEdit(K) {
    const chs = S.F ? [S.F] : CH, lc = lastComplete(S.mo), ok = canEdit(S.mo);
    const list = editRows(), N = list.length; S.page = Math.max(1, Math.min(S.page, Math.ceil(N / S.per))); const view = list.slice((S.page - 1) * S.per, S.page * S.per), off = (S.page - 1) * S.per;
    const lockNote = K.st === 'past' ? (ok
      ? `<div class="ui-status warn"><b>เดือนนี้จบแล้ว</b><span>แก้ไขได้เฉพาะผู้ดูแลระบบ · บันทึกประวัติทุกการแก้ไข</span></div>`
      : `<div class="ui-status warn"><b><i class="ui-ic ic-lock"></i> เดือนนี้จบแล้ว ล็อกไว้</b><span>แก้ไขได้เฉพาะผู้ดูแลระบบ</span></div>`) : '';
    const cand = Object.keys(P).filter(s => !isGift(s) && !list.includes(s) && !rowSkus(S.mo).includes(s)).sort((a, b) => nameOf(a).localeCompare(nameOf(b), 'th'));
    const addDd = ok ? `<div class="ui-dd" id="kpAddDd"><button class="ui-dd-btn" type="button" data-dd="kpAddDd">เพิ่มสินค้า</button><div class="ui-dd-menu" style="max-height:320px;overflow-y:auto;min-width:240px;">
        <div class="ui-dd-h">สินค้าที่ยังไม่อยู่ในตาราง</div>${cand.length ? cand.map(s => `<button class="ui-dd-item" type="button" data-add="${s}">${esc(nameOf(s))} <span class="ui-code kp-code">${s}</span></button>`).join('') : '<div class="ui-dd-h">ครบทุกสินค้าแล้ว</div>'}</div></div>` : '';
    const growDd = ok ? `<div class="ui-dd" id="kpGrowDd"><button class="ui-dd-btn" type="button" data-dd="kpGrowDd">คำนวณจากยอดขายจริง</button><div class="ui-dd-menu kp-grow" style="right:0;left:auto;">
        <div class="ui-dd-h">ยอดขายจริงที่ใช้</div>
        <label class="kp-radio"><input type="radio" name="kpBase" value="last" checked> เดือนล่าสุดที่จบแล้ว (${mShort(lc)})</label>
        <label class="kp-radio"><input type="radio" name="kpBase" value="avg3"> เฉลี่ย 3 เดือน (${mShort(mAdd(lc, -2))}–${mShort(lc)})</label>
        <div class="ui-dd-h">ปรับเพิ่ม / ลด</div>
        <div class="kp-row"><input type="number" id="kpGrowPct" class="kp-in" value="10" step="1" style="width:72px;"> % <span class="ui-muted">(ติดลบได้)</span></div>
        <div class="ui-dd-h">ช่องที่ใส่</div>
        <label class="kp-radio"><input type="radio" name="kpScope" value="empty" checked> เฉพาะช่องที่ยังว่าง</label>
        <label class="kp-radio"><input type="radio" name="kpScope" value="all"> ทุกช่อง (แทนค่าเดิม)</label>
        <div class="kp-row" style="justify-content:flex-end;"><button class="btn btn-primary" type="button" id="kpGrowGo">ใช้กับ ${S.F ? esc(S.F) : 'ทุกช่องทาง'}</button></div></div></div>` : '';
    const tools = `<div class="kp-tools">
      <label class="kp-chk"><input type="checkbox" id="kpDisc" ${S.showDisc ? 'checked' : ''}> แสดงสินค้าเลิกผลิต</label>
      <input type="search" class="kp-search" id="kpSearch" placeholder="ค้นหาสินค้า / รหัส" value="${esc(S.q)}" aria-label="ค้นหาสินค้า">
      ${ok ? `<button class="btn btn-ghost" type="button" id="kpCopyPrev" data-tip="ใช้เป้าของ ${mShort(mAdd(S.mo, -1))} เป็นค่าเริ่มต้น"><i class="ui-ic ic-copy"></i> คัดลอกเป้าเดือนก่อน</button>${growDd}${addDd}
      <button class="btn btn-ghost" type="button" id="kpUndo" ${UNDO.length ? '' : 'disabled'} data-tip="ย้อนการแก้ไขล่าสุด (รวมการวางหลายช่อง)">ย้อนกลับ</button>` : ''}
      <button class="btn btn-ghost" type="button" id="kpHistBtn"><i class="ui-ic ic-clock"></i> ประวัติการแก้ไข</button></div>`;
    const cellH = (s, c, r, ci) => {
      const t = tq(S.mo, s, c), p = price(S.mo, s, c), la = act(lc, s, c);
      const tip = `ยอดขายจริง ${mShort(lc)} ${money(la[1])} (${fmt(la[0])} ชิ้น) · ราคาเฉลี่ยต่อชิ้น ${money(p.v)} (${priceNote(p)})`;
      return `<td class="kp2-e" data-tip="${esc(tip)}"><input class="kp-in" inputmode="numeric" autocomplete="off" data-r="${r}" data-c="${ci}" data-s="${s}" data-ch="${esc(c)}" value="${t != null ? fmt(t) : ''}" placeholder="${la[0] ? mShort(lc) + ' ' + fmt(la[0]) : ''}" ${ok ? '' : 'disabled'} aria-label="${esc(nameOf(s))} · ${esc(c)} (ชิ้น)">
        <small id="kprv-${r}-${ci}">${cellNote(s, c)}</small></td>`;
    };
    const cw = S.F ? [40, 30, 30] : [16, ...chs.map(() => 11.8), 13.2];
    const body = view.map((s, i) => `<tr>${nmCell(s)}${chs.map((c, ci) => cellH(s, c, off + i, ci)).join('')}<td class="kp2-e kp-etot" id="kprt-${off + i}"></td></tr>`).join('')
      || `<tr><td colspan="${chs.length + 2}"><div class="ui-empty"><b>ไม่พบสินค้า</b>ลองล้างคำค้นหา หรือกด "เพิ่มสินค้า"</div></td></tr>`;
    const foot = `<tr class="kp2-tot"><td>รวมเป้า ${mShort(S.mo)}</td>${chs.map((c, ci) => `<td id="kpft-${ci}"></td>`).join('')}<td id="kpft-all"></td></tr>
      <tr class="kp2-lc" id="kpLcRow"></tr>`;
    $('kpMain').innerHTML = `<div class="kp2">${lockNote}<section class="kp2-box">
      <div class="kp2-h kp2-th"><h2>เป้าจำนวนชิ้น ${mLong(S.mo)} ${info('kp-i-edit', `<b>จำนวนชิ้น</b> ต่อสินค้า ต่อช่องทาง ยอดเงินคำนวณจากราคาเฉลี่ยต่อชิ้น 3 เดือนก่อนเดือนเป้า<br><b>%</b> = เทียบยอดขายจริง ${mShort(lc)} ของช่องนั้น<br><b>แถบสี</b> = เกิน 2 เท่า หรือไม่ถึงครึ่ง และต่างกันตั้งแต่ ${fmt(HOT_MIN)} บาท<br><b>บันทึก</b> อัตโนมัติเมื่อออกจากช่อง · ช่องว่าง = ไม่มีเป้า<br><b>คีย์ลัด</b> Enter / ↓ ลงล่าง · ↑ ขึ้น · Tab ไปขวา · Esc ยกเลิก<br><b>วางจาก Excel</b> คัดลอกหลายช่องแล้ววางที่ช่องแรก<br><b>ลำดับสินค้า</b> เรียงตามยอดขาย 3 เดือนก่อน`)} <span class="kp2-s">% = เทียบยอดขายจริง ${mShort(lc)} · <span class="kp2-hot">แถบสี</span> = เกิน 2 เท่าหรือไม่ถึงครึ่ง (ต่างตั้งแต่ ${fmt(HOT_MIN)})</span></h2>${tools}</div>
      <div class="kp2-wrap"><table class="kp2-tb is-edit" data-no-sort data-no-page><colgroup>${cw.map(w => `<col style="width:${w}%">`).join('')}</colgroup><thead><tr><th>สินค้า</th>${chs.map(c => `<th>${dot(c)}${chLbl(c)}</th>`).join('')}<th>รวม</th></tr></thead>
      <tbody>${body}</tbody><tfoot>${foot}</tfoot></table></div>${N > 10 ? `<div class="kp2-pg">${pager(N)}</div>` : ''}</section></div>`;
    editTotals();
  }
  function editTotals() {
    const chs = S.F ? [S.F] : CH, list = editRows(), lc = lastComplete(S.mo); let aq = 0, ar = 0;
    const show = (q, r, la) => `<span class="v">${money(r)}</span><small>${fmt(q)} ชิ้น · ${vsLast(r, la)}</small>`;
    document.querySelectorAll('#kpMain .kp-etot[id^="kprt-"]').forEach(td => {
      const s = list[+td.id.slice(5)]; let q = 0, r = 0, any = false;
      chs.forEach(c => { const t = tq(S.mo, s, c); if (t != null) { any = true; q += t; r += Math.round(t * price(S.mo, s, c).v); } });
      td.innerHTML = any ? show(q, r, chs.reduce((a, c) => a + act(lc, s, c)[1], 0)) : '<span class="ui-muted">—</span>';
    });
    chs.forEach((c, ci) => {
      let q = 0, r = 0; Object.keys(T[S.mo] || {}).forEach(s => { const t = tq(S.mo, s, c); if (t != null) { q += t; r += Math.round(t * price(S.mo, s, c).v); } });
      aq += q; ar += r; const td = $('kpft-' + ci); if (td) td.innerHTML = q ? show(q, r, lcRows([c], 'rev')) : '<span class="ui-muted">—</span>';
    });
    const tdA = $('kpft-all'); if (tdA) tdA.innerHTML = aq ? show(aq, ar, lcRows(chs, 'rev')) : '<span class="ui-muted">—</span>';
    const lcTd = cs => `<td>${money(lcRows(cs, 'rev'))}<small>${fmt(lcRows(cs, 'qty'))} ชิ้น</small></td>`;
    const lr = $('kpLcRow'); if (lr) lr.innerHTML = `<td>ยอดขายจริง ${mShort(lc)}<small>เฉพาะ${lcName()}</small></td>${chs.map(c => lcTd([c])).join('')}${lcTd(chs)}`;
    const sv = $('kpSaved'); if (sv) sv.textContent = saveMsg;
    const ub = $('kpUndo'); if (ub) ub.disabled = !UNDO.length;
  }

  // แก้ค่า (ทุกทางผ่านตรงนี้ → เก็บประวัติ + ย้อนกลับได้)
  function setT(mo, s, c, v, batch) {
    const old = tq(mo, s, c), nu = v == null || v <= 0 ? null : Math.round(v);
    if (old === nu) return;
    if (nu == null) { if (T[mo] && T[mo][s]) { delete T[mo][s][c]; if (!Object.keys(T[mo][s]).length) delete T[mo][s]; } }
    else ((T[mo] ||= {})[s] ||= {})[c] = nu;
    batch.push({ mo, s, c, old, nu });
  }
  // แก้ค่าในหน้าแล้ว → บันทึกลงฐานข้อมูล (ถ้าไม่สำเร็จ คืนค่าเดิมทั้งก้อน)
  function setMsg(t) { saveMsg = t; const sv = $('kpSaved'); if (sv) sv.textContent = t; }
  function commit(batch, how, noUndo) {
    if (!batch.length) return 0;
    if (!noUndo) UNDO.push(batch);
    save(batch, how || '', noUndo);
    return batch.length;
  }
  // (2026-12-03) บันทึกทีละรายการตามลำดับที่แก้ — แก้ช่องเดิมเร็ว ๆ 2 ครั้ง ค่าเก่าจะไม่ไปทับค่าใหม่
  let saveQ = Promise.resolve(); const PEND = [];
  function save(batch, how, noUndo) { PEND.push(batch); saveQ = saveQ.then(() => saveNow(batch, how, noUndo)).catch(() => {}).then(() => { const i = PEND.indexOf(batch); if (i >= 0) PEND.splice(i, 1); }); return saveQ; }
  async function saveNow(batch, how, noUndo) {
    const mo = batch[0].mo, rows = batch.map(b => ({ s: b.s, c: b.c, q: b.nu }));
    setMsg('กำลังบันทึก…');
    try {
      for (let i = 0; i < rows.length; i += 300) await Auth.rpc('kpi_set_targets', { p_month: mo + '-01', p_rows: rows.slice(i, i + 300), p_how: how || null });
      const ts = new Date(), who = myName();
      if (CACHE[mo]) batch.forEach(b => CACHE[mo].HIST.unshift({ ts, who, how, ...b }));
      setMsg(`✓ บันทึกแล้ว ${ts.toTimeString().slice(0, 5)}`);
    } catch (e) {
      const tt = CACHE[mo] && CACHE[mo].T;
      if (tt) batch.slice().reverse().forEach(b => { const cur = tt[mo] && tt[mo][b.s] ? tt[mo][b.s][b.c] : undefined; if ((cur ?? null) !== (b.nu ?? null)) {   // ช่องนี้ถูกแก้ต่อแล้ว (รอบหลังยังรอบันทึก) → ให้รอบหลังคืนไปค่าก่อนหน้ารอบนี้ ถ้ารอบหลังพลาดด้วย
          for (const L of PEND) { if (L === batch) continue; const x = L.find(y => y.mo === b.mo && y.s === b.s && y.c === b.c); if (x) { x.old = b.old; break; } }
          return; }
        if (b.old == null) { if (tt[mo] && tt[mo][b.s]) { delete tt[mo][b.s][b.c]; if (!Object.keys(tt[mo][b.s]).length) delete tt[mo][b.s]; } } else ((tt[mo] ||= {})[b.s] ||= {})[b.c] = b.old; });
      if (!noUndo) { const i = UNDO.indexOf(batch); if (i >= 0) UNDO.splice(i, 1); }
      setMsg(''); toast('บันทึกไม่สำเร็จ ค่าที่แก้ถูกคืนกลับ: ' + (e.message || e));
      if (onPage()) render();
    }
  }
  const parseNum = t => { const v = String(t ?? '').replace(/[,\s฿]/g, ''); if (v === '') return null; const n = Number(v); return isFinite(n) && n >= 0 ? n : NaN; };

  /* ───── ป๊อปอัป / แจ้งเตือน (ไม่ใช้ alert ของ browser) ───── */
  function toast(msg) {
    let el = $('kpToast'); if (!el) { el = document.createElement('div'); el.id = 'kpToast'; el.className = 'kp-toast'; document.documentElement.appendChild(el); }
    el.classList.toggle('ui-light', document.body.classList.contains('light-theme'));
    el.textContent = msg; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2600);
  }
  function modal(html) {
    closeModal();
    const bg = document.createElement('div'); bg.className = 'kp-modal-bg'; bg.id = 'kpModal';
    bg.innerHTML = `<div class="kp-modal" role="dialog" aria-modal="true">${html}</div>`;
    bg.addEventListener('click', e => { if (e.target === bg) closeModal(); });
    document.body.appendChild(bg); const f = bg.querySelector('button'); if (f) f.focus();
    return bg;
  }
  function closeModal() { const m = $('kpModal'); if (m) m.remove(); }
  function ask(title, text, buttons) {   // buttons: [[label, fn, primary]]
    const bg = modal(`<h3>${title}</h3><p>${text}</p><div class="kp-modal-btns">${buttons.map((b, i) => `<button class="btn ${b[2] ? 'btn-primary' : 'btn-ghost'}" type="button" data-i="${i}">${b[0]}</button>`).join('')}</div>`);
    bg.querySelectorAll('[data-i]').forEach(btn => btn.addEventListener('click', () => { closeModal(); const f = buttons[+btn.dataset.i][1]; if (f) f(); }));
  }
  function showHistory() {
    const rows = (CACHE[S.mo] ? CACHE[S.mo].HIST : []), per = 10, pages = Math.max(1, Math.ceil(rows.length / per));
    if (histPage > pages) histPage = pages;
    const view = rows.slice((histPage - 1) * per, histPage * per);
    const btns = pages > 1 ? `<div class="ui-pager"><span>${rows.length} รายการ</span><div class="ui-pager-btns">${Array.from({ length: pages }, (_, i) => `<button type="button" data-hp="${i + 1}"${i + 1 === histPage ? ' aria-current="page"' : ''}>${i + 1}</button>`).join('')}</div></div>` : '';
    const bg = modal(`<h3><i class="ui-ic ic-clock"></i> ประวัติการแก้ไข · ${mLong(S.mo)}</h3>
      ${rows.length ? `<div class="table-wrap"><table class="ui-table hm-tbl" data-no-sort data-no-page><thead><tr><th>เวลา</th><th>ผู้แก้</th><th>สินค้า</th><th>ช่องทาง</th><th class="num">จาก</th><th class="num">เป็น</th></tr></thead><tbody>
      ${view.map(h => `<tr><td>${h.ts.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })} ${h.ts.toTimeString().slice(0, 5)}</td><td>${esc(h.who)}${h.how ? `<br><small class="ui-muted">${esc(h.how)}</small>` : ''}</td><td>${esc(nameOf(h.s))}</td><td>${esc(h.c)}</td><td class="num">${h.old == null ? '—' : fmt(h.old)}</td><td class="num">${h.nu == null ? '—' : fmt(h.nu)}</td></tr>`).join('')}</tbody></table></div>${btns}`
        : '<div class="ui-empty"><b>ยังไม่มีการแก้ไขในเดือนนี้</b>ระบบบันทึกผู้แก้ไข เวลา ค่าเดิม และค่าใหม่ทุกครั้ง</div>'}
      <div class="kp-modal-btns"><button class="btn btn-ghost" type="button" data-close>ปิด</button></div>`);
    bg.querySelector('.kp-modal').classList.add('is-wide');
    bg.querySelector('[data-close]').addEventListener('click', closeModal);
    bg.querySelectorAll('[data-hp]').forEach(b => b.addEventListener('click', () => { histPage = +b.dataset.hp; showHistory(); }));
  }

  /* ───── การกระทำ ───── */
  function copyPrev() {
    const src = mAdd(S.mo, -1), chs = S.F ? [S.F] : CH, has = T[src] && Object.keys(T[src]).length;
    if (!has) { toast(`${mLong(src)} ยังไม่มีเป้าให้คัดลอก`); return; }
    const run = mode => {
      const batch = [];
      Object.keys(T[src]).forEach(s => chs.forEach(c => { const v = tq(src, s, c); if (v == null) return; if (mode === 'empty' && tq(S.mo, s, c) != null) return; setT(S.mo, s, c, v, batch); }));
      const n = commit(batch, 'คัดลอกเป้าเดือนก่อน'); render(); toast(n ? `คัดลอกแล้ว ${fmt(n)} ช่อง` : 'ไม่มีช่องที่ต้องเปลี่ยน');
    };
    const cur = chs.some(c => Object.keys(T[S.mo] || {}).some(s => tq(S.mo, s, c) != null));
    if (!cur) { run('all'); return; }
    ask('คัดลอกเป้าเดือนก่อน', `เดือนนี้มีเป้าอยู่แล้วบางช่อง เลือกวิธีคัดลอกเป้าของ ${mLong(src)}`, [['เฉพาะช่องที่ยังว่าง', () => run('empty'), true], ['ทับทุกช่อง', () => run('all')], ['ยกเลิก', null]]);
  }
  function growFromActual() {
    const base = (document.querySelector('input[name="kpBase"]:checked') || {}).value || 'last';
    const scope = (document.querySelector('input[name="kpScope"]:checked') || {}).value || 'empty';
    const pct = parseFloat(($('kpGrowPct') || {}).value); if (!isFinite(pct)) { toast('กรอก % ให้ถูกต้อง'); return; }
    const lc = lastComplete(S.mo), ms = base === 'last' ? [lc] : [mAdd(lc, -2), mAdd(lc, -1), lc], chs = S.F ? [S.F] : CH, batch = [];
    editRows().forEach(s => chs.forEach(c => {
      if (scope === 'empty' && tq(S.mo, s, c) != null) return;
      const v = ms.reduce((a, m) => a + Math.max(0, act(m, s, c)[0]), 0) / ms.length;
      if (v > 0) setT(S.mo, s, c, nice(v * (1 + pct / 100)), batch);
    }));
    const n = commit(batch, `ยอดขายจริง ${base === 'last' ? mShort(lc) : 'เฉลี่ย 3 เดือน'} ${pct >= 0 ? '+' : ''}${pct}%`);
    render(); toast(n ? `ตั้งเป้าแล้ว ${fmt(n)} ช่อง` : 'ไม่มีช่องที่ต้องเปลี่ยน');
  }
  function undo() {
    const b = UNDO[UNDO.length - 1]; if (!b) return;
    if (b[0].mo !== S.mo) { toast(`การแก้ล่าสุดอยู่เดือน ${mLong(b[0].mo)} — เปลี่ยนเดือนก่อนแล้วค่อยย้อนกลับ`); return; }
    UNDO.pop();
    const back = []; b.slice().reverse().forEach(x => setT(x.mo, x.s, x.c, x.old, back));
    commit(back, 'ย้อนกลับ', true); render(); toast(`ย้อนกลับ ${fmt(back.length)} ช่องแล้ว`);
  }
  function focusCell(r, c) {
    const per = S.per, page = Math.floor(r / per) + 1;
    if (page !== S.page) { S.page = page; render(); }
    const el = document.querySelector(`.kp-in[data-r="${r}"][data-c="${c}"]`); if (el) { el.focus(); el.select(); }
  }
  function commitInput(el) {
    const v = parseNum(el.value);
    if (Number.isNaN(v)) { el.classList.add('is-err'); toast('กรอกเป็นตัวเลขจำนวนชิ้นเท่านั้น'); const t = tq(S.mo, el.dataset.s, el.dataset.ch); el.value = t != null ? fmt(t) : ''; setTimeout(() => el.classList.remove('is-err'), 1200); return; }
    const batch = []; setT(S.mo, el.dataset.s, el.dataset.ch, v, batch);
    if (commit(batch, '')) {
      const t = tq(S.mo, el.dataset.s, el.dataset.ch), rv = $(`kprv-${el.dataset.r}-${el.dataset.c}`);
      el.value = t != null ? fmt(t) : '';
      if (rv) rv.innerHTML = cellNote(el.dataset.s, el.dataset.ch);
      el.classList.remove('is-saved'); void el.offsetWidth; el.classList.add('is-saved');
      editTotals(); renderCards(ctx(S.mo)); if (window.UI) UI.fit();
    } else { const t = tq(S.mo, el.dataset.s, el.dataset.ch); el.value = t != null ? fmt(t) : ''; }
  }
  function pasteGrid(el, text) {
    const lines = text.replace(/\r/g, '').split('\n'); while (lines.length && lines[lines.length - 1] === '') lines.pop();
    const grid = lines.map(l => l.split('\t')), list = editRows(), chs = S.F ? [S.F] : CH, r0 = +el.dataset.r, c0 = +el.dataset.c, batch = [];
    let bad = 0;
    grid.forEach((row, i) => row.forEach((val, j) => {
      const s = list[r0 + i], c = chs[c0 + j]; if (!s || !c) return;
      const v = parseNum(val); if (Number.isNaN(v)) { bad++; return; }
      setT(S.mo, s, c, v, batch);
    }));
    const n = commit(batch, 'วางจาก Excel'); render(); focusCell(r0, c0);
    toast(`วางแล้ว ${fmt(n)} ช่อง${bad ? ` · ข้าม ${bad} ช่องที่ไม่ใช่ตัวเลข` : ''}`);
  }

  /* ───── ผูก event ───── */
  document.addEventListener('click', e => {
    if (!onPage()) return;
    const t = e.target;
    const b = t.closest('button');
    if (!t.closest('.ads-info-wrap')) document.querySelectorAll('.ads-info-popover').forEach(p => { p.style.display = 'none'; });
    if (!t.closest('.ui-dd')) document.querySelectorAll('#page-kpi .ui-dd.is-open').forEach(d => d.classList.remove('is-open'));
    if (!b) return;
    if (b.closest('#kpMonthPresets') && b.dataset.p) { if (typeof drpClose === 'function') drpClose('kpDrp'); goMonth(presetMonth(b.dataset.p)); return; }
    if (b.closest('#kpMode')) { S.mode = b.dataset.m; S.page = 1; S.st = ''; editOrder = null; render(); return; }
    if (b.closest('#kpUnit')) { S.unit = b.dataset.u; S.page = 1; render(); return; }
    if (b.closest('#kpStFilter')) { S.st = b.dataset.st; S.page = 1; render(); return; }
    if (b.closest('#kpCv')) { S.cv = b.dataset.cv; render(); return; }   // (2026-11-03) สลับกราฟ รายวัน / สะสม
    if (b.id === 'kpNoT') { S.noOpen = !S.noOpen; render(); return; }
    if (b.dataset.pg) { S.page = +b.dataset.pg; render(); return; }
    if (b.dataset.dd) { const d = $(b.dataset.dd); const open = !d.classList.contains('is-open'); document.querySelectorAll('#page-kpi .ui-dd.is-open').forEach(x => x.classList.remove('is-open')); d.classList.toggle('is-open', open); return; }
    if (b.dataset.add) { (ADDED[S.mo] ||= new Set()).add(b.dataset.add); const s = b.dataset.add; render(); const r = editRows().indexOf(s); if (r >= 0) focusCell(r, 0); toast(`เพิ่ม ${nameOf(s)} แล้ว`); return; }
    if (b.id === 'kpCopyPrev') { copyPrev(); return; }
    if (b.id === 'kpGrowGo') { $('kpGrowDd').classList.remove('is-open'); growFromActual(); return; }
    if (b.id === 'kpUndo') { undo(); return; }
    if (b.id === 'kpHistBtn') { histPage = 1; showHistory(); return; }
  });
  document.addEventListener('click', e => {   // เรียงตาราง
    if (!onPage()) return;
    const h = e.target.closest('#kpProdTbl th[data-sort]'); if (!h) return;
    const k = h.dataset.sort; S.sort = S.sort.k === k ? { k, d: -S.sort.d } : { k, d: k === 'name' || k === 'gap' ? 1 : -1 }; S.page = 1; render();
  });
  document.addEventListener('change', e => {
    if (!onPage()) return;
    const t = e.target;
    if (t.id === 'kpMonth') { if (t.value && t.value !== S.mo) goMonth(t.value); return; }
    if (t.id === 'filterChannel') { S.page = 1; S.st = ''; S.sort = { k: 'gap', d: 1 }; render(); return; }
    if (t.classList.contains('kp-per')) { S.per = +t.value; S.page = 1; render(); return; }
    if (t.id === 'kpDisc') { S.showDisc = t.checked; S.page = 1; render(); return; }
    if (t.classList.contains('kp-in') && t.dataset.s) { commitInput(t); }
  });
  let qTimer = null;
  document.addEventListener('input', e => {
    if (!onPage() || e.target.id !== 'kpSearch') return;
    clearTimeout(qTimer); const v = e.target.value;
    qTimer = setTimeout(() => { S.q = v; S.page = 1; render(); const s = $('kpSearch'); if (s) { s.focus(); s.setSelectionRange(v.length, v.length); } }, 250);
  });
  // คลิกช่อง = เลือกทั้งช่อง พิมพ์ทับได้ทันทีแบบ Excel (กันเมาส์ปล่อยแล้วยกเลิกการเลือก)
  document.addEventListener('focusin', e => { const t = e.target; if (t.classList && t.classList.contains('kp-in') && t.dataset.s) { t._orig = t.value; t.select(); t._justFocused = true; } });
  document.addEventListener('mouseup', e => { const t = e.target; if (t._justFocused) { t._justFocused = false; if (t.selectionStart === t.selectionEnd) t.select(); } });
  document.addEventListener('keydown', e => {
    const el = e.target;
    if (!onPage()) return;
    if (e.key === 'Escape' && $('kpModal')) { closeModal(); return; }
    if (!el.classList || !el.classList.contains('kp-in') || !el.dataset.s) return;
    const r = +el.dataset.r, c = +el.dataset.c, ncol = (S.F ? 1 : CH.length);
    const go = (rr, cc) => { if (rr < 0 || cc < 0 || cc >= ncol || rr >= editRows().length) return; e.preventDefault(); el.blur(); focusCell(rr, cc); };
    if (e.key === 'Enter') { go(e.shiftKey ? r - 1 : r + 1, c); if (r + 1 >= editRows().length && !e.shiftKey) { e.preventDefault(); el.blur(); } }
    else if (e.key === 'ArrowDown') go(r + 1, c);
    else if (e.key === 'ArrowUp') go(r - 1, c);
    else if (e.key === 'ArrowRight' && el.selectionStart === el.value.length && el.selectionEnd === el.value.length) go(r, c + 1);
    else if (e.key === 'ArrowLeft' && el.selectionStart === 0 && el.selectionEnd === 0) go(r, c - 1);
    else if (e.key === 'Escape') { el.value = el._orig ?? el.value; el.blur(); }
  });
  document.addEventListener('paste', e => {
    const el = e.target; if (!onPage() || !el.classList || !el.classList.contains('kp-in') || !el.dataset.s) return;
    const text = (e.clipboardData || window.clipboardData).getData('text');
    if (!/[\t\n]/.test(text.replace(/\n$/, ''))) return;   // ค่าเดียว → วางปกติ
    e.preventDefault(); pasteGrid(el, text);
  });

  // ใช้จากปุ่มใน HTML
  window.kpSetChannel = c => { const sel = $('filterChannel'); if (sel) sel.value = c; S.page = 1; S.st = ''; S.sort = { k: 'gap', d: 1 }; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  window.kpOpenSku = s => { if (typeof openSkuAnalysis === 'function') openSkuAnalysis(s); };

  const SKEL = `<div class="hm-head"><div><div class="skeleton" style="height:22px;width:200px;margin-bottom:8px;"></div><div class="skeleton" style="height:13px;width:260px;"></div></div></div>
    <div class="skeleton" style="height:430px;border-radius:6px;"></div><div class="hm-gap"></div><div class="skeleton" style="height:520px;border-radius:6px;"></div>`;
  const root = () => $('kpPaneMain') || $('page-kpi');   // (2026-10-21) หน้า KPI มีแท็บ → วาดในกล่องของแท็บแรก
  function shell() {
    const pg = root();
    if (!$('kpHead')) pg.innerHTML = `<div class="hm-head" id="kpHead"></div><div id="kpNote"></div><section id="kpCards" aria-label="ตัวเลขหลัก" style="display:none;"></section><div id="kpMain"></div>`;
  }
  let seq = 0;
  async function goMonth(mo, force) {
    const my = ++seq, pg = root();
    if (!CACHE[mo] || force) { if (!CACHE[S.mo || mo]) pg.innerHTML = SKEL; else pg.style.opacity = '.55'; }
    let got;
    try { got = await load(mo, force); }
    catch (e) { if (my !== seq) return; pg.style.opacity = ''; pg.innerHTML = `<div class="error-banner" style="display:block;">โหลดข้อมูลเป้าหมาย KPI ไม่สำเร็จ: ${esc(e.message || e)}</div>`; return; }
    if (my !== seq) return;
    pg.style.opacity = '';
    if (S.mo !== got) { S.mo = got; S.page = 1; S.st = ''; editOrder = null; }
    shell(); render();
  }
  // เรียกจาก dashboard: เข้าหน้า (reload = true → ดึงยอดล่าสุด) / เปลี่ยนธีม (reload = false)
  window.renderKpiPage = reload => { if (!S.mo || reload) return goMonth(S.mo, true); use(S.mo); shell(); render(); };

  if (!document.getElementById('kpStyle')) {
    const st = document.createElement('style'); st.id = 'kpStyle'; st.textContent = `/* ===== เป้าหมาย KPI (2026-12-24) — กล่อง / ตาราง แบบเดียวกับหน้าภาพรวมยอดขาย ===== */
.kp2 { display:flex; flex-direction:column; gap:16px; font-variant-numeric:tabular-nums; }
.kp2-box, #kpCards { background:var(--bg2); border:1px solid var(--panel-line,var(--border)); border-radius:6px; box-shadow:var(--sh,none); font-variant-numeric:tabular-nums; }
#kpCards { margin-bottom:16px; }
.kp2-lb { display:block; min-height:20px; line-height:20px; font-size:14px; color:var(--text2); }
.kp2-s { font-size:13px; color:var(--text3); font-weight:400; }
.kp-c-good { color:var(--good); } .kp-c-bad { color:var(--bad); }
.kp2-top { display:grid; grid-template-columns:330px minmax(0,1fr); }
.kp2-l { padding:20px 24px; } .kp2-r { padding:20px 24px 12px; border-left:1px solid var(--border); min-width:0; }
.kp2-big { display:block; margin:2px 0 6px; font-size:52px; font-weight:700; line-height:1.15; letter-spacing:-.02em; color:var(--text); }
.kp2-wt { display:block; margin:6px 0 10px; font-size:24px; font-weight:700; color:var(--text); }
.kp2-lb .kp-saved { float:right; }
.kp2-mid { height:100%; display:flex; align-items:center; justify-content:center; }
.kp2-kv { display:flex; justify-content:space-between; font-size:13px; line-height:1.8; color:var(--text3); }
.kp2-kv b { font-size:14px; font-weight:600; color:var(--text); } .kp2-kv b.kp-c-good { color:var(--good); } .kp2-kv b.kp-c-bad { color:var(--bad); }
.kp2-l2 { margin-top:16px; padding-top:14px; border-top:1px solid var(--border); } .kp2-l2 b { display:block; font-size:24px; line-height:1.4; color:var(--text); }
.kp2-h { display:flex; justify-content:space-between; align-items:center; gap:10px 16px; flex-wrap:wrap; }
.kp2-h h2 { display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin:0; font-size:16px; font-weight:700; color:var(--text); }
.kp2-th { padding:20px 24px 14px; }
.kp2-chart { position:relative; height:270px; margin-top:8px; }
.kp2-n { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); border-top:1px solid var(--border); } .kp2-n.is-top { border-top:0; }
.kp2-n > div { padding:14px 22px; border-left:1px solid var(--border); } .kp2-n > div:first-child { border-left:0; padding-left:24px; }
.kp2-n b { display:block; font-size:24px; line-height:1.35; color:var(--text); }
.kp2-key { display:flex; gap:18px; font-size:13px; color:var(--text2); } .kp2-key i { display:inline-block; width:22px; height:11px; margin-right:6px; vertical-align:-1px; background:var(--text2); }
.kp2-key i.is-pj { background:repeating-linear-gradient(115deg,var(--text2) 0 2px,transparent 2px 6px); }
/* ตาราง */
.kp2-tb { width:100%; border-collapse:collapse; table-layout:fixed; font-size:14px; }
.kp2-tb th { padding:0 6px 10px; border:0; border-bottom:1px solid var(--border); background:none; font-size:13px; font-weight:500; color:var(--text3); text-align:center; white-space:nowrap; text-transform:none; letter-spacing:0; }
.kp2-tb td { height:66px; padding:4px 6px; border:0; border-bottom:1px solid var(--row-border,var(--border)); background:none; color:var(--text); text-align:center; }
.kp2-tb th:first-child, .kp2-tb td:first-child { text-align:left; padding-left:24px; } .kp2-tb th:last-child, .kp2-tb td:last-child { padding-right:24px; }
.kp2-tb th[data-sort] { cursor:pointer; user-select:none; } .kp2-tb th[data-sort]:hover { color:var(--text); }
.kp2-tb th[aria-sort="descending"]::after { content:"↓"; margin-left:4px; color:var(--accent-text); } .kp2-tb th[aria-sort="ascending"]::after { content:"↑"; margin-left:4px; color:var(--accent-text); }
.kp2-tb small { display:block; font-size:12px; font-weight:400; line-height:1.5; color:var(--text3); } .kp2-tb small.kp2-w { color:var(--warn-text,var(--text2)); }
.kp2-tb .v { display:block; font-size:16px; font-weight:700; line-height:1.4; } .kp2-tb td b { font-weight:600; }
.kp2-tb tbody tr:hover td { background:color-mix(in srgb,var(--text3) 5%,transparent); }
.kp2-tb tbody tr:last-child td { border-bottom:0; }
.kp2-tb tr.kp2-tot td { border-top:2px solid var(--tot-line,var(--border)); border-bottom:0; font-weight:700; } .kp2-tb tr.kp2-lc td { height:56px; border-top:1px solid var(--row-border,var(--border)); color:var(--text2); }
.kp2-tb th .ui-chdot, .kp2-ch .ui-chdot, .kp-scope-l .ui-chdot { margin-right:6px; }
.kp2-ch { font-size:15px; font-weight:700; } .kp2-ch.is-link, .kp-nm.is-link { cursor:pointer; } .kp2-ch.is-link:hover, .kp-nm.is-link:hover { color:var(--accent-text); text-decoration:underline; }
/* แถบเทียบเป้าของช่องทาง: เส้นทึบ = เป้าถึงวันนี้ · เส้นประ = เป้าเดือน */
.kp2-tb th.kp2-axh, .kp2-tb td.kp2-ln { padding-left:0; padding-right:0; }
.kp2-ax { position:relative; height:18px; color:var(--text2); } .kp2-ax span { position:absolute; transform:translateX(-50%); white-space:nowrap; }
td.kp2-ln { position:relative; overflow:hidden; } td.kp2-ln::before, td.kp2-ln::after { content:""; position:absolute; top:0; bottom:0; width:0; z-index:2; pointer-events:none; }
td.kp2-ln::before { left:var(--x); border-left:2px solid var(--text); } td.kp2-ln::after { left:var(--y); border-left:1px dashed var(--text3); }
td.kp2-ln > div { position:relative; height:26px; background:color-mix(in srgb,var(--text3) 13%,transparent); }
td.kp2-ln u, td.kp2-ln b { position:absolute; left:0; top:0; bottom:0; } td.kp2-ln b { background:var(--c); } td.kp2-ln u { background:repeating-linear-gradient(115deg,var(--c) 0 2px,transparent 2px 6px); opacity:.75; }
/* แถบผลต่างของสินค้า: ซ้าย = ต่ำกว่าเป้า · ขวา = สูงกว่าเป้า */
.kp2-tb td.kp2-z { position:relative; padding:0; } td.kp2-z::before { content:""; position:absolute; left:var(--z); top:0; bottom:0; width:1px; background:var(--text3); opacity:.55; }
td.kp2-z i { position:absolute; top:50%; height:24px; margin-top:-12px; } td.kp2-z i.neg { right:calc(100% - var(--z)); background:color-mix(in srgb,var(--bad) 75%,var(--bg2)); } td.kp2-z i.pos { left:var(--z); background:color-mix(in srgb,var(--good) 75%,var(--bg2)); }
.kp2-tb th.kp2-zh { position:relative; } .kp2-zh span { position:absolute; top:0; } .kp2-zh span:first-child { right:calc(100% - var(--z) + 8px); } .kp2-zh span:last-child { left:calc(var(--z) + 8px); }
/* ช่องสินค้า × ช่องทาง */
.kp2-tb td.kp2-hc { padding:4px 3px; } .kp2-tb td.kp2-hc:last-child { padding-right:24px; } td.kp2-hc > div { padding:7px 0; border-radius:4px; line-height:1.35; }
td.kp2-hc b { display:block; font-size:15px; } td.kp2-hc b.is-no { font-size:12px; font-weight:400; color:var(--text3); } td.kp2-hc > div small { color:var(--text2); }
td.kp2-hc .g1 { background:color-mix(in srgb,var(--good) 16%,transparent); } td.kp2-hc .b1 { background:color-mix(in srgb,var(--bad) 7%,transparent); } td.kp2-hc .b2 { background:color-mix(in srgb,var(--bad) 17%,transparent); } td.kp2-hc .b3 { background:color-mix(in srgb,var(--bad) 30%,transparent); }
.kp2-ex { display:inline-flex; align-items:center; gap:8px; padding:0; border:0; background:none; color:var(--text); font:inherit; font-weight:600; text-align:left; cursor:pointer; } .kp2-ex:hover { color:var(--accent-text); }
.kp2-ex i { display:inline-block; font-style:normal; color:var(--text3); transition:transform .15s; } .kp2-ex[aria-expanded="true"] i { transform:rotate(90deg); }
.kp2-tb tr.kp2-sub td { height:48px; background:color-mix(in srgb,var(--text3) 7%,transparent); } .kp2-tb tr.kp2-sub td:first-child { padding-left:40px; } .kp2-sub .kp-nm { font-weight:400; }
.kp2-pg { padding:4px 24px 14px; }
.kp-nm { font-size:15px; font-weight:700; color:var(--text); } .kp-nmc .kp-nm { margin-right:4px; } .kp-nmc .ui-badge { margin-left:0; font-size:11px; font-weight:500; }
.kp-nmc { white-space:normal; line-height:1.4; }
.kp-code { display:block; margin-top:1px; font-size:12px; color:var(--text3); } .ui-dd-item .kp-code { display:inline; margin-left:6px; }
.kp-scope-l { display:inline-flex; align-items:center; font-size:14px; font-weight:400; color:var(--text2); }
@media (max-width:900px) { .kp2-top, .kp2-n { grid-template-columns:1fr; } .kp2-r { border-left:0; border-top:1px solid var(--border); } .kp2-n > div { border-left:0; padding-left:24px; } .kp2-wrap { overflow-x:auto; } .kp2-tb { min-width:980px; } }
/* แถบเครื่องมือของแผง */
.kp-tools { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.kp-search { width:200px; padding:6px 10px; border:1px solid var(--border); border-radius:var(--r-sm); background:var(--bg); color:var(--text); font:inherit; font-size:13px; }
.kp-search:focus { outline:none; border-color:var(--accent); }
.kp-chk { display:inline-flex; align-items:center; gap:6px; font-size:13px; color:var(--text2); cursor:pointer; white-space:nowrap; }
.kp-chk input, .kp-radio input { accent-color:var(--accent); }
.kp-saved { font-size:12px; color:var(--good); white-space:nowrap; }
.ui-pager select { margin-left:4px; padding:2px 6px; border:1px solid var(--border); border-radius:var(--r-sm); background:var(--bg2); color:var(--text); font:inherit; font-size:12px; }
/* โหมดตั้งเป้า */
.kp2-tb.is-edit td.kp2-e { height:86px; }
.kp2-hot { padding:0 6px; border-radius:4px; background:color-mix(in srgb,var(--warn) 22%,transparent); color:var(--text); }
.kp-in { width:92px; max-width:100%; box-sizing:border-box; height:32px; padding:4px 6px; border:1px solid var(--border); border-radius:var(--r-sm); background:var(--bg); color:var(--text);
  font:inherit; font-size:15px; font-weight:600; text-align:center; font-variant-numeric:tabular-nums; }
.kp-in::placeholder { color:var(--text3); font-weight:400; font-size:12px; opacity:1; }
.kp-in:focus { outline:none; border-color:var(--accent); box-shadow:0 0 0 2px var(--accent-soft); }
.kp-in:disabled { border-color:transparent; background:transparent; color:var(--text2); }
.kp-in.is-saved { animation:kpSaved 1.3s ease; }
.kp-in.is-err { border-color:var(--bad); box-shadow:0 0 0 2px color-mix(in srgb, var(--bad) 22%, transparent); }
@keyframes kpSaved { 0% { border-color:var(--good); box-shadow:0 0 0 2px color-mix(in srgb, var(--good) 28%, transparent); } 100% { } }
.kp-grow { padding:6px 4px 10px; min-width:270px; }
.kp-radio { display:flex; align-items:center; gap:8px; padding:5px 12px; font-size:13px; color:var(--text2); cursor:pointer; }
.kp-row { display:flex; align-items:center; gap:8px; padding:4px 12px; font-size:13px; color:var(--text2); }
.kp-grow .kp-in { font-weight:400; }
/* ป๊อปอัป + แจ้งเตือน */
.kp-modal-bg { position:fixed; inset:0; z-index:400; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,.45); }
.kp-modal { width:min(640px, 92vw); padding:18px 20px; border:1px solid var(--border); border-radius:12px; background:var(--bg2); box-shadow:var(--shadow-pop); color:var(--text2); font-size:13px; }
.kp-modal.is-wide { width:min(780px, 92vw); }
.kp-modal h3 { margin:0 0 8px; font-size:16px; font-weight:600; color:var(--text); }
.kp-modal p { margin:0 0 14px; line-height:1.7; }
.kp-modal-btns { display:flex; justify-content:flex-end; gap:8px; margin-top:14px; }
.kp-toast { position:fixed; right:22px; bottom:22px; z-index:450; max-width:360px; padding:10px 14px; border-radius:10px; background:var(--text); color:var(--bg);
  font-family:var(--font); font-size:13px; box-shadow:var(--shadow-pop); opacity:0; transform:translateY(8px); transition:opacity .2s, transform .2s; pointer-events:none; }
.kp-toast.on { opacity:1; transform:none; }
`; document.head.appendChild(st);
  }
})();
