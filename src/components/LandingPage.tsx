import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Bell,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Columns3,
  Compass,
  LayoutList,
  Pin,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from "lucide-react";
import { FloatingGlassNav } from "@/src/components/ui/FloatingGlassNav";
import { BrandWordmark } from "@/src/components/ui/BrandLogo";
import { playChime } from "@/src/lib/chime";
import { iosSpringSnappy } from "@/src/lib/motion";

type Props = {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onOpenAuth: () => void;
  onEnterWorkspace: () => void;
};

type DemoTask = {
  id: string;
  title: string;
  cue: string;
  slot: string;
  done: boolean;
  pinned: boolean;
};

const INITIAL_DEMO_TASKS: DemoTask[] = [
  {
    id: "d1",
    title: "Finalize Q1 project roadmap deck",
    cue: "Before Thursday leadership sync — keep milestones on 1 slide",
    slot: "10:00",
    done: false,
    pinned: true,
  },
  {
    id: "d2",
    title: "Send revised invoice to Northwind Studio",
    cue: "Include updated VAT number and payment link",
    slot: "13:30",
    done: false,
    pinned: true,
  },
  {
    id: "d3",
    title: "Review onboarding checklist on mobile",
    cue: "Verify thumb reachability and chime volume",
    slot: "15:00",
    done: true,
    pinned: false,
  },
];

const LANDING_NAV = [
  { id: "overview", label: "Overview", icon: Compass },
  { id: "memory", label: "Memory", icon: Pin },
  { id: "views", label: "Views", icon: LayoutList },
];

const PREVIEW_VIEWS = [
  {
    id: "sheet",
    label: "Sheet",
    icon: LayoutList,
    summary:
      "Four calm spatial zones keep your morning, afternoon, waiting-on items, and long-term radar visually distinct so you always remember where something lives.",
    highlights: ["Morning & Afternoon", "Waiting on", "Radar (keep in mind)"],
  },
  {
    id: "timeblock",
    label: "Time-Block",
    icon: Clock,
    summary:
      "Pair an hourly day timeline directly beside your unscheduled pool. Assign any task into a clear hour slot without dragging clumsy calendar widgets.",
    highlights: ["Hour-by-hour slots", "Unscheduled pool", "One-click reminders"],
  },
  {
    id: "board",
    label: "Board",
    icon: Columns3,
    summary:
      "Track active work through Inbox, To do, In progress, and Done. Move tasks forward with a single tap and keep clutter out of your focus lane.",
    highlights: ["4 focused stages", "Quick advance", "Zero nested clutter"],
  },
  {
    id: "calendar",
    label: "Calendar",
    icon: Calendar,
    summary:
      "Zoom smoothly between a focused 4-hour window, the full day, a 7-day week, or the entire month—without switching apps or losing task cues.",
    highlights: ["Hour, Day, Week, Month", "Today highlight", "Quick add per cell"],
  },
] as const;

const FAQ_ITEMS = [
  {
    q: "How does Anchor help me actually remember tasks?",
    a: "Instead of burying everything in a flat list, Anchor combines four layers: a 3-slot Burgundy Anchor Strip pinned at the top, a 1-line context cue explaining why each task matters, a daily resurfacing check for anything older than 24 hours, and optional harmonic audio chimes.",
  },
  {
    q: "Can I use it on both my laptop and phone?",
    a: "Yes. Anchor is built as an installable Progressive Web App (PWA) with a responsive mobile layout, 16px touch-friendly inputs, and two capture modes so you can type shorthand on a laptop or tap through the structured form on a phone.",
  },
  {
    q: "Is my data saved right now, and how do Supabase & Vercel fit in?",
    a: "In this workspace, everything persists locally in your browser immediately with one-click JSON backup export. The repository also ships with the complete Supabase SQL schema (Row Level Security + 3-anchor constraint) and Google OAuth setup guide ready for Vercel deployment.",
  },
  {
    q: "Why are there no habit streaks or productivity scores?",
    a: "Decorative scores and streaks punish missed days and create noise. Anchor replaces them with a quiet Completed Ledger—a chronological record of what you actually finished so you can check back anytime.",
  },
];

