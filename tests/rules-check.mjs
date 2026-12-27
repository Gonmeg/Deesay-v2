// ด่านตรวจกติกา (2026-12-27 เมฆเลือก: กัน 9 ข้อ เตือน 3 ข้อ) — รันก่อนเผยแพร่เว็บใน pages.yml และรันเองก่อน push
//   ใช้:  node tests/rules-check.mjs          ตรวจ · เจอจุดใหม่ในข้อที่กัน = จบด้วย exit 1 (เว็บไม่อัปเดต ของเดิมยังใช้ได้)
//         node tests/rules-check.mjs --prune  หลังแก้จุดเดิมแล้ว: เอาจุดที่แก้แล้วออกจาก rules-baseline.json (ไม่เพิ่มจุดใหม่ให้)
// จุดเดิมก่อนเปิดใช้อยู่ใน tests/rules-baseline.json จึงไม่กัน · แก้ข้อความรอบ ๆ จุดเดิม = นับเป็นจุดใหม่ ให้แก้คำนั้นไปพร้อมกัน
// จะยกเว้นคำใหม่ / เพิ่ม baseline เอง ต้องให้เมฆโอเคก่อน · เพิ่มคำภาษาพูดใหม่ที่ SPOKEN
// ตรวจเฉพาะข้อความในโค้ด (ไม่นับ comment) — ข้อความที่มาจากฐานข้อมูลมองไม่เห็น
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = path.join(ROOT, 'tests', 'rules-baseline.json');
const LIVE = 'https://gonmeg.github.io/Deesay-v2/dashboard.html';

// ภาษาพูด → คำที่ใช้แทน (รายการที่เมฆตกลงไว้)
const SPOKEN = [
  ['ช่องทางไหนทำให้', 'ยอดขายแยกตามช่องทาง'], ['ยอดเปลี่ยนแรง', 'ยอดขายเปลี่ยนแปลงสูง'], ['ของใกล้หมด', 'สินค้าใกล้หมดสต็อก'],
  ['คุ้มที่สุด', 'ประสิทธิภาพสูงสุด'], ['ใช้เงินมากแต่', '% ค่า Ads สูงกว่าปกติ'], ['ห้างยังไม่ส่งยอด', 'รอข้อมูลจากห้าง'],
  ['>ใช้ไป<', 'ค่า Ads'], ['ขายวันละ', 'ขายเฉลี่ยต่อวัน'], ['ขายกี่ SKU', 'จำนวน SKU'], ['กี่แคมเปญ', 'จำนวน Campaign'],
  ['ดูอีก (?:\\d| )', 'แสดงเพิ่ม N รายการ'], ['ดูอีกที', 'ควรตรวจสอบ'], ['มาแรง', 'เติบโตสูง'], ['ขึ้นแรง', 'เติบโตสูง'], ['ไปดูเลย', 'ดูรายละเอียด'],
  ['ไม่ให้เลย', 'ไม่อนุญาต'], ['ใช้งานส่วนไหน', 'สิทธิ์การใช้งาน'], ['พูดถึงอะไร', 'หัวข้อความคิดเห็น'], ['ครั้งต่อไปซื้ออะไร', 'สินค้าที่ซื้อครั้งถัดไป'],
  ['มาถึงวันไหน', 'วันที่ข้อมูลล่าสุด'], ['(?<!ทด)ลองต่อ', 'ทดสอบเพิ่มเติม'],
];
const TEAM_ONLY = /^(admin|health|upload)\.html$|^office(scene)?\.js$/;

