// Migrates DnD groups that are actually classification questions to "type": "classify".
// Classification: options <= questions AND answers have repeating letters.
const fs = require("fs"), path = require("path");
const { execSync } = require("child_process");
const root = path.join(__dirname, "..", "..");
const files = execSync("git ls-files \"*.json\"", { cwd: root, encoding: "utf8" })
  .trim().split("\n").filter(f => f.includes("reading"));
let changed = 0, total = 0;
for (const f of files) {
  const full = path.join(root, f);
  const t = JSON.parse(fs.readFileSync(full, "utf8"));
  let modified = false;
  for (const p of t.parts || []) {
    for (const g of p.groups || []) {
      if (g.type !== "dnd") continue;
      const opts = Object.keys(g.list || {}).length;
      const qs = g.to - g.from + 1;
      const ans = Object.values(g.answers || {});
      if (opts <= qs && new Set(ans).size < ans.length) {
        g.type = "classify";
        modified = true;
        total++;
        console.log("  " + f + " Q" + g.from + "-" + g.to + " -> classify (" + opts + " opts, " + qs + " qs)");
      }
    }
  }
  if (modified) {
    fs.writeFileSync(full, JSON.stringify(t, null, 1) + "\n");
    changed++;
  }
}
console.log("\nChanged " + total + " groups in " + changed + " files.");