export function LandingPage({
  theme,
  onToggleTheme,
  onOpenAuth,
  onEnterWorkspace,
}: Props) {
  const [activeNav, setActiveNav] = useState("overview");
  const [demoTasks, setDemoTasks] = useState<DemoTask[]>(INITIAL_DEMO_TASKS);
  const [activePreview, setActivePreview] = useState<
    "sheet" | "timeblock" | "board" | "calendar"
  >("sheet");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [chimePlayed, setChimePlayed] = useState(false);

  function scrollToSection(id: string) {
    setActiveNav(id);
    if (id === "overview") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function toggleDemoDone(id: string) {
    setDemoTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextDone = !t.done;
        if (nextDone) playChime("complete");
        return { ...t, done: nextDone };
      })
    );
  }

  function handleTestChime() {
    playChime("focusDone");
    setChimePlayed(true);
    setTimeout(() => setChimePlayed(false), 1800);
  }

  const completedCount = demoTasks.filter((t) => t.done).length;
  const activeViewObj =
    PREVIEW_VIEWS.find((v) => v.id === activePreview) ?? PREVIEW_VIEWS[0];

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--tone-canvas)] text-[var(--tone-ink)]">
      {/* Floating Glass Pill Navigation */}
      <FloatingGlassNav
        items={LANDING_NAV}
        activeId={activeNav}
        onSelect={scrollToSection}
        onBrandClick={() => scrollToSection("overview")}
        theme={theme}
        onToggleTheme={onToggleTheme}
        actionLabel="App"
        actionAriaLabel="Open Anchor workspace"
        onAction={onEnterWorkspace}
        accentAction
      />

      <main className="flex-1 pt-20 sm:pt-24">
        {/* 1. Hero Section with subtle burgundy wash & live interactive desk card */}
        <section
          id="overview"
          className="mx-auto max-w-6xl px-5 sm:px-6 pt-8 pb-16 sm:pt-14 sm:pb-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={iosSpringSnappy}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--tone-accent)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--tone-accent)]" />
                <span>Calm focus &amp; memory planner</span>
              </div>

              <h1 className="font-display text-4xl sm:text-[52px] font-semibold tracking-[-0.025em] leading-[1.06] text-balance text-[var(--tone-ink)]">
                Remember what matters. Finish what you start.
              </h1>

              <p className="text-[15px] sm:text-base text-[var(--tone-ink-muted)] leading-[1.6] max-w-xl">
                A quiet workspace crafted for deep work and dependable recall.
                Pin your non-negotiables in burgundy, capture stray thoughts in
                one keystroke, and switch effortlessly from Hour to Month views.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onEnterWorkspace}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--tone-accent)] hover:bg-[var(--tone-accent-hover)] text-[var(--tone-ink-on-accent)] px-6 py-3 text-[14px] font-medium transition active:scale-[0.98] whitespace-nowrap"
                >
                  <span>Open workspace</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="rounded-full border border-[var(--tone-border-strong)] bg-[var(--tone-paper)] hover:bg-[var(--tone-paper-muted)] text-[var(--tone-ink)] px-5 py-3 text-[14px] font-medium transition active:scale-[0.98] whitespace-nowrap"
                >
                  Sign in or join
                </button>
              </div>

              <p className="text-[13px] text-[var(--tone-ink-subtle)] flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span>Works offline (PWA)</span>
                <span aria-hidden="true">·</span>
                <span>Google &amp; email ready</span>
                <span aria-hidden="true">·</span>
                <span>Light &amp; obsidian modes</span>
              </p>
            </motion.div>

            {/* Right: Live Interactive Desk Preview on Burgundy Wash */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...iosSpringSnappy, delay: 0.05 }}
              className="lg:col-span-6"
            >
              <div className="rounded-[24px] border border-[var(--tone-accent-border)] bg-[var(--tone-accent-wash)] p-4 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Pin
                      className="h-4 w-4 text-[var(--tone-accent)]"
                      strokeWidth={1.6}
                    />
                    <span className="text-[13px] font-medium text-[var(--tone-ink)]">
                      Today’s interactive preview
                    </span>
                  </div>
                  <span className="text-[12px] font-medium tabular-nums text-[var(--tone-accent)]">
                    {completedCount}/{demoTasks.length} done
                  </span>
                </div>

                {/* Mini Burgundy Progress Bar */}
                <div className="h-1.5 w-full rounded-full bg-[var(--tone-accent-soft)] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-[var(--tone-accent)]"
                    initial={false}
                    animate={{
                      width: `${Math.round(
                        (completedCount / demoTasks.length) * 100
                      )}%`,
                    }}
                    transition={iosSpringSnappy}
                  />
                </div>

                <div className="space-y-2.5">
                  {demoTasks.map((task) => (
                    <div
                      key={task.id}
                      className={`tone-paper p-3.5 sm:p-4 flex items-start gap-3 transition-colors ${
                        task.pinned && !task.done
                          ? "border-[var(--tone-accent-border)]"
                          : ""
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleDemoDone(task.id)}
                        aria-label={`Mark ${task.title} ${
                          task.done ? "incomplete" : "complete"
                        }`}
                        className={`mt-0.5 h-5 w-5 rounded-full border flex items-center justify-center shrink-0 transition ${
                          task.done
                            ? "bg-[var(--tone-accent)] border-[var(--tone-accent)] text-white"
                            : "border-[var(--tone-border-strong)] hover:border-[var(--tone-accent)]"
                        }`}
                      >
                        {task.done && <Check className="h-3 w-3" strokeWidth={2.2} />}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={`text-[14px] font-medium leading-snug ${
                              task.done
                                ? "line-through text-[var(--tone-ink-muted)]"
                                : "text-[var(--tone-ink)]"
                            }`}
                          >
                            {task.title}
                          </p>
                          <span className="text-[12px] tabular-nums text-[var(--tone-ink-subtle)] shrink-0">
                            {task.slot}
                          </span>
                        </div>
                        <p className="text-[13px] text-[var(--tone-ink-muted)] mt-0.5">
                          {task.cue}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleTestChime}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--tone-accent)] hover:underline"
                  >
                    <Volume2 className="h-4 w-4" strokeWidth={1.6} />
                    <span>
                      {chimePlayed ? "Chime played" : "Test completion chime"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onEnterWorkspace}
                    className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--tone-ink)] hover:text-[var(--tone-accent)] transition-colors"
                  >
                    <Play className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>Try full focus lock</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 2. Four Memory Pillars */}
        <section
          id="memory"
          className="border-t border-[var(--tone-border)] bg-[var(--tone-paper)] py-16 sm:py-24 scroll-mt-20"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-6 space-y-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-[13px] font-medium text-[var(--tone-accent)]">
                Built for human memory
              </p>
              <h2 className="font-display text-3xl sm:text-[36px] font-semibold tracking-[-0.015em] leading-[1.15] text-balance text-[var(--tone-ink)]">
                Why ordinary to-do lists fade into the background
              </h2>
              <p className="text-[15px] text-[var(--tone-ink-muted)] leading-relaxed">
                When every task looks like an identical grey row, your brain
                stops reading it. Anchor layers four quiet signals so key work
                stays unmistakably visible.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  icon: Pin,
                  title: "Three-slot burgundy anchor strip",
                  body: "Only three non-negotiable tasks can be pinned at the top of your desk at once—forcing clear priority and keeping them permanently in sight.",
                },
                {
                  icon: Sparkles,
                  title: "Context and trigger cues",
                  body: "Attach a calm one-line note under any task explaining why it matters or what triggers it, so your future self acts without second-guessing.",
                },
                {
                  icon: RotateCcw,
                  title: "Daily resurfacing check",
                  body: "Unfinished tasks older than 24 hours never silently disappear. A gentle prompt lets you keep them today, park them on Radar, or drop them.",
                },
                {
                  icon: Bell,
                  title: "Harmonic chimes and Radar zone",
                  body: "Keep lower-urgency reminders visible in the dedicated Radar zone, and hear soft Web Audio harmonic chimes when focus blocks or alerts complete.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-[var(--radius-card)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] p-6 space-y-3"
                  >
                    <div className="h-10 w-10 rounded-full bg-[var(--tone-accent-soft)] border border-[var(--tone-accent-border)] text-[var(--tone-accent)] flex items-center justify-center">
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
                    </div>
                    <h3 className="font-display text-[18px] font-semibold tracking-[-0.015em] text-[var(--tone-ink)]">
                      {item.title}
                    </h3>
                    <p className="text-[14px] text-[var(--tone-ink-muted)] leading-[1.6]">
                      {item.body}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Rich Burgundy Editorial Rhythm Band */}
        <section className="bg-[var(--tone-accent)] dark:bg-[var(--tone-accent-deep)] text-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-6 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-xl">
                <p className="text-[13px] font-medium text-white/80">
                  Daily rhythm
                </p>
                <h2 className="font-display text-3xl sm:text-[34px] font-semibold tracking-[-0.015em] leading-[1.15]">
                  Three calm steps from stray thought to done
                </h2>
              </div>
              <button
                type="button"
                onClick={onEnterWorkspace}
                className="inline-flex items-center gap-2 self-start rounded-full bg-white text-[#4e0c1c] hover:bg-white/90 px-5 py-2.5 text-[14px] font-medium transition active:scale-[0.98] whitespace-nowrap"
              >
                <span>Start planning</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-white/20">
              <div className="space-y-2.5">
                <p className="text-[13px] font-medium tabular-nums text-white/75">
                  01 · Capture
                </p>
                <h3 className="font-display text-[19px] font-semibold tracking-[-0.015em]">
                  Log in one keystroke
                </h3>
                <p className="text-[14px] text-white/80 leading-[1.6]">
                  Press{" "}
                  <span className="font-mono-code text-[12px] bg-white/15 px-1.5 py-0.5 rounded">
                    N
                  </span>{" "}
                  or type shorthand like{" "}
                  <span className="font-mono-code text-[12px] bg-white/15 px-1.5 py-0.5 rounded">
                    14:30 !pin @radar
                  </span>{" "}
                  to capture straight into the right zone.
                </p>
              </div>

              <div className="space-y-2.5">
                <p className="text-[13px] font-medium tabular-nums text-white/75">
                  02 · Anchor
                </p>
                <h3 className="font-display text-[19px] font-semibold tracking-[-0.015em]">
                  Choose three priorities
                </h3>
                <p className="text-[14px] text-white/80 leading-[1.6]">
                  Promote only the work that makes today successful into the top
                  anchor strip so you never lose track when meetings interrupt.
                </p>
              </div>

              <div className="space-y-2.5">
                <p className="text-[13px] font-medium tabular-nums text-white/75">
                  03 · Focus
                </p>
                <h3 className="font-display text-[19px] font-semibold tracking-[-0.015em]">
                  Lock in &amp; review
                </h3>
                <p className="text-[14px] text-white/80 leading-[1.6]">
                  Open Focus Lock with a calm countdown, jot down working notes,
                  hear the harmonic chime, and see your progress in the ledger.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Interactive Views Showcase */}
        <section
          id="views"
          className="mx-auto max-w-6xl px-5 sm:px-6 py-16 sm:py-24 space-y-8 scroll-mt-20"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <p className="text-[13px] font-medium text-[var(--tone-accent)]">
                Adaptive workspace
              </p>
              <h2 className="font-display text-3xl sm:text-[34px] font-semibold tracking-[-0.015em] leading-[1.15]">
                One list, four lenses on your time
              </h2>
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[var(--tone-paper-muted)] p-1 border border-[var(--tone-border)] self-start">
              {PREVIEW_VIEWS.map((item) => {
                const Icon = item.icon;
                const active = item.id === activePreview;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActivePreview(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-medium transition whitespace-nowrap ${
                      active
                        ? "bg-[var(--tone-accent)] text-white"
                        : "text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)]"
                    }`}
                  >
                    <Icon className="h-[14px] w-[14px]" strokeWidth={1.6} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeViewObj.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={iosSpringSnappy}
              className="tone-paper p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              <div className="lg:col-span-5 space-y-4">
                <h3 className="font-display text-2xl font-semibold tracking-[-0.015em] text-[var(--tone-ink)]">
                  {activeViewObj.label} view
                </h3>
                <p className="text-[14px] text-[var(--tone-ink-muted)] leading-[1.6]">
                  {activeViewObj.summary}
                </p>
                <ul className="space-y-2 pt-1">
                  {activeViewObj.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-center gap-2 text-[13px] font-medium text-[var(--tone-ink)]"
                    >
                      <Check
                        className="h-4 w-4 text-[var(--tone-accent)] shrink-0"
                        strokeWidth={1.8}
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Clean architectural wireframe diagram for selected view */}
              <div className="lg:col-span-7 rounded-[14px] border border-[var(--tone-accent-border)] bg-[var(--tone-accent-wash)] p-5">
                {activeViewObj.id === "sheet" && (
                  <div className="grid grid-cols-2 gap-3">
                    {["Morning", "Afternoon", "Waiting on", "Radar"].map(
                      (zone) => (
                        <div
                          key={zone}
                          className="rounded-xl border border-[var(--tone-border)] bg-[var(--tone-paper)] p-3.5 space-y-2"
                        >
                          <p className="text-[12px] font-medium text-[var(--tone-accent)]">
                            {zone}
                          </p>
                          <div className="h-2.5 w-4/5 rounded bg-[var(--tone-paper-muted)]" />
                          <div className="h-2.5 w-3/5 rounded bg-[var(--tone-paper-muted)]" />
                        </div>
                      )
                    )}
                  </div>
                )}

                {activeViewObj.id === "timeblock" && (
                  <div className="rounded-xl border border-[var(--tone-border)] bg-[var(--tone-paper)] divide-y divide-[var(--tone-border)]">
                    {["09:00", "11:00", "13:00", "15:00"].map((hour, i) => (
                      <div
                        key={hour}
                        className="px-4 py-2.5 flex items-center gap-4"
                      >
                        <span className="text-[12px] tabular-nums text-[var(--tone-ink-subtle)] w-12">
                          {hour}
                        </span>
                        <div
                          className={`h-6 rounded-md ${
                            i === 0 || i === 2
                              ? "bg-[var(--tone-accent-soft)] border border-[var(--tone-accent-border)] w-2/3"
                              : "bg-[var(--tone-paper-muted)] w-1/3"
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {activeViewObj.id === "board" && (
                  <div className="grid grid-cols-4 gap-2.5">
                    {["Inbox", "To do", "Doing", "Done"].map((col, idx) => (
                      <div
                        key={col}
                        className="rounded-xl border border-[var(--tone-border)] bg-[var(--tone-paper)] p-3 space-y-2"
                      >
                        <p className="text-[12px] font-medium text-[var(--tone-ink-muted)]">
                          {col}
                        </p>
                        <div
                          className={`h-8 rounded-md ${
                            idx === 2
                              ? "bg-[var(--tone-accent-soft)] border border-[var(--tone-accent-border)]"
                              : "bg-[var(--tone-paper-muted)]"
                          }`}
                        />
                        <div className="h-8 rounded-md bg-[var(--tone-paper-muted)]" />
                      </div>
                    ))}
                  </div>
                )}

                {activeViewObj.id === "calendar" && (
                  <div className="rounded-xl border border-[var(--tone-border)] bg-[var(--tone-paper)] p-3.5 space-y-2">
                    <div className="flex justify-between text-[12px] font-medium text-[var(--tone-ink-muted)] pb-1">
                      <span>Hour · Day · Week · Month</span>
                      <span className="text-[var(--tone-accent)] tabular-nums">
                        Today
                      </span>
                    </div>
                    <div className="grid grid-cols-7 gap-1.5">
                      {Array.from({ length: 14 }, (_, i) => (
                        <div
                          key={i}
                          className={`h-9 rounded-md border ${
                            i === 4
                              ? "border-[var(--tone-accent)] bg-[var(--tone-accent-soft)]"
                              : "border-[var(--tone-border)] bg-[var(--tone-canvas)]"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </section>

        {/* 5. FAQ Section */}
        <section
          id="faq"
          className="border-t border-[var(--tone-border)] bg-[var(--tone-paper)] py-16 sm:py-24 scroll-mt-20"
        >
          <div className="mx-auto max-w-3xl px-5 sm:px-6 space-y-8">
            <div className="space-y-2 text-center">
              <p className="text-[13px] font-medium text-[var(--tone-accent)]">
                Common questions
              </p>
              <h2 className="font-display text-3xl font-semibold tracking-[-0.015em] text-[var(--tone-ink)]">
                Designed to stay out of your way
              </h2>
            </div>

            <div className="divide-y divide-[var(--tone-border)] border-y border-[var(--tone-border)]">
              {FAQ_ITEMS.map((item, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : idx)}
                      aria-expanded={open}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left"
                    >
                      <span className="text-[15px] font-medium text-[var(--tone-ink)]">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-[var(--tone-accent)] shrink-0 transition-transform duration-200 ${
                          open ? "rotate-180" : ""
                        }`}
                        strokeWidth={1.6}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={iosSpringSnappy}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 text-[14px] text-[var(--tone-ink-muted)] leading-[1.6]">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. Closing CTA Band */}
        <section className="mx-auto max-w-6xl px-5 sm:px-6 py-16 sm:py-20">
          <div className="rounded-[24px] border border-[var(--tone-accent-border)] bg-[var(--tone-accent-wash)] p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-[var(--tone-ink)]">
                Give your day a quiet desk.
              </h2>
              <p className="text-[15px] text-[var(--tone-ink-muted)]">
                Open your Anchor workspace immediately or create an account to
                prepare for cloud sync.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onEnterWorkspace}
                className="rounded-full bg-[var(--tone-accent)] hover:bg-[var(--tone-accent-hover)] text-[var(--tone-ink-on-accent)] px-6 py-3 text-[14px] font-medium transition active:scale-[0.98] whitespace-nowrap"
              >
                Open workspace
              </button>
              <button
                type="button"
                onClick={onOpenAuth}
                className="rounded-full border border-[var(--tone-border-strong)] bg-[var(--tone-paper)] hover:bg-[var(--tone-paper-muted)] text-[var(--tone-ink)] px-5 py-3 text-[14px] font-medium transition whitespace-nowrap"
              >
                Create account
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* 7. Professional Multi-Column Footer */}
      <footer className="border-t border-[var(--tone-border)] bg-[var(--tone-paper)]">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 py-12 sm:py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-10 border-b border-[var(--tone-border)]">
            <div className="col-span-2 md:col-span-1 space-y-3">
              <div className="inline-flex items-center">
                <BrandWordmark height={58} alt="Anchor" />
              </div>
              <p className="text-[13px] text-[var(--tone-ink-muted)] leading-relaxed max-w-[220px]">
                Calm daily focus, memory anchors, and zero-clutter planning.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-[13px] font-semibold text-[var(--tone-ink)]">
                Product
              </h3>
              <ul className="space-y-2 text-[13px] text-[var(--tone-ink-muted)]">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("memory")}
                    className="hover:text-[var(--tone-accent)] transition-colors"
                  >
                    Memory anchors
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("views")}
                    className="hover:text-[var(--tone-accent)] transition-colors"
                  >
                    Sheet &amp; calendar views
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleTestChime}
                    className="hover:text-[var(--tone-accent)] transition-colors"
                  >
                    Harmonic chimes
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-[13px] font-semibold text-[var(--tone-ink)]">
                Resources
              </h3>
              <ul className="space-y-2 text-[13px] text-[var(--tone-ink-muted)]">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("faq")}
                    className="hover:text-[var(--tone-accent)] transition-colors"
                  >
                    FAQ
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="hover:text-[var(--tone-accent)] transition-colors"
                  >
                    {theme === "light" ? "Obsidian dark mode" : "Paper light mode"}
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-[13px] font-semibold text-[var(--tone-ink)]">
                Access
              </h3>
              <ul className="space-y-2 text-[13px] text-[var(--tone-ink-muted)]">
                <li>
                  <button
                    type="button"
                    onClick={onEnterWorkspace}
                    className="hover:text-[var(--tone-accent)] transition-colors"
                  >
                    Open workspace
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="hover:text-[var(--tone-accent)] transition-colors"
                  >
                    Sign in / Create account
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12px] text-[var(--tone-ink-subtle)]">
            <p className="tabular-nums">© 2026 Anchor. Built for calm focus.</p>
            <p>Installable PWA · Works offline</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
