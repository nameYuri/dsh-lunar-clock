// Self-test for lunar.js against known ground-truth dates.
const Lunar = require("./lunar.cjs");

let pass = 0, fail = 0;
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) { pass++; console.log("PASS", label, JSON.stringify(actual)); }
  else { fail++; console.log("FAIL", label, "got", JSON.stringify(actual), "want", JSON.stringify(expected)); }
}

function lunar(y, m, d) {
  const r = Lunar.lunarFor(y, m, d);
  return r ? { month: r.month, leap: r.leap, day: r.day } : null;
}
function term(y, m, d) {
  const t = Lunar.solarTermFor(y, m, d);
  return t ? t.name : null;
}

// --- Lunar anchors (officially verifiable) ---
// 2025-01-28 was é™¤å¤• per the State Council 2025 notice; 2025-01-29 = æ­£æœˆåˆä¸€
check("2025-01-29 = æ­£æœˆ(1)åˆä¸€", lunar(2025, 1, 29), { month: 1, leap: false, day: 1 });
check("2025-01-28 = è…Šæœˆå»¿ä¹/ä¸‰å (month12 last day)", lunar(2025, 1, 28).month, 12);
// 2025 ç«¯åˆ = May 31 (Saturday), lunar 5-5
check("2025-05-31 = äº”æœˆåˆäº”", lunar(2025, 5, 31), { month: 5, leap: false, day: 5 });
// 2025 ä¸­ç§‹ = Oct 6 = å…«æœˆåäº”
check("2025-10-06 = å…«æœˆåäº”", lunar(2025, 10, 6), { month: 8, leap: false, day: 15 });
// 2025 has é—°å…­æœˆ; its åˆä¸€ = 2025-07-25
check("2025-07-25 = é—°å…­æœˆåˆä¸€", lunar(2025, 7, 25), { month: 6, leap: true, day: 1 });
// Day before = å…­æœˆåˆä¸€? no â€” 2025-07-24 should be å…­æœˆä¸‰å or å»¿ä¹ (non-leap month 6 end)
check("2025-07-24 = å…­æœˆ(éžé—°)æœˆæœ«", lunar(2025, 7, 24).month, 6);
check("2025-07-24 éžé—°", lunar(2025, 7, 24).leap, false);
// 2026 CNY = Feb 17 (annular solar eclipse day = new moon, Beijing time)
check("2026-02-17 = æ­£æœˆåˆä¸€", lunar(2026, 2, 17), { month: 1, leap: false, day: 1 });
check("2026-02-16 = é™¤å¤•(è…Šæœˆæœ«æ—¥)", lunar(2026, 2, 16).month, 12);
// å…ƒå®µ 2026 = Mar 3
check("2026-03-03 = æ­£æœˆåäº”", lunar(2026, 3, 3), { month: 1, leap: false, day: 15 });
// 2027 CNY = Feb 6
check("2027-02-06 = æ­£æœˆåˆä¸€", lunar(2027, 2, 6), { month: 1, leap: false, day: 1 });

// --- Solar term anchors ---
check("2024-12-21 = å†¬è‡³", term(2024, 12, 21), "å†¬è‡³");
check("2025-12-21 or 22 = å†¬è‡³ (check exact)", term(2025, 12, 21), "å†¬è‡³");
check("2025-04-04 = æ¸…æ˜Ž", term(2025, 4, 4), "æ¸…æ˜Ž");
check("2026-04-05 or 04 = æ¸…æ˜Ž", [term(2026, 4, 4), term(2026, 4, 5)].includes("æ¸…æ˜Ž"), true);
check("2026-06-21 = å¤è‡³?", [term(2026, 6, 20), term(2026, 6, 21), term(2026, 6, 22)].includes("å¤è‡³"), true);
check("2026-01-05 = å°å¯’?", [term(2026, 1, 5), term(2026, 1, 6)].includes("å°å¯’"), true);
check("2026-02-04 = ç«‹æ˜¥?", [term(2026, 2, 3), term(2026, 2, 4), term(2026, 2, 5)].includes("ç«‹æ˜¥"), true);

// --- Report actual computed values for manual review ---
console.log("\n--- spot values ---");
const spots = [
  [2026, 12, 20], // today
  [2026, 6, 19],  // ç«¯åˆ?
  [2026, 9, 25],  // ä¸­ç§‹?
  [2026, 10, 1],
  [2027, 1, 1],
];
for (const [y, m, d] of spots) {
  const r = Lunar.lunarFor(y, m, d);
  const t = Lunar.solarTermFor(y, m, d);
  console.log(
    `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}:`,
    r ? `${r.leap ? "é—°" : ""}${Lunar.monthName(r.month, false)}${Lunar.dayName(r.day)}` : "?",
    t ? `èŠ‚æ°”:${t.name}` : "",
  );
}
// ä¸­ç§‹ 2026: scan September/October for å…«æœˆåäº”
for (const [y, m, d] of [[2026, 9, 25], [2026, 9, 26], [2026, 9, 24]]) {
  const r = lunar(y, m, d);
  if (r && r.month === 8) console.log(`ä¸­ç§‹å€™é€‰ ${y}-${m}-${d}: month8 day${r.day}`);
}
// find å…«æœˆåäº” in 2026
outer: for (let mm = 9; mm <= 10; mm++) {
  for (let dd = 1; dd <= 31; dd++) {
    const r = lunar(2026, mm, dd);
    if (r && r.month === 8 && !r.leap && r.day === 15) {
      console.log(`2026 ä¸­ç§‹(å…«æœˆåäº”) = 2026-${mm}-${dd}`);
      break outer;
    }
  }
}
// find ç«¯åˆ 2026 (äº”æœˆåˆäº”)
outer2: for (let mm = 6; mm <= 7; mm++) {
  for (let dd = 1; dd <= 31; dd++) {
    const r = lunar(2026, mm, dd);
    if (r && r.month === 5 && !r.leap && r.day === 5) {
      console.log(`2026 ç«¯åˆ(äº”æœˆåˆäº”) = 2026-${mm}-${dd}`);
      break outer2;
    }
  }
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

