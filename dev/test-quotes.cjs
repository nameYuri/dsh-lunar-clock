const fs = require("node:fs");
const src = fs.readFileSync(process.argv[2], "utf8");
const m = src.match(/const QUOTES = \[([\s\S]*?)\n      \];/);
if (!m) { console.log("FATAL: QUOTES not found"); process.exit(1); }
const rows = eval("[" + m[1] + "]");
let pass = 0, fail = 0;
function check(label, cond) { if (cond) pass++; else { fail++; console.log("FAIL", label); } }
check("count in 100..200", rows.length >= 100 && rows.length <= 200);
const seen = new Set();
let dup = 0, badShape = 0, badSrc = 0, tooLong = 0;
for (const r of rows) {
  if (!Array.isArray(r) || r.length !== 2 || typeof r[0] !== "string" || typeof r[1] !== "string") badShape++;
  if (seen.has(r[0])) dup++;
  seen.add(r[0]);
  if (!/《.+》/.test(r[1])) badSrc++;
  if (r[0].length > 60) tooLong++;
}
check("all rows are [text, source] strings", badShape === 0);
check("no duplicate quotes", dup === 0);
check("all sources carry 《》", badSrc === 0);
check("no quote over 60 chars", tooLong === 0);
check("sample first is 论语", rows[0][1].includes("论语"));
console.log("quotes: " + rows.length + " entries, " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);