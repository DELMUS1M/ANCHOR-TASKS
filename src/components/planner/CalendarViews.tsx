import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Anchor,
  Award,
  BookOpen,
  Briefcase,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Compass,
  Flag,
  Flame,
  Gift,
  Heart,
  Play,
  Plus,
  Sparkles,
  Sprout,
  Sun,
  Wind,
} from "lucide-react";
import { formatTime, type TimeFormat } from "@/src/lib/format-time";
import {
  getHolidayForYmd,
  getHolidaysForMonth,
  MONTH_THEMES,
  type MonthTheme,
} from "@/src/lib/kenya-calendar";
import { iosSpringSnappy } from "@/src/lib/motion";
import { toLocalYmd } from "@/src/lib/quick-parse";
import type { CalendarGrain, Task } from "@/src/types/planner";

function MonthThemeIcon({
  icon,
  className,
}: {
  icon: MonthTheme["icon"];
  className?: string;
}) {
  const props = { className: className ?? "h-4 w-4", strokeWidth: 1.9 };
  switch (icon) {
    case "sparkles":
      return <Sparkles {...props} />;
    case "heart":
      return <Heart {...props} />;
    case "sprout":
      return <Sprout {...props} />;
    case "cloud-rain":
      return <CloudRain {...props} />;
    case "briefcase":
      return <Briefcase {...props} />;
    case "sun":
      return <Sun {...props} />;
    case "wind":
      return <Wind {...props} />;
    case "compass":
      return <Compass {...props} />;
    case "book":
      return <BookOpen {...props} />;
    case "award":
      return <Award {...props} />;
    case "flame":
      return <Flame {...props} />;
    case "gift":
      return <Gift {...props} />;
  }
}

type Props = {
  mode: "timeblock" | "calendar";
  grain: CalendarGrain;
  tasks: Task[];
  timeFormat?: TimeFormat;
  onSelectTask: (task: Task) => void;
  onFocusTask: (task: Task) => void;
  onScheduleHour: (taskId: string, isoStart: string, ymd: string) => void;
  onQuickCreateAt: (ymd: string, hour?: number) => void;
  onOpenDay?: (ymd: string) => void;
};

