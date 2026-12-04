// Usage: node system/tools/build-exam.js tests/<name>.json
// Builds exams/<name>.html: the exam player with the test built in, ready to double-click.
const fs = require("fs"), path = require("path");
const file = process.argv[2];
if (!file) { console.error("Usage: node system/tools/build-exam.js tests/<name>.json"); process.exit(2); }
const root = path.join(__dirname, "..", "..");
const test = JSON.parse(fs.readFileSync(file, "utf8"));
const player = fs.readFileSync(path.join(root, "system", "player", "player.html"), "utf8");
const marker = '<script id="test-data" type="application/json"></script>';
if (!player.includes(marker)) { console.error("player.html: test-data marker not found"); process.exit(1); }
const out = path.join(root, "exams", path.basename(file, ".json") + ".html");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, player.replace(marker, '<script id="test-data" type="application/json">' + JSON.stringify(test).replace(/</g, "\\u003c") + "</script>"));
console.log("Built " + path.relative(root, out) + " – double-click it to start the exam.");
