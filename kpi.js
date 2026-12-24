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
  const PACE_UP = 1.0, PACE_DN = 1.0, FIN_NEAR = 1.0;   // (2026-10-30) เหลือ 2 สี: ตั้งแต่ 100% ของ "ควรได้ถึงวันนี้" = เขียว · ต่ำกว่า 100% = แดง (เดือนที่จบ: ถึงเป้า / ไม่ถึงเป้า)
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
  const S = { mo: null, F: '', unit: 'rev', mode: 'track', sort: { k: 't', d: -1 }, page: 1, per: 25, q: '', st: '', showDisc: true, cv: 'day' };   // (2026-11-11) ค่าเริ่ม = แสดงสินค้าเลิกผลิตที่ยังมียอดขาย (ยังขายของที่เหลือ ~1.6 ล้าน / เดือน) · ติ๊กออกเพื่อซ่อนได้   // cv = มุมมองกราฟ: day รายวัน (ค่าเริ่ม) / cum สะสม
  const ADDED = {}, UNDO = [];
  let saveMsg = '', histPage = 1;
  const canEdit = mo => !!ME.can_edit && (mo >= CUR || !!ME.is_admin);
  const myName = () => (window.Auth && Auth.perm && (Auth.perm.name || Auth.perm.email)) || 'คุณ';

  function soldRecently(mo, s) { return [...prev3(mo), mo].some(m => CH.some(c => act(m, s, c)[0] > 0)); }
  function rowSkus(mo) {
    return Object.keys(P).filter(s => !isGift(s) && (hasT(mo, s) || (ADDED[mo] && ADDED[mo].has(s)) ||
      (soldRecently(mo, s) && (['Existing', 'NPD'].includes(P[s].status) || S.showDisc))));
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
  function status(K, g) {
    if (g.t == null || g.t <= 0) return { k: 'none', c: 'flat', l: g.a > 0 ? 'ไม่มีเป้า' : '—' };
    if (K.st === 'future') return { k: 'future', c: 'flat', l: 'ยังไม่เริ่ม' };
    if (K.st === 'past') { const r = g.a / g.t; return r >= 1 ? { k: 'good', c: 'good', l: 'ถึงเป้า' } : { k: 'bad', c: 'bad', l: 'ไม่ถึงเป้า' }; }
    if (g.ot > 0 && g.ex > 0) { const r = g.oa / g.ex; return r >= PACE_UP ? { k: 'good', c: 'good', l: 'ถึง / นำเป้า' } : { k: 'bad', c: 'bad', l: 'ช้ากว่าเป้า' }; }
    return g.a >= g.t ? { k: 'good', c: 'good', l: 'ถึงเป้าแล้ว' } : { k: 'wait', c: 'flat', l: 'รอสิ้นเดือน' };
  }
  const barColor = c => c === 'good' ? 'var(--good)' : c === 'mid' ? 'var(--accent)' : c === 'bad' ? 'var(--bad)' : 'var(--text3)';
  // (2026-11-03) ป้ายสถานะ / นำ-ช้า / ผลต่าง = ui-chip แบบเดียวกับทุกหน้า (เขียว = ถึง / นำ · แดง = ไม่ถึง / ช้า · เทา = ไม่มีเป้า / รอสิ้นเดือน)
  const badge = st => st.k === 'none' && st.l === '—' ? '<span class="ui-muted">—</span>'
    : `<span class="ui-chip ${st.c === 'good' ? 'up' : st.c === 'bad' ? 'dn' : ''}">${st.l}</span>`;
  function prog(g, st, tick, wide) {
    if (g.t == null || g.t <= 0) return `<div class="kp-p flat">${g.a > 0 ? 'ไม่มีเป้า' : ''}</div>`;
    const pct = g.a / g.t * 100, w = Math.max(0, Math.min(100, pct));
    const tk = tick != null ? `<i style="left:${Math.min(100, tick * 100).toFixed(1)}%"></i>` : '';
    return `<div class="kp-p ${st.c}${wide ? ' is-wide' : ''}"><span class="kp-bar" style="--c:${barColor(st.c)}"><b style="width:${w.toFixed(1)}%"></b>${tk}</span><span class="kp-pct">${pct.toFixed(pct > 0 && pct < 1 ? 1 : 0)}%</span></div>`;
  }
  // (2026-10-12) "เทียบเป้าถึงวันนี้" = ทำได้ ÷ ควรได้ถึงวันที่ข้อมูลมี (เฉพาะออนไลน์) · 100% = ตรงเป้า · แถบเต็มที่ 150% · ขีด = 100%
  const paceOf = g => g.ot > 0 && g.ex > 0 ? g.oa / g.ex : null;
  function paceProg(g, st, wide) {
    const r = paceOf(g); if (r == null) return prog(g, st, null, wide);
    const w = Math.max(0, Math.min(1.5, r)) / 1.5 * 100, pct = r * 100;
    return `<div class="kp-p ${st.c}${wide ? ' is-wide' : ''}"><span class="kp-bar" style="--c:${barColor(st.c)}"><b style="width:${w.toFixed(1)}%"></b><i style="left:66.7%"></i></span><span class="kp-pct">${pct.toFixed(pct > 0 && pct < 1 ? 1 : 0)}%</span></div>`;
  }
  function ofTarget(g, wide) {   // % ของเป้าทั้งเดือน สีเทา (ตัวแทน / MT ที่สั่งเป็นก้อน)
    if (g.t == null || g.t <= 0) return `<div class="kp-p flat">${g.a > 0 ? 'ไม่มีเป้า' : ''}</div>`;
    const pct = g.a / g.t * 100, w = Math.max(0, Math.min(100, pct));
    return `<div class="kp-p flat${wide ? ' is-wide' : ''}"><span class="kp-bar" style="--c:var(--text3)"><b style="width:${w.toFixed(1)}%"></b></span><span class="kp-pct">${pct.toFixed(pct > 0 && pct < 1 ? 1 : 0)}%</span></div>`;
  }
  const lagDays = iso => iso && YEST ? Math.round((Date.parse(YEST) - Date.parse(iso)) / 864e5) : 0;
  // (2026-10-12) คำอธิบายแถบ ใต้หัวตาราง (เดือนปัจจุบัน)
  const paceLegend = () => `<div class="kp-plg"><span class="kp-bar" style="--c:var(--good)"><b style="width:80%"></b><i style="left:66.7%"></i></span> <b>ขีด</b> = ควรได้ถึงวันนี้ (100%) · แถบ<b>เลยขีด</b> = นำเป้า · <b>ไม่ถึงขีด</b> = ช้ากว่าเป้า</div>`;
  const subL = t => `<div style="font-size:11px;color:var(--text3);font-weight:400;">${t}</div>`;
  const PACE_INFO = `<b>เทียบเป้าถึงวันนี้</b> = ทำได้ ÷ ควรได้ถึงวันนี้<br>ควรได้ = เป้าเดือน ÷ วันในเดือน × วันที่ผ่านไป · เขียว = ตั้งแต่ 100% · แดง = ต่ำกว่า`;
  const FC_INFO = `<b>คาดการณ์สิ้นเดือน</b> = ทำได้ + ยอดเฉลี่ยของวันที่เหลือ ใน 3 เดือนก่อน`;
  const T_INFO = `<b>เป้าเดือน</b> = จำนวนชิ้นที่ตั้ง × ราคาเฉลี่ยต่อชิ้นจริง 3 เดือนก่อน (ในช่องทางนั้น) · ราคาล็อกเมื่อเดือนจบ`;
  // (2026-10-12) บรรทัดเล็กใต้ตัวเลข: โหมดยอดเงิน → แสดงชิ้น · โหมดชิ้น → แสดงยอดเงิน
  const oU = u => u === 'rev' ? 'qty' : 'rev';
  const uLine = (g2, u) => g2.a || g2.t ? `<div class="kp-u">${u === 'rev' ? (g2.t ? `${fmt(g2.a)} / ${fmt(g2.t)} ชิ้น` : `${fmt(g2.a)} ชิ้น`) : (g2.t ? `${money(g2.a)} / ${money(g2.t)}` : money(g2.a))}</div>` : '';
  const tgtLine = (g, fm, u) => g.t != null ? `<div class="kp-u">เป้า ${fm(g.t)}${u === 'qty' ? ' ชิ้น' : ''}</div>` : '';   // (2026-10-13)
  const fcTip = (gR, gQ) => `ทำได้ + ยอดเฉลี่ยของวันที่เหลือ ใน 3 เดือนก่อน`;
  const gapTxt = (v, fm) => Math.round(v) === 0 ? '<span class="ui-chip">ตรงเป้า</span>'
    : v > 0 ? `<span class="ui-chip up">นำ ${fm(v)}</span>` : `<span class="ui-chip dn">ช้ากว่า ${fm(-v)}</span>`;
  const diffTxt = (v, fm) => Math.round(v) === 0 ? '<span class="ui-chip">ตรงเป้า</span>'
    : v > 0 ? `<span class="ui-chip up">+${fm(v)}</span>` : `<span class="ui-chip dn">−${fm(-v)}</span>`;
  const info = (id, html) => `<span class="ads-info-wrap" style="position:relative;display:inline-block;"><span class="hm-info" onclick="event.stopPropagation();toggleFbeInfo('${id}')" aria-label="ดูคำอธิบายเพิ่มเติม">ⓘ</span><div id="${id}" class="ads-info-popover hm-info-pop" style="display:none;" onclick="event.stopPropagation()">${html}</div></span>`;
  const dot = c => `<span class="ui-chdot${c === 'TikTok' ? ' ui-tt' : ''}" style="--c:var(${CHC[c]});"></span>`;
  const fmU = u => u === 'rev' ? money : v => fmt(v);
  const unitWord = u => u === 'rev' ? 'ยอดขาย' : 'จำนวนชิ้น';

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
    const cutTip = `แต่ละช่องทางนับยอดถึงวันล่าสุดที่ข้อมูลของช่องทางนั้นมี (ล่าสุด ${dLong(YEST)})` + (bh ? `<br>ยังไม่ถึง: ${bh} · การเทียบเป้าคิดถึงวันที่แต่ละช่องทางมี จึงยังเทียบกันได้` : '') + `<br><b>รวม</b> ทุกช่องทาง · <b>ไม่รวม</b> ยอดของวันนี้`;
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

  function renderCards(K) {
    const chs = S.F ? [S.F] : CH, u = 'rev', fm = fmU(u);   // (2026-10-13) การ์ดเป็นยอดขายเสมอ
    const R = tot(K, chs, 'rev'), Q = tot(K, chs, 'qty'), G = R;
    const tick = K.st === 'cur' ? (S.F ? K.el[S.F] / K.n : K.now / K.n) : null;
    const lc = lastComplete(S.mo), lcR = lcRows(chs, 'rev'), lcQ = lcRows(chs, 'qty');
    const mbar = (g, st) => g.t ? `<span class="kp-mbar" style="--c:${barColor(st.c)}"><b style="width:${Math.min(100, g.a / g.t * 100).toFixed(1)}%"></b>${tick != null ? `<i style="left:${(tick * 100).toFixed(1)}%"></i>` : ''}</span>` : '';
    const vsTxt = (g, st) => g.t ? `เป้า ${g === R ? money(g.t) : fmt(g.t) + ' ชิ้น'} · <b class="kp-c-${st.c}">${(g.a / g.t * 100).toFixed(1)}%</b>` : 'ยังไม่ได้ตั้งเป้า';
    const pctVs = (a, b) => b > 0 ? `<span class="ui-chip ${a >= b ? 'up' : 'dn'}">${a >= b ? '+' : '−'}${Math.abs((a / b - 1) * 100).toFixed(1)}%</span>` : '<span class="ui-chip">—</span>';
    const m = (label, value, sub, inf, bar) => `<div class="ui-metric is-static"><span class="ui-metric-l">${label}${inf || ''}</span><span class="ui-metric-v">${value}</span><span class="ui-metric-d">${sub}</span>${bar || ''}</div>`;
    let h = '';
    if (S.mode === 'edit' || K.st === 'future') {
      const nT = rowSkus(S.mo).filter(s => chs.some(c => tq(S.mo, s, c) != null)).length;
      const nC = rowSkus(S.mo).reduce((a, s) => a + chs.filter(c => tq(S.mo, s, c) != null).length, 0);
            // (2026-11-11) ซ่อนสินค้าเลิกผลิตอยู่ → บอกยอดที่ไม่ได้นับ ตัวเลขจะได้ไม่งงว่าทำไมน้อยกว่ายอดขายจริงทั้งหมด
      const discR = S.showDisc ? 0 : Object.keys(P).filter(x => !isGift(x) && P[x].status === 'Discontinued' && !rowSkus(S.mo).includes(x)).reduce((a, x) => a + chs.reduce((b, c) => b + act(lc, x, c)[1], 0), 0);
      h += m('เป้ายอดขาย', R.t != null ? money(R.t) : '—', R.t != null ? `${pctVs(R.t, lcR)} เทียบยอดจริง ${mShort(lc)} (${money(lcR)})${discR > 0 ? ` · ไม่รวมสินค้าเลิกผลิต ${money(discR)}` : ''}` : 'ยังไม่ได้ตั้งเป้า',
        info('kp-i-tr', `<b>เป้ายอดขาย</b> คำนวณให้เองจากจำนวนชิ้นที่กรอก × ราคาเฉลี่ยต่อชิ้นจริง 3 เดือนก่อนเดือนเป้า ของสินค้านั้นในช่องทางนั้น ไม่ต้องกรอกยอดเงินเอง<br><b>เทียบยอดจริง ${mShort(lc)}</b> นับเฉพาะสินค้าในตาราง จึงเทียบแบบรายการเดียวกัน (ไม่รวมของแถมและสินค้าที่ไม่ได้แสดง)`));
      h += m('เป้าเฉลี่ยต่อวัน', G.t != null ? fm(G.t / K.n) : '—', `${K.n} วันในเดือน${u === 'qty' ? ' · หน่วยชิ้น' : ''}`,
        info('kp-i-day', '<b>เป้าเฉลี่ยต่อวัน</b> = เป้าทั้งเดือน ÷ จำนวนวันในเดือน (แบ่งเท่าๆ กันทุกวัน)'));
      h += m('ตั้งเป้าแล้ว', `${fmt(nT)} สินค้า`, `${fmt(nC)} ช่อง (สินค้า × ช่องทาง)`);
    } else if (K.st === 'cur') {
      const stR = status(K, R), stQ = status(K, Q);
      // (2026-11-25) คิดรวมทุกช่องทาง · การ์ดละ 1 คำถาม ไม่ซ้ำกัน · ⓘ = สูตรสั้น ๆ
      const scope = S.F ? 'ช่อง ' + esc(S.F) : 'ทุกช่องทาง', rem = K.n - K.now, need = G.t > 0 && rem > 0 ? Math.max(0, (G.t - G.a) / rem) : null;
      const bh = behindTxt(K);
      h += m(`ยอดขายถึง ${dShort(upTo(K))}`, money(R.a), vsTxt(R, stR) + (bh ? ` <span class="ui-badge warn">${bh}</span>` : ''), info('kp-i-a', `ยอดขายจริง${scope} 1 ${mShort(S.mo)} – ${dShort(upTo(K))} ÷ เป้าทั้งเดือน${bh ? `<br>${bh} (ข้อมูลยังไม่ถึง)` : ''}<br>ขีดบนแถบ = เดือนผ่านไปแล้วกี่ %`), mbar(R, stR));
      h += m('เทียบเป้าถึงวันนี้', G.t > 0 && G.ex > 0 ? (G.a / G.ex * 100).toFixed(1) + '%' : '—', G.t > 0 ? `${gapTxt(G.a - G.ex, fm)} <span>ควรได้ ${fm(G.ex)}</span>` : 'ยังไม่ได้ตั้งเป้า',
        info('kp-i-ex', `ควรได้ = เป้า ÷ ${K.n} วัน × ${K.now} วันที่ผ่านไป<br>นำ = ขายได้มากกว่าที่ควรได้ · ช้ากว่า = ยังขาด${Object.keys(K.exOff).length && (!S.F || K.exOff[S.F]) ? '<br>ไม่นับ Modern Trade จนกว่ายอดเดือนนี้จะเข้า' : ''}`));
      h += m('คาดการณ์สิ้นเดือน', G.pj > 0 ? fm(G.pj) : '—', G.t > 0 && G.pj > 0 ? `<span class="ui-chip ${G.pj >= G.t ? 'up' : 'dn'}">${(G.pj / G.t * 100).toFixed(0)}% ของเป้า</span> <span>เป้า ${fm(G.t)}</span>` : G.t > 0 ? `<span>เป้า ${fm(G.t)}</span>` : 'ยังไม่ได้ตั้งเป้า',
        info('kp-i-pj', `= ทำได้ + ยอดเฉลี่ยของวันที่เหลือ ใน 3 เดือนก่อน<br>Modern Trade ใช้เฉลี่ยทั้งเดือน 3 เดือนก่อน`));
      h += m('ต้องได้วันละ', need != null ? fm(need) : '—', need == null ? (G.t > 0 ? 'วันสุดท้ายของเดือนแล้ว' : 'ยังไม่ได้ตั้งเป้า') : need === 0 ? '<span class="ui-chip up">ถึงเป้าเดือนแล้ว</span>'
        : `<span class="ui-chip ${G.rate >= need ? 'up' : 'dn'}">ตอนนี้ได้วันละ ${fm(G.rate)}</span> <span>อีก ${rem} วัน</span>`,
        info('kp-i-need', `= (เป้า − ทำได้) ÷ ${rem} วันที่เหลือ<br>เขียว = ตอนนี้ขายได้ต่อวันถึงแล้ว · แดง = ยังไม่ถึง`));
    } else {   // past
      const stR = status(K, R), stQ = status(K, Q);
      h += m('ยอดขายเทียบเป้า', money(R.a), vsTxt(R, stR), info('kp-i-a2', '<b>ยอดขาย</b> ทั้งเดือน ทุกสินค้า (รวมสินค้าที่ไม่ได้ตั้งเป้า)'), mbar(R, stR));
      h += m(`ผลต่างจากเป้า (${unitWord(u)})`, G.t != null ? `<span class="kp-c-${G.a >= G.t ? 'good' : 'bad'}">${G.a >= G.t ? '+' : '−'}${fm(Math.abs(G.a - G.t))}</span>` : '—', G.t != null ? (G.a >= G.t ? 'ทำได้เกินเป้า' : 'ขาดจากเป้า') : '');
      const rs = rowSkus(S.mo).map(s => { const g = agg(K, chs.map(c => ({ c, x: cell(S.mo, s, c) })), u); return status(K, g); }).filter(x => x.k !== 'none');
      const chHit = S.F ? null : CH.filter(c => { const g = tot(K, [c], u); return g.t && g.a >= g.t; }).length, chN = CH.filter(c => tot(K, [c], u).t).length;
      h += m('สินค้าที่ถึงเป้า', `${rs.filter(x => x.k === 'good').length} / ${rs.length}`, S.F ? `ใน ${S.F}` : `ช่องทางที่ถึงเป้า ${chHit} / ${chN}`);
    }
    $('kpCards').innerHTML = h;
  }
  // ยอดจริงเดือนอ้างอิง เฉพาะสินค้าในตาราง (เทียบกับเป้าแบบรายการเดียวกัน)
  function lcRows(chs, u) { const lc = lastComplete(S.mo); return rowSkus(S.mo).reduce((a, s) => a + chs.reduce((b, c) => b + act(lc, s, c)[u === 'rev' ? 1 : 0], 0), 0); }
  function totLc(mo, chs, u) { let v = 0; Object.keys(A[mo] || {}).forEach(s => chs.forEach(c => { v += act(mo, s, c)[u === 'rev' ? 1 : 0]; })); return v; }

  /* ───── โหมดติดตามผล ───── */
  function renderTrack(K) {
    const u = S.unit;
    let h = `<section class="hm-panel">
      <div class="hm-panel-h"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;"><h2>${S.cv === 'cum' ? 'ยอดสะสมเทียบเป้า' : 'ยอดรายวันเทียบเป้าต่อวัน'} ${info('kp-i-ch', `<b>ยอดจริงสะสม</b> ยอดตั้งแต่วันที่ 1 รวมขึ้นไปทุกวัน<br><b>เป้าสะสม</b> เป้าเดือนแบ่งเท่าๆ กันทุกวัน${S.F && isBulk(S.F) ? ' (ตัวแทน / Modern Trade แสดงเป็นเส้นเป้าทั้งเดือน เพราะยอดเข้าเป็นก้อน)' : ''}<br><b>คาดการณ์</b> = ทำได้ + ยอดเฉลี่ยของวันที่เหลือใน 3 เดือนก่อน (ตัวเลขเดียวกับการ์ด)<br>เส้นยอดจริงหยุดที่วันล่าสุดที่ทุกช่องทางในกราฟมีข้อมูลครบ`)}</h2>
        <span class="kp-scope-l">${S.F ? dot(S.F) + esc(S.F) : 'ทุกช่องทาง'} · ${unitWord(u)}</span></div>
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;"><div class="ui-legend" id="kpLegend"></div>
          <div class="ui-presets" id="kpCv" role="group" aria-label="มุมมองกราฟ"><button type="button" data-cv="day" aria-pressed="${S.cv !== 'cum'}">รายวัน</button><button type="button" data-cv="cum" aria-pressed="${S.cv === 'cum'}">สะสม</button></div></div></div>
      <div class="kp-sum" id="kpChartSum"></div>
      <div class="chart-wrap" id="kpChartBox" style="height:280px;"></div>
    </section><div class="hm-gap"></div>`;
    if (!S.F) h += `<section class="hm-panel">${chPanel(K)}</section><div class="hm-gap"></div>`;
    h += `<section class="hm-panel" id="kpProdPanel">${prodPanel(K)}</section>`;
    $('kpMain').innerHTML = h;
    renderChart(K);
  }

  function renderChart(K) {
    const box = $('kpChartBox'); if (!box) return;
    if (window._kpChart) { window._kpChart.destroy(); window._kpChart = null; }
    box.innerHTML = '<canvas id="kpChart"></canvas>';
    const u = 'rev', i = 1, fm = fmU(u), bulk = false, scope = S.F ? [S.F] : CH, n = K.n;   // (2026-10-13) กราฟเป็นยอดขายเสมอ
    const G = tot(K, scope, u);
    const days = Array.from({ length: n }, (_, k) => k + 1), iso = d => K.mo + '-' + String(d).padStart(2, '0');
    const lastD = K.st === 'past' ? n : K.st === 'future' ? 0 : bulk ? K.now : Math.floor(Math.min(...scope.map(c => K.el[c])));   // วันที่ข้อมูลครบทุกช่องทาง
    // (2026-12-14) วันหลังวันที่ครบทุกช่องทาง (บางช่องทางข้อมูลยังไม่ถึง) วาดต่อเป็นสีจาง · ยอดรวมของกราฟ = การ์ด
    const lastX = K.st === 'cur' && YEST && YEST.startsWith(K.mo) ? Math.max(lastD, ...scope.map(c => K.last[c] ? +K.last[c].slice(8) : 0)) : lastD;
    const fade = c0 => /^#[0-9a-f]{6}$/i.test(c0) ? c0 + '59' : c0;
    const missOn = d => scope.filter(c => !isLumpy(c) && K.last[c] && K.last[c] < iso(d));
    let cum = 0;
    const actual = days.map(d => { if (d > lastX) return null; scope.forEach(c => { const v = (DL[c] || {})[iso(d)]; if (v) cum += v[i]; }); return cum; });
    const target = G.t == null ? null : days.map(d => bulk ? G.t : G.t * d / n);
    let proj = null;
    if (K.st === 'cur' && !bulk && lastX > 0 && lastX < n) { const s0 = actual[lastX - 1], e = G.pj; proj = days.map(d => d < lastX ? null : s0 + (e - s0) * (d - lastX) / (n - lastX)); }
    const col = S.F ? css(CHC[S.F]) : css('--accent'), t3 = css('--text3'), grid = css('--grid'), font = { family: 'Sarabun', size: 12 };
    // (2026-11-03) สรุปสั้นเหนือกราฟ: ทำได้ / เป้าถึงวันล่าสุด (ตัวเลขเดียวกับตาราง)
    // (2026-12-07) ควรได้ถึงวันล่าสุดของกราฟ · ไม่นับ Modern Trade ที่ยอดเดือนนี้ยังไม่เข้า (เหมือนการ์ด)
    const tOn = K.st === 'cur' ? scope.filter(c => !K.exOff[c]).reduce((a, c) => a + (tot(K, [c], u).t || 0), 0) : G.t;
    const cumT = G.t != null && lastD > 0 ? (bulk ? G.t : K.st === 'cur' ? G.ex : tOn * lastD / n) : null, cumA = lastX > 0 ? (K.st === 'cur' ? G.a : actual[lastX - 1]) : 0;
    const sumEl = $('kpChartSum');
    if (sumEl) sumEl.innerHTML = K.st === 'future' || cumT == null ? '' : `${bulk ? 'ทำได้ทั้งเดือน' : lastX < n ? `ทำได้ถึง ${dShort(iso(lastX))}` : 'ทำได้ทั้งเดือน'} <b>${fm(cumA)}</b> · ${bulk ? 'เป้าทั้งเดือน' : lastD < n ? 'ควรได้ถึงวันนี้' : 'เป้าทั้งเดือน'} <b>${fm(cumT)}</b> <span class="ui-chip ${bulk ? '' : cumA >= cumT ? 'up' : 'dn'}">${(cumA / cumT * 100).toFixed(1)}%</span>`
      + (S.cv !== 'cum' && G.t != null && !bulk ? ` · เป้าต่อวัน <b>${fm(G.t / n)}</b>` : '');
    if (S.cv !== 'cum' && !bulk) {
      const dayT = G.t != null ? G.t / n : null, good = css('--good'), bad = css('--bad');
      const dv = days.map(d => { if (d > lastX) return null; let v = 0; scope.forEach(c => { const x = (DL[c] || {})[iso(d)]; if (x) v += x[i]; }); return v; });
      const dsD = [{ type: 'bar', label: 'ยอดรายวัน', data: dv, backgroundColor: dv.map((v, k) => { const c0 = dayT == null ? col : v >= dayT ? good : bad; return k + 1 > lastD ? fade(c0) : c0; }), borderRadius: 3, maxBarThickness: 22, order: 2 }];
      if (dayT != null) dsD.push({ type: 'line', label: 'เป้าต่อวัน', data: days.map(() => dayT), borderColor: t3, borderDash: [6, 4], borderWidth: 1.5, pointRadius: 0, pointHoverRadius: 0, order: 1 });
      $('kpLegend').innerHTML = dayT != null ? `<span><i style="--c:${good};"></i>ถึงเป้าต่อวัน</span><span><i style="--c:${bad};"></i>ต่ำกว่าเป้าต่อวัน</span><span><i class="kp-dash" style="--c:${t3};"></i>เป้าต่อวัน</span>${lastX > lastD ? `<span><i style="--c:${fade(t3)};"></i>สีจาง = บางช่องทางข้อมูลยังไม่ถึง</span>` : ''}` : `<span><i style="--c:${col};"></i>ยอดรายวัน</span><span class="kp-muted">ยังไม่ได้ตั้งเป้า</span>`;
      window._kpChart = new Chart($('kpChart'), { type: 'bar', data: { labels: days.map(String), datasets: dsD },
        options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
          plugins: { legend: { display: false }, tooltip: { filter: c => c.parsed.y != null && c.dataset.type === 'bar',
            callbacks: { title: it => dLong(iso(+it[0].label)), label: c => `ยอดวันนี้: ${fm(c.parsed.y)}`, footer: it => { const ms = missOn(+it[0].label); return (dayT ? `เป้าต่อวัน ${fm(dayT)} · ${(it[0].parsed.y / dayT * 100).toFixed(0)}% ของเป้า` : '') + (ms.length ? `\nยังไม่รวม ${ms.join(' · ')} (ข้อมูลยังไม่ถึง)` : ''); } } } },
          scales: { x: { grid: { display: false }, ticks: { color: t3, font, maxRotation: 0, autoSkip: true, maxTicksLimit: 16 } },
            y: { beginAtZero: true, grid: { color: grid }, border: { display: false }, ticks: { color: t3, font, callback: v => fm(v) } } } } });
      return;
    }
    const ds = [];
    if (K.st !== 'future') ds.push({ label: 'ยอดจริงสะสม', data: actual, borderColor: col, backgroundColor: col, borderWidth: 2.5, pointRadius: 0, pointHoverRadius: 4, tension: .25, spanGaps: false, segment: { borderDash: c => c.p1DataIndex >= lastD ? [3, 3] : undefined } });
    if (proj) ds.push({ label: 'คาดการณ์', data: proj, borderColor: col, borderDash: [2, 4], borderWidth: 2, pointRadius: 0, pointHoverRadius: 3, tension: 0, _proj: true });
    if (target) ds.push({ label: bulk ? 'เป้าทั้งเดือน' : 'เป้าสะสม', data: target, borderColor: t3, borderDash: [6, 4], borderWidth: 1.5, pointRadius: 0, pointHoverRadius: 3, tension: 0 });
    $('kpLegend').innerHTML = ds.map(d => `<span><i class="${d.borderDash ? 'kp-dash' : ''}${S.F === 'TikTok' && !d.borderDash ? ' ui-tt' : ''}" style="--c:${d.borderColor};"></i>${d.label}${d.label === 'ยอดจริงสะสม' && K.st === 'cur' ? ` <small class="kp-muted">ถึง ${lastX} ${mShort(K.mo)}${lastX > lastD ? ` · เส้นประ = บางช่องทางยังไม่ถึง` : ''}</small>` : ''}</span>`).join('')
      + (K.st === 'future' && !target ? '<span class="kp-muted">ยังไม่ได้ตั้งเป้า</span>' : '');
    window._kpChart = new Chart($('kpChart'), {
      type: 'line', data: { labels: days.map(String), datasets: ds },
      options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
        plugins: { legend: { display: false },
          tooltip: { itemSort: (a, b) => b.parsed.y - a.parsed.y, filter: c => c.parsed.y != null,
            callbacks: { title: it => dLong(iso(+it[0].label)), label: c => `${c.dataset.label}: ${fm(c.parsed.y)}`,
              footer: it => { const a = it.find(x => x.dataset.label === 'ยอดจริงสะสม'), t = it.find(x => !x.dataset._proj && x.dataset.label !== 'ยอดจริงสะสม');
                return a && t && t.parsed.y > 0 ? `เทียบเป้า: ${(a.parsed.y / t.parsed.y * 100).toFixed(1)}%` : ''; } } } },
        scales: { x: { grid: { display: false }, ticks: { color: t3, font, maxRotation: 0, autoSkip: true, maxTicksLimit: 16 } },
          y: { beginAtZero: true, grid: { color: grid }, border: { display: false }, ticks: { color: t3, font, callback: v => fm(v) } } } }
    });
  }

  function chPanel(K) {
    const u = 'rev', fm = fmU(u), lc = lastComplete(S.mo), dash = '<span class="ui-muted">—</span>';   // (2026-10-13) ตารางช่องทางเป็นยอดขายเสมอ
    const head = K.st === 'cur' ? ['ช่องทาง', 'เป้าเดือน', 'ทำได้', `เทียบเป้าถึงวันนี้ ${info('kp-i-pc1', PACE_INFO)}`, 'นำ / ช้า', `คาดการณ์สิ้นเดือน ${info('kp-i-fc1', FC_INFO)}`, 'ข้อมูลถึง', 'สถานะ']
      : K.st === 'past' ? ['ช่องทาง', 'เป้า', 'ทำได้', 'ความคืบหน้า', 'ผลต่าง', 'สถานะ'] : ['ช่องทาง', 'เป้า', `ยอดจริง ${mShort(lc)} *`, 'เป้าเทียบยอดจริง', 'เป้าต่อวัน'];
    // kind: '' = ช่องทาง · 'tot' = รวม (เดือนที่จบ / เดือนหน้า) · 'on' = รวมออนไลน์ · 'all' = รวมทั้งหมด (+ ตัวแทน, MT)
    const row = (c, g, kind) => {
      const isTot = !!kind, st = status(K, g);
      const name = kind === 'on' ? '<b>รวมออนไลน์</b>' : kind === 'all' ? 'รวมทั้งหมด <small class="kp-scope">+ ตัวแทน, MT</small>' : kind === 'tot' ? 'รวม'
        : `<span class="hm-ch-name is-link" onclick="kpSetChannel('${c}')" data-tip="ดูเฉพาะ ${esc(c)}">${dot(c)}${esc(c)}</span>`;
      const t = g.t != null ? fm(g.t) : dash;
      if (K.st === 'future') {
        const la = isTot ? lcRows(CH, u) : lcRows([c], u);
        return `<tr><td>${name}</td><td class="num">${t}</td><td class="num">${fm(la)}</td><td class="num">${g.t != null && la > 0 ? diffPct(g.t, la) : '—'}</td><td class="num">${g.t != null ? fm(g.t / K.n) : '—'}</td></tr>`;
      }
      if (K.st === 'past') return `<tr><td>${name}</td><td class="num">${t}</td><td class="num">${fm(g.a)}</td><td class="num">${prog(g, st, null, true)}</td><td class="num">${g.t != null ? diffTxt(g.a - g.t, fm) : '—'}</td><td>${badge(st)}</td></tr>`;
      // เดือนปัจจุบัน
      const g2 = tot(K, kind ? CH : [c], oU(u));
      const tU = '', aU = '';   // (2026-10-13) จำนวนชิ้นรวมหลายสินค้าไม่มีความหมาย ไม่แสดง
      if (kind === 'all') return `<tr><td>${name}</td><td class="num">${t}${tU}</td><td class="num">${fm(g.a)}${aU}${g.t ? subL((g.a / g.t * 100).toFixed(0) + '% ของเป้าเดือน') : ''}</td><td class="num">${dash}</td><td class="num">${dash}</td><td class="num">${dash}</td><td></td><td></td></tr>`;
      const bulk = !isTot && isBulk(c);
      const ofT = !bulk && g.t ? subL((g.a / g.t * 100).toFixed(0) + '% ของเป้าเดือน') : '';
      const lag = !isTot && !isLumpy(c) && K.last[c] ? lagDays(K.last[c]) : 0;
      const upto = isTot ? '' : isLumpy(c) ? `<span class="ui-muted">${c === 'ตัวแทน' ? 'สั่งเป็นก้อน' : 'ยอดรายเดือน'}</span>`
        : (K.last[c] ? dShort(K.last[c]) : dash) + (K.partial[c] ? ` <span class="ui-badge warn" data-tip="${esc(`${dShort(K.partial[c].d)} ยอดเข้ามา ${money(K.partial[c].v)} จากวันปกติ ~${money(K.partial[c].med)} · นับวันนั้นตามสัดส่วนที่เข้ามา`)}">เข้า ${Math.round(K.partial[c].f * 100)}%</span>` : '') + (lag > 0 ? ` <span class="ui-badge warn" data-tip="ข้อมูลยังมาไม่ถึงเมื่อวาน · การเทียบเป้าคิดถึงวันที่ข้อมูลมี จึงยังเทียบได้ยุติธรรม">ขาด ${lag} วัน</span>` : '');
      const exTip = !bulk && g.ot ? ` data-tip="${esc('ควรได้ถึง' + (isTot ? 'วันที่ข้อมูลแต่ละช่องทางมี' : ' ' + dShort(K.last[c] || YEST)) + ' ' + fm(g.ex) + ' · ทำได้ ' + fm(g.oa))}"` : '';
      const gR = u === 'rev' ? g : g2, gQ = u === 'rev' ? g2 : g;
      const off = !isTot && !!K.exOff[c];   // (2026-12-07) Modern Trade ยังไม่มียอดเดือนนี้ — ไม่เทียบถึงวันนี้ · คาดการณ์ = เฉลี่ยทั้งเดือน 3 เดือนก่อน
      const pjOk = !bulk && (g.oa || (off && g.pj));
      return `<tr><td>${name}</td><td class="num">${t}${tU}</td><td class="num">${fm(g.a)}${aU}${ofT}</td>
        <td class="num"${off ? '' : exTip}>${off ? dash : bulk ? ofTarget(g, true) : paceProg(g, st, true)}</td>
        <td class="num">${bulk || !g.ot || off ? dash : gapTxt(g.oa - g.ex, fm)}</td>
        <td class="num"${pjOk ? ` data-tip="${esc(off ? 'เฉลี่ยทั้งเดือน 3 เดือนก่อน (ยอดมาหลังจบเดือน)' : fcTip(g, null))}"` : ''}>${pjOk ? fm(g.pj) : dash}</td><td class="num">${upto}</td><td>${badge(st)}</td></tr>`;
    };
    const body = CH.map(c => row(c, tot(K, [c], u), '')).join('');
    const foot = row('', tot(K, CH, u), 'tot');   // (2026-11-25) แถวรวมเดียว = ทุกช่องทาง
    const infoTxt = K.st === 'cur'
      ? `กดชื่อช่องทางเพื่อดูเฉพาะช่องทางนั้นทั้งหน้า<br>${PACE_INFO}<br>${FC_INFO}<br>ตัวแทน / Modern Trade ยอดเข้าเป็นก้อน — นับวันที่ผ่านไปตามปฏิทิน`
      : `กดชื่อช่องทางเพื่อดูเฉพาะช่องทางนั้นทั้งหน้า<br><b>ความคืบหน้า</b> ทำได้ ÷ เป้าทั้งเดือน${K.st === 'future' ? `<br><b>ยอดจริง ${mShort(lc)} *</b> นับเฉพาะสินค้าในตาราง เพื่อเทียบกับเป้าแบบรายการเดียวกัน` : ''}`;
    return `<div class="hm-panel-h"><h2>แยกตามช่องทาง ${info('kp-i-cht', infoTxt)}</h2></div>${K.st === 'cur' ? paceLegend() : ''}
      <div class="table-wrap"><table class="ui-table hm-tbl kp-tbl" data-no-sort data-no-page><thead><tr>${head.map((x, i) => `<th${i && x !== 'สถานะ' ? ' class="num"' : ''}>${x}</th>`).join('')}</tr></thead>
      <tbody>${body}</tbody><tfoot>${foot}</tfoot></table></div>`;
  }
  const diffPct = (a, b) => `<span class="ui-chip ${a >= b ? 'up' : 'dn'}">${a >= b ? '+' : '−'}${Math.abs((a / b - 1) * 100).toFixed(1)}%</span>`;

  function prodData(K) {
    const u = S.unit, chs = S.F ? [S.F] : CH, q = S.q.trim().toLowerCase();
    let rows = rowSkus(S.mo).map(s => {
      const cells = chs.map(c => ({ c, x: cell(S.mo, s, c) }));
      const g = agg(K, cells, u);
      return { s, cells, g, st: status(K, g), r3: rev3(S.mo, s) };
    });
    if (q) rows = rows.filter(r => (nameOf(r.s) + ' ' + r.s).toLowerCase().includes(q));
    return rows;
  }
  function sortRows(rows, K) {
    const { k, d } = S.sort, num = v => v == null ? -Infinity : v;
    const key = r => k === 'name' ? nameOf(r.s) : k === 't' ? num(r.g.t) : k === 'a' ? r.g.a : k === 'pct' ? (r.g.t ? r.g.a / r.g.t : -Infinity)
      : k === 'gap' ? (r.g.t ? (K.st === 'cur' ? r.g.oa - r.g.ex : r.g.a - r.g.t) : -Infinity) : k === 'pj' ? r.g.pj : k === 'ex' ? r.g.ex
      : k.startsWith('ch:') ? (r.cells.find(x => x.c === k.slice(3)) || { x: { ar: 0, aq: 0 } }).x[S.unit === 'rev' ? 'ar' : 'aq'] : k === 'price' ? r.cells[0].x.p.v : 0;
    return rows.sort((a, b) => { const x = key(a), y = key(b); const c = typeof x === 'string' ? x.localeCompare(y, 'th') : x - y; return c !== 0 ? c * d : b.g.a - a.g.a; });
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
  const th = (label, k, cls) => `<th class="${cls || 'num'}" data-sort="${k}"${S.sort.k === k ? ` aria-sort="${S.sort.d < 0 ? 'descending' : 'ascending'}"` : ''}>${label}</th>`;

  const mEndK = mo => { const [y, m] = String(mo).slice(0, 7).split('-').map(Number); return `${String(mo).slice(0, 7)}-${String(new Date(y, m, 0).getDate()).padStart(2, '0')}`; };
  function prodPanel(K) {
    const u = S.unit, fm = fmU(u), lc = lastComplete(S.mo);
    let rows = sortRows(prodData(K), K);
    const stLabels = K.st === 'past' ? [['bad', 'ไม่ถึงเป้า'], ['good', 'ถึงเป้า']] : [['bad', 'ช้ากว่าเป้า'], ['good', 'ถึง / นำเป้า']];
    if (S.st) rows = rows.filter(r => S.st === 'none' ? r.st.k === 'none' : r.st.c === S.st && r.st.k !== 'none');
    const N = rows.length, view = rows.slice((S.page - 1) * S.per, S.page * S.per);
    // (2026-10-13) ยอดขาย / จำนวนชิ้น ใช้กับตารางสินค้าเท่านั้น (การ์ด กราฟ ตารางช่องทาง เป็นยอดขายเสมอ)
    const unitBtns = S.mode === 'track' ? `<div class="ui-presets" id="kpUnit" role="group" aria-label="หน่วยของตารางสินค้า">
        <button type="button" data-u="rev" aria-pressed="${S.unit === 'rev'}">ยอดขาย (บาท)</button>
        <button type="button" data-u="qty" aria-pressed="${S.unit === 'qty'}">จำนวนชิ้น</button></div>` : '';
    const tools = `<div class="kp-tools">${unitBtns}
      <input type="search" class="kp-search" id="kpSearch" placeholder="ค้นหาสินค้า / รหัส" value="${esc(S.q)}" aria-label="ค้นหาสินค้า">
      ${K.st === 'future' ? '' : `<div class="ui-presets" id="kpStFilter" role="group" aria-label="กรองตามสถานะ"><button type="button" data-st="" aria-pressed="${!S.st}">ทั้งหมด</button>${stLabels.map(([k, l]) => `<button type="button" data-st="${k}" aria-pressed="${S.st === k}">${l}</button>`).join('')}<button type="button" data-st="none" aria-pressed="${S.st === 'none'}">ไม่มีเป้า</button></div>`}
      ${K.st === 'future' ? '' : `<div class="ui-presets" id="kpGapSort" role="group" aria-label="เรียงลำดับ"><button type="button" data-g="gap" aria-pressed="${S.sort.k === 'gap' && S.sort.d === 1}" data-tip="${K.st === 'cur' ? 'เรียงตามยอดที่ยังช้ากว่าเป้าถึงวันนี้ มากสุดขึ้นก่อน' : 'เรียงตามยอดที่ขาดจากเป้า มากสุดขึ้นก่อน'}">ขาดเป้ามากสุดก่อน</button></div>`}
      <label class="kp-chk"><input type="checkbox" id="kpDisc" ${S.showDisc ? 'checked' : ''}> แสดงสินค้าเลิกผลิต</label></div>`;
    const infoTxt = (K.st === 'cur' ? `<b>% ในตาราง</b> = ทำได้ ÷ เป้าทั้งเดือน · เขียว = ถึงเป้าแล้ว · แดง = ยังไม่ถึง · ชี้ที่ช่องเพื่อดูคาดการณ์สิ้นเดือน · สลับ ยอดขาย / จำนวนชิ้น ได้ที่ปุ่มบนตาราง<br>` : '') + `<b>สินค้าที่แสดง</b> สินค้าปกติ / สินค้าใหม่ที่มียอดใน 3 เดือนล่าสุด และทุกสินค้าที่ตั้งเป้าไว้ · ของแถม (ราคา 0) ไม่แสดง<br><b>สินค้าอื่น</b> ยอดของสินค้าที่ไม่ได้แสดงและของแถม เพื่อให้แถวรวมเท่ากับตัวเลขหลักด้านบนเสมอ<br>${S.F ? '' : 'ชี้ที่ช่องเพื่อดูเป้า / ควรได้ถึงวันนี้ / คาดการณ์ของช่องนั้น<br>'}กดชื่อสินค้าเพื่อเปิดหน้าเจาะสินค้า`;
    let head, body, foot;
    // แถว "สินค้าอื่น" + "รวม" (= ตัวเลขหลัก)
    const chs = S.F ? [S.F] : CH, shown = new Set(rowSkus(S.mo));
    const others = chs.map(c => { let aq = 0, ar = 0; Object.keys(A[S.mo] || {}).forEach(s => { if (!shown.has(s)) { const v = act(S.mo, s, c); aq += v[0]; ar += v[1]; } }); const [q3, r3] = chP3(S.mo, c, shown); return { c, x: { aq, ar, tq: null, tr: null, q3, r3 } }; });
    const oG = agg(K, others, u);
    if (!S.F) {
      head = `<tr>${th('สินค้า', 'name', '')}${CH.map(c => th(`${dot(c)}${c === 'Modern Trade' ? 'MT' : esc(c)}`, 'ch:' + c)).join('')}${th('รวม', 't')}</tr>`;
      // (2026-11-03) อ่านง่ายขึ้น: ช่องละ 2 บรรทัด — % เป็นป้ายสีตัวใหญ่ (เขียว = ถึง / นำ · แดง = ไม่ถึง / ช้า · เทา = ตัวแทน / MT) + "ทำได้ / เป้า" ตัวเล็ก
      const pctChip = (r, c) => `<span class="ui-chip kp-pc ${c}">${(r * 100).toFixed(r > 0 && r < 0.1 ? 1 : 0)}%</span>`;
      const pairLine = (aV, g) => `<div class="kp-pair">${aV}${g.t != null ? ` <span>/ ${fm(g.t)}</span>` : ' <span>· ไม่มีเป้า</span>'}</div>`;
      const mcell2 = (c, x, sku, tip) => {
        const g = agg(K, [{ c, x }], u), st = status(K, g);
        const aV = sku && g.a ? `<span class="pl-trace" data-tsales="${c}|${S.mo}-01|${mEndK(S.mo)}|${sku}">${fm(g.a)}</span>` : fm(g.a);
        if (!g.a && g.t == null) return '<td class="num kp-cell"><span class="ui-muted">—</span></td>';
        if (g.t == null || g.t <= 0) return `<td class="num kp-cell"${tip ? ` data-tip="${esc(tip)}"` : ''}><span class="ui-chip kp-pc">—</span>${pairLine(aV, g)}</td>`;
        const bulkCur = K.st === 'cur' && isBulk(c), pace = K.st === 'cur' && !bulkCur ? paceOf(g) : null;
        const r = g.a / g.t, cls = bulkCur || (K.st === 'cur' && K.exOff && K.exOff[c]) ? '' : (pace != null ? pace >= 1 : r >= 1) ? 'up' : 'dn';   // (2026-12-08) สีตามที่ควรได้ถึงวันนี้ (เดิมเทียบเป้าทั้งเดือน → ต้นเดือนแดงทุกช่อง)   // (2026-11-18) ป้าย % = ทำได้ ÷ เป้าทั้งเดือน (ตรงกับบรรทัด ทำได้ / เป้า) · สี = เทียบกับที่ควรได้ถึงวันนี้
        return `<td class="num kp-cell"${tip ? ` data-tip="${esc(tip)}"` : ''}>${pctChip(r, cls)}${pairLine(aV, g)}</td>`;
      };
      const mcell = (c, x, sku) => {
        const g = agg(K, [{ c, x }], u), st = status(K, g);
        if (K.st === 'past') return mcell2(c, x, sku, g.t != null ? `${c} · เป้า ${fm(g.t)} · ทำได้ ${fm(g.a)} · ${st.l}` : `${c} · ยังไม่ได้ตั้งเป้า`);
        // (2026-10-15) ยอดที่ทำได้ กดดูที่มาได้ (แยกเพจ / ร้าน · รายวัน) — ช่วงทั้งเดือนที่เลือก
        const aV = sku && g.a ? `<span class="pl-trace" data-tsales="${c}|${S.mo}-01|${mEndK(S.mo)}|${sku}">${fm(g.a)}</span>` : fm(g.a);
        if (K.st === 'future') { const la = act(lc, sku, c)[u === 'rev' ? 1 : 0]; return `<td class="num kp-cell"><div class="kp-a">${g.t != null ? fm(g.t) : '<span class="ui-muted">—</span>'}</div><div class="kp-p flat">${la ? mShort(lc) + ' ' + fm(la) : ''}</div></td>`; }
        if (!g.a && g.t == null) return '<td class="num kp-cell"><span class="ui-muted">—</span></td>';
        if (K.st === 'cur') {   // (2026-10-12) ออนไลน์ = เทียบเป้าถึงวันนี้ · ตัวแทน / MT = % ของเป้าทั้งเดือน สีเทา · มีเป้าแต่ยังไม่มียอด = 0
          const g2 = agg(K, [{ c, x }], oU(u)), gR = u === 'rev' ? g : g2, gQ = u === 'rev' ? g2 : g;
          if (isBulk(c)) return mcell2(c, x, sku, (c === 'ตัวแทน' ? 'สั่งเป็นก้อน' : 'ห้างส่งยอดเป็นรายเดือน') + ' · ดูผลตอนสิ้นเดือน');
          // (2026-11-20) คำอธิบายตอนชี้เหลือบรรทัดเดียว: คาดการณ์สิ้นเดือน (ชิ้น / ราคา / เป้า ดูได้จากตัวเลขในช่องและปุ่มสลับ ยอดขาย / จำนวนชิ้น)
          const tipC = x.tq != null ? (gR.pj > 0 ? `คาดการณ์สิ้นเดือน ${money(gR.pj)} (≈ ${fmt(gQ.pj)} ชิ้น)` : '') : 'ยังไม่ได้ตั้งเป้า';
          return mcell2(c, x, sku, tipC);
        }
        const tick = null;
        const tip = g.t != null ? `${c} · เป้า ${fm(g.t)}${K.st === 'cur' && !isBulk(c) ? ` · ควรได้ถึงวันนี้ ${fm(g.ex)} · คาดการณ์ ${fm(g.pj)}` : ''} · ${st.l}` : `${c} · ยังไม่ได้ตั้งเป้า`;
        return `<td class="num kp-cell" data-tip="${esc(tip)}"><div class="kp-a">${aV}</div>${prog(g, st, tick)}</td>`;
      };
      // (2026-10-12) คอลัมน์รวม: ยอด = ทุกช่องทาง · % = เทียบเป้าถึงวันนี้ เฉพาะออนไลน์ (ตัวแทน / MT สั่งเป็นก้อน ไม่นับเข้าสี)
      const totCell = (g, cells) => {
        if (K.st !== 'cur') return `<td class="num kp-cell kp-tot" data-tip="${esc(`รวม · เป้า ${g.t != null ? fm(g.t) : '—'} · ${status(K, g).l}`)}"><div class="kp-a">${fm(g.a)}</div>${prog(g, status(K, g), null)}</td>`;
        const gOn = agg(K, cells, u);   // (2026-11-25) ทุกช่องทาง
        const tipT = gOn.ot ? `ทำได้ ${fm(gOn.oa)} · ควรได้ถึงวันนี้ ${fm(gOn.ex)} · คาดการณ์ ${fm(gOn.pj)}` : '';
        return `<td class="num kp-cell kp-tot"${tipT ? ` data-tip="${esc(tipT)}"` : ''}><div class="kp-a">${fm(g.a)}</div>${tgtLine(g, fm, u)}${gOn.ot ? prog(g, { c: g.t > 0 && g.a >= g.t ? 'good' : 'bad' }, null) : ofTarget(g)}</td>`;
      };
      body = view.map(r => `<tr>${nmCell(r.s)}${r.cells.map(({ c, x }) => mcell(c, x, r.s)).join('')}${K.st === 'future'
        ? `<td class="num kp-cell"><div class="kp-a">${r.g.t != null ? fm(r.g.t) : '—'}</div></td>`
        : totCell(r.g, r.cells)}</tr>`).join('');
      const totC = CH.map(c => tot(K, [c], u)), all = tot(K, CH, u);
      const fcell = (g, c) => { const st = status(K, g); if (K.st === 'future') return `<td class="num"><div class="kp-a">${g.t != null ? fm(g.t) : '—'}</div></td>`;
        if (!c) return K.st === 'cur' ? `<td class="num kp-cell"><div class="kp-a">${fm(g.a)}</div>${tgtLine(g, fm, u)}${g.ot ? prog(g, { c: g.t > 0 && g.a >= g.t ? 'good' : 'bad' }, null) : ofTarget(g)}</td>` : `<td class="num kp-cell"><div class="kp-a">${fm(g.a)}</div>${prog(g, st, null)}</td>`;
        if (g.t == null || g.t <= 0) return `<td class="num kp-cell"><span class="ui-chip kp-pc">—</span>${pairLine(fm(g.a), g)}</td>`;
        const bulkCur = K.st === 'cur' && isBulk(c), r = g.a / g.t;
        return `<td class="num kp-cell">${pctChip(r, bulkCur ? '' : r >= 1 ? 'up' : 'dn')}${pairLine(fm(g.a), g)}</td>`; };
      foot = `<tr class="kp-other"><td>สินค้าอื่น <span class="ui-muted">(ไม่ได้ตั้งเป้า + ของแถม)</span></td>${others.map(o => `<td class="num">${K.st === 'future' ? '' : fm(u === 'rev' ? o.x.ar : o.x.aq)}</td>`).join('')}<td class="num">${K.st === 'future' ? '' : fm(oG.a)}</td></tr>
        <tr><td>รวม</td>${totC.map((g, k) => fcell(g, CH[k])).join('')}${K.st === 'cur' ? `<td class="num kp-cell kp-tot"><div class="kp-a">${fm(all.a)}</div>${tgtLine(all, fm, u)}${prog(all, { c: all.t > 0 && all.a >= all.t ? 'good' : 'bad' }, null)}</td>` : fcell(all)}</tr>`;
    } else {
      const c = S.F, bulk = isBulk(c), dash = '<span class="ui-muted">—</span>';
      const cols = K.st === 'cur' ? [th('สินค้า', 'name', ''), th(`เป้าเดือน ${info('kp-i-t2', T_INFO)}`, 't'), th('ทำได้', 'a'), th(bulk ? 'ความคืบหน้า' : `% ของเป้า ${info('kp-i-pc2', '<b>% ของเป้า</b> = ทำได้ ÷ เป้าทั้งเดือน<br><b>สี</b>: เขียว = ถึงเป้าทั้งเดือนแล้ว (100% ขึ้นไป) · แดง = ยังไม่ถึงเป้า<br>คอลัมน์ นำ / ช้า และ สถานะ ยังเทียบกับที่ควรได้ถึงวันนี้ (เป้าเดือน ÷ จำนวนวันในเดือน × วันที่ข้อมูลมี)')}`, 'pct'), th('นำ / ช้า', 'gap'), th(`คาดการณ์สิ้นเดือน ${info('kp-i-fc2', FC_INFO)}`, 'pj'), th('ราคาเฉลี่ย/ชิ้น', 'price'), '<th>สถานะ</th>']
        : K.st === 'past' ? [th('สินค้า', 'name', ''), th('เป้า', 't'), th('ทำได้', 'a'), th('ความคืบหน้า', 'pct'), th('ผลต่าง', 'gap'), th('ราคาเฉลี่ย/ชิ้น', 'price'), '<th>สถานะ</th>']
          : [th('สินค้า', 'name', ''), th('เป้า', 't'), `<th class="num">ยอดจริง ${mShort(lc)}</th>`, '<th class="num">เป้าเทียบยอดจริง</th>', th('ราคาเฉลี่ย/ชิ้น', 'price')];
      head = `<tr>${cols.join('')}</tr>`;
      const pr = x => `<span data-tip="${esc(priceNote(x.p))}">${money(x.p.v)}${x.p.src !== 'ch' ? ' <span class="ui-muted">*</span>' : ''}</span>`;
      body = view.map(r => {
        const x = r.cells[0].x, g = r.g, st = r.st, t = g.t != null ? fm(g.t) : dash;
        if (K.st === 'future') { const la = act(lc, r.s, c)[u === 'rev' ? 1 : 0]; return `<tr>${nmCell(r.s)}<td class="num">${t}</td><td class="num">${fm(la)}</td><td class="num">${g.t != null && la > 0 ? diffPct(g.t, la) : '—'}</td><td class="num">${pr(x)}</td></tr>`; }
        if (K.st === 'past') return `<tr>${nmCell(r.s)}<td class="num">${t}</td><td class="num">${fm(g.a)}</td><td class="num">${prog(g, st, null, true)}</td><td class="num">${g.t != null ? diffTxt(g.a - g.t, fm) : dash}</td><td class="num">${pr(x)}</td><td>${badge(st)}</td></tr>`;
        const exTip = !bulk && g.t != null ? ` data-tip="${esc('ควรได้ถึงวันนี้ ' + fm(g.ex) + ' · ทำได้ ' + fm(g.a))}"` : '';
        const g2 = agg(K, r.cells, oU(u)), gR = u === 'rev' ? g : g2, gQ = u === 'rev' ? g2 : g;
        const tSub = x.tq != null ? `<div class="kp-u">${u === 'rev' ? `${fmt(x.tq)} ชิ้น × ${money(x.p.v)}` : `× ${money(x.p.v)} = ${money(x.tr)}`}</div>` : '';
        const aSub = `<div class="kp-u">${u === 'rev' ? fmt(x.aq) + ' ชิ้น' : money(x.ar)}</div>`;
        const pjSub = !bulk && g.a ? `<div class="kp-u">≈ ${u === 'rev' ? fmt(gQ.pj) + ' ชิ้น' : money(gR.pj)}</div>` : '';
        return `<tr>${nmCell(r.s)}<td class="num">${t}${tSub}</td><td class="num">${fm(g.a)}${aSub}</td><td class="num"${exTip}>${bulk ? ofTarget(g, true) : prog(g, K.st === 'cur' && g.t > 0 ? { c: g.a >= g.t ? 'good' : 'bad' } : st, null, true)}</td>
          <td class="num">${bulk || g.t == null ? dash : gapTxt(g.oa - g.ex, fm)}</td><td class="num"${pjSub ? ` data-tip="${esc(fcTip(gR, gQ))}"` : ''}>${bulk || !g.a ? dash : fm(g.pj) + pjSub}</td><td class="num">${pr(x)}</td><td>${badge(st)}</td></tr>`;
      }).join('');
      const all = tot(K, [c], u), stA = status(K, all), n = cols.length, all2 = tot(K, [c], oU(u));
      const fRow = K.st === 'future' ? `<td class="num">${all.t != null ? fm(all.t) : '—'}</td><td class="num">${fm(lcRows([c], u))}</td><td></td><td></td>`
        : K.st === 'past' ? `<td class="num">${all.t != null ? fm(all.t) : '—'}</td><td class="num">${fm(all.a)}</td><td class="num">${prog(all, stA, null, true)}</td><td class="num">${all.t != null ? diffTxt(all.a - all.t, fm) : ''}</td><td></td><td>${badge(stA)}</td>`
          : `<td class="num">${all.t != null ? fm(all.t) : '—'}${all2.t ? `<div class="kp-u">${u === 'rev' ? fmt(all2.t) + ' ชิ้น' : money(all2.t)}</div>` : ''}</td><td class="num">${fm(all.a)}${all2.a ? `<div class="kp-u">${u === 'rev' ? fmt(all2.a) + ' ชิ้น' : money(all2.a)}</div>` : ''}</td><td class="num">${bulk ? ofTarget(all, true) : prog(all, all.t > 0 ? { c: all.a >= all.t ? 'good' : 'bad' } : stA, null, true)}</td><td class="num">${bulk || all.t == null ? dash : gapTxt(all.oa - all.ex, fm)}</td><td class="num">${bulk ? dash : fm(all.pj) + (all2.pj ? `<div class="kp-u">≈ ${u === 'rev' ? fmt(all2.pj) + ' ชิ้น' : money(all2.pj)}</div>` : '')}</td><td></td><td>${badge(stA)}</td>`;
      foot = `<tr class="kp-other"><td>สินค้าอื่น <span class="ui-muted">(ไม่ได้ตั้งเป้า + ของแถม)</span></td><td></td><td class="num">${K.st === 'future' ? '' : fm(oG.a)}</td>${'<td></td>'.repeat(n - 3)}</tr><tr><td>รวม</td>${fRow}</tr>`;
    }
    const empty = !N ? `<tr><td colspan="9"><div class="ui-empty"><b>ไม่พบสินค้า</b>${S.q || S.st ? 'ลองล้างคำค้นหาหรือตัวกรองสถานะ' : 'เดือนนี้ยังไม่มีสินค้าที่ตั้งเป้า'}</div></td></tr>` : '';
    const cta = K.st === 'future' && !Object.keys(T[S.mo] || {}).length && ME.can_edit
      ? `<div class="ui-status warn" style="margin:4px 0 10px;"><b>เดือนนี้ยังไม่มีเป้า</b><span>กด "ตั้งเป้า" ด้านบน แล้วใช้ปุ่ม "คัดลอกเป้าเดือนก่อน" หรือ "ตั้งจากยอดจริง" เพื่อเริ่มเร็วๆ</span></div>` : '';
    return `<div class="hm-panel-h"><h2>แยกตามสินค้า${S.F ? ` <span class="kp-scope-l">${dot(S.F)}${esc(S.F)}</span>` : ''} ${info('kp-i-pt', infoTxt)}</h2>${tools}</div>${K.st === 'cur' ? '<div class="kp-plg"><b>%</b> = ทำได้ ÷ เป้าทั้งเดือน · <b>เขียว</b> = ถึง / นำที่ควรได้ถึงวันนี้ · <b>แดง</b> = ช้ากว่าที่ควรได้ถึงวันนี้ · เทา = MT ที่ยอดเดือนนี้ยังไม่เข้า</div>' : ''}${cta}
      <div class="table-wrap"><table class="ui-table hm-tbl kp-tbl${S.F ? '' : ' kp-mx'}" id="kpProdTbl" data-no-sort data-no-page><thead>${head}</thead><tbody>${body || empty}</tbody><tfoot>${foot}</tfoot></table></div>${pager(N)}`;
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
  function renderEdit(K) {
    const chs = S.F ? [S.F] : CH, lc = lastComplete(S.mo), ok = canEdit(S.mo);
    const list = editRows(), N = list.length, view = list.slice((S.page - 1) * S.per, S.page * S.per), off = (S.page - 1) * S.per;
    const lockNote = K.st === 'past' ? (ok
      ? `<div class="ui-status warn" style="margin-bottom:10px;"><b>เดือนนี้จบแล้ว</b><span>คุณแก้ได้เพราะเป็นผู้ดูแลระบบ · ทุกการแก้เก็บประวัติ</span></div>`
      : `<div class="ui-status warn" style="margin-bottom:10px;"><b><i class="ui-ic ic-lock"></i> เดือนนี้จบแล้ว ล็อกไว้</b><span>แก้ได้เฉพาะผู้ดูแลระบบ</span></div>`) : '';
    const cand = Object.keys(P).filter(s => !isGift(s) && !list.includes(s) && !rowSkus(S.mo).includes(s)).sort((a, b) => nameOf(a).localeCompare(nameOf(b), 'th'));
    const addDd = ok ? `<div class="ui-dd" id="kpAddDd"><button class="ui-dd-btn" type="button" data-dd="kpAddDd">＋ เพิ่มสินค้า</button><div class="ui-dd-menu" style="max-height:320px;overflow-y:auto;min-width:240px;">
        <div class="ui-dd-h">สินค้าที่ยังไม่อยู่ในตาราง</div>${cand.length ? cand.map(s => `<button class="ui-dd-item" type="button" data-add="${s}">${esc(nameOf(s))} <span class="ui-code kp-code">${s}</span></button>`).join('') : '<div class="ui-dd-h">ครบทุกสินค้าแล้ว</div>'}</div></div>` : '';
    const growDd = ok ? `<div class="ui-dd" id="kpGrowDd"><button class="ui-dd-btn" type="button" data-dd="kpGrowDd"><i class="ui-ic ic-chart"></i> ตั้งจากยอดจริง</button><div class="ui-dd-menu kp-grow" style="right:0;left:auto;">
        <div class="ui-dd-h">ใช้ยอดจริงของ</div>
        <label class="kp-radio"><input type="radio" name="kpBase" value="last" checked> เดือนล่าสุดที่จบแล้ว (${mShort(lc)})</label>
        <label class="kp-radio"><input type="radio" name="kpBase" value="avg3"> เฉลี่ย 3 เดือน (${mShort(mAdd(lc, -2))}–${mShort(lc)})</label>
        <div class="ui-dd-h">บวกเพิ่ม</div>
        <div class="kp-row"><input type="number" id="kpGrowPct" class="kp-in" value="10" step="1" style="width:72px;"> % <span class="ui-muted">(ติดลบได้)</span></div>
        <div class="ui-dd-h">ใส่ในช่อง</div>
        <label class="kp-radio"><input type="radio" name="kpScope" value="empty" checked> เฉพาะช่องที่ยังว่าง</label>
        <label class="kp-radio"><input type="radio" name="kpScope" value="all"> ทุกช่อง (ทับของเดิม)</label>
        <div class="kp-row" style="justify-content:flex-end;"><button class="btn btn-primary" type="button" id="kpGrowGo">ใช้กับ ${S.F ? esc(S.F) : 'ทุกช่องทาง'}</button></div></div></div>` : '';
    // (2026-10-13) ยอดขาย / จำนวนชิ้น ใช้กับตารางสินค้าเท่านั้น (การ์ด กราฟ ตารางช่องทาง เป็นยอดขายเสมอ)
    const unitBtns = S.mode === 'track' ? `<div class="ui-presets" id="kpUnit" role="group" aria-label="หน่วยของตารางสินค้า">
        <button type="button" data-u="rev" aria-pressed="${S.unit === 'rev'}">ยอดขาย (บาท)</button>
        <button type="button" data-u="qty" aria-pressed="${S.unit === 'qty'}">จำนวนชิ้น</button></div>` : '';
    const tools = `<div class="kp-tools">${unitBtns}
      <input type="search" class="kp-search" id="kpSearch" placeholder="ค้นหาสินค้า / รหัส" value="${esc(S.q)}" aria-label="ค้นหาสินค้า">
      <label class="kp-chk"><input type="checkbox" id="kpDisc" ${S.showDisc ? 'checked' : ''}> แสดงสินค้าเลิกผลิต</label>
      ${ok ? `<button class="btn btn-ghost" type="button" id="kpCopyPrev" data-tip="ใช้เป้าของ ${mShort(mAdd(S.mo, -1))} เป็นจุดเริ่ม"><i class="ui-ic ic-copy"></i> คัดลอกเป้าเดือนก่อน</button>${growDd}${addDd}
      <button class="btn btn-ghost" type="button" id="kpUndo" ${UNDO.length ? '' : 'disabled'} data-tip="ย้อนการแก้ล่าสุด (รวมการวางทีละหลายช่อง)">↶ ย้อนกลับ</button>` : ''}
      <button class="btn btn-ghost" type="button" id="kpHistBtn"><i class="ui-ic ic-clock"></i> ประวัติการแก้ไข</button>
      <span class="kp-saved" id="kpSaved">${saveMsg}</span></div>`;
    const cellH = (s, c, r, ci) => {
      const t = tq(S.mo, s, c), p = price(S.mo, s, c), la = act(lc, s, c)[0];
      const tip = `${c} · ขายจริง ${mShort(lc)} ${fmt(la)} ชิ้น · ราคาที่ใช้ ${money(p.v)}/ชิ้น (${priceNote(p)})`;
      return `<td class="num kp-ec" data-tip="${esc(tip)}"><input class="kp-in" inputmode="numeric" autocomplete="off" data-r="${r}" data-c="${ci}" data-s="${s}" data-ch="${esc(c)}" value="${t != null ? fmt(t) : ''}" placeholder="${la ? mShort(lc) + ' ' + fmt(la) : ''}" ${ok ? '' : 'disabled'} aria-label="${esc(nameOf(s))} · ${esc(c)} (ชิ้น)">
        <div class="kp-rv" id="kprv-${r}-${ci}">${t != null ? '≈ ' + money(Math.round(t * p.v)) : ''}</div></td>`;
    };
    const body = view.map((s, i) => `<tr>${nmCell(s)}${chs.map((c, ci) => cellH(s, c, off + i, ci)).join('')}<td class="num kp-etot" id="kprt-${off + i}"></td></tr>`).join('')
      || `<tr><td colspan="${chs.length + 2}"><div class="ui-empty"><b>ไม่พบสินค้า</b>ลองล้างคำค้นหา หรือกด "＋ เพิ่มสินค้า"</div></td></tr>`;
    const foot = `<tr><td>รวมเป้า</td>${chs.map((c, ci) => `<td class="num kp-etot" id="kpft-${ci}"></td>`).join('')}<td class="num kp-etot" id="kpft-all"></td></tr>
      <tr class="kp-other"><td>ขายจริง ${mShort(lc)} <span class="ui-muted">(สินค้าในตาราง ไว้เทียบ)</span></td>${chs.map(c => `<td class="num">${fmt(lcRows([c], 'qty'))} ชิ้น<div class="kp-rv">${money(lcRows([c], 'rev'))}</div></td>`).join('')}<td class="num">${fmt(lcRows(chs, 'qty'))} ชิ้น<div class="kp-rv">${money(lcRows(chs, 'rev'))}</div></td></tr>`;
    $('kpMain').innerHTML = `${lockNote}<section class="hm-panel">
      <div class="hm-panel-h"><h2>ตั้งเป้า ${mLong(S.mo)} ${info('kp-i-edit', `<b>กรอกจำนวนชิ้น</b> ต่อสินค้า ต่อช่องทาง · ยอดเงินคำนวณให้เอง (≈) จากราคาเฉลี่ยต่อชิ้นจริง 3 เดือนก่อนเดือนเป้า<br><b>บันทึกเอง</b> ทันทีที่ออกจากช่อง · ช่องว่าง = ไม่มีเป้า<br><b>ปุ่มลัด</b> Enter / ↓ ลงล่าง · ↑ ขึ้น · Tab ไปขวา · Esc ยกเลิกช่องนั้น<br><b>วางจาก Excel</b> ก๊อปทีละหลายช่องใน Excel แล้ววางที่ช่องแรก ระบบเติมไปทางขวาและลงล่างให้<br><b>ตัวเลขจางในช่องว่าง</b> ขายจริงเดือนล่าสุดที่จบแล้ว ไว้เทียบ<br><b>ยอดรวม</b> รวมช่องทางและรวมทั้ง Brand ให้เอง ไม่ต้องกรอก`)}</h2>${tools}</div>
      <div class="table-wrap"><table class="ui-table hm-tbl kp-tbl kp-edit" data-no-sort data-no-page><thead><tr><th>สินค้า</th>${chs.map(c => `<th class="num">${dot(c)}${c === 'Modern Trade' ? 'MT' : esc(c)} <span class="ui-muted">(ชิ้น)</span></th>`).join('')}<th class="num">รวม</th></tr></thead>
      <tbody>${body}</tbody><tfoot>${foot}</tfoot></table></div>${pager(N)}</section>`;
    editTotals();
  }
  function editTotals() {
    const chs = S.F ? [S.F] : CH, list = editRows(); let aq = 0, ar = 0;
    document.querySelectorAll('#kpMain .kp-etot[id^="kprt-"]').forEach(td => {
      const s = list[+td.id.slice(5)]; let q = 0, r = 0, any = false;
      chs.forEach(c => { const t = tq(S.mo, s, c); if (t != null) { any = true; q += t; r += Math.round(t * price(S.mo, s, c).v); } });
      td.innerHTML = any ? `${fmt(q)} ชิ้น<div class="kp-rv">${money(r)}</div>` : '<span class="ui-muted">—</span>';
    });
    chs.forEach((c, ci) => {
      let q = 0, r = 0; Object.keys(T[S.mo] || {}).forEach(s => { const t = tq(S.mo, s, c); if (t != null) { q += t; r += Math.round(t * price(S.mo, s, c).v); } });
      aq += q; ar += r; const td = $('kpft-' + ci); if (td) td.innerHTML = `${fmt(q)} ชิ้น<div class="kp-rv">${money(r)}</div>`;
    });
    const tdA = $('kpft-all'); if (tdA) tdA.innerHTML = `${fmt(aq)} ชิ้น<div class="kp-rv">${money(ar)}</div>`;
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
    const bg = modal(`<h3><i class="ui-ic ic-clock"></i> ประวัติการแก้เป้า · ${mLong(S.mo)}</h3>
      ${rows.length ? `<div class="table-wrap"><table class="ui-table hm-tbl" data-no-sort data-no-page><thead><tr><th>เวลา</th><th>ผู้แก้</th><th>สินค้า</th><th>ช่องทาง</th><th class="num">จาก</th><th class="num">เป็น</th></tr></thead><tbody>
      ${view.map(h => `<tr><td>${h.ts.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })} ${h.ts.toTimeString().slice(0, 5)}</td><td>${esc(h.who)}${h.how ? ` <span class="ui-muted">· ${h.how}</span>` : ''}</td><td>${esc(nameOf(h.s))}</td><td>${esc(h.c)}</td><td class="num">${h.old == null ? '—' : fmt(h.old)}</td><td class="num">${h.nu == null ? '—' : fmt(h.nu)}</td></tr>`).join('')}</tbody></table></div>${btns}`
        : '<div class="ui-empty"><b>ยังไม่มีการแก้ไขในเดือนนี้</b>ทุกการแก้จะเก็บว่าใครแก้ เมื่อไหร่ จากเท่าไหร่เป็นเท่าไหร่</div>'}
      <div class="kp-modal-btns"><button class="btn btn-ghost" type="button" data-close>ปิด</button></div>`);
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
    ask('คัดลอกเป้าเดือนก่อน', `เดือนนี้มีเป้าอยู่แล้วบางช่อง จะใส่เป้าของ ${mLong(src)} แบบไหน`, [['เฉพาะช่องที่ยังว่าง', () => run('empty'), true], ['ทับทุกช่อง', () => run('all')], ['ยกเลิก', null]]);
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
    const n = commit(batch, `ยอดจริง${base === 'last' ? mShort(lc) : 'เฉลี่ย 3 เดือน'} ${pct >= 0 ? '+' : ''}${pct}%`);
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
      const t = tq(S.mo, el.dataset.s, el.dataset.ch), p = price(S.mo, el.dataset.s, el.dataset.ch);
      el.value = t != null ? fmt(t) : '';
      const rv = $(`kprv-${el.dataset.r}-${el.dataset.c}`); if (rv) rv.textContent = t != null ? '≈ ' + money(Math.round(t * p.v)) : '';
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
    if (b.closest('#kpUnit')) { S.unit = b.dataset.u; render(); return; }
    if (b.closest('#kpStFilter')) { S.st = b.dataset.st; S.page = 1; render(); return; }
    if (b.closest('#kpCv')) { S.cv = b.dataset.cv; render(); return; }   // (2026-11-03) สลับกราฟ รายวัน / สะสม
    if (b.closest('#kpGapSort')) { S.sort = S.sort.k === 'gap' && S.sort.d === 1 ? { k: 't', d: -1 } : { k: 'gap', d: 1 }; S.page = 1; render(); return; }   // (2026-11-03) กดซ้ำ = กลับไปเรียงตามเป้า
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
    const k = h.dataset.sort; S.sort = S.sort.k === k ? { k, d: -S.sort.d } : { k, d: k === 'name' ? 1 : -1 }; S.page = 1; render();
  });
  document.addEventListener('change', e => {
    if (!onPage()) return;
    const t = e.target;
    if (t.id === 'kpMonth') { if (t.value && t.value !== S.mo) goMonth(t.value); return; }
    if (t.id === 'filterChannel') { S.page = 1; S.st = ''; S.sort = { k: 't', d: -1 }; render(); return; }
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
  window.kpSetChannel = c => { const sel = $('filterChannel'); if (sel) sel.value = c; S.page = 1; S.st = ''; S.sort = { k: 't', d: -1 }; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  window.kpOpenSku = s => { if (typeof openSkuAnalysis === 'function') openSkuAnalysis(s); };

  const SKEL = `<div class="hm-head"><div><div class="skeleton" style="height:22px;width:200px;margin-bottom:8px;"></div><div class="skeleton" style="height:13px;width:260px;"></div></div></div>
    <div class="skeleton" style="height:106px;border-radius:10px;"></div><div class="hm-gap"></div><div class="skeleton" style="height:300px;border-radius:10px;"></div>`;
  const root = () => $('kpPaneMain') || $('page-kpi');   // (2026-10-21) หน้า KPI มีแท็บ → วาดในกล่องของแท็บแรก
  function shell() {
    const pg = root();
    if (!$('kpHead')) pg.innerHTML = `<div class="hm-head" id="kpHead"></div><div id="kpNote"></div><section class="ui-metrics hm-metrics" id="kpCards" aria-label="ตัวเลขหลัก"></section><div class="hm-gap"></div><div id="kpMain"></div>`;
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
    const st = document.createElement('style'); st.id = 'kpStyle'; st.textContent = `/* ===== เป้าหมาย KPI (2026-10-07) — ใช้ชิ้นส่วน ui.css + .hm-* ของหน้าแรก ===== */
.kp-head-r { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.hm-head h1 .ui-badge { font-size:12px; font-weight:600; }
.kp-scope { font-size:11px; font-weight:500; color:var(--text3); }
.kp-u { font-size:11px; color:var(--text3); font-weight:400; margin-top:1px; white-space:nowrap; font-variant-numeric:tabular-nums; }
.kp-plg { display:flex; align-items:center; flex-wrap:wrap; gap:6px; margin:-4px 0 10px; font-size:12px; color:var(--text3); }
.kp-plg b { color:var(--text2); font-weight:600; }
.kp-plg .kp-bar { width:40px; }
.kp-plg .kp-bar b { position:absolute; }
.kp-scope-l { display:inline-flex; align-items:center; font-size:13px; font-weight:400; color:var(--text3); }
.kp-muted { color:var(--text3); font-weight:400; }
.kp-c-good { color:var(--good); } .kp-c-bad { color:var(--bad); } .kp-c-mid { color:var(--accent-text); } .kp-c-flat { color:var(--text2); }
/* แถบความคืบหน้าในการ์ด + ในตาราง · ขีด = ผ่านไปกี่ % ของเดือน */
.kp-mbar { position:relative; display:block; height:6px; margin-top:10px; border-radius:3px; background:var(--bg3); }
.kp-mbar b { display:block; height:100%; border-radius:3px; background:var(--c, var(--accent)); }
.kp-mbar i, .kp-bar i { position:absolute; top:-3px; width:2px; height:12px; margin-left:-1px; border-radius:1px; background:var(--text); opacity:.55; }
.kp-bar { position:relative; display:inline-block; flex:none; width:52px; height:6px; border-radius:3px; background:var(--bg3); }
.kp-bar b { position:absolute; left:0; top:0; bottom:0; border-radius:3px; background:var(--c, var(--accent)); }
.kp-p { display:flex; align-items:center; justify-content:flex-end; gap:6px; margin-top:3px; font-size:12px; font-weight:600; font-variant-numeric:tabular-nums; white-space:nowrap; }
.kp-p .kp-pct { min-width:34px; text-align:right; }
.kp-p.good { color:var(--good); } .kp-p.mid { color:var(--accent-text); } .kp-p.bad { color:var(--bad); } .kp-p.flat { color:var(--text3); font-weight:400; }
.kp-p.is-wide { margin-top:0; } .kp-p.is-wide .kp-bar { width:96px; }
.kp-a { font-weight:600; color:var(--text); font-variant-numeric:tabular-nums; white-space:nowrap; }
/* ตาราง */
.kp-tbl td { vertical-align:middle; }
.kp-tbl th:first-child, .kp-tbl td:first-child { text-align:left; }
.kp-tbl tfoot td { font-weight:600; color:var(--text); }
.kp-tbl tr.kp-other td { font-weight:400; color:var(--text2); }
.kp-mx td.kp-cell, .kp-mx th.num { min-width:104px; }
/* (2026-11-03) ช่องสินค้า × ช่องทาง: ป้าย % ตัวใหญ่ + ทำได้ / เป้า ตัวเล็ก */
.kp-mx .kp-pc { font-size:14px; padding:2px 10px; min-width:52px; text-align:center; }
.kp-pair { margin-top:4px; font-size:12px; color:var(--text2); font-variant-numeric:tabular-nums; white-space:nowrap; } .kp-pair span { color:var(--text3); }
.kp-mx td.kp-tot { background:color-mix(in srgb, var(--accent) 5%, transparent); }
.kp-nmc { min-width:190px; max-width:260px; white-space:normal !important; }
.kp-nm { font-weight:600; color:var(--text); }
.kp-nm.is-link { cursor:pointer; } .kp-nm.is-link:hover { color:var(--accent-text); text-decoration:underline; }
.kp-nmc .ui-badge { margin-left:6px; font-size:11px; font-weight:500; }
.kp-code { display:block; margin-top:1px; font-size:11px; color:var(--text3); }
.ui-dd-item .kp-code { display:inline; margin-left:6px; }
.kp-tbl th .ui-chdot, .kp-scope-l .ui-chdot { margin-right:6px; }
/* แถบเครื่องมือของแผง */
.kp-tools { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.kp-search { width:200px; padding:6px 10px; border:1px solid var(--border); border-radius:var(--r-sm); background:var(--bg); color:var(--text); font:inherit; font-size:13px; }
.kp-search:focus { outline:none; border-color:var(--accent); }
.kp-chk { display:inline-flex; align-items:center; gap:6px; font-size:13px; color:var(--text2); cursor:pointer; white-space:nowrap; }
.kp-chk input, .kp-radio input { accent-color:var(--accent); }
.kp-saved { font-size:12px; color:var(--good); white-space:nowrap; }
.ui-pager select { margin-left:4px; padding:2px 6px; border:1px solid var(--border); border-radius:var(--r-sm); background:var(--bg2); color:var(--text); font:inherit; font-size:12px; }
/* โหมดตั้งเป้า */
.kp-edit td { padding-top:6px; padding-bottom:6px; }
.kp-in { width:92px; padding:5px 8px; border:1px solid var(--border); border-radius:var(--r-sm); background:var(--bg); color:var(--text);
  font:inherit; font-size:13px; font-weight:600; text-align:right; font-variant-numeric:tabular-nums; }
.kp-in::placeholder { color:var(--text3); font-weight:400; font-size:12px; opacity:.8; }
.kp-in:focus { outline:none; border-color:var(--accent); box-shadow:0 0 0 2px var(--accent-soft); }
.kp-in:disabled { border-color:transparent; background:transparent; color:var(--text2); }
.kp-in.is-saved { animation:kpSaved 1.3s ease; }
.kp-in.is-err { border-color:var(--bad); box-shadow:0 0 0 2px color-mix(in srgb, var(--bad) 22%, transparent); }
@keyframes kpSaved { 0% { border-color:var(--good); box-shadow:0 0 0 2px color-mix(in srgb, var(--good) 28%, transparent); } 100% { } }
.kp-rv { margin-top:2px; min-height:15px; font-size:12px; font-weight:400; color:var(--text3); font-variant-numeric:tabular-nums; }
.kp-etot { color:var(--text); font-weight:600; white-space:nowrap; }
.kp-grow { padding:6px 4px 10px; min-width:270px; }
.kp-radio { display:flex; align-items:center; gap:8px; padding:5px 12px; font-size:13px; color:var(--text2); cursor:pointer; }
.kp-row { display:flex; align-items:center; gap:8px; padding:4px 12px; font-size:13px; color:var(--text2); }
.kp-grow .kp-in { font-weight:400; }
/* ป๊อปอัป + แจ้งเตือน */
.kp-modal-bg { position:fixed; inset:0; z-index:400; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,.45); }
.kp-modal { width:min(640px, 92vw); padding:18px 20px; border:1px solid var(--border); border-radius:12px; background:var(--bg2); box-shadow:var(--shadow-pop); color:var(--text2); font-size:13px; }
.kp-modal h3 { margin:0 0 8px; font-size:16px; font-weight:600; color:var(--text); }
.kp-modal p { margin:0 0 14px; line-height:1.7; }
.kp-modal-btns { display:flex; justify-content:flex-end; gap:8px; margin-top:14px; }
.kp-toast { position:fixed; right:22px; bottom:22px; z-index:450; max-width:360px; padding:10px 14px; border-radius:10px; background:var(--text); color:var(--bg);
  font-family:var(--font); font-size:13px; box-shadow:var(--shadow-pop); opacity:0; transform:translateY(8px); transition:opacity .2s, transform .2s; pointer-events:none; }
.kp-toast.on { opacity:1; transform:none; }
/* เส้นประใน legend */
#kpCards .ui-metric-d { display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-top:6px; font-size:13px; color:var(--text3); }
#kpCards .ui-metric-d .ui-badge { white-space:normal; max-width:100%; }   /* (2026-12-24) ป้ายช่องทางที่ข้อมูลยังไม่ถึง อยู่บรรทัดล่างของการ์ด ตัดบรรทัดได้ ไม่ล้นการ์ด */
.kp-sum { margin:-2px 0 8px; font-size:13px; color:var(--text2); display:flex; align-items:center; gap:6px; flex-wrap:wrap; font-variant-numeric:tabular-nums; } .kp-sum b { color:var(--text); }
.ui-legend i.kp-dash { background:repeating-linear-gradient(90deg, var(--c) 0 4px, transparent 4px 7px) !important; }
`; document.head.appendChild(st);
  }
})();