export function CalendarViews({
  mode,
  grain,
  tasks,
  timeFormat = "12h",
  onSelectTask,
  onFocusTask,
  onScheduleHour,
  onQuickCreateAt,
  onOpenDay,
}: Props) {
  const [cursor, setCursor] = useState(() => new Date());
  const [assigningHour, setAssigningHour] = useState<number | null>(null);
  const [hoveredYmd, setHoveredYmd] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(() => new Date().getFullYear());

  const cursorYmd = toLocalYmd(cursor);
  const currentHour = new Date().getHours();
  const activeMonthTheme = MONTH_THEMES[cursor.getMonth()];
  const monthHolidays = useMemo(
    () => getHolidaysForMonth(cursor.getFullYear(), cursor.getMonth()),
    [cursor]
  );

  const unscheduled = useMemo(
    () =>
      tasks.filter(
        (t) =>
          !t.scheduled_start && t.status !== "done" && t.status !== "dropped"
      ),
    [tasks]
  );

  function shiftCursor(dir: -1 | 1) {
    const next = new Date(cursor);
    if (grain === "month") next.setMonth(next.getMonth() + dir);
    else if (grain === "week") next.setDate(next.getDate() + dir * 7);
    else next.setDate(next.getDate() + dir);
    setCursor(next);
  }

  const hoursList = useMemo(() => {
    if (grain === "hour") {
      const start = Math.max(6, Math.min(18, currentHour));
      return [start, start + 1, start + 2, start + 3, start + 4];
    }
    return Array.from({ length: 17 }, (_, i) => i + 6);
  }, [grain, currentHour]);

  const weekDays = useMemo(() => {
    const d = new Date(cursor);
    const day = d.getDay();
    const diff = (day === 0 ? -6 : 1) - day;
    d.setDate(d.getDate() + diff);
    return Array.from({ length: 7 }, (_, i) => {
      const copy = new Date(d);
      copy.setDate(d.getDate() + i);
      return copy;
    });
  }, [cursor]);

  const monthCells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    const gridStart = new Date(first);
    gridStart.setDate(first.getDate() - offset);
    return Array.from({ length: 42 }, (_, i) => {
      const cell = new Date(gridStart);
      cell.setDate(gridStart.getDate() + i);
      return cell;
    });
  }, [cursor]);

  return (
    <div className="space-y-4">
      {/* Header Navigation with Large Clickable Month/Year Picker */}
      <div className="relative">
        <div className="tone-paper px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={() => {
                setPickerYear(cursor.getFullYear());
                setPickerOpen((v) => !v);
              }}
              aria-expanded={pickerOpen}
              className="group inline-flex items-center gap-2 text-left rounded-[10px] -ml-1.5 px-1.5 py-0.5 hover:bg-[var(--tone-paper-muted)] transition"
            >
              <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[var(--tone-ink)] leading-tight">
                {grain === "month"
                  ? cursor.toLocaleDateString(undefined, {
                      month: "long",
                      year: "numeric",
                    })
                  : grain === "week"
                  ? (() => {
                      const start = weekDays[0];
                      const end = weekDays[6];
                      const sameYear =
                        start.getFullYear() === end.getFullYear();
                      const startStr = start.toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        ...(sameYear ? {} : { year: "numeric" }),
                      });
                      const endStr = end.toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      });
                      return `${startStr} – ${endStr}`;
                    })()
                  : cursor.toLocaleDateString(undefined, {
                      weekday: "long",
                      month: "short",
                      day: "numeric",
                    })}
              </h3>
              <ChevronDown
                className={`h-5 w-5 text-[var(--tone-accent)] shrink-0 transition-transform duration-150 ${
                  pickerOpen ? "rotate-180" : ""
                }`}
                strokeWidth={2}
              />
            </button>
            <p className="font-mono-meta text-xs text-[var(--tone-ink-subtle)] mt-0.5">
              {mode === "timeblock"
                ? "Click an hour slot to assign a task"
                : `Tap the month above to jump to any date`}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => shiftCursor(-1)}
              aria-label="Previous period"
              className="rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-paper)] p-2 text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)] hover:bg-[var(--tone-paper-muted)] transition"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setCursor(new Date());
                setPickerOpen(false);
              }}
              className="rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-paper)] px-3 py-1.5 text-xs font-medium text-[var(--tone-ink)] hover:bg-[var(--tone-paper-muted)] transition whitespace-nowrap"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => shiftCursor(1)}
              aria-label="Next period"
              className="rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-paper)] p-2 text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)] hover:bg-[var(--tone-paper-muted)] transition"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Monthly Theme & Kenyan Holidays Strip */}
          {grain === "month" && (
            <div className="w-full pt-3 mt-1 border-t border-[var(--tone-border)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
              <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                <span
                  className={`h-8 w-8 rounded-[10px] shrink-0 inline-flex items-center justify-center ${activeMonthTheme.softBgClass} ${activeMonthTheme.accentClass}`}
                >
                  <MonthThemeIcon icon={activeMonthTheme.icon} className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className={`text-xs font-semibold tracking-[0.01em] ${activeMonthTheme.accentClass}`}>
                    {activeMonthTheme.season}
                  </p>
                  <p className="text-xs text-[var(--tone-ink-muted)] leading-snug">
                    {activeMonthTheme.tagline}
                  </p>
                </div>
              </div>

              {monthHolidays.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                  {monthHolidays.map((h) => (
                    <button
                      key={h.ymd}
                      type="button"
                      onClick={() => onOpenDay?.(h.ymd)}
                      title={h.note ? `${h.name} (${h.note})` : h.name}
                      className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--tone-accent-border)] bg-[var(--tone-accent-soft)]/70 px-2 py-1 text-[11px] font-medium text-[var(--tone-accent)] hover:bg-[var(--tone-accent-soft)] transition whitespace-nowrap"
                    >
                      <Flag className="h-3 w-3 shrink-0" strokeWidth={2} />
                      <span className="tabular-nums">{h.dateLabel}</span>
                      <span className="opacity-60">·</span>
                      <span>{h.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Jump to Month / Year / Exact Date Popover */}
        <AnimatePresence>
          {pickerOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={iosSpringSnappy}
              className="mt-2 tone-paper p-4 sm:p-5 shadow-[0_18px_44px_rgba(20,20,17,0.14)] space-y-4 z-30 relative"
            >
              {/* Year Stepper */}
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setPickerYear((y) => y - 1)}
                  aria-label="Previous year"
                  className="h-9 w-9 rounded-full border border-[var(--tone-border)] bg-[var(--tone-canvas)] inline-flex items-center justify-center text-[var(--tone-ink)] hover:border-[var(--tone-accent)] transition"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-display text-xl font-semibold tabular-nums text-[var(--tone-ink)]">
                  {pickerYear}
                </span>
                <button
                  type="button"
                  onClick={() => setPickerYear((y) => y + 1)}
                  aria-label="Next year"
                  className="h-9 w-9 rounded-full border border-[var(--tone-border)] bg-[var(--tone-canvas)] inline-flex items-center justify-center text-[var(--tone-ink)] hover:border-[var(--tone-accent)] transition"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* 12-Month Grid */}
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {Array.from({ length: 12 }, (_, mIdx) => {
                  const isSelected =
                    cursor.getFullYear() === pickerYear &&
                    cursor.getMonth() === mIdx;
                  const label = new Date(pickerYear, mIdx, 1).toLocaleDateString(
                    undefined,
                    { month: "short" }
                  );
                  return (
                    <button
                      key={mIdx}
                      type="button"
                      onClick={() => {
                        setCursor(new Date(pickerYear, mIdx, 1));
                        setPickerOpen(false);
                      }}
                      className={`rounded-[10px] border py-2.5 text-sm font-medium transition ${
                        isSelected
                          ? "border-[var(--tone-accent)] bg-[var(--tone-accent)] text-white"
                          : "border-[var(--tone-border)] bg-[var(--tone-canvas)] text-[var(--tone-ink)] hover:border-[var(--tone-accent)]"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Jump to Exact Date */}
              <div className="pt-3 border-t border-[var(--tone-border)] flex flex-wrap items-center justify-between gap-2.5">
                <label className="text-xs font-medium text-[var(--tone-ink-muted)]">
                  Jump to exact date
                </label>
                <input
                  type="date"
                  value={cursorYmd}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    const [y, m, d] = e.target.value.split("-").map(Number);
                    const next = new Date(y, (m || 1) - 1, d || 1);
                    setCursor(next);
                    setPickerYear(y);
                    setPickerOpen(false);
                  }}
                  className="rounded-[10px] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-3 py-2 text-xs font-mono-meta text-[var(--tone-ink)] outline-none focus:border-[var(--tone-accent)]"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Hour / Day Timeline */}
      {(grain === "hour" || grain === "day") && (
        <div
          className={`grid gap-5 ${
            mode === "timeblock" ? "grid-cols-1 lg:grid-cols-3" : "grid-cols-1"
          }`}
        >
          <div
            className={`tone-paper divide-y divide-[var(--tone-border)] ${
              mode === "timeblock" ? "lg:col-span-2" : ""
            }`}
          >
            {hoursList.map((hour) => {
              const label = `${String(hour).padStart(2, "0")}:00`;
              const slotTasks = tasks.filter((t) => {
                if (!t.scheduled_start || t.status === "dropped") return false;
                const dt = new Date(t.scheduled_start);
                return toLocalYmd(dt) === cursorYmd && dt.getHours() === hour;
              });

              const isNow =
                toLocalYmd(new Date()) === cursorYmd && hour === currentHour;

              return (
                <div
                  key={hour}
                  className={`px-4 py-3 flex items-start gap-4 transition-colors ${
                    isNow ? "bg-[var(--tone-accent-soft)]/50" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setAssigningHour(assigningHour === hour ? null : hour)
                    }
                    className={`font-mono-meta text-xs w-14 pt-1 text-left shrink-0 ${
                      isNow
                        ? "text-[var(--tone-accent)] font-semibold"
                        : "text-[var(--tone-ink-subtle)] hover:text-[var(--tone-ink)]"
                    }`}
                  >
                    {label}
                  </button>

                  <div className="flex-1 space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {slotTasks.map((t) => (
                        <motion.div
                          key={t.id}
                          layout
                          transition={iosSpringSnappy}
                          onClick={() => onSelectTask(t)}
                          className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs flex items-center gap-2.5 transition ${
                            t.status === "done"
                              ? "border-[var(--tone-border)] bg-[var(--tone-paper-muted)] text-[var(--tone-ink-muted)] line-through"
                              : t.is_anchor
                              ? "border-[var(--tone-accent-border)] bg-[var(--tone-accent-soft)] text-[var(--tone-ink)]"
                              : "border-[var(--tone-border)] bg-[var(--tone-canvas)] text-[var(--tone-ink)] hover:border-[var(--tone-border-strong)]"
                          }`}
                        >
                          <span className="font-medium truncate max-w-[260px]">
                            {t.title}
                          </span>
                          <span className="font-mono-meta text-[11px] text-[var(--tone-ink-subtle)]">
                            {t.duration_minutes}m
                          </span>
                          {t.status !== "done" && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onFocusTask(t);
                              }}
                              aria-label={`Focus on ${t.title}`}
                              className="text-[var(--tone-accent)] hover:opacity-80"
                            >
                              <Play className="h-3 w-3" />
                            </button>
                          )}
                        </motion.div>
                      ))}

                      <button
                        type="button"
                        onClick={() =>
                          setAssigningHour(assigningHour === hour ? null : hour)
                        }
                        className="inline-flex items-center gap-1 text-xs text-[var(--tone-ink-subtle)] hover:text-[var(--tone-accent)] px-1.5 py-1 transition-colors"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Assign</span>
                      </button>
                    </div>

                    {assigningHour === hour && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {unscheduled.slice(0, 6).map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => {
                              const dt = new Date(
                                `${cursorYmd}T${String(hour).padStart(
                                  2,
                                  "0"
                                )}:00:00`
                              );
                              onScheduleHour(u.id, dt.toISOString(), cursorYmd);
                              setAssigningHour(null);
                            }}
                            className="rounded-lg border border-[var(--tone-border)] bg-[var(--tone-paper)] px-2.5 py-1.5 text-xs text-[var(--tone-ink)] hover:border-[var(--tone-accent)] transition"
                          >
                            {u.title}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            onQuickCreateAt(cursorYmd, hour);
                            setAssigningHour(null);
                          }}
                          className="rounded-lg bg-[var(--tone-accent)] hover:bg-[var(--tone-accent-hover)] text-[var(--tone-ink-on-accent)] px-3 py-1.5 text-xs font-medium transition whitespace-nowrap"
                        >
                          New at {label}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {mode === "timeblock" && (
            <aside className="tone-paper p-5 space-y-3 h-fit">
              <div className="flex items-center justify-between pb-2.5 border-b border-[var(--tone-border)]">
                <h4 className="font-display text-sm font-semibold text-[var(--tone-ink)]">
                  Unscheduled
                </h4>
                <span className="font-mono-meta text-xs text-[var(--tone-ink-subtle)]">
                  {unscheduled.length}
                </span>
              </div>
              <p className="text-xs text-[var(--tone-ink-muted)] leading-relaxed">
                Select Assign on any hour row to place a task on today’s
                timeline.
              </p>
              <div className="divide-y divide-[var(--tone-border)]">
                {unscheduled.length === 0 ? (
                  <p className="py-4 text-xs text-[var(--tone-ink-subtle)]">
                    Every active task has a time slot.
                  </p>
                ) : (
                  unscheduled.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onSelectTask(t)}
                      className="w-full text-left py-2.5 hover:text-[var(--tone-accent)] transition-colors space-y-0.5"
                    >
                      <p className="text-sm font-medium text-[var(--tone-ink)] truncate">
                        {t.title}
                      </p>
                      <p className="font-mono-meta text-xs text-[var(--tone-ink-subtle)]">
                        {t.zone} · {t.duration_minutes}m
                      </p>
                    </button>
                  ))
                )}
              </div>
            </aside>
          )}
        </div>
      )}

      {/* Week View */}
      {grain === "week" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {weekDays.map((day) => {
            const ymd = toLocalYmd(day);
            const isToday = ymd === toLocalYmd(new Date());
            const holiday = getHolidayForYmd(ymd);
            const dayTasks = tasks.filter(
              (t) =>
                t.status !== "done" &&
                t.status !== "dropped" &&
                (t.scheduled_date === ymd ||
                  (t.scheduled_start &&
                    toLocalYmd(new Date(t.scheduled_start)) === ymd))
            );
            return (
              <div
                key={ymd}
                className={`rounded-[var(--radius-card)] border p-3.5 min-h-[196px] flex flex-col justify-between transition ${
                  isToday
                    ? "border-2 border-[var(--tone-accent)] bg-[var(--tone-accent-soft)] shadow-[0_8px_24px_rgba(107,18,40,0.18)] ring-2 ring-[var(--tone-accent)]/20"
                    : "tone-paper"
                }`}
              >
                <div className="space-y-3">
                  <div
                    className={`flex items-center justify-between pb-2 border-b ${
                      isToday
                        ? "border-[var(--tone-accent-border)]"
                        : "border-[var(--tone-border)]"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className={`font-mono-meta text-xs ${
                          isToday
                            ? "text-[var(--tone-accent)] font-bold"
                            : "text-[var(--tone-ink-muted)]"
                        }`}
                      >
                        {day.toLocaleDateString(undefined, { weekday: "short" })}
                      </span>
                      {isToday && (
                        <span className="rounded-full bg-[var(--tone-accent)] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">
                          Today
                        </span>
                      )}
                    </div>
                    <span
                      className={`font-mono-meta text-xs font-semibold inline-flex items-center justify-center ${
                        isToday
                          ? "h-6 w-6 rounded-full bg-[var(--tone-accent)] text-white shadow-sm"
                          : holiday
                          ? "text-[var(--tone-accent)]"
                          : "text-[var(--tone-ink)]"
                      }`}
                    >
                      {day.getDate()}
                    </span>
                  </div>
                  {holiday && (
                    <div className="rounded-md bg-[var(--tone-accent-soft)] border border-[var(--tone-accent-border)] px-2 py-1 text-[11px] font-medium text-[var(--tone-accent)] flex items-center gap-1.5">
                      <Flag className="h-3 w-3 shrink-0" strokeWidth={2} />
                      <span className="truncate">{holiday.name}</span>
                    </div>
                  )}
                  <div className="space-y-2">
                    {dayTasks.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onSelectTask(t)}
                        className={`w-full text-left text-xs py-1.5 px-2 rounded-md border transition truncate ${
                          t.is_anchor
                            ? "border-[var(--tone-accent-border)] bg-[var(--tone-accent-soft)] text-[var(--tone-ink)] font-medium"
                            : "border-[var(--tone-border)] bg-[var(--tone-canvas)] text-[var(--tone-ink)] hover:border-[var(--tone-border-strong)]"
                        }`}
                      >
                        {t.title}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onQuickCreateAt(ymd)}
                  className="mt-3 text-left text-xs text-[var(--tone-ink-subtle)] hover:text-[var(--tone-accent)] transition-colors"
                >
                  + Add task
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Month View */}
      {grain === "month" && (
        <div className="tone-paper p-2.5 sm:p-5">
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5 mb-2 text-center font-mono-meta text-xs text-[var(--tone-ink-subtle)]">
            {["M", "T", "W", "T", "F", "S", "S"].map((d, idx) => (
              <div key={idx} className="py-1 sm:hidden">
                {d}
              </div>
            ))}
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d} className="py-1 hidden sm:block">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {monthCells.map((cell, cellIdx) => {
              const ymd = toLocalYmd(cell);
              const inMonth = cell.getMonth() === cursor.getMonth();
              const isToday = ymd === toLocalYmd(new Date());
              const holiday = getHolidayForYmd(ymd);
              const dayTasks = tasks.filter(
                (t) =>
                  t.status !== "done" &&
                  t.status !== "dropped" &&
                  (t.scheduled_date === ymd ||
                    (t.scheduled_start &&
                      toLocalYmd(new Date(t.scheduled_start)) === ymd))
              );
              const colIdx = cellIdx % 7;
              const alignClass =
                colIdx <= 1
                  ? "left-0"
                  : colIdx >= 5
                  ? "right-0"
                  : "left-1/2 -translate-x-1/2";
              const isHovered = hoveredYmd === ymd;

              return (
                <div
                  key={ymd}
                  className="relative"
                  onMouseEnter={() => setHoveredYmd(ymd)}
                  onMouseLeave={() =>
                    setHoveredYmd((prev) => (prev === ymd ? null : prev))
                  }
                >
                  <button
                    type="button"
                    onClick={() =>
                      onOpenDay ? onOpenDay(ymd) : onQuickCreateAt(ymd)
                    }
                    className={`w-full text-left rounded-lg border p-1.5 sm:p-2 min-h-[58px] sm:min-h-[88px] flex flex-col justify-between transition hover:border-[var(--tone-accent)] ${
                      inMonth
                        ? isToday
                          ? "border-2 border-[var(--tone-accent)] bg-[var(--tone-accent-soft)] shadow-[0_6px_18px_rgba(107,18,40,0.16)] ring-1 ring-[var(--tone-accent)]/25"
                          : holiday
                          ? "border-[var(--tone-accent-border)] bg-[var(--tone-accent-soft)]/35"
                          : "border-[var(--tone-border)] bg-[var(--tone-canvas)]/55"
                        : isToday
                        ? "border-2 border-[var(--tone-accent)] bg-[var(--tone-accent-soft)]/70"
                        : "opacity-35 border-transparent bg-transparent"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full gap-1">
                      <div className="flex items-center gap-1 min-w-0">
                        <span
                          className={`font-mono-meta text-xs inline-flex items-center justify-center ${
                            isToday
                              ? "h-6 w-6 rounded-full bg-[var(--tone-accent)] text-white font-bold shadow-xs"
                              : holiday
                              ? "text-[var(--tone-accent)] font-semibold"
                              : "text-[var(--tone-ink-muted)]"
                          }`}
                        >
                          {cell.getDate()}
                        </span>
                        {isToday && (
                          <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-[0.04em] text-[var(--tone-accent)]">
                            Today
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        {holiday && (
                          <Flag
                            className="h-3 w-3 text-[var(--tone-accent)] shrink-0"
                            strokeWidth={2.1}
                          />
                        )}
                        {dayTasks.length > 0 && (
                          <span
                            className={`hidden sm:inline font-mono-meta text-xs ${
                              isToday
                                ? "text-[var(--tone-accent)] font-semibold"
                                : "text-[var(--tone-ink-subtle)]"
                            }`}
                          >
                            {dayTasks.length}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Holiday label (desktop) */}
                    {holiday && inMonth && (
                      <p className="hidden sm:block text-[10px] font-semibold text-[var(--tone-accent)] leading-tight truncate mt-0.5">
                        {holiday.name}
                      </p>
                    )}

                    {/* Mobile compact indicator */}
                    {dayTasks.length > 0 && (
                      <div className="sm:hidden flex items-center gap-1 pt-1">
                        {dayTasks.slice(0, 3).map((t) => (
                          <span
                            key={t.id}
                            className="h-1.5 w-1.5 rounded-full bg-[var(--tone-accent)]"
                          />
                        ))}
                      </div>
                    )}

                    {/* Desktop task titles */}
                    <div className="hidden sm:block space-y-1 pt-1 w-full">
                      {dayTasks.slice(0, holiday ? 1 : 2).map((t) => (
                        <div
                          key={t.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectTask(t);
                          }}
                          className="truncate text-xs text-[var(--tone-ink)] leading-tight hover:text-[var(--tone-accent)]"
                        >
                          {t.title}
                        </div>
                      ))}
                      {dayTasks.length > (holiday ? 1 : 2) && (
                        <p className="font-mono-meta text-xs text-[var(--tone-ink-subtle)]">
                          +{dayTasks.length - (holiday ? 1 : 2)} more
                        </p>
                      )}
                    </div>
                  </button>

                  {/* Desktop Hover Preview Popover */}
                  <AnimatePresence>
                    {isHovered && (dayTasks.length > 0 || holiday) && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.97 }}
                        transition={{ duration: 0.14, ease: "easeOut" }}
                        className={`hidden sm:block pointer-events-none absolute bottom-[calc(100%+8px)] ${alignClass} z-40 w-64 rounded-[14px] border border-[var(--tone-border)] bg-[var(--tone-paper)]/95 backdrop-blur-md p-3.5 shadow-[0_14px_36px_rgba(20,20,17,0.16)]`}
                      >
                        <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[var(--tone-border)]">
                          <p className="text-xs font-semibold text-[var(--tone-ink)]">
                            {cell.toLocaleDateString(undefined, {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                            })}
                          </p>
                          <span className="font-mono-meta text-xs text-[var(--tone-accent)]">
                            {dayTasks.length > 0
                              ? `${dayTasks.length} ${
                                  dayTasks.length === 1 ? "task" : "tasks"
                                }`
                              : "Holiday"}
                          </span>
                        </div>
                        {holiday && (
                          <div className="mb-2 flex items-center gap-1.5 rounded-lg bg-[var(--tone-accent-soft)] border border-[var(--tone-accent-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--tone-accent)]">
                            <Flag className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                            <div className="min-w-0">
                              <p className="leading-tight truncate">{holiday.name}</p>
                              {holiday.note && (
                                <p className="text-[10px] opacity-80 leading-tight">
                                  {holiday.note}
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                        {dayTasks.length > 0 && (
                          <ul className="space-y-2">
                            {dayTasks.map((t) => (
                              <li
                                key={t.id}
                                className="flex items-start gap-2 text-left"
                              >
                                <span
                                  className={`mt-1 h-1.5 w-1.5 rounded-full shrink-0 ${
                                    t.is_anchor
                                      ? "bg-[var(--tone-accent)]"
                                      : "bg-[var(--tone-ink-subtle)]"
                                  }`}
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs font-medium text-[var(--tone-ink)] leading-snug flex items-center gap-1">
                                    <span className="truncate">{t.title}</span>
                                    {t.is_anchor && (
                                      <Anchor
                                        className="h-3 w-3 text-[var(--tone-accent)] shrink-0"
                                        strokeWidth={2.2}
                                      />
                                    )}
                                  </p>
                                  {t.scheduled_start && (
                                    <p className="text-xs font-mono-meta text-[var(--tone-accent)]">
                                      {formatTime(t.scheduled_start, timeFormat)}
                                    </p>
                                  )}
                                </div>
                              </li>
                            ))}
                          </ul>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
