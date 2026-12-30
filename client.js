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
        xmasPaletteLabel: "圣诞配色",
        xmasSweepHint: "滑扫积雪",
        offBadge: "{name}假期",
        workBadge: "调休补班",
        settingsBtn: "外观与显示",
        showSeconds: "显示秒数",
        compactClock: "极简模式",
        dragHint: "可拖至四角吸附",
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
        xmasPaletteLabel: "Palette",
        xmasSweepHint: "Swipe snow",
        offBadge: "{name}",
        workBadge: "Workday",
        settingsBtn: "Appearance & display",
        showSeconds: "Seconds",
        compactClock: "Minimal",
        dragHint: "Drag to any corner",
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
        ["知及之，仁不能守之，虽得之，必失之。", "《论语·卫灵公》"],
        ["人能弘道，非道弘人。", "《论语·卫灵公》"],
        ["众恶之，必察焉；众好之，必察焉。", "《论语·卫灵公》"],
        ["毋意，毋必，毋固，毋我。", "《论语·子罕》"],
        ["春听鸟声，夏听蝉声，秋听虫声，冬听雪声。", "张潮《幽梦影》"],
        ["藏巧于拙，用晦而明，寓清于浊，以屈为伸。", "张潮《幽梦影》"],
        ["少年读书，如隙中窥月；中年读书，如庭中望月；老年读书，如台上玩月。", "张潮《幽梦影》"],
        ["能闲世人之所忙者，方能忙世人之所闲。", "张潮《幽梦影》"],
        ["情必近于痴而始真，才必兼乎趣而始化。", "张潮《幽梦影》"],
        ["读经宜冬，其神专也；读史宜夏，其时久也；读诸子宜秋，其致别也。", "张潮《幽梦影》"],
        ["花不可以无蝶，山不可以无泉，石不可以无苔，水不可以无藻。", "张潮《幽梦影》"],
        ["善读书者，无之而非书：山水亦书也，棋酒亦书也，花月亦书也。", "张潮《幽梦影》"],
        ["镜中花，水中月，画中诗，梦中人，皆可望而不可即。", "张潮《幽梦影》"],
        ["文章是案头之山水，山水是地上之文章。", "张潮《幽梦影》"],
        ["赏花宜对佳人，醉月宜对韵人，映雪宜对高人。", "张潮《幽梦影》"],
        ["天下有一人知己，可以不恨。", "张潮《幽梦影》"],
        ["宠辱不惊，闲看庭前花开花落；去留无意，漫随天外云卷云舒。", "洪应明《菜根谭》"],
        ["风来疏竹，风过而竹不留声；雁渡寒潭，雁去而潭不留影。", "洪应明《菜根谭》"],
        ["径路窄处，留一步与人行；滋味浓的，减三分让人尝。", "洪应明《菜根谭》"],
        ["伏久者飞必高，开先者谢独早。", "洪应明《菜根谭》"],
        ["疾风怒雨，禽鸟戚戚；霁日光风，草木欣欣。", "洪应明《菜根谭》"],
        ["静中静非真静，动处静得来，才是性天之真境。", "洪应明《菜根谭》"],
        ["事来而心始现，事去而心随空。", "洪应明《菜根谭》"],
        ["耳中常闻逆耳之言，心中常有拂心之事，才是进德修行的砥石。", "洪应明《菜根谭》"],
        ["性躁心粗者，一事无成；心和气平者，百福自集。", "洪应明《菜根谭》"],
        ["交友须带三分侠气，做人要存一点素心。", "洪应明《菜根谭》"],
        ["花看半开，酒饮微醺，此中大有佳趣。", "洪应明《菜根谭》"],
        ["世人只缘认得我字太真，故多种种嗜好，种种烦恼。", "洪应明《菜根谭》"],
        ["地低成海，人低成王。", "洪应明《菜根谭》"],
        ["山林是胜地，一营恋便成市朝；书画是雅事，一贪痴便成商贾。", "洪应明《菜根谭》"],
        ["人心有一部真文章，都被残编断简封锢了。", "洪应明《菜根谭》"],
        ["云白山青，川行石立，花迎鸟笑，谷答樵讴，万象皆春。", "洪应明《菜根谭》"],
        ["人有一字不识，而多诗意；一偈不参，而多禅意。", "陈继儒《小窗幽记》"],
        ["闭门阅佛书，开门接佳客，出门寻山水，此人生三乐。", "陈继儒《小窗幽记》"],
        ["忙处不乱性，须闲处心神养得清。", "陈继儒《小窗幽记》"],
        ["死处不动心，须生处事物看得破。", "陈继儒《小窗幽记》"],
        ["水唯能下方成海，山不矜高自及天。", "陈继儒《小窗幽记》"],
        ["月到天心处，风来水面时，一般清意味，料得少人知。", "陈继儒《小窗幽记》"],
        ["有才而性缓，定属大才；有智而气和，斯为大智。", "陈继儒《小窗幽记》"],
        ["世事如棋，让一着不为亏我；心田似海，纳百川方见容人。", "陈继儒《小窗幽记》"],
        ["静坐常思己过，闲谈莫论人非。", "陈继儒《小窗幽记》"],
        ["心无物欲，即是秋空霁海；坐有琴书，便成石室丹丘。", "陈继儒《小窗幽记》"],
        ["百善孝为先，万恶淫为源；常存仁孝心，则天下凡不可为者皆不忍为。", "王永彬《围炉夜话》"],
        ["无事如有事，时提防，才可以弥意外之变。", "王永彬《围炉夜话》"],
        ["有事如无事，时镇定，才可以消局中之危。", "王永彬《围炉夜话》"],
        ["观人之法，须先观其所不欲为，次观其所不敢为。", "王永彬《围炉夜话》"],
        ["人不可有傲态，不可无傲骨。", "王永彬《围炉夜话》"],
        ["知足则乐，务贪必忧。", "王永彬《围炉夜话》"],
        ["破山中贼易，破心中贼难。", "王阳明《传习录》"],
        ["你未看此花时，此花与汝心同归于寂；你来看此花时，则此花颜色一时明白起来。", "王阳明《传习录》"],
        ["人须在事上磨，方立得住，方能静亦定，动亦定。", "王阳明《传习录》"],
        ["知是行之始，行是知之成。", "王阳明《传习录》"],
        ["种树者必培其根，种德者必养其心。", "王阳明《传习录》"],
        ["持志如心痛，一心在痛上，岂有工夫说闲话，管闲事。", "王阳明《传习录》"],
        ["无善无恶心之体，有善有恶意之动，知善知恶是良知，为善去恶是格物。", "王阳明《传习录》"],
        ["人皆知有用之用，而莫知无用之用也。", "《庄子·人间世》"],
        ["虚室生白，吉祥止止。", "《庄子·人间世》"],
        ["至人之用心若镜，不将不迎，应而不藏，故能胜物而不伤。", "《庄子·应帝王》"],
        ["物物而不物于物，则胡可得而累邪！", "《庄子·山木》"],
        ["相濡以沫，不如相忘于江湖。", "《庄子·大宗师》"],
        ["夫大块载我以形，劳我以生，佚我以老，息我以死。", "《庄子·大宗师》"],
        ["独与天地精神往来，而不敖倪于万物。", "《庄子·天下》"],
        ["水之积也不厚，则其负大舟也无力。", "《庄子·逍遥游》"],
        ["夏虫不可以语于冰者，笃于时也。", "《庄子·秋水》"],
        ["鱼相造乎水，人相造乎道。", "《庄子·大宗师》"],
        ["巧者劳而知者忧，无能者无所求。", "《庄子·列御寇》"],
        ["大知闲闲，小知间间；大言炎炎，小言詹詹。", "《庄子·齐物论》"],
        ["泉涸，鱼相与处于陆，相呴以湿，相濡以沫。", "《庄子·大宗师》"],
        ["临渊羡鱼，不如退而结网。", "《淮南子·说林训》"],
        ["圣人不贵尺之璧，而重寸之阴，时难得而易失也。", "《淮南子·原道训》"],
        ["橘生淮南则为橘，生于淮北则为枳，叶徒相似，其实味不同。", "《晏子春秋》"],
        ["水静则平，平中准，大匠取法焉。", "《庄子·天道》"],
        ["心之精微，口不能言也；言之微妙，书不能文也。", "《淮南子·道应训》"],
        ["人莫鉴于流水，而鉴于止水，唯止能止众止。", "《庄子·德充符》"],
        ["不谋全局者，不足谋一域；不谋万世者，不足谋一时。", "陈澹然《寤言》"],
        ["流水不腐，户枢不蠹，动也。", "《吕氏春秋·尽数》"],
        ["察己则可以知人，察今则可以知古。", "《吕氏春秋·察今》"],
        ["甘瓜抱苦蒂，美枣生荆棘。", "《乐府诗集》"],
        ["君子之学也，入乎耳，箸乎心，布乎四体，形乎动静。", "《荀子·劝学》"],
        ["自知者不怨人，知命者不怨天；怨人者穷，怨天者无志。", "《荀子·荣辱》"],
        ["善学者尽其理，善行者究其难。", "《荀子·大略》"],
        ["疑今者察之古，不知来者视之往。", "《管子·形势》"],
        ["海不辞水，故能成其大；山不辞土石，故能成其高。", "《管子·形势解》"],
        ["操千曲而后晓声，观千剑而后识器。", "刘勰《文心雕龙》"],
        ["登山则情满于山，观海则意溢于海。", "刘勰《文心雕龙》"],
        ["言之无文，行而不远。", "《左传·襄公二十五年》"],
        ["居安思危，思则有备，有备无患。", "《左传·襄公十一年》"],
        ["太上立德，其次立功，其次立言，虽久不废，此之谓不朽。", "《左传·襄公二十四年》"],
        ["物极必反，器满则倾。", "《鹖冠子》"],
        ["无冥冥之志者，无昭昭之明；无惛惛之事者，无赫赫之功。", "《荀子·劝学》"],
        ["乘兴而行，兴尽而返，何必见戴？", "刘义庆《世说新语》"],
        ["从山阴道上行，山川自相映发，使人应接不暇。", "刘义庆《世说新语》"],
        ["小时了了，大未必佳。", "刘义庆《世说新语》"],
        ["人无癖不可与交，以其无深情也；人无痴不可与交，以其无真气也。", "张岱《陶庵梦忆》"],
        ["世间好物不坚牢，彩云易散琉璃脆。", "白居易《简简吟》"],
        ["布衣暖，菜根香，诗书滋味长。", "《格言联璧》"],
        ["事能知足心常惬，人到无求品自高。", "《格言联璧》"],
        ["古今之成大事业、大学问者，必经过三种之境界。", "王国维《人间词话》"],
        ["有我之境，以我观物，故物皆著我之色彩；无我之境，以物观物。", "王国维《人间词话》"],
        ["诗人对宇宙人生，须入乎其内，又须出乎其外。", "王国维《人间词话》"],
        ["行到水穷处，坐看云起时。", "王维《终南别业》"],
        ["松风吹解带，山月照弹琴。", "王维《酬张少府》"],
        ["晚年唯好静，万事不关心。", "王维《酬张少府》"],
        ["万物静观皆自得，四时佳兴与人同。", "程颢《秋日偶成》"],
        ["云淡风轻近午天，傍花随柳过前川。", "程颢《春日偶成》"],
        ["桃李春风一杯酒，江湖夜雨十年灯。", "黄庭坚《寄黄几复》"],
        ["小楼一夜听春雨，深巷明朝卖杏花。", "陆游《临安春雨初霁》"],
        ["客子光阴诗卷里，杏花消息雨声中。", "陈与义《怀天经智老》"],
        ["人生如逆旅，我亦是行人。", "苏轼《临江仙》"],
        ["长恨此身非我有，何时忘却营营。", "苏轼《临江仙》"],
        ["小舟从此逝，江海寄余生。", "苏轼《临江仙》"],
        ["人间有味是清欢。", "苏轼《浣溪沙》"],
        ["谁道人生无再少？门前流水尚能西！", "苏轼《浣溪沙》"],
        ["此心安处是吾乡。", "苏轼《定风波》"],
        ["纵浪大化中，不喜亦不惧。", "陶渊明《形影神》"],
        ["既耕亦已种，时还读我书。", "陶渊明《读山海经》"],
        ["此中有真意，欲辨已忘言。", "陶渊明《饮酒》"],
        ["人生到处知何似，应似飞鸿踏雪泥。", "苏轼《和子由渑池怀旧》"],
        ["欲买桂花同载酒，终不似，少年游。", "刘过《唐多令》"],
        ["二十四桥仍在，波心荡，冷月无声。", "姜夔《扬州慢》"],
        ["赌书消得泼茶香，当时只道是寻常。", "纳兰性德《浣溪沙》"],
        ["山一程，水一程，身向榆关那畔行，夜深千帐灯。", "纳兰性德《长相思》"],
        ["绿蚁新醅酒，红泥小火炉。晚来天欲雪，能饮一杯无？", "白居易《问刘十九》"],
        ["蜗牛角上争何事，石火光中寄此身。", "白居易《对酒》"],
        ["无论海角与天涯，大抵心安即是家。", "白居易《种桃杏》"],
        ["水流心不竞，云在意俱迟。", "杜甫《江亭》"],
        ["春潮带雨晚来急，野渡无人舟自横。", "韦应物《滁州西涧》"],
        ["我见青山多妩媚，料青山见我应如是。", "辛弃疾《贺新郎》"],
        ["一定要爱着点什么，恰似草木对光阴的钟情。", "汪曾祺《人间草木》"],
        ["如果你来访我，我不在，请和我门外的花坐一会儿。", "汪曾祺《人间草木》"],
        ["人总要待在一种什么东西里，沉溺其中。", "汪曾祺《受戒》"],
        ["不乱于心，不困于情。不畏将来，不念过往。如此，安好。", "丰子恺《不宠无惊过一生》"],
        ["既然无处可逃，不如喜悦；既然没有净土，不如静心。", "丰子恺《豁然开朗》"],
        ["你若爱，生活哪里都可爱；你若恨，生活哪里都可恨。", "丰子恺《缘缘堂随笔》"],
        ["凡事顺其自然，遇事处之泰然，得意之时淡然，失意之时坦然。", "丰子恺《缘缘堂随笔》"],
        ["我行过许多地方的桥，看过许多次数的云，喝过许多种类的酒。", "沈从文《湘行散记》"],
        ["凡事都有偶然的凑巧，结果却又如宿命的必然。", "沈从文《边城》"],
        ["在青山绿水之间，我想牵着你的手，走过这座桥。", "沈从文《边城》"],
        ["把忍受变成享受，是精神对于物质的最大胜利。", "钱锺书《围城》"],
        ["天下就没有偶然，那不过是化了妆的、戴了面具的必然。", "钱锺书《围城》"],
        ["不受教育的人，因为不识字，上人的当；受教育的人，因为识了字，上印刷品的当。", "钱锺书《围城》"],
        ["洗一个澡，看一朵花，吃一顿饭，假使你觉得快活，并非全因为澡洗得干净，而是因为你心上没有挂碍。", "钱锺书《写在人生边上》"],
        ["世界是自己的，与他人毫无关系。", "杨绛《一百岁感言》"],
        ["我们曾如此渴望命运的波澜，到最后才发现，人生最曼妙的风景，竟是内心的淡定与从容。", "杨绛《一百岁感言》"],
        ["人间不会有单纯的快乐，快乐总夹杂着烦恼和忧虑。", "杨绛《我们仨》"],
        ["死是一件不必急于求成的事，死是一个必然会降临的节日。", "史铁生《我与地坛》"],
        ["太阳，它每时每刻都是夕阳也都是旭日。", "史铁生《我与地坛》"],
        ["且视他人之疑目如盏盏鬼火，大胆去走你的夜路。", "史铁生《病隙碎笔》"],
        ["其实每时每刻我们都是幸运的，因为任何灾难的前面都可能再加一个“更”字。", "史铁生《病隙碎笔》"],
        ["心魂的自由，不在于身处何地，而在于看世界的角度。", "史铁生《病隙碎笔》"],
        ["有一分热，发一分光，就令萤火一般，也可以在黑暗里发一点光，不必等候炬火。", "鲁迅《热风》"],
        ["世上本没有路，走的人多了，也便成了路。", "鲁迅《故乡》"],
        ["无穷的远方，无数的人们，都和我有关。", "鲁迅《且介亭杂文末编》"],
        ["真正的猛士，敢于直面惨淡的人生，敢于正视淋漓的鲜血。", "鲁迅《记念刘和珍君》"],
        ["慢慢走，欣赏啊！", "朱光潜《谈美》"],
        ["阿尔卑斯山谷中有一条大汽车路，两旁景物极美，路上插着一个标语牌劝告游人说：“慢慢走，欣赏啊！”", "朱光潜《谈美》"],
        ["世间最上乘的享受，是闲暇；有闲暇，才能读书，才能交友，才能欣赏山水。", "林语堂《生活的艺术》"],
        ["人生不过如此，且行且珍惜；自己永远是自己的主角，不要总在别人的戏剧里充当着配角。", "林语堂《人生不过如此》"],
        ["孤独这两个字拆开来看，有孩童，有瓜果，有小犬，有蝴蝶，足以撑起一个盛夏傍晚间的巷子口。", "林语堂《京华烟云》"],
        ["一个人在家的时候，最好能有一点闲情，读几页闲书，喝一杯淡茶。", "梁实秋《雅舍小品》"],
        ["时间即生命，没有人不爱惜他的生命，但很少人珍视他的时间。", "梁实秋《雅舍小品》"],
        ["中年的妙趣，在于相当的认识人生，认识自己，从而做自己所能做的事，享受自己所能享受的生活。", "梁实秋《雅舍小品》"],
        ["怕什么真理无穷，进一寸有一寸的欢喜。", "胡适《胡适文存》"],
        ["大胆的假设，小心的求证。", "胡适《胡适文存》"],
        ["凡职业都是有趣味的，只要你肯继续做下去，趣味自然会发生。", "梁启超《敬业与乐业》"],
        ["人必真有爱国心，然后可以用大事；人必真有独立心，然后可以成大器。", "梁启超《饮冰室合集》"],
        ["生活不是我们活过的日子，而是我们记住的日子。", "老舍《四世同堂》"],
        ["真正的美，是不动声色的从容。", "朱自清《背影》"],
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
         otherwise. Each themed skin defines a complete high-contrast palette
         independent of the host light/dark mode; classic leaves them null to
         inherit DSH theme tokens cleanly. */
      const SKINS = {
        classic: {
          labelZh: "经典", labelEn: "Classic", dot: "#4c6ef5",
          accent: null, accentFg: null, accentSoft: null, accentGlow: null,
          offRed: null, badgeBg: null, badgeFg: null, workBg: null, workFg: null,
          bg: null, triggerBg: null, surfaceBg: null, hoverBg: null,
          divider: null, panelBorder: null, shadow: null,
          textMain: null, textSoft: null, textMuted: null, deco: null,
        },
        christmas: {
          labelZh: "圣诞", labelEn: "Christmas", dot: "#4dabf7",
          accent: "#74c0fc", accentFg: "#0c1d38",
          accentSoft: "rgba(116, 192, 252, 0.20)", accentGlow: "rgba(116, 192, 252, 0.36)",
          offRed: "#ff8787", badgeBg: "#d63939", badgeFg: "#ffffff",
          workBg: "#ffd43b", workFg: "#1a1200",
          bg: "radial-gradient(120% 72% at 88% 0%, rgba(255, 226, 148, 0.16) 0%, transparent 52%), linear-gradient(170deg, #0d1d38 0%, #13294b 56%, #091529 100%)",
          triggerBg: "linear-gradient(135deg, #102444 0%, #183460 100%)",
          surfaceBg: "rgba(255, 255, 255, 0.065)", hoverBg: "rgba(186, 216, 255, 0.12)",
          divider: "rgba(186, 216, 255, 0.13)", panelBorder: "rgba(160, 206, 255, 0.26)",
          shadow: "0 18px 46px rgba(0, 6, 20, 0.52), 0 0 0 1px rgba(160, 206, 255, 0.26), inset 0 1px 0 rgba(255, 255, 255, 0.16)",
          textMain: "#f0f6ff", textSoft: "#b8d0f2", textMuted: "rgba(184, 208, 242, 0.65)",
          deco: "snow",
        },
        spring: {
          labelZh: "春节", labelEn: "Spring Festival", dot: "#c92a2a",
          accent: "#f5b942", accentFg: "#3b0a0d",
          accentSoft: "rgba(245, 185, 66, 0.20)", accentGlow: "rgba(245, 185, 66, 0.36)",
          offRed: "#ffd866", badgeBg: "#f5b942", badgeFg: "#3b0a0d",
          workBg: "rgba(255, 240, 220, 0.22)", workFg: "#fff6ec",
          bg: "radial-gradient(110% 70% at 86% 0%, rgba(255, 212, 59, 0.22) 0%, transparent 56%), linear-gradient(170deg, #5a0e12 0%, #7d181c 56%, #490a0e 100%)",
          triggerBg: "linear-gradient(135deg, #651115 0%, #8a1d21 100%)",
          surfaceBg: "rgba(0, 0, 0, 0.18)", hoverBg: "rgba(255, 224, 165, 0.13)",
          divider: "rgba(255, 216, 150, 0.15)", panelBorder: "rgba(245, 185, 66, 0.28)",
          shadow: "0 18px 46px rgba(24, 0, 2, 0.54), 0 0 0 1px rgba(245, 185, 66, 0.28), inset 0 1px 0 rgba(255, 224, 170, 0.18)",
          textMain: "#fff5eb", textSoft: "#f3d1b6", textMuted: "rgba(243, 209, 182, 0.64)",
          deco: "lanterns",
        },
        midautumn: {
          labelZh: "中秋", labelEn: "Mid-Autumn", dot: "#1971c2",
          accent: "#f7cf52", accentFg: "#0f1e36",
          accentSoft: "rgba(247, 207, 82, 0.19)", accentGlow: "rgba(247, 207, 82, 0.36)",
          offRed: "#ff9b9b", badgeBg: "#d63e3e", badgeFg: "#ffffff",
          workBg: "#f59f00", workFg: "#1a1200",
          bg: "radial-gradient(110% 72% at 86% 4%, rgba(255, 226, 130, 0.20) 0%, transparent 52%), linear-gradient(170deg, #09172e 0%, #102a52 55%, #071224 100%)",
          triggerBg: "linear-gradient(135deg, #0c203e 0%, #163666 100%)",
          surfaceBg: "rgba(255, 255, 255, 0.06)", hoverBg: "rgba(180, 212, 255, 0.11)",
          divider: "rgba(180, 212, 255, 0.12)", panelBorder: "rgba(247, 207, 82, 0.24)",
          shadow: "0 18px 46px rgba(0, 6, 18, 0.54), 0 0 0 1px rgba(247, 207, 82, 0.24), inset 0 1px 0 rgba(255, 240, 195, 0.14)",
          textMain: "#f0f5fc", textSoft: "#b5cbe6", textMuted: "rgba(181, 203, 230, 0.62)",
          deco: "moon",
        },
        national: {
          labelZh: "国庆", labelEn: "National Day", dot: "#e03131",
          accent: "#ffd43b", accentFg: "#3d0c0e",
          accentSoft: "rgba(255, 212, 59, 0.20)", accentGlow: "rgba(255, 212, 59, 0.36)",
          offRed: "#ffe066", badgeBg: "#ffd43b", badgeFg: "#3d0c0e",
          workBg: "rgba(255, 240, 220, 0.22)", workFg: "#fff6ec",
          bg: "radial-gradient(120% 72% at 86% 0%, rgba(255, 212, 59, 0.20) 0%, transparent 55%), linear-gradient(170deg, #6d1418 0%, #921f23 54%, #570e12 100%)",
          triggerBg: "linear-gradient(135deg, #75161a 0%, #9b2226 100%)",
          surfaceBg: "rgba(0, 0, 0, 0.16)", hoverBg: "rgba(255, 224, 150, 0.13)",
          divider: "rgba(255, 224, 150, 0.16)", panelBorder: "rgba(255, 212, 59, 0.28)",
          shadow: "0 18px 46px rgba(24, 0, 2, 0.52), 0 0 0 1px rgba(255, 212, 59, 0.28), inset 0 1px 0 rgba(255, 225, 170, 0.16)",
          textMain: "#fff6ee", textSoft: "#f5d4bc", textMuted: "rgba(245, 212, 188, 0.64)",
          deco: "stars",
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

      // Alternate color palettes for the Christmas skin: snowy midnight blue
      // (default), velvety ruby & gold, airy light frost, and classic pine.
      const XMAS_PALETTES = {
        night: {
          labelZh: "冰夜", labelEn: "Night", dot: "#4dabf7", isLight: false,
          accent: "#74c0fc", accentFg: "#0c1d38",
          accentSoft: "rgba(116, 192, 252, 0.20)", accentGlow: "rgba(116, 192, 252, 0.36)",
          offRed: "#ff8787", badgeBg: "#d63939", badgeFg: "#ffffff",
          workBg: "#ffd43b", workFg: "#1a1200",
          bg: "radial-gradient(120% 72% at 88% 0%, rgba(255, 226, 148, 0.16) 0%, transparent 52%), linear-gradient(170deg, #0d1d38 0%, #13294b 56%, #091529 100%)",
          triggerBg: "linear-gradient(135deg, #102444 0%, #183460 100%)",
          surfaceBg: "rgba(255, 255, 255, 0.065)", hoverBg: "rgba(186, 216, 255, 0.12)",
          divider: "rgba(186, 216, 255, 0.13)", panelBorder: "rgba(160, 206, 255, 0.26)",
          shadow: "0 18px 46px rgba(0, 6, 20, 0.52), 0 0 0 1px rgba(160, 206, 255, 0.26), inset 0 1px 0 rgba(255, 255, 255, 0.16)",
          textMain: "#f0f6ff", textSoft: "#b8d0f2", textMuted: "rgba(184, 208, 242, 0.65)",
          snowBody: "rgba(242, 248, 255, 0.94)", snowShadow: "rgba(155, 195, 240, 0.42)",
          snowCrest: "rgba(255, 255, 255, 0.98)", flakeRgb: "238,246,255", treeRim: "rgba(235,246,255,0.88)",
          iconStroke: "#e8f3ff",
        },
        ruby: {
          labelZh: "绯红", labelEn: "Ruby", dot: "#c92a2a", isLight: false,
          accent: "#f5c451", accentFg: "#3a0a11",
          accentSoft: "rgba(245, 196, 81, 0.20)", accentGlow: "rgba(245, 196, 81, 0.34)",
          offRed: "#ffe08a", badgeBg: "#f5c451", badgeFg: "#3a0a11",
          workBg: "#ffe8cc", workFg: "#3a0a11",
          bg: "radial-gradient(120% 72% at 88% 0%, rgba(255, 214, 128, 0.20) 0%, transparent 54%), linear-gradient(170deg, #52101a 0%, #6e1824 55%, #410b13 100%)",
          triggerBg: "linear-gradient(135deg, #5d131e 0%, #7f1e2c 100%)",
          surfaceBg: "rgba(0, 0, 0, 0.16)", hoverBg: "rgba(255, 224, 180, 0.12)",
          divider: "rgba(255, 224, 180, 0.16)", panelBorder: "rgba(245, 196, 81, 0.28)",
          shadow: "0 18px 46px rgba(24, 2, 6, 0.54), 0 0 0 1px rgba(245, 196, 81, 0.28), inset 0 1px 0 rgba(255, 232, 190, 0.18)",
          textMain: "#fff6f0", textSoft: "#f2ccd0", textMuted: "rgba(242, 204, 208, 0.68)",
          snowBody: "rgba(255, 250, 246, 0.94)", snowShadow: "rgba(232, 196, 196, 0.40)",
          snowCrest: "rgba(255, 255, 255, 0.98)", flakeRgb: "255,248,242", treeRim: "rgba(255,248,242,0.88)",
          iconStroke: "#fff6f0",
        },
        frost: {
          labelZh: "霜雪", labelEn: "Frost", dot: "#cfe4fa", isLight: true,
          accent: "#1864ab", accentFg: "#ffffff",
          accentSoft: "rgba(24, 100, 171, 0.12)", accentGlow: "rgba(24, 100, 171, 0.24)",
          offRed: "#c92a2a", badgeBg: "#c92a2a", badgeFg: "#ffffff",
          workBg: "#b45309", workFg: "#ffffff",
          bg: "radial-gradient(120% 72% at 88% 0%, rgba(255, 255, 255, 0.92) 0%, transparent 56%), linear-gradient(170deg, #e8f2fc 0%, #f4f9ff 56%, #ddeaf7 100%)",
          triggerBg: "linear-gradient(135deg, #eef5fd 0%, #dfecf9 100%)",
          surfaceBg: "rgba(255, 255, 255, 0.62)", hoverBg: "rgba(26, 43, 66, 0.06)",
          divider: "rgba(26, 43, 66, 0.11)", panelBorder: "rgba(120, 160, 204, 0.34)",
          shadow: "0 16px 42px rgba(20, 44, 78, 0.18), 0 0 0 1px rgba(120, 160, 204, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
          textMain: "#1a2b42", textSoft: "#435c7d", textMuted: "rgba(52, 78, 110, 0.72)",
          snowBody: "rgba(255, 255, 255, 0.96)", snowShadow: "rgba(148, 190, 232, 0.56)",
          snowCrest: "rgba(255, 255, 255, 1)", flakeRgb: "130,175,222", treeRim: "rgba(182,212,240,0.92)",
          iconStroke: "#1864ab",
        },
        pine: {
          labelZh: "松针", labelEn: "Pine", dot: "#2f9e44", isLight: false,
          accent: "#52cf72", accentFg: "#0a2217",
          accentSoft: "rgba(82, 207, 114, 0.20)", accentGlow: "rgba(82, 207, 114, 0.34)",
          offRed: "#ff8787", badgeBg: "#d63939", badgeFg: "#ffffff",
          workBg: "#f59f00", workFg: "#1a1200",
          bg: "radial-gradient(120% 75% at 88% 0%, rgba(255, 224, 130, 0.14) 0%, transparent 54%), linear-gradient(170deg, #0f2920 0%, #15382b 55%, #0c2119 100%)",
          triggerBg: "linear-gradient(135deg, #123125 0%, #1a4435 100%)",
          surfaceBg: "rgba(255, 255, 255, 0.06)", hoverBg: "rgba(255, 255, 255, 0.11)",
          divider: "rgba(200, 235, 215, 0.11)", panelBorder: "rgba(150, 218, 178, 0.24)",
          shadow: "0 18px 46px rgba(0, 0, 0, 0.48), 0 0 0 1px rgba(150, 218, 178, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
          textMain: "#f2f8f4", textSoft: "#bdd8c9", textMuted: "rgba(189, 216, 201, 0.64)",
          snowBody: "rgba(242, 250, 246, 0.94)", snowShadow: "rgba(155, 205, 182, 0.42)",
          snowCrest: "rgba(255, 255, 255, 0.98)", flakeRgb: "235,248,242", treeRim: "rgba(240,250,246,0.86)",
          iconStroke: "#eef8f2",
        },
      };
      const XMAS_PALETTE_ORDER = ["night", "ruby", "frost", "pine"];
      const XMAS_STORAGE_KEY = "dsh-lunar-clock:xmasPalette";
      function readXmasPalette() {
        try {
          const v = localStorage.getItem(XMAS_STORAGE_KEY);
          return v && XMAS_PALETTES[v] ? v : "night";
        } catch (e) {
          return "night";
        }
      }
      const CORNER_STORAGE_KEY = "dsh-lunar-clock:corner";
      function readCornerPref() {
        try {
          const v = localStorage.getItem(CORNER_STORAGE_KEY);
          return v === "br" || v === "bl" || v === "tr" || v === "tl" ? v : "br";
        } catch (e) {
          return "br";
        }
      }
      const CLOCK_FMT_KEY = "dsh-lunar-clock:clockFmt";
      function readClockFmt() {
        try {
          const raw = localStorage.getItem(CLOCK_FMT_KEY);
          if (!raw) return { seconds: false, compact: false };
          const p = JSON.parse(raw);
          return { seconds: Boolean(p.seconds), compact: Boolean(p.compact) };
        } catch (e) {
          return { seconds: false, compact: false };
        }
      }
      const GOLD_FLAKES = snowflakes(14);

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
          display: "flex", alignItems: "center", gap: 9,
          padding: "6px 14px 6px 11px", border: "none", borderRadius: 999, cursor: "pointer",
          backdropFilter: "blur(16px) saturate(1.4)",
          WebkitBackdropFilter: "blur(16px) saturate(1.4)",
          fontFamily: "inherit", userSelect: "none", WebkitUserSelect: "none",
          transition: "transform 0.16s cubic-bezier(0.22,1,0.36,1), box-shadow 0.16s ease, background 0.2s ease",
        },
        triggerIcon: {
          width: 24, height: 24, borderRadius: "50%",
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        },
        triggerCol: { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 0.5 },
        triggerTime: { fontSize: 14, fontWeight: 700, lineHeight: "17px", letterSpacing: 0.2, fontVariantNumeric: "tabular-nums" },
        triggerDate: { fontSize: 10, lineHeight: "13px", whiteSpace: "nowrap" },
        panel: {
          position: "fixed", right: 16, bottom: 78, zIndex: 111, width: 344,
          maxWidth: "calc(100vw - 32px)", boxSizing: "border-box",
          maxHeight: "calc(100vh - 96px)", overflow: "hidden",
          display: "flex", flexDirection: "column",
          borderRadius: 18,
          backdropFilter: "blur(20px) saturate(1.3)",
          WebkitBackdropFilter: "blur(20px) saturate(1.3)",
          fontFamily: "inherit",
          userSelect: "none", WebkitUserSelect: "none",
          transformOrigin: "bottom right",
        },
        panelScroll: {
          position: "relative", zIndex: 2, flex: 1, minHeight: 0,
          overflowX: "hidden", overflowY: "auto",
        },
        head: { padding: "13px 16px 10px" },
        headTopRow: { display: "flex", alignItems: "center", gap: 8 },
        headDate: { fontSize: 16, fontWeight: 700, lineHeight: "22px", letterSpacing: -0.2, fontVariantNumeric: "tabular-nums" },
        headWeekPill: {
          fontSize: 10.5, fontWeight: 600, lineHeight: "16px", padding: "1px 7px",
          borderRadius: 999, flexShrink: 0,
        },
        headSubRow: { display: "flex", alignItems: "center", flexWrap: "wrap", gap: 6, marginTop: 4 },
        headLunar: { fontSize: 12, lineHeight: "16px" },
        headTermPill: {
          fontSize: 10, fontWeight: 600, lineHeight: "15px", padding: "0 6px", borderRadius: 999,
        },
        nav: { display: "flex", alignItems: "center", padding: "8px 12px 4px", gap: 4 },
        navTitle: {
          flex: 1, display: "flex", alignItems: "center", gap: 4,
          fontSize: 13.5, fontWeight: 700, padding: "4px 6px",
          fontVariantNumeric: "tabular-nums", textAlign: "left",
        },
        navBtn: {
          border: "none", background: "transparent",
          cursor: "pointer", fontSize: 12, borderRadius: 8, padding: "4px 8px", fontFamily: "inherit",
          transition: "background 0.14s ease, color 0.14s ease, transform 0.1s ease",
        },
        navTodayBtn: {
          fontSize: 11, fontWeight: 600, padding: "3px 9px", borderRadius: 999,
        },
        navArrowBtn: {
          width: 26, height: 26, padding: 0,
          display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 8,
        },
        grid: { display: "grid", gridTemplateColumns: "repeat(7, 1fr)", padding: "2px 10px 4px" },
        wkHead: { fontSize: 10.5, fontWeight: 600, textAlign: "center", padding: "3px 0 4px" },
        gridViewport: { overflow: "hidden", height: 240, position: "relative", marginBottom: 4 },
        gridLayer: { position: "absolute", left: 10, right: 10, top: 0, bottom: 0 },
        pickGrid: {
          display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gridAutoRows: "54px",
          height: "100%", gap: 6, alignContent: "center",
        },
        pickCell: {
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 13, fontWeight: 500, borderRadius: 10, fontVariantNumeric: "tabular-nums",
          transition: "background 0.14s ease, box-shadow 0.14s ease, transform 0.1s ease",
        },
        cell: {
          position: "relative", display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", height: 40, padding: "1px 0", borderRadius: 9,
          transition: "background 0.13s ease, box-shadow 0.13s ease, opacity 0.15s ease",
        },
        dayNum: {
          fontSize: 13, lineHeight: "20px", minWidth: 22, height: 20,
          textAlign: "center", borderRadius: 999, padding: "0 3px",
          fontVariantNumeric: "tabular-nums", transition: "transform 0.14s ease",
        },
        caption: { fontSize: 9, lineHeight: "11px", whiteSpace: "nowrap", marginTop: 1, letterSpacing: -0.1 },
        badge: {
          position: "absolute", top: 2, right: 2, fontSize: 8, fontWeight: 700,
          lineHeight: "12px", padding: "0 3px", borderRadius: 4,
        },
        footCard: { margin: "4px 12px 0", padding: "7px 11px", borderRadius: 12 },
        footTitle: { fontSize: 10.5, fontWeight: 600, letterSpacing: 0.3, marginBottom: 4 },
        footRow: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, fontSize: 11.5, lineHeight: "20px" },
        footName: { fontWeight: 600, flexShrink: 0 },
        footRange: { fontSize: 10.5, flex: 1, textAlign: "right", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
        footCount: { fontSize: 10, fontWeight: 600, flexShrink: 0, whiteSpace: "nowrap", padding: "1px 6px", borderRadius: 999, lineHeight: "15px" },
        quoteCard: { margin: "7px 12px 0", padding: "8px 11px 7px 12px", borderRadius: 12 },
        quoteTop: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 3 },
        quoteText: {
          fontSize: 12.5, lineHeight: 1.55,
          fontFamily: "\"Noto Serif SC\", \"Songti SC\", \"STSong\", \"PMingLiU\", Georgia, serif",
        },
        quoteSrc: { fontSize: 10.5, marginTop: 4, textAlign: "right", opacity: 0.85 },
        quoteBtn: {
          appearance: "none", border: 0, background: "none", font: "inherit", cursor: "pointer",
          fontSize: 10.5, padding: "2px 6px", borderRadius: 999,
          display: "inline-flex", alignItems: "center", gap: 3,
          transition: "background 0.14s ease, color 0.14s ease",
        },
        skinRow: {
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8,
          margin: "8px 12px 0", padding: "8px 2px 10px",
        },
        skinRight: { display: "flex", alignItems: "center", gap: 6, flexShrink: 0 },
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
            fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round",
          }),
        );
      }

      function RefreshIcon() {
        return React.createElement(
          "svg",
          { width: 11, height: 11, viewBox: "0 0 16 16", "aria-hidden": "true" },
          React.createElement("path", {
            d: "M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2.5v3h-3",
            fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round",
          }),
        );
      }

      function PaletteIcon() {
        return React.createElement(
          "svg",
          { width: 13, height: 13, viewBox: "0 0 16 16", "aria-hidden": "true" },
          React.createElement("path", {
            d: "M8 1.8a6.2 6.2 0 1 0 0 12.4c.9 0 1.5-.6 1.5-1.3 0-.4-.1-.7-.3-1-.2-.3-.3-.6-.3-.9 0-.7.6-1.2 1.3-1.2h1.3c1.5 0 2.7-1.2 2.7-2.7 0-3-2.8-5.3-6.2-5.3z",
            fill: "none", stroke: "currentColor", strokeWidth: 1.35, strokeLinejoin: "round",
          }),
          React.createElement("circle", { cx: 5.2, cy: 6.8, r: 0.9, fill: "currentColor" }),
          React.createElement("circle", { cx: 7.7, cy: 4.9, r: 0.9, fill: "currentColor" }),
          React.createElement("circle", { cx: 10.4, cy: 6.3, r: 0.9, fill: "currentColor" }),
        );
      }

      function TriggerBadgeIcon({ skinKey, accent, stroke }) {
        if (skinKey === "christmas") {
          return React.createElement(
            "svg",
            { width: 14, height: 14, viewBox: "0 0 16 16", "aria-hidden": "true" },
            React.createElement("path", {
              d: "M8 1.5v13M2.4 4.8l11.2 6.4M13.6 4.8L2.4 11.2M6.4 3l1.6 1.3L9.6 3M6.4 13l1.6-1.3L9.6 13",
              fill: "none", stroke: stroke || "#eef6ff", strokeWidth: 1.35, strokeLinecap: "round", strokeLinejoin: "round",
            }),
          );
        }
        if (skinKey === "spring") {
          return React.createElement(
            "svg",
            { width: 14, height: 14, viewBox: "0 0 16 16", "aria-hidden": "true" },
            React.createElement("rect", { x: 5.5, y: 1.5, width: 5, height: 1.8, rx: 0.7, fill: "#f5b942" }),
            React.createElement("ellipse", { cx: 8, cy: 7.8, rx: 4.5, ry: 4.3, fill: "#e03131", stroke: "#f5b942", strokeWidth: 1 }),
            React.createElement("path", { d: "M8 12.1v2.6", stroke: "#f5b942", strokeWidth: 1.3, strokeLinecap: "round" }),
          );
        }
        if (skinKey === "midautumn") {
          return React.createElement(
            "svg",
            { width: 14, height: 14, viewBox: "0 0 16 16", "aria-hidden": "true" },
            React.createElement("path", {
              d: "M9.6 2.1a5.8 5.8 0 1 0 4.3 9.7 5 5 0 1 1-4.3-9.7z",
              fill: "#f7cf52",
            }),
          );
        }
        if (skinKey === "national") {
          return React.createElement(
            "svg",
            { width: 14, height: 14, viewBox: "0 0 16 16", "aria-hidden": "true" },
            React.createElement("path", {
              d: "M8 1.8l1.8 3.9 4.2.5-3.1 2.9.8 4.2L8 11.2l-3.7 2.1.8-4.2L2 6.2l4.2-.5z",
              fill: "#ffd43b",
            }),
          );
        }
        return React.createElement(
          "svg",
          { width: 13, height: 13, viewBox: "0 0 16 16", "aria-hidden": "true" },
          React.createElement("rect", { x: 2, y: 3.2, width: 12, height: 10.8, rx: 2.4, fill: "none", stroke: accent, strokeWidth: 1.5 }),
          React.createElement("path", { d: "M5 1.8v2.6M11 1.8v2.6M2.2 6.8h11.6", stroke: accent, strokeWidth: 1.4, strokeLinecap: "round" }),
        );
      }

      function LanternSvg({ size, delay }) {
        const h = Math.round(size * 1.42);
        return React.createElement(
          "svg",
          {
            width: size, height: h, viewBox: "0 0 36 52", className: "lc-sway",
            style: { transformOrigin: "18px 0px", animationDelay: delay || "0s", filter: "drop-shadow(0 3px 8px rgba(255,140,30,0.42))" },
            "aria-hidden": "true",
          },
          React.createElement("line", { x1: 18, y1: 0, x2: 18, y2: 7, stroke: "#f5b942", strokeWidth: 1.6 }),
          React.createElement("rect", { x: 12, y: 6.5, width: 12, height: 3.5, rx: 1.2, fill: "#f5b942" }),
          React.createElement("ellipse", { cx: 18, cy: 21, rx: 13.5, ry: 11.5, fill: "#d92b2b" }),
          React.createElement("ellipse", { cx: 18, cy: 21, rx: 8.2, ry: 11.2, fill: "none", stroke: "rgba(255,212,96,0.55)", strokeWidth: 1 }),
          React.createElement("ellipse", { cx: 18, cy: 21, rx: 3.5, ry: 11.2, fill: "none", stroke: "rgba(255,212,96,0.4)", strokeWidth: 0.9 }),
          React.createElement("ellipse", { cx: 15, cy: 17, rx: 5.5, ry: 4.5, fill: "rgba(255,220,110,0.28)" }),
          React.createElement("rect", { x: 12, y: 31.8, width: 12, height: 3.5, rx: 1.2, fill: "#f5b942" }),
          React.createElement("line", { x1: 18, y1: 35.3, x2: 18, y2: 47, stroke: "#f5b942", strokeWidth: 1.5, strokeLinecap: "round" }),
          React.createElement("line", { x1: 15.2, y1: 38.5, x2: 14, y2: 46, stroke: "#ffd866", strokeWidth: 1, strokeLinecap: "round", opacity: 0.85 }),
          React.createElement("line", { x1: 20.8, y1: 38.5, x2: 22, y2: 46, stroke: "#ffd866", strokeWidth: 1, strokeLinecap: "round", opacity: 0.85 }),
        );
      }

      /* Interactive snowfall canvas: flakes drift down, settle into a soft
         snowbank along the bottom ledge of the panel, and moving the pointer
         pushes falling flakes and sweeps snow puffs away. Listens on hostRef
         so calendar buttons on top remain fully clickable. */
      function SnowCanvas({ hostRef, snowTheme }) {
        const canvasRef = useRef(null);
        const themeRef = useRef(snowTheme);
        themeRef.current = snowTheme;

        useEffect(() => {
          const canvas = canvasRef.current;
          const host = hostRef.current;
          if (!canvas || !host) return undefined;
          const ctx = canvas.getContext("2d");
          if (!ctx) return undefined;

          const reduced =
            typeof window !== "undefined" &&
            window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

          const BIN_W = 2;
          const MAX_PILE = 28;
          let width = Math.max(120, host.clientWidth || 344);
          let height = Math.max(200, host.clientHeight || 580);
          let dpr = Math.min(2, window.devicePixelRatio || 1);
          let bins = Math.ceil(width / BIN_W) + 1;
          let pile = new Float32Array(bins);
          let sparkles = [];

          function seedPile() {
            for (let i = 0; i < bins; i++) {
              const u = i / Math.max(1, bins - 1);
              // Gentle resting dusting right from frame 1 so the bank reads
              // immediately and is ready to sweep.
              pile[i] = 5.5 + Math.sin(u * Math.PI * 3.1 + 0.4) * 2.0 + Math.sin(u * Math.PI * 7.2) * 0.7;
            }
            sparkles = [];
            for (let i = 0; i < 16; i++) {
              sparkles.push({ u: (i + 0.5) / 16 + (Math.random() - 0.5) * 0.04, phase: Math.random() * Math.PI * 2 });
            }
          }

          function resize() {
            const nw = Math.max(120, host.clientWidth || 344);
            const nh = Math.max(200, host.clientHeight || 580);
            dpr = Math.min(2, window.devicePixelRatio || 1);
            const oldBins = bins;
            const oldPile = pile;
            width = nw;
            height = nh;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            canvas.style.width = width + "px";
            canvas.style.height = height + "px";
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            bins = Math.ceil(width / BIN_W) + 1;
            if (oldBins !== bins) {
              pile = new Float32Array(bins);
              for (let i = 0; i < bins; i++) {
                const srcIdx = Math.min(oldBins - 1, Math.round((i / Math.max(1, bins - 1)) * (oldBins - 1)));
                pile[i] = oldPile[srcIdx] || 5;
              }
            }
          }

          resize();
          seedPile();

          const FLAKE_COUNT = 54;
          const flakes = [];
          function makeFlake(randomY) {
            const r = 1.0 + Math.random() * 2.2;
            return {
              x: Math.random() * width,
              y: randomY ? Math.random() * (height - 20) : -6 - Math.random() * 30,
              vx: (Math.random() - 0.5) * 10,
              vy: 20 + r * 11 + Math.random() * 14,
              r,
              phase: Math.random() * Math.PI * 2,
              alpha: 0.42 + (r / 3.2) * 0.52,
            };
          }
          for (let i = 0; i < FLAKE_COUNT; i++) flakes.push(makeFlake(true));

          const bursts = [];
          const pointer = { active: false, x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, t: 0 };

          function pileAt(x) {
            const i = Math.max(0, Math.min(bins - 1, Math.round(x / BIN_W)));
            return pile[i];
          }

          function deposit(x, amount) {
            const center = Math.round(x / BIN_W);
            const spread = 4;
            for (let k = -spread; k <= spread; k++) {
              const idx = center + k;
              if (idx < 0 || idx >= bins) continue;
              const w = Math.exp(-(k * k) / 5.5);
              pile[idx] = Math.min(MAX_PILE, pile[idx] + amount * w);
            }
          }

          function sweepSegment(x0, y0, x1, y1, vx, vy) {
            const dist = Math.hypot(x1 - x0, y1 - y0);
            const steps = Math.max(1, Math.ceil(dist / 6));
            const radius = 22;
            const speed = Math.min(900, Math.hypot(vx, vy));
            for (let s = 0; s <= steps; s++) {
              const u = s / steps;
              const cx = x0 + (x1 - x0) * u;
              const cy = y0 + (y1 - y0) * u;
              const iMin = Math.max(0, Math.floor((cx - radius) / BIN_W));
              const iMax = Math.min(bins - 1, Math.ceil((cx + radius) / BIN_W));
              for (let i = iMin; i <= iMax; i++) {
                const bx = i * BIN_W;
                const dx = bx - cx;
                const norm = Math.abs(dx) / radius;
                if (norm >= 1) continue;
                const topY = height - pile[i];
                // Sweeping near the snowbank surface or below clears it away.
                if (cy < topY - 24) continue;
                const carve = (1 - norm * norm) * (0.48 + (speed / 900) * 0.42);
                const prev = pile[i];
                const next = Math.max(0.6, prev * (1 - carve));
                const removed = prev - next;
                if (removed > 0.08) {
                  pile[i] = next;
                  if (bursts.length < 180 && Math.random() < Math.min(0.65, removed * 0.35)) {
                    const dir = vx === 0 ? (dx < 0 ? -1 : 1) : Math.sign(vx);
                    bursts.push({
                      x: bx,
                      y: topY + Math.random() * 3,
                      vx: dir * (30 + Math.random() * 85) + vx * 0.12 + (Math.random() - 0.5) * 40,
                      vy: -45 - Math.random() * 90 + Math.min(0, vy * 0.15),
                      r: 1.1 + Math.random() * 2.1,
                      life: 0.45 + Math.random() * 0.45,
                      age: 0,
                    });
                  }
                }
              }
            }
          }

          function onPointerMove(ev) {
            const rect = canvas.getBoundingClientRect();
            const x = ev.clientX - rect.left;
            const y = ev.clientY - rect.top;
            const now = performance.now();
            if (!pointer.active || now - pointer.t > 120) {
              pointer.active = true;
              pointer.x = pointer.px = x;
              pointer.y = pointer.py = y;
              pointer.vx = 0;
              pointer.vy = 0;
              pointer.t = now;
              return;
            }
            const dt = Math.max(0.008, (now - pointer.t) / 1000);
            const vx = (x - pointer.x) / dt;
            const vy = (y - pointer.y) / dt;
            pointer.px = pointer.x;
            pointer.py = pointer.y;
            pointer.x = x;
            pointer.y = y;
            pointer.vx = vx;
            pointer.vy = vy;
            pointer.t = now;
            sweepSegment(pointer.px, pointer.py, x, y, vx, vy);
          }
          function onPointerLeave() {
            pointer.active = false;
          }
          host.addEventListener("pointermove", onPointerMove, { passive: true });
          host.addEventListener("pointerleave", onPointerLeave, { passive: true });

          let ro = null;
          if (typeof ResizeObserver === "function") {
            ro = new ResizeObserver(resize);
            ro.observe(host);
          }

          function relaxPile() {
            // Gentle avalanche diffusion keeps swept troughs soft and natural.
            const maxDiff = 1.65;
            for (let i = 1; i < bins; i++) {
              const d = pile[i] - pile[i - 1];
              if (d > maxDiff) {
                const shift = (d - maxDiff) * 0.25;
                pile[i] -= shift;
                pile[i - 1] += shift;
              } else if (d < -maxDiff) {
                const shift = (-d - maxDiff) * 0.25;
                pile[i] += shift;
                pile[i - 1] -= shift;
              }
            }
          }

          function drawBank(offsetY, fillStyle, strokeStyle) {
            ctx.beginPath();
            ctx.moveTo(0, height + 2);
            ctx.lineTo(0, height - pile[0] - offsetY);
            for (let i = 1; i < bins - 1; i++) {
              const x0 = i * BIN_W;
              const y0 = height - pile[i] - offsetY;
              const x1 = (i + 1) * BIN_W;
              const y1 = height - pile[i + 1] - offsetY;
              ctx.quadraticCurveTo(x0, y0, (x0 + x1) * 0.5, (y0 + y1) * 0.5);
            }
            const lastX = (bins - 1) * BIN_W;
            ctx.lineTo(width, height - pile[bins - 1] - offsetY);
            ctx.lineTo(width, height + 2);
            ctx.closePath();
            ctx.fillStyle = fillStyle;
            ctx.fill();
            if (strokeStyle) {
              ctx.beginPath();
              ctx.moveTo(0, height - pile[0] - offsetY);
              for (let i = 1; i < bins - 1; i++) {
                const x0 = i * BIN_W;
                const y0 = height - pile[i] - offsetY;
                const x1 = (i + 1) * BIN_W;
                const y1 = height - pile[i + 1] - offsetY;
                ctx.quadraticCurveTo(x0, y0, (x0 + x1) * 0.5, (y0 + y1) * 0.5);
              }
              ctx.lineTo(lastX, height - pile[bins - 1] - offsetY);
              ctx.strokeStyle = strokeStyle;
              ctx.lineWidth = 1.25;
              ctx.stroke();
            }
          }

          function drawFrame(tSec) {
            const th = themeRef.current;
            ctx.clearRect(0, 0, width, height);

            // Falling flakes
            for (let i = 0; i < flakes.length; i++) {
              const f = flakes[i];
              ctx.beginPath();
              ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
              ctx.fillStyle = "rgba(" + th.flakeRgb + "," + f.alpha.toFixed(2) + ")";
              ctx.fill();
            }

            // Snowbank back shadow ridge + main creamy drift + sparkling crest
            drawBank(2.4, th.snowShadow, null);
            drawBank(0, th.snowBody, th.snowCrest);
            for (let i = 0; i < sparkles.length; i++) {
              const sp = sparkles[i];
              const x = sp.u * width;
              const h = pileAt(x);
              if (h < 3.5) continue;
              const a = 0.25 + 0.55 * Math.max(0, Math.sin(tSec * 2.2 + sp.phase));
              ctx.beginPath();
              ctx.arc(x, height - h + 2.2, 1.0, 0, Math.PI * 2);
              ctx.fillStyle = "rgba(255,255,255," + a.toFixed(2) + ")";
              ctx.fill();
            }

            // Swept burst puffs
            for (let i = 0; i < bursts.length; i++) {
              const b = bursts[i];
              const alpha = Math.max(0, 1 - b.age / b.life) * 0.9;
              ctx.beginPath();
              ctx.arc(b.x, b.y, b.r * (0.7 + 0.5 * (1 - b.age / b.life)), 0, Math.PI * 2);
              ctx.fillStyle = "rgba(" + th.flakeRgb + "," + alpha.toFixed(2) + ")";
              ctx.fill();
            }
          }

          if (reduced) {
            drawFrame(0);
            return () => {
              host.removeEventListener("pointermove", onPointerMove);
              host.removeEventListener("pointerleave", onPointerLeave);
              if (ro) ro.disconnect();
            };
          }

          let raf = 0;
          let lastTs = 0;
          function tick(ts) {
            if (!lastTs) lastTs = ts;
            const dt = Math.min(0.05, (ts - lastTs) / 1000);
            lastTs = ts;
            const tSec = ts / 1000;

            const hasRecentPointer = pointer.active && performance.now() - pointer.t < 150;
            for (let i = 0; i < flakes.length; i++) {
              const f = flakes[i];
              if (hasRecentPointer) {
                const dx = f.x - pointer.x;
                const dy = f.y - pointer.y;
                const d2 = dx * dx + dy * dy;
                if (d2 < 1600 && d2 > 1) {
                  const d = Math.sqrt(d2);
                  const push = (1 - d / 40) * 140 * dt;
                  f.vx += (dx / d) * push + pointer.vx * 0.04 * dt;
                }
              }
              f.vx *= 0.96;
              f.x += (f.vx + Math.sin(tSec * 1.1 + f.phase) * 12) * dt;
              f.y += f.vy * dt;
              if (f.x < -6) f.x = width + 4;
              if (f.x > width + 6) f.x = -4;
              const ground = height - pileAt(f.x);
              if (f.y >= ground) {
                // Softly add snow mass so drifts build visibly over ~20-30s.
                deposit(f.x, 0.34 + f.r * 0.14);
                flakes[i] = makeFlake(false);
              }
            }

            for (let i = bursts.length - 1; i >= 0; i--) {
              const b = bursts[i];
              b.age += dt;
              if (b.age >= b.life || b.y > height + 8) {
                bursts.splice(i, 1);
                continue;
              }
              b.vy += 260 * dt;
              b.vx *= 0.96;
              b.x += b.vx * dt;
              b.y += b.vy * dt;
            }

            relaxPile();
            drawFrame(tSec);
            raf = requestAnimationFrame(tick);
          }
          raf = requestAnimationFrame(tick);

          return () => {
            cancelAnimationFrame(raf);
            host.removeEventListener("pointermove", onPointerMove);
            host.removeEventListener("pointerleave", onPointerLeave);
            if (ro) ro.disconnect();
          };
        }, [hostRef]);

        return React.createElement("canvas", {
          ref: canvasRef,
          "aria-hidden": "true",
          style: { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" },
        });
      }

      function useNow(intervalMs) {
        const [now, setNow] = useState(() => Date.now());
        useEffect(() => {
          const step = intervalMs === 1000 ? 1000 : 60000;
          let id;
          const tick = () => {
            setNow(Date.now());
            id = setTimeout(tick, step - (Date.now() % step) + 60);
          };
          id = setTimeout(tick, step - (Date.now() % step) + 60);
          return () => clearTimeout(id);
        }, [intervalMs]);
        return now;
      }

      /* ---------------- main component ---------------- */
      function ClockCalendar({ t }) {
        const [clockFmt, setClockFmt] = useState(readClockFmt);
        const now = useNow(clockFmt.seconds ? 1000 : 60000);
        const [open, setOpen] = useState(false);
        const [showSettings, setShowSettings] = useState(false);
        const [corner, setCorner] = useState(readCornerPref);
        const [dragPos, setDragPos] = useState(null);
        const dragRef = useRef(null);
        const suppressClickRef = useRef(false);
        const triggerRef = useRef(null);
        const panelRef = useRef(null);
        const scrollRef = useRef(null);

        const bj = useMemo(() => {
          const bd = Lunar.beijingDate(now);
          const msOfDay = (((now + 8 * 3600000) % 86400000) + 86400000) % 86400000;
          const weekdayMs = Lunar.bjMidnightMs(bd.y, bd.m, bd.d) + 8 * 3600000;
          return {
            ...bd,
            hour: Math.floor(msOfDay / 3600000),
            minute: Math.floor((msOfDay % 3600000) / 60000),
            second: Math.floor((msOfDay % 60000) / 1000),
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
        const ROW_H = 40;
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
        const selRef = useRef(sel);
        selRef.current = sel;
        const selInfo = useMemo(() => dayInfo(sel.y, sel.m, sel.d), [sel.y, sel.m, sel.d]);
        const selLunarYear = useMemo(() => lunarYearNumberFor(sel.y, sel.m, sel.d), [sel.y, sel.m, sel.d]);
        const selWeekday = new Date(Date.UTC(sel.y, sel.m - 1, sel.d)).getUTCDay();

        const updateClockFmt = useCallback((patch) => {
          setClockFmt((prev) => {
            const next = { ...prev, ...patch };
            try {
              localStorage.setItem(CLOCK_FMT_KEY, JSON.stringify(next));
            } catch (e) {
              /* ignore */
            }
            return next;
          });
        }, []);

        const onTriggerPointerDown = useCallback((ev) => {
          if (ev.button !== 0) return;
          const el = triggerRef.current;
          if (!el) return;
          const rect = el.getBoundingClientRect();
          dragRef.current = {
            sx: ev.clientX, sy: ev.clientY,
            ox: rect.left, oy: rect.top,
            w: rect.width, h: rect.height,
            moved: false,
          };
          const onMove = (me) => {
            const st = dragRef.current;
            if (!st) return;
            const dx = me.clientX - st.sx;
            const dy = me.clientY - st.sy;
            if (!st.moved && Math.hypot(dx, dy) < 6) return;
            st.moved = true;
            const nx = Math.max(8, Math.min(window.innerWidth - st.w - 8, st.ox + dx));
            const ny = Math.max(8, Math.min(window.innerHeight - st.h - 8, st.oy + dy));
            setDragPos({ x: nx, y: ny });
          };
          const onUp = (ue) => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
            window.removeEventListener("pointercancel", onUp);
            const st = dragRef.current;
            dragRef.current = null;
            if (!st || !st.moved) return;
            suppressClickRef.current = true;
            setTimeout(() => { suppressClickRef.current = false; }, 120);
            const cx = st.ox + (ue.clientX - st.sx) + st.w / 2;
            const cy = st.oy + (ue.clientY - st.sy) + st.h / 2;
            const nextCorner = (cy < window.innerHeight / 2 ? "t" : "b") + (cx < window.innerWidth / 2 ? "l" : "r");
            setDragPos(null);
            setCorner(nextCorner);
            try {
              localStorage.setItem(CORNER_STORAGE_KEY, nextCorner);
            } catch (e) {
              /* ignore */
            }
          };
          window.addEventListener("pointermove", onMove, { passive: true });
          window.addEventListener("pointerup", onUp, { passive: true });
          window.addEventListener("pointercancel", onUp, { passive: true });
        }, []);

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
            const scroller = scrollRef.current;
            if (scroller && scroller.scrollHeight > scroller.clientHeight + 4) return;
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
          if (!open) {
            setShowSettings(false);
            return undefined;
          }
          const onPointer = (ev) => {
            const inTrigger = triggerRef.current && triggerRef.current.contains(ev.target);
            const inPanel = panelRef.current && panelRef.current.contains(ev.target);
            if (!inTrigger && !inPanel) setOpen(false);
          };
          const onKey = (ev) => {
            if (ev.key === "Escape") {
              if (showSettings) setShowSettings(false);
              else setOpen(false);
              return;
            }
            if (ev.key === "Home") {
              ev.preventDefault();
              resetView();
              return;
            }
            if (ev.key === "PageUp") {
              ev.preventDefault();
              pageBy(-1);
              return;
            }
            if (ev.key === "PageDown") {
              ev.preventDefault();
              pageBy(1);
              return;
            }
            const delta =
              ev.key === "ArrowLeft" ? -1
                : ev.key === "ArrowRight" ? 1
                  : ev.key === "ArrowUp" ? -7
                    : ev.key === "ArrowDown" ? 7
                      : 0;
            if (delta && zoomRef.current === "day") {
              ev.preventDefault();
              const cur = selRef.current;
              const nextMs = Date.UTC(cur.y, cur.m - 1, cur.d) + delta * 86400000;
              const p = utcParts(nextMs);
              if (p.y < 1900 || p.y > 2100) return;
              setSel(p);
              const row = rowIndexOfMs(mondayOfWeekMs(p.y, p.m, p.d));
              const top = targetRowRef.current;
              if (row < top) {
                const r = clampRow(row);
                targetRowRef.current = r;
                setTargetRow(r);
              } else if (row >= top + VISIBLE_ROWS) {
                const r = clampRow(row - VISIBLE_ROWS + 1);
                targetRowRef.current = r;
                setTargetRow(r);
              }
            }
          };
          document.addEventListener("pointerdown", onPointer, true);
          document.addEventListener("keydown", onKey);
          return () => {
            document.removeEventListener("pointerdown", onPointer, true);
            document.removeEventListener("keydown", onKey);
          };
        }, [open, showSettings, resetView, pageBy, clampRow]);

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

        const toggle = useCallback(() => {
          if (suppressClickRef.current) return;
          setOpen((v) => !v);
        }, []);

        /* ---- panel ---- */
        const todayKey = dateKey(bj.y, bj.m, bj.d);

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
        const [shuffleTick, setShuffleTick] = useState(0);
        const dayOfYear = Math.floor(
          (Date.UTC(bj.y, bj.m - 1, bj.d) - Date.UTC(bj.y, 0, 1)) / 86400000,
        ) + 1;
        const quoteIndex = (bj.y * 1000 + dayOfYear - 1 + quoteOffset) % QUOTES.length;
        const [quoteText, quoteSrc] = QUOTES[quoteIndex < 0 ? quoteIndex + QUOTES.length : quoteIndex];

        /* ---- seasonal skin ---- */
        const [skinPref, setSkinPref] = useState(readSkinPref);
        const [xmasPref, setXmasPref] = useState(readXmasPalette);
        const autoSkin = autoSkinFor(bj.y, bj.m, bj.d);
        const skinKey = skinPref === "auto" ? autoSkin : skinPref;
        const baseSkin = SKINS[skinKey] || SKINS.classic;
        const xmasPal = XMAS_PALETTES[xmasPref] || XMAS_PALETTES.night;
        const skin = skinKey === "christmas" ? { ...baseSkin, ...xmasPal } : baseSkin;
        const chooseSkin = useCallback((key) => {
          setSkinPref(key);
          try {
            localStorage.setItem(SKIN_STORAGE_KEY, key);
          } catch (e) {
            /* storage unavailable: the choice simply lives for the session */
          }
        }, []);
        const chooseXmasPalette = useCallback((key) => {
          if (!XMAS_PALETTES[key]) return;
          setXmasPref(key);
          try {
            localStorage.setItem(XMAS_STORAGE_KEY, key);
          } catch (e) {
            /* ignore storage failure */
          }
        }, []);
        const isThemed = Boolean(skin.bg);
        const isLightSkin = Boolean(skin.isLight);
        const accent = skin.accent || "var(--dsw-alias-brand-primary)";
        const accentFg = skin.accentFg || "var(--dsw-alias-label-primary-inverted, #ffffff)";
        const accentSoft = skin.accentSoft || "color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent)";
        const accentGlow = skin.accentGlow || "color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, transparent)";
        const offRed = skin.offRed || "var(--dsw-alias-state-error-primary)";
        const badgeBg = skin.badgeBg || "var(--dsw-alias-state-error-primary)";
        const badgeFg = skin.badgeFg || "var(--dsw-alias-label-primary-inverted, #ffffff)";
        const workBg = skin.workBg || "var(--dsw-alias-state-warn-primary)";
        const workFg = skin.workFg || "var(--dsw-alias-label-primary-inverted, #ffffff)";
        const textMain = skin.textMain || "var(--dsw-alias-label-primary)";
        const textSoft = skin.textSoft || "var(--dsw-alias-label-secondary)";
        const textMuted = skin.textMuted || "color-mix(in srgb, var(--dsw-alias-label-secondary) 72%, transparent)";
        const divider = skin.divider || "var(--dsw-alias-border-l1)";
        const surfaceBg = skin.surfaceBg || "color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent)";
        const hoverBg = skin.hoverBg || "color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent)";
        const panelBg = skin.bg || "var(--dsw-alias-bg-overlay)";
        const panelShadow = skin.shadow || "0 14px 40px rgba(0,0,0,0.22), 0 0 0 1px var(--dsw-alias-border-l1)";

        // Decorative layer sits inside the fixed outer panel frame (clipped by
        // border-radius + overflow:hidden) so it matches exact panel height
        // and never expands scrollHeight or intercepts pointer/wheel events.
        function renderDeco() {
          if (!skin.deco) return null;
          if (skin.deco === "snow") {
            return React.createElement(
              "div",
              { style: { position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none", overflow: "hidden" }, "aria-hidden": "true" },
              React.createElement(SnowCanvas, { hostRef: panelRef, snowTheme: xmasPal }),
              React.createElement(
                "svg",
                {
                  width: 44, height: 52, viewBox: "0 0 48 56",
                  style: { position: "absolute", top: 7, right: 14, opacity: 0.95 },
                },
                React.createElement(
                  "defs",
                  null,
                  React.createElement(
                    "radialGradient",
                    { id: "lcStarGlow", cx: "50%", cy: "50%", r: "50%" },
                    React.createElement("stop", { offset: "0%", stopColor: "#ffe066", stopOpacity: 0.55 }),
                    React.createElement("stop", { offset: "100%", stopColor: "#ffe066", stopOpacity: 0 }),
                  ),
                ),
                React.createElement("ellipse", { cx: 24, cy: 52, rx: 12.5, ry: 2.3, fill: xmasPal.treeRim }),
                React.createElement("rect", { x: 20.5, y: 45, width: 7, height: 7, rx: 1.4, fill: "#7c4d2b" }),
                React.createElement("path", { d: "M24 25 L43 44.5 Q43.8 45.8 42 45.8 L6 45.8 Q4.2 45.8 5 44.5 Z", fill: "#22824b" }),
                React.createElement("path", { d: "M24 18 L38.5 34.5 Q39.3 35.8 37.5 35.8 L10.5 35.8 Q8.7 35.8 9.5 34.5 Z", fill: "#2b9658" }),
                React.createElement("path", { d: "M24 11.5 L33.5 24.5 Q34.3 25.8 32.5 25.8 L15.5 25.8 Q13.7 25.8 14.5 24.5 Z", fill: "#38ad69" }),
                React.createElement("path", { d: "M15.4 25.3 Q20 26.9 24 25.6 Q28 26.9 32.6 25.3", fill: "none", stroke: xmasPal.treeRim, strokeWidth: 1.5, strokeLinecap: "round" }),
                React.createElement("path", { d: "M10.5 35.3 Q17 37.2 24 35.5 Q31 37.2 37.5 35.3", fill: "none", stroke: xmasPal.treeRim, strokeWidth: 1.5, strokeLinecap: "round" }),
                React.createElement("path", { d: "M6.2 45.2 Q15 47.2 24 45.4 Q33 47.2 41.8 45.2", fill: "none", stroke: xmasPal.treeRim, strokeWidth: 1.5, strokeLinecap: "round" }),
                React.createElement("path", { d: "M17.5 21.8 Q24 25.4 30.2 21.4", fill: "none", stroke: "rgba(255,222,120,0.82)", strokeWidth: 1.1, strokeLinecap: "round" }),
                React.createElement("path", { d: "M13.5 31.2 Q24 35.6 34.5 30.8", fill: "none", stroke: "rgba(255,222,120,0.82)", strokeWidth: 1.1, strokeLinecap: "round" }),
                React.createElement("path", { d: "M9.8 41.0 Q24 45.6 38.0 40.5", fill: "none", stroke: "rgba(255,222,120,0.82)", strokeWidth: 1.1, strokeLinecap: "round" }),
                React.createElement("circle", { cx: 21.2, cy: 21.2, r: 1.7, fill: "#ff5c5c" }),
                React.createElement("circle", { cx: 28.2, cy: 29.0, r: 1.9, fill: "#ffd43b" }),
                React.createElement("circle", { cx: 17.5, cy: 31.5, r: 1.8, fill: "#74c0fc" }),
                React.createElement("circle", { cx: 14.0, cy: 41.0, r: 2.1, fill: "#ffd43b" }),
                React.createElement("circle", { cx: 24.5, cy: 39.8, r: 2.1, fill: "#ff5c5c" }),
                React.createElement("circle", { cx: 34.0, cy: 41.3, r: 1.9, fill: "#ff8787" }),
                React.createElement("circle", { cx: 26.8, cy: 19.2, r: 1.3, fill: "#fff3bf" }),
                React.createElement("circle", { cx: 24, cy: 9, r: 8.5, fill: "url(#lcStarGlow)" }),
                React.createElement("path", {
                  className: "lc-twinkle",
                  d: "M24 3.6 L25.5 7.0 L29.2 7.3 L26.4 9.8 L27.2 13.4 L24 11.5 L20.8 13.4 L21.6 9.8 L18.8 7.3 L22.5 7.0 Z",
                  fill: "#ffd43b",
                }),
              ),
            );
          }
          if (skin.deco === "lanterns") {
            return React.createElement(
              "div",
              { style: { position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none", overflow: "hidden" }, "aria-hidden": "true" },
              GOLD_FLAKES.map((f, i) =>
                React.createElement("span", {
                  key: "gf" + i,
                  className: "lc-gold-flake",
                  style: {
                    position: "absolute", display: "block", top: -10, left: f.left,
                    width: 4, height: 6, borderRadius: 1,
                    background: i % 2 === 0 ? "rgba(255,216,102,0.55)" : "rgba(245,185,66,0.42)",
                    animationDuration: f.duration, animationDelay: f.delay,
                    "--lc-drift": f.drift,
                  },
                }),
              ),
              React.createElement("div", { style: { position: "absolute", top: 0, right: 14 } }, React.createElement(LanternSvg, { size: 30, delay: "0s" })),
              React.createElement("div", { style: { position: "absolute", top: 0, right: 50, opacity: 0.88 } }, React.createElement(LanternSvg, { size: 22, delay: "-1.4s" })),
            );
          }
          if (skin.deco === "moon") {
            return React.createElement(
              "div",
              { style: { position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none", overflow: "hidden" }, "aria-hidden": "true" },
              React.createElement(
                "svg",
                { width: 120, height: 64, viewBox: "0 0 120 64", style: { position: "absolute", top: 4, right: 6 } },
                React.createElement("circle", { cx: 88, cy: 26, r: 22, fill: "rgba(255,232,148,0.12)" }),
                React.createElement("circle", { cx: 88, cy: 26, r: 15, fill: "#ffe9a3" }),
                React.createElement("circle", { cx: 84, cy: 21, r: 3.2, fill: "rgba(220,175,70,0.22)" }),
                React.createElement("circle", { cx: 94, cy: 29, r: 2.3, fill: "rgba(220,175,70,0.18)" }),
                React.createElement("path", { className: "lc-cloud", d: "M64 42c6-3 14-3 20 0 5-2 12-1 16 2H58c2-1 4-2 6-2z", fill: "rgba(220,234,255,0.30)" }),
                React.createElement("path", { className: "lc-twinkle", d: "M42 14l1 3 3 1-3 1-1 3-1-3-3-1 3-1z", fill: "#fff7cf" }),
                React.createElement("circle", { className: "lc-twinkle", cx: 22, cy: 22, r: 1.3, fill: "#fff8db", style: { animationDelay: "-1.1s" } }),
                React.createElement("circle", { className: "lc-twinkle", cx: 56, cy: 28, r: 1.1, fill: "#e6f0ff", style: { animationDelay: "-0.6s" } }),
                React.createElement("circle", { cx: 14, cy: 9, r: 1, fill: "rgba(255,255,255,0.6)" }),
              ),
            );
          }
          if (skin.deco === "stars") {
            return React.createElement(
              "div",
              { style: { position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none", overflow: "hidden" }, "aria-hidden": "true" },
              React.createElement(
                "svg",
                { width: 92, height: 54, viewBox: "0 0 92 54", style: { position: "absolute", top: 4, right: 6, opacity: 0.9 } },
                React.createElement("path", { d: "M12 46 Q46 18 86 20", fill: "none", stroke: "rgba(255,212,59,0.28)", strokeWidth: 1.4 }),
                React.createElement("path", { className: "lc-twinkle", d: "M66 10l2.2 5 5.4.5-4.1 3.6 1.2 5.3-4.7-2.8-4.7 2.8 1.2-5.3-4.1-3.6 5.4-.5z", fill: "#ffd43b" }),
                React.createElement("circle", { cx: 46, cy: 21, r: 1.8, fill: "#ffe066" }),
                React.createElement("circle", { cx: 54, cy: 13, r: 1.4, fill: "#ffe066", opacity: 0.8 }),
                React.createElement("circle", { cx: 81, cy: 26, r: 1.5, fill: "#ffe066", opacity: 0.75 }),
              ),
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
                ? textMuted
                : isToday
                  ? accentFg
                  : info.off || (isWeekend && !info.work)
                    ? offRed
                    : textMain;
              const capColor =
                c.kind === "festival"
                  ? offRed
                  : c.kind === "term"
                    ? accent
                    : c.kind === "month"
                      ? textSoft
                      : textMuted;
              const capY = cell.y;
              const capM = cell.m;
              const capD = cell.d;
              cells.push(React.createElement(
                "button",
                {
                  key: "c" + col, type: "button", className: "lc-cell",
                  style: {
                    ...S.cell,
                    opacity: other ? 0.42 : 1,
                    background: isSel && !isToday ? accentSoft : "transparent",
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
                      boxShadow: isToday ? "0 2px 8px " + accentGlow : "none",
                    },
                  },
                  cell.d,
                ),
                React.createElement(
                  "span",
                  { style: { ...S.caption, color: capColor, fontWeight: c.kind === "festival" || c.kind === "term" ? 600 : 400 } },
                  c.text,
                ),
                info.off
                  ? React.createElement(
                      "span",
                      { style: { ...S.badge, background: badgeBg, color: badgeFg } },
                      t("off"),
                    )
                  : info.work
                    ? React.createElement(
                        "span",
                        { style: { ...S.badge, background: workBg, color: workFg } },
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
                  color: isCurrent ? accentFg : textMain,
                  fontWeight: isCurrent ? 700 : 500,
                  background: isCurrent ? accent : isSelMonth ? accentSoft : surfaceBg,
                  boxShadow: !isCurrent && isSelMonth ? "inset 0 0 0 1.5px " + accent : isCurrent ? "0 3px 10px " + accentGlow : "none",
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
                  opacity: out ? 0.44 : 1,
                  color: isCurrent ? accentFg : textMain,
                  fontWeight: isCurrent ? 700 : 500,
                  background: isCurrent ? accent : isSelYear ? accentSoft : surfaceBg,
                  boxShadow: !isCurrent && isSelYear ? "inset 0 0 0 1.5px " + accent : isCurrent ? "0 3px 10px " + accentGlow : "none",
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
        const isZhLocale = t("today") === "今天";
        const selFestCap = selInfo.isEve
          ? t("eve")
          : selInfo.lFest
            ? t("fest." + selInfo.lFest)
            : selInfo.gFest
              ? t("fest." + selInfo.gFest)
              : selInfo.term
                ? selInfo.term.name
                : null;
        const selFestIsHoliday = Boolean(selInfo.isEve || selInfo.lFest || selInfo.gFest);
        const selDateText = isZhLocale
          ? sel.y + "年" + sel.m + "月" + sel.d + "日"
          : sel.y + "/" + pad(sel.m) + "/" + pad(sel.d);
        const selWeekdayBadge = isZhLocale ? "周" + selWeekdayChar : selWeekdayChar;
        const activeSkinName = isZhLocale ? skin.labelZh : skin.labelEn;
        const isAtToday =
          sel.y === bj.y && sel.m === bj.m && sel.d === bj.d &&
          zoom === "day" && Math.abs(targetRow - rowForMonth(bj.y, bj.m)) <= 1;
        const isTopCorner = corner[0] === "t";
        const isLeftCorner = corner[1] === "l";
        const panelPosStyle = {
          left: isLeftCorner ? 16 : "auto",
          right: isLeftCorner ? "auto" : 16,
          top: isTopCorner ? 74 : "auto",
          bottom: isTopCorner ? "auto" : 78,
          transformOrigin: (isTopCorner ? "top " : "bottom ") + (isLeftCorner ? "left" : "right"),
        };

        const panel = open
          ? React.createElement(
              "div",
              {
                ref: panelRef,
                className: "lc-panel lc-panel-in",
                style: {
                  ...S.panel,
                  ...panelPosStyle,
                  background: panelBg,
                  boxShadow: panelShadow,
                  color: textMain,
                  "--lc-hover": hoverBg,
                  "--lc-text-main": textMain,
                  "--lc-text-soft": textSoft,
                  "--lc-accent": accent,
                  "--lc-scroll-thumb": isThemed
                    ? (isLightSkin ? "rgba(26,43,66,0.22)" : "rgba(255,255,255,0.22)")
                    : "color-mix(in srgb, var(--dsw-alias-label-secondary) 32%, transparent)",
                },
                role: "dialog", "aria-label": t("ariaPanel"),
              },
              renderDeco(),
              React.createElement(
                "div",
                {
                  ref: scrollRef, className: "lc-scroll",
                  style: { ...S.panelScroll, paddingBottom: skin.deco === "snow" ? 30 : 12 },
                },
                React.createElement(
                  "div",
                  {
                    style: {
                      ...S.head,
                      borderBottom: "1px solid " + divider,
                      paddingRight: skin.deco ? 74 : 16,
                    },
                  },
                  React.createElement(
                    "div",
                    { style: S.headTopRow },
                    React.createElement("div", { style: { ...S.headDate, color: textMain } }, selDateText),
                    React.createElement(
                      "span",
                      {
                        style: {
                          ...S.headWeekPill,
                          background: accentSoft,
                          color: accent,
                        },
                      },
                      selWeekdayBadge,
                    ),
                    selInfo.off
                      ? React.createElement(
                          "span",
                          {
                            style: {
                              ...S.headWeekPill,
                              background: badgeBg,
                              color: badgeFg,
                            },
                          },
                          t("offBadge", { name: t("holiday." + selInfo.off.key) }),
                        )
                      : selInfo.work
                        ? React.createElement(
                            "span",
                            {
                              style: {
                                ...S.headWeekPill,
                                background: workBg,
                                color: workFg,
                              },
                            },
                            t("workBadge"),
                          )
                        : null,
                  ),
                  React.createElement(
                    "div",
                    { style: S.headSubRow },
                    React.createElement(
                      "span",
                      { style: { ...S.headLunar, color: textSoft } },
                      (selInfo.lunar
                        ? Lunar.monthName(selInfo.lunar.month, selInfo.lunar.leap) + Lunar.dayName(selInfo.lunar.day) + " · "
                        : "") + zodiacLine,
                    ),
                    selFestCap
                      ? React.createElement(
                          "span",
                          {
                            style: {
                              ...S.headTermPill,
                              background: selFestIsHoliday
                                ? (isThemed ? "rgba(255, 110, 110, 0.22)" : "color-mix(in srgb, var(--dsw-alias-state-error-primary) 13%, transparent)")
                                : accentSoft,
                              color: selFestIsHoliday ? offRed : accent,
                            },
                          },
                          selFestCap,
                        )
                      : null,
                  ),
                ),
                React.createElement(
                  "div",
                  { style: S.nav },
                  React.createElement(
                    "button",
                    {
                      type: "button",
                      style: { ...S.navBtn, ...S.navTitle, color: textMain, cursor: zoom === "year" ? "default" : "pointer" },
                      className: zoom === "year" ? undefined : "lc-nav-btn",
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
                    React.createElement(
                      "span",
                      null,
                      zoom === "day"
                        ? t("monthTitle", { year: dayTitleMonth.y, month: pad(dayTitleMonth.m) })
                        : zoom === "month"
                          ? t("yearTitle", { year: view.y })
                          : t("decadeTitle", {
                              y1: Math.floor(view.y / 10) * 10,
                              y2: Math.floor(view.y / 10) * 10 + 9,
                            }),
                    ),
                    zoom !== "year"
                      ? React.createElement(
                          "span",
                          { style: { display: "inline-flex", color: textMuted, marginTop: 1 } },
                          React.createElement(Chevron, { dir: "down" }),
                        )
                      : null,
                  ),
                  React.createElement(
                    "button",
                    {
                      type: "button",
                      style: {
                        ...S.navBtn, ...S.navTodayBtn,
                        color: isAtToday ? textMuted : accent,
                        background: isAtToday ? "transparent" : accentSoft,
                        border: "1px solid " + (isAtToday ? divider : accent),
                        opacity: isAtToday ? 0.55 : 1,
                      },
                      className: "lc-nav-btn",
                      onClick: () => {
                        resetView();
                        setSel({ y: bj.y, m: bj.m, d: bj.d });
                      },
                    },
                    t("today"),
                  ),
                  React.createElement(
                    "button",
                    {
                      type: "button",
                      style: {
                        ...S.navBtn, ...S.navArrowBtn,
                        color: showSettings ? accent : textSoft,
                        background: showSettings ? accentSoft : "transparent",
                      },
                      className: "lc-nav-btn",
                      "aria-label": t("settingsBtn"),
                      "aria-expanded": showSettings,
                      title: t("settingsBtn"),
                      onClick: () => setShowSettings((v) => !v),
                    },
                    React.createElement(PaletteIcon, null),
                  ),
                  React.createElement(
                    "button",
                    {
                      type: "button", style: { ...S.navBtn, ...S.navArrowBtn, color: textSoft },
                      className: "lc-nav-btn", "aria-label": t("prevMonth"), onClick: () => pageBy(-1),
                    },
                    React.createElement(Chevron, { dir: zoom === "day" ? "up" : "left" }),
                  ),
                  React.createElement(
                    "button",
                    {
                      type: "button", style: { ...S.navBtn, ...S.navArrowBtn, color: textSoft },
                      className: "lc-nav-btn", "aria-label": t("nextMonth"), onClick: () => pageBy(1),
                    },
                    React.createElement(Chevron, { dir: zoom === "day" ? "down" : "right" }),
                  ),
                ),
                showSettings
                  ? React.createElement(
                      "div",
                      {
                        key: "settings-drawer",
                        className: "lc-in-fade",
                        style: {
                          margin: "2px 12px 6px", padding: "8px 10px", borderRadius: 12,
                          background: surfaceBg, border: "1px solid " + divider,
                          display: "flex", flexDirection: "column", gap: 7,
                        },
                      },
                      React.createElement(
                        "div",
                        { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 } },
                        React.createElement(
                          "span",
                          { style: { fontSize: 10.5, fontWeight: 600, color: textMuted, whiteSpace: "nowrap" } },
                          t("skinLabel") + " · " + activeSkinName,
                        ),
                        React.createElement(
                          "div",
                          { style: S.skinRight },
                          SKIN_ORDER.map((key) => {
                            const isSelected = skinPref === key;
                            if (key === "auto") {
                              return React.createElement(
                                "button",
                                {
                                  key: "skauto", type: "button",
                                  "aria-label": t("skin.auto"),
                                  "aria-pressed": isSelected,
                                  title: t("skinAutoHint"),
                                  className: "lc-nav-btn",
                                  onClick: () => chooseSkin("auto"),
                                  style: {
                                    appearance: "none", cursor: "pointer", font: "inherit",
                                    fontSize: 10, fontWeight: 600, borderRadius: 999, padding: "2px 7px",
                                    border: "1px solid " + (isSelected ? accent : divider),
                                    background: isSelected ? accentSoft : "transparent",
                                    color: isSelected ? accent : textSoft,
                                  },
                                },
                                t("skin.auto"),
                              );
                            }
                            const sk = SKINS[key];
                            const dotCol = key === "christmas" ? xmasPal.dot : sk.dot;
                            const label = isZhLocale ? sk.labelZh : sk.labelEn;
                            return React.createElement(
                              "button",
                              {
                                key: "sk" + key, type: "button",
                                "aria-label": label, "aria-pressed": isSelected, title: label,
                                className: "lc-swatch",
                                onClick: () => chooseSkin(key),
                                style: {
                                  width: 15, height: 15, borderRadius: "50%", padding: 0, cursor: "pointer",
                                  border: isSelected ? "2px solid " + textMain : "1.5px solid " + (isLightSkin ? "rgba(26,43,66,0.22)" : "rgba(255,255,255,0.28)"),
                                  background: dotCol,
                                  boxShadow: isSelected ? "0 0 0 2px " + dotCol + "66" : "none",
                                },
                              },
                            );
                          }),
                        ),
                      ),
                      skinKey === "christmas"
                        ? React.createElement(
                            "div",
                            { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, paddingTop: 5, borderTop: "1px solid " + divider } },
                            React.createElement(
                              "div",
                              { style: { display: "flex", alignItems: "center", gap: 6 } },
                              React.createElement(
                                "span",
                                { style: { fontSize: 10, fontWeight: 600, color: textMuted, whiteSpace: "nowrap" } },
                                t("xmasPaletteLabel") + " · " + (isZhLocale ? xmasPal.labelZh : xmasPal.labelEn),
                              ),
                              XMAS_PALETTE_ORDER.map((pk) => {
                                const pObj = XMAS_PALETTES[pk];
                                const selP = xmasPref === pk;
                                const pLabel = isZhLocale ? pObj.labelZh : pObj.labelEn;
                                return React.createElement(
                                  "button",
                                  {
                                    key: "xp" + pk, type: "button",
                                    "aria-label": pLabel, "aria-pressed": selP, title: pLabel,
                                    className: "lc-swatch",
                                    onClick: () => chooseXmasPalette(pk),
                                    style: {
                                      width: 14, height: 14, borderRadius: "50%", padding: 0, cursor: "pointer",
                                      border: selP ? "2px solid " + textMain : "1.5px solid " + (isLightSkin ? "rgba(26,43,66,0.22)" : "rgba(255,255,255,0.28)"),
                                      background: pObj.dot,
                                      boxShadow: selP ? "0 0 0 2px " + pObj.dot + "66" : "none",
                                    },
                                  },
                                );
                              }),
                            ),
                            React.createElement("span", { style: { fontSize: 10, color: textMuted, whiteSpace: "nowrap" } }, t("xmasSweepHint")),
                          )
                        : null,
                      React.createElement(
                        "div",
                        { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, paddingTop: 5, borderTop: "1px solid " + divider } },
                        React.createElement(
                          "div",
                          { style: { display: "flex", alignItems: "center", gap: 5 } },
                          React.createElement(
                            "button",
                            {
                              type: "button", className: "lc-nav-btn", "aria-pressed": clockFmt.seconds,
                              onClick: () => updateClockFmt({ seconds: !clockFmt.seconds }),
                              style: {
                                appearance: "none", cursor: "pointer", font: "inherit",
                                fontSize: 10, fontWeight: 600, borderRadius: 999, padding: "2px 7px",
                                border: "1px solid " + (clockFmt.seconds ? accent : divider),
                                background: clockFmt.seconds ? accentSoft : "transparent",
                                color: clockFmt.seconds ? accent : textSoft,
                              },
                            },
                            t("showSeconds"),
                          ),
                          React.createElement(
                            "button",
                            {
                              type: "button", className: "lc-nav-btn", "aria-pressed": clockFmt.compact,
                              onClick: () => updateClockFmt({ compact: !clockFmt.compact }),
                              style: {
                                appearance: "none", cursor: "pointer", font: "inherit",
                                fontSize: 10, fontWeight: 600, borderRadius: 999, padding: "2px 7px",
                                border: "1px solid " + (clockFmt.compact ? accent : divider),
                                background: clockFmt.compact ? accentSoft : "transparent",
                                color: clockFmt.compact ? accent : textSoft,
                              },
                            },
                            t("compactClock"),
                          ),
                        ),
                        React.createElement("span", { style: { fontSize: 9.5, color: textMuted, whiteSpace: "nowrap" } }, t("dragHint")),
                      ),
                    )
                  : null,
                zoom === "day"
                  ? React.createElement(
                      "div",
                      { style: { ...S.grid, paddingBottom: 2 } },
                      weekdayHeaders.map((w, i) =>
                        React.createElement(
                          "div",
                          { key: "wk" + i, style: { ...S.wkHead, color: i >= 5 ? offRed : textMuted, opacity: i >= 5 ? 0.85 : 1 } },
                          w,
                        ),
                      ),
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
                      { style: { ...S.footCard, background: surfaceBg, border: "1px solid " + divider } },
                      React.createElement("div", { style: { ...S.footTitle, color: textMuted } }, t("nextHoliday")),
                      upcoming.map((p) =>
                        React.createElement(
                          "div",
                          { key: p.key + p.from, style: S.footRow },
                          React.createElement("span", { style: { width: 5, height: 5, borderRadius: "50%", background: offRed, flexShrink: 0 } }),
                          React.createElement("span", { style: { ...S.footName, color: textMain } }, t("holiday." + p.key)),
                          React.createElement("span", { style: { ...S.footRange, color: textSoft } }, rangeText(p)),
                          React.createElement(
                            "span",
                            { style: { ...S.footCount, color: accent, background: accentSoft } },
                            countdownText(p),
                          ),
                        ),
                      ),
                    )
                  : null,
                React.createElement(
                  "div",
                  { style: { ...S.quoteCard, background: surfaceBg, border: "1px solid " + divider, borderLeft: "2.5px solid " + accent } },
                  React.createElement(
                    "div",
                    { style: S.quoteTop },
                    React.createElement("div", { style: { ...S.footTitle, color: textMuted, marginBottom: 0 } }, t("quoteLabel")),
                    React.createElement(
                      "button",
                      {
                        type: "button",
                        style: { ...S.quoteBtn, color: textMuted },
                        className: "lc-nav-btn",
                        "aria-label": t("quoteShuffle"),
                        onClick: () => {
                          setQuoteOffset((v) => v + 1);
                          setShuffleTick((v) => v + 1);
                        },
                      },
                      React.createElement("span", { key: "sp" + shuffleTick, className: shuffleTick ? "lc-spin" : undefined, style: { display: "inline-flex" } }, React.createElement(RefreshIcon, null)),
                      t("quoteShuffle"),
                    ),
                  ),
                  React.createElement("div", { key: "q" + quoteIndex, className: "lc-quote-in", style: { ...S.quoteText, color: textMain } }, quoteText),
                  React.createElement("div", { style: { ...S.quoteSrc, color: textMuted } }, "— " + quoteSrc),
                ),
              ),
            )
          : null;

        const triggerStyle = {
          ...S.trigger,
          ...(dragPos
            ? { left: dragPos.x, top: dragPos.y, right: "auto", bottom: "auto", transition: "none", cursor: "grabbing" }
            : {
                left: isLeftCorner ? 16 : "auto",
                right: isLeftCorner ? "auto" : 16,
                top: isTopCorner ? 14 : "auto",
                bottom: isTopCorner ? "auto" : 14,
              }),
          color: textMain,
          background: skin.triggerBg || "var(--dsw-alias-button-floating-fill, var(--dsw-alias-bg-overlay))",
          boxShadow: isThemed
            ? (isLightSkin
                ? "0 6px 18px rgba(20,44,78,0.16), 0 0 0 1px " + skin.panelBorder + ", inset 0 1px 0 rgba(255,255,255,0.9)"
                : "0 6px 20px rgba(0,0,0,0.34), 0 0 0 1px " + skin.panelBorder + ", inset 0 1px 0 rgba(255,255,255,0.14)")
            : "0 4px 18px rgba(0,0,0,0.14), 0 0 0 1px var(--dsw-alias-border-l1), inset 0 1px 0 rgba(255,255,255,0.08)",
        };

        return ReactDOM.createPortal(
          React.createElement(
            React.Fragment,
            null,
            React.createElement(
              "style",
              null,
              ".lc-trigger:hover{transform:translateY(-1.5px);filter:brightness(1.04)}" +
                ".lc-trigger:active{transform:scale(0.97)}" +
                ".lc-panel-in{animation:lcPanelIn 0.22s cubic-bezier(0.22,1,0.36,1)}" +
                ".lc-nav-btn:hover{background:var(--lc-hover,color-mix(in srgb,var(--dsw-alias-label-primary) 7%,transparent))!important;color:var(--lc-text-main,var(--dsw-alias-label-primary))!important}" +
                ".lc-nav-btn:active{transform:scale(0.95)}" +
                ".lc-cell{appearance:none;border:0;background:none;font:inherit;color:inherit;padding:0;cursor:pointer;border-radius:9px}" +
                ".lc-cell:hover{background:var(--lc-hover,color-mix(in srgb,var(--dsw-alias-label-primary) 7%,transparent))!important}" +
                ".lc-swatch{appearance:none;transition:transform 0.14s cubic-bezier(0.22,1,0.36,1),box-shadow 0.14s ease}" +
                ".lc-swatch:hover{transform:scale(1.18)}" +
                ".lc-swatch:active{transform:scale(0.94)}" +
                ".lc-scroll::-webkit-scrollbar{width:5px}" +
                ".lc-scroll::-webkit-scrollbar-track{background:transparent}" +
                ".lc-scroll::-webkit-scrollbar-thumb{background:var(--lc-scroll-thumb,rgba(128,128,128,0.28));border-radius:999px}" +
                "@keyframes lcPanelIn{from{opacity:0;transform:translateY(10px) scale(0.965)}to{opacity:1;transform:none}}" +
                "@keyframes lcOutUp{from{transform:none;opacity:1}to{transform:translateY(-40px);opacity:0}}" +
                "@keyframes lcInUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}" +
                "@keyframes lcOutDown{from{transform:none;opacity:1}to{transform:translateY(40px);opacity:0}}" +
                "@keyframes lcInDown{from{transform:translateY(-40px);opacity:0}to{transform:none;opacity:1}}" +
                "@keyframes lcFadeOut{from{opacity:1}to{opacity:0}}" +
                "@keyframes lcFadeIn{from{opacity:0}to{opacity:1}}" +
                "@keyframes lcSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}" +
                "@keyframes lcTwinkle{0%,100%{opacity:0.45;transform:scale(0.9)}50%{opacity:1;transform:scale(1.12)}}" +
                ".lc-out-up{animation:lcOutUp 0.19s cubic-bezier(0.33,0,0.67,1) forwards}" +
                ".lc-in-up{animation:lcInUp 0.19s cubic-bezier(0.33,0,0.67,1)}" +
                ".lc-out-down{animation:lcOutDown 0.19s cubic-bezier(0.33,0,0.67,1) forwards}" +
                ".lc-in-down{animation:lcInDown 0.19s cubic-bezier(0.33,0,0.67,1)}" +
                ".lc-out-fade{animation:lcFadeOut 0.15s ease-out forwards}" +
                ".lc-in-fade{animation:lcFadeIn 0.15s ease-out}" +
                ".lc-quote-in{animation:lcFadeIn 0.25s ease-out}" +
                ".lc-spin{animation:lcSpin 0.36s cubic-bezier(0.22,1,0.36,1)}" +
                ".lc-twinkle{animation:lcTwinkle 3.2s ease-in-out infinite;transform-origin:center;transform-box:fill-box}" +
                "@keyframes lcSnow{0%{transform:translateY(-12px) translateX(0)}100%{transform:translateY(620px) translateX(var(--lc-drift,20px))}}" +
                ".lc-snow{animation:lcSnow linear infinite}" +
                "@keyframes lcSway{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}" +
                ".lc-sway{animation:lcSway 3.4s ease-in-out infinite}" +
                "@keyframes lcGold{0%{transform:translateY(-10px) translateX(0) rotate(0deg);opacity:0}12%{opacity:0.8}88%{opacity:0.75}100%{transform:translateY(520px) translateX(var(--lc-drift,18px)) rotate(280deg);opacity:0}}" +
                ".lc-gold-flake{animation:lcGold linear infinite}" +
                "@keyframes lcCloud{0%,100%{transform:translateX(0)}50%{transform:translateX(-6px)}}" +
                ".lc-cloud{animation:lcCloud 6s ease-in-out infinite}" +
                "@media (prefers-reduced-motion:reduce){.lc-snow,.lc-sway,.lc-twinkle,.lc-panel-in,.lc-spin,.lc-gold-flake,.lc-cloud{animation:none!important}}",
            ),
            React.createElement(
              "button",
              {
                ref: triggerRef, type: "button", style: triggerStyle, className: "lc-trigger",
                "aria-label": t("ariaTrigger"), "aria-expanded": open, onClick: toggle,
                onPointerDown: onTriggerPointerDown,
                "aria-haspopup": "dialog",
              },
              React.createElement(
                "span",
                { style: { ...S.triggerIcon, background: accentSoft } },
                React.createElement(TriggerBadgeIcon, { skinKey, accent, stroke: skinKey === "christmas" ? xmasPal.iconStroke : undefined }),
              ),
              React.createElement(
                "span",
                { style: S.triggerCol },
                React.createElement(
                  "span",
                  { style: { ...S.triggerTime, color: textMain } },
                  pad(bj.hour) + ":" + pad(bj.minute) + (clockFmt.seconds ? ":" + pad(bj.second) : ""),
                ),
                clockFmt.compact
                  ? null
                  : React.createElement("span", { style: { ...S.triggerDate, color: textSoft } }, triggerSub),
              ),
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
