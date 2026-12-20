const Lunar = require("./lunar.cjs");
function lunar(y,m,d){ const r = Lunar.lunarFor(y,m,d); return r ? {month:r.month,leap:r.leap,day:r.day} : null; }
let fail = 0;
function check(label, actual, expected){
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  console.log((ok ? "PASS" : "FAIL"), label, JSON.stringify(actual), ok ? "" : "want " + JSON.stringify(expected));
  if (!ok) fail++;
}
// historical & future anchors
check("1949-01-29 CNY", lunar(1949,1,29), {month:1,leap:false,day:1});
check("1900-01-31 CNY", lunar(1900,1,31), {month:1,leap:false,day:1});
check("2100-02-09 CNY?", lunar(2100,2,9), {month:1,leap:false,day:1});
// 2044 has leap month 7; its first day = 2044-08-13? verify leap detection consistency: month 7 leap exists somewhere in Aug/Sep 2044
let found = null;
for (let m = 7; m <= 10 && !found; m++) for (let d = 1; d <= 31 && !found; d++) {
  const r = lunar(2044,m,d);
  if (r && r.leap && r.month === 7 && r.day === 1) found = `2044-${m}-${d}`;
}
console.log("2044 闰七月初一 =", found || "NOT FOUND");
// consecutive-day sanity: scan 2026, ensure every day maps and day increments mod length
let prev = null, breaks = 0;
for (let m = 1; m <= 12; m++) for (let d = 1; d <= 28; d++) {
  const r = Lunar.lunarFor(2026,m,d);
  if (!r) { breaks++; console.log("missing", m, d); continue; }
  if (prev) {
    const expectedDay = prev.day + 1;
    if (r.month === prev.month && r.leap === prev.leap && r.day !== expectedDay) { breaks++; console.log("nonconsecutive at", m, d, prev, r); }
  }
  prev = r;
}
console.log("continuity breaks:", breaks);
// month lengths sanity: all 29/30
let badLen = 0;
const lengths = new Set();
for (const gy of [2025,2026,2027,2033,2044]) {
  const s = Lunar._test ? null : null;
}
for (let m = 1; m <= 12; m++) for (let d = 1; d <= 28; d++) {
  const r = Lunar.lunarFor(2033,m,d);
  if (r) lengths.add(r.monthLength);
}
console.log("month lengths seen in 2033:", [...lengths].sort().join(","));
if (![...lengths].every(l => l === 29 || l === 30)) { badLen++; console.log("BAD month length"); }
// 2033 problem: 闰冬月(11) — first day of leap month 11 = 2033-12-22?
let leap2033 = null;
for (let m = 11; m <= 12 && !leap2033; m++) for (let d = 1; d <= 31 && !leap2033; d++) {
  const r = lunar(2033,m,d);
  if (r && r.leap && r.month === 11 && r.day === 1) leap2033 = `2033-${m}-${d}`;
}
console.log("2033 闰冬月初一 =", leap2033 || "not found (acceptable if rule differs)");
console.log("fails:", fail);

