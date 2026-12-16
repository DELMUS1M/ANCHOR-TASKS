import { useEffect } from "react";
import { motion } from "motion/react";
import { Anchor, Check, Flag, Play, Plus, X } from "lucide-react";
import { BrandLogo } from "@/src/components/ui/BrandLogo";
import { formatTime, type TimeFormat } from "@/src/lib/format-time";
import { getHolidayForYmd } from "@/src/lib/kenya-calendar";
import { iosSpringSheet } from "@/src/lib/motion";
import type { Task } from "@/src/types/planner";

type Props = {
  ymd: string;
  tasks: Task[];
  timeFormat?: TimeFormat;
  onToggleDone: (task: Task) => void;
  onToggleAnchor: (task: Task) => void;
  onSelectTask: (task: Task) => void;
  onFocusTask: (task: Task) => void;
  onAddTask: (ymd: string) => void;
  onClose: () => void;
};

function formatHeading(ymd: string): { weekday: string; full: string } {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return {
    weekday: dt.toLocaleDateString(undefined, { weekday: "long" }),
    full: dt.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }),
  };
}

export function DayTasksDrawer({
  ymd,
  tasks,
  timeFormat = "12h",
  onToggleDone,
  onToggleAnchor,
  onSelectTask,
  onFocusTask,
  onAddTask,
  onClose,
}: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const { weekday, full } = formatHeading(ymd);
  const holiday = getHolidayForYmd(ymd);
  const active = tasks.filter((t) => t.status !== "done" && t.status !== "dropped");
  const done = tasks.filter((t) => t.status === "done");

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`Tasks for ${weekday}, ${full}`}
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 36, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 36, opacity: 0, scale: 0.98 }}
        transition={iosSpringSheet}
        className="w-full sm:max-w-md max-h-[85dvh] flex flex-col rounded-t-[24px] sm:rounded-[24px] border border-[var(--tone-border)] bg-[var(--tone-paper)] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 pt-5 pb-4 border-b border-[var(--tone-border)] bg-[var(--tone-accent-wash)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo size={36} />
            <div className="min-w-0">
              <h2 className="font-display text-lg font-semibold tracking-[-0.015em] text-[var(--tone-ink)] leading-tight truncate">
                {weekday}
              </h2>
              <p className="text-xs text-[var(--tone-ink-muted)] tabular-nums">
                {full} · {active.length} {active.length === 1 ? "task" : "tasks"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close day view"
            className="h-8 w-8 rounded-full inline-flex items-center justify-center text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)] hover:bg-[var(--tone-paper)]/80 transition shrink-0"
          >
            <X className="h-4 w-4" strokeWidth={1.7} />
          </button>
        </div>

        {/* Task list */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 overscroll-contain">
          {holiday && (
            <div className="rounded-[12px] border border-[var(--tone-accent-border)] bg-[var(--tone-accent-soft)] px-3.5 py-2.5 flex items-center gap-2.5 text-[var(--tone-accent)]">
              <Flag className="h-4 w-4 shrink-0" strokeWidth={2} />
              <div className="min-w-0">
                <p className="text-xs font-semibold leading-tight">
                  {holiday.name}
                </p>
                <p className="text-[11px] opacity-85 leading-tight mt-0.5">
                  Kenya public holiday{holiday.note ? ` · ${holiday.note}` : ""}
                </p>
              </div>
            </div>
          )}
          {active.length === 0 && done.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm font-medium text-[var(--tone-ink)]">
                Clear day
              </p>
              <p className="text-xs text-[var(--tone-ink-muted)]">
                Nothing scheduled for {weekday} yet.
              </p>
            </div>
          ) : (
            <>
              {active.length > 0 && (
                <div className="divide-y divide-[var(--tone-border)]">
                  {active.map((task) => (
                    <div
                      key={task.id}
                      className="py-3 first:pt-0 last:pb-0 flex items-start gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleDone(task)}
                        aria-label={`Complete ${task.title}`}
                        className="mt-0.5 h-5 w-5 rounded-full border border-[var(--tone-border-strong)] hover:border-[var(--tone-accent)] shrink-0 transition"
                      />

                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectTask(task);
                        }}
                        className="flex-1 min-w-0 text-left space-y-0.5"
                      >
                        <p className="text-sm font-medium text-[var(--tone-ink)] leading-snug">
                          {task.title}
                        </p>
                        {task.context_cue && (
                          <p className="text-xs text-[var(--tone-ink-muted)] leading-relaxed">
                            {task.context_cue}
                          </p>
                        )}
                        {task.scheduled_start && (
                          <p className="text-xs font-mono-meta text-[var(--tone-accent)]">
                            {formatTime(task.scheduled_start, timeFormat)}
                          </p>
                        )}
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleAnchor(task)}
                          aria-label={task.is_anchor ? "Unanchor task" : "Anchor task"}
                          className={`p-1.5 rounded-full transition ${
                            task.is_anchor
                              ? "text-[var(--tone-accent)] bg-[var(--tone-accent-soft)]"
                              : "text-[var(--tone-ink-subtle)] hover:text-[var(--tone-accent)]"
                          }`}
                        >
                          <Anchor className="h-4 w-4" strokeWidth={1.85} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onFocusTask(task);
                          }}
                          aria-label={`Focus on ${task.title}`}
                          className="p-1.5 rounded-full text-[var(--tone-ink-subtle)] hover:text-[var(--tone-accent)] transition"
                        >
                          <Play className="h-4 w-4" strokeWidth={1.8} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {done.length > 0 && (
                <div className="pt-3 border-t border-[var(--tone-border)] space-y-2">
                  <p className="text-xs font-medium text-[var(--tone-ink-subtle)]">
                    Completed ({done.length})
                  </p>
                  <div className="space-y-1.5">
                    {done.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => onToggleDone(task)}
                        className="w-full flex items-center gap-2.5 text-left py-1 hover:opacity-80 transition"
                      >
                        <Check
                          className="h-4 w-4 text-[var(--tone-accent)] shrink-0"
                          strokeWidth={2}
                        />
                        <span className="text-xs line-through text-[var(--tone-ink-muted)] truncate">
                          {task.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer CTA */}
        <div className="p-4 border-t border-[var(--tone-border)] bg-[var(--tone-paper)]">
          <button
            type="button"
            onClick={() => onAddTask(ymd)}
            className="w-full rounded-full bg-[var(--tone-accent)] hover:bg-[var(--tone-accent-hover)] text-white py-3 text-sm font-medium inline-flex items-center justify-center gap-2 transition active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            <span>Add task for this day</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
