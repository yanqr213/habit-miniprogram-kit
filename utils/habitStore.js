const STORAGE_KEY = "habit-miniprogram-kit:v1";

const defaultHabits = [
  {
    id: "water",
    name: "Drink water",
    icon: "💧",
    target: "8 glasses",
    color: "#0ea5e9",
    createdAt: "2026-06-01",
    records: ["2026-06-03", "2026-06-04", "2026-06-05", "2026-06-06"]
  },
  {
    id: "read",
    name: "Read",
    icon: "📖",
    target: "20 minutes",
    color: "#7c3aed",
    createdAt: "2026-06-02",
    records: ["2026-06-04", "2026-06-05", "2026-06-06"]
  },
  {
    id: "move",
    name: "Move",
    icon: "🏃",
    target: "15 minutes",
    color: "#16a34a",
    createdAt: "2026-06-03",
    records: ["2026-06-05"]
  }
];

const palette = ["#0ea5e9", "#7c3aed", "#16a34a", "#f97316", "#dc2626", "#0891b2"];

function todayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shiftDate(dateKey, offset) {
  const date = new Date(`${dateKey}T00:00:00`);
  date.setDate(date.getDate() + offset);
  return todayKey(date);
}

function cloneHabits(habits) {
  return normalizeHabits(habits).map((habit) => ({
    ...habit,
    records: [...habit.records]
  }));
}

function normalizeRecordList(records) {
  return Array.from(new Set(Array.isArray(records) ? records : []))
    .filter((record) => /^\d{4}-\d{2}-\d{2}$/.test(record))
    .sort();
}

function normalizeHabit(habit, index = 0) {
  const now = todayKey();
  const name = String(habit && habit.name ? habit.name : "New habit").trim().slice(0, 24);
  const target = String(habit && habit.target ? habit.target : "Daily").trim().slice(0, 36);
  const icon = String(habit && habit.icon ? habit.icon : "⭐").trim().slice(0, 4);
  const id = String(habit && habit.id ? habit.id : createHabitId(name)).trim();

  return {
    id,
    name,
    icon,
    target,
    color: habit && habit.color ? habit.color : palette[index % palette.length],
    createdAt: habit && habit.createdAt ? habit.createdAt : now,
    records: normalizeRecordList(habit && habit.records)
  };
}

function normalizeHabits(habits) {
  if (!Array.isArray(habits)) {
    return cloneHabits(defaultHabits);
  }

  return habits.map(normalizeHabit);
}

function createHabitId(name = "habit") {
  const slug = String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 24);
  const suffix = Date.now().toString(36).slice(-5);
  return `${slug || "habit"}-${suffix}`;
}

function readFromStorage(storage) {
  if (!storage || typeof storage.get !== "function") {
    return cloneHabits(defaultHabits);
  }

  const saved = storage.get(STORAGE_KEY);
  if (Array.isArray(saved) && saved.length > 0) {
    return cloneHabits(saved);
  }

  return cloneHabits(defaultHabits);
}

function writeToStorage(storage, habits) {
  if (!storage || typeof storage.set !== "function") {
    return;
  }

  storage.set(STORAGE_KEY, cloneHabits(habits));
}

function createWxStorage() {
  if (typeof wx === "undefined") {
    return null;
  }

  return {
    get(key) {
      return wx.getStorageSync(key);
    },
    set(key, value) {
      wx.setStorageSync(key, value);
    }
  };
}

function isCheckedOn(habit, dateKey = todayKey()) {
  return normalizeRecordList(habit.records).includes(dateKey);
}

function countStreak(habit, dateKey = todayKey()) {
  const records = normalizeRecordList(habit.records);
  let streak = 0;
  let cursor = dateKey;

  while (records.includes(cursor)) {
    streak += 1;
    cursor = shiftDate(cursor, -1);
  }

  return streak;
}

function countRecordsInWindow(habit, endDateKey = todayKey(), days = 7) {
  const records = normalizeRecordList(habit.records);
  let count = 0;

  for (let index = 0; index < days; index += 1) {
    if (records.includes(shiftDate(endDateKey, -index))) {
      count += 1;
    }
  }

  return count;
}

function getCompletionRate(habits, dateKey = todayKey()) {
  if (!habits.length) {
    return 0;
  }

  const checked = habits.filter((habit) => isCheckedOn(habit, dateKey)).length;
  return Math.round((checked / habits.length) * 100);
}

function getOverview(habits, dateKey = todayKey()) {
  const normalized = cloneHabits(habits);
  const total = normalized.length;
  const done = normalized.filter((habit) => isCheckedOn(habit, dateKey)).length;
  const bestStreak = normalized.reduce((max, habit) => Math.max(max, countStreak(habit, dateKey)), 0);
  const weeklyDone = normalized.reduce((sum, habit) => sum + countRecordsInWindow(habit, dateKey, 7), 0);
  const weeklyGoal = total * 7;

  return {
    total,
    done,
    completionRate: total ? Math.round((done / total) * 100) : 0,
    bestStreak,
    weeklyRate: weeklyGoal ? Math.round((weeklyDone / weeklyGoal) * 100) : 0
  };
}

function decorateHabits(habits, dateKey = todayKey()) {
  return cloneHabits(habits).map((habit) => ({
    ...habit,
    checked: isCheckedOn(habit, dateKey),
    streak: countStreak(habit, dateKey),
    weeklyCount: countRecordsInWindow(habit, dateKey, 7),
    weeklyPercent: Math.round((countRecordsInWindow(habit, dateKey, 7) / 7) * 100)
  }));
}

function toggleHabit(habits, habitId, dateKey = todayKey()) {
  return cloneHabits(habits).map((habit) => {
    if (habit.id !== habitId) {
      return habit;
    }

    const hasRecord = habit.records.includes(dateKey);
    const records = hasRecord
      ? habit.records.filter((record) => record !== dateKey)
      : normalizeRecordList([...habit.records, dateKey]);

    return {
      ...habit,
      records
    };
  });
}

function addHabit(habits, input, dateKey = todayKey()) {
  const next = cloneHabits(habits);
  const habit = normalizeHabit(
    {
      id: createHabitId(input.name),
      name: input.name,
      icon: input.icon,
      target: input.target,
      color: input.color || palette[next.length % palette.length],
      createdAt: dateKey,
      records: []
    },
    next.length
  );

  return [...next, habit];
}

function updateHabit(habits, habitId, input) {
  return cloneHabits(habits).map((habit, index) => {
    if (habit.id !== habitId) {
      return habit;
    }

    return normalizeHabit(
      {
        ...habit,
        name: input.name || habit.name,
        icon: input.icon || habit.icon,
        target: input.target || habit.target,
        color: input.color || habit.color
      },
      index
    );
  });
}

function deleteHabit(habits, habitId) {
  return cloneHabits(habits).filter((habit) => habit.id !== habitId);
}

function resetHabits() {
  return cloneHabits(defaultHabits);
}

function loadHabits(storage = createWxStorage()) {
  return readFromStorage(storage);
}

function saveHabits(habits, storage = createWxStorage()) {
  writeToStorage(storage, habits);
}

module.exports = {
  STORAGE_KEY,
  addHabit,
  cloneHabits,
  countRecordsInWindow,
  countStreak,
  createHabitId,
  decorateHabits,
  defaultHabits,
  deleteHabit,
  getCompletionRate,
  getOverview,
  isCheckedOn,
  loadHabits,
  normalizeHabits,
  palette,
  resetHabits,
  saveHabits,
  shiftDate,
  todayKey,
  toggleHabit,
  updateHabit
};
