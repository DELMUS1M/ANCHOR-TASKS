import { useState } from "react";
import { motion } from "motion/react";
import { Trash2, X } from "lucide-react";
import { iosSpringSheet } from "@/src/lib/motion";
import type { Task, TaskPriority, TaskStatus, TaskZone } from "@/src/types/planner";

type Props = {
  task: Task;
  canPinMore: boolean;
  onSave: (id: string, patch: Partial<Task>) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
};

export function TaskDetailDrawer({
  task,
  canPinMore,
  onSave,
  onDelete,
  onClose,
}: Props) {
  const [title, setTitle] = useState(task.title);
  const [cue, setCue] = useState(task.context_cue ?? "");
  const [notes, setNotes] = useState(task.notes ?? "");
  const [zone, setZone] = useState<TaskZone>(task.zone);
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [duration, setDuration] = useState(task.duration_minutes || 30);
  const [projectTag, setProjectTag] = useState(task.project_tag ?? "");
  const [isAnchor, setIsAnchor] = useState(task.is_anchor);
  const [date, setDate] = useState(task.scheduled_date ?? "");
  const [time, setTime] = useState(
    task.scheduled_start
      ? new Date(task.scheduled_start).toTimeString().slice(0, 5)
      : ""
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    let scheduled_start: string | null = null;
    let remind_at: string | null = null;

    if (date && time) {
      const dt = new Date(`${date}T${time}:00`);
      scheduled_start = dt.toISOString();
      remind_at = dt.toISOString();
    }

    onSave(task.id, {
      title: title.trim() || task.title,
      context_cue: cue.trim() || null,
      notes: notes.trim() || null,
      zone,
      status,
      priority,
      duration_minutes: Math.max(5, Number(duration) || 30),
      project_tag: projectTag.trim() || null,
      is_anchor: isAnchor,
      scheduled_date: date || null,
      scheduled_start,
      remind_at,
      reminded: false,
      completed_at:
        status === "done"
          ? task.completed_at ?? new Date().toISOString()
          : null,
    });
    onClose();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <motion.form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 36, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 36, opacity: 0 }}
        transition={iosSpringSheet}
        className="tone-paper w-full sm:max-w-lg rounded-b-none sm:rounded-[var(--radius-card)] p-6 space-y-4 max-h-[90dvh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[var(--tone-ink)]">
            Edit task
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-[var(--tone-ink-muted)]">
            Title
          </label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-3.5 py-2.5 text-sm font-medium text-[var(--tone-ink)] outline-none focus:border-[var(--tone-accent)]"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-[var(--tone-ink-muted)]">
            Memory cue / why it matters
          </label>
          <input
            value={cue}
            onChange={(e) => setCue(e.target.value)}
            placeholder="e.g. Before Thursday call — include updated slide"
            className="w-full rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-3.5 py-2 text-sm text-[var(--tone-ink)] placeholder:text-[var(--tone-ink-subtle)] outline-none focus:border-[var(--tone-accent)]"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-[var(--tone-ink-muted)]">
            Notes
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Supporting details or checklist..."
            className="w-full rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-3.5 py-2 text-sm text-[var(--tone-ink)] placeholder:text-[var(--tone-ink-subtle)] outline-none focus:border-[var(--tone-accent)]"
          />
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="space-y-1">
            <label className="text-xs text-[var(--tone-ink-muted)]">Zone</label>
            <select
              value={zone}
              onChange={(e) => setZone(e.target.value as TaskZone)}
              className="w-full rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-2.5 py-2 text-xs text-[var(--tone-ink)]"
            >
              <option value="morning">Morning</option>
              <option value="afternoon">Afternoon</option>
              <option value="waiting">Waiting On</option>
              <option value="radar">Radar</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-[var(--tone-ink-muted)]">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="w-full rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-2.5 py-2 text-xs text-[var(--tone-ink)]"
            >
              <option value="inbox">Inbox</option>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-[var(--tone-ink-muted)]">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-2.5 py-2 text-xs text-[var(--tone-ink)]"
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs text-[var(--tone-ink-muted)]">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-3 py-2 text-xs font-mono-meta text-[var(--tone-ink)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-[var(--tone-ink-muted)]">
              Reminder
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-2.5 py-2 text-xs font-mono-meta text-[var(--tone-ink)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-[var(--tone-ink-muted)]">
              Minutes
            </label>
            <input
              type="number"
              min={5}
              max={480}
              step={5}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-2.5 py-2 text-xs font-mono-meta text-[var(--tone-ink)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-[var(--tone-ink)]">
            <input
              type="checkbox"
              checked={isAnchor}
              onChange={(e) => setIsAnchor(e.target.checked)}
              className="accent-[#6b1228] dark:accent-[#b83353]"
            />
            <span>Anchor task (show in Memory Anchors)</span>
          </label>

          <input
            value={projectTag}
            onChange={(e) => setProjectTag(e.target.value)}
            placeholder="Tag (optional)"
            className="w-32 rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-2.5 py-1.5 text-xs text-[var(--tone-ink)] placeholder:text-[var(--tone-ink-subtle)]"
          />
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[var(--tone-border)]">
          <button
            type="button"
            onClick={() => {
              onDelete(task.id);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--tone-accent)] hover:underline"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete task
          </button>

          <button
            type="submit"
            className="rounded-[var(--radius-control)] bg-[var(--tone-accent)] hover:bg-[var(--tone-accent-hover)] text-[var(--tone-ink-on-accent)] px-5 py-2 text-sm font-medium transition"
          >
            Save changes
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
