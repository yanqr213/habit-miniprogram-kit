# habit-miniprogram-kit

## 中文

`habit-miniprogram-kit` 是一个可公开发布的微信小程序 / 网页预览双形态习惯追踪项目。它不依赖后端、不需要构建工具，适合用作个人习惯打卡产品原型、课程练习、微信小程序入门项目，或需要本地优先数据模型的轻量应用起点。

### 真实使用场景

- 个人记录喝水、阅读、运动、早睡等日常习惯。
- 教学场景演示微信小程序页面结构、状态管理和本地存储。
- 产品原型场景快速验证习惯 CRUD、打卡、撤销和统计反馈。
- 开发者把 `utils/habitStore.js` 迁移到云开发、登录体系或多端项目中继续扩展。

### 功能清单

- 习惯 CRUD：新增、编辑、删除习惯。
- 今日打卡与撤销：点击习惯卡片即可切换当天记录。
- 统计面板：今日完成率、完成数量、最佳连续天数、近 7 天完成率。
- 单项进度：每个习惯显示连续天数和近 7 天进度条。
- 本地存储：微信小程序使用 `wx.setStorageSync`，网页预览使用 `localStorage`。
- 示例数据：首次打开自动加载 3 个示例习惯及历史记录。
- 网页预览：`web-preview/index.html` 可直接在浏览器打开，移动端尺寸可用。
- 无构建依赖：只需要 Node.js 运行 smoke test。

### 本地运行

网页预览：

```bash
start web-preview/index.html
```

或在 macOS / Linux 中直接用浏览器打开 `web-preview/index.html`。数据会保存在当前浏览器的 `localStorage` 中。

运行检查：

```bash
node scripts/smoke-test.js
```

### 微信开发者工具导入

1. 打开微信开发者工具。
2. 选择“导入项目”。
3. 项目目录选择本仓库根目录。
4. 仓库自带 `project.config.json`，默认使用 `touristappid` 方便本地预览；正式开发时请替换为自己的小程序 AppID。
5. 编译后进入首页即可使用习惯列表、打卡、编辑、删除和重置示例数据。

### 数据模型

习惯数据以数组形式存储：

```js
{
  id: "water",
  name: "Drink water",
  icon: "💧",
  target: "8 glasses",
  color: "#0ea5e9",
  createdAt: "2026-06-01",
  records: ["2026-06-03", "2026-06-04"]
}
```

字段说明：

- `id`：本地唯一标识。
- `name`：习惯名称，最长 24 个字符。
- `icon`：展示用 emoji 或短文本。
- `target`：每日目标描述，最长 36 个字符。
- `color`：卡片图标和进度条颜色。
- `createdAt`：创建日期，格式为 `YYYY-MM-DD`。
- `records`：已打卡日期列表，格式为 `YYYY-MM-DD`。

### 隐私说明

本项目默认不连接任何服务器，不收集、不上传、不共享用户数据。所有习惯和打卡记录只保存在用户设备本地。清理微信小程序缓存、浏览器站点数据或点击“Reset sample data”会影响本地数据。若你接入云开发、登录或分析服务，请在发布前补充自己的隐私政策和授权说明。

### 开发结构

```text
habit-miniprogram-kit/
├── .github/workflows/ci.yml
├── app.js
├── app.json
├── app.wxss
├── pages/index/
│   ├── index.js
│   ├── index.json
│   ├── index.wxml
│   └── index.wxss
├── scripts/smoke-test.js
├── utils/habitStore.js
└── web-preview/index.html
```

- `utils/habitStore.js`：共享状态函数、数据规范化、统计、CRUD 和存储适配。
- `pages/index/*`：微信小程序首页。
- `web-preview/index.html`：独立浏览器预览页面。
- `scripts/smoke-test.js`：无依赖 smoke test。

### 限制

