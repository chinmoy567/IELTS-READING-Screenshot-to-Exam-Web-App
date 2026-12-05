// Usage: node system/tools/verify-test.js <test.json> <ocrDir> <testNumber|firstPage-lastPage>
// Independent check of a built test against the book's OCR text (made by book-ocr.js).
//  A. Every passage paragraph / question / option / instruction line in the JSON is aligned, word by word,
//     with the book text (fuzzy, so OCR noise like "rn"->"m" is ignored) and every real difference is listed:
//     a word the test has but the book lacks, a word the book has but the test lacks, or a changed word.
//  B. Book lines whose words are mostly absent from the JSON (dropped or altered paragraphs).
//  C. Answer key: word and TRUE/FALSE/YES/NO answers are compared with the key page; letter answers cannot be
//     read by OCR, so they are listed for a one-image visual check of the key page.
// Exit 1 if anything FAILS. WARN = a word-level difference: look at the book image, do not ignore it.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const [file, ocrDir, which] = process.argv.slice(2);
if (!file || !ocrDir || !which) { console.error("Usage: node system/tools/verify-test.js <test.json> <ocrDir> <testNumber|a-b>"); process.exit(2); }
const test = JSON.parse(fs.readFileSync(file, "utf8"));
const idx = JSON.parse(fs.readFileSync(path.join(ocrDir, "index.json"), "utf8"));
let from, to, keyPage = null;
if (/^\d+-\d+$/.test(which)) { [from, to] = which.split("-").map(Number); }
else { const t = idx.tests[which]; if (!t || !t.readingStart) { console.error("Test " + which + " not found in index.json"); process.exit(2); } from = t.readingStart; to = t.readingEnd; keyPage = t.keyPage || null; }
const rd = n => { const f = path.join(ocrDir, "p-" + String(n).padStart(3, "0") + ".txt"); return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : ""; };

