// Usage: node system/tools/crop-image.js <in.png> <out.png> <x> <y> <w> <h>   (pixels)
//        node system/tools/crop-image.js <in.png>                              (prints the image size)
// Crops a rectangle out of a page render (made by book-ocr.js) to make a Task 1 figure. Uses Windows System.Drawing: no install.
const cp = require("child_process"), path = require("path");
const a = process.argv.slice(2);
if (!a.length) { console.error("Usage: node system/tools/crop-image.js <in.png> <out.png> <x> <y> <w> <h>"); process.exit(2); }
const args = a.length === 1 ? [a[0], a[0], 0, 0, 0, 0] : a;
const r = cp.spawnSync("powershell", ["-NoProfile", "-File", path.join(__dirname, "crop-image.ps1"), ...args.map(String)], { stdio: "inherit" });
process.exit(r.status === null ? 1 : r.status);
