const fs = require("node:fs");
const src = fs.readFileSync(process.argv[2], "utf8");
// extract the HOLIDAY_YEARS object literal and rebuild OFF_DAYS/WORK_DAYS logic
const m = src.match(/const HOLIDAY_YEARS = \{[\s\S]*?\n      \};/);
if (!m) { console.log("FATAL: HOLIDAY_YEARS not found"); process.exit(1); }
const HOLIDAY_YEARS = eval("(" + m[0].replace(/^const HOLIDAY_YEARS = /, "").replace(/;$/, "") + ")");
function parseKey(str) { const [y, mm, d] = str.split("-").map(Number); return y * 10000 + mm * 100 + d; }
const OFF_DAYS = new Map();
const WORK_DAYS = new Set();
for (const data of Object.values(HOLIDAY_YEARS)) {
  for (const p of data.periods) {
    const item = { ...p, fromKey: parseKey(p.from), toKey: parseKey(p.to) };
    const [y1, m1, d1] = p.from.split("-").map(Number);
    let dt = Date.UTC(y1, m1 - 1, d1);
    let cur = item.fromKey;
    while (cur <= item.toKey) {
      OFF_DAYS.set(cur, item);
      dt += 86400000;
      const dd = new Date(dt);
      cur = dd.getUTCFullYear() * 10000 + (dd.getUTCMonth() + 1) * 100 + dd.getUTCDate();
    }
  }
  for (const w of data.workdays) WORK_DAYS.add(parseKey(w));
}
let pass = 0, fail = 0;
function off(key, label, shouldBe) {
  const has = OFF_DAYS.has(key);
  if (has === shouldBe) pass++;
  else { fail++; console.log("FAIL", label, key, "off=", has, "want", shouldBe); }
}
function work(key, label, shouldBe) {
  const has = WORK_DAYS.has(key);
  if (has === shouldBe) pass++;
  else { fail++; console.log("FAIL", label, key, "work=", has, "want", shouldBe); }
}
// 2026 official
off(20260215, "2026 spring first (eve-1)", true);
off(20260223, "2026 spring last", true);
off(20260224, "2026 spring+1", false);
work(20260214, "2026 adjusted sat", true);
work(20260228, "2026 adjusted sat2", true);
off(20260925, "2026 midautumn", true);
off(20261007, "2026 national last", true);
work(20261010, "2026 national adj", true);
// 2027 official — the corrected entries
off(20270101, "2027 newyear", true);
off(20270103, "2027 newyear last", true);
off(20270104, "2027 jan4 workday", false);
off(20270205, "2027 spring eve", true);
off(20270213, "2027 spring last (9th)", true);
off(20270212, "2027 spring 8th also off", true);
off(20270214, "2027 feb14 is workday", false);
work(20270214, "2027 feb14 adjusted", true);
work(20270131, "2027 jan31 adjusted", true);
off(20270501, "2027 labour first", true);
off(20270505, "2027 labour last", true);
off(20270503, "2027 labour mid", true);
work(20270508, "2027 may8 adjusted", true);
off(20270609, "2027 duanwu single", true);
off(20270607, "2027 jun7 NOT off", false);
off(20270608, "2027 jun8 NOT off", false);
off(20270915, "2027 midautumn single", true);
off(20271007, "2027 national last", true);
work(20270926, "2027 sep26 adjusted", true);
work(20271009, "2027 oct9 adjusted", true);
// no cross-year leak: period off-day keys carry correct holiday
const p = OFF_DAYS.get(20270205);
if (p && p.key === "spring") pass++; else { fail++; console.log("FAIL spring key tag"); }
console.log(`holiday data: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
