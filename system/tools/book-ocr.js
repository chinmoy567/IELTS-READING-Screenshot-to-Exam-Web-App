// Usage: node system/tools/book-ocr.js <book.pdf> <outDir> [dpi=170]
// Renders every page and OCRs it with Windows OCR (free, local). Output: <outDir>/p-NNN.png + p-NNN.txt.
// Then writes <outDir>/index.json: where each test's Reading passages, questions and answer key are.
const fs=require("fs"),path=require("path"),cp=require("child_process");
const WR=process.argv.includes("--writing");
const [pdf,out,dpi="170"]=process.argv.slice(2).filter(a=>a!=="--writing");
if(!pdf||!out){console.error("Usage: node system/tools/book-ocr.js <book.pdf> <outDir> [dpi]");process.exit(2);}
fs.mkdirSync(out,{recursive:true});
if(!fs.readdirSync(out).some(f=>f.endsWith(".png"))){
  console.log("Rendering pages...");
  cp.spawnSync("pdftoppm",["-r",dpi,"-png",pdf,path.join(out,"p")],{stdio:["ignore","ignore","ignore"]});
}
console.log("OCR (skips pages already done)...");
const r=cp.spawnSync("powershell",["-NoProfile","-File",path.join(__dirname,"ocr-image.ps1"),out],{stdio:"inherit"});
if(r.status!==0){console.error("OCR failed");process.exit(1);}
const pages=fs.readdirSync(out).filter(f=>/^p-\d+\.txt$/.test(f)).sort().map(f=>({n:parseInt(f.slice(2),10),t:fs.readFileSync(path.join(out,f),"utf8")}));
const idx={pages:pages.length,tests:{}};
let cur=null;
for(const p of pages){
  const first=p.t.split("\n").slice(0,4).join(" ");
  const m=first.match(/\bTest\s*([1-9])\b/);
  const isKey=/Listening and Reading answer keys/i.test(p.t.slice(0,300));
  if(m&&!isKey)cur=m[1];
  if(/^\s*READING\s*$/m.test(p.t.slice(0,200))&&/READING PASSAGE 1/i.test(p.t)&&m){idx.tests[m[1]]=idx.tests[m[1]]||{};idx.tests[m[1]].readingStart=p.n;}
  if(isKey){const k=p.t.match(/TEST\s*([1-9])/i);if(k&&/READING/.test(p.t)){idx.tests[k[1]]=idx.tests[k[1]]||{};idx.tests[k[1]].keyPage=p.n;}}
}
// reading end = last page before the next "Test N Listening/Writing" front matter; approximate: page before key section / next test
const nums=Object.keys(idx.tests).sort();
for(const k of nums){const t=idx.tests[k];if(!t.readingStart)continue;
  let end=t.readingStart;
  for(let i=t.readingStart;i<=pages.length;i++){const pg=pages.find(x=>x.n===i);if(!pg)break;
    if(/Writing/.test(pg.t.slice(0,200))&&i>t.readingStart+3)break; if(/WRITING TASK 1/i.test(pg.t))break; end=i;}
  t.readingEnd=end;}
fs.writeFileSync(path.join(out,"index.json"),JSON.stringify(idx,null,2));
console.log(JSON.stringify(idx,null,2));
// Optional: node book-ocr.js <pdf> <outDir> [dpi] --writing  also records writingStart/writingEnd per test in index.json (book-writing-pages.js). Without the flag nothing changes.
if(WR)cp.spawnSync("node",[path.join(__dirname,"book-writing-pages.js"),out,"--write"],{stdio:"inherit"});
