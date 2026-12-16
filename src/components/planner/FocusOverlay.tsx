import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Check, Clock, Pause, Play, RotateCcw, Timer, X } from "lucide-react";
import { iosSpringFocus, iosSpringSnappy } from "@/src/lib/motion";
import { playChime } from "@/src/lib/chime";
import type { ChimeSound, Task } from "@/src/types/planner";

type Props = {
  task: Task;
  chimeEnabled: boolean;
  chimeSound?: ChimeSound;
  defaultMinutes?: number;
  defaultClockStyle?: "digital" | "analog";
  onUpdateNotes: (taskId: string, notes: string) => void;
  onComplete: (task: Task) => void;
  onClose: () => void;
};

const PRESETS = [15, 25, 45, 60];

export function FocusOverlay({
  task,
  chimeEnabled,
  chimeSound = "soft_bell",
  defaultMinutes = 25,
  defaultClockStyle = "digital",
  onUpdateNotes,
  onComplete,
  onClose,
}: Props) {
  const safeDefaultMin = Math.max(1, Math.min(240, Math.floor(defaultMinutes)));
  const isPreset = PRESETS.includes(safeDefaultMin);
  const [totalSeconds, setTotalSeconds] = useState(safeDefaultMin * 60);
  const [secondsLeft, setSecondsLeft] = useState(safeDefaultMin * 60);
  const [selectedPreset, setSelectedPreset] = useState<number | "custom">(
    isPreset ? safeDefaultMin : "custom"
  );
  const [customMinutes, setCustomMinutes] = useState(String(safeDefaultMin));
  const [customSeconds, setCustomSeconds] = useState("0");
  const [clockStyle, setClockStyle] = useState<"digital" | "analog">(
    defaultClockStyle
  );
  const [running, setRunning] = useState(false);
  const [notes, setNotes] = useState(task.notes ?? "");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (chimeEnabled) playChime("focusDone", chimeSound);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, chimeEnabled, chimeSound]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (notes !== (task.notes ?? "")) onUpdateNotes(task.id, notes);
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [notes, task.id, task.notes, onUpdateNotes, onClose]);

  function applyDuration(minutes: number, extraSeconds = 0) {
    const clampedMin = Math.max(0, Math.min(240, Math.floor(minutes)));
    const clampedSec = Math.max(0, Math.min(59, Math.floor(extraSeconds)));
    const nextTotal = Math.max(10, clampedMin * 60 + clampedSec);
    setRunning(false);
    setTotalSeconds(nextTotal);
    setSecondsLeft(nextTotal);
  }

  function handlePresetSelect(m: number) {
    setSelectedPreset(m);
    applyDuration(m, 0);
  }

  function handleCustomSubmit(e: React.FormEvent) {
    e.preventDefault();
    const m = Number(customMinutes) || 0;
    const s = Number(customSeconds) || 0;
    applyDuration(m, s);
  }

  function formatRemaining(sec: number) {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const rem = sec % 60;
    if (hrs > 0) {
      return `${hrs}:${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
    }
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }

  function handleSaveNotes() {
    onUpdateNotes(task.id, notes);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1400);
  }

  const progress = totalSeconds > 0 ? secondsLeft / totalSeconds : 0;
  const elapsedSeconds = Math.max(0, totalSeconds - secondsLeft);
  const elapsedFraction = totalSeconds > 0 ? elapsedSeconds / totalSeconds : 0;

  // HD Analog SVG geometry (280x280 crisp dial)
  const size = 280;
  const center = size / 2;
  const arcRadius = 119;
  const circumference = 2 * Math.PI * arcRadius;
  // Arc sweeps clockwise from 12 o'clock (60) showing remaining progress
  const arcOffset = circumference * elapsedFraction;

  // Continuous cumulative angles so all three hands ALWAYS sweep smoothly clockwise
  // without rewinding backward at 60s / 60m boundaries.
  const secondAngle = elapsedSeconds * 6; // 360° per 60s, clockwise
  const minuteAngle = elapsedSeconds * 0.1; // 6° per minute (360° per 60m), clockwise
  const hourAngle = elapsedSeconds / 120; // 0.5° per minute (30° per hour), clockwise

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.985 }}
      transition={iosSpringFocus}
      className="fixed inset-0 z-50 bg-[var(--tone-canvas)] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div className="tone-paper w-full max-w-xl p-6 sm:p-8 space-y-6 my-auto">
        {/* Top Row */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-[13px] font-medium text-[var(--tone-accent)]">
            Focus lock
          </span>

          {/* Digital / Analog Switcher */}
          <div className="relative inline-flex items-center rounded-full bg-[var(--tone-paper-muted)] p-1 border border-[var(--tone-border)]">
            {(
              [
                { id: "digital", label: "Digital", Icon: Timer },
                { id: "analog", label: "Analog", Icon: Clock },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setClockStyle(id)}
                className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-medium transition whitespace-nowrap ${
                  clockStyle === id
                    ? "text-[var(--tone-ink)]"
                    : "text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)]"
                }`}
              >
                {clockStyle === id && (
                  <motion.span
                    layoutId="focus-clock-style"
                    transition={iosSpringSnappy}
                    className="absolute inset-0 rounded-full bg-[var(--tone-paper)] border border-[var(--tone-border)] -z-10"
                  />
                )}
                <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              if (notes !== (task.notes ?? "")) onUpdateNotes(task.id, notes);
              onClose();
            }}
            aria-label="Exit focus mode"
            className="rounded-full border border-[var(--tone-border)] p-1.5 text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)] transition"
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>

        {/* Task Header */}
        <div className="text-center space-y-1.5">
          <h2 className="font-display text-2xl sm:text-[28px] font-semibold tracking-[-0.02em] text-balance text-[var(--tone-ink)]">
            {task.title}
          </h2>
          {task.context_cue && (
            <p className="text-[14px] text-[var(--tone-ink-muted)] max-w-md mx-auto leading-relaxed">
              {task.context_cue}
            </p>
          )}
        </div>

        {/* Duration Presets + Custom */}
        <div className="space-y-3">
          <div className="flex items-center justify-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full bg-[var(--tone-paper-muted)] p-1 border border-[var(--tone-border)]">
              {PRESETS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handlePresetSelect(m)}
                  className={`tabular-nums text-[12px] px-3 py-1.5 rounded-full transition whitespace-nowrap ${
                    selectedPreset === m
                      ? "bg-[var(--tone-paper)] text-[var(--tone-ink)] border border-[var(--tone-border)] font-medium"
                      : "text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)]"
                  }`}
                >
                  {m}m
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedPreset("custom")}
                className={`text-[12px] px-3 py-1.5 rounded-full transition whitespace-nowrap ${
                  selectedPreset === "custom"
                    ? "bg-[var(--tone-accent)] text-white font-medium"
                    : "text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)]"
                }`}
              >
                Custom
              </button>
            </div>
          </div>

          {selectedPreset === "custom" && (
            <form
              onSubmit={handleCustomSubmit}
              className="flex flex-wrap items-center justify-center gap-2"
            >
              <label className="inline-flex items-center gap-1.5 text-[12px] text-[var(--tone-ink-muted)]">
                <input
                  type="number"
                  min={0}
                  max={240}
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(e.target.value)}
                  aria-label="Custom minutes"
                  className="w-16 rounded-[10px] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-2.5 py-1.5 text-center text-base sm:text-[13px] tabular-nums text-[var(--tone-ink)] outline-none focus:border-[var(--tone-accent)]"
                />
                <span>min</span>
              </label>

              <label className="inline-flex items-center gap-1.5 text-[12px] text-[var(--tone-ink-muted)]">
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={customSeconds}
                  onChange={(e) => setCustomSeconds(e.target.value)}
                  aria-label="Custom seconds"
                  className="w-16 rounded-[10px] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-2.5 py-1.5 text-center text-base sm:text-[13px] tabular-nums text-[var(--tone-ink)] outline-none focus:border-[var(--tone-accent)]"
                />
                <span>sec</span>
              </label>

              <button
                type="submit"
                className="rounded-full bg-[var(--tone-accent)] hover:bg-[var(--tone-accent-hover)] text-white px-4 py-1.5 text-[12px] font-medium transition whitespace-nowrap"
              >
                Set time
              </button>
            </form>
          )}
        </div>

        {/* Clock Display: Digital OR Analog */}
        <div className="flex flex-col items-center justify-center py-2">
          {clockStyle === "digital" ? (
            <div className="w-full max-w-xs text-center space-y-3">
              <div className="font-sans tabular-nums text-6xl sm:text-7xl font-semibold tracking-[-0.03em] text-[var(--tone-ink)]">
                {formatRemaining(secondsLeft)}
              </div>
              <div className="h-1.5 w-full rounded-full bg-[var(--tone-accent-soft)] overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-[var(--tone-accent)]"
                  initial={false}
                  animate={{ width: `${Math.round(progress * 100)}%` }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
              </div>
            </div>
          ) : (
            <div className="relative flex flex-col items-center">
              <svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                role="img"
                aria-label={`Analog focus timer showing ${formatRemaining(
                  secondsLeft
                )} remaining`}
                className="select-none drop-shadow-[0_14px_30px_rgba(27,27,24,0.12)] dark:drop-shadow-[0_18px_36px_rgba(0,0,0,0.65)]"
              >
                <defs>
                  <radialGradient id="dial-surface" cx="50%" cy="38%" r="65%">
                    <stop offset="0%" stopColor="var(--tone-paper)" />
                    <stop offset="100%" stopColor="var(--tone-canvas)" />
                  </radialGradient>
                </defs>

                {/* Outer Machined Bezel */}
                <circle
                  cx={center}
                  cy={center}
                  r="134"
                  fill="var(--tone-ink)"
                />
                <circle
                  cx={center}
                  cy={center}
                  r="128"
                  fill="url(#dial-surface)"
                  stroke="var(--tone-border)"
                  strokeWidth="1.5"
                />

                {/* Recessed Progress Track */}
                <circle
                  cx={center}
                  cy={center}
                  r={arcRadius}
                  fill="none"
                  stroke="var(--tone-accent-soft)"
                  strokeWidth="5"
                />

                {/* Bold Burgundy Remaining Arc */}
                <circle
                  cx={center}
                  cy={center}
                  r={arcRadius}
                  fill="none"
                  stroke="var(--tone-accent)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={arcOffset}
                  transform={`rotate(-90 ${center} ${center})`}
                  style={{ transition: "stroke-dashoffset 0.55s ease-out" }}
                />

                {/* 60 Precision Minute Ticks */}
                {Array.from({ length: 60 }, (_, i) => {
                  const angle = (i * 6 * Math.PI) / 180;
                  const isFiveMin = i % 5 === 0;
                  const isQuarter = i % 15 === 0;
                  const outerR = 112;
                  const innerR = isQuarter ? 99 : isFiveMin ? 102 : 107;
                  return (
                    <line
                      key={i}
                      x1={center + innerR * Math.sin(angle)}
                      y1={center - innerR * Math.cos(angle)}
                      x2={center + outerR * Math.sin(angle)}
                      y2={center - outerR * Math.cos(angle)}
                      stroke={
                        isQuarter
                          ? "var(--tone-accent)"
                          : isFiveMin
                          ? "var(--tone-ink)"
                          : "var(--tone-border-strong)"
                      }
                      strokeWidth={isQuarter ? 3.2 : isFiveMin ? 2.4 : 1.15}
                      strokeLinecap="round"
                    />
                  );
                })}

                {/* Bold Minute Numbers: 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60 */}
                {Array.from({ length: 12 }, (_, idx) => {
                  const num = (idx + 1) * 5;
                  const angle = (num * 6 * Math.PI) / 180;
                  const numRadius = 83;
                  const x = center + numRadius * Math.sin(angle);
                  const y = center - numRadius * Math.cos(angle);
                  const isQuarter = num % 15 === 0;

                  return (
                    <text
                      key={num}
                      x={x}
                      y={y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontFamily="Inter, sans-serif"
                      fontWeight="600"
                      fontSize={isQuarter ? "16" : "13.5"}
                      fill={
                        isQuarter ? "var(--tone-accent)" : "var(--tone-ink)"
                      }
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {num}
                    </text>
                  );
                })}

                {/* Bold Tapered Hour Hand (shorter & wider, sweeps clockwise) */}
                <g
                  transform={`rotate(${hourAngle} ${center} ${center})`}
                  style={{ transition: "transform 0.5s linear" }}
                >
                  <polygon
                    points={`${center - 6},${center + 14} ${center - 4.2},${
                      center - 42
                    } ${center},${center - 52} ${center + 4.2},${
                      center - 42
                    } ${center + 6},${center + 14}`}
                    fill="var(--tone-ink)"
                    opacity="0.92"
                  />
                  <line
                    x1={center}
                    y1={center - 14}
                    x2={center}
                    y2={center - 40}
                    stroke="var(--tone-paper)"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    opacity="0.65"
                  />
                </g>

                {/* Bold Tapered Minute Hand (longer & sleeker, sweeps clockwise) */}
                <g
                  transform={`rotate(${minuteAngle} ${center} ${center})`}
                  style={{ transition: "transform 0.5s linear" }}
                >
                  <polygon
                    points={`${center - 4.2},${center + 18} ${center - 2.4},${
                      center - 68
                    } ${center},${center - 80} ${center + 2.4},${
                      center - 68
                    } ${center + 4.2},${center + 18}`}
                    fill="var(--tone-ink)"
                  />
                  <line
                    x1={center}
                    y1={center - 16}
                    x2={center}
                    y2={center - 62}
                    stroke="var(--tone-paper)"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                    opacity="0.55"
                  />
                </g>

                {/* Bold Burgundy Second Hand with Counterweight Loop (sweeps clockwise) */}
                <g
                  transform={`rotate(${secondAngle} ${center} ${center})`}
                  style={{ transition: "transform 0.25s linear" }}
                >
                  <line
                    x1={center}
                    y1={center + 26}
                    x2={center}
                    y2={center - 102}
                    stroke="var(--tone-accent)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={center}
                    cy={center + 19}
                    r="4.5"
                    fill="var(--tone-paper)"
                    stroke="var(--tone-accent)"
                    strokeWidth="2.2"
                  />
                </g>

                {/* Layered Horological Center Pin */}
                <circle
                  cx={center}
                  cy={center}
                  r="8"
                  fill="var(--tone-ink)"
                />
                <circle
                  cx={center}
                  cy={center}
                  r="4.2"
                  fill="var(--tone-accent)"
                />
                <circle cx={center} cy={center} r="1.6" fill="#ffffff" />
              </svg>

              <p className="mt-3 font-sans tabular-nums text-[15px] font-medium text-[var(--tone-ink-muted)]">
                {formatRemaining(secondsLeft)} remaining
              </p>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (secondsLeft === 0) setSecondsLeft(totalSeconds);
              setRunning(!running);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--tone-accent)] hover:bg-[var(--tone-accent-hover)] text-[var(--tone-ink-on-accent)] px-6 py-2.5 text-[14px] font-medium active:scale-[0.98] transition whitespace-nowrap"
          >
            {running ? (
              <Pause className="h-4 w-4" strokeWidth={1.7} />
            ) : (
              <Play className="h-4 w-4" strokeWidth={1.7} />
            )}
            <span>
              {running
                ? "Pause"
                : secondsLeft === 0
                ? "Restart"
                : "Start focus"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(totalSeconds);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--tone-border)] bg-[var(--tone-paper)] hover:bg-[var(--tone-paper-muted)] px-4 py-2.5 text-[14px] text-[var(--tone-ink)] transition whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (notes !== (task.notes ?? "")) onUpdateNotes(task.id, notes);
              onComplete(task);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--tone-border-strong)] bg-[var(--tone-paper)] hover:bg-[var(--tone-paper-muted)] px-4 py-2.5 text-[14px] font-medium text-[var(--tone-ink)] transition whitespace-nowrap"
          >
            <Check
              className="h-4 w-4 text-[var(--tone-accent)]"
              strokeWidth={1.8}
            />
            <span>Complete</span>
          </button>
        </div>

        {/* Per-Task Scratchpad */}
        <div className="space-y-2 pt-4 border-t border-[var(--tone-border)]">
          <div className="flex items-center justify-between">
            <label
              htmlFor="focus-notes"
              className="text-[13px] font-medium text-[var(--tone-ink-muted)]"
            >
              Scratchpad notes
            </label>
            <button
              type="button"
              onClick={handleSaveNotes}
              className="text-[12px] font-medium text-[var(--tone-accent)] hover:underline"
            >
              {savedNotice ? "Saved" : "Save"}
            </button>
          </div>
          <textarea
            id="focus-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={() => onUpdateNotes(task.id, notes)}
            placeholder="Capture quick context, next steps, or links so you never lose the thread..."
            className="w-full rounded-[12px] border border-[var(--tone-border)] bg-[var(--tone-canvas)] p-3 text-base sm:text-[14px] text-[var(--tone-ink)] placeholder:text-[var(--tone-ink-subtle)] outline-none focus:border-[var(--tone-accent)]"
          />
        </div>
      </div>
    </motion.div>
  );
}
