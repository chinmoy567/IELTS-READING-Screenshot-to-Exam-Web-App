// Usage: node system/tools/book-writing-pages.js <ocrDir> [--write]
// Finds each test's Writing pages in the OCR output of book-ocr.js (pages that contain "WRITING TASK 1" / "WRITING TASK 2")
// and prints them. With --write it records writingStart / writingEnd in <ocrDir>/index.json (existing Reading fields stay as they are).
// Books like Cambridge 20 (re-typed copy) may not be detected: then find the pages by hand and patch index.json.
const fs = require("fs"), path = require("path");
const [dir, flag] = process.argv.slice(2);
if (!dir) { console.error("Usage: node system/tools/book-writing-pages.js <ocrDir> [--write]"); process.exit(2); }
const pages = fs.readdirSync(dir).filter(f => /^p-\d+\.txt$/.test(f)).sort().map(f => ({ n: parseInt(f.slice(2), 10), t: fs.readFileSync(path.join(dir, f), "utf8") }));
const hit = pages.filter(p => /WRITING\s+TASK\s+[12]/i.test(p.t));
const groups = []; // consecutive pages (gap <= 1) form one test's writing section
for (const p of hit) { const g = groups[groups.length - 1]; if (g && p.n - g.end <= 1) g.end = p.n; else groups.push({ start: p.n, end: p.n }); }
const idxFile = path.join(dir, "index.json"), idx = fs.existsSync(idxFile) ? JSON.parse(fs.readFileSync(idxFile, "utf8")) : { tests: {} };
groups.forEach((g, i) => {
  const head = pages.find(p => p.n === g.start).t.split("\n").slice(0, 6).join(" ");
  const m = head.match(/\bTest\s*([1-9])\b/i);
  g.test = m ? m[1] : String(i + 1);
  console.log(`Writing section ${i + 1}: pages ${g.start}-${g.end} (test ${g.test}${m ? "" : ", guessed by order"})`);
  if (flag === "--write") { idx.tests[g.test] = idx.tests[g.test] || {}; if (idx.tests[g.test].writingStart) console.log("  (kept first match; later pages are probably model answers)"); else { idx.tests[g.test].writingStart = g.start; idx.tests[g.test].writingEnd = g.end; } }
});
if (!groups.length) console.log('No page contains "WRITING TASK 1/2". Locate the Writing pages by hand (grep the OCR text) and patch index.json.');
if (flag === "--write") { fs.writeFileSync(idxFile, JSON.stringify(idx, null, 2)); console.log("Updated " + idxFile); }
