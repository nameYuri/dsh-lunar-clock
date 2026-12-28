# dsh-lunar-clock · 农历时钟日历

[English](#english) · [中文](#中文)

---

## 中文

一个 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 插件：在界面右下角放一个仿 Windows 任务栏的时钟，实时显示时间与当天农历；点击展开一个 **Windows 11 风格的三级缩放日历**。

### 功能

- **右下角时钟小部件**：HH:MM 实时时间 + 日期、星期、当天农历/节日
- **Win11 式三级缩放日历**：
  - 日视图：连续周条带月历，滚轮**一行一行滑动**（逐周缓动），每格标注农历日、节日、二十四节气；标题跟随可见行中的主导月份
  - 点标题「2026年12月」→ 月选择（4×3），再点 → 年选择（本年代 ±1）
  - 月/年选择层用滚轮与箭头翻页（年 / 十年）；日视图箭头一次翻一屏（6 行）
- **国务院放假调休标记**：休/班角标，数据照录国办发明电〔2024〕12号、〔2025〕7号、〔2026〕10号原文（覆盖 2025–2027 年 10 月）
- **近期假期倒计时**（面板底部）
- **每日一句**：面板底部每天展示一条名著经典原文（论语/孟子/老庄/史记/周易/唐诗宋词/四大名著，共 170 条，按一年中的日序轮换，一年内不重样），可点「换一句」手动切换——全部内置离线
- **节日皮肤**：面板底部单行色点可切换皮肤。「自动」模式随日历换肤——圣诞季（12.18–12.31）默认冰夜蓝底配迷你圣诞树与**可交互积雪**（雪花会在底部慢慢堆积，鼠标滑过会拨开飞雪并清扫积雪），且提供**冰夜 / 绯红 / 霜雪 / 松针** 4 套配色；春节期间（小年到元宵）红金底挂手绘灯笼、中秋前后深蓝夜空明月与星芒、国庆周中国红金星；每套皮肤自带高对比度配色，选择本地记忆
- **点任意日期查看详情**：面板头部切换为该日的完整农历、节气、干支生肖年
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

- 时钟固定在界面右下角；点击展开/收起日历面板（Esc 或点击外部关闭）
- 面板内滚轮 = 逐行滚动日历；点任意日期查看详情（灰色的邻月日期只是参照，点击只选中不跳动）
- 「今天」按钮回到当月当天
- 关闭插件后浮层完全移除，不留后台任务

### 数据与准确性

- 农历月与二十四节气：天文算法本地计算，1900–2100 年有效
- 放假调休：照录国务院三份官方通知原文；2027 年 10 月之后暂无数据（官方通知每年 11 月发布，届时欢迎 PR）
- `dev/` 下有引擎锚点测试（18 项）、节假日数据断言（29 项）、日历数学测试（13 项），用 Node 直接运行即可，例如：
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

A [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) plugin that adds a Windows-taskbar-style clock at the bottom-right corner showing the live time and today's Chinese lunar date, expanding into a **Windows 11 style three-level zoom calendar**.

### Features

- **Bottom-right clock pill**: live HH:MM time plus date, weekday and today's lunar caption
- **Win11-style zoomable calendar**:
  - Day view: continuous week-strip calendar — the wheel scrolls **row by row** with eased snapping; lunar captions, festivals and the 24 solar terms on every cell; the title follows the month owning most visible rows
  - Click the title ("December 2026") → month picker (4×3) → year picker (decade ±1)
  - In the pickers, wheel and arrows page by year / decade; in the day strip the arrows page one screen (6 rows)
- **Official PRC holiday adjustments**: 休/班 (off/work) corner badges, transcribed verbatim from the State Council notices 国办发明电〔2024〕12号, 〔2025〕7号 and 〔2026〕10号 (covering 2025 through October 2027)
- **Upcoming-holiday countdowns** at the panel footer
- **Quote of the day**: a verbatim line from Chinese classics at the panel bottom (Analects, Mencius, Laozi/Zhuangzi, Records of the Grand Historian, the Book of Changes, Tang/Song poetry and the four great novels — 170 entries rotating by day-of-year, no repeats within a year), with a shuffle button; all bundled offline
- **Seasonal skins**: switchable via a compact swatch bar at the panel bottom. "Auto" follows the calendar — snowy midnight blue with a miniature Christmas tree and **interactive accumulating snow** (drifts build up along the bottom ledge and sweeping the cursor scatters puffs away) plus 4 palettes (**Night / Ruby / Frost / Pine**) in the Christmas season (Dec 18–31), crimson and gold with swaying SVG lanterns from Little New Year through the Lantern Festival, a moonlit night with twinkling stars around Mid-Autumn, and festive red with golden stars for the National Day week; every skin ships a high-contrast palette, and manual picks persist locally
- **Click any day for details**: the header switches to that day's full lunar date, solar term and ganzhi/zodiac year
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

- The clock sits at the bottom-right corner; click it to expand/collapse the panel (Esc or clicking outside closes it)
- Scrolling inside the panel glides the calendar row by row; clicking any day shows its details (greyed adjacent-month days are reference only — clicking one just selects it, nothing jumps)
- The "Today" button returns to the current month and day
- Disabling the plugin removes the overlay completely; no background task remains

### Data and accuracy

- Lunar months and solar terms: computed locally by astronomical algorithms, accurate for 1900–2100
- Holiday adjustments: verbatim transcripts of the official State Council notices; nothing after October 2027 exists yet (notices are published every November — PRs welcome then)
- `dev/` contains engine anchor tests (18), holiday-data assertions (29) and calendar-math tests (13), runnable with plain Node, e.g. `node dev/test-inline.cjs`

### License

MIT © nameYuri
