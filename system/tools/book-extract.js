// Usage: node system/tools/book-extract.js <ocrDir> <testNumber> [out.txt]
// Prints (or writes) the OCR text of one test's Reading pages plus its answer-key page, with page markers.
// Read THIS text to build the test JSON instead of looking at page images (far fewer tokens).
// OCR garbles some words and cannot read single-letter answers: check those pages as images.
const fs = require("fs"), path = require("path");
const [dir, n, outFile] = process.argv.slice(2);
if (!dir || !n) { console.error("Usage: node system/tools/book-extract.js <ocrDir> <testNumber> [out.txt]"); process.exit(2); }
const t = JSON.parse(fs.readFileSync(path.join(dir, "index.json"), "utf8")).tests[n];
if (!t || !t.readingStart) { console.error("Test " + n + " not found in index.json"); process.exit(2); }
const pg = p => { const f = path.join(dir, "p-" + String(p).padStart(3, "0")); return { txt: fs.readFileSync(f + ".txt", "utf8"), png: f + ".png" }; };
let s = `# Test ${n} Reading: PDF pages ${t.readingStart}-${t.readingEnd}, answer key page ${t.keyPage}\n`;
for (let p = t.readingStart; p <= t.readingEnd; p++) s += `\n=== PDF page ${p} (image: ${pg(p).png}) ===\n${pg(p).txt}\n`;
if (t.keyPage) s += `\n=== ANSWER KEY page ${t.keyPage} (OCR drops letter answers: LOOK AT THE IMAGE: ${pg(t.keyPage).png}) ===\n${pg(t.keyPage).txt}\n`;
if (outFile) { fs.writeFileSync(outFile, s); console.log("Wrote " + outFile + " (" + s.length + " chars)"); } else console.log(s);
