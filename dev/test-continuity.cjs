const Lunar = require("./lunar.cjs");
// continuous scan: 2025-01-01 .. 2028-01-01 day by day
let breaks = 0, missing = 0;
let prev = null;
let cur = new Date(Date.UTC(2025, 0, 1));
const end = Date.UTC(2028, 0, 1);
while (cur.getTime() < end) {
  const y = cur.getUTCFullYear(), m = cur.getUTCMonth() + 1, d = cur.getUTCDate();
  const r = Lunar.lunarFor(y, m, d);
  if (!r) { missing++; if (missing < 5) console.log("missing", y, m, d); }
  else if (prev) {
    const sameMonth = r.month === prev.r.month && r.leap === prev.r.leap && r.monthStart.key === prev.r.monthStart.key;
    if (sameMonth && r.day !== prev.r.day + 1) {
      breaks++;
      if (breaks < 6) console.log("jump", prev.y + "-" + prev.m + "-" + prev.d, "day", prev.r.day, "->", y + "-" + m + "-" + d, "day", r.day);
    }
    if (!sameMonth && r.day !== 1) {
      breaks++;
      if (breaks < 6) console.log("month boundary not at day1:", y, m, d, "day", r.day, "month", r.month, r.leap ? "leap" : "");
    }
    if (!sameMonth && !(r.month === prev.r.month + 1 || (r.month === 1 && prev.r.month === 12) || (r.leap && r.month === prev.r.month) || (prev.r.leap && r.month === prev.r.month + 1) || (prev.r.leap && r.month === prev.r.month))) {
      // note: after leap month X comes month X+1; month numbers may wrap 12->1
      breaks++;
      if (breaks < 8) console.log("unexpected month transition:", prev.r.month, prev.r.leap ? "(leap)" : "", "->", r.month, r.leap ? "(leap)" : "", "at", y, m, d);
    }
  }
  prev = { y, m, d, r };
  cur = new Date(cur.getTime() + 86400000);
}
console.log("scan done. missing:", missing, "breaks:", breaks);
// also validate every zhongqi lands inside a plausible month for 1900-2100 sampling a few years
for (const gy of [1920, 1950, 1980, 2000, 2010, 2050, 2080, 2100]) {
  const ws = Lunar.solarTermsOfYear(gy).find(t => t.name === "冬至");
  const l = Lunar.lunarFor(ws.y, ws.m, ws.d);
  const ok = l && l.month === 11 && !l.leap;
  console.log(ok ? "PASS" : "FAIL", `冬至 ${gy} in month 11:`, JSON.stringify(ws.key), l ? `month${l.month}${l.leap ? "L" : ""}` : "?");
}

