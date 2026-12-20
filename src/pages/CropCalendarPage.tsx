import React, { useMemo, useState } from "react";
import {
  CalendarCheck2,
  CheckCircle2,
  Circle,
  Droplets,
  Info,
  Leaf,
  Plus,
  SearchCheck,
  Sprout,
  Trash2,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { CalendarTaskItem } from "../types/krishi";

const CATEGORY_OPTIONS: CalendarTaskItem["category"][] = [
  "Sowing",
  "Irrigation",
  "Nutrition",
  "Pest Check",
  "Harvest",
  "Custom",
];

function addDays(dateStr: string, days: number): string {
  const base = new Date(dateStr);
  if (Number.isNaN(base.getTime())) return new Date().toISOString().slice(0, 10);
  return new Date(base.getTime() + days * 86400000).toISOString().slice(0, 10);
}

export const CropCalendarPage: React.FC = () => {
  const {
    plantedCrops,
    calendarTasks,
    addCalendarTask,
    toggleCalendarTask,
    deleteCalendarTask,
    getCropLabel,
    t,
  } = useApp();

  const [showAddForm, setShowAddForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "completed">("all");
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<CalendarTaskItem["category"]>("Custom");
  const [newDueDate, setNewDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [newCropId, setNewCropId] = useState(plantedCrops[0]?.id || "");
  const [newNotes, setNewNotes] = useState("");

  // Auto-generate practical, non-chemical milestone reminders from active planted crops
  const autoMilestones = useMemo<CalendarTaskItem[]>(() => {
    const items: CalendarTaskItem[] = [];
    plantedCrops
      .filter((c) => c.status !== "Sold" && c.status !== "Harvested")
      .forEach((crop) => {
        const cropLabel = getCropLabel(crop.cropId);
        const dur = crop.durationDays || 105;
        const checkpoints: Array<{
          suffix: string;
          offset: number;
          category: CalendarTaskItem["category"];
          title: string;
          notes: string;
        }> = [
          {
            suffix: "est",
            offset: 12,
            category: "Irrigation",
            title: `${cropLabel}: Early moisture & gap-filling check`,
            notes: "Verify even soil moisture around roots and replace weak seedlings.",
          },
          {
            suffix: "nut",
            offset: Math.round(dur * 0.3),
            category: "Nutrition",
            title: `${cropLabel}: Vegetative stage nutrition review`,
            notes: "Check leaf color and soil test recommendations before applying split nutrients.",
          },
          {
            suffix: "ipm",
            offset: Math.round(dur * 0.5),
            category: "Pest Check",
            title: `${cropLabel}: Leaf underside & sticky trap inspection`,
            notes: "Scout early morning for pests; use IPM traps and confirm any treatment with local KVK.",
          },
          {
            suffix: "harv",
            offset: Math.max(dur - 7, 14),
            category: "Harvest",
            title: `${cropLabel}: Prepare harvest & check mandi prices`,
            notes: "Review Current Market Prices and Nearby Mandis before booking transport.",
          },
        ];

        checkpoints.forEach((cp) => {
          const id = `auto-${crop.id}-${cp.suffix}`;
          if (!calendarTasks.some((ct) => ct.id === id)) {
            items.push({
              id,
              cropRecordId: crop.id,
              cropId: crop.cropId,
              cropName: crop.cropName,
              title: cp.title,
              category: cp.category,
              dueDate: addDays(crop.plantingDate, cp.offset),
              notes: cp.notes,
              completed: false,
              isCustom: false,
            });
          }
        });
      });
    return items;
  }, [plantedCrops, calendarTasks, getCropLabel]);

  const allTasks = useMemo(() => {
    const merged = [...calendarTasks, ...autoMilestones];
    return merged
      .filter((task) => {
        if (filterStatus === "pending") return !task.completed;
        if (filterStatus === "completed") return task.completed;
        return true;
      })
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [calendarTasks, autoMilestones, filterStatus]);

  const pendingCount = [...calendarTasks, ...autoMilestones].filter((x) => !x.completed).length;
  const completedCount = calendarTasks.filter((x) => x.completed).length;

  const handleToggle = (task: CalendarTaskItem) => {
    if (task.id.startsWith("auto-") && !calendarTasks.some((c) => c.id === task.id)) {
      // Persist milestone into state as completed
      addCalendarTask({ ...task, completed: true, isCustom: false });
      return;
    }
    toggleCalendarTask(task.id);
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const matchedCrop = plantedCrops.find((c) => c.id === newCropId);
    addCalendarTask({
      id: `task-${Date.now()}`,
      cropRecordId: matchedCrop?.id,
      cropId: matchedCrop?.cropId,
      cropName: matchedCrop?.cropName,
      title: newTitle.trim(),
      category: newCategory,
      dueDate: newDueDate,
      notes: newNotes.trim() || undefined,
      completed: false,
      isCustom: true,
    });
    setNewTitle("");
    setNewNotes("");
    setShowAddForm(false);
  };

  const categoryIcon = (cat: CalendarTaskItem["category"]) => {
    switch (cat) {
      case "Irrigation":
        return <Droplets className="w-4 h-4 text-[#0284C7]" />;
      case "Nutrition":
        return <Leaf className="w-4 h-4 text-[#16A34A]" />;
      case "Pest Check":
        return <SearchCheck className="w-4 h-4 text-[#D99B26]" />;
      case "Harvest":
        return <Sprout className="w-4 h-4 text-[#1B4D35] dark:text-[#86EFAC]" />;
      default:
        return <CalendarCheck2 className="w-4 h-4 text-[#2D7A4D]" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#2D7A4D] dark:text-[#86EFAC]">
            Active Field Schedule & Reminders
          </p>
          <h2 className="text-xl sm:text-2xl font-display font-bold mt-0.5 flex items-center gap-2">
            <CalendarCheck2 className="w-5 h-5 text-[#2D7A4D] dark:text-[#86EFAC]" />
            <span>{t("navCalendar")}</span>
          </h2>
          <p className="text-sm text-[#4A5D50] dark:text-[#9CB0A3] mt-1">
            Practical stage reminders generated from your planted crops plus your own custom farm
            tasks. Works offline too.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm((s) => !s)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1B4D35] hover:bg-[#143D29] text-white text-sm font-semibold cursor-pointer whitespace-nowrap min-h-[44px]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Reminder</span>
        </button>
      </div>

      {/* Summary & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-xs">
          <span className="font-semibold text-[#142018] dark:text-[#ECF2ED] tabular-nums">
            {pendingCount} Pending
          </span>
          <span className="text-[#5E7064] dark:text-[#9CB0A3] tabular-nums">
            {completedCount} Completed
          </span>
        </div>

        <div className="flex p-1 rounded-xl bg-[#EDF1E7] dark:bg-[#1B2B22] text-xs font-semibold">
          {(["all", "pending", "completed"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3.5 py-1.5 rounded-lg capitalize cursor-pointer transition-colors ${
                filterStatus === status
                  ? "bg-white dark:bg-[#142019] text-[#142018] dark:text-white shadow-xs"
                  : "text-[#4A5D50] dark:text-[#9CB0A3]"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Add Custom Reminder Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateCustom}
          className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 space-y-4"
        >
          <h3 className="text-base font-display font-bold">New Custom Farm Reminder</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Task Title *
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Clean drip filter, order seeds, visit RSK"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Category
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as CalendarTaskItem["category"])}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Link to Crop (Optional)
              </label>
              <select
                value={newCropId}
                onChange={(e) => setNewCropId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              >
                <option value="">General Farm Task</option>
                {plantedCrops.map((c) => (
                  <option key={c.id} value={c.id}>
                    {getCropLabel(c.cropId)} ({c.variety})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
                Notes (Optional)
              </label>
              <input
                type="text"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Any notes or reminders for field work"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[44px]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] text-xs font-medium cursor-pointer"
            >
              {t("cancel")}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#1B4D35] text-white text-xs font-semibold cursor-pointer min-h-[40px]"
            >
              {t("save")}
            </button>
          </div>
        </form>
      )}

      {/* Task List */}
      <div className="space-y-3">
        {allTasks.length === 0 ? (
          <div className="bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-8 text-center text-sm text-[#5E7064] dark:text-[#9CB0A3]">
            No tasks match this filter. Register a crop in Already Planted or tap Add Reminder.
          </div>
        ) : (
          allTasks.map((task) => {
            const isAuto = task.id.startsWith("auto-");
            return (
              <div
                key={task.id}
                className={`bg-white dark:bg-[#142019] rounded-2xl border p-4 sm:p-5 flex items-start justify-between gap-4 transition-colors ${
                  task.completed
                    ? "border-[#D4E4D8] dark:border-[#1E3B28] opacity-75"
                    : "border-[#E2E6DC] dark:border-[#24382C]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleToggle(task)}
                  className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer"
                  aria-label={task.completed ? "Mark incomplete" : "Mark completed"}
                >
                  <div className="mt-0.5 shrink-0">
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#78887D]" />
                    )}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#5E7064] dark:text-[#9CB0A3]">
                      <span className="inline-flex items-center gap-1 font-medium text-[#142018] dark:text-[#ECF2ED]">
                        {categoryIcon(task.category)}
                        {task.category}
                      </span>
                      <span>·</span>
                      <span className="font-mono tabular-nums">{task.dueDate}</span>
                      <span>·</span>
                      <span>{isAuto ? "Auto Stage Guide" : "Custom"}</span>
                    </div>
                    <p
                      className={`text-sm font-display font-bold ${
                        task.completed ? "line-through text-[#5E7064]" : ""
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.notes && (
                      <p className="text-xs text-[#4A5D50] dark:text-[#9CB0A3] leading-relaxed">
                        {task.notes}
                      </p>
                    )}
                  </div>
                </button>

                {!isAuto && (
                  <button
                    type="button"
                    onClick={() => deleteCalendarTask(task.id)}
                    aria-label="Delete task"
                    className="p-2 text-[#5E7064] hover:text-[#B91C1C] cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Responsible advisory note */}
      <div className="p-4 rounded-xl bg-[#FEF9E7] dark:bg-[#2F240A] border border-[#F3D999] dark:border-[#6B4E12] text-xs text-[#713F12] dark:text-[#FDE68A] flex items-start gap-2.5">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          Calendar checkpoints are general stage reminders rather than fixed chemical spray
          schedules. Adjust irrigation for actual rainfall and consult your local Raitha Samparka
          Kendra (RSK) or KVK before applying pesticides or fertilizers.
        </span>
      </div>
    </div>
  );
};
