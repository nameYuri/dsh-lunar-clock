const fs = require("node:fs");
const path = require("node:path");
const src = fs.readFileSync(path.join(__dirname, "..", "client.js"), "utf8");
// engine region: from start up to the loader call; drop the outer "(() => {" opener.
const loaderAt = src.indexOf("window.__ModuleLoader__.load");
let region = src.slice(0, loaderAt);
// strip outer IIFE opening
region = region.replace(/\(\(\)\s*=>\s*\{/, "");
// the region ends with the engine's IIFE closure "})();\n\n  /* ...module... */\n\n  "
// remove trailing whitespace/comment tail after the engine IIFE closure.
const closureIdx = region.lastIndexOf("})();");
region = region.slice(0, closureIdx + 5);
region += "\nmodule.exports = Lunar;";
const factory = new Function("module", "exports", "require", region);
const mod = { exports: {} };
factory(mod, mod.exports, require);
const Lunar = mod.exports;
if (!Lunar || typeof Lunar.lunarFor !== "function") { console.log("FATAL: extraction failed"); process.exit(1); }

let pass = 0, fail = 0;
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) pass++; else { fail++; console.log("FAIL", label, "got", JSON.stringify(actual), "want", JSON.stringify(expected)); }
}
function lunar(y, m, d) {
  const r = Lunar.lunarFor(y, m, d);
  return r ? { month: r.month, leap: r.leap, day: r.day } : null;
}
check("2025-01-29 CNY", lunar(2025,1,29), {month:1,leap:false,day:1});
check("2026-02-17 CNY", lunar(2026,2,17), {month:1,leap:false,day:1});
check("2027-02-06 CNY", lunar(2027,2,6), {month:1,leap:false,day:1});
check("leap6 2025", lunar(2025,7,25), {month:6,leap:true,day:1});
check("duanwu 2025", lunar(2025,5,31), {month:5,leap:false,day:5});
check("midautumn 2025", lunar(2025,10,6), {month:8,leap:false,day:15});
check("today 2026-12-20", lunar(2026,12,20), {month:11,leap:false,day:12});
check("qingming 2026", (Lunar.solarTermFor(2026,4,4)||Lunar.solarTermFor(2026,4,5)||{}).name, "清明");
check("dongzhi 2025", (Lunar.solarTermFor(2025,12,21)||Lunar.solarTermFor(2025,12,22)||{}).name, "冬至");
let prev = null, breaks = 0;
let cur = new Date(Date.UTC(2026, 0, 1));
const end = Date.UTC(2027, 6, 1);
while (cur.getTime() < end) {
  const y = cur.getUTCFullYear(), m = cur.getUTCMonth() + 1, d = cur.getUTCDate();
  const r = Lunar.lunarFor(y, m, d);
  if (!r) breaks++;
  else if (prev) {
    const same = r.monthStart.key === prev.monthStart.key;
    if (same && r.day !== prev.day + 1) breaks++;
    if (!same && r.day !== 1) breaks++;
  }
  prev = r;
  cur = new Date(cur.getTime() + 86400000);
}
check("continuity breaks=0", breaks, 0);
console.log(`inlined engine: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