const norm = s => s.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
  .replace(/[‘’ʼ`´]/g, "'").replace(/[“”]/g, '"').replace(/[–—−]/g, "-").replace(/₂/g, "2").toLowerCase();
const tok = s => norm(s).replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);

function lev(a, b) {
  const m = a.length, n = b.length; let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
  return prev[n];
}
const eqCache = new Map();
function eq(a, b) {
  if (a === b) return true;
  const k = a + "|" + b; if (eqCache.has(k)) return eqCache.get(k);
  let r;
  if (/\d/.test(a) || /\d/.test(b)) r = false;
  else { const L = Math.max(a.length, b.length); r = L >= 4 && Math.abs(a.length - b.length) <= 2 && lev(a, b) <= Math.floor(L / 3); }
  eqCache.set(k, r); return r;
}

const freq = new Map();
for (const f of fs.readdirSync(ocrDir)) if (/^p-\d+\.txt$/.test(f)) for (const w of tok(fs.readFileSync(path.join(ocrDir, f), "utf8"))) freq.set(w, (freq.get(w) || 0) + 1);
const real = w => /^[a-z]{3,}$/.test(w) && (freq.get(w) || 0) >= 3; // OCR garbles are rare words; real words repeat
const pageTexts = []; for (let p = from; p <= to; p++) pageTexts.push(rd(p));
const bookLines = pageTexts.join("\n").split("\n");
const B = tok(pageTexts.join("\n"));
const tri = new Map(); for (let i = 0; i + 3 <= B.length; i++) { const k = B.slice(i, i + 3).join(" "); (tri.get(k) || tri.set(k, []).get(k)).push(i); }

let fails = 0, warns = 0; const out = [];
const log = (lvl, msg) => { out.push(lvl + "  " + msg); if (lvl === "FAIL") fails++; if (lvl === "WARN") warns++; };

// ---- align one JSON text against the book
function align(label, raw) {
  const J = tok(raw); if (J.length < 4) return;
  // find the best window using exact trigram seeds
  const votes = new Map();
  for (let i = 0; i + 3 <= J.length; i++) { const hits = tri.get(J.slice(i, i + 3).join(" ")); if (!hits || hits.length > 6) continue; for (const p of hits) { const d = Math.round((p - i) / 6); votes.set(d, (votes.get(d) || 0) + 1); } }
  let bestD = null, bestV = 0; for (const [d, v] of votes) { const tot = v + (votes.get(d - 1) || 0) + (votes.get(d + 1) || 0); if (tot > bestV) { bestV = tot; bestD = d; } }
  if (bestD === null || bestV < Math.max(1, Math.floor(J.length / 25))) { log("FAIL", `${label}: text not found in book pages ${from}-${to}. Starts: "${raw.replace(/<[^>]*>/g, " ").trim().slice(0, 70)}"`); return; }
  const centre = bestD * 6, ws = Math.max(0, centre - 12), we = Math.min(B.length, centre + J.length + 12);
  const W = B.slice(ws, we), m = J.length, n = W.length;
  const dp = Array.from({ length: m + 1 }, () => new Int32Array(n + 1));
  for (let i = 1; i <= m; i++) { dp[i][0] = i; for (let j = 1; j <= n; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (eq(J[i - 1], W[j - 1]) ? 0 : 1)); }
  // semi-global: free start (row 0 = 0 for all j) and free end
  for (let j = 0; j <= n; j++) dp[0][j] = 0;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (eq(J[i - 1], W[j - 1]) ? 0 : 1));
  let jEnd = 0; for (let j = 0; j <= n; j++) if (dp[m][j] < dp[m][jEnd]) jEnd = j;
  const diffs = []; let i = m, j = jEnd;
  while (i > 0) {
    if (j > 0 && dp[i][j] === dp[i - 1][j - 1] + (eq(J[i - 1], W[j - 1]) ? 0 : 1)) { if (!eq(J[i - 1], W[j - 1]) && real(J[i - 1]) && real(W[j - 1])) diffs.push(`CHANGED: test "${J[i - 1]}" but book "${W[j - 1]}"`); i--; j--; }
    else if (dp[i][j] === dp[i - 1][j] + 1) { if (real(J[i - 1])) diffs.push(`EXTRA in test (or OCR missed it): "${J[i - 1]}" after "${J[i - 2] || ""}"`); i--; }
    else { if (i < m && j > 0 && real(W[j - 1])) diffs.push(`MISSING in test: book has "${W[j - 1]}" before "${J[i] || ""}"`); j--; }
  }
  const cost = dp[m][jEnd];
  if (m >= 8 && cost > m * 0.35) log("FAIL", `${label}: ${cost} of ${m} words differ from the book. Starts: "${raw.replace(/<[^>]*>/g, " ").trim().slice(0, 60)}"`);
  else if (diffs.length) log("WARN", `${label}: ${diffs.reverse().slice(0, 6).join("; ")}`);
}
const checkText = (label, raw) => {
  if (!raw) return;
  // check line by line (<br>), skip TRUE/FALSE/YES/NO definition lines (the book prints them in columns, OCR scrambles them)
  for (const line of String(raw).split(/<br\s*\/?>/)) for (const seg of line.split(/\{\d+\}/)) {
    if (/^\s*(<b>)?\s*(true|false|not given|yes|no)\b/i.test(seg)) continue;
    if (tok(seg).length >= 6) align(label, seg);
  }
};
const jsonText = [];
const add = (label, s) => { if (s) { checkText(label, s); jsonText.push(String(s)); } };
for (const part of test.parts) {
  const L = part.label;
  add(L + " banner", part.banner); add(L + " heading", part.passage.heading); add(L + " byline", part.passage.byline);
  part.passage.paragraphs.forEach((p, i) => add(`${L} para ${typeof p === "string" ? i + 1 : p.label || i + 1}`, typeof p === "string" ? p : p.text));
  for (const g of part.groups) {
    const G = `${L} Q${g.from}-${g.to}`;
    add(G + " instructions", g.instructions); add(G + " title", g.title); add(G + " text", g.text);
    for (const [k, v] of Object.entries(g.list || {})) add(`${G} list ${k}`, v);
    for (const [k, v] of Object.entries(g.options || {})) add(`${G} option ${k}`, v);
    for (const q of g.questions || []) { add(`Q${q.n}`, q.text); for (const [k, v] of Object.entries(q.options || {})) add(`Q${q.n} option ${k}`, v); }
    for (const it of g.items || []) add(`Q${it.n}`, it.label);
  }
}

// ---- B. book -> JSON: lines whose words are mostly missing from the test
const vocab = new Set(tok(jsonText.join(" \n "))); const vocabArr = [...vocab];
const inVocab = w => vocab.has(w) || (w.length >= 4 && vocabArr.some(v => eq(w, v)));
const noise = /ieltsxpress|mirsielts|^test \d|^reading|^listening|^\d+$|^p\. ?\d+|on your answer sheet|^in boxes|^write |^choose |^questions? \d|^complete |^do the following|^if the statement|^if it is impossible|^(true|false|not given|yes|no)\b/i;
let bChecked = 0;
for (const raw of bookLines) {
  const line = raw.trim(); if (noise.test(line)) continue;
  const w = tok(line).filter(x => x.length >= 3); if (w.length < 5) continue;
  bChecked++;
  const miss = w.filter(x => !inVocab(x));
  if (miss.length / w.length > 0.5) log("WARN", `book line mostly absent from test: "${line.slice(0, 90)}"`);
}

// ---- C. answer key
const letterQs = [];
if (keyPage) {
  const keyTxt = rd(keyPage), kw = " " + tok(keyTxt).join(" ") + " ";
  const keyWords = keyTxt.split("\n").map(s => norm(s).trim()).filter(Boolean);
  const check = (n, ans) => {
    if (Array.isArray(ans) || /^[A-K]$/.test(ans)) { letterQs.push(n); return; }
    const alts = String(ans).split("|").map(s => tok(s).join(" "));
    if (!alts.some(a => kw.includes(" " + a + " ") || kw.includes(" " + a) || (a.length > 4 && kw.includes(" " + a.replace(/s$/, "") + " ")))) log("FAIL", `answer key Q${n}: "${ans}" not found on key page ${keyPage}`);
  };
  const isTF = a => /^(TRUE|FALSE|NOT GIVEN|YES|NO)$/.test(a), seqJson = [];
  for (const part of test.parts) for (const g of part.groups) {
    for (const q of g.questions || []) { if (isTF(q.answer)) seqJson.push(q.answer.toLowerCase()); else check(q.n, q.answer); }
    for (const it of g.items || []) if (it.answer) check(it.n, it.answer);
    if (g.answers && !Array.isArray(g.answers)) for (const [n, a] of Object.entries(g.answers)) check(n, a);
    if (Array.isArray(g.answers)) letterQs.push(`${g.from}-${g.to}`);
  }
  const seqKey = keyWords.filter(l => /^(true|false|not given|yes|no)$/.test(l));
  if (seqJson.join(",") !== seqKey.join(",")) log("WARN", `TRUE/FALSE/YES/NO sequence differs from key page OCR (test ${seqJson.length}, key ${seqKey.length}). Check key page ${keyPage} by eye.`);
  else log("OK", `TRUE/FALSE/NOT GIVEN/YES/NO answers (${seqJson.length}) match the key page in order`);
} else log("WARN", "no key page known: answers not checked");

const v = cp.spawnSync("node", [path.join(__dirname, "validate-test.js"), file], { encoding: "utf8" });
log(v.status === 0 ? "OK" : "FAIL", "validator: " + (v.stdout + v.stderr).trim().split("\n")[0]);

console.log(`Verify ${path.basename(file)} against book pages ${from}-${to}${keyPage ? ", key page " + keyPage : ""}`);
console.log(out.join("\n"));
console.log(`\nChecked ${bChecked} long book lines. FAIL: ${fails}, WARN: ${warns}`);
if (letterQs.length) console.log(`NEEDS VISUAL CHECK (OCR cannot read single letters): open key page ${keyPage} and compare the letter answers for Q ${letterQs.join(", ")}`);
process.exit(fails ? 1 : 0);
