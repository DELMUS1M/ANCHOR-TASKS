import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Anchor,
  Bell,
  Calendar as CalIcon,
  Check,
  Clock,
  Columns3,
  LayoutList,
  Mic,
  MicOff,
  Play,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import { parseQuickTask, toLocalYmd } from "@/src/lib/quick-parse";
import { formatDateTime, formatTime } from "@/src/lib/format-time";
import { playChime, triggerTaskReminder } from "@/src/lib/chime";
import { iosSpringSheet, iosSpringSnappy } from "@/src/lib/motion";
import { CalendarViews } from "@/src/components/planner/CalendarViews";
import { FocusOverlay } from "@/src/components/planner/FocusOverlay";
import { AccountDrawer } from "@/src/components/planner/AccountDrawer";
import { DayTasksDrawer } from "@/src/components/planner/DayTasksDrawer";
import { TaskDetailDrawer } from "@/src/components/planner/TaskDetailDrawer";
import { BrandLogo } from "@/src/components/ui/BrandLogo";
import { PWAInstallButton } from "@/src/components/ui/PWAInstallButton";
import { FloatingGlassNav } from "@/src/components/ui/FloatingGlassNav";
import type {
  CalendarGrain,
  Profile,
  Task,
  TaskStatus,
  TaskZone,
  WorkspaceView,
} from "@/src/types/planner";

type Props = {
  tasks: Task[];
  profile: Profile;
  onTasksChange: (next: Task[]) => void;
  onProfileChange: (patch: Partial<Profile>) => void;
  onSignOut: () => void;
};