// where: text = ข้อความ (string / HTML) · code = โค้ดนอกข้อความ
const RULES = [
  { id: 'baht', block: 1, name: 'ใช้ ฿', fix: 'ตัวเลขเงินไม่ใส่สัญลักษณ์', re: /฿/g, skip: (f, t) => t.includes('๑๒๓') },   // ตารางแปลงเลขไทยของเครื่องสแกน
  { id: 'ads', block: 1, name: 'ใช้ "แอด"', fix: 'ใช้ Ads', re: /(?<!น้อง)แอด(?!มิน|ไวซ์)/g },
  { id: 'spoken', block: 1, name: 'คำภาษาพูด', re: new RegExp(SPOKEN.map(x => x[0]).join('|'), 'g'), fixOf: m => `ใช้ "${SPOKEN.find(x => new RegExp(x[0].replace('(?<!ทด)', '')).test(m))?.[1]}"` },
  { id: 'stock', block: 1, name: 'สะกด "สต๊อก"', fix: 'ใช้ สต็อก', re: /สต๊อก/g },
  { id: 'meg', block: 1, name: 'มีชื่อเมฆบนหน้าเว็บ', fix: 'ใช้ ผู้ดูแลระบบ', re: /เมฆ/g },
  { id: 'dialog', block: 1, name: 'กล่องแจ้งเตือนของเบราว์เซอร์', fix: 'ใช้ uiConfirm / กล่องของเว็บ', where: 'code', re: /(?<![\w$.])(?:window\.)?(?:alert|confirm|prompt)\s*\(/g },
  { id: 'dialog', block: 1, name: 'กล่องแจ้งเตือนของเบราว์เซอร์', fix: 'ใช้ uiConfirm / กล่องของเว็บ', re: /\bon[a-z]+\s*=\s*\\?["'][^"']*?(?<![\w$.])(?:window\.)?(?:alert|confirm|prompt)\s*\(/g },
  { id: 'retired', block: 1, name: 'ข้อมูลที่เลิกใช้แล้ว', fix: 'ดูรายการใน CLAUDE.md', re: /Normalized_All|SKU_Revenue\.csv|Power BI|Windsor|mv_daily_channel_summary|mv_tta_clip_daily/g },
  { id: 'retired', block: 1, name: 'โปรแกรมเสริมไม่ล็อกเวอร์ชัน', fix: 'ใส่เลขเต็ม เช่น @4.4.1', re: /https:\/\/(?:cdn\.jsdelivr\.net\/(?:npm|gh)|unpkg\.com|cdnjs\.cloudflare\.com\/ajax\/libs)\/[^"'\s`)<>]+/g, skip: (f, t, m) => /(?:@|\/)v?\d+\.\d+\.\d+/.test(m) },
  { id: 'loan', name: 'คำทับศัพท์ภาษาไทย', fix: 'ใช้ Campaign / Promotion / Commission / Brand / Platform / Live', re: /แคมเปญ|โปรโมชั่น|โปรโมชัน|คอมมิชชั่น|คอมมิชชัน|แบรนด์|แพลตฟอร์ม|ไลฟ์/g },
  { id: 'api', name: 'คำว่า API / Cowork ในหน้าที่ทีมเห็น', fix: 'บอกที่มาด้วยคำทั่วไป', re: /\bAPI\b|\bCowork\b/g, skip: f => TEAM_ONLY.test(f) },
  { id: 'scroll', name: 'ตารางที่ต้องเลื่อนในกล่อง', fix: 'แบ่งหน้าด้วย renderPagerHtml()', re: /<div[^>]*style=\\?"(?=[^"]*max-height)(?=[^"]*overflow(?:-y)?:\s*(?:auto|scroll))[^"]*"[^>]*>\s*(?=<table)/g },
];

// แยกโค้ด JS เป็น 2 ชั้น (ความยาวเท่าเดิม ตำแหน่งบรรทัดไม่เลื่อน): text = เฉพาะเนื้อใน string / template · code = ที่เหลือ · comment และ regex หายทั้งคู่
export function split(s) {
  const text = [], code = [], n = s.length; let i = 0, prev = '', word = '';
  const put = (a, b) => { const c = s[i]; text.push(c === '\n' ? c : a ? c : ' '); code.push(c === '\n' ? c : b ? c : ' '); i++; };
  const tpl = []; let depth = 0;   // tpl = ระดับปีกกาของ ${ } ที่ค้างอยู่
  const inTpl = () => { while (i < n) { if (s[i] === '\\') { put(1, 0); if (i < n) put(1, 0); } else if (s[i] === '`') { put(0, 1); prev = '`'; word = ''; return; } else if (s[i] === '$' && s[i + 1] === '{') { put(0, 0); put(0, 0); tpl.push(depth); prev = '{'; word = ''; return; } else put(1, 0); } };
  while (i < n) {
    const c = s[i], d = s[i + 1];
    if (c === '/' && d === '/') { while (i < n && s[i] !== '\n') put(0, 0); continue; }
    if (c === '/' && d === '*') { put(0, 0); put(0, 0); while (i < n && !(s[i] === '*' && s[i + 1] === '/')) put(0, 0); if (i < n) { put(0, 0); put(0, 0); } continue; }
    if (c === '"' || c === "'") { put(0, 1); while (i < n && s[i] !== c && s[i] !== '\n') { if (s[i] === '\\') put(1, 0); if (i < n) put(1, 0); } if (i < n) put(0, 1); prev = c; word = ''; continue; }
    if (c === '`') { put(0, 1); inTpl(); continue; }
    if (c === '/' && (!prev || /[(,=:[!&|?{};+\-*%~^<>]/.test(prev) || /^(return|typeof|case|in|of|delete|void|throw|new|else|do)$/.test(word))) {
      let cls = false; put(0, 0);
      while (i < n && s[i] !== '\n' && (cls || s[i] !== '/')) { if (s[i] === '\\') put(0, 0); else if (s[i] === '[') cls = true; else if (s[i] === ']') cls = false; if (i < n) put(0, 0); }
      put(0, 0); while (i < n && /[a-z]/.test(s[i])) put(0, 0); prev = ')'; word = ''; continue;
    }
    if (c === '{') depth++;
    if (c === '}') { if (tpl.length && tpl[tpl.length - 1] === depth) { tpl.pop(); put(0, 0); inTpl(); continue; } depth--; }
    if (/[\w$]/.test(c)) { word = /[\w$]/.test(s[i - 1] || '') ? word + c : c; prev = c; } else if (!/\s/.test(c)) { prev = c; word = ''; }
    put(0, 1);
  }
  return { text: text.join(''), code: code.join('') };
}
const blank = x => x.replace(/[^\n]/g, ' ');
function layers(f, s) {
  if (f.endsWith('.css')) return { text: s.replace(/\/\*[\s\S]*?\*\//g, blank), code: '' };
  if (f.endsWith('.js')) { const r = split(s); r.text = r.text.replace(/<!--[\s\S]*?-->/g, blank); return r; }
  const code = []; let at = 0, text = '';
  s = s.replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, x => x.replace(/\/\*[\s\S]*?\*\//g, blank));
  for (const m of s.matchAll(/<!--[\s\S]*?-->|<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    text += s.slice(at, m.index); at = m.index + m[0].length;
    if (m[2] === undefined) { text += blank(m[0]); continue; }
    const st = m[0].indexOf('>') + 1, r = split(m[2]);
    code.push([m.index + st, r.code]); text += m[0].slice(0, st) + r.text.replace(/<!--[\s\S]*?-->/g, blank) + blank('</script>');
  }
  text += s.slice(at);
  let c = blank(s); for (const [o, t] of code) c = c.slice(0, o) + t + c.slice(o + t.length);
  return { text, code: c };
}

export function scan(root = ROOT) {
  const hits = [];
  for (const f of fs.readdirSync(root).filter(f => /\.(js|html|css)$/.test(f)).sort()) {
    const s = fs.readFileSync(path.join(root, f), 'utf8'), L = layers(f, s);
    for (const r of RULES) {
      const src = r.where === 'code' ? L.code : L.text;
      for (const m of src.matchAll(r.re)) {
        const a = src.lastIndexOf('\n', m.index) + 1, e = src.indexOf('\n', m.index), line = src.slice(a, e < 0 ? undefined : e);
        if (r.skip && r.skip(f, line, m[0])) continue;
        // key = คำ + ข้อความรอบ ๆ (ย้ายไฟล์ / เลื่อนบรรทัดแล้วยังเป็นจุดเดิม)
        const key = s.slice(Math.max(a, m.index - 12), m.index + Math.min(m[0].length, 60) + 12).split('\n')[0].replace(/\s+/g, ' ').trim();
        hits.push({ id: r.id, block: r.block, name: r.name, fix: r.fixOf ? r.fixOf(m[0]) : r.fix, f, line: s.slice(0, m.index).split('\n').length, key });
      }
    }
  }
  return hits;
}

// รหัสลับ + ไฟล์ข้อมูลบริษัท (ทุกไฟล์ใน repo รวม tests)
export function secrets(root = ROOT) {
  const out = [], add = (f, line, key, fix) => out.push({ id: 'secret', block: 1, name: 'รหัสลับ / ไฟล์ข้อมูลบริษัท', fix, f, line, key });
  const list = execFileSync('git', ['-C', root, '-c', 'core.quotepath=off', 'ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  const OK = new Set(['th-address.json', 'tests/package.json', 'tests/package-lock.json', 'tests/rules-baseline.json']);
  for (const f of list) {
    if (!fs.existsSync(path.join(root, f))) continue;
    if (/\.(csv|tsv|xlsx?|xlsm|json|sql|parquet|pdf|zip|docx?|env)$|(^|\/)\.env/i.test(f) && !OK.has(f)) add(f, 1, 'ไฟล์ข้อมูล', 'เก็บนอก repo (repo เปิดสาธารณะ)');
    if (/\.(png|jpe?g)$/i.test(f) && !f.startsWith('office/')) add(f, 1, 'รูป', 'รูปหน้าจอมีตัวเลขบริษัท เก็บนอก repo');
    if (!/\.(m?js|html|css|py|sh|ya?ml|md|json|txt|sql|env)$|(^|\/)\.[^/]+$/i.test(f)) continue;
    fs.readFileSync(path.join(root, f), 'utf8').split('\n').forEach((l, i) => {
      if (/sb_secret_[\w-]{10,}|sk-ant-[\w-]{10,}|gh[pousr]_\w{30,}|github_pat_\w{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(l)) add(f, i + 1, 'รหัสลับ', 'เอาออก แล้วเปลี่ยนรหัสใหม่ทันที');
      for (const m of l.matchAll(/eyJ[\w-]+\.(eyJ[\w-]+)/g)) { let p = {}; try { p = JSON.parse(Buffer.from(m[1], 'base64url').toString()); } catch {} if (p.role !== 'anon') add(f, i + 1, 'token', 'ใส่ได้เฉพาะ anon key'); }
    });
  }
  return out;
}

// แก้ dashboard.html ต้องขยับ data-build: เทียบกับหน้าที่ใช้อยู่จริง (ไม่นับเลข ?v= ที่ระบบใส่ให้)
export function buildCheck(now, live) {
  const norm = s => s.replace(/\?v=[\w-]+/g, '?v=').replace(/\r/g, '').trim(), b = s => (s.match(/data-build="([^"]+)"/) || [])[1];
  if (!b(now)) return { id: 'build', block: 1, name: 'ไม่พบเลขเวอร์ชัน data-build', fix: 'ใส่ data-build ใน dashboard.html', f: 'dashboard.html', line: 1, key: '' };
  if (norm(now) !== norm(live) && b(now) === b(live)) return { id: 'build', block: 1, name: 'แก้ dashboard.html แต่ไม่ขยับ data-build', fix: `เปลี่ยนจาก ${b(now)} เป็นเลขถัดไป`, f: 'dashboard.html', line: now.slice(0, now.indexOf('data-build="')).split('\n').length, key: b(now) };
  return null;
}

async function main() {
  const hits = scan(), base = JSON.parse(fs.readFileSync(BASE, 'utf8')), left = {}, used = {};
  for (const [id, a] of Object.entries(base)) { left[id] = new Map(); a.forEach(k => left[id].set(k, (left[id].get(k) || 0) + 1)); }
  const fresh = hits.filter(h => { const m = left[h.id], c = m?.get(h.key) || 0; if (!c) return true; m.set(h.key, c - 1); (used[h.id] ||= []).push(h.key); return false; });
  if (process.argv.includes('--prune')) {
    for (const id of Object.keys(base)) base[id] = (used[id] || []).sort();
    fs.writeFileSync(BASE, JSON.stringify(base, null, 1) + '\n'); console.log('✓ เอาจุดที่แก้แล้วออกจากรายการจุดเดิม');
  }
  fresh.push(...secrets());
  try {
    const r = await fetch(`${LIVE}?t=${Date.now()}`, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error('HTTP ' + r.status);
    const x = buildCheck(fs.readFileSync(path.join(ROOT, 'dashboard.html'), 'utf8'), await r.text()); if (x) fresh.push(x);
  } catch (e) { console.log(`⚠️ เทียบเลขเวอร์ชันกับเว็บจริงไม่ได้ (${e.message}) — ข้ามข้อนี้`); }
  const bad = fresh.filter(h => h.block), warn = fresh.filter(h => !h.block), CI = !!process.env.GITHUB_ACTIONS;
  const show = (h, lv) => { console.log(`${lv === 'error' ? '❌' : '⚠️'} ${h.f}:${h.line} ${h.name} «${h.key}» → ${h.fix}`); if (CI) console.log(`::${lv} file=${h.f},line=${h.line}::${h.name} → ${h.fix}`); };
  warn.forEach(h => show(h, 'warning')); bad.forEach(h => show(h, 'error'));
  console.log(`จุดเดิมที่ยังไม่ได้แก้ ${Object.values(used).flat().length} · ใหม่: กัน ${bad.length} เตือน ${warn.length}`);
  if (bad.length) { console.error('❌ ผิดกติกา เว็บจะไม่อัปเดต (ของเดิมยังใช้ได้) — แก้ตามรายการด้านบนแล้ว push ใหม่'); process.exitCode = 1; } else console.log('✓ ผ่านด่านกติกา');
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
