const habitStore = require("../../utils/habitStore");

const emptyDraft = {
  id: "",
  name: "",
  icon: "⭐",
  target: "",
  color: "#0ea5e9"
};

Page({
  data: {
    today: "",
    habits: [],
    overview: {
      total: 0,
      done: 0,
      completionRate: 0,
      bestStreak: 0,
      weeklyRate: 0
    },
    formOpen: false,
    editingId: "",
    draft: { ...emptyDraft }
  },

  onLoad() {
    this.refresh();
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const today = habitStore.todayKey();
    const storedHabits = habitStore.loadHabits();

    this.setData({
      today,
      habits: habitStore.decorateHabits(storedHabits, today),
      overview: habitStore.getOverview(storedHabits, today)
    });
  },

  persist(habits) {
    habitStore.saveHabits(habits);
    this.refresh();
  },

  handleToggle(event) {
    const habitId = event.currentTarget.dataset.id;
    const habits = habitStore.toggleHabit(habitStore.loadHabits(), habitId, this.data.today);
    this.persist(habits);
  },

  openCreateForm() {
    this.setData({
      formOpen: true,
      editingId: "",
      draft: { ...emptyDraft }
    });
  },

  openEditForm(event) {
    const habitId = event.currentTarget.dataset.id;
    const habit = habitStore.loadHabits().find((item) => item.id === habitId);

    if (!habit) {
      return;
    }

    this.setData({
      formOpen: true,
      editingId: habit.id,
      draft: {
        id: habit.id,
        name: habit.name,
        icon: habit.icon,
        target: habit.target,
        color: habit.color
      }
    });
  },

  closeForm() {
    this.setData({
      formOpen: false,
      editingId: "",
      draft: { ...emptyDraft }
    });
  },

  handleDraftInput(event) {
    const field = event.currentTarget.dataset.field;
    this.setData({
      [`draft.${field}`]: event.detail.value
    });
  },

  saveDraft() {
    const draft = {
      ...this.data.draft,
      name: this.data.draft.name.trim(),
      target: this.data.draft.target.trim(),
      icon: this.data.draft.icon.trim() || "⭐"
    };

    if (!draft.name || !draft.target) {
      wx.showToast({
        title: "Name and target are required",
        icon: "none"
      });
      return;
    }

    const current = habitStore.loadHabits();
    const habits = this.data.editingId
      ? habitStore.updateHabit(current, this.data.editingId, draft)
      : habitStore.addHabit(current, draft, this.data.today);

    this.persist(habits);
    this.closeForm();
  },

  deleteHabit(event) {
    const habitId = event.currentTarget.dataset.id;

    wx.showModal({
      title: "Delete habit?",
      content: "This removes its local check-in history from this device.",
      confirmColor: "#dc2626",
      success: (result) => {
        if (result.confirm) {
          this.persist(habitStore.deleteHabit(habitStore.loadHabits(), habitId));
          this.closeForm();
        }
      }
    });
  },

  resetSampleData() {
    wx.showModal({
      title: "Reset sample data?",
      content: "Your local habits will be replaced with the bundled sample habits.",
      success: (result) => {
        if (result.confirm) {
          this.persist(habitStore.resetHabits());
        }
      }
    });
  }
});
