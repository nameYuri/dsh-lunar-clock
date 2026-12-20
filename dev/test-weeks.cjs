// Unit tests for the calendar math helpers extracted from client.js.
// Usage: node test-weeks.cjs <path-to-client.js>
const fs = require("node:fs");
const src = fs.readFileSync(process.argv[2], "utf8");
const start = src.indexOf("function utcParts(ms)");
const endMarker = "/* ---------------- styles";
const end = src.indexOf(endMarker);
if (start < 0 || end < 0 || end <= start) { console.log("FATAL: helpers not found"); process.exit(1); }
const body = src.slice(start, end);
eval(body);

let pass = 0, fail = 0;
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) pass++; else { fail++; console.log("FAIL", label, "got", JSON.stringify(actual), "want", JSON.stringify(expected)); }
}

// Monday of week containing 2026-12-20 (Sunday) -> 2026-12-14
check("monday of 2026-12-20", utcParts(mondayOfWeekMs(2026, 12, 20)), { y: 2026, m: 12, d: 14 });
// Monday of week containing a Monday stays the same day
check("monday stays", utcParts(mondayOfWeekMs(2026, 12, 14)), { y: 2026, m: 12, d: 14 });
// Week containing Dec 1 2026 (Tuesday) starts Nov 30
check("week of Dec 1 2026", utcParts(mondayOfWeekMs(2026, 12, 1)), { y: 2026, m: 11, d: 30 });
// Week containing Feb 1 2027 (a Monday) starts on itself
check("week of Feb 1 2027", utcParts(mondayOfWeekMs(2027, 2, 1)), { y: 2027, m: 2, d: 1 });
// 42 consecutive days from a week start stay within-day aligned
const s0 = mondayOfWeekMs(2026, 12, 1);
check("42 consecutive", utcParts(s0 + 41 * 86400000), { y: 2027, m: 1, d: 10 });
// utcParts round-trips
check("utcParts roundtrip", utcParts(Date.UTC(2027, 0, 5)), { y: 2027, m: 1, d: 5 });
// addMonths across year boundaries
check("addMonths +1 Dec", addMonthsClamped(2026, 12, 1), { y: 2027, m: 1 });
check("addMonths -1 Jan", addMonthsClamped(2027, 1, -1), { y: 2026, m: 12 });
check("addMonths +13", addMonthsClamped(2026, 12, 13), { y: 2028, m: 1 });
check("addMonths -13", addMonthsClamped(2027, 1, -13), { y: 2025, m: 12 });
// Decade window logic used by the year picker (inline in renderYearGrid):
// decade start of 2026 -> 2020; window spans 2019..2030
const dec = Math.floor(2026 / 10) * 10;
check("decade of 2026", dec, 2020);
check("decade of 2020 boundary", Math.floor(2020 / 10) * 10, 2020);
check("decade of 2029", Math.floor(2029 / 10) * 10, 2020);
console.log(`calendar math: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
