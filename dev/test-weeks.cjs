// Unit tests for the calendar math helpers extracted from client.js,
// including the continuous week-strip logic (row indexing, dominant month).
// Usage: node test-weeks.cjs <path-to-client.js>
const fs = require("node:fs");
const src = fs.readFileSync(process.argv[2], "utf8");
const start = src.indexOf("function utcParts(ms)");
const endMarker = "/* ---------------- styles";
const end = src.indexOf(endMarker);
if (start < 0 || end < 0 || end <= start) { console.log("FATAL: helpers not found"); process.exit(1); }
const body = src.slice(start, end);
// const/let bindings do not escape eval's scope — export the constants explicitly.
eval(body + "\n;globalThis.__lc = { EPOCH_MS, END_MONDAY_MS, epochRowCount, rowIndexOfMs, rowForMonth, dominantMonth };");
// Functions leak from direct eval into this scope; consts are reached via __lc.
var EPOCH_MS = globalThis.__lc.EPOCH_MS;
var epochRowCount = globalThis.__lc.epochRowCount;
var rowForMonth = globalThis.__lc.rowForMonth;
var dominantMonth = globalThis.__lc.dominantMonth;

let pass = 0, fail = 0;
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) pass++; else { fail++; console.log("FAIL", label, "got", JSON.stringify(actual), "want", JSON.stringify(expected)); }
}

// ---- existing week math ----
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
check("decade of 2026", Math.floor(2026 / 10) * 10, 2020);
check("decade of 2020 boundary", Math.floor(2020 / 10) * 10, 2020);
check("decade of 2029", Math.floor(2029 / 10) * 10, 2020);

// ---- continuous week strip ----
// Epoch is a Monday in the first week containing 1900-01-01.
check("epoch is monday", utcParts(EPOCH_MS), { y: 1900, m: 1, d: 1 });
// Row count covers 1900..2100: the Monday of the 2100-12-31 week is the last row.
const expectRows = Math.round((mondayOfWeekMs(2100, 12, 31) - mondayOfWeekMs(1900, 1, 1)) / (7 * 86400000)) + 1;
check("strip row count", epochRowCount, expectRows);
check("strip row count exact", epochRowCount, 10488);
// rowForMonth lands on the week containing the 1st.
const rDec26 = rowForMonth(2026, 12);
check("rowForMonth dec 2026 monday", utcParts(EPOCH_MS + rDec26 * 7 * 86400000), { y: 2026, m: 11, d: 30 });
// A month whose 1st is a Monday anchors exactly on it.
const rFeb27 = rowForMonth(2027, 2);
check("rowForMonth feb 2027 monday", utcParts(EPOCH_MS + rFeb27 * 7 * 86400000), { y: 2027, m: 2, d: 1 });
// Consecutive months differ by 4 or 5 rows (28/29/30/31-day months, week-aligned).
for (const [y, m, want] of [[2026, 1, 4], [2026, 2, 4], [2026, 3, 5], [2026, 7, 4]]) {
  const nx = addMonthsClamped(y, m, 1);
  const diff = rowForMonth(nx.y, nx.m) - rowForMonth(y, m);
  check(`month step ${y}-${m}`, diff, want);
}
// Dominant month: a week belongs to the month owning its center (Thursday) day.
// Six rows starting at Dec 2026's anchor: rows cover Nov30-Jan10; December owns all of them.
check("dominant dec 2026", dominantMonth(rDec26, 6), { y: 2026, m: 12 });
// Six rows starting one row before the Feb 2027 anchor: weeks of Jan25..Mar1,
// February owns 4 rows (Feb1,8,15,22) vs January's 2 -> February dominates.
check("dominant feb 2027 window", dominantMonth(rFeb27 - 1, 6), { y: 2027, m: 2 });
// Mid-transition window: rows starting 2 before the Feb anchor cover Jan11..Feb15
// -> Jan owns weeks Jan11,18,25 (3) vs Feb 1,8,15 (3)? tie resolved by first max
// insertion order; verify the actual outcome matches implementation behavior:
{
  const counts = new Map();
  for (let r = rFeb27 - 2; r < rFeb27 - 2 + 6; r++) {
    const cell = utcParts(EPOCH_MS + r * 7 * 86400000 + 3 * 86400000);
    const k = cell.y * 100 + cell.m;
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  const dom = dominantMonth(rFeb27 - 2, 6);
  const domCount = counts.get(dom.y * 100 + dom.m);
  const maxCount = Math.max(...counts.values());
  check("dominant has max count in tie window", domCount, maxCount);
}
// End of range: the final strip row's week contains 2100-12-31.
const lastMonday = utcParts(EPOCH_MS + (epochRowCount - 1) * 7 * 86400000);
check("last row is monday", new Date(EPOCH_MS + (epochRowCount - 1) * 7 * 86400000).getUTCDay(), 1);
check("last row contains 2100-12-31 within its week", (() => {
  const ms = EPOCH_MS + (epochRowCount - 1) * 7 * 86400000;
  const endMs = Date.UTC(2100, 11, 31);
  return endMs >= ms && endMs < ms + 7 * 86400000;
})(), true);
check("last monday sane", lastMonday.y, 2100);

console.log(`calendar math: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
