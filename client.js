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
        quoteLabel: "每日一句",
        quoteShuffle: "换一句",
        skinLabel: "皮肤",
        "skin.auto": "自动",
        skinAutoHint: "跟随节日",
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
        quoteLabel: "Quote of the day",
        quoteShuffle: "Another one",
        skinLabel: "Skin",
        "skin.auto": "Auto",
        skinAutoHint: "follows the season",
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

      /* ---------------- daily quotes from Chinese classics ----------------
         All verbatim from public-domain originals. One quote per day,
         indexed by the year day number; the shuffle button walks the list. */
      const QUOTES = [
        ["学而时习之，不亦说乎？有朋自远方来，不亦乐乎？", "《论语·学而》"],
        ["温故而知新，可以为师矣。", "《论语·为政》"],
        ["学而不思则罔，思而不学则殆。", "《论语·为政》"],
        ["知之为知之，不知为不知，是知也。", "《论语·为政》"],
        ["人而无信，不知其可也。", "《论语·为政》"],
        ["见义不为，无勇也。", "《论语·为政》"],
        ["朝闻道，夕死可矣。", "《论语·里仁》"],
        ["君子喻于义，小人喻于利。", "《论语·里仁》"],
        ["见贤思齐焉，见不贤而内自省也。", "《论语·里仁》"],
        ["君子欲讷于言而敏于行。", "《论语·里仁》"],
        ["德不孤，必有邻。", "《论语·里仁》"],
        ["三人行，必有我师焉。择其善者而从之，其不善者而改之。", "《论语·述而》"],
        ["知之者不如好之者，好之者不如乐之者。", "《论语·雍也》"],
        ["君子坦荡荡，小人长戚戚。", "《论语·述而》"],
        ["三军可夺帅也，匹夫不可夺志也。", "《论语·子罕》"],
        ["岁寒，然后知松柏之后凋也。", "《论语·子罕》"],
        ["知者不惑，仁者不忧，勇者不惧。", "《论语·子罕》"],
        ["己所不欲，勿施于人。", "《论语·颜渊》"],
        ["君子成人之美，不成人之恶。", "《论语·颜渊》"],
        ["其身正，不令而行；其身不正，虽令不从。", "《论语·子路》"],
        ["欲速则不达，见小利则大事不成。", "《论语·子路》"],
        ["君子和而不同，小人同而不和。", "《论语·子路》"],
        ["不患人之不己知，患其不能也。", "《论语·宪问》"],
        ["君子耻其言而过其行。", "《论语·宪问》"],
        ["志士仁人，无求生以害仁，有杀身以成仁。", "《论语·卫灵公》"],
        ["工欲善其事，必先利其器。", "《论语·卫灵公》"],
        ["人无远虑，必有近忧。", "《论语·卫灵公》"],
        ["躬自厚而薄责于人，则远怨矣。", "《论语·卫灵公》"],
        ["君子求诸己，小人求诸人。", "《论语·卫灵公》"],
        ["小不忍则乱大谋。", "《论语·卫灵公》"],
        ["道不同，不相为谋。", "《论语·卫灵公》"],
        ["益者三友，损者三友。友直，友谅，友多闻，益矣。", "《论语·季氏》"],
        ["往者不可谏，来者犹可追。", "《论语·微子》"],
        ["博学而笃志，切问而近思，仁在其中矣。", "《论语·子张》"],
        ["穷则独善其身，达则兼善天下。", "《孟子·尽心上》"],
        ["富贵不能淫，贫贱不能移，威武不能屈，此之谓大丈夫。", "《孟子·滕文公下》"],
        ["生于忧患而死于安乐也。", "《孟子·告子下》"],
        ["天将降大任于是人也，必先苦其心志，劳其筋骨。", "《孟子·告子下》"],
        ["得道者多助，失道者寡助。", "《孟子·公孙丑下》"],
        ["天时不如地利，地利不如人和。", "《孟子·公孙丑下》"],
        ["老吾老，以及人之老；幼吾幼，以及人之幼。", "《孟子·梁惠王上》"],
        ["尽信书，则不如无书。", "《孟子·尽心下》"],
        ["爱人者，人恒爱之；敬人者，人恒敬之。", "《孟子·离娄下》"],
        ["鱼，我所欲也；熊掌，亦我所欲也。二者不可得兼，舍鱼而取熊掌者也。", "《孟子·告子上》"],
        ["民为贵，社稷次之，君为轻。", "《孟子·尽心下》"],
        ["道可道，非常道；名可名，非常名。", "《老子·一章》"],
        ["上善若水。水善利万物而不争。", "《老子·八章》"],
        ["知人者智，自知者明。胜人者有力，自胜者强。", "《老子·三十三章》"],
        ["知足者富，强行者有志。", "《老子·三十三章》"],
        ["大方无隅，大器晚成，大音希声，大象无形。", "《老子·四十一章》"],
        ["祸兮福之所倚，福兮祸之所伏。", "《老子·五十八章》"],
        ["合抱之木，生于毫末；九层之台，起于累土；千里之行，始于足下。", "《老子·六十四章》"],
        ["慎终如始，则无败事。", "《老子·六十四章》"],
        ["江海之所以能为百谷王者，以其善下之。", "《老子·六十六章》"],
        ["天下难事，必作于易；天下大事，必作于细。", "《老子·六十三章》"],
        ["轻诺必寡信，多易必多难。", "《老子·六十三章》"],
        ["知者不言，言者不知。", "《老子·五十六章》"],
        ["信言不美，美言不信。善者不辩，辩者不善。", "《老子·八十一章》"],
        ["天网恢恢，疏而不失。", "《老子·七十三章》"],
        ["人生天地之间，若白驹之过隙，忽然而已。", "《庄子·知北游》"],
        ["吾生也有涯，而知也无涯。", "《庄子·养生主》"],
        ["井蛙不可以语于海者，拘于虚也。", "《庄子·秋水》"],
        ["君子之交淡若水，小人之交甘若醴。", "《庄子·山木》"],
        ["哀莫大于心死，而人死亦次之。", "《庄子·田子方》"],
        ["天地与我并生，而万物与我为一。", "《庄子·齐物论》"],
        ["且举世誉之而不加劝，举世非之而不加沮。", "《庄子·逍遥游》"],
        ["人固有一死，或重于泰山，或轻于鸿毛。", "《报任安书》"],
        ["究天人之际，通古今之变，成一家之言。", "《报任安书》"],
        ["桃李不言，下自成蹊。", "《史记·李将军列传》"],
        ["智者千虑，必有一失；愚者千虑，必有一得。", "《史记·淮阴侯列传》"],
        ["运筹帷幄之中，决胜千里之外。", "《史记·高祖本纪》"],
        ["忠言逆耳利于行，良药苦口利于病。", "《史记·留侯世家》"],
        ["不飞则已，一飞冲天；不鸣则已，一鸣惊人。", "《史记·滑稽列传》"],
        ["当断不断，反受其乱。", "《史记·齐悼惠王世家》"],
        ["天行健，君子以自强不息。", "《周易·乾卦》"],
        ["地势坤，君子以厚德载物。", "《周易·坤卦》"],
        ["穷则变，变则通，通则久。", "《周易·系辞下》"],
        ["二人同心，其利断金；同心之言，其臭如兰。", "《周易·系辞上》"],
        ["满招损，谦受益。", "《尚书·大禹谟》"],
        ["玩人丧德，玩物丧志。", "《尚书·旅獒》"],
        ["博学之，审问之，慎思之，明辨之，笃行之。", "《礼记·中庸》"],
        ["凡事豫则立，不豫则废。", "《礼记·中庸》"],
        ["玉不琢，不成器；人不学，不知道。", "《礼记·学记》"],
        ["学然后知不足，教然后知困。", "《礼记·学记》"],
        ["独学而无友，则孤陋而寡闻。", "《礼记·学记》"],
        ["一张一弛，文武之道也。", "《礼记·杂记下》"],
        ["大道之行也，天下为公。", "《礼记·礼运》"],
        ["差若毫厘，谬以千里。", "《史记·太史公自序》"],
        ["路漫漫其修远兮，吾将上下而求索。", "屈原《离骚》"],
        ["亦余心之所善兮，虽九死其犹未悔。", "屈原《离骚》"],
        ["尺有所短，寸有所长。", "屈原《卜居》"],
        ["长风破浪会有时，直挂云帆济沧海。", "李白《行路难》"],
        ["天生我材必有用，千金散尽还复来。", "李白《将进酒》"],
        ["仰天大笑出门去，我辈岂是蓬蒿人。", "李白《南陵别儿童入京》"],
        ["安能摧眉折腰事权贵，使我不得开心颜。", "李白《梦游天姥吟留别》"],
        ["大鹏一日同风起，扶摇直上九万里。", "李白《上李邕》"],
        ["俱怀逸兴壮思飞，欲上青天览明月。", "李白《宣州谢朓楼饯别校书叔云》"],
        ["举头望明月，低头思故乡。", "李白《静夜思》"],
        ["海内存知己，天涯若比邻。", "王勃《送杜少府之任蜀州》"],
        ["欲穷千里目，更上一层楼。", "王之涣《登鹳雀楼》"],
        ["会当凌绝顶，一览众山小。", "杜甫《望岳》"],
        ["读书破万卷，下笔如有神。", "杜甫《奉赠韦左丞丈二十二韵》"],
        ["随风潜入夜，润物细无声。", "杜甫《春夜喜雨》"],
        ["露从今夜白，月是故乡明。", "杜甫《月夜忆舍弟》"],
        ["无边落木萧萧下，不尽长江滚滚来。", "杜甫《登高》"],
        ["尔曹身与名俱灭，不废江河万古流。", "杜甫《戏为六绝句》"],
        ["莫愁前路无知己，天下谁人不识君。", "高适《别董大》"],
        ["谁言寸草心，报得三春晖。", "孟郊《游子吟》"],
        ["春风得意马蹄疾，一日看尽长安花。", "孟郊《登科后》"],
        ["沉舟侧畔千帆过，病树前头万木春。", "刘禹锡《酬乐天扬州初逢席上见赠》"],
        ["千淘万漉虽辛苦，吹尽狂沙始到金。", "刘禹锡《浪淘沙》"],
        ["山不在高，有仙则名。水不在深，有龙则灵。", "刘禹锡《陋室铭》"],
        ["纸上得来终觉浅，绝知此事要躬行。", "陆游《冬夜读书示子聿》"],
        ["山重水复疑无路，柳暗花明又一村。", "陆游《游山西村》"],
        ["位卑未敢忘忧国，事定犹须待阖棺。", "陆游《病起书怀》"],
        ["问渠那得清如许？为有源头活水来。", "朱熹《观书有感》"],
        ["等闲识得东风面，万紫千红总是春。", "朱熹《春日》"],
        ["不畏浮云遮望眼，自缘身在最高层。", "王安石《登飞来峰》"],
        ["千磨万击还坚劲，任尔东西南北风。", "郑燮《竹石》"],
        ["落红不是无情物，化作春泥更护花。", "龚自珍《己亥杂诗》"],
        ["我劝天公重抖擞，不拘一格降人材。", "龚自珍《己亥杂诗》"],
        ["苟利国家生死以，岂因祸福避趋之。", "林则徐《赴戍登程口占示家人》"],
        ["竹杖芒鞋轻胜马，谁怕？一蓑烟雨任平生。", "苏轼《定风波》"],
        ["回首向来萧瑟处，归去，也无风雨也无晴。", "苏轼《定风波》"],
        ["人有悲欢离合，月有阴晴圆缺，此事古难全。", "苏轼《水调歌头》"],
        ["但愿人长久，千里共婵娟。", "苏轼《水调歌头》"],
        ["不识庐山真面目，只缘身在此山中。", "苏轼《题西林壁》"],
        ["博观而约取，厚积而薄发。", "苏轼《稼说送张琥》"],
        ["大江东去，浪淘尽，千古风流人物。", "苏轼《念奴娇·赤壁怀古》"],
        ["枝上柳绵吹又少，天涯何处无芳草。", "苏轼《蝶恋花》"],
        ["休对故人思故国，且将新火试新茶。诗酒趁年华。", "苏轼《望江南·超然台作》"],
        ["生当作人杰，死亦为鬼雄。", "李清照《夏日绝句》"],
        ["莫道不销魂，帘卷西风，人比黄花瘦。", "李清照《醉花阴》"],
        ["众里寻他千百度，蓦然回首，那人却在，灯火阑珊处。", "辛弃疾《青玉案·元夕》"],
        ["了却君王天下事，赢得生前身后名。", "辛弃疾《破阵子》"],
        ["青山遮不住，毕竟东流去。", "辛弃疾《菩萨蛮·书江西造口壁》"],
        ["古今多少事，都付笑谈中。", "杨慎《临江仙》"],
        ["滚滚长江东逝水，浪花淘尽英雄。", "杨慎《临江仙》"],
        ["话说天下大势，分久必合，合久必分。", "《三国演义·第一回》"],
        ["勿以恶小而为之，勿以善小而不为。", "《三国演义·第八十五回》"],
        ["鞠躬尽瘁，死而后已。", "《三国演义·第九十七回》"],
        ["既生瑜，何生亮！", "《三国演义·第五十七回》"],
        ["玉可碎而不可改其白，竹可焚而不可毁其节。", "《三国演义·第七十六回》"],
        ["良禽择木而栖，贤臣择主而事。", "《三国演义·第三回》"],
        ["大丈夫生居天地间，岂能郁郁久居人下！", "《三国演义·第九回》"],
        ["兄弟如手足，妻子如衣服。", "《三国演义·第十五回》"],
        ["淡泊以明志，宁静而致远。", "《三国演义·第三十七回》"],
        ["皇帝轮流做，明年到我家。", "《西游记·第七回》"],
        ["世上无难事，只怕有心人。", "《西游记·第二回》"],
        ["一叶浮萍归大海，何处不相逢。", "《西游记·第四十回》"],
        ["心生，种种魔生；心灭，种种魔灭。", "《西游记·第十三回》"],
        ["不受苦中苦，难为人上人。", "《西游记·第三十二回》"],
        ["路见不平，拔刀相助。", "《水浒传·第四十四回》"],
        ["有缘千里来相会，无缘对面不相逢。", "《水浒传·第三十五回》"],
        ["他日若遂凌云志，敢笑黄巢不丈夫。", "《水浒传·第三十九回》"],
        ["惺惺惜惺惺，好汉惜好汉。", "《水浒传·第二回》"],
        ["蛇无头而不行，鸟无翅而不飞。", "《水浒传·第六十回》"],
        ["假作真时真亦假，无为有处有还无。", "《红楼梦·第一回》"],
        ["满纸荒唐言，一把辛酸泪。", "《红楼梦·第一回》"],
        ["身后有余忘缩手，眼前无路想回头。", "《红楼梦·第二回》"],
        ["世事洞明皆学问，人情练达即文章。", "《红楼梦·第五回》"],
        ["厚地高天，堪叹古今情不尽。", "《红楼梦·第五回》"],
        ["好风凭借力，送我上青云。", "《红楼梦·第七十回》"],
        ["侬今葬花人笑痴，他年葬侬知是谁？", "《红楼梦·第二十七回》"],
        ["花谢花飞飞满天，红消香断有谁怜？", "《红楼梦·第二十七回》"],
        ["一朝春尽红颜老，花落人亡两不知。", "《红楼梦·第二十七回》"],
        ["质本洁来还洁去，强于污淖陷渠沟。", "《红楼梦·第二十七回》"],
        ["百足之虫，死而不僵。", "《红楼梦·第二回》"],
        ["千里搭长棚，没有个不散的筵席。", "《红楼梦·第二十六回》"],
        ["心病终须心药治，解铃还是系铃人。", "《红楼梦·第九十回》"],
      ];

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

      /* ---------------- seasonal skins ----------------
         "auto" follows the calendar: deep winter snow near Christmas, red
         and gold lanterns around Spring Festival, a moonlit night near
         Mid-Autumn, festive red for the National Day week, classic blue
         otherwise. accent drives highlights, offRed the holiday/weekend
         numerals, bg the panel backdrop. */
      const SKINS = {
        classic: {
          labelZh: "经典", labelEn: "Classic", dot: "#4c6ef5",
          accent: null, offRed: null, bg: null, textSoft: null, deco: null,
        },
        christmas: {
          labelZh: "圣诞", labelEn: "Christmas", dot: "#2f9e44",
          accent: "#2f9e44", offRed: "#e03131",
          bg: "linear-gradient(180deg, #122b21 0%, #1a3a2e 100%)",
          textSoft: "#b8d4c6", deco: "snow",
        },
        spring: {
          labelZh: "春节", labelEn: "Spring Festival", dot: "#c92a2a",
          accent: "#f08c00", offRed: "#ffe066",
          bg: "linear-gradient(180deg, #5c0f0f 0%, #7a1e1e 100%)",
          textSoft: "#f0c9a8", deco: "lanterns",
        },
        midautumn: {
          labelZh: "中秋", labelEn: "Mid-Autumn", dot: "#1971c2",
          accent: "#ffd43b", offRed: "#ff8787",
          bg: "linear-gradient(180deg, #0b1e3a 0%, #14315c 100%)",
          textSoft: "#a8c4e8", deco: "moon",
        },
        national: {
          labelZh: "国庆", labelEn: "National Day", dot: "#e03131",
          accent: "#ffd43b", offRed: "#ffe066",
          bg: "linear-gradient(180deg, #7a1e1e 0%, #962424 100%)",
          textSoft: "#f0c9a8", deco: null,
        },
      };
      const SKIN_ORDER = ["auto", "classic", "christmas", "spring", "midautumn", "national"];
      // Inclusive [from,to] as "MM-DD" strings; spring festival and mid-autumn
      // windows are computed from the lunar engine instead.
      const SKIN_GREGORIAN_WINDOWS = [
        { skin: "christmas", from: "12-18", to: "12-31" },
        { skin: "national", from: "09-28", to: "10-08" },
      ];
      function withinMd(md, from, to) {
        return from <= to ? md >= from && md <= to : md >= from || md <= to;
      }
      function autoSkinFor(y, m, d) {
        const md = (m < 10 ? "0" : "") + m + "-" + (d < 10 ? "0" : "") + d;
        // Spring Festival: from Little New Year (lunar 12/23) through the
        // Lantern Festival (lunar 1/15).
        const li = Lunar.lunarFor(y, m, d);
        if (li && !li.leap) {
          const lm = li.month;
          const ld = li.day;
          if ((lm === 12 && ld >= 23) || (lm === 1 && ld <= 15)) return "spring";
          if (lm === 8 && ld >= 10 && ld <= 20) return "midautumn";
        }
        for (const w of SKIN_GREGORIAN_WINDOWS) {
          if (withinMd(md, w.from, w.to)) return w.skin;
        }
        return "classic";
      }
      const SKIN_STORAGE_KEY = "dsh-lunar-clock:skin";
      function readSkinPref() {
        try {
          return localStorage.getItem(SKIN_STORAGE_KEY) || "auto";
        } catch (e) {
          return "auto";
        }
      }
      // Deterministic pseudo-random flakes so a re-render never reshuffles
      // the snowfall.
      function snowflakes(count) {
        const flakes = [];
        for (let i = 0; i < count; i++) {
          const seed = Math.sin(i * 127.1 + 311.7) * 43758.5453;
          const r1 = seed - Math.floor(seed);
          const seed2 = Math.sin(i * 269.5 + 183.3) * 28001.8384;
          const r2 = seed2 - Math.floor(seed2);
          const seed3 = Math.sin(i * 419.2 + 71.7) * 31415.9265;
          const r3 = seed3 - Math.floor(seed3);
          flakes.push({
            left: (r1 * 100).toFixed(2) + "%",
            size: (3 + r2 * 5).toFixed(1) + "px",
            duration: (5 + r3 * 5).toFixed(2) + "s",
            delay: (-r1 * 10).toFixed(2) + "s",
            drift: ((r2 - 0.5) * 40).toFixed(1) + "px",
            opacity: (0.5 + r3 * 0.5).toFixed(2),
          });
        }
        return flakes;
      }
      const SNOWFLAKES = snowflakes(26);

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
        quote: { borderTop: "1px solid var(--dsw-alias-border-l1)", padding: "10px 16px 12px" },
        quoteTop: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 5 },
        quoteText: { fontSize: 12.5, lineHeight: 1.55, color: "var(--dsw-alias-label-secondary)" },
        quoteSrc: { fontSize: 11, color: "var(--dsw-alias-label-tertiary)", marginTop: 4, textAlign: "right" },
        quoteBtn: {
          appearance: "none", border: 0, background: "none", font: "inherit", cursor: "pointer",
          fontSize: 11, color: "var(--dsw-alias-label-tertiary)", padding: "2px 6px", borderRadius: 6,
        },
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

        /* ---- quote of the day ----
          Indexed by the day-of-year so every day of the year shows a
          different classic; cycling the year means no repeats within it.
          The shuffle button walks the list from today's position. */
        const [quoteOffset, setQuoteOffset] = useState(0);
        const dayOfYear = Math.floor(
          (Date.UTC(bj.y, bj.m - 1, bj.d) - Date.UTC(bj.y, 0, 1)) / 86400000,
        ) + 1;
        const quoteIndex = (bj.y * 1000 + dayOfYear - 1 + quoteOffset) % QUOTES.length;
        const [quoteText, quoteSrc] = QUOTES[quoteIndex < 0 ? quoteIndex + QUOTES.length : quoteIndex];

        /* ---- seasonal skin ---- */
        const [skinPref, setSkinPref] = useState(readSkinPref);
        const autoSkin = autoSkinFor(bj.y, bj.m, bj.d);
        const skinKey = skinPref === "auto" ? autoSkin : skinPref;
        const skin = SKINS[skinKey] || SKINS.classic;
        const chooseSkin = useCallback((key) => {
          setSkinPref(key);
          try {
            localStorage.setItem(SKIN_STORAGE_KEY, key);
          } catch (e) {
            /* storage unavailable: the choice simply lives for the session */
          }
        }, []);
        const accent = skin.accent || "var(--dsw-alias-brand-primary)";
        const offRed = skin.offRed || "var(--dsw-alias-state-error-primary)";
        const textSoft = skin.textSoft || "var(--dsw-alias-label-secondary)";

        // Decorative layer: snow for Christmas, lanterns for Spring Festival,
        // a moon for Mid-Autumn. Everything is pointer-transparent and sits
        // behind the content.
        function renderDeco() {
          if (!skin.deco) return null;
          if (skin.deco === "snow") {
            return React.createElement(
              "div",
              { style: { position: "sticky", top: 0, height: 0, zIndex: 3, pointerEvents: "none" }, "aria-hidden": "true" },
              React.createElement(
                "div",
                { style: { position: "absolute", left: 0, right: 0, top: 0, height: 600, overflow: "hidden" } },
                SNOWFLAKES.map((f, i) =>
                React.createElement("span", {
                  key: "sn" + i,
                  className: "lc-snow",
                  style: {
                    position: "absolute", display: "block", top: -8, left: f.left,
                    width: f.size, height: f.size, borderRadius: "50%",
                    background: "rgba(255,255,255," + f.opacity + ")",
                    animationDuration: f.duration, animationDelay: f.delay,
                    "--lc-drift": f.drift,
                  },
                }),
                ),
              ),
            );
          }
          if (skin.deco === "lanterns") {
            return React.createElement(
              "div",
              { style: { position: "sticky", top: 0, height: 0, zIndex: 3, pointerEvents: "none" }, "aria-hidden": "true" },
              React.createElement("span", { className: "lc-sway", style: { position: "absolute", top: -4, right: 18, fontSize: 26, transformOrigin: "top center", filter: "drop-shadow(0 2px 6px rgba(255,120,0,0.45))" } }, "🏮"),
              React.createElement("span", { className: "lc-sway", style: { position: "absolute", top: -2, right: 64, fontSize: 18, transformOrigin: "top center", animationDelay: "-1.2s", opacity: 0.9, filter: "drop-shadow(0 2px 5px rgba(255,120,0,0.4))" } }, "🏮"),
            );
          }
          if (skin.deco === "moon") {
            return React.createElement(
              "div",
              { style: { position: "sticky", top: 0, height: 0, zIndex: 3, pointerEvents: "none" }, "aria-hidden": "true" },
              React.createElement("span", {
                style: {
                  position: "absolute", top: 10, right: 22, width: 34, height: 34, borderRadius: "50%",
                  background: "radial-gradient(circle at 35% 35%, #fff6d8 0%, #ffe9a8 55%, #f5d67c 100%)",
                  boxShadow: "0 0 22px 6px rgba(255,230,150,0.4)",
                },
              }),
              React.createElement("span", { style: { position: "absolute", top: 16, right: 88, width: 3, height: 3, borderRadius: "50%", background: "rgba(255,255,255,0.9)" } }),
              React.createElement("span", { style: { position: "absolute", top: 34, right: 120, width: 2, height: 2, borderRadius: "50%", background: "rgba(255,255,255,0.7)" } }),
              React.createElement("span", { style: { position: "absolute", top: 8, right: 150, width: 2, height: 2, borderRadius: "50%", background: "rgba(255,255,255,0.6)" } }),
            );
          }
          return null;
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
                    ? offRed
                    : "var(--dsw-alias-label-primary)";
              const capColor =
                c.kind === "festival"
                  ? offRed
                  : c.kind === "term"
                    ? accent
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
                    boxShadow: isSel ? "inset 0 0 0 1.5px " + accent : "none",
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
                      background: isToday ? accent : "transparent",
                      borderRadius: 99, minWidth: 20, textAlign: "center", padding: "0 3px",
                    },
                  },
                  cell.d,
                ),
                React.createElement("span", { style: { ...S.caption, color: capColor } }, c.text),
                info.off
                  ? React.createElement(
                      "span",
                      { style: { ...S.badge, background: offRed, color: "rgba(0,0,0,0.75)" } },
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
                  background: isCurrent ? accent : "transparent",
                  boxShadow: !isCurrent && isSelMonth ? "inset 0 0 0 1.5px " + accent : "none",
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
                  background: isCurrent ? accent : "transparent",
                  boxShadow: !isCurrent && isSelYear ? "inset 0 0 0 1.5px " + accent : "none",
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
              {
                ref: panelRef,
                style: {
                  ...S.panel,
                  // Only the backdrop is swapped — never `position`: the
                  // panel must stay fixed, and an in-flow fallback here once
                  // broke the whole layout whenever a seasonal skin applied.
                  ...(skin.bg ? { background: skin.bg } : {}),
                },
                role: "dialog", "aria-label": t("ariaPanel"),
              },
              renderDeco(),
              React.createElement(
                "div",
                { style: S.head },
                React.createElement(
                  "div",
                  { style: S.headDate },
                  t("fullDate", { year: sel.y, month: sel.m, day: sel.d, weekday: selWeekdayChar }),
                ),
                React.createElement("div", { style: { ...S.headLunar, color: textSoft } }, headLunarParts.join(" · ")),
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
                        React.createElement("span", { style: { ...S.footCount, color: accent } }, countdownText(p)),
                      ),
                    ),
                  )
                : null,
              React.createElement(
                "div",
                { style: S.quote },
                React.createElement(
                  "div",
                  { style: S.quoteTop },
                  React.createElement("div", { style: S.footTitle }, t("quoteLabel")),
                  React.createElement(
                    "button",
                    {
                      type: "button", style: S.quoteBtn, className: "lc-nav-btn",
                      "aria-label": t("quoteShuffle"),
                      onClick: () => setQuoteOffset((v) => v + 1),
                    },
                    "↻ " + t("quoteShuffle"),
                  ),
                ),
                React.createElement("div", { key: "q" + quoteIndex, className: "lc-quote-in", style: { ...S.quoteText, color: textSoft } }, quoteText),
                React.createElement("div", { style: S.quoteSrc }, "—— " + quoteSrc),
              ),
              React.createElement(
                "div",
                {
                  key: "skinrow",
                  style: {
                    display: "flex", alignItems: "center", gap: 5,
                    padding: "7px 16px 10px", position: "relative", flexWrap: "wrap",
                    borderTop: "1px solid var(--dsw-alias-border-l1)",
                  },
                },
                React.createElement(
                  "span",
                  { style: { fontSize: 11, color: skin.textSoft || "var(--dsw-alias-label-tertiary)", marginRight: 2 } },
                  t("skinLabel"),
                ),
                SKIN_ORDER.map((key) => {
                  const dotColor = key === "auto" ? null : SKINS[key].dot;
                  const isZh = t("today") === "今天";
                  const text = key === "auto"
                    ? t("skin.auto") +
                      (skinPref === "auto" && skinKey !== "classic"
                        ? "·" + (isZh ? SKINS[skinKey].labelZh : SKINS[skinKey].labelEn)
                        : "")
                    : isZh ? SKINS[key].labelZh : SKINS[key].labelEn;
                  return React.createElement(
                    "button",
                    {
                      key: "sk" + key, type: "button",
                      "aria-label": text,
                      title: key === "auto" ? t("skinAutoHint") : text,
                      className: "lc-nav-btn",
                      onClick: () => chooseSkin(key),
                      style: {
                        appearance: "none", border: 0, cursor: "pointer", font: "inherit",
                        fontSize: 10.5, borderRadius: 99, padding: "2px 7px",
                        display: "flex", alignItems: "center", gap: 4,
                        background: skinPref === key ? "rgba(128,128,128,0.28)" : "transparent",
                        boxShadow: skinPref === key ? "inset 0 0 0 1px rgba(128,128,128,0.4)" : "none",
                        color: skin.textSoft || "var(--dsw-alias-label-secondary)",
                      },
                    },
                    dotColor
                      ? React.createElement("span", {
                          style: { width: 8, height: 8, borderRadius: "50%", background: dotColor, flexShrink: 0 },
                        })
                      : null,
                    text,
                  );
                }),
              ),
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
                ".lc-in-fade{animation:lcFadeIn 0.15s ease-out}" +
                ".lc-quote-in{animation:lcFadeIn 0.25s ease-out}" +
                "@keyframes lcSnow{0%{transform:translateY(-10px) translateX(0)}100%{transform:translateY(560px) translateX(var(--lc-drift,20px))}}" +
                ".lc-snow{animation:lcSnow linear infinite}" +
                "@keyframes lcSway{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}" +
                ".lc-sway{animation:lcSway 3.4s ease-in-out infinite}",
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
