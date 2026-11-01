// Content checker. Usage: node tools/validate.mjs [theory=btt] [--chapter N]
// Loads the same scripts the browser loads (in a sandbox) and checks every chapter's data.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const args = process.argv.slice(2);
const theory = args.find(a => !a.startsWith("--")) || "btt";
const onlyCh = args.includes("--chapter") ? +args[args.indexOf("--chapter") + 1] : null;

// Expected test-question counts per chapter (multiples of 4 so the 4 tests stay balanced; total 200).
const EXPECT = {
  btt: { 0: 0, 1: 12, 2: 16, 3: 20, 4: 12, 5: 20, 6: 12, 7: 20, 8: 20, 9: 20, 10: 16, 11: 8, 12: 16, 13: 8 },
  ftt: { 0: 8, 1: 12, 2: 16, 3: 12, 4: 12, 5: 20, 6: 16, 7: 16, 8: 8, 9: 16, 10: 16, 11: 16, 12: 8, 13: 16, 14: 8 },
  rtt: { 0: 8, 1: 16, 2: 16, 3: 12, 4: 12, 5: 12, 6: 16, 7: 20, 8: 12, 9: 16, 10: 20, 11: 16, 12: 16, 13: 8 },
};

const sandbox = { console, URLSearchParams, location: { search: "" }, localStorage: undefined };
sandbox.window = sandbox;
vm.createContext(sandbox);
const run = f => vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f });
["js/core.js", "js/scenes.js", "js/signs.js", `content/${theory}/meta.js`].forEach(run);
const chFiles = fs.readdirSync(path.join(root, "content", theory)).filter(f => /^ch\d+\.js$/.test(f)).sort();
const errors = [], warns = [];
for (const f of chFiles) {
  try { run(`content/${theory}/${f}`); } catch (err) { errors.push(`${f}: failed to load: ${err.message}`); }
}

const SG = sandbox.SGDT;
const th = SG.theories[theory];
const allQ = new Map();
let totalMin = 0, totalQ = 0, totalCards = 0;
const ANIM = /^(fade|out|pop|slide|show|blink|pulse|move|draw)@[\d.]+\+[\d.]+$/;