export function PlannerShell({
  tasks,
  profile,
  onTasksChange,
  onProfileChange,
  onSignOut,
}: Props) {
  const [view, setView] = useState<WorkspaceView>(
    profile.default_view ?? "calendar"
  );
  const [grain, setGrain] = useState<CalendarGrain>(
    profile.default_calendar_grain ?? "month"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [quickInput, setQuickInput] = useState("");
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [structuredOpen, setStructuredOpen] = useState(false);
  const [selectedDayYmd, setSelectedDayYmd] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [focusTaskId, setFocusTaskId] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Structured Form State
  const [formTitle, setFormTitle] = useState("");
  const [formCue, setFormCue] = useState("");
  const [formZone, setFormZone] = useState<TaskZone>("morning");
  const [formDate, setFormDate] = useState(() => toLocalYmd(new Date()));
  const [formTime, setFormTime] = useState("");
  const [formDuration, setFormDuration] = useState(30);
  const [formAnchor, setFormAnchor] = useState(false);

  const quickRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const listeningRef = useRef(false);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const theme = profile.preferred_theme;
  const captureMode = profile.capture_mode;
  const chimeEnabled = profile.chime_enabled;
  const chimeSound = profile.chime_sound ?? "soft_bell";
  const timeFormat = profile.time_format ?? "12h";

  function clearSilenceTimer() {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }

  function stopVoiceCapture() {
    listeningRef.current = false;
    clearSilenceTimer();
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setListening(false);
  }

  // Clean up speech recognition if component unmounts
  useEffect(() => {
    return () => {
      listeningRef.current = false;
      clearSilenceTimer();
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  function toggleVoiceCapture() {
    setVoiceError(null);

    if (listeningRef.current) {
      stopVoiceCapture();
      return;
    }

    type RecResult = {
      isFinal?: boolean;
      0?: { transcript?: string };
    };
    type RecInstance = {
      lang: string;
      interimResults: boolean;
      continuous: boolean;
      onresult: ((e: { results: ArrayLike<RecResult> }) => void) | null;
      onerror: ((e: { error: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    };

    const win = window as unknown as {
      SpeechRecognition?: new () => RecInstance;
      webkitSpeechRecognition?: new () => RecInstance;
    };

    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceError("Voice input isn't supported in this browser.");
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = navigator.language || "en-US";
      rec.interimResults = true;
      rec.continuous = true;

      const resetSilenceTimeout = () => {
        clearSilenceTimer();
        // Auto-stop only after 4.5 seconds of quiet so full sentences never cut off
        silenceTimerRef.current = setTimeout(() => {
          stopVoiceCapture();
        }, 4500);
      };

      rec.onresult = (event) => {
        let finalText = "";
        let interimText = "";
        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          const chunk = res?.[0]?.transcript ?? "";
          if (res?.isFinal) finalText += chunk;
          else interimText += chunk;
        }
        const combined = `${finalText} ${interimText}`.replace(/\s+/g, " ").trim();
        if (combined) setQuickInput(combined);
        resetSilenceTimeout();
      };

      rec.onerror = (event) => {
        if (event.error === "no-speech") {
          // Keep listening gently if user hasn't started talking yet
          return;
        }
        stopVoiceCapture();
        if (event.error === "not-allowed") {
          setVoiceError(
            "Microphone access is blocked in this browser or preview frame. Allow mic access or open the app in its own tab."
          );
        } else if (event.error !== "aborted") {
          setVoiceError("Couldn't catch that. Try again.");
        }
      };

      rec.onend = () => {
        clearSilenceTimer();
        listeningRef.current = false;
        setListening(false);
      };

      recognitionRef.current = rec;
      listeningRef.current = true;
      setListening(true);
      rec.start();
      resetSilenceTimeout();
    } catch {
      stopVoiceCapture();
      setVoiceError("Could not start the microphone.");
    }
  }

  // Global keyboard shortcuts: Cmd/Ctrl+K or N -> focus capture
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT";

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (captureMode === "structured") setStructuredOpen(true);
        else quickRef.current?.focus();
      } else if (
        !isTyping &&
        e.key.toLowerCase() === "n" &&
        !focusTaskId &&
        !editingTask
      ) {
        e.preventDefault();
        if (captureMode === "structured") setStructuredOpen(true);
        else quickRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [captureMode, focusTaskId, editingTask]);

  // Single centralized scroll lock across all modals/drawers (prevents stuck overflow race)
  useEffect(() => {
    const anyModalOpen =
      structuredOpen ||
      Boolean(selectedDayYmd) ||
      Boolean(editingTask) ||
      Boolean(focusTaskId) ||
      accountOpen;

    if (anyModalOpen) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
      document.body.style.overscrollBehavior = "none";
    } else {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      document.body.style.overscrollBehavior = "";
    }

    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      document.body.style.overscrollBehavior = "";
    };
  }, [structuredOpen, selectedDayYmd, editingTask, focusTaskId, accountOpen]);

  // Reminder polling every 30s
  useEffect(() => {
    const id = setInterval(async () => {
      const now = Date.now();
      const due = tasks.filter(
        (t) =>
          t.remind_at &&
          !t.reminded &&
          t.status !== "done" &&
          t.status !== "dropped" &&
          new Date(t.remind_at).getTime() <= now
      );
      if (due.length === 0) return;

      for (const task of due) {
        if (chimeEnabled) {
          await triggerTaskReminder(task.title, task.context_cue, chimeSound);
        }
      }
      const dueIds = new Set(due.map((d) => d.id));
      onTasksChange(
        tasks.map((t) => (dueIds.has(t.id) ? { ...t, reminded: true } : t))
      );
    }, 30_000);
    return () => clearInterval(id);
  }, [tasks, chimeEnabled, chimeSound, onTasksChange]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tasks;
    return tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        (t.context_cue ?? "").toLowerCase().includes(q) ||
        (t.project_tag ?? "").toLowerCase().includes(q)
    );
  }, [tasks, searchQuery]);

  const activeTasks = useMemo(
    () =>
      filteredTasks.filter((t) => t.status !== "done" && t.status !== "dropped"),
    [filteredTasks]
  );

  const anchors = useMemo(
    () =>
      tasks.filter(
        (t) => t.is_anchor && t.status !== "done" && t.status !== "dropped"
      ),
    [tasks]
  );

  const completedLedger = useMemo(
    () =>
      filteredTasks
        .filter((t) => t.status === "done")
        .sort((a, b) =>
          (b.completed_at ?? "").localeCompare(a.completed_at ?? "")
        )
        .slice(0, 12),
    [filteredTasks]
  );

  const staleResurface = useMemo(() => {
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    return tasks.filter(
      (t) =>
        t.status !== "done" &&
        t.status !== "dropped" &&
        new Date(t.last_triaged_at).getTime() < cutoff
    );
  }, [tasks]);

  const focusTask = tasks.find((t) => t.id === focusTaskId) ?? null;

  function addQuickTask(e: React.FormEvent) {
    e.preventDefault();
    if (!quickInput.trim()) return;
    const parsed = parseQuickTask(quickInput);

    const now = new Date().toISOString();
    const nextTask: Task = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      user_id: profile.id,
      title: parsed.title,
      context_cue: null,
      notes: null,
      status: "todo",
      zone: parsed.zone,
      is_anchor: parsed.is_anchor,
      priority: parsed.priority,
      project_tag: parsed.project_tag,
      scheduled_date: parsed.scheduled_date,
      scheduled_start: parsed.scheduled_start,
      duration_minutes: 30,
      remind_at: parsed.remind_at,
      reminded: false,
      last_triaged_at: now,
      completed_at: null,
      created_at: now,
    };

    onTasksChange([nextTask, ...tasks]);
    setQuickInput("");
  }

  function addStructuredTask(e: React.FormEvent) {
    e.preventDefault();
    if (!formTitle.trim()) return;
    const scheduled_start = formTime
      ? new Date(`${formDate}T${formTime}:00`).toISOString()
      : null;
    const now = new Date().toISOString();

    const nextTask: Task = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      user_id: profile.id,
      title: formTitle.trim(),
      context_cue: formCue.trim() || null,
      notes: null,
      status: "todo",
      zone: formZone,
      is_anchor: formAnchor,
      priority: "normal",
      project_tag: null,
      scheduled_date: formDate,
      scheduled_start,
      duration_minutes: Math.max(5, Number(formDuration) || 30),
      remind_at: scheduled_start,
      reminded: false,
      last_triaged_at: now,
      completed_at: null,
      created_at: now,
    };

    onTasksChange([nextTask, ...tasks]);
    setFormTitle("");
    setFormCue("");
    setFormTime("");
    setFormDuration(30);
    setFormAnchor(false);
    setStructuredOpen(false);
  }

  function updateTask(id: string, patch: Partial<Task>) {
    onTasksChange(tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }

  function deleteTask(id: string) {
    onTasksChange(tasks.filter((t) => t.id !== id));
  }

  function toggleDone(task: Task) {
    const nextStatus: TaskStatus = task.status === "done" ? "todo" : "done";
    const completed_at =
      nextStatus === "done" ? new Date().toISOString() : null;
    if (nextStatus === "done" && chimeEnabled) playChime("complete", chimeSound);
    updateTask(task.id, { status: nextStatus, completed_at });
  }

  function toggleAnchor(task: Task) {
    updateTask(task.id, { is_anchor: !task.is_anchor });
  }

  function keepToday(task: Task) {
    const now = new Date().toISOString();
    updateTask(task.id, {
      last_triaged_at: now,
      scheduled_date: toLocalYmd(new Date()),
    });
  }

  function openStructuredAt(ymd: string, hour?: number) {
    setFormDate(ymd);
    setFormTime(
      hour !== undefined ? `${String(hour).padStart(2, "0")}:00` : ""
    );
    setStructuredOpen(true);
  }

  function exportBackup() {
    const payload = JSON.stringify(
      { exported_at: new Date().toISOString(), profile, tasks },
      null,
      2
    );
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `anchor-backup-${toLocalYmd(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function ageLabel(iso: string) {
    const d = Math.floor(
      (Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60 * 24)
    );
    return d > 0 ? `${d}d old` : "today";
  }

  const workspaceNavItems = useMemo(
    () => [
      { id: "calendar", label: "Calendar", icon: CalIcon },
      { id: "sheet", label: "Sheet", icon: LayoutList },
      { id: "timeblock", label: "Block", icon: Clock },
      { id: "board", label: "Board", icon: Columns3 },
    ],
    []
  );

  return (
    <div className="min-h-dvh pb-[calc(env(safe-area-inset-bottom)+6.5rem)]">
      {/* Floating Glass Pill Navigation */}
      <FloatingGlassNav
        items={workspaceNavItems}
        activeId={view}
        onSelect={(id) => setView(id as WorkspaceView)}
        onBrandClick={() => {
          setView("calendar");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        theme={theme}
        onToggleTheme={() =>
          onProfileChange({
            preferred_theme: theme === "light" ? "dark" : "light",
          })
        }
        actionLabel="+"
        actionAriaLabel="Add detailed task"
        onAction={() => setStructuredOpen(true)}
        accentAction
        hideActionOnMobile
        accountAvatarUrl={profile.avatar_url}
        accountInitials={
          (
            profile.nickname?.trim() ||
            profile.first_name?.trim() ||
            profile.display_name ||
            "A"
          )
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() ?? "")
            .join("") || "A"
        }
        accountAriaLabel="My account and settings"
        onAccountClick={() => setAccountOpen(true)}
      />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-20 sm:pt-24 space-y-5">
        {/* Expressive Standalone Welcome Greeting */}
        <div className="space-y-1">
          <p className="font-greeting text-3xl sm:text-[42px] leading-[1.08] tracking-[-0.01em] text-[var(--tone-ink)]">
            Welcome,{" "}
            <span className="italic text-[var(--tone-accent)]">
              {profile.nickname ||
                profile.first_name ||
                profile.display_name ||
                "friend"}
            </span>
          </p>
          <p className="font-greeting italic text-lg sm:text-xl text-[var(--tone-ink-muted)] leading-snug">
            {new Date().toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
            {profile.bio ? ` — “${profile.bio}”` : ""}
          </p>
        </div>

        {/* View Title + Granularity Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[var(--tone-border)]/70">
          <h1 className="font-display text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[var(--tone-ink)]">
            {view === "sheet"
              ? "Today sheet"
              : view === "timeblock"
              ? "Time-block grid"
              : view === "board"
              ? "Focus board"
              : "Calendar"}
          </h1>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            {(view === "calendar" || view === "timeblock") && (
              <div className="inline-flex items-center gap-1 rounded-[var(--radius-control)] bg-[var(--tone-paper)] p-1 border border-[var(--tone-border)] shadow-sm">
                {(["month", "week", "day", "hour"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGrain(g)}
                    className={`px-3 py-1 rounded-[7px] text-xs font-medium capitalize transition whitespace-nowrap ${
                      grain === g
                        ? "bg-[var(--tone-accent)] text-white"
                        : "text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)] hover:bg-[var(--tone-paper-muted)]"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Dual Capture Bar (single sleek row on mobile) */}
        <section className="space-y-2">
          <div className="tone-paper p-2 sm:p-2.5 flex items-center gap-2">
            <form
              onSubmit={addQuickTask}
              className="flex-1 flex items-center gap-2 min-w-0"
            >
              <input
                ref={quickRef}
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder={
                  listening
                    ? "Listening… speak your task"
                    : 'Quick log… e.g. "Call Sam 7:30pm tomorrow"'
                }
                className="flex-1 min-w-0 bg-transparent px-3 py-2 text-base sm:text-sm text-[var(--tone-ink)] outline-none placeholder:text-[var(--tone-ink-subtle)]"
              />
              <button
                type="button"
                onClick={toggleVoiceCapture}
                aria-label={listening ? "Stop voice input" : "Speak a task"}
                title={listening ? "Stop listening" : "Speak a task"}
                className={`h-9 w-9 rounded-full inline-flex items-center justify-center shrink-0 transition active:scale-95 ${
                  listening
                    ? "bg-[var(--tone-accent)] text-white animate-pulse"
                    : "border border-[var(--tone-border)] bg-[var(--tone-canvas)] text-[var(--tone-ink-muted)] hover:text-[var(--tone-accent)] hover:border-[var(--tone-accent)]"
                }`}
              >
                {listening ? (
                  <MicOff className="h-4 w-4" strokeWidth={1.8} />
                ) : (
                  <Mic className="h-4 w-4" strokeWidth={1.8} />
                )}
              </button>
              <button
                type="submit"
                className="rounded-full bg-[var(--tone-accent)] hover:bg-[var(--tone-accent-hover)] text-[var(--tone-ink-on-accent)] px-4 py-2 text-xs font-medium active:scale-[0.97] transition whitespace-nowrap shrink-0"
              >
                Add
              </button>
            </form>

            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter..."
                aria-label="Filter tasks"
                className="w-36 rounded-full border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-3 py-2 text-xs text-[var(--tone-ink)] placeholder:text-[var(--tone-ink-subtle)] outline-none focus:border-[var(--tone-accent)]"
              />
              <button
                type="button"
                onClick={() => setStructuredOpen(true)}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--tone-border)] bg-[var(--tone-paper-muted)] hover:bg-[var(--tone-paper)] px-3.5 py-2 text-xs font-medium text-[var(--tone-ink)] transition whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Detailed</span>
              </button>
            </div>
          </div>

          {voiceError && (
            <p className="px-3 text-xs text-[var(--tone-accent)]">
              {voiceError}
            </p>
          )}

          {/* Live Smart-Parse Confirmation */}
          {(() => {
            if (!quickInput.trim()) return null;
            const preview = parseQuickTask(quickInput);
            if (
              !preview.has_explicit_date &&
              !preview.has_explicit_time &&
              !preview.is_anchor
            ) {
              return null;
            }
            const [y, m, d] = preview.scheduled_date.split("-").map(Number);
            const dateLabel = new Date(y, (m || 1) - 1, d || 1).toLocaleDateString(
              undefined,
              { weekday: "short", month: "short", day: "numeric" }
            );
            const timeLabel = preview.scheduled_start
              ? formatTime(preview.scheduled_start, timeFormat)
              : null;
            return (
              <div className="px-3 flex flex-wrap items-center gap-2 text-xs text-[var(--tone-ink-muted)]">
                <span className="font-medium text-[var(--tone-ink)]">
                  “{preview.title}”
                </span>
                <span className="text-[var(--tone-accent)] font-mono-meta">
                  → {dateLabel}
                  {timeLabel ? ` at ${timeLabel}` : ""}
                </span>
                {preview.is_anchor && (
                  <span className="inline-flex items-center gap-1 text-[var(--tone-accent)] font-medium">
                    <Anchor className="h-3 w-3" strokeWidth={2.2} />
                    Anchored
                  </span>
                )}
              </div>
            );
          })()}
        </section>

        {/* Daily Resurfacing Ritual */}
        <AnimatePresence>
          {staleResurface.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              transition={iosSpringSnappy}
              className="tone-paper p-4 sm:p-5 border-[var(--tone-accent-border)] bg-[var(--tone-accent-soft)]/50 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 text-[var(--tone-accent)] shrink-0" />
                  <h2 className="font-display text-sm font-semibold text-[var(--tone-ink)]">
                    Resurfacing check
                  </h2>
                </div>
                <span className="font-mono-meta text-xs text-[var(--tone-accent)]">
                  {staleResurface.length} aging
                </span>
              </div>

              <div className="divide-y divide-[var(--tone-accent-border)]/60">
                {staleResurface.slice(0, 5).map((t) => (
                  <div
                    key={t.id}
                    className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => setEditingTask(t)}
                        className="font-medium text-[var(--tone-ink)] hover:underline truncate"
                      >
                        {t.title}
                      </button>
                      <span className="font-mono-meta text-[var(--tone-accent)] shrink-0">
                        {ageLabel(t.created_at)}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => keepToday(t)}
                        className="font-medium text-[var(--tone-ink)] hover:text-[var(--tone-accent)] underline"
                      >
                        Keep today
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateTask(t.id, {
                            zone: "radar",
                            last_triaged_at: new Date().toISOString(),
                          })
                        }
                        className="text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)]"
                      >
                        Move to radar
                      </button>
                      <button
                        type="button"
                        onClick={() => updateTask(t.id, { status: "dropped" })}
                        className="text-[var(--tone-ink-subtle)] hover:text-[var(--tone-accent)]"
                      >
                        Drop
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Active Workspace View (Calendar sits at the top on login) */}
        <AnimatePresence mode="wait">
          {view === "sheet" && (
            <motion.section
              key="sheet"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={iosSpringSnappy}
              className="grid grid-cols-1 md:grid-cols-2 gap-5"
            >
              {(["morning", "afternoon", "waiting", "radar"] as const).map(
                (zone) => {
                  const zoneTasks = activeTasks.filter(
                    (t) => t.zone === zone && !t.is_anchor
                  );
                  return (
                    <div key={zone} className="tone-paper p-5 space-y-3">
                      <div className="flex items-center justify-between pb-2.5 border-b border-[var(--tone-border)]">
                        <h3 className="font-display text-sm font-semibold text-[var(--tone-ink)]">
                          {zone === "radar"
                            ? "Radar (keep in mind)"
                            : zone === "waiting"
                            ? "Waiting on"
                            : zone.charAt(0).toUpperCase() + zone.slice(1)}
                        </h3>
                        <span className="font-mono-meta text-xs text-[var(--tone-ink-subtle)]">
                          {zoneTasks.length}
                        </span>
                      </div>

                      <div className="divide-y divide-[var(--tone-border)]">
                        {zoneTasks.length === 0 ? (
                          <p className="text-xs text-[var(--tone-ink-subtle)] py-4">
                            Clear. Nothing parked here right now.
                          </p>
                        ) : (
                          zoneTasks.map((task) => (
                            <motion.div
                              key={task.id}
                              layout
                              transition={iosSpringSnappy}
                              className="group py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-3"
                            >
                              <div className="flex items-start gap-3 flex-1 min-w-0">
                                <button
                                  type="button"
                                  onClick={() => toggleDone(task)}
                                  aria-label={`Complete ${task.title}`}
                                  className="mt-0.5 h-4 w-4 rounded border border-[var(--tone-border-strong)] hover:border-[var(--tone-accent)] shrink-0 transition"
                                />
                                <button
                                  type="button"
                                  onClick={() => setEditingTask(task)}
                                  className="text-left flex-1 min-w-0 space-y-1"
                                >
                                  <p className="text-sm font-medium text-[var(--tone-ink)] leading-snug">
                                    {task.title}
                                  </p>
                                  {task.context_cue && (
                                    <p className="text-xs text-[var(--tone-ink-muted)] leading-relaxed">
                                      {task.context_cue}
                                    </p>
                                  )}
                                  <div className="flex flex-wrap items-center gap-1.5 font-mono-meta text-xs text-[var(--tone-ink-subtle)]">
                                    <span>{ageLabel(task.created_at)}</span>
                                    {task.project_tag && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span>{task.project_tag}</span>
                                      </>
                                    )}
                                    {task.duration_minutes > 0 && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span>{task.duration_minutes}m</span>
                                      </>
                                    )}
                                    {task.remind_at && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="inline-flex items-center gap-1 text-[var(--tone-accent)]">
                                          <Bell className="h-3 w-3" />
                                          {formatTime(task.remind_at, timeFormat)}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </button>
                              </div>

                              <div className="flex items-center gap-1 opacity-75 group-hover:opacity-100 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => toggleAnchor(task)}
                                  title="Anchor task"
                                  aria-label={`Anchor ${task.title}`}
                                  className="p-1.5 text-[var(--tone-ink-subtle)] hover:text-[var(--tone-accent)] transition"
                                >
                                  <Anchor className="h-3.5 w-3.5" strokeWidth={1.75} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setFocusTaskId(task.id)}
                                  title="Focus lock"
                                  aria-label={`Focus on ${task.title}`}
                                  className="p-1.5 text-[var(--tone-ink-subtle)] hover:text-[var(--tone-accent)] transition"
                                >
                                  <Play className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </motion.div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                }
              )}
            </motion.section>
          )}

          {view === "board" && (
            <motion.section
              key="board"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={iosSpringSnappy}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              {(["inbox", "todo", "in_progress", "done"] as const).map(
                (col) => {
                  const colTasks = filteredTasks.filter(
                    (t) => t.status === col
                  );
                  const colLabel =
                    col === "inbox"
                      ? "Inbox"
                      : col === "todo"
                      ? "To do"
                      : col === "in_progress"
                      ? "In progress"
                      : "Done";

                  return (
                    <div key={col} className="tone-paper p-4 space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-[var(--tone-border)]">
                        <h3 className="font-display text-sm font-semibold text-[var(--tone-ink)]">
                          {colLabel}
                        </h3>
                        <span className="font-mono-meta text-xs text-[var(--tone-ink-subtle)]">
                          {colTasks.length}
                        </span>
                      </div>

                      <div className="divide-y divide-[var(--tone-border)]">
                        {colTasks.length === 0 ? (
                          <p className="py-4 text-xs text-[var(--tone-ink-subtle)]">
                            Empty column.
                          </p>
                        ) : (
                          colTasks.slice(0, 15).map((t) => (
                            <motion.div
                              key={t.id}
                              layout
                              transition={iosSpringSnappy}
                              className="py-3 first:pt-1 last:pb-1 space-y-1.5"
                            >
                              <button
                                type="button"
                                onClick={() => setEditingTask(t)}
                                className={`text-left text-sm font-medium w-full leading-snug ${
                                  col === "done"
                                    ? "line-through text-[var(--tone-ink-muted)]"
                                    : "text-[var(--tone-ink)]"
                                }`}
                              >
                                {t.title}
                              </button>
                              <div className="flex items-center justify-between font-mono-meta text-xs text-[var(--tone-ink-subtle)]">
                                <span>{t.zone}</span>
                                {col !== "done" && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const nextStatus: TaskStatus =
                                        col === "inbox"
                                          ? "todo"
                                          : col === "todo"
                                          ? "in_progress"
                                          : "done";
                                      if (
                                        nextStatus === "done" &&
                                        chimeEnabled
                                      ) {
                                        playChime("complete", chimeSound);
                                      }
                                      updateTask(t.id, {
                                        status: nextStatus,
                                        completed_at:
                                          nextStatus === "done"
                                            ? new Date().toISOString()
                                            : null,
                                      });
                                    }}
                                    className="text-[var(--tone-accent)] hover:underline whitespace-nowrap"
                                  >
                                    Advance
                                  </button>
                                )}
                              </div>
                            </motion.div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                }
              )}
            </motion.section>
          )}

          {(view === "timeblock" || view === "calendar") && (
            <motion.section
              key={`${view}-${grain}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={iosSpringSnappy}
            >
              <CalendarViews
                mode={view}
                grain={grain}
                tasks={filteredTasks}
                timeFormat={timeFormat}
                onSelectTask={(t) => setEditingTask(t)}
                onFocusTask={(t) => setFocusTaskId(t.id)}
                onScheduleHour={(taskId, isoStart, ymd) =>
                  updateTask(taskId, {
                    scheduled_start: isoStart,
                    remind_at: isoStart,
                    scheduled_date: ymd,
                    reminded: false,
                  })
                }
                onQuickCreateAt={openStructuredAt}
                onOpenDay={(ymd) => setSelectedDayYmd(ymd)}
              />
            </motion.section>
          )}
        </AnimatePresence>

        {/* Unlimited Memory Anchors Bento Grid */}
        <section className="rounded-[20px] border border-[var(--tone-accent-border)] bg-[var(--tone-accent-wash)] p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2">
              <Anchor
                className="h-4 w-4 text-[var(--tone-accent)] shrink-0"
                strokeWidth={1.9}
              />
              <h2 className="font-display text-sm font-semibold text-[var(--tone-accent)]">
                Memory anchors
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono-meta text-xs text-[var(--tone-accent)]">
                {anchors.length} anchored
              </span>
              <button
                type="button"
                onClick={() => {
                  setFormAnchor(true);
                  setStructuredOpen(true);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--tone-accent)] hover:bg-[var(--tone-accent-hover)] text-white px-3 py-1 text-xs font-medium transition"
              >
                <Plus className="h-3 w-3" strokeWidth={2} />
                <span>Anchor</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 auto-rows-fr">
            {anchors.map((task, idx) => (
              <motion.article
                key={task.id}
                layout
                transition={iosSpringSnappy}
                className={`tone-paper p-4 sm:p-5 border-[var(--tone-accent-border)] flex flex-col justify-between gap-4 min-h-[116px] ${
                  anchors.length >= 2 && idx === 0
                    ? "sm:col-span-2 lg:col-span-2"
                    : ""
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono-meta text-xs text-[var(--tone-accent)]">
                      <Anchor className="h-3 w-3" strokeWidth={2} />
                      <span>Anchored</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleAnchor(task)}
                      title="Unanchor task"
                      aria-label="Unanchor task"
                      className="text-[var(--tone-accent)] hover:opacity-70 transition p-1 -m-1"
                    >
                      <Anchor className="h-3.5 w-3.5" strokeWidth={2.2} />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingTask(task)}
                    className="text-left block w-full"
                  >
                    <h3 className="font-display text-base font-semibold text-[var(--tone-ink)] leading-snug">
                      {task.title}
                    </h3>
                    {task.context_cue && (
                      <p className="text-xs text-[var(--tone-ink-muted)] mt-1 leading-relaxed">
                        {task.context_cue}
                      </p>
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-[var(--tone-border)]">
                  <span className="font-mono-meta text-xs text-[var(--tone-ink-subtle)]">
                    {ageLabel(task.created_at)}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setFocusTaskId(task.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--tone-accent)] hover:underline whitespace-nowrap"
                    >
                      <Play className="h-3 w-3" />
                      <span>Focus</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleDone(task)}
                      className="text-xs font-medium text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)] whitespace-nowrap"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}

            <button
              type="button"
              onClick={() => {
                setFormAnchor(true);
                setStructuredOpen(true);
              }}
              className="rounded-[var(--radius-card)] border border-dashed border-[var(--tone-border-strong)] hover:border-[var(--tone-accent)] p-5 text-left text-xs text-[var(--tone-ink-subtle)] hover:text-[var(--tone-ink-muted)] transition flex flex-col justify-between min-h-[116px]"
            >
              <Anchor className="h-4 w-4 text-[var(--tone-accent)]/70" strokeWidth={1.75} />
              <span>Anchor another important task</span>
            </button>
          </div>
        </section>

        {/* Completed Ledger */}
        {profile.show_completed_ledger !== false && (
          <section className="tone-paper p-5 space-y-3">
          <div className="flex items-center justify-between pb-2.5 border-b border-[var(--tone-border)]">
            <h2 className="font-display text-sm font-semibold text-[var(--tone-ink)]">
              Completed ledger
            </h2>
            <span className="font-mono-meta text-xs text-[var(--tone-ink-subtle)]">
              {completedLedger.length} logged
            </span>
          </div>

          {completedLedger.length === 0 ? (
            <p className="text-xs text-[var(--tone-ink-subtle)] py-2">
              Finished tasks appear here chronologically so you remember what
              shipped.
            </p>
          ) : (
            <div className="divide-y divide-[var(--tone-border)]">
              {completedLedger.map((t) => (
                <div
                  key={t.id}
                  className="py-2.5 flex items-center justify-between gap-4 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => toggleDone(t)}
                    className="flex items-center gap-2.5 text-left min-w-0 hover:opacity-80 transition"
                  >
                    <Check className="h-3.5 w-3.5 text-[var(--tone-accent)] shrink-0" />
                    <span className="line-through text-[var(--tone-ink-muted)] truncate">
                      {t.title}
                    </span>
                  </button>
                  <span className="font-mono-meta text-[var(--tone-ink-subtle)] whitespace-nowrap shrink-0">
                    {t.completed_at
                      ? formatDateTime(t.completed_at, timeFormat)
                      : ""}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
        )}
      </main>

      {/* Redesigned Memorable Add Task Modal */}
      <AnimatePresence>
        {structuredOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setStructuredOpen(false)}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-none touch-none"
          >
            <motion.form
              onSubmit={addStructuredTask}
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 36, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 36, opacity: 0, scale: 0.98 }}
              transition={iosSpringSheet}
              className="w-full sm:max-w-md rounded-t-[24px] sm:rounded-[24px] border border-[var(--tone-border)] bg-[var(--tone-paper)] shadow-2xl overflow-hidden touch-auto overscroll-contain"
            >
              {/* Branded Header */}
              <div className="px-6 pt-5 pb-4 bg-[var(--tone-accent-wash)] border-b border-[var(--tone-border)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <BrandLogo size={36} />
                  <div>
                    <h3 className="font-display text-lg font-semibold tracking-[-0.015em] text-[var(--tone-ink)] leading-tight">
                      New task
                    </h3>
                    <p className="text-xs text-[var(--tone-ink-muted)]">
                      Capture it clearly so it sticks
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStructuredOpen(false)}
                  aria-label="Close"
                  className="h-8 w-8 rounded-full inline-flex items-center justify-center text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)] hover:bg-[var(--tone-paper)]/80 transition"
                >
                  <X className="h-4 w-4" strokeWidth={1.7} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--tone-ink-muted)]">
                    What do you want to remember?
                  </label>
                  <input
                    required
                    autoFocus
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. Call Sarah about project plans"
                    className="w-full rounded-[12px] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-4 py-3 text-base font-medium text-[var(--tone-ink)] placeholder:text-[var(--tone-ink-subtle)] outline-none focus:border-[var(--tone-accent)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--tone-ink-muted)]">
                    Why it matters (optional)
                  </label>
                  <input
                    value={formCue}
                    onChange={(e) => setFormCue(e.target.value)}
                    placeholder="A quick clue for your future self"
                    className="w-full rounded-[12px] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-4 py-2.5 text-sm text-[var(--tone-ink)] placeholder:text-[var(--tone-ink-subtle)] outline-none focus:border-[var(--tone-accent)]"
                  />
                </div>

                {/* Simple Part-of-Day Selector */}
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[var(--tone-ink-muted)]">
                    Part of day
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: "morning", label: "Morning" },
                        { id: "afternoon", label: "Afternoon" },
                        { id: "radar", label: "Later" },
                      ] as const
                    ).map((opt) => {
                      const active = formZone === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setFormZone(opt.id)}
                          className={`rounded-full border py-2 text-xs font-medium transition ${
                            active
                              ? "border-[var(--tone-accent)] bg-[var(--tone-accent)] text-white"
                              : "border-[var(--tone-border)] bg-[var(--tone-canvas)] text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Date & Optional Reminder Time */}
                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--tone-ink-muted)]">
                      Date
                    </span>
                    <input
                      type="date"
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="w-full rounded-[12px] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-3 py-2.5 text-xs font-mono-meta text-[var(--tone-ink)] outline-none focus:border-[var(--tone-accent)]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--tone-ink-muted)]">
                      Remind at (optional)
                    </span>
                    <input
                      type="time"
                      value={formTime}
                      onChange={(e) => setFormTime(e.target.value)}
                      className="w-full rounded-[12px] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-3 py-2.5 text-xs font-mono-meta text-[var(--tone-ink)] outline-none focus:border-[var(--tone-accent)]"
                    />
                  </label>
                </div>

                {/* Cool Anchor Toggle Card */}
                <button
                  type="button"
                  onClick={() => setFormAnchor((v) => !v)}
                  className={`w-full rounded-[14px] border px-4 py-3 flex items-center justify-between gap-3 text-left transition ${
                    formAnchor
                      ? "border-[var(--tone-accent)] bg-[var(--tone-accent-soft)] text-[var(--tone-accent)]"
                      : "border-[var(--tone-border)] bg-[var(--tone-canvas)] text-[var(--tone-ink)] hover:border-[var(--tone-border-strong)]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Anchor className="h-4 w-4 shrink-0" strokeWidth={2} />
                    <div>
                      <p className="text-xs font-semibold">
                        Anchor this task
                      </p>
                      <p className="text-xs opacity-75">
                        Keep it visible in Memory Anchors
                      </p>
                    </div>
                  </div>
                  <span
                    className={`h-5 w-5 rounded-full border flex items-center justify-center shrink-0 transition ${
                      formAnchor
                        ? "border-[var(--tone-accent)] bg-[var(--tone-accent)] text-white"
                        : "border-[var(--tone-border-strong)]"
                    }`}
                  >
                    {formAnchor && <Check className="h-3 w-3" strokeWidth={2.5} />}
                  </span>
                </button>

                <button
                  type="submit"
                  className="w-full rounded-full bg-[var(--tone-accent)] hover:bg-[var(--tone-accent-hover)] text-white py-3 text-sm font-medium transition active:scale-[0.98]"
                >
                  Save task
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Day Tasks View when clicking a calendar date */}
      <AnimatePresence>
        {selectedDayYmd && (
          <DayTasksDrawer
            ymd={selectedDayYmd}
            timeFormat={timeFormat}
            tasks={tasks.filter(
              (t) =>
                t.status !== "dropped" &&
                (t.scheduled_date === selectedDayYmd ||
                  (t.scheduled_start &&
                    toLocalYmd(new Date(t.scheduled_start)) === selectedDayYmd))
            )}
            onToggleDone={toggleDone}
            onToggleAnchor={toggleAnchor}
            onSelectTask={(t) => setEditingTask(t)}
            onFocusTask={(t) => setFocusTaskId(t.id)}
            onAddTask={(ymd) => {
              setSelectedDayYmd(null);
              openStructuredAt(ymd);
            }}
            onClose={() => setSelectedDayYmd(null)}
          />
        )}
      </AnimatePresence>

      {/* Task Edit / Scratchpad Drawer */}
      <AnimatePresence>
        {editingTask && (
          <TaskDetailDrawer
            task={editingTask}
            canPinMore={anchors.length < 3}
            onSave={updateTask}
            onDelete={deleteTask}
            onClose={() => setEditingTask(null)}
          />
        )}
      </AnimatePresence>

      {/* Distraction-Free Focus Lock */}
      <AnimatePresence>
        {focusTask && (
          <FocusOverlay
            task={focusTask}
            chimeEnabled={chimeEnabled}
            chimeSound={chimeSound}
            defaultMinutes={profile.default_focus_minutes}
            defaultClockStyle={profile.default_clock_style}
            onUpdateNotes={(id, notes) => updateTask(id, { notes })}
            onComplete={toggleDone}
            onClose={() => setFocusTaskId(null)}
          />
        )}
      </AnimatePresence>

      {/* My Account & Customization Drawer */}
      <AnimatePresence>
        {accountOpen && (
          <AccountDrawer
            profile={profile}
            stats={{
              total: tasks.length,
              active: activeTasks.length,
              anchors: anchors.length,
              completed: tasks.filter((t) => t.status === "done").length,
            }}
            onProfileChange={onProfileChange}
            onExportBackup={exportBackup}
            onClearCompleted={() =>
              onTasksChange(tasks.filter((t) => t.status !== "done"))
            }
            onSignOut={onSignOut}
            onClose={() => setAccountOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Floating Bottom-Right Quick Add (+) Button */}
      {!structuredOpen &&
        !selectedDayYmd &&
        !editingTask &&
        !focusTask &&
        !accountOpen && (
        <button
          type="button"
          onClick={() => setStructuredOpen(true)}
          aria-label="Add new task"
          className="fixed right-5 bottom-[calc(env(safe-area-inset-bottom)+1.25rem)] z-40 h-14 w-14 rounded-full bg-[var(--tone-accent)] hover:bg-[var(--tone-accent-hover)] text-white inline-flex items-center justify-center shadow-[0_12px_28px_rgba(107,18,40,0.38)] active:scale-95 transition"
        >
          <Plus className="h-6 w-6" strokeWidth={2} />
        </button>
      )}
    </div>
  );
}
