/* dsh-lunar-clock client artifact — self-contained (lunar engine inlined).
   The engine copy is verified by dev/test-lunar.js against known anchors. */
(() => {
  /* ================= astronomical lunisolar engine ================= */
  const Lunar = (() => {
    const RAD = Math.PI / 180;

    function beijingDate(ms) {
      const d = new Date(ms + 8 * 3600000);
      return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() };
    }
    function bjMidnightMs(y, m, d) {
      return Date.UTC(y, m - 1, d) - 8 * 3600000;
    }
    function sind(deg) {
      return Math.sin(deg * RAD);
    }
    function norm360(deg) {
      return ((deg % 360) + 360) % 360;
    }
    function norm180(deg) {
      let d = ((deg + 180) % 360) + 360;
      d = ((d % 360) + 360) % 360 - 180;
      return d;
    }
    function dayKey(y, m, d) {
      return y * 10000 + m * 100 + d;
    }

    /* New moon, Meeus ch. 47/49 truncated to dominant terms. */
    function newMoonJDE(k) {
      const T = k / 1236.85;
      const T2 = T * T;
      const T3 = T2 * T;
      const T4 = T3 * T;
      const jde =
        2451550.09765 + 29.530588853 * k + 0.0001337 * T2 - 0.00000015 * T3 + 0.00000000073 * T4;
      const M = norm360(2.5534 + 29.10535669 * k - 0.0000218 * T2 - 0.00000011 * T3);
      const Mp = norm360(
        201.5643 + 385.81693528 * k + 0.0107438 * T2 + 0.00001239 * T3 - 0.000000058 * T4,
      );
      const F = norm360(
        160.7108 + 390.67050274 * k - 0.0016418 * T2 - 0.00000227 * T3 + 0.000000011 * T4,
      );
      const Om = norm360(124.7746 - 1.5637558 * k + 0.0020691 * T2 + 0.00000215 * T3);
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

    /* Apparent solar longitude, Meeus ch. 25. */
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
      return norm360(trueLong - 0.00569 - 0.00478 * Math.sin(omega));
    }

    function newMoonDay(k) {
      const jde = newMoonJDE(k);
      const ms = (jde - 2440587.5) * 86400000;
      const bd = beijingDate(ms);
      return { y: bd.y, m: bd.m, d: bd.d, key: dayKey(bd.y, bd.m, bd.d), ms };
    }

    function solarTermDay(yearGuess, targetDeg) {
      const j2000 = 2451545.0;
      let jd = j2000 + norm360(targetDeg - 280.46) / 0.985647 + (yearGuess - 2000) * 365.2422;
      for (let i = 0; i < 6; i++) {
        const err = norm180(sunLongitude(jd) - targetDeg);
        jd -= err / 0.985647;
      }
      const ms = (jd - 2440587.5) * 86400000;
      const bd = beijingDate(ms);
      return { y: bd.y, m: bd.m, d: bd.d, key: dayKey(bd.y, bd.m, bd.d) };
    }

    function countDays(start, end) {
      const a = bjMidnightMs(start.y, start.m, start.d);
      const b = bjMidnightMs(end.y, end.m, end.d);
      return Math.round((b - a) / 86400000);
    }

    const yearCache = new Map();
    function lunarYearOf(gy) {
      if (yearCache.has(gy)) return yearCache.get(gy);
      if (yearCache.size > 48) yearCache.clear();

      const approx = Date.UTC(gy - 1, 11, 1) / 86400000 + 2440587.5 - 2451550.09765;
      const k0 = Math.round(approx / 29.530588853) - 2;

      const moons = [];
      for (let k = k0; k < k0 + 30; k++) moons.push({ k, ...newMoonDay(k) });
      const wsPrev = solarTermDay(gy - 1, 270);
      const wsThis = solarTermDay(gy, 270);

      const startIdx = moons.findIndex(
        (mm, i) => mm.key <= wsPrev.key && moons[i + 1] && moons[i + 1].key > wsPrev.key,
      );
      const months = [];
      let idx = startIdx < 0 ? 0 : startIdx;
      const endLimit = wsThis.key + 40;
      while (idx < moons.length - 1 && moons[idx].key <= endLimit) {
        const start = moons[idx];
        const end = moons[idx + 1];
        if (!end) break;
        months.push({ start, end, length: countDays(start, end) });
        idx++;
      }

      const zhongqiDegs = [330, 0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300];
      const zhongqiDays = [];
      for (const zy of [gy - 1, gy, gy + 1]) {
        for (const deg of zhongqiDegs) zhongqiDays.push({ deg, ...solarTermDay(zy, deg) });
      }
      for (const mon of months) {
        mon.zhongqi = zhongqiDays.find((z) => z.key >= mon.start.key && z.key < mon.end.key) || null;
      }

      for (let i = 0; i < months.length; i++) {
        const mon = months[i];
        if (mon.zhongqi && mon.zhongqi.deg === 270) {
          mon.number = 11;
          mon.leap = false;
          let back = 10;
          for (let j = i - 1; j >= 0; j--) {
            const m2 = months[j];
            if (m2.zhongqi) {
              m2.number = back;
              m2.leap = false;
              back = ((back - 2 + 12) % 12) + 1;
            } else {
              m2.number = months[j + 1].number;
              m2.leap = true;
            }
          }
          let expect = 12;
          for (let j = i + 1; j < months.length; j++) {
            const m2 = months[j];
            if (m2.zhongqi) {
              m2.number = expect;
              m2.leap = false;
              expect = (expect % 12) + 1;
            } else {
              m2.number = months[j - 1].number;
              m2.leap = true;
            }
          }
          break;
        }
      }

      const structure = { months, zhongqiDays, wsPrevKey: wsPrev.key, wsThisKey: wsThis.key };
      yearCache.set(gy, structure);
      return structure;
    }

    function lunarFor(y, m, d) {
      const key = dayKey(y, m, d);
      for (const gy of [y, y - 1, y + 1]) {
        const s = lunarYearOf(gy);
        for (const mon of s.months) {
          if (key >= mon.start.key && key < mon.end.key) {
            return {
              month: mon.number,
              leap: !!mon.leap,
              day: countDays(mon.start, { y, m, d }) + 1,
              monthLength: mon.length,
              monthStart: mon.start,
            };
          }
        }
      }
      return null;
    }

    const SOLAR_TERMS = [
      { name: "小寒", deg: 285 }, { name: "大寒", deg: 300 }, { name: "立春", deg: 315 },
      { name: "雨水", deg: 330 }, { name: "惊蛰", deg: 345 }, { name: "春分", deg: 0 },
      { name: "清明", deg: 15 }, { name: "谷雨", deg: 30 }, { name: "立夏", deg: 45 },
      { name: "小满", deg: 60 }, { name: "芒种", deg: 75 }, { name: "夏至", deg: 90 },
      { name: "小暑", deg: 105 }, { name: "大暑", deg: 120 }, { name: "立秋", deg: 135 },
      { name: "处暑", deg: 150 }, { name: "白露", deg: 165 }, { name: "秋分", deg: 180 },
      { name: "寒露", deg: 195 }, { name: "霜降", deg: 210 }, { name: "立冬", deg: 225 },
      { name: "小雪", deg: 240 }, { name: "大雪", deg: 255 }, { name: "冬至", deg: 270 },
    ];
    const termCache = new Map();
    function solarTermsOfYear(gy) {
      const ck = "y" + gy;
      if (termCache.has(ck)) return termCache.get(ck);
      if (termCache.size > 48) termCache.clear();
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

    const MONTH_NAMES = ["正", "二", "三", "四", "五", "六", "七", "八", "九", "十", "冬", "腊"];
    const DAY_NAMES = (() => {
      const tens = ["初", "十", "廿", "卅"];
      const units = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
      const names = [];
      for (let d = 1; d <= 30; d++) {
        if (d === 10) names.push("初十");
        else if (d === 20) names.push("二十");
        else if (d === 30) names.push("三十");
        else names.push(tens[Math.floor((d - 1) / 10)] + units[(d - 1) % 10]);
      }
      return names;
    })();
    function monthName(num, leap) {
      return (leap ? "闰" : "") + MONTH_NAMES[num - 1] + "月";
    }
    function dayName(day) {
      return DAY_NAMES[day - 1];
    }

    const LUNAR_FESTIVALS = {
      "1-1": "spring", "1-15": "lantern", "2-2": "longtaitou", "5-5": "duanwuFest",
      "7-7": "qixi", "7-15": "zhongyuan", "8-15": "midautumnFest", "9-9": "chongyang",
      "12-8": "laba", "12-23": "xiaonian",
    };
    const GREGORIAN_FESTIVALS = {
      "1-1": "newyearFest", "2-14": "valentine", "3-8": "women", "3-12": "arbor",
      "5-1": "labourFest", "5-4": "youth", "6-1": "children", "7-1": "cpc",
      "8-1": "army", "9-10": "teachers", "10-1": "nationalFest", "12-25": "christmas",
    };

    return {
      lunarFor, solarTermFor, monthName, dayName, dayKey,
      LUNAR_FESTIVALS, GREGORIAN_FESTIVALS, beijingDate, bjMidnightMs,
    };
  })();

  /* ================= module ================= */
  window.__ModuleLoader__.load({
    id: "dsh-lunar-clock",
    factory: (require) => {
      var module = { exports: {} };
      var exports = module.exports;
      Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

      const React = require("react");
      const ReactDOM = require("react-dom");
      const { useCallback, useEffect, useMemo, useRef, useState } = React;

      const NS = "lunarClock";
      const ENTRY_ID = "lunar-clock.overlay";

      /* ---------------- locale ---------------- */
      const zh = {
        ariaTrigger: "日历时钟",
        ariaPanel: "日历",
        today: "今天",
        prevMonth: "上个月",
        nextMonth: "下个月",
        off: "休",
        work: "班",
        eve: "除夕",
        triggerDate: "{month}月{day}日 周{weekday}",
        fullDate: "{year}年{month}月{day}日 周{weekday}",
        monthTitle: "{year}年{month}月",
        yearTitle: "{year}年",
        decadeTitle: "{y1} - {y2}",
        monthNames: "一月,二月,三月,四月,五月,六月,七月,八月,九月,十月,十一月,十二月",
        weekdayNames: "日,一,二,三,四,五,六",
        weekdayHeaders: "一,二,三,四,五,六,日",
        lunarYear: "{gz}年 属{zodiac}",
        zodiac: "鼠,牛,虎,兔,龙,蛇,马,羊,猴,鸡,狗,猪",
        countdown: "还有 {days} 天",
        countdownToday: "假期进行中",
        countdownLastDay: "假期最后一天",
        nextHoliday: "近期假期",
        holidayRange: "{m1}月{d1}日–{m2}月{d2}日 共{days}天",
        holidayOneDay: "{m1}月{d1}日 共1天",
        "holiday.newyear": "元旦",
        "holiday.spring": "春节",
        "holiday.qingming": "清明节",
        "holiday.labour": "劳动节",
        "holiday.duanwu": "端午节",
        "holiday.midautumn": "中秋节",
        "holiday.national": "国庆节",
        "fest.spring": "春节",
        "fest.lantern": "元宵节",
        "fest.longtaitou": "龙抬头",
        "fest.duanwuFest": "端午节",
        "fest.qixi": "七夕",
        "fest.zhongyuan": "中元节",
        "fest.midautumnFest": "中秋节",
        "fest.chongyang": "重阳节",
        "fest.laba": "腊八节",
        "fest.xiaonian": "小年",
        "fest.newyearFest": "元旦",
        "fest.valentine": "情人节",
        "fest.women": "妇女节",
        "fest.arbor": "植树节",
        "fest.labourFest": "劳动节",
        "fest.youth": "青年节",
        "fest.children": "儿童节",
        "fest.cpc": "建党节",
        "fest.army": "建军节",
        "fest.teachers": "教师节",
        "fest.nationalFest": "国庆节",
        "fest.christmas": "圣诞节",
      };
      const en = {
        ariaTrigger: "Calendar clock",
        ariaPanel: "Calendar",
        today: "Today",
        prevMonth: "Previous month",
        nextMonth: "Next month",
        off: "off",
        work: "work",
        eve: "Eve",
        triggerDate: "{weekday} {month}/{day}",
        fullDate: "{weekday}, {month}/{day}/{year}",
        monthTitle: "{year}/{month}",
        yearTitle: "{year}",
        decadeTitle: "{y1} - {y2}",
        monthNames: "Jan,Feb,Mar,Apr,May,Jun,Jul,Aug,Sep,Oct,Nov,Dec",
        weekdayNames: "Sun,Mon,Tue,Wed,Thu,Fri,Sat",
        weekdayHeaders: "Mo,Tu,We,Th,Fr,Sa,Su",
        lunarYear: "Year of the {zodiac}",
        zodiac: "Rat,Ox,Tiger,Rabbit,Dragon,Snake,Horse,Goat,Monkey,Rooster,Dog,Pig",
        countdown: "in {days} days",
        countdownToday: "holiday in progress",
        countdownLastDay: "last day of holiday",
        nextHoliday: "Upcoming holidays",
        holidayRange: "{m1}/{d1}–{m2}/{d2}, {days} days",
        holidayOneDay: "{m1}/{d1}, 1 day",
        "holiday.newyear": "New Year's Day",
        "holiday.spring": "Spring Festival",
        "holiday.qingming": "Qingming Festival",
        "holiday.labour": "Labour Day",
        "holiday.duanwu": "Dragon Boat Festival",
        "holiday.midautumn": "Mid-Autumn Festival",
        "holiday.national": "National Day",
        "fest.spring": "Spring Festival",
        "fest.lantern": "Lantern Festival",
        "fest.longtaitou": "Longtaitou",
        "fest.duanwuFest": "Dragon Boat",
        "fest.qixi": "Qixi",
        "fest.zhongyuan": "Ghost Festival",
        "fest.midautumnFest": "Mid-Autumn",
        "fest.chongyang": "Double Ninth",
        "fest.laba": "Laba",
        "fest.xiaonian": "Little New Year",
        "fest.newyearFest": "New Year",
        "fest.valentine": "Valentine's",
        "fest.women": "Women's Day",
        "fest.arbor": "Arbor Day",
        "fest.labourFest": "Labour Day",
        "fest.youth": "Youth Day",
        "fest.children": "Children's Day",
        "fest.cpc": "CPC Day",
        "fest.army": "Army Day",
        "fest.teachers": "Teachers' Day",
        "fest.nationalFest": "National Day",
        "fest.christmas": "Christmas",
      };

      /* ---------------- official holiday arrangements ----------------
         2025 verbatim from 国办发明电〔2024〕12号, 2026 verbatim from
         国办发明电〔2025〕7号, 2027 verbatim from 国办发明电〔2026〕10号. */
      const HOLIDAY_YEARS = {
        2025: {
          periods: [
            { key: "newyear", from: "2025-01-01", to: "2025-01-01" },
            { key: "spring", from: "2025-01-28", to: "2025-02-04" },
            { key: "qingming", from: "2025-04-04", to: "2025-04-06" },
            { key: "labour", from: "2025-05-01", to: "2025-05-05" },
            { key: "duanwu", from: "2025-05-31", to: "2025-06-02" },
            { key: "national", from: "2025-10-01", to: "2025-10-08" },
          ],
          workdays: ["2025-01-26", "2025-02-08", "2025-04-27", "2025-09-28", "2025-10-11"],
        },
        2026: {
          periods: [
            { key: "newyear", from: "2026-01-01", to: "2026-01-03" },
            { key: "spring", from: "2026-02-15", to: "2026-02-23" },
            { key: "qingming", from: "2026-04-04", to: "2026-04-06" },
            { key: "labour", from: "2026-05-01", to: "2026-05-05" },
            { key: "duanwu", from: "2026-06-19", to: "2026-06-21" },
            { key: "midautumn", from: "2026-09-25", to: "2026-09-27" },
            { key: "national", from: "2026-10-01", to: "2026-10-07" },
          ],
          workdays: ["2026-01-04", "2026-02-14", "2026-02-28", "2026-04-26", "2026-05-09", "2026-09-20", "2026-10-10"],
        },
        2027: {
          periods: [
            { key: "newyear", from: "2027-01-01", to: "2027-01-03" },
            { key: "spring", from: "2027-02-05", to: "2027-02-13" },
            { key: "qingming", from: "2027-04-03", to: "2027-04-05" },
            { key: "labour", from: "2027-05-01", to: "2027-05-05" },
            { key: "duanwu", from: "2027-06-09", to: "2027-06-09" },
            { key: "midautumn", from: "2027-09-15", to: "2027-09-15" },
            { key: "national", from: "2027-10-01", to: "2027-10-07" },
          ],
          workdays: ["2027-01-31", "2027-02-14", "2027-05-08", "2027-09-26", "2027-10-09"],
        },
      };

      function parseKey(str) {
        const [y, m, d] = str.split("-").map(Number);
        return y * 10000 + m * 100 + d;
      }
      const OFF_DAYS = new Map();
      const WORK_DAYS = new Set();
      const ALL_PERIODS = [];
      for (const data of Object.values(HOLIDAY_YEARS)) {
        for (const p of data.periods) {
          const item = { ...p, fromKey: parseKey(p.from), toKey: parseKey(p.to) };
          ALL_PERIODS.push(item);
          const [y1, m1, d1] = p.from.split("-").map(Number);
          let dt = Date.UTC(y1, m1 - 1, d1);
          const endK = item.toKey;
          let cur = item.fromKey;
          while (cur <= endK) {
            OFF_DAYS.set(cur, item);
            dt += 86400000;
            const dd = new Date(dt);
            cur = dd.getUTCFullYear() * 10000 + (dd.getUTCMonth() + 1) * 100 + dd.getUTCDate();
          }
        }
        for (const w of data.workdays) WORK_DAYS.add(parseKey(w));
      }
      ALL_PERIODS.sort((a, b) => a.fromKey - b.fromKey);

      /* ---------------- ganzhi / zodiac ---------------- */
      const STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
      const BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
      function gzYear(n) {
        const idx = (((n - 1984) % 60) + 60) % 60;
        return STEMS[idx % 10] + BRANCHES[idx % 12];
      }
      function zodiacIndex(n) {
        return (((n - 1984) % 12) + 12) % 12;
      }

      function lunarYearNumberFor(y, m, d) {
        let probe = { y, m, d };
        for (let i = 0; i < 14; i++) {
          const li = Lunar.lunarFor(probe.y, probe.m, probe.d);
          if (!li) break;
          if (li.month === 1 && !li.leap) {
            const startMs = Lunar.bjMidnightMs(probe.y, probe.m, probe.d) - (li.day - 1) * 86400000;
            return Lunar.beijingDate(startMs).y;
          }
          const backMs = Lunar.bjMidnightMs(probe.y, probe.m, probe.d) - li.day * 86400000;
          const bd = Lunar.beijingDate(backMs);
          probe = { y: bd.y, m: bd.m, d: bd.d };
        }
        return y;
      }

      /* ---------------- day info ---------------- */
      function pad(v) {
        return String(v).padStart(2, "0");
      }
      function dateKey(y, m, d) {
        return y * 10000 + m * 100 + d;
      }
      function dayInfo(y, m, d) {
        const key = dateKey(y, m, d);
        const li = Lunar.lunarFor(y, m, d);
        const term = Lunar.solarTermFor(y, m, d);
        const gFest = Lunar.GREGORIAN_FESTIVALS[`${m}-${d}`] || null;
        let lFest = null;
        let isEve = false;
        if (li && !li.leap) {
          lFest = Lunar.LUNAR_FESTIVALS[`${li.month}-${li.day}`] || null;
          if (!lFest && li.month === 12 && li.day === li.monthLength) isEve = true;
        }
        return {
          key, y, m, d, lunar: li, term, gFest, lFest, isEve,
          off: OFF_DAYS.get(key) || null,
          work: WORK_DAYS.has(key),
        };
      }
      function cellCaption(info, t) {
        const li = info.lunar;
        if (!li) return { text: "", kind: "none" };
        if (info.isEve) return { text: t("eve"), kind: "festival" };
        if (info.lFest) return { text: t("fest." + info.lFest), kind: "festival" };
        if (info.gFest) return { text: t("fest." + info.gFest), kind: "festival" };
        if (info.term) return { text: info.term.name, kind: "term" };
        if (li.day === 1) return { text: Lunar.monthName(li.month, li.leap), kind: "month" };
        return { text: Lunar.dayName(li.day), kind: "lunar" };
      }

      /* ---------------- calendar math helpers ---------------- */
      function utcParts(ms) {
        const dt = new Date(ms);
        return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
      }
      function mondayOfWeekMs(y, m, d) {
        const dayMs = Date.UTC(y, m - 1, d);
        const dow = new Date(dayMs).getUTCDay();
        return dayMs - ((dow + 6) % 7) * 86400000;
      }
      function addMonthsClamped(y, m, delta) {
        const total = y * 12 + (m - 1) + delta;
        return { y: Math.floor(total / 12), m: ((total % 12) + 12) % 12 + 1 };
      }
      /* Continuous week strip: rows are weeks (Monday-first) counted from the
         epoch Monday, spanning the engine range 1900-01-01..2100-12-31. */
      const EPOCH_MS = mondayOfWeekMs(1900, 1, 1);
      const END_MONDAY_MS = mondayOfWeekMs(2100, 12, 31);
      const epochRowCount = Math.round((END_MONDAY_MS - EPOCH_MS) / (7 * 86400000)) + 1;
      function rowIndexOfMs(ms) {
        return Math.round((ms - EPOCH_MS) / (7 * 86400000));
      }
      function rowForMonth(gy, gm) {
        return rowIndexOfMs(mondayOfWeekMs(gy, gm, 1));
      }
      /* The month owning most of the visible rows; a week belongs to the month
         that has more days in it (center-day rule, matches the 4-vs-3 split). */
      function dominantMonth(firstRow, rowCount) {
        const counts = new Map();
        for (let r = firstRow; r < firstRow + rowCount; r++) {
          const cell = utcParts(EPOCH_MS + r * 7 * 86400000 + 3 * 86400000);
          const k = cell.y * 100 + cell.m;
          counts.set(k, (counts.get(k) || 0) + 1);
        }
        let best = null;
        let bestN = -1;
        for (const [k, n] of counts) {
          if (n > bestN) {
            bestN = n;
            best = k;
          }
        }
        return best == null ? { y: 1900, m: 1 } : { y: Math.floor(best / 100), m: best % 100 };
      }

      /* ---------------- styles ---------------- */
      const S = {
        trigger: {
          position: "fixed", right: 16, bottom: 14, zIndex: 110,
          display: "flex", flexDirection: "column", alignItems: "center", gap: 1,
          padding: "6px 14px", border: "none", borderRadius: 100, cursor: "pointer",
          color: "var(--dsw-alias-label-primary)",
          background: "var(--dsw-alias-button-floating-fill)",
          boxShadow: "0 2px 12px rgba(0,0,0,0.18), 0 0 0 1px var(--dsw-alias-border-l1)",
          fontFamily: "inherit", userSelect: "none", WebkitUserSelect: "none",
        },
        triggerTime: { fontSize: 14, fontWeight: 600, lineHeight: "18px", letterSpacing: 0.3, fontVariantNumeric: "tabular-nums" },
        triggerDate: { fontSize: 10, lineHeight: "13px", color: "var(--dsw-alias-label-secondary)", whiteSpace: "nowrap" },
        panel: {
          position: "fixed", right: 16, bottom: 78, zIndex: 111, width: 336,
          maxWidth: "calc(100vw - 32px)", boxSizing: "border-box",
          maxHeight: "calc(100vh - 100px)", overflowX: "hidden", overflowY: "auto",
          borderRadius: 16,
          background: "var(--dsw-alias-bg-overlay)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.28), 0 0 0 1px var(--dsw-alias-border-l1)",
          color: "var(--dsw-alias-label-primary)", fontFamily: "inherit",
          userSelect: "none", WebkitUserSelect: "none",
        },
        head: { padding: "14px 16px 10px", borderBottom: "1px solid var(--dsw-alias-border-l1)" },
        headDate: { fontSize: 15, fontWeight: 600, lineHeight: "20px" },
        headLunar: { fontSize: 12, lineHeight: "17px", color: "var(--dsw-alias-label-secondary)", marginTop: 2 },
        nav: { display: "flex", alignItems: "center", padding: "8px 10px 4px", gap: 4 },
        navTitle: { flex: 1, fontSize: 13, fontWeight: 600, paddingLeft: 6, fontVariantNumeric: "tabular-nums", textAlign: "left" },
        navBtn: {
          border: "none", background: "transparent", color: "var(--dsw-alias-label-secondary)",
          cursor: "pointer", fontSize: 12, borderRadius: 6, padding: "4px 8px", fontFamily: "inherit",
        },
        grid: { display: "grid", gridTemplateColumns: "repeat(7, 1fr)", padding: "4px 10px 6px" },
        wkHead: { fontSize: 10, textAlign: "center", color: "var(--dsw-alias-label-tertiary)", padding: "4px 0 6px" },
        gridViewport: { overflow: "hidden", height: 252, padding: "0 10px", marginBottom: 6, position: "relative" },
        gridLayer: { position: "absolute", inset: 0 },
        pickGrid: {
          display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gridAutoRows: "63px",
          height: "100%", gap: 2,
        },
        pickCell: {
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 13, borderRadius: 8, fontVariantNumeric: "tabular-nums",
        },
        cell: {
          position: "relative", display: "flex", flexDirection: "column", alignItems: "center",
          minHeight: 40, padding: "4px 0 3px", borderRadius: 8,
        },
        dayNum: { fontSize: 13, lineHeight: "17px", fontVariantNumeric: "tabular-nums" },
        caption: { fontSize: 9, lineHeight: "12px", whiteSpace: "nowrap" },
        badge: {
          position: "absolute", top: 1, right: 1, fontSize: 8, lineHeight: "11px",
          padding: "0 2px", borderRadius: 4,
        },
        foot: { borderTop: "1px solid var(--dsw-alias-border-l1)", padding: "10px 16px 12px" },
        footTitle: { fontSize: 11, color: "var(--dsw-alias-label-tertiary)", marginBottom: 6 },
        footRow: { display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, fontSize: 12, lineHeight: "19px" },
        footName: { fontWeight: 600, flexShrink: 0 },
        footRange: { color: "var(--dsw-alias-label-secondary)", fontSize: 11, flex: 1, textAlign: "right", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
        footCount: { color: "var(--dsw-alias-brand-primary)", fontSize: 11, fontWeight: 600, flexShrink: 0, whiteSpace: "nowrap" },
      };

      function Chevron({ dir }) {
        return React.createElement(
          "svg",
          { width: 12, height: 12, viewBox: "0 0 12 12", "aria-hidden": "true" },
          React.createElement("path", {
            d:
              dir === "left"
                ? "M7.5 2.5 L4 6 L7.5 9.5"
                : dir === "up"
                  ? "M2.5 7.5 L6 4 L9.5 7.5"
                  : dir === "down"
                    ? "M2.5 4.5 L6 8 L9.5 4.5"
                    : "M4.5 2.5 L8 6 L4.5 9.5",
            fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round",
          }),
        );
      }

      function useNow(intervalMs) {
        const [now, setNow] = useState(() => Date.now());
        useEffect(() => {
          let id;
          const tick = () => {
            setNow(Date.now());
            id = setTimeout(tick, 60000 - (Date.now() % 60000) + 250);
          };
          id = setTimeout(tick, 60000 - (Date.now() % 60000) + 250);
          return () => clearTimeout(id);
        }, [intervalMs]);
        return now;
      }

      /* ---------------- main component ---------------- */
      function ClockCalendar({ t }) {
        const now = useNow(60000);
        const [open, setOpen] = useState(false);
        const triggerRef = useRef(null);
        const panelRef = useRef(null);

        const bj = useMemo(() => {
          const bd = Lunar.beijingDate(now);
          const msOfDay = (((now + 8 * 3600000) % 86400000) + 86400000) % 86400000;
          const weekdayMs = Lunar.bjMidnightMs(bd.y, bd.m, bd.d) + 8 * 3600000;
          return {
            ...bd,
            hour: Math.floor(msOfDay / 3600000),
            minute: Math.floor((msOfDay % 3600000) / 60000),
            weekday: new Date(weekdayMs).getUTCDay(),
          };
        }, [now]);

        const todayInfo = useMemo(() => dayInfo(bj.y, bj.m, bj.d), [bj.y, bj.m, bj.d]);
        const lunarYearNum = useMemo(() => lunarYearNumberFor(bj.y, bj.m, bj.d), [bj.y, bj.m, bj.d]);

        // Windows 11 style zoom levels: day grid -> month picker -> year picker.
        const [view, setView] = useState({ y: bj.y, m: bj.m });
        const [zoom, setZoom] = useState("day");
        const viewRef = useRef(view);
        const zoomRef = useRef(zoom);
        const bjRef = useRef(bj);
        viewRef.current = view;
        zoomRef.current = zoom;
        bjRef.current = bj;
        // Paging animation: the outgoing grid renders in a leaving layer while
        // the new one slides in; same direction pair, Win11-style.
        const [leaving, setLeaving] = useState(null);
        const [animDir, setAnimDir] = useState(0);
        const animSeqRef = useRef(0);

        /* ---- continuous week strip state (day zoom) ----
           targetRow is the destination top row; pos is the eased visual
           position, so repeated wheel steps accumulate smoothly row by row. */
        const ROW_H = 42;
        const VISIBLE_ROWS = 6;
        const initTopRow = () => rowForMonth(bj.y, bj.m);
        const [targetRow, setTargetRow] = useState(initTopRow);
        const [pos, setPos] = useState(initTopRow);
        const targetRowRef = useRef(targetRow);
        const posRef = useRef(pos);
        const lastWheelRef = useRef(0);
        targetRowRef.current = targetRow;
        posRef.current = pos;

        const clampRow = useCallback((r) => {
          const maxTop = Math.max(0, epochRowCount - VISIBLE_ROWS);
          return Math.min(maxTop, Math.max(0, Math.round(r)));
        }, []);

        // Ease pos toward targetRow with one persistent rAF loop per target
        // change. pos itself is deliberately NOT a dependency: re-subscribing
        // every frame would reset the frame clock and freeze the animation.
        useEffect(() => {
          let raf = 0;
          let last = 0;
          const step = (ts) => {
            if (!last) last = ts;
            const dt = Math.min(48, ts - last);
            last = ts;
            const target = targetRowRef.current;
            const p = posRef.current;
            const diff = target - p;
            if (Math.abs(diff) < 0.004) {
              if (p !== target) {
                posRef.current = target;
                setPos(target);
              }
              return;
            }
            // Exponential ease: ~90% of any step settles in about 180 ms at
            // 60 fps (factor 0.2/frame). Multi-row arrow pages keep the same
            // curve, which reads as continuous sliding rather than jumping.
            const speed = 0.012;
            const np = p + diff * Math.min(1, speed * dt);
            posRef.current = np;
            setPos(np);
            raf = requestAnimationFrame(step);
          };
          raf = requestAnimationFrame(step);
          return () => cancelAnimationFrame(raf);
        }, [targetRow]);

        const snapStripToRow = useCallback((row) => {
          const r = clampRow(row);
          targetRowRef.current = r;
          posRef.current = r;
          setTargetRow(r);
          setPos(r);
        }, [clampRow]);

        const resetView = useCallback(() => {
          const cur = bjRef.current;
          animSeqRef.current += 1;
          setView({ y: cur.y, m: cur.m });
          setZoom("day");
          setSel({ y: cur.y, m: cur.m, d: cur.d });
          setLeaving(null);
          setAnimDir(0);
          snapStripToRow(rowForMonth(cur.y, cur.m));
        }, [snapStripToRow]);
        // Reset the view only on the opening edge, so midnight rollover never
        // yanks the user back while browsing other months.
        useEffect(() => {
          if (open) resetView();
          // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [open]);

        const navigate = useCallback((nextY, nextM, nextZoom, dir) => {
          const v = viewRef.current;
          const z = zoomRef.current;
          animSeqRef.current += 1;
          setLeaving({ y: v.y, m: v.m, zoom: z, dir });
          setAnimDir(dir);
          setView({ y: nextY, m: nextM });
          if (nextZoom) setZoom(nextZoom);
        }, []);

        const pageBy = useCallback(
          (dir) => {
            const v = viewRef.current;
            const z = zoomRef.current;
            if (z === "day") {
              // Day zoom is a continuous week strip: arrows page one viewport
              // (6 rows) in the scroll direction, wheel steps single rows.
              const r = clampRow(targetRowRef.current + dir * VISIBLE_ROWS);
              targetRowRef.current = r;
              setTargetRow(r);
            } else if (z === "month") {
              navigate(v.y + dir, v.m, null, dir);
            } else {
              navigate(v.y + dir * 10, v.m, null, dir);
            }
          },
          [navigate, clampRow],
        );

        // Selected day driving the panel header detail; defaults to today.
        const [sel, setSel] = useState({ y: bj.y, m: bj.m, d: bj.d });
        const selInfo = useMemo(() => dayInfo(sel.y, sel.m, sel.d), [sel.y, sel.m, sel.d]);
        const selLunarYear = useMemo(() => lunarYearNumberFor(sel.y, sel.m, sel.d), [sel.y, sel.m, sel.d]);
        const selWeekday = new Date(Date.UTC(sel.y, sel.m - 1, sel.d)).getUTCDay();

        // Mouse wheel pages the calendar exactly like Windows 11: one gesture
        // step flips one page of the current zoom level. Throttled so the
        // slide animation can finish. Attached natively with passive:false
        // because React registers onWheel passively since v17, which silently
        // drops preventDefault.
        const wheelLockRef = useRef(0);
        useEffect(() => {
          if (!open) return undefined;
          const node = panelRef.current;
          if (!node) return undefined;
          const onWheelNative = (ev) => {
            // In very short windows the panel itself scrolls; keep that and
            // only page when there is nothing to scroll.
            if (node.scrollHeight > node.clientHeight + 4) return;
            ev.preventDefault();
            if (zoomRef.current === "day") {
              // Row-by-row scrolling: each wheel step moves exactly one week
              // row; the strip eases into place, so a continuous gesture
              // glides line by line instead of jumping month by month.
              const nowMs = Date.now();
              if (nowMs - lastWheelRef.current < 70) return;
              lastWheelRef.current = nowMs;
              const r = clampRow(targetRowRef.current + (ev.deltaY > 0 ? 1 : -1));
              targetRowRef.current = r;
              setTargetRow(r);
              return;
            }
            const nowMs = Date.now();
            if (nowMs - wheelLockRef.current < 140) return;
            wheelLockRef.current = nowMs;
            pageBy(ev.deltaY > 0 ? 1 : -1);
          };
          node.addEventListener("wheel", onWheelNative, { passive: false });
          return () => node.removeEventListener("wheel", onWheelNative);
          // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [open]);

        useEffect(() => {
          if (!open) return undefined;
          const onPointer = (ev) => {
            const inTrigger = triggerRef.current && triggerRef.current.contains(ev.target);
            const inPanel = panelRef.current && panelRef.current.contains(ev.target);
            if (!inTrigger && !inPanel) setOpen(false);
          };
          const onKey = (ev) => {
            if (ev.key === "Escape") setOpen(false);
          };
          document.addEventListener("pointerdown", onPointer, true);
          document.addEventListener("keydown", onKey);
          return () => {
            document.removeEventListener("pointerdown", onPointer, true);
            document.removeEventListener("keydown", onKey);
          };
        }, [open]);

        const weekdayNames = t("weekdayNames").split(",");
        const weekdayHeaders = t("weekdayHeaders").split(",");
        const zodiacNames = t("zodiac").split(",");
        const weekdayChar = weekdayNames[bj.weekday] || "";

        const zodIdx = zodiacIndex(selLunarYear);
        const zodiacLine = t("lunarYear", { gz: gzYear(selLunarYear), zodiac: zodiacNames[zodIdx] });
        const selWeekdayChar = weekdayNames[selWeekday] || "";

        const cap = cellCaption(todayInfo, t);
        const triggerSub =
          t("triggerDate", { month: bj.m, day: bj.d, weekday: weekdayChar }) +
          (cap.text ? " · " + cap.text : "");

        const toggle = useCallback(() => setOpen((v) => !v), []);

        /* ---- panel ---- */
        const todayKey = dateKey(bj.y, bj.m, bj.d);

        const headLunarParts = [];
        if (selInfo.lunar) {
          headLunarParts.push(
            Lunar.monthName(selInfo.lunar.month, selInfo.lunar.leap) + Lunar.dayName(selInfo.lunar.day),
          );
        }
        if (selInfo.term) headLunarParts.push(selInfo.term.name);
        headLunarParts.push(zodiacLine);

        const upcoming = [];
        for (const p of ALL_PERIODS) {
          if (p.toKey >= todayKey) {
            upcoming.push(p);
            if (upcoming.length >= 2) break;
          }
        }

        function rangeText(p) {
          const [y1, m1, d1] = p.from.split("-").map(Number);
          const [y2, m2, d2] = p.to.split("-").map(Number);
          const days = Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000) + 1;
          if (p.from === p.to) return t("holidayOneDay", { m1, d1 });
          return t("holidayRange", { m1, d1, m2, d2, days });
        }
        function countdownText(p) {
          if (todayKey >= p.fromKey && todayKey <= p.toKey) {
            return todayKey === p.toKey ? t("countdownLastDay") : t("countdownToday");
          }
          const [y1, m1, d1] = p.from.split("-").map(Number);
          const days = Math.round((Date.UTC(y1, m1 - 1, d1) - Date.UTC(bj.y, bj.m - 1, bj.d)) / 86400000);
          return t("countdown", { days });
        }

        const monthNames = t("monthNames").split(",");

        // Continuous week strip: weeks rendered as rows around the visual
        // position; the strip slides with translateY so scrolling reads as
        // line-by-line movement. A day is greyed when it falls outside the
        // month that owns most visible rows.
        function renderStrip() {
          const firstRow = Math.max(0, Math.floor(pos) - 1);
          const count = Math.ceil(pos - firstRow) + VISIBLE_ROWS + 2;
          const owner = dominantMonth(firstRow + 1, VISIBLE_ROWS);
          const rows = [];
          for (let r = firstRow; r < firstRow + count && r < epochRowCount; r++) {
            const mondayMs = EPOCH_MS + r * 7 * 86400000;
            const cells = [];
            for (let col = 0; col < 7; col++) {
              const cell = utcParts(mondayMs + col * 86400000);
              const info = dayInfo(cell.y, cell.m, cell.d);
              const c = cellCaption(info, t);
              const isToday = info.key === todayKey;
              const isSel = info.key === selInfo.key;
              const other = cell.y !== owner.y || cell.m !== owner.m;
              const dow = new Date(Date.UTC(cell.y, cell.m - 1, cell.d)).getUTCDay();
              const isWeekend = dow === 0 || dow === 6;
              const numColor = other
                ? "var(--dsw-alias-label-tertiary)"
                : isToday
                  ? "var(--dsw-alias-label-primary-inverted)"
                  : info.off || (isWeekend && !info.work)
                    ? "var(--dsw-alias-state-error-primary)"
                    : "var(--dsw-alias-label-primary)";
              const capColor =
                c.kind === "festival"
                  ? "var(--dsw-alias-state-error-primary)"
                  : c.kind === "term"
                    ? "var(--dsw-alias-brand-primary)"
                    : c.kind === "month"
                      ? "var(--dsw-alias-label-secondary)"
                      : "var(--dsw-alias-label-tertiary)";
              const capY = cell.y;
              const capM = cell.m;
              const capD = cell.d;
              cells.push(React.createElement(
                "button",
                {
                  key: "c" + col, type: "button", className: "lc-cell",
                  style: {
                    ...S.cell, opacity: other ? 0.5 : 1,
                    boxShadow: isSel ? "inset 0 0 0 1.5px var(--dsw-alias-brand-primary)" : "none",
                  },
                  onClick: () => {
                    // Ignore taps that land right after a scroll gesture —
                    // a finger/wheel flick ending on a cell is not a pick.
                    if (Date.now() - lastWheelRef.current < 220) return;
                    setSel({ y: capY, m: capM, d: capD });
                  },
                },
                React.createElement(
                  "span",
                  {
                    style: {
                      ...S.dayNum,
                      color: numColor,
                      fontWeight: isToday ? 700 : 400,
                      background: isToday ? "var(--dsw-alias-brand-primary)" : "transparent",
                      borderRadius: 99, minWidth: 20, textAlign: "center", padding: "0 3px",
                    },
                  },
                  cell.d,
                ),
                React.createElement("span", { style: { ...S.caption, color: capColor } }, c.text),
                info.off
                  ? React.createElement(
                      "span",
                      { style: { ...S.badge, background: "var(--dsw-alias-state-error-primary)", color: "var(--dsw-alias-label-primary-inverted)" } },
                      t("off"),
                    )
                  : info.work
                    ? React.createElement(
                        "span",
                        { style: { ...S.badge, background: "var(--dsw-alias-state-warn-primary)", color: "var(--dsw-alias-label-primary-inverted)" } },
                        t("work"),
                      )
                    : null,
              ));
            }
            rows.push(React.createElement(
              "div",
              { key: "r" + r, style: { display: "grid", gridTemplateColumns: "repeat(7, 1fr)", height: ROW_H } },
              cells,
            ));
          }
          return React.createElement(
            "div",
            {
              style: {
                position: "absolute", left: 0, right: 0, top: 0,
                transform: "translateY(" + (firstRow - pos) * ROW_H + "px)",
                willChange: "transform",
              },
            },
            rows,
          );
        }

        // Month picker for a year (4x3); clicking a month zooms back to days.
        function renderMonthGrid(gy) {
          const cells = [];
          for (let m = 1; m <= 12; m++) {
            const isCurrent = gy === bj.y && m === bj.m;
            const isSelMonth = gy === sel.y && m === sel.m;
            cells.push(React.createElement(
              "button",
              {
                key: "m" + m, type: "button", className: "lc-cell",
                style: {
                  ...S.pickCell,
                  color: isCurrent
                    ? "var(--dsw-alias-label-primary-inverted)"
                    : "var(--dsw-alias-label-primary)",
                  fontWeight: isCurrent ? 700 : 400,
                  background: isCurrent ? "var(--dsw-alias-brand-primary)" : "transparent",
                  boxShadow: !isCurrent && isSelMonth ? "inset 0 0 0 1.5px var(--dsw-alias-brand-primary)" : "none",
                },
                onClick: () => {
                  animSeqRef.current += 1;
                  setLeaving({ y: view.y, m: view.m, zoom, dir: 0 });
                  setAnimDir(0);
                  setView({ y: gy, m });
                  setZoom("day");
                  snapStripToRow(rowForMonth(gy, m));
                },
              },
              monthNames[m - 1] || String(m),
            ));
          }
          return React.createElement("div", { style: S.pickGrid }, cells);
        }

        // Year picker for a decade window (4x3 = decade ±1); clicking a year
        // zooms to the month picker.
        function renderYearGrid(gy) {
          const decStart = Math.floor(gy / 10) * 10;
          const years = [];
          for (let i = -1; i <= 10; i++) years.push(decStart + i);
          const cells = years.map((yy) => {
            const isCurrent = yy === bj.y;
            const isSelYear = yy === sel.y;
            const out = yy < decStart || yy > decStart + 9;
            return React.createElement(
              "button",
              {
                key: "y" + yy, type: "button", className: "lc-cell",
                style: {
                  ...S.pickCell,
                  opacity: out ? 0.5 : 1,
                  color: isCurrent
                    ? "var(--dsw-alias-label-primary-inverted)"
                    : "var(--dsw-alias-label-primary)",
                  fontWeight: isCurrent ? 700 : 400,
                  background: isCurrent ? "var(--dsw-alias-brand-primary)" : "transparent",
                  boxShadow: !isCurrent && isSelYear ? "inset 0 0 0 1.5px var(--dsw-alias-brand-primary)" : "none",
                },
                onClick: () => {
                  animSeqRef.current += 1;
                  setLeaving({ y: view.y, m: view.m, zoom, dir: 0 });
                  setAnimDir(0);
                  setView({ y: yy, m: view.m });
                  setZoom("month");
                },
              },
              yy,
            );
          });
          return React.createElement("div", { style: S.pickGrid }, cells);
        }

        function renderGrid(gy, gm, gz) {
          if (gz === "month") return renderMonthGrid(gy);
          if (gz === "year") return renderYearGrid(gy);
          return renderStrip();
        }

        // In day zoom the title follows the month owning most visible rows of
        // the strip; in the pickers it names the zoom level as before.
        const dayTitleMonth = dominantMonth(Math.round(targetRow), VISIBLE_ROWS);

        const panel = open
          ? React.createElement(
              "div",
              { ref: panelRef, style: S.panel, role: "dialog", "aria-label": t("ariaPanel") },
              React.createElement(
                "div",
                { style: S.head },
                React.createElement(
                  "div",
                  { style: S.headDate },
                  t("fullDate", { year: sel.y, month: sel.m, day: sel.d, weekday: selWeekdayChar }),
                ),
                React.createElement("div", { style: S.headLunar }, headLunarParts.join(" · ")),
              ),
              React.createElement(
                "div",
                { style: S.nav },
                React.createElement(
                  "button",
                  {
                    type: "button", style: { ...S.navBtn, ...S.navTitle }, className: "lc-nav-btn",
                    disabled: zoom === "year",
                    onClick: () => {
                      if (zoom === "year") return;
                      const nextZoom = zoom === "day" ? "month" : "year";
                      animSeqRef.current += 1;
                      setLeaving({ y: view.y, m: view.m, zoom, dir: 0 });
                      setAnimDir(0);
                      setZoom(nextZoom);
                    },
                  },
                  zoom === "day"
                    ? t("monthTitle", { year: dayTitleMonth.y, month: pad(dayTitleMonth.m) })
                    : zoom === "month"
                      ? t("yearTitle", { year: view.y })
                      : t("decadeTitle", {
                          y1: Math.floor(view.y / 10) * 10,
                          y2: Math.floor(view.y / 10) * 10 + 9,
                        }),
                ),
                React.createElement(
                  "button",
                  {
                    type: "button", style: S.navBtn, className: "lc-nav-btn",
                    onClick: () => {
                      resetView();
                      setSel({ y: bj.y, m: bj.m, d: bj.d });
                    },
                  },
                  t("today"),
                ),
                React.createElement(
                  "button",
                  { type: "button", style: { ...S.navBtn, padding: "4px 6px" }, className: "lc-nav-btn", "aria-label": t("prevMonth"), onClick: () => pageBy(-1) },
                  React.createElement(Chevron, { dir: zoom === "day" ? "up" : "left" }),
                ),
                React.createElement(
                  "button",
                  { type: "button", style: { ...S.navBtn, padding: "4px 6px" }, className: "lc-nav-btn", "aria-label": t("nextMonth"), onClick: () => pageBy(1) },
                  React.createElement(Chevron, { dir: zoom === "day" ? "down" : "right" }),
                ),
              ),
              zoom === "day"
                ? React.createElement(
                    "div",
                    { style: { ...S.grid, paddingBottom: 0 } },
                    weekdayHeaders.map((w, i) => React.createElement("div", { key: "wk" + i, style: S.wkHead }, w)),
                  )
                : null,
              React.createElement(
                "div",
                { style: S.gridViewport },
                leaving
                  ? React.createElement(
                      "div",
                      {
                        key: "lv" + animSeqRef.current,
                        style: { ...S.gridLayer, pointerEvents: "none" },
                        className:
                          leaving.dir > 0
                            ? "lc-out-up"
                            : leaving.dir < 0
                              ? "lc-out-down"
                              : "lc-out-fade",
                      },
                      renderGrid(leaving.y, leaving.m, leaving.zoom),
                    )
                  : null,
                React.createElement(
                  "div",
                  {
                    key: "cur" + zoom + "|" + view.y + "|" + view.m + "|" + animSeqRef.current,
                    style: S.gridLayer,
                    className:
                      animDir > 0
                        ? "lc-in-up"
                        : animDir < 0
                          ? "lc-in-down"
                          : leaving
                            ? "lc-in-fade"
                            : undefined,
                  },
                  renderGrid(view.y, view.m, zoom),
                ),
              ),
              upcoming.length > 0
                ? React.createElement(
                    "div",
                    { style: S.foot },
                    React.createElement("div", { style: S.footTitle }, t("nextHoliday")),
                    upcoming.map((p) =>
                      React.createElement(
                        "div",
                        { key: p.key + p.from, style: S.footRow },
                        React.createElement("span", { style: S.footName }, t("holiday." + p.key)),
                        React.createElement("span", { style: S.footRange }, rangeText(p)),
                        React.createElement("span", { style: S.footCount }, countdownText(p)),
                      ),
                    ),
                  )
                : null,
            )
          : null;

        return ReactDOM.createPortal(
          React.createElement(
            React.Fragment,
            null,
            React.createElement(
              "style",
              null,
              ".lc-trigger:hover{box-shadow:0 4px 16px rgba(0,0,0,0.22),0 0 0 1px var(--dsw-alias-border-l2)}" +
                ".lc-nav-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}" +
                ".lc-cell{appearance:none;border:0;background:none;font:inherit;color:inherit;padding:0;cursor:pointer;border-radius:10px}" +
                ".lc-cell:hover{background:var(--dsw-alias-interactive-bg-hover)}" +
                "@keyframes lcOutUp{from{transform:none;opacity:1}to{transform:translateY(-40px);opacity:0}}" +
                "@keyframes lcInUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}" +
                "@keyframes lcOutDown{from{transform:none;opacity:1}to{transform:translateY(40px);opacity:0}}" +
                "@keyframes lcInDown{from{transform:translateY(-40px);opacity:0}to{transform:none;opacity:1}}" +
                "@keyframes lcFadeOut{from{opacity:1}to{opacity:0}}" +
                "@keyframes lcFadeIn{from{opacity:0}to{opacity:1}}" +
                ".lc-out-up{animation:lcOutUp 0.19s cubic-bezier(0.33,0,0.67,1) forwards}" +
                ".lc-in-up{animation:lcInUp 0.19s cubic-bezier(0.33,0,0.67,1)}" +
                ".lc-out-down{animation:lcOutDown 0.19s cubic-bezier(0.33,0,0.67,1) forwards}" +
                ".lc-in-down{animation:lcInDown 0.19s cubic-bezier(0.33,0,0.67,1)}" +
                ".lc-out-fade{animation:lcFadeOut 0.15s ease-out forwards}" +
                ".lc-in-fade{animation:lcFadeIn 0.15s ease-out}",
            ),
            React.createElement(
              "button",
              {
                ref: triggerRef, type: "button", style: S.trigger, className: "lc-trigger",
                "aria-label": t("ariaTrigger"), "aria-expanded": open, onClick: toggle,
                "aria-haspopup": "dialog",
              },
              React.createElement("span", { style: S.triggerTime }, pad(bj.hour) + ":" + pad(bj.minute)),
              React.createElement("span", { style: S.triggerDate }, triggerSub),
            ),
            panel,
          ),
          document.body,
        );
      }

      return {
        inject: ["slots", "locale"],
        apply(ctx) {
          ctx.effect(() => ctx.locale.register(NS, { zh, en }));
          ctx.slots.inject("shell.overlay", () =>
            ctx.slots.register(
              { name: "shell.overlay", id: ENTRY_ID, locale: NS },
              ClockCalendar,
            ),
          );
        },
      };
    },
  });
})();
