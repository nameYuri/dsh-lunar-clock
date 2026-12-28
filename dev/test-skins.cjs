// Tests for the seasonal skin logic extracted from client.js.
// Usage: node test-skins.cjs <path-to-client.js>
const fs = require("node:fs");
const src = fs.readFileSync(process.argv[2], "utf8");

// Pull the lunar engine plus the skin block: evaluate everything from the
// engine start through the SKIN helpers. The engine is self-contained in an
// IIFE assigned to const Lunar; the skin block follows the QUOTES/holidays.
const engineStart = src.indexOf("const Lunar = (() => {");
const engineEnd = src.indexOf("\n  })();");
if (engineStart < 0 || engineEnd < 0) { console.log("FATAL: engine not found"); process.exit(1); }
const engineSrc = src.slice(engineStart, engineEnd + "\n  })();".length);
const skinStart = src.indexOf("const SKINS = {");
const skinEnd = src.indexOf("const SNOWFLAKES = snowflakes(26);");
if (skinStart < 0 || skinEnd < 0) { console.log("FATAL: skin block not found"); process.exit(1); }
const skinSrc = src.slice(skinStart, skinEnd + "const SNOWFLAKES = snowflakes(26);".length);
eval(engineSrc + "\n" + skinSrc + "\n;globalThis.__t = { Lunar, SKINS, autoSkinFor, withinMd };");
// Functions leak out of direct eval into this scope; use the table for all of them.
var SKINS = globalThis.__t.SKINS;
var autoSkinFor = globalThis.__t.autoSkinFor;
var withinMd = globalThis.__t.withinMd;

let pass = 0, fail = 0;
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) pass++; else { fail++; console.log("FAIL", label, "got", JSON.stringify(actual), "want", JSON.stringify(expected)); }
}

// Gregorian windows
check("within same-month range", withinMd("12-25", "12-18", "12-31"), true);
check("before christmas window", withinMd("12-17", "12-18", "12-31"), false);
check("national week", withinMd("10-01", "09-28", "10-08"), true);
check("after national week", withinMd("10-09", "09-28", "10-08"), false);

// Christmas season dates
check("dec 18 start", autoSkinFor(2026, 12, 18), "christmas");
check("christmas day", autoSkinFor(2026, 12, 25), "christmas");
check("dec 31 end", autoSkinFor(2026, 12, 31), "christmas");
check("jan plain", autoSkinFor(2027, 1, 20), "classic");
check("a summer day", autoSkinFor(2027, 7, 1), "classic");

// Spring Festival 2027: lunar new year is 2027-02-06; little new year
// (lunar 12/23) precedes it and lantern festival (lunar 1/15) is 2027-02-20.
check("spring festival day 2027", autoSkinFor(2027, 2, 6), "spring");
check("lantern festival 2027", autoSkinFor(2027, 2, 20), "spring");
check("well after lantern", autoSkinFor(2027, 3, 1), "classic");

// Spring Festival 2026: lunar new year 2026-02-17.
check("spring festival day 2026", autoSkinFor(2026, 2, 17), "spring");
check("little new year eve zone 2026", autoSkinFor(2026, 2, 15), "spring");

// Mid-Autumn 2026: lunar 8/15 is 2026-09-25; window is lunar 8/10..8/20.
check("mid-autumn day 2026", autoSkinFor(2026, 9, 25), "midautumn");
check("mid-autumn before window", autoSkinFor(2026, 9, 10), "classic");

// National Day week overlaps lunar dates — lunar rules win first only when
// the lunar window is active; early October 2026 is past mid-autumn window.
check("national day 2026", autoSkinFor(2026, 10, 1), "national");
check("national week end", autoSkinFor(2026, 10, 8), "national");
check("after national", autoSkinFor(2026, 10, 9), "classic");

// Skin table completeness: every skin has the required keys.
for (const [key, s] of Object.entries(SKINS)) {
  check(key + " has labels", typeof s.labelZh === "string" && typeof s.labelEn === "string", true);
  check(key + " has dot", typeof s.dot === "string" && s.dot.startsWith("#"), true);
}

console.log(`skins: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