- 当前是本地优先项目，不含账号体系、云同步、推送提醒或多人协作。
- 网页预览为了保持单文件和无构建依赖，复制了核心逻辑；生产级多端项目建议抽出共享包。
- 微信小程序表单没有接入复杂校验、日期补签、月历视图或数据导出。
- 示例数据日期固定，真实使用时会在当天产生新的记录。

## English

`habit-miniprogram-kit` is a publishable dual-mode habit tracker for WeChat Mini Program and browser preview. It has no backend and no build step, making it useful as a personal habit-tracking starter, a teaching project, a Mini Program reference, or a local-first product prototype.

### Real Use Cases

- Track daily habits such as water, reading, movement, sleep, or journaling.
- Teach WeChat Mini Program page structure, local state, and storage.
- Prototype habit CRUD, check-ins, undo, and stats feedback.
- Reuse `utils/habitStore.js` before moving data to cloud development, login, or a larger multi-platform app.

### Features

- Habit CRUD: create, edit, and delete habits.
- Check in and undo: tap a habit card to toggle today's record.
- Stats panel: today's completion rate, checked count, best streak, and 7-day completion rate.
- Per-habit progress: streak and 7-day progress bar.
- Local storage: `wx.setStorageSync` in WeChat Mini Program and `localStorage` in browser preview.
- Sample data: three bundled habits with historical records.
- Browser preview: `web-preview/index.html` runs directly in a browser and works on mobile widths.
- No build dependencies: only Node.js is needed for the smoke test.

### Local Run

Browser preview on Windows:

```bash
start web-preview/index.html
```

On macOS / Linux, open `web-preview/index.html` with your browser. Data is stored in the current browser's `localStorage`.

Run checks:

```bash
node scripts/smoke-test.js
```

### Import Into WeChat DevTools

1. Open WeChat DevTools.
2. Choose Import Project.
3. Select this repository root as the project directory.
4. The repository includes `project.config.json` with `touristappid` for local preview; replace it with your own Mini Program AppID for real development.
5. Compile and use the homepage to create, check, edit, delete, or reset sample habits.

### Data Model

Habits are stored as an array:

```js
{
  id: "water",
  name: "Drink water",
  icon: "💧",
  target: "8 glasses",
  color: "#0ea5e9",
  createdAt: "2026-06-01",
  records: ["2026-06-03", "2026-06-04"]
}
```

Fields:

- `id`: local unique identifier.
- `name`: habit name, up to 24 characters.
- `icon`: display emoji or short text.
- `target`: daily target label, up to 36 characters.
- `color`: icon and progress color.
- `createdAt`: creation date in `YYYY-MM-DD`.
- `records`: checked-in dates in `YYYY-MM-DD`.

### Privacy

The project does not connect to any server by default. It does not collect, upload, or share user data. Habits and check-in records stay on the user's device. Clearing Mini Program cache, browser site data, or using "Reset sample data" affects local data. If you add cloud storage, login, analytics, or reminders, add your own privacy policy before publishing.

### Project Structure

```text
habit-miniprogram-kit/
├── .github/workflows/ci.yml
├── app.js
├── app.json
├── app.wxss
├── pages/index/
│   ├── index.js
│   ├── index.json
│   ├── index.wxml
│   └── index.wxss
├── scripts/smoke-test.js
├── utils/habitStore.js
└── web-preview/index.html
```

- `utils/habitStore.js`: shared state functions, normalization, stats, CRUD, and storage adapters.
- `pages/index/*`: WeChat Mini Program homepage.
- `web-preview/index.html`: standalone browser preview.
- `scripts/smoke-test.js`: dependency-free smoke test.

### Limits

- Local-first only: no account system, cloud sync, push reminders, or collaboration.
- The browser preview duplicates core logic to stay single-file and build-free; a production multi-platform app should extract a shared package.
- The Mini Program form does not include advanced validation, backfilling, calendar views, or export.
- Sample data uses fixed historical dates; real usage creates records for the current day.

## License

MIT
