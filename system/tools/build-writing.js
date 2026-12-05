// Usage: node system/tools/build-writing.js <writing.json> [out.html]
// Builds one self-contained exam page: writing-player.html + the test, with each image inlined as a base64 data URI.
// Default output: next to the JSON for book tests (path contains "IELTS Tests"), else writing-exams/<name>.html.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const [file, outArg] = process.argv.slice(2);
if (!file) { console.error("Usage: node system/tools/build-writing.js <writing.json> [out.html]"); process.exit(2); }
const root = path.join(__dirname, "..", "..");
const v = cp.spawnSync("node", [path.join(__dirname, "validate-writing.js"), file], { encoding: "utf8" });
if (v.status !== 0) { console.error(v.stderr || v.stdout); process.exit(1); }
const test = JSON.parse(fs.readFileSync(file, "utf8"));
for (const k of test.tasks) if (k.image) {
  const p = path.resolve(path.dirname(file), k.image), ext = path.extname(p).toLowerCase();
  k.image = "data:image/" + (ext === ".png" ? "png" : "jpeg") + ";base64," + fs.readFileSync(p).toString("base64");
}
const player = fs.readFileSync(path.join(root, "system", "player", "writing-player.html"), "utf8");
const marker = '<script id="test-data" type="application/json"></script>';
if (!player.includes(marker)) { console.error("writing-player.html: test-data marker not found"); process.exit(1); }
const book = /IELTS Tests/.test(path.resolve(file));
const out = outArg ? path.resolve(outArg) : book ? path.join(path.dirname(path.resolve(file)), path.basename(file, ".json") + ".html") : path.join(root, "writing-exams", path.basename(file, ".json") + ".html");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, player.replace(marker, () => '<script id="test-data" type="application/json">' + JSON.stringify(test).replace(/</g, "\\u003c") + "</script>"));
console.log("Built " + path.relative(root, out) + " – double-click it to start the exam.");
