# dsh-lunar-clock · 农历时钟日历

[English](#english) · [中文](#中文)

---

## 中文

一个 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 插件：在界面角落放一个可拖拽的仿 Windows 任务栏时钟，实时显示时间与当天农历；点击展开一个 **Windows 11 风格的三级缩放日历**，带节日皮肤、交互式积雪与每日哲理选句。

### 功能

- **可拖拽四角吸附时钟**：实时显示时间（可选 `HH:MM` 或 `HH:MM:SS`）与日期、星期、当天农历/节日；支持**极简模式**，按住拖拽可吸附到屏幕四角并记住位置，面板随角落自适应展开方向
- **Win11 式三级缩放日历**：
  - 日视图：连续周条带月历，滚轮**一行一行滑动**（逐周缓动），每格标注农历日、节日、二十四节气；标题跟随可见行中的主导月份
  - 点标题「2026年12月」→ 月选择（4×3），再点 → 年选择（本年代 ±1）
  - 月/年选择层用滚轮与箭头翻页（年 / 十年）；日视图箭头一次翻一屏（6 行）
  - 支持键盘导航（`↑↓←→` 移动日期、`PageUp/PageDown` 翻屏、`Home` 回今天、`Esc` 关闭）
- **国务院放假调休标记**：休/班角标，数据照录国办发明电〔2024〕12号、〔2025〕7号、〔2026〕10号原文（覆盖 2025–2027 年 10 月）
- **近期假期倒计时**（面板底部）
- **每日一句（古今小众哲理）**：面板底部每天展示一条精选哲理原文，共 **168 条**（《幽梦影》《菜根谭》《小窗幽记》《围炉夜话》《传习录》《庄子》《淮南子》《世说新语》等古典名篇 + 汪曾祺、丰子恺、沈从文、钱锺书、杨绛、史铁生、鲁迅、朱光潜、林语堂、梁实秋等现代散文），可点「换一句」手动切换——全部内置离线
- **节日皮肤 & 调色盘抽屉**：点导航栏调色盘图标展开紧凑设置抽屉，切换皮肤、圣诞配色与时钟显示格式。「自动」模式随日历换肤——圣诞季（12.18–12.31）默认冰夜蓝底配迷你圣诞树与**可交互积雪**（雪花在底部慢慢堆积，鼠标滑过可拨开飞雪并清扫积雪），提供**冰夜 / 绯红 / 霜雪 / 松针** 4 套配色；春节期间（小年到元宵）红金底挂手绘灯笼与飘落金箔；中秋前后深蓝夜空明月与轻云；国庆周中国红金星；所有偏好本地记忆
- **点任意日期查看详情**：面板头部展示该日的完整农历、节气、干支生肖年，以及法定放假 / 调休补班徽章
- 农历与节气由天文算法本地计算（1900–2100 年），**不联网、不读写任何数据**
- 中英双语界面，跟随宿主语言

### 安装

在 DeepSeek Harness 的 **插件（Plugins）** 页面添加插件，填入安装来源：

```
git+https://github.com/nameYuri/dsh-lunar-clock.git
```

或在会话中让 Agent 执行 `plugin_manager install_bundle` 并传入上面的地址。

要求 DSH 版本 0.3.0-rc.4 ~ 0.4.x（`engines.dsh` 声明为 `>=0.3.0-rc.4 <0.5.0`；已在 0.3.0-rc.4 与 0.4.0-rc.1 上实测激活）。

### 使用

- 默认停靠右下角，**按住时钟胶囊可拖拽至屏幕四角自动吸附**；点击展开/收起日历面板（Esc 或点击外部关闭）
- 面板内滚轮 = 逐行滚动日历；点任意日期查看详情（灰色的邻月日期只是参照，点击只选中不跳动）
- 展开后可用方向键 `↑↓←→` 切日期、`PageUp/PageDown` 翻屏、`Home` 或「今天」按钮回到当月当天
- 点导航栏调色盘图标可切换皮肤、圣诞配色、显示秒数与极简时钟
- 关闭插件后浮层完全移除，不留后台任务

### 数据与准确性

- 农历月与二十四节气：天文算法本地计算，1900–2100 年有效
- 放假调休：照录国务院三份官方通知原文；2027 年 10 月之后暂无数据（官方通知每年 11 月发布，届时欢迎 PR）
- `dev/` 下有引擎锚点测试、节假日数据断言（29 项）、日历数学测试（28 项）、名言校验（6 项）与皮肤逻辑测试（29 项），用 Node 直接运行即可，例如：
  `node dev/test-inline.cjs`

### 目录结构

```
client.js          界面与全部交互（单文件自包含，无构建步骤）
index.js           Host 侧入口
cordis.patch.yml   插件注册补丁
locale/            中英文案与插件管理器元数据
docs/              详情页文档与预览图
dev/               开发测试脚本（不随包分发）
```

### License

MIT © nameYuri

---

## English

A [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) plugin that adds a draggable Windows-taskbar-style clock showing the live time and today's Chinese lunar date, expanding into a **Windows 11 style three-level zoom calendar** with seasonal skins, interactive snow, and curated daily quotes.

### Features

- **Draggable 4-corner clock pill**: live `HH:MM` (or `HH:MM:SS`) time plus date, weekday and today's lunar caption; supports **minimal mode** and snaps to any screen corner with local persistence while the panel adapts its open direction
- **Win11-style zoomable calendar**:
  - Day view: continuous week-strip calendar — the wheel scrolls **row by row** with eased snapping; lunar captions, festivals and the 24 solar terms on every cell; the title follows the month owning most visible rows
  - Click the title ("December 2026") → month picker (4×3) → year picker (decade ±1)
  - In the pickers, wheel and arrows page by year / decade; in the day strip the arrows page one screen (6 rows)
  - Keyboard navigation (`Arrow` keys to move date, `PageUp`/`PageDown` to page, `Home` for today, `Esc` to close)
- **Official PRC holiday adjustments**: 休/班 (off/work) corner badges, transcribed verbatim from the State Council notices 国办发明电〔2024〕12号, 〔2025〕7号 and 〔2026〕10号 (covering 2025 through October 2027)
- **Upcoming-holiday countdowns** at the panel footer
- **Quote of the day (niche philosophical collection)**: **168 curated lines** spanning classical essays (*Youmengying*, *Caigentan*, *Xiaochuang Youji*, *Chuanxilu*, *Zhuangzi*, *Huainanzi*, *Shishuo Xinyu*) and modern Chinese prose (Wang Zengqi, Feng Zikai, Shen Congwen, Qian Zhongshu, Yang Jiang, Shi Tiesheng, Lu Xun, Zhu Guangqian, Lin Yutang, Liang Shiqiu), with a shuffle button; all bundled offline
- **Seasonal skins & palette drawer**: click the palette icon in the nav bar to switch skins, Christmas palettes, and clock display options. "Auto" follows the calendar — snowy midnight blue with a miniature Christmas tree and **interactive accumulating snow** (drifts build up along the bottom ledge and sweeping the cursor scatters puffs away) plus 4 palettes (**Night / Ruby / Frost / Pine**) in the Christmas season (Dec 18–31), crimson and gold with swaying SVG lanterns and drifting gold flakes from Little New Year through the Lantern Festival, a moonlit night with drifting clouds around Mid-Autumn, and festive red with golden stars for the National Day week; all preferences persist locally
- **Click any day for details**: the header shows that day's full lunar date, solar term, ganzhi/zodiac year, and official holiday/workday badge
- Lunar months and solar terms are computed locally with astronomical algorithms (valid 1900–2100); **no network, no data access**
- Bilingual UI (zh/en) following the host locale

### Installation

In DeepSeek Harness, open **Plugins** and add a plugin with this source:

```
git+https://github.com/nameYuri/dsh-lunar-clock.git
```

or ask the agent in a session to run `plugin_manager install_bundle` with that URL.

Requires DSH 0.3.0-rc.4 through 0.4.x (`engines.dsh` declares `>=0.3.0-rc.4 <0.5.0`; activation verified on both 0.3.0-rc.4 and 0.4.0-rc.1).

### Usage

- Docks at the bottom-right by default — **drag the clock pill to snap it to any corner**; click it to expand/collapse the panel (Esc or clicking outside closes it)
- Scrolling inside the panel glides the calendar row by row; clicking any day shows its details (greyed adjacent-month days are reference only — clicking one just selects it, nothing jumps)
- Use `Arrow` keys to move the selected date, `PageUp`/`PageDown` to page, and `Home` or the "Today" button to return to today
- Click the palette icon in the nav bar to change skins, Christmas palettes, seconds display, and minimal mode
- Disabling the plugin removes the overlay completely; no background task remains

### Data and accuracy

- Lunar months and solar terms: computed locally by astronomical algorithms, accurate for 1900–2100
- Holiday adjustments: verbatim transcripts of the official State Council notices; nothing after October 2027 exists yet (notices are published every November — PRs welcome then)
- `dev/` contains engine anchor tests, holiday-data assertions (29), calendar-math tests (28), quote checks (6) and skin tests (29), runnable with plain Node, e.g. `node dev/test-inline.cjs`

### License

MIT © nameYuri
