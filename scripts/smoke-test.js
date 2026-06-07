const assert = require("assert");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const habitStore = require("../utils/habitStore");

const requiredFiles = [
  "README.md",
  "CONTRIBUTING.md",
  "CHANGELOG.md",
  ".github/workflows/ci.yml",
  ".gitattributes",
  ".gitignore",
  "app.json",
  "project.config.json",
  "pages/index/index.js",
  "pages/index/index.wxml",
  "pages/index/index.wxss",
  "utils/habitStore.js",
  "web-preview/index.html"
];

function read(filePath) {
  return fs.readFileSync(path.join(root, filePath), "utf8");
}

function assertFileExists(filePath) {
  assert.ok(fs.existsSync(path.join(root, filePath)), `${filePath} should exist`);
}

function runFileChecks() {
  requiredFiles.forEach(assertFileExists);

  const readme = read("README.md");
  assert.match(readme, /## 中文/);
  assert.match(readme, /## English/);
  assert.match(readme, /微信开发者工具/);
  assert.match(readme, /WeChat DevTools/);
  assert.match(readme, /project\.config\.json/);
  assert.match(readme, /Privacy/);
  assert.match(readme, /数据模型/);

  const appJson = JSON.parse(read("app.json"));
  assert.deepStrictEqual(appJson.pages, ["pages/index/index"]);

  const projectConfig = JSON.parse(read("project.config.json"));
  assert.strictEqual(projectConfig.compileType, "miniprogram");
  assert.strictEqual(projectConfig.srcMiniprogramRoot, "./");
  assert.ok(projectConfig.appid, "project.config.json should provide a preview AppID");

  const wxml = read("pages/index/index.wxml");
  ["handleToggle", "openCreateForm", "openEditForm", "resetSampleData"].forEach((marker) => {
    assert.ok(wxml.includes(marker), `index.wxml should include ${marker}`);
  });

  const preview = read("web-preview/index.html");
  ["localStorage", "toggleHabit", "openForm", "Delete", "Reset sample data"].forEach((marker) => {
    assert.ok(preview.includes(marker), `web preview should include ${marker}`);
  });
}

function runStateChecks() {
  const date = "2026-06-07";
  const habits = [
    {
      id: "walk",
      name: "Walk",
      icon: "🚶",
      target: "10 minutes",
      color: "#0ea5e9",
      createdAt: "2026-06-01",
      records: ["2026-06-05", "2026-06-06"]
    }
  ];

  const checked = habitStore.toggleHabit(habits, "walk", date);
  assert.deepStrictEqual(checked[0].records, ["2026-06-05", "2026-06-06", "2026-06-07"]);
  assert.strictEqual(habitStore.countStreak(checked[0], date), 3);
  assert.strictEqual(habitStore.isCheckedOn(checked[0], date), true);

  const undone = habitStore.toggleHabit(checked, "walk", date);
  assert.deepStrictEqual(undone[0].records, ["2026-06-05", "2026-06-06"]);
  assert.strictEqual(habitStore.countStreak(undone[0], date), 0);

  const added = habitStore.addHabit(undone, {
    name: "Journal",
    icon: "✍️",
    target: "3 lines",
    color: "#f97316"
  }, date);
  assert.strictEqual(added.length, 2);
  assert.strictEqual(added[1].name, "Journal");
  assert.deepStrictEqual(added[1].records, []);

  const updated = habitStore.updateHabit(added, added[1].id, {
    name: "Evening journal",
    target: "5 lines",
    icon: "📝"
  });
  assert.strictEqual(updated[1].name, "Evening journal");
  assert.strictEqual(updated[1].target, "5 lines");

  const overview = habitStore.getOverview(checked, date);
  assert.deepStrictEqual(overview, {
    total: 1,
    done: 1,
    completionRate: 100,
    bestStreak: 3,
    weeklyRate: 43
  });

  const decorated = habitStore.decorateHabits(checked, date);
  assert.strictEqual(decorated[0].checked, true);
  assert.strictEqual(decorated[0].weeklyCount, 3);
  assert.strictEqual(decorated[0].weeklyPercent, 43);

  const deleted = habitStore.deleteHabit(updated, added[1].id);
  assert.strictEqual(deleted.length, 1);
  assert.strictEqual(deleted[0].id, "walk");
}

function runStorageChecks() {
  const memory = {};
  const storage = {
    get(key) {
      return memory[key];
    },
    set(key, value) {
      memory[key] = value;
    }
  };

  habitStore.saveHabits(habitStore.defaultHabits, storage);
  const loaded = habitStore.loadHabits(storage);

  assert.strictEqual(loaded.length, habitStore.defaultHabits.length);
  loaded[0].records.push("2099-01-01");
  assert.notDeepStrictEqual(loaded, memory[habitStore.STORAGE_KEY], "loadHabits should return cloned data");
}

runFileChecks();
runStateChecks();
runStorageChecks();

console.log("Smoke tests passed");
