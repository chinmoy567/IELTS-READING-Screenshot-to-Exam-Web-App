// Usage: node system/tools/validate-writing.js <writing.json>
// Checks a Writing test file: JSON parses, required fields, allowed HTML only, every referenced image exists.
const fs = require("fs"), path = require("path");
const file = process.argv[2];
if (!file) { console.error("Usage: node system/tools/validate-writing.js <writing.json>"); process.exit(2); }
let t;
try { t = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { console.error("INVALID JSON:", e.message); process.exit(1); }
const errors = [], need = (c, m) => { if (!c) errors.push(m); };
need(typeof t.title === "string" && t.title.trim(), "title is missing");
need(t.module === "academic" || t.module === "general", 'module must be "academic" or "general"');
need(t.durationMinutes === undefined || (typeof t.durationMinutes === "number" && t.durationMinutes > 0), "durationMinutes is optional; if present it must be a positive number");
need(Array.isArray(t.tasks) && t.tasks.length >= 1 && t.tasks.length <= 2, "tasks[] must have 1 or 2 entries");
const isNum = v => typeof v === "number" && isFinite(v) && v > 0;
(t.tasks || []).forEach((k, i) => {
  const w = `tasks[${i}] (${k.label || "no label"})`;
  need(typeof k.label === "string" && k.label.trim(), `${w}: label is missing`);
  need(isNum(k.minWords), `${w}: minWords must be a positive number`);
  need(isNum(k.suggestedMinutes), `${w}: suggestedMinutes must be a positive number`);
  need(typeof k.prompt === "string" && k.prompt.trim(), `${w}: prompt is missing`);
  const tags = String(k.prompt || "").match(/<\/?[a-zA-Z][^>]*>/g) || [];
  tags.forEach(g => { if (!/^<\/?(i|b)>$/.test(g) && !/^<br\s*\/?>$/.test(g)) errors.push(`${w}: tag ${g} is not allowed (only <i>, <b>, <br>)`); });
  need(!/<(?![\/a-zA-Z])/.test(String(k.prompt || "")), `${w}: stray "<" in prompt`);
  need(k.image === null || k.image === undefined || typeof k.image === "string", `${w}: image must be a path or null`);
  if (typeof k.image === "string") {
    const p = path.resolve(path.dirname(file), k.image);
    if (!/\.(png|jpe?g)$/i.test(k.image)) errors.push(`${w}: image must be .png or .jpg`);
    else if (!fs.existsSync(p)) errors.push(`${w}: image file not found: ${p}`);
    else if (fs.statSync(p).size < 200) errors.push(`${w}: image file is empty or too small`);
    need(typeof k.imageAlt === "string" && k.imageAlt.trim(), `${w}: imageAlt is required when there is an image`);
  }
});
if (t.module === "academic" && Array.isArray(t.tasks) && t.tasks[0]) need(typeof t.tasks[0].image === "string", "Academic Task 1 needs an image");
if (t.module === "general" && Array.isArray(t.tasks) && t.tasks[0]) need(!t.tasks[0].image, "General Training Task 1 (a letter) must not have an image");
if (Array.isArray(t.tasks) && t.tasks[1]) need(!t.tasks[1].image, "Task 2 must not have an image");
if (errors.length) { console.error("PROBLEMS:\n- " + errors.join("\n- ")); process.exit(1); }
console.log(`OK: ${t.tasks.length} task(s), module ${t.module}, ${t.tasks.filter(k => k.image).length} image(s)`);