for (const ch of th.chapters) {
  if (onlyCh !== null && ch.n !== onlyCh) continue;
  const where = `ch${ch.n}`;
  const err = m => errors.push(`${where}: ${m}`), warn = m => warns.push(`${where}: ${m}`);
  for (const k of ["title", "pages", "summary", "targetMin"]) if (ch[k] === undefined) err(`missing ${k}`);

  const ids = new Set();
  ch.scenes.forEach((s, i) => {
    const w = `scene ${i} (${s.id})`;
    if (!s.id) err(`scene ${i} missing id`);
    if (ids.has(s.id)) err(`duplicate scene id ${s.id}`);
    ids.add(s.id);
    if (!s.title) err(`${w} missing title`);
    if (!s.text || s.text.length < 20) err(`${w} missing/short text`);
    if (typeof s.visual !== "function") { err(`${w} visual must be a function`); return; }
    let html;
    try { html = s.visual(); } catch (x) { err(`${w} visual threw: ${x.message}`); return; }
    if (typeof html !== "string" || html.length < 20) err(`${w} visual returned nothing`);
    for (const m of html.matchAll(/data-a="([^"]*)"/g))
      for (const tok of m[1].trim().split(/\s+/)) if (!ANIM.test(tok)) err(`${w} bad animation "${tok}"`);
    if (/undefined|NaN/.test(html)) err(`${w} visual contains "undefined" or "NaN"`);
    for (const m of html.matchAll(/data-path="#([^"]+)"/g)) if (!html.includes(`id="${m[1]}"`)) err(`${w} data-path #${m[1]} has no matching path`);
  });

  const tl = SG.timeline(ch);
  const mins = tl.total / 60;
  totalMin += mins;
  if (Math.abs(mins - ch.targetMin) / ch.targetMin > 0.2) warn(`runs ${mins.toFixed(1)} min vs target ${ch.targetMin} min`);

  const checkMcq = (q, w, optKey, ansKey, textKey) => {
    const opts = q[optKey];
    if (!q[textKey]) err(`${w} missing question text`);
    if (!Array.isArray(opts) || opts.length < 3 || opts.length > 4) err(`${w} needs 3–4 options`);
    else {
      if (new Set(opts.map(o => o.toLowerCase().trim())).size !== opts.length) err(`${w} duplicate options`);
      if (!(Number.isInteger(q[ansKey]) && q[ansKey] >= 0 && q[ansKey] < opts.length)) err(`${w} answer index out of range`);
      if (opts.some(o => /all of the above|none of the above|both a/i.test(o))) err(`${w} avoid all/none-of-the-above (options are shuffled)`);
    }
    if (!q.e) err(`${w} missing explanation (e)`);
    if (!q.ref || !/^(BTT|FTT|RTT) p\.\d+/.test(q.ref)) err(`${w} ref must look like "BTT p.52"`);
  };

  if (!ch.checkpoints.length) err("no checkpoints");
  if (ch.targetMin >= 7 && ch.checkpoints.length < 2) warn("chapters ≥7 min should have a mid-chapter checkpoint too");
  ch.checkpoints.forEach((c, i) => {
    if (!ids.has(c.after)) err(`checkpoint ${i} 'after' refers to unknown scene ${c.after}`);
    checkMcq(c, `checkpoint ${i}`, "o", "a", "q");
  });

  ch.cards.forEach((c, i) => {
    if (!c.f || !c.b) err(`card ${i} needs f and b`);
    if (!c.ref) err(`card ${i} missing ref`);
  });
  totalCards += ch.cards.length;
  if (ch.cards.length < 6) warn(`only ${ch.cards.length} flashcards`);

  const exp = EXPECT[theory]?.[ch.n];
  if (exp !== undefined && ch.questions.length !== exp) err(`has ${ch.questions.length} test questions, expected ${exp}`);
  const dist = [0, 0, 0, 0];
  ch.questions.forEach((q, i) => {
    checkMcq(q, `question ${i}`, "o", "a", "q");
    if (q.see && !ids.has(q.see)) err(`question ${i} 'see' refers to unknown scene ${q.see}`);
    const key = (q.q || "").toLowerCase().replace(/\W+/g, " ").trim();
    if (allQ.has(key)) err(`question ${i} duplicates ${allQ.get(key)}`);
    allQ.set(key, `${where} q${i}`);
    if (Number.isInteger(q.a)) dist[q.a]++;
  });
  totalQ += ch.questions.length;
  if (ch.questions.length >= 8 && Math.max(...dist) > ch.questions.length * 0.5) warn(`answer positions unbalanced ${JSON.stringify(dist)}`);

  console.log(`ch${String(ch.n).padStart(2)}  ${mins.toFixed(1).padStart(5)} min (target ${ch.targetMin})  scenes ${String(ch.scenes.length).padStart(3)}  checkpoints ${ch.checkpoints.length}  cards ${String(ch.cards.length).padStart(3)}  questions ${String(ch.questions.length).padStart(3)}   ${ch.title}`);
}

console.log(`\nTOTAL ${totalMin.toFixed(1)} min, ${totalCards} cards, ${totalQ} test questions (${th.test.tests} × ${th.test.questions} = ${th.test.tests * th.test.questions} needed)`);
if (onlyCh === null) for (let n = 1; n <= th.test.tests; n++) {
  const got = SG.testQuestions(th, n).length;
  if (got !== th.test.questions) warns.push(`test ${n} has ${got} questions (needs ${th.test.questions}; fine while chapters are missing)`);
}
warns.forEach(w => console.log("WARN  " + w));
errors.forEach(e => console.log("ERROR " + e));
console.log(errors.length ? `\n${errors.length} error(s)` : "\nOK");
process.exit(errors.length ? 1 : 0);
