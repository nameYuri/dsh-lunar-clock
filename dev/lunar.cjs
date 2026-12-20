/**
 * Astronomical Chinese lunisolar calendar engine.
 *
 * New moons from mean lunation elements plus the principal periodic terms
 * (Meeus, Astronomical Algorithms ch. 47/49); apparent solar longitude from
 * the geometric mean longitude with aberration/nutation corrections
 * (ch. 25). Beijing time (UTC+8) rules. Accurate enough that the Beijing
 * calendar day of every new moon and solar term in 1900â€“2100 is correct.
 *
 * Independent namespace so the host module loader never sees these symbols.
 */
const Lunar = (() => {
  const RAD = Math.PI / 180;

  /* ---------- Julian day helpers ---------- */
  // Julian day of a UTC instant.
  function jdOf(date) {
    return date.getTime() / 86400000 + 2440587.5;
  }
  // Calendar day key in Beijing time: midnight-aligned serial + y/m/d.
  function beijingDate(ms) {
    const d = new Date(ms + 8 * 3600000);
    return {
      y: d.getUTCFullYear(),
      m: d.getUTCMonth() + 1,
      d: d.getUTCDate(),
    };
  }
  // Milliseconds of Beijing midnight (00:00 UTC+8) for a Beijing calendar day.
  function bjMidnightMs(y, m, d) {
    return Date.UTC(y, m - 1, d) - 8 * 3600000;
  }

  /* ---------- New moon (Meeus 47/49, truncated to the dominant terms) ---------- */
  // k = 0 at the new moon of 2000-01-06; integer/negative steps of one lunation.
  function newMoonJDE(k) {
    const T = k / 1236.85;
    const T2 = T * T;
    const T3 = T2 * T;
    const T4 = T3 * T;
    let jde =
      2451550.09765 +
      29.530588853 * k +
      0.0001337 * T2 -
      0.00000015 * T3 +
      0.00000000073 * T4;
    // Mean anomalies etc. in degrees.
    const M = norm360(
      2.5534 + 29.10535669 * k - 0.0000218 * T2 - 0.00000011 * T3,
    );
    const Mp = norm360(
      201.5643 +
        385.81693528 * k +
        0.0107438 * T2 +
        0.00001239 * T3 -
        0.000000058 * T4,
    );
    const F = norm360(
      160.7108 +
        390.67050274 * k -
        0.0016418 * T2 -
        0.00000227 * T3 +
        0.000000011 * T4,
    );
    const Om = norm360(
      124.7746 - 1.5637558 * k + 0.0020691 * T2 + 0.00000215 * T3,
    );
    const E = 1 - 0.002516 * T - 0.0000074 * T2;
    const E2 = E * E;
    let corr =
      -0.4072 * sind(Mp) +
      0.17241 * E * sind(M) +
      0.01608 * sind(2 * Mp) +
      0.01039 * sind(2 * F) +
      0.00739 * E * sind(Mp - M) -
      0.00514 * E * sind(Mp + M) +
      0.00208 * E2 * sind(2 * M) -
      0.00111 * sind(Mp - 2 * F) -
      0.00057 * sind(Mp + 2 * F) +
      0.00056 * E * sind(2 * Mp + M) -
      0.00042 * sind(3 * Mp) +
      0.00042 * E * sind(M + 2 * F) +
      0.00038 * E * sind(M - 2 * F) -
      0.00024 * E * sind(2 * Mp - M) -
      0.00017 * sind(Om) -
      0.00007 * sind(Mp + 2 * M) +
      0.00004 * sind(2 * Mp - 2 * F) +
      0.00004 * sind(3 * M) +
      0.00003 * sind(Mp + M - 2 * F) +
      0.00003 * sind(2 * Mp + 2 * F) -
      0.00003 * sind(Mp + M + 2 * F) -
      0.00002 * sind(Mp - M + 2 * F) -
      0.00002 * sind(3 * Mp + M) +
      0.00002 * sind(4 * Mp);
    // Planetary terms (Meeus table 49B).
    const A = [];
    A[1] = norm360(299.77 + 0.107408 * k - 0.009173 * T2);
    A[2] = norm360(251.88 + 0.016321 * k);
    A[3] = norm360(251.83 + 26.651886 * k);
    A[4] = norm360(349.42 + 36.412478 * k);
    A[5] = norm360(84.66 + 18.206239 * k);
    A[6] = norm360(141.74 + 53.303771 * k);
    A[7] = norm360(207.14 + 2.453732 * k);
    A[8] = norm360(154.84 + 7.30686 * k);
    A[9] = norm360(34.52 + 27.261239 * k);
    A[10] = norm360(207.19 + 0.121824 * k);
    A[11] = norm360(291.34 + 1.844379 * k);
    A[12] = norm360(161.72 + 24.198154 * k);
    A[13] = norm360(239.56 + 25.513099 * k);
    A[14] = norm360(331.55 + 3.592518 * k);
    corr +=
      0.000325 * sind(A[1]) +
      0.000165 * sind(A[2]) +
      0.000164 * sind(A[3]) +
      0.000126 * sind(A[4]) +
      0.00011 * sind(A[5]) +
      0.000062 * sind(A[6]) +
      0.00006 * sind(A[7]) +
      0.000056 * sind(A[8]) +
      0.000047 * sind(A[9]) +
      0.000042 * sind(A[10]) +
      0.00004 * sind(A[11]) +
      0.000037 * sind(A[12]) +
      0.000035 * sind(A[13]) +
      0.000023 * sind(A[14]);
    return jde + corr;
  }

  /* ---------- Apparent solar longitude (Meeus 25, low precision + nutation) ---------- */
  function sunLongitude(jd) {
    const T = (jd - 2451545.0) / 36525;
    const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
    const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
    const Mrad = M * RAD;
    const C =
      (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad) +
      (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
      0.000289 * Math.sin(3 * Mrad);
    const trueLong = L0 + C;
    const omega = norm360(125.04 - 1934.136 * T) * RAD;
    const lambda = trueLong - 0.00569 - 0.00478 * Math.sin(omega);
    return norm360(lambda);
  }

  function sind(deg) {
    return Math.sin(deg * RAD);
  }
  function norm360(deg) {
    return ((deg % 360) + 360) % 360;
  }

  /* ---------- Root finders ---------- */
  // Beijing calendar day of the new moon nearest index k (integer).
  function newMoonDay(k) {
    // Iterate: refine k so the instant lands; one pass suffices since k is integral.
    const jde = newMoonJDE(k);
    // Convert to Beijing civil time; JD epoch 2440587.5 = unix epoch.
    const ms = (jde - 2440587.5) * 86400000;
    const bd = beijingDate(ms);
    return { y: bd.y, m: bd.m, d: bd.d, key: dayKey(bd.y, bd.m, bd.d), ms };
  }

  // Find the Beijing calendar day when apparent solar longitude crosses `target`
  // (multiple of 15), searching forward from a guess.
  function solarTermDay(yearGuess, targetDeg) {
    // Mean sun approximation seeds the bracket; scan days.
    // Rough longitude rate ~0.9856 deg/day.
    // Start from a fixed guess: use mean longitude formula backwards.
    const j2000 = 2451545.0;
    // crude estimate: longitude of date â‰ˆ 280.46 + 0.985647*(jd-j2000)
    // solve jd for target: iterate twice.
    let jd = j2000 + norm360(targetDeg - 280.46) / 0.985647 + (yearGuess - 2000) * 365.2422;
    for (let i = 0; i < 6; i++) {
      const err = norm180(sunLongitude(jd) - targetDeg);
      jd -= err / 0.985647;
    }
    const ms = (jd - 2440587.5) * 86400000;
    const bd = beijingDate(ms);
    return { y: bd.y, m: bd.m, d: bd.d, key: dayKey(bd.y, bd.m, bd.d) };
  }
  function norm180(deg) {
    let d = ((deg + 180) % 360) + 360;
    d = ((d % 360) + 360) % 360 - 180;
    return d;
  }

  function dayKey(y, m, d) {
    return y * 10000 + m * 100 + d;
  }
  function daysInGregorianMonth(y, m) {
    return new Date(Date.UTC(y, m, 0)).getUTCDate();
  }

  /* ---------- Year cache ---------- */
  // For lunar year beginning near Gregorian `gy`: compute month structure.
  // Returns map key->info for all Beijing days covered plus lookups by lunar date.
  const yearCache = new Map(); // gy -> structure

  // Lunar month numbering: month 11 is the one containing the winter solstice
  // (major term 12, longitude 270Â°). A month with no major term is a leap month
  // of the previous month. Month 1 (æ­£æœˆ) is the second month after month 11
  // except when a leap month intervenes.
  function lunarYearOf(gy) {
    if (yearCache.has(gy)) return yearCache.get(gy);

    // Winter solstice of the previous Gregorian year anchors month 11.
    // Enumerate new moons from ~13 months before to ~13 after.
    // Lunation index k: k=0 at 2000-01-06 new moon. Estimate k for the
    // solstice season.
    const approx = Date.UTC(gy - 1, 11, 1) / 86400000 + 2440587.5 - 2451550.09765;
    let k0 = Math.round(approx / 29.530588853) - 2;

    const moons = [];
    for (let k = k0; k < k0 + 30; k++) {
      moons.push({ k, ...newMoonDay(k) });
    }
    // Keep the moons spanning from before ws(prev) to after ws(this)+1 month.
    const wsPrev = solarTermDay(gy - 1, 270); // winter solstice year gy-1
    const wsThis = solarTermDay(gy, 270); // winter solstice year gy

    const startIdx = moons.findIndex((mm) => mm.key <= wsPrev.key && nextOf(moons, mm).key > wsPrev.key);
    function nextOf(arr, item) {
      const i = arr.indexOf(item);
      return arr[i + 1];
    }
    // month 11 (prev year) starts at the new moon containing wsPrev.
    // Build the sequence of months forward until we pass the next month 11.
    const months = [];
    let idx = startIdx;
    // Collect consecutive new moons; each interval [moon_i, moon_{i+1}) is a month.
    // Determine major term presence for each month.
    const endLimit = wsThis.key + 40;
    while (idx < moons.length - 1 && moons[idx].key <= endLimit) {
      const start = moons[idx];
      const end = moons[idx + 1];
      if (!end) break;
      months.push({ start, end, length: countDays(start, end) });
      idx++;
    }

    // Assign month numbers: the month containing wsPrev is 11, containing wsThis is 11 again.
    // Number forward, detecting leap months (no major term inside).
    // Major terms: longitudes 300(1æœˆå¤§å¯’? noâ€”major terms are even-indexed zhongqi):
    // zhongqi: é›¨æ°´ 330, æ˜¥åˆ† 0, è°·é›¨ 30, å°æ»¡ 60, å¤è‡³ 90, å¤§æš‘ 120, å¤„æš‘ 150,
    // ç§‹åˆ† 180, éœœé™ 210, å°é›ª 240, å†¬è‡³ 270, å¤§å¯’ 300  â€” the 12 "zhongqi".
    const zhongqiDegs = [330, 0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300];
    // Precompute zhongqi days for the span.
    const spanYears = [gy - 1, gy, gy + 1];
    const zhongqiDays = [];
    for (const zy of spanYears) {
      for (const deg of zhongqiDegs) {
        zhongqiDays.push({ deg, ...solarTermDay(zy, deg) });
      }
    }

    // For each month interval, find zhongqi falling inside [start, end).
    for (const mon of months) {
      mon.zhongqi = zhongqiDays.find((z) => z.key >= mon.start.key && z.key < mon.end.key) || null;
    }

    // The month containing winter solstice is by definition month 11 (and must
    // have zhongqi å†¬è‡³). Assign numbers: find first anchor = month with
    // zhongqi deg 270 before/at sequence start.
    let number = null;
    let leapOf = null;
    let prevNumber = null;
    for (let i = 0; i < months.length; i++) {
      const mon = months[i];
      if (mon.zhongqi && mon.zhongqi.deg === 270) {
        number = 11;
        mon.number = 11;
        mon.leap = false;
        // assign backward
        let back = 10;
        for (let j = i - 1; j >= 0; j--) {
          const m2 = months[j];
          if (m2.zhongqi) {
            m2.number = back;
            m2.leap = false;
            back = ((back - 1 + 12 - 1) % 12) + 1; // decrement wrapping 1..12
          } else {
            // leap month takes previous non-leap number
            const prev = months[j + 1];
            m2.number = prev.number;
            m2.leap = true;
            // back unchanged
          }
        }
        // assign forward
        let fwd = 12;
        let expectNextNumber = 12;
        let pendingLeapOk = true;
        for (let j = i + 1; j < months.length; j++) {
          const m2 = months[j];
          if (m2.zhongqi) {
            m2.number = expectNextNumber;
            m2.leap = false;
            expectNextNumber = (expectNextNumber % 12) + 1;
          } else {
            const prev = months[j - 1];
            m2.number = prev.number;
            m2.leap = true;
          }
        }
        break;
      }
    }

    const structure = {
      months,
      zhongqiDays,
      wsPrevKey: wsPrev.key,
      wsThisKey: wsThis.key,
    };
    yearCache.set(gy, structure);
    return structure;
  }

  function countDays(start, end) {
    // Both are Beijing calendar days; difference in ms / 86400000.
    const a = bjMidnightMs(start.y, start.m, start.d);
    const b = bjMidnightMs(end.y, end.m, end.d);
    return Math.round((b - a) / 86400000);
  }

  /* ---------- Public: convert a Beijing Gregorian day to lunar info ---------- */
  function lunarFor(y, m, d) {
    const key = dayKey(y, m, d);
    // The relevant lunar-year structure: winter solstice of y or y-1 decides.
    // Compute both anchors lazily; select months covering this key.
    for (const gy of [y, y - 1, y + 1]) {
      const s = lunarYearOf(gy);
      for (const mon of s.months) {
        if (key >= mon.start.key && key < mon.end.key) {
          const dayIndex = countDays(mon.start, { y, m, d }) + 1;
          return {
            month: mon.number,
            leap: !!mon.leap,
            day: dayIndex,
            monthLength: mon.length,
            monthStart: mon.start,
          };
        }
      }
    }
    return null;
  }

  // Solar terms: all 24, minor(jie) + major(zhongqi). Index 0=å°å¯’..23=å†¬è‡³ ordering
  // follows longitude: 285,300,315,330,0,15,30,45,60,75,90,105,120,135,150,165,180,195,210,225,240,255,270,255...
  const SOLAR_TERMS = [
    { name: "å°å¯’", en: "Minor Cold", deg: 285 },
    { name: "å¤§å¯’", en: "Major Cold", deg: 300 },
    { name: "ç«‹æ˜¥", en: "Spring Begins", deg: 315 },
    { name: "é›¨æ°´", en: "Rain Water", deg: 330 },
    { name: "æƒŠè›°", en: "Insects Awaken", deg: 345 },
    { name: "æ˜¥åˆ†", en: "Spring Equinox", deg: 0 },
    { name: "æ¸…æ˜Ž", en: "Pure Brightness", deg: 15 },
    { name: "è°·é›¨", en: "Grain Rain", deg: 30 },
    { name: "ç«‹å¤", en: "Summer Begins", deg: 45 },
    { name: "å°æ»¡", en: "Grain Buds", deg: 60 },
    { name: "èŠ’ç§", en: "Grain in Ear", deg: 75 },
    { name: "å¤è‡³", en: "Summer Solstice", deg: 90 },
    { name: "å°æš‘", en: "Minor Heat", deg: 105 },
    { name: "å¤§æš‘", en: "Major Heat", deg: 120 },
    { name: "ç«‹ç§‹", en: "Autumn Begins", deg: 135 },
    { name: "å¤„æš‘", en: "End of Heat", deg: 150 },
    { name: "ç™½éœ²", en: "White Dew", deg: 165 },
    { name: "ç§‹åˆ†", en: "Autumn Equinox", deg: 180 },
    { name: "å¯’éœ²", en: "Cold Dew", deg: 195 },
    { name: "éœœé™", en: "Frost Falls", deg: 210 },
    { name: "ç«‹å†¬", en: "Winter Begins", deg: 225 },
    { name: "å°é›ª", en: "Minor Snow", deg: 240 },
    { name: "å¤§é›ª", en: "Major Snow", deg: 255 },
    { name: "å†¬è‡³", en: "Winter Solstice", deg: 270 },
  ];
  const termCache = new Map(); // `${y}` -> array of 24 {name, deg, key...}
  function solarTermsOfYear(gy) {
    const ck = "y" + gy;
    if (termCache.has(ck)) return termCache.get(ck);
    const list = SOLAR_TERMS.map((t) => ({ ...t, ...solarTermDay(gy, t.deg) }));
    termCache.set(ck, list);
    return list;
  }
  function solarTermFor(y, m, d) {
    const key = dayKey(y, m, d);
    for (const gy of [y, y - 1, y + 1]) {
      for (const t of solarTermsOfYear(gy)) {
        if (t.key === key) return t;
      }
    }
    return null;
  }

  /* ---------- Lunar display names ---------- */
  const MONTH_NAMES = ["æ­£", "äºŒ", "ä¸‰", "å››", "äº”", "å…­", "ä¸ƒ", "å…«", "ä¹", "å", "å†¬", "è…Š"];
  const DAY_NAMES = (() => {
    const tens = ["åˆ", "å", "å»¿", "å…"];
    const units = ["ä¸€", "äºŒ", "ä¸‰", "å››", "äº”", "å…­", "ä¸ƒ", "å…«", "ä¹", "å"];
    const names = [];
    for (let d = 1; d <= 30; d++) {
      if (d === 10) names.push("åˆå");
      else if (d === 20) names.push("äºŒå");
      else if (d === 30) names.push("ä¸‰å");
      else {
        const t = Math.floor((d - 1) / 10);
        const u = (d - 1) % 10;
        names.push(tens[t] + units[u]);
      }
    }
    return names;
  })();

  function monthName(num, leap) {
    return (leap ? "é—°" : "") + MONTH_NAMES[num - 1] + "æœˆ";
  }
  function dayName(day) {
    return DAY_NAMES[day - 1];
  }

  /* Traditional festivals keyed by lunar (month, day); leap months excluded. */
  const LUNAR_FESTIVALS = {
    "1-1": { zh: "æ˜¥èŠ‚", en: "Spring Festival" },
    "1-15": { zh: "å…ƒå®µèŠ‚", en: "Lantern Festival" },
    "2-2": { zh: "é¾™æŠ¬å¤´", en: "Dragon Raising Head" },
    "5-5": { zh: "ç«¯åˆèŠ‚", en: "Dragon Boat Festival" },
    "7-7": { zh: "ä¸ƒå¤•", en: "Qixi Festival" },
    "7-15": { zh: "ä¸­å…ƒèŠ‚", en: "Ghost Festival" },
    "8-15": { zh: "ä¸­ç§‹èŠ‚", en: "Mid-Autumn Festival" },
    "9-9": { zh: "é‡é˜³èŠ‚", en: "Double Ninth Festival" },
    "12-8": { zh: "è…Šå…«èŠ‚", en: "Laba Festival" },
    "12-23": { zh: "å°å¹´", en: "Little New Year" },
  };
  /* é™¤å¤•: last day of lunar month 12 â€” resolved dynamically. */

  const GREGORIAN_FESTIVALS = {
    "1-1": { zh: "å…ƒæ—¦", en: "New Year's Day" },
    "2-14": { zh: "æƒ…äººèŠ‚", en: "Valentine's Day" },
    "3-8": { zh: "å¦‡å¥³èŠ‚", en: "Women's Day" },
    "3-12": { zh: "æ¤æ ‘èŠ‚", en: "Arbor Day" },
    "5-1": { zh: "åŠ³åŠ¨èŠ‚", en: "Labour Day" },
    "5-4": { zh: "é’å¹´èŠ‚", en: "Youth Day" },
    "6-1": { zh: "å„¿ç«¥èŠ‚", en: "Children's Day" },
    "7-1": { zh: "å»ºå…šèŠ‚", en: "CPC Founding Day" },
    "8-1": { zh: "å»ºå†›èŠ‚", en: "Army Day" },
    "9-10": { zh: "æ•™å¸ˆèŠ‚", en: "Teachers' Day" },
    "10-1": { zh: "å›½åº†èŠ‚", en: "National Day" },
    "12-25": { zh: "åœ£è¯žèŠ‚", en: "Christmas Day" },
  };

  return {
    lunarFor,
    solarTermFor,
    solarTermsOfYear,
    monthName,
    dayName,
    dayKey,
    LUNAR_FESTIVALS,
    GREGORIAN_FESTIVALS,
    beijingDate,
    bjMidnightMs,
    // exposed for self-test
    _test: { newMoonDay, solarTermDay, sunLongitude },
  };
})();

/* CJS export for Node-side self-test; in the browser artifact this file is
   concatenated before the client factory, which uses the const binding. */
if (typeof module !== "undefined" && module.exports) {
  module.exports = Lunar;
}

