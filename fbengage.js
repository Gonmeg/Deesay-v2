// fbengage.js — (2026-12-25) หน้า Engagement รายวัน (Facebook) แบบยอดชมและโพสต์เด่นก่อน
//   ยอดชม Reels + การเข้าถึงโพสต์อื่น · กราฟตามวันที่โพสต์ · โพสต์เด่น (กดแถว = คอมเมนต์ของโพสต์) · แยกตามเพจ / รูปแบบ · คอมเมนต์ลูกค้า
// ที่มา: social_posts + social_post_metrics_daily (ค่าล่าสุดของแต่ละโพสต์) · v_comment_tags (คอมเมนต์ลูกค้า ไม่นับคอมเมนต์ของเพจ)
// Reels 1 คลิปเข้าระบบ 2 รายการ: reel (มียอดชม) และ video (มี Reactions / แชร์) → รวมเป็นคลิปเดียว ทั้งตัวเลขและคอมเมนต์
//   จับคู่ในเพจเดียวกัน: ลิงก์ของรายการ video มีเลข reel (/reel/เลข/) → ถ้าไม่มีลิงก์ ใช้ 60 ตัวอักษรแรกเหมือนกันและห่างไม่เกิน 24 ชั่วโมง (คลิปที่ตั้งเวลาโพสต์ รายการ video มาทีหลังได้หลายชั่วโมง) หรือโพสต์ห่างกันไม่เกิน 2 นาที
//   view v_social_posts_deduped ใช้ 30 นาที จึงนับคลิปตั้งเวลาซ้ำเป็น "วิดีโอ" และไม่มี Reactions ของ Reels
// ใช้ตัวช่วย window._ovKit จาก sales.js — โหลดหลัง sales.js เสมอ
(function () {
  'use strict';
  const K = window._ovKit, { esc, css, pct1, chipS, mLbl } = K;
  const $ = id => document.getElementById('fe-' + id), BL = '--ch-facebook', NR = 5, TOP = 5;
  const S = window._fbeState = window._fbeState || { cmp: true, r: { k: 'v', d: -1, pg: 1, per: NR }, o: { k: 'v', d: -1, pg: 1, per: NR }, c: { f: 'ask', pg: 1, per: 10 } };
  const info = (id, h) => fbeInfoIcon('fe-i-' + id, h), sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
  const TY = [['reel', 'Reels'], ['album', 'อัลบั้ม'], ['photo', 'รูปภาพ'], ['video', 'วิดีโอ'], ['link', 'ลิงก์'], ['status', 'ข้อความ']], tyN = t => (TY.find(x => x[0] === t) || [0, t || 'อื่น ๆ'])[1];
  const ASK = c => c.tag_price || c.tag_want_to_buy || c.tag_is_question;
  const CF = [['ask', 'สอบถาม / สนใจซื้อ', ASK], ['price', 'ราคา', c => c.tag_price], ['buy', 'สนใจซื้อ', c => c.tag_want_to_buy], ['q', 'คำถามอื่น', c => c.tag_is_question && !c.tag_price && !c.tag_want_to_buy], ['all', 'คอมเมนต์ทั้งหมด', () => true]];
  const tags = c => { const t = [c.tag_price && 'ราคา', c.tag_want_to_buy && 'สนใจซื้อ'].filter(Boolean); return t.length ? t : [c.tag_is_question ? 'คำถามอื่น' : 'ทั่วไป']; };

  function injectCss() {
    K.injectCss(); if (document.getElementById('fe-css')) return;
    const st = document.createElement('style'); st.id = 'fe-css';
    st.textContent = `
.fe .fe-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:stretch}.fe-h{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.fe-h>div{padding:22px 24px 16px;min-width:0}.fe-h>div+div{border-left:1px solid var(--border)}
.fe-n{padding:14px 24px;border-left:1px solid var(--border);min-width:0}.fe-n:first-child{border-left:0}.fe-n>b{display:block;font-size:24px;line-height:1.4}.fe .ov2-d{min-height:24px}
.fe-c{padding:20px 24px 14px;min-width:0}.fe-lg{display:flex;align-items:center;gap:6px 14px;font-size:13px;color:var(--text3)}.fe-lg i{display:inline-block;width:18px;height:3px;margin-right:6px;vertical-align:middle;background:var(${BL})}.fe-lg label{display:inline-flex;align-items:center;gap:6px;cursor:pointer}.fe-lg input{margin:0;accent-color:var(--accent)}body:not(.light-theme) .fe-lg input{color-scheme:dark}
.fe-t{width:100%;border-collapse:collapse;table-layout:fixed;font-size:14px}
.fe-t th{padding:0 6px 10px;font-size:13px;font-weight:500;color:var(--text3);text-align:center;white-space:nowrap;background:none;border:0;border-bottom:1px solid var(--border)}
.fe-t td{height:54px;padding:0 6px;color:var(--text);text-align:center;background:none;border:0;border-bottom:1px solid var(--row-border,var(--border))}
.fe-t th:first-child,.fe-t td:first-child{text-align:left;padding-left:24px}.fe-t th:last-child,.fe-t td:last-child{padding-right:24px}
.fe-t th button{border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer}.fe-t th button:hover,.fe-t th[aria-sort] button{color:var(--text)}
.fe-l td{height:82px}.fe-l tr[data-fep]{cursor:pointer}.fe-l tr[data-fep]:hover td{background:color-mix(in srgb,var(--bg3) 45%,transparent)}.fe-l tr.on td{background:color-mix(in srgb,var(--bg3) 75%,transparent)}body .fe .fe-t tr:not([data-fep]):hover td{background:none}
.fe-p{display:flex;align-items:center;gap:12px;min-width:0}.fe-th{flex:none;width:40px;height:50px;border-radius:4px;background:var(--bg3);overflow:hidden}.fe-th img{display:block;width:100%;height:100%;object-fit:cover}.fe-p>span:last-child{flex:1;min-width:0}
.fe-nm{display:block;max-width:100%;border:0;background:none;padding:0;font:inherit;font-weight:600;line-height:1.7;color:var(--text);text-align:left;cursor:pointer}.fe-l .fe-nm{white-space:normal;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;line-height:1.75;overflow-wrap:anywhere}.fe-p small,.fe-e{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fe-p small{display:block;font-size:12px;line-height:1.6;color:var(--text3)}
.fe-v b{display:block;font-weight:700;line-height:1.5}.fe-b{display:block;position:relative;height:8px;margin:3px 8px 0;background:var(--bg3)}.fe-b i{position:absolute;left:0;top:0;bottom:0;background:var(${BL})}.fe-b u{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:var(--text)}
.fe-t tr.hs td{height:auto;white-space:normal;padding:12px 24px 14px;text-align:left;background:color-mix(in srgb,var(--bg3) 55%,var(--bg2))}.fe-t tr.hs div{display:grid;grid-template-columns:104px minmax(0,1fr) 100px;gap:12px;padding:6px 0;font-size:13px;line-height:1.6}.fe-t tr.hs span{overflow-wrap:anywhere}.fe-t tr.hs div>:last-child{white-space:nowrap}.fe-t tr.hs p{display:flex;justify-content:space-between;gap:12px;margin:10px 0 0}.fe-t tr.hs small,.fe-t tr.hs div>:first-child,.fe-t tr.hs div>:last-child{color:var(--text3);font-size:12px}
.fe-t tr.sum td{height:56px;font-weight:700;border-bottom:0;border-top:2px solid var(--tot-line,var(--border))}.fe-e{display:block;line-height:1.7}.fe-pg{padding:0 24px 16px}.fe-2 .fe-pg select{width:auto!important;min-width:0!important}.fe-2 .fe-pg>div{gap:5px!important}.fe-2 .fe-pg label{white-space:nowrap}.fe-2 .fe-pg div>span[style*="margin-left"]{display:none}.fe-2 .fe-pg button{padding-left:8px;padding-right:8px}.fe-ft{padding:12px 24px 16px;font-size:13px;color:var(--text3)}.fe-ft i{display:inline-block;width:16px;height:8px;margin-right:6px;background:var(${BL})}.fe-ft u{display:inline-block;width:2px;height:14px;margin:0 7px 0 14px;vertical-align:-2px;background:var(--text)}
.fe-s{display:flex;min-height:34px;flex-wrap:wrap;gap:6px}.fe-s button{border:1px solid var(--border);border-radius:6px;background:none;padding:6px 12px;font:inherit;font-size:13px;color:var(--text2);cursor:pointer}.fe-s button:hover{color:var(--text)}.fe-s button[aria-pressed="true"]{background:var(--bg3);border-color:var(--text3);color:var(--text);font-weight:700}
.fe-lk{color:var(--text);border-bottom:1px solid var(--text3);text-decoration:none;font-size:13px}.fe-lk:hover{border-color:var(--text)}.fe-g{color:var(--text3);font-size:13px}.fe-t td.empty{padding:28px 24px;text-align:center;color:var(--text3)}
.fe.sk .ov2-big,.fe.sk .fe-n>b{color:var(--text3);opacity:.5}.fe.sk .fe-pg{height:62px}
@media (max-width:1100px){.fe .fe-2{grid-template-columns:minmax(0,1fr)}}
@media (max-width:700px){.fe-h,.fe .ov2-nums{grid-template-columns:minmax(0,1fr)}.fe-h>div+div,.fe-n{border-left:0;border-top:1px solid var(--border)}.fe-w{overflow-x:auto}.fe-w .fe-t{min-width:620px}}`;
    document.head.appendChild(st);
  }

  const AGE = 'นับตามวันที่โพสต์ ใช้ค่าล่าสุดที่ระบบเก็บได้ · ระบบอัปเดตเฉพาะโพสต์ล่าสุดของแต่ละเพจ โพสต์ที่เก่ากว่านั้นหยุดที่ค่าสุดท้าย ยอดจริงจึงอาจสูงกว่านี้<br><b>เดือนก่อน</b> ใช้ยอด ณ วันเดียวกันของเดือนก่อน เพื่อให้โพสต์มีเวลาสะสมยอดเท่ากัน';
  const TIP = {
    r: `<b>ยอดชม Reels</b> จำนวนครั้งที่เล่นคลิป <b>รวม</b> การดูซ้ำ<br><b>ไม่รวม</b> วิดีโอที่ไม่ใช่ Reels<br>${AGE}`,
    o: `<b>การเข้าถึง (Reach)</b> จำนวนคนที่เห็นโพสต์ บวกกันทุกโพสต์ คนเดียวกันที่เห็นหลายโพสต์จึงถูกนับหลายครั้ง<br><b>รวม</b> รูปภาพ อัลบั้ม วิดีโอ ลิงก์ และข้อความ<br><b>ไม่รวม</b> Reels ซึ่งแสดงเป็นยอดชม<br>${AGE}`,
    n: 'จำนวนโพสต์ของเพจในช่วงที่เลือก <b>รวม</b> Reels',
    e: `จำนวน Reactions และแชร์ของทุกโพสต์ <b>รวม</b> Reels<br><b>ไม่รวม</b> คอมเมนต์<br>${AGE}`,
    c: 'คอมเมนต์ของลูกค้าบนโพสต์ที่โพสต์ในช่วงที่เลือก <b>รวม</b> Reels<br><b>ไม่รวม</b> คอมเมนต์ของเพจเอง<br><b>เดือนก่อน</b> นับถึงวันเดียวกันของเดือนก่อน',
    a: 'คอมเมนต์ที่มีคำถามราคา สนใจซื้อ หรือคำถามอื่น คัดจากคำในข้อความ จึงอาจคลาดเคลื่อนได้<br><b>รวม</b> คอมเมนต์ที่เพจตอบแล้ว เพราะระบบไม่มีข้อมูลการตอบ',
    g1: `ยอดชมของ Reels ที่โพสต์ในแต่ละวัน ไม่ใช่ยอดชมที่เกิดขึ้นในวันนั้น<br><b>รวม</b> การดูซ้ำ · <b>ไม่รวม</b> วิดีโอที่ไม่ใช่ Reels<br>${AGE}`,
    g2: `การเข้าถึงของโพสต์ที่โพสต์ในแต่ละวัน <b>ไม่รวม</b> Reels<br>${AGE}`,
    lr: 'กดแถวเพื่อแสดงคอมเมนต์ของคลิป<br><b>ยอดชม</b> รวมการดูซ้ำ<br><b>Engagement</b> = Reactions + แชร์ + คอมเมนต์ลูกค้า<br><b>ไม่รวม</b> คอมเมนต์ของเพจ',
    lo: 'กดแถวเพื่อแสดงคอมเมนต์ของโพสต์<br><b>การเข้าถึง</b> จำนวนคนที่เห็นโพสต์<br><b>Engagement</b> = Reactions + แชร์ + คอมเมนต์ลูกค้า<br><b>รวม</b> รูปภาพ อัลบั้ม วิดีโอ ลิงก์ และข้อความ<br><b>ไม่รวม</b> Reels และคอมเมนต์ของเพจ',
    p: `<b>ยอดชม Reels</b> รวมการดูซ้ำ · <b>การเข้าถึง</b> ไม่รวม Reels · <b>คอมเมนต์</b> ไม่รวมคอมเมนต์ของเพจ<br>${AGE}`,
    t: 'Reels แสดงยอดชม รูปแบบอื่นแสดงการเข้าถึง จึงเทียบ Reels กับรูปแบบอื่นโดยตรงไม่ได้<br><b>ค่ากลางต่อโพสต์</b> (Median) = ครึ่งหนึ่งของโพสต์ได้มากกว่าค่านี้ ไม่ถูกดึงขึ้นด้วยโพสต์ที่ได้มากผิดปกติเพียงไม่กี่โพสต์<br><b>คอมเมนต์</b> ไม่รวมคอมเมนต์ของเพจ',
    l: 'คอมเมนต์ลูกค้าบนโพสต์ที่โพสต์ในช่วงที่เลือก เรียงล่าสุดก่อน<br>แยกประเภทจากคำในข้อความ จึงอาจคลาดเคลื่อนได้ · 1 คอมเมนต์อยู่ได้ทั้งราคาและสนใจซื้อ<br><b>รวม</b> คอมเมนต์ที่เพจตอบแล้ว เพราะระบบไม่มีข้อมูลการตอบ<br><b>ไม่รวม</b> คอมเมนต์ของเพจเอง'
  };
  const blank = (n, c) => Array.from({ length: n }, () => `<tr><td colspan="${c}">&nbsp;</td></tr>`).join('');
  const LS = { r: { t: 'Reels ยอดชมสูงสุด', n: 'คลิป', cols: [['v', 'ยอดชม'], ['en', 'Engagement'], ['co', 'คอมเมนต์']], w: '<col><col style="width:19%"><col style="width:20%"><col style="width:18%">' }, o: { t: 'โพสต์อื่น การเข้าถึงสูงสุด', n: 'โพสต์', cols: [['v', 'การเข้าถึง'], ['en', 'Engagement'], ['co', 'คอมเมนต์']], w: '<col><col style="width:19%"><col style="width:20%"><col style="width:18%">' } };

  function shell(root) {
    injectCss(); if (root.querySelector('.fe')) return;
    const num = (id, l, k) => `<div class="fe-n"><span class="ov2-lb">${l}${info(k, TIP[k])}</span><b id="fe-${id}">—</b><div class="ov2-d" id="fe-${id}d">&nbsp;</div></div>`;
    const big = (id, l, k) => `<div><span class="ov2-lb">${l}${info(k, TIP[k])}</span><b class="ov2-big" id="fe-${id}">—</b><div class="ov2-d" id="fe-${id}d">&nbsp;</div></div>`;
    const ch = (n, l, k) => `<section class="ov2-box fe-c"><div class="ov2-h"><h2>${l}${info(k, TIP[k])}</h2><span class="fe-lg" id="fe-leg${n}">&nbsp;</span></div><div class="ov2-chart"><canvas id="fe-c${n}"></canvas></div></section>`;
    const li = k => `<section class="ov2-box"><div class="ov2-h ov2-th"><h2>${LS[k].t}${info('l' + k, TIP['l' + k])}</h2><span class="ov2-sm" id="fe-s${k}">&nbsp;</span></div><div class="fe-w"><table class="fe-t fe-l" id="fe-l${k}" data-no-sort data-no-page><colgroup>${LS[k].w}</colgroup><thead><tr><th>${LS[k].n}</th>${LS[k].cols.map(c => `<th>${c[1]}</th>`).join('')}</tr></thead><tbody>${blank(NR, LS[k].cols.length + 1)}</tbody></table></div><div class="fe-pg" id="fePager${k}"></div></section>`;
    root.innerHTML = `<div class="ov2 fe sk"><section class="ov2-box" aria-label="ตัวเลขหลัก"><div class="fe-h">${big('r', 'ยอดชม Reels', 'r')}${big('o', 'การเข้าถึงโพสต์อื่น', 'o')}</div><div class="ov2-nums">${num('n', 'โพสต์', 'n')}${num('e', 'Reactions และแชร์', 'e')}${num('c', 'คอมเมนต์ลูกค้า', 'c')}${num('a', 'คอมเมนต์สอบถาม / สนใจซื้อ', 'a')}</div></section>
      <div class="fe-2">${ch(1, 'ยอดชม Reels ตามวันที่โพสต์', 'g1')}${ch(2, 'การเข้าถึงโพสต์อื่น ตามวันที่โพสต์', 'g2')}</div><div class="fe-2">${li('r')}${li('o')}</div>
      <div class="fe-2"><section class="ov2-box"><div class="ov2-h ov2-th"><h2>แยกตามเพจ${info('p', TIP.p)}</h2></div><div class="fe-w"><table class="fe-t" id="fe-p" data-no-sort data-no-page><colgroup><col style="width:37%"><col style="width:9%"><col><col style="width:21%"><col style="width:14%"></colgroup><thead><tr><th>เพจ</th><th>โพสต์</th><th>ยอดชม Reels</th><th>การเข้าถึงโพสต์อื่น</th><th>คอมเมนต์</th></tr></thead><tbody>${blank(4, 5)}</tbody></table></div><div class="fe-ft" id="fe-pf">&nbsp;</div></section>
        <section class="ov2-box"><div class="ov2-h ov2-th"><h2>แยกตามรูปแบบโพสต์${info('t', TIP.t)}</h2></div><div class="fe-w"><table class="fe-t" id="fe-t" data-no-sort data-no-page><colgroup><col style="width:28%"><col style="width:11%"><col><col><col style="width:17%"></colgroup><thead><tr><th>รูปแบบ</th><th>โพสต์</th><th>ยอดชม / การเข้าถึง</th><th>ค่ากลางต่อโพสต์</th><th>คอมเมนต์</th></tr></thead><tbody>${blank(5, 5)}</tbody></table></div></section></div>
      <section class="ov2-box"><div class="ov2-h ov2-th"><h2>คอมเมนต์ลูกค้า${info('l', TIP.l)}</h2><div class="fe-s" id="fe-cf">&nbsp;</div></div><div class="fe-w"><table class="fe-t" id="fe-cm" data-no-sort data-no-page><colgroup><col style="width:15%"><col><col style="width:22%"><col style="width:12%"><col style="width:11%"></colgroup><thead><tr><th>ประเภท</th><th style="text-align:left">คอมเมนต์</th><th>เพจ</th><th>เวลา</th><th>โพสต์</th></tr></thead><tbody>${blank(10, 5)}</tbody></table></div><div class="fe-pg" id="fePagerc"></div></section></div>`;
    if (root._feBound) return; root._feBound = true;
    const ready = () => root._fe && root._fe.now;
    // คงตำแหน่งแป้นพิมพ์ไว้ที่ปุ่มเดิมหลังวาดใหม่
    root._feKeep = fn => { const a = document.activeElement, k = a && root.contains(a) && ['fes', 'fen', 'fef', 'fecmp'].find(x => a.dataset[x] !== undefined), v = k && a.dataset[k], pg = a && a.closest && a.closest('.fe-pg'), tag = a && a.tagName; fn(); if (document.activeElement !== document.body) return; const b = k ? [...root.querySelectorAll(`[data-${k}]`)].find(x => x.dataset[k] === v) : pg ? document.getElementById(pg.id).querySelector(tag === 'SELECT' ? 'select' : '.btn-primary') : null; if (b) b.focus({ preventScroll: true }); };
    root.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);   // ภาพตัวอย่างจาก Facebook หมดอายุได้ → เหลือกรอบเทา
    root.addEventListener('change', e => { if (e.target.dataset.fecmp === undefined || !ready()) return; S.cmp = e.target.checked; root._feKeep(() => charts2(root._fe)); });
    root.addEventListener('click', e => { if (e.target.closest('.ads-info-wrap,a') || e.target.dataset.fecmp !== undefined || !ready()) return; root._feKeep(() => {
      const I = root._fe, t = s => e.target.closest(s); let x;
      if ((x = t('[data-fes]'))) { const [l, k] = x.dataset.fes.split('|'), q = S[l]; q.d = q.k === k ? -q.d : -1; q.k = k; q.pg = 1; q.open = null; return drawL(I, l); }
      if ((x = t('[data-fef]'))) { S.c.f = x.dataset.fef; S.c.pg = 1; return drawC(I); }
      if ((x = t('tr[data-fep]')) && (t('.fe-nm') || !dragSel(x))) { const l = x.closest('table').id === 'fe-lr' ? 'r' : 'o'; S[l].open = S[l].open === x.dataset.fep ? null : x.dataset.fep; drawL(I, l); }
    }); });
  }
  const dragSel = tr => { const s = getSelection(); return !s.isCollapsed && s.anchorNode && tr.parentNode.contains(s.anchorNode); };   // กำลังลากเลือกข้อความ

  // ===== ข้อมูล: โพสต์ + คอมเมนต์ของช่วงที่เลือกและช่วงเทียบ (ทุกเพจ) เก็บไว้ 10 นาที =====
  const bkk = s => new Date(Date.parse(s) + 7 * 36e5).toISOString(), c60 = s => [...String(s)].slice(0, 60).join('');   // เวลาไทย
  const cache = {};
  function load(a, b, cut) {
    const k = [a, b, cut].join('|'), h = cache[k]; if (h && Date.now() - h.at < 6e5) return h.p;
    const H = () => ({ apikey: window.SUPABASE_ANON_KEY, Authorization: `Bearer ${authJwt()}` }), U = window.SUPABASE_URL + '/rest/v1/', t0 = `${dayAdd(a, -2)}T17:00:00Z`, t1 = `${dayAdd(b, 1)}T17:00:00Z`;   // เผื่อหัวท้าย 1 วัน ไว้จับคู่รายการ reel กับ video
    const c = cache[k] = { at: Date.now(), p: Promise.all([
      fetchAllRows(`${U}social_posts?select=post_id,page_id,post_type,caption,permalink_url,posted_at,thumbnail_url,${['m', ...(cut ? ['q'] : [])].map(x => x + ':social_post_metrics_daily(snapshot_date,reach,reactions_total,shares_count,total_plays_incl_replays)').join(',')}&platform=eq.facebook&posted_at=gte.${t0}&posted_at=lt.${t1}&m.order=snapshot_date.desc&m.limit=1${cut ? `&q.snapshot_date=lte.${cut}&q.order=snapshot_date.desc&q.limit=1` : ''}&order=post_id.asc`, H()),
      fetchKeyset(`${U}v_comment_tags?select=comment_id,post_id,message,commented_at,tag_want_to_buy,tag_price,tag_is_question&commented_at=gte.${t0}&order=comment_id.asc`, H(), ['comment_id'])]).then(([P, C]) => build(P, C)) };
    c.p.catch(() => { if (cache[k] === c) delete cache[k]; }); return c.p;
  }
  function build(P, C) {
    const own = new Map(), twin = new Map(), R = [], list = [], byId = new Map(), pair = (v, r) => { own.set(v.post_id, r.post_id); twin.set(r.post_id, v); };
    P.forEach(p => { p.ts = Date.parse(p.posted_at); p.k = p.caption == null ? null : c60(p.caption); if (p.post_type === 'reel') R.push(p); });
    const rid = new Map(R.map(r => [r.post_id, r]));
    P.forEach(v => { const q = v.post_type === 'video' && /\/reel\/(\d+)/.exec(v.permalink_url || ''), t = q && rid.get(q[1]); if (t && !twin.has(t.post_id)) pair(v, t); });
    [(v, r) => v.k != null && v.k === r.k ? 864e5 : -1, () => 12e4].forEach(lim => P.forEach(v => {
      if (v.post_type !== 'video' || own.has(v.post_id)) return;
      let b = null, bd = 0; R.forEach(r => { if (r.page_id !== v.page_id || twin.has(r.post_id)) return; const d = Math.abs(r.ts - v.ts); if (d <= lim(v, r) && (!b || d < bd)) { b = r; bd = d; } }); if (b) pair(v, b);
    }));
    P.forEach(p => {
      if (own.has(p.post_id)) return;
      const reel = p.post_type === 'reel', tw = twin.get(p.post_id) || {}, g = (o, k) => (o[k] && o[k][0]) || {}, vOf = k => (reel ? +g(p, k).total_plays_incl_replays : +g(p, k).reach) || 0, rOf = k => [g(p, k), g(tw, k)].reduce((a, y) => a + (+y.reactions_total || 0) + (+y.shares_count || 0), 0);
      const x = { id: p.post_id, pg: p.page_id, ty: p.post_type, reel, cap: String(p.caption || '').replace(/\s+/g, ' ').trim(), url: /^https:\/\//.test(p.permalink_url || '') ? p.permalink_url : 'https://www.facebook.com/' + encodeURIComponent(p.post_id), img: /^https:\/\//.test(p.thumbnail_url || '') ? p.thumbnail_url : '', d: bkk(p.posted_at).slice(0, 10), v: vOf('m'), rs: rOf('m'), v0: vOf('q'), rs0: rOf('q'), cm: [], co: 0, en: 0 };
      list.push(x); byId.set(x.id, x);
    });
    C.forEach(c => { const x = byId.get(own.get(c.post_id) || c.post_id); if (x) x.cm.push(c); });
    list.forEach(x => { x.cm.sort((a, b) => a.commented_at < b.commented_at ? 1 : -1); x.co = x.cm.length; x.en = x.rs + x.co; });
    return list;
  }

  // ===== คำนวณ =====
  const stat = L => { const r = L.filter(x => x.reel), o = L.filter(x => !x.reel); return { L, r: sum(r, x => x.v), o: sum(o, x => x.v), nr: r.length, no: o.length, n: L.length, e: sum(L, x => x.rs), c: sum(L, x => x.co), a: sum(L, x => x.cm.filter(ASK).length) }; };
  const pgN = id => { const p = fbePagesCache.find(x => x.page_id === id); return p ? p.page_name : 'ไม่ระบุเพจ'; };
  const med = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y), i = s.length >> 1; return s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2; };

  // ===== วาด =====
  function charts2(I) {
    if (!window.Chart) return; const { from, to } = I.o, B = K.buckets(from, to), lbl = B.list.map(b => B.monthly ? mLbl(b) : dLbl(b)), col = css(BL), pc = css('--text3');
    const key = d => B.monthly ? d.slice(0, 7) : d, days = I.P ? prevDayList(from, I.ct) : [], cur = [], prv = [], at = new Map(B.list.map((b, i) => [b, i]));
    const pd = new Map(); { let d = from; days.forEach(p => { if (p) pd.set(p, at.get(key(d))); d = dayAdd(d, 1); }); }
    const has = B.list.map((b, i) => B.monthly || !!days[i]);
    [1, 2].forEach(n => { const a = cur[n] = B.list.map(() => 0), p = prv[n] = B.list.map((b, i) => I.P && has[i] && b <= key(I.ct) ? 0 : null); I.now.L.forEach(x => { if (x.reel === (n === 1)) a[at.get(key(x.d))] += x.v; }); if (I.P) I.P.L.forEach(x => { const i = pd.get(x.d); if (x.reel === (n === 1) && i != null) p[i] += x.v; }); });
    [1, 2].forEach(n => {
      const cv = $('c' + n); if (!cv) return; if (I['ch' + n]) I['ch' + n].destroy(); const old = cv.parentElement.querySelector(':scope > .ui-ctip'); if (old) old.remove();
      const nm = n === 1 ? 'ยอดชม Reels' : 'การเข้าถึงโพสต์อื่น', one = B.list.length === 1, ds = [{ label: nm, data: cur[n], borderColor: col, backgroundColor: col, borderWidth: 2.3, pointRadius: one ? 4 : 0, pointHoverRadius: 4, tension: 0, _k: 'v' }];
      if (I.P && S.cmp) ds.push({ label: I.PW + ' · ' + nm, data: prv[n], borderColor: pc, backgroundColor: pc, borderWidth: 1.4, borderDash: [4, 4], pointRadius: one ? 3 : 0, pointHoverRadius: 3, tension: 0, _prev: true, _k: 'v' });
      $('leg' + n).innerHTML = `<span><i></i>${esc(B.monthly ? 'รายเดือน' : 'รายวัน')}</span>` + (I.P ? `<label><input type="checkbox" data-fecmp="${n}" ${S.cmp ? 'checked' : ''}>เส้นประ = ${I.PW}</label>` : '');
      I['ch' + n] = new Chart(cv, { type: 'line', data: { labels: lbl, datasets: ds }, options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, animation: false, layout: { padding: { top: 6, right: 6 } },
        plugins: { legend: { display: false }, tooltip: { itemSort: (a, b) => (b.raw || 0) - (a.raw || 0), callbacks: { label: it => it.dataset.label + ': ' + (it.raw == null ? '—' : fmt(it.raw)) } } },
        scales: { x: { grid: { display: false }, ticks: { color: pc, font: { family: 'Sarabun', size: 12 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 8 } }, y: { beginAtZero: true, border: { display: false }, grid: { color: css('--grid') || 'rgba(127,127,127,.12)' }, ticks: { color: pc, font: { family: 'Sarabun', size: 12 }, maxTicksLimit: 5, precision: 0, callback: v => fmt(v) } } } } });
    });
  }
  function pager(id, q, n, go, redraw) {
    const pages = Math.max(1, Math.ceil(n / q.per)), el = document.getElementById(id), base = id === 'fePagerc' ? 10 : NR; renderPagerHtml(id, q.pg, pages, go);
    if (pages <= 1) el.innerHTML = n > base ? `<div style="display:flex;margin-top:14px;font-size:12px;">${pgSizeSelectHtml('')}</div>` : '';
    const se = el.querySelector('select'); if (!se) return;
    if (base === NR && !se.querySelector('option[value="5"]')) se.insertAdjacentHTML('afterbegin', '<option value="5">5</option>');
    se.removeAttribute('onchange'); se.value = String(q.per); se.onchange = () => { q.per = +se.value || base; q.pg = 1; q.open = null; root()._feKeep(redraw); };
  }
  const root = () => document.getElementById('fe-root'), curI = () => { const r = root(); return r && r._fe && r._fe.now ? r._fe : null; };
  const clamp = (q, n) => { q.pg = Math.min(Math.max(1, q.pg), Math.max(1, Math.ceil(n / q.per))); return (q.pg - 1) * q.per; };
  window.feGoR = p => { const I = curI(); if (I) { S.r.pg = p; S.r.open = null; root()._feKeep(() => drawL(I, 'r')); } };
  window.feGoO = p => { const I = curI(); if (I) { S.o.pg = p; S.o.open = null; root()._feKeep(() => drawL(I, 'o')); } };
  window.feGoC = p => { const I = curI(); if (I) { S.c.pg = p; root()._feKeep(() => drawC(I)); } };
  const when = s => { const b = bkk(s); return `${dLbl(b.slice(0, 10))} ${b.slice(11, 16)}`; };

  function drawL(I, k) {
    const q = S[k], L = LS[k], all = I.now.L.filter(x => x.reel === (k === 'r')), f = { v: x => x.v, en: x => x.en, co: x => x.co }[q.k], mx = Math.max(1, ...all.map(x => x.v)), T = $('l' + k), n = L.cols.length + 1;
    all.sort((a, b) => (f(a) - f(b)) * q.d || b.v - a.v || (a.d < b.d ? 1 : -1)); const off = clamp(q, all.length);
    const tv = sum(all, x => x.v), tp = sum([...all].sort((a, b) => b.v - a.v).slice(0, TOP), x => x.v);
    $('s' + k).textContent = all.length > TOP && tv ? `${TOP} ${L.n}ที่${L.cols[0][1]}สูงสุด = ${(tp / tv * 100).toFixed(0)}% ของทั้งหมด` : '';
    T.tHead.innerHTML = `<tr><th>${L.n}</th>${L.cols.map(([c, l]) => `<th${q.k === c ? ` aria-sort="${q.d > 0 ? 'ascending' : 'descending'}"` : ''}><button type="button" data-fes="${k}|${c}">${l} ${q.k === c ? (q.d > 0 ? '▲' : '▼') : '⇅'}</button></th>`).join('')}</tr>`;
    T.tBodies[0].innerHTML = all.slice(off, off + q.per).map(x => { const op = q.open === x.id, cap = esc(x.cap || 'ไม่มีข้อความ'), sub = esc([dLbl(x.d), k === 'o' ? tyN(x.ty) : '', pgN(x.pg)].filter(Boolean).join(' · '));
      return `<tr data-fep="${esc(x.id)}"${op ? ' class="on"' : ''}><td><span class="fe-p"><span class="fe-th">${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}</span><span><button type="button" class="fe-nm" data-fen="${esc(x.id)}" aria-expanded="${op}" title="${cap}">${cap}</button><small title="${sub}">${sub}</small></span></span></td><td class="fe-v"><b>${fmt(x.v)}</b><span class="fe-b"><i style="width:${(x.v / mx * 100).toFixed(1)}%"></i></span></td><td>${fmt(x.en)}</td><td>${fmt(x.co)}</td></tr>`
        + (op ? `<tr class="hs"><td colspan="${n}">${x.cm.slice(0, 5).map(c => `<div><span>${tags(c).join(' · ')}</span><span>${esc(c.message || 'ไม่มีข้อความ')}</span><span>${when(c.commented_at)}</span></div>`).join('') || '<small>ไม่มีคอมเมนต์ลูกค้า</small>'}<p><small>${x.co > 5 ? `แสดง 5 คอมเมนต์ล่าสุด จากทั้งหมด ${fmt(x.co)}` : ''}</small><a class="fe-lk" href="${esc(x.url)}" target="_blank" rel="noopener">เปิดโพสต์</a></p></td></tr>` : ''); }).join('') || `<tr><td colspan="${n}" class="empty">ไม่มี${k === 'r' ? ' Reels ' : 'โพสต์'}ในช่วงที่เลือก</td></tr>`;
    pager('fePager' + k, q, all.length, k === 'r' ? 'feGoR' : 'feGoO', () => drawL(I, k));
  }
  function drawT(I) {
    const by = (L, f) => { const m = new Map(); L.forEach(x => { const k = f(x); (m.get(k) || m.set(k, []).get(k)).push(x); }); return m; }, N = by(I.now.L, x => x.pg), P = I.P ? by(I.P.L, x => x.pg) : new Map();
    const rows = [...new Set([...N.keys(), ...P.keys()])].map(k => ({ k, n: stat(N.get(k) || []), p: I.P ? stat(P.get(k) || []) : null })).sort((a, b) => b.n.r - a.n.r || b.n.o - a.n.o), T = I.now;
    const mx = f => Math.max(1, ...rows.map(r => Math.max(r.n[f], r.p ? r.p[f] : 0))) * 1.02, M = { r: mx('r'), o: mx('o') }, cell = (r, f) => `<td class="fe-v"><b>${fmt(r.n[f])}</b><span class="fe-b"${r.p ? ` title="${I.PW}${I.PA} ${fmt(r.p[f])}"` : ''}><i style="width:${(r.n[f] / M[f] * 100).toFixed(1)}%"></i>${r.p ? `<u style="left:${(r.p[f] / M[f] * 100).toFixed(1)}%"></u>` : ''}</span></td>`;
    $('p').tBodies[0].innerHTML = rows.length ? rows.map(r => `<tr><td><b class="fe-e" title="${esc(pgN(r.k))}">${esc(pgN(r.k))}</b></td><td>${fmt(r.n.n)}</td>${cell(r, 'r')}${cell(r, 'o')}<td>${fmt(r.n.c)}</td></tr>`).join('') + `<tr class="sum"><td>รวม</td><td>${fmt(T.n)}</td><td>${fmt(T.r)}</td><td>${fmt(T.o)}</td><td>${fmt(T.c)}</td></tr>` : '<tr><td colspan="5" class="empty">ไม่มีโพสต์ในช่วงที่เลือก</td></tr>';
    $('pf').innerHTML = rows.length ? `<i></i>ช่วงที่เลือก${I.P ? `<u></u>${I.PW}${I.ct < I.o.to || I.PA ? ` (โพสต์ถึง ${dLbl(I.R.to)}${I.PA ? ' ยอด' + I.PA : ''})` : ''}` : ''}` : '';
    const Y = by(I.now.L, x => x.ty);
    $('t').tBodies[0].innerHTML = [...Y].sort((a, b) => (b[0] === 'reel') - (a[0] === 'reel') || sum(b[1], x => x.v) - sum(a[1], x => x.v)).map(([k, L]) => `<tr><td><b>${esc(tyN(k))}</b> <span class="fe-g">${k === 'reel' ? 'ยอดชม' : 'การเข้าถึง'}</span></td><td>${fmt(L.length)}</td><td>${fmt(sum(L, x => x.v))}</td><td>${fmt(med(L.map(x => x.v)))}</td><td>${fmt(sum(L, x => x.co))}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">ไม่มีโพสต์ในช่วงที่เลือก</td></tr>';
  }
  function drawC(I) {
    const all = I.cm = I.cm || I.now.L.flatMap(x => x.cm.map(c => ({ c, x }))).sort((a, b) => a.c.commented_at < b.c.commented_at ? 1 : -1), q = S.c;
    $('cf').innerHTML = CF.map(([k, l, f]) => `<button type="button" data-fef="${k}" aria-pressed="${q.f === k}">${l} ${fmt(all.filter(y => f(y.c)).length)}</button>`).join('');
    const rows = all.filter(y => CF.find(z => z[0] === q.f)[2](y.c)), off = clamp(q, rows.length);
    $('cm').tBodies[0].innerHTML = rows.slice(off, off + q.per).map(({ c, x }) => `<tr><td>${tags(c).map(t => `<span class="ui-chip">${t}</span>`).join(' ')}</td><td style="text-align:left"><span class="fe-e" title="${esc(c.message)}">${esc(c.message || 'ไม่มีข้อความ')}</span></td><td><span class="fe-e fe-g" title="${esc(pgN(x.pg))}">${esc(pgN(x.pg))}</span></td><td class="fe-g">${when(c.commented_at)}</td><td><a class="fe-lk" href="${esc(x.url)}" target="_blank" rel="noopener" title="${esc(x.cap)}">เปิดโพสต์</a></td></tr>`).join('') || '<tr><td colspan="5" class="empty">ไม่มีคอมเมนต์ในช่วงที่เลือก</td></tr>';
    pager('fePagerc', q, rows.length, 'feGoC', () => drawC(I));
  }

  // ===== หน้า · o = { root, from, to, page, alive } =====
  async function render(o) {
    shell(o.root);
    const { root: r, from, to, page } = o, I = r._fe = r._fe || {}, key = [from, to, page].join('|');
    // เทียบถึงเมื่อวาน เพราะโพสต์ของวันนี้ยังไม่ครบวัน
    const yd = dayAdd(fmtDateISO(new Date()), -1), ct = to < yd ? to : yd, none = ct < from, R = none ? null : getPrevPeriodRange(from, ct), noPrev = !none && R.from < SALES_DATA_START, cmp = !none && !noPrev;
    if (I.key !== key) { I.now = null; r.querySelector('.fe').classList.add('sk'); }
    // เทียบที่อายุเท่ากัน: โพสต์ช่วงก่อนใช้ยอดที่เก็บไว้ ณ วันเดียวกันของช่วงก่อน (โพสต์เดือนก่อนมีเวลาสะสมยอดนานกว่าเป็นเดือน)
    //   ช่วงที่จบไปนานกว่า 30 วัน ยอดนิ่งแล้ว = ใช้ค่าล่าสุดทั้งสองฝั่ง · ระบบเริ่มเก็บยอดรายวัน 16 ส.ค. 2026
    const days = (a, b) => Math.round((parseDateLocal(b) - parseDateLocal(a)) / 864e5), asOf = fmtDateISO(new Date(Date.now() - 8 * 36e5)), cut = cmp && R.from >= '2026-08-17' && days(ct, asOf) <= 30 ? dayAdd(R.to, Math.max(0, days(ct, asOf))) : '', cutT = cmp ? Date.now() - days(R.to, ct) * 864e5 : 0;
    const L = (await load(cmp ? R.from : from, to, cut)).filter(x => !page || x.pg === page); if (!o.alive()) return;
    if (I.key !== key) { S.r.pg = S.o.pg = S.c.pg = 1; S.r.open = S.o.open = null; }
    I.key = key; I.o = o; I.ct = ct; I.R = R; I.cm = null; I.PW = prevShiftN(from, none ? to : ct) === 1 ? 'เดือนก่อน' : 'ช่วงก่อน';
    I.now = stat(L.filter(x => x.d >= from && x.d <= to)); I.C = cmp ? ct === to ? I.now : stat(L.filter(x => x.d >= from && x.d <= ct)) : null; I.P = cmp ? stat(L.filter(x => x.d >= R.from && x.d <= R.to).map(x => { if (!cut) return x; const cm = x.cm.filter(c => Date.parse(c.commented_at) < cutT); return { ...x, v: x.v0, rs: x.rs0, cm, co: cm.length }; })) : null; I.PA = cut ? ` ณ ${dLbl(cut)}` : '';
    r.querySelector('.fe').classList.remove('sk'); const N = I.now, C = I.C, P = I.P, tip = cmp ? `เทียบ ${dLbl(from)} – ${dLbl(ct)} กับ ${dLbl(R.from)} – ${dLbl(R.to)}` : '';
    const vs = (f, tail, plain) => (cmp ? (!P[f] || P[f] < C[f] * .1 ? '<span class="ui-chip">—</span>' : plain ? chipS((C[f] - P[f]) / P[f] * 100, false, tip).replace(/ (up|dn)"/, '"') : chipS((C[f] - P[f]) / P[f] * 100, false, tip)) + `<span>${ct < to && C[f] !== N[f] ? `ถึง ${dLbl(ct)} ${fmt(C[f])} · ` : ''}${I.PW}${f === 'n' ? '' : I.PA} ${fmt(P[f])}</span>` : `<span>${none ? 'รอข้อมูลเข้าครบ' : 'ไม่มีข้อมูล' + I.PW}</span>`) + (tail ? `<span>· ${tail}</span>` : '');
    $('r').textContent = fmt(N.r); $('rd').innerHTML = vs('r', fmt(N.nr) + ' คลิป'); $('o').textContent = fmt(N.o); $('od').innerHTML = vs('o', fmt(N.no) + ' โพสต์');
    [['n', 1], ['e'], ['c'], ['a', 1]].forEach(([f, p]) => { $(f).textContent = fmt(N[f]); $(f + 'd').innerHTML = f === 'a' ? `<span>${N.c ? pct1(N.a / N.c) + ' ของคอมเมนต์ลูกค้า' : '&nbsp;'}</span>` : vs(f, '', p); });
    charts2(I); drawL(I, 'r'); drawL(I, 'o'); drawT(I); drawC(I);
  }
  window.FbEngagePage = { shell, render };
})();
