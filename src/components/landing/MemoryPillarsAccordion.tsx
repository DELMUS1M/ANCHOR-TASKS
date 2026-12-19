import { useState } from "react";
import { Anchor, Bell, Calendar, FileText, RotateCcw } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import imgAnchors from "@/src/assets/images/pillar_anchors_desk_1797703778968.jpg";
import imgContext from "@/src/assets/images/pillar_context_notes_1797703779749.jpg";
import imgResurface from "@/src/assets/images/pillar_resurface_review_1797703779592.jpg";
import imgFocus from "@/src/assets/images/pillar_chimes_focus_1797703781328.jpg";
import imgCalendar from "@/src/assets/images/pillar_unified_calendar_1797703781457.jpg";

type PillarItem = {
  id: string;
  index: string;
  label: string;
  headline: string;
  body: string;
  footer: string;
  icon: LucideIcon;
  image: string;
  alt: string;
  imagePosition: string;
  fallbackGradient: string;
};

const PILLARS: PillarItem[] = [
  {
    id: "anchors",
    index: "01",
    label: "Memory Anchors",
    headline: "“Your non-negotiables never fade away”",
    body: "Pin your most important tasks in burgundy at the top of your desk so they stay unmistakably visible—even when the day fills up with smaller requests.",
    footer: "Memory Anchors · Pinned priority layer",
    icon: Anchor,
    image: imgAnchors,
    alt: "Minimalist walnut desk with a linen notebook, fountain pen, and blank note card in morning light",
    imagePosition: "object-[72%_50%]",
    fallbackGradient:
      "linear-gradient(135deg, #1e1215 0%, #3d1420 55%, #161412 100%)",
  },
  {
    id: "context",
    index: "02",
    label: "Context Cues",
    headline: "“Remember why it mattered later”",
    body: "Attach a calm one-line note beneath any task explaining what triggered it or what to say next, so your future self acts immediately without second-guessing.",
    footer: "Context Cues · One-line recall notes",
    icon: FileText,
    image: imgContext,
    alt: "Person writing handwritten notes in an open planner next to a ceramic mug beside a window",
    imagePosition: "object-[75%_30%]",
    fallbackGradient:
      "linear-gradient(135deg, #16181a 0%, #2a2825 55%, #141213 100%)",
  },
  {
    id: "resurface",
    index: "03",
    label: "Daily Resurfacing",
    headline: "“Unfinished work never vanishes”",
    body: "Tasks left untouched for over 24 hours resurface gently at the top of your sheet. Keep them today, park them on Radar, or clear them with zero guilt.",
    footer: "Daily Check · Gentle 24-hour prompt",
    icon: RotateCcw,
    image: imgResurface,
    alt: "Hands arranging neat index cards beside a metal desk lamp and open notebook on a slate table",
    imagePosition: "object-[65%_55%]",
    fallbackGradient:
      "linear-gradient(135deg, #141719 0%, #352028 55%, #181715 100%)",
  },
  {
    id: "chimes",
    index: "04",
    label: "Focus & Chimes",
    headline: "“Calm signals instead of noise”",
    body: "Keep lower-urgency reminders visible in the dedicated Radar zone, then slip into Focus Lock with soft harmonic audio chimes when a block completes.",
    footer: "Focus Lock · Five gentle Web Audio chimes",
    icon: Bell,
    image: imgFocus,
    alt: "Person with minimalist headphones working calmly at a wooden desk facing a tall garden window",
    imagePosition: "object-[68%_35%]",
    fallbackGradient:
      "linear-gradient(135deg, #131618 0%, #262e30 55%, #141211 100%)",
  },
  {
    id: "calendar",
    index: "05",
    label: "Unified Calendar",
    headline: "“I no longer juggle five calendars”",
    body: "Move smoothly between Hour, Day, Week, and Month views with Kenyan public holidays and synced Google or .ics calendars sitting cleanly beside your Anchor tasks.",
    footer: "Adaptive Calendar · Tasks & live events together",
    icon: Calendar,
    image: imgCalendar,
    alt: "Small team collaborating calmly around an oak table inside a sunlit glass-walled studio",
    imagePosition: "object-[58%_35%]",
    fallbackGradient:
      "linear-gradient(135deg, #0f1116 0%, #2b141c 50%, #191d22 100%)",
  },
];

export function MemoryPillarsAccordion() {
  // Start with the rightmost card expanded to match the editorial gallery cadence
  const [activeIndex, setActiveIndex] = useState<number>(4);

  function handleKeyDown(e: React.KeyboardEvent, idx: number) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveIndex((idx + 1) % PILLARS.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveIndex((idx - 1 + PILLARS.length) % PILLARS.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActiveIndex(PILLARS.length - 1);
    }
  }

  return (
    <div className="space-y-4">
      {/* Desktop Horizontal Expanding Accordion */}
      <div
        role="tablist"
        aria-label="Anchor memory pillars"
        className="hidden lg:flex items-stretch gap-3.5 h-[440px] w-full"
      >
        {PILLARS.map((item, idx) => {
          const Icon = item.icon;
          const isActive = idx === activeIndex;

          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`${item.index}. ${item.label}`}
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              style={{
                flexGrow: isActive ? 6.6 : 0.88,
                flexBasis: "0%",
                minWidth: isActive ? "0px" : "76px",
                background: item.fallbackGradient,
                transition:
                  "flex-grow 620ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms ease",
              }}
              className={`group relative overflow-hidden rounded-[22px] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tone-accent)] motion-reduce:transition-none ${
                isActive
                  ? "shadow-[0_24px_60px_rgba(16,10,12,0.24)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
                  : "shadow-[0_10px_28px_rgba(16,10,12,0.12)]"
              }`}
            >
              {/* Background editorial photograph */}
              <img
                src={item.image}
                alt={item.alt}
                referrerPolicy="no-referrer"
                draggable={false}
                className={`absolute inset-0 h-full w-full object-cover ${item.imagePosition} transition-[transform,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  isActive
                    ? "scale-[1.03] brightness-[0.88] saturate-[0.96]"
                    : "scale-100 brightness-[0.68] saturate-[0.65] group-hover:brightness-[0.8] group-hover:saturate-[0.85]"
                }`}
              />

              {/* Directional contrast scrim for active panel */}
              <div
                aria-hidden="true"
                className={`absolute inset-0 transition-opacity duration-500 ease-out motion-reduce:transition-none ${
                  isActive ? "opacity-100" : "opacity-0"
                }`}
                style={{
                  background:
                    "linear-gradient(94deg, rgba(11, 11, 18, 0.94) 0%, rgba(16, 12, 16, 0.78) 38%, rgba(16, 12, 16, 0.24) 72%, rgba(16, 12, 16, 0.08) 100%)",
                }}
              />

              {/* Muted scrim for collapsed vertical strip */}
              <div
                aria-hidden="true"
                className={`absolute inset-0 transition-opacity duration-400 motion-reduce:transition-none ${
                  isActive ? "opacity-0" : "opacity-100"
                }`}
                style={{
                  background:
                    "linear-gradient(180deg, rgba(14,12,13,0.28) 0%, rgba(14,12,13,0.44) 50%, rgba(14,12,13,0.36) 100%)",
                }}
              />

              {/* Subtle inner glass highlight border */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/15"
              />

              {/* Collapsed Centered White Icon */}
              <div
                aria-hidden={isActive}
                className={`absolute inset-0 flex items-center justify-center transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${
                  isActive
                    ? "opacity-0 scale-75 pointer-events-none"
                    : "opacity-100 scale-100 group-hover:scale-110"
                }`}
              >
                <Icon
                  className="h-6 w-6 text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
                  strokeWidth={2}
                />
              </div>

              {/* Expanded Editorial Story Content */}
              <div
                aria-hidden={!isActive}
                className={`absolute inset-0 p-9 xl:p-11 flex flex-col justify-between transition-[opacity,transform] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  isActive
                    ? "opacity-100 translate-x-0 duration-500 delay-150"
                    : "opacity-0 -translate-x-4 duration-150 pointer-events-none"
                }`}
              >
                <div className="space-y-4 w-[460px] max-w-full">
                  <Icon
                    className="h-7 w-7 text-white"
                    strokeWidth={1.85}
                  />
                  <h3 className="font-greeting text-[38px] xl:text-[44px] font-normal leading-[1.06] tracking-[-0.01em] text-white text-balance">
                    {item.headline}
                  </h3>
                </div>

                <div className="space-y-3.5 w-[440px] max-w-full">
                  <p className="text-[14.5px] leading-[1.6] text-white/90">
                    {item.body}
                  </p>
                  <p className="text-[13px] font-medium text-white/75 tracking-[0.01em]">
                    — {item.index} · {item.footer}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Tablet & Mobile Vertical Expanding Accordion */}
      <div
        role="tablist"
        aria-label="Anchor memory pillars"
        className="flex lg:hidden flex-col gap-2.5"
      >
        {PILLARS.map((item, idx) => {
          const Icon = item.icon;
          const isActive = idx === activeIndex;

          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveIndex(idx)}
              style={{
                background: item.fallbackGradient,
                transition: "height 420ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className={`relative w-full overflow-hidden rounded-[20px] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tone-accent)] motion-reduce:transition-none ${
                isActive ? "h-[270px] sm:h-[290px]" : "h-[68px]"
              }`}
            >
              <img
                src={item.image}
                alt={item.alt}
                referrerPolicy="no-referrer"
                draggable={false}
                className={`absolute inset-0 h-full w-full object-cover ${item.imagePosition} transition-[filter,transform] duration-500 ${
                  isActive
                    ? "brightness-[0.82] scale-[1.02]"
                    : "brightness-[0.58] saturate-[0.65] scale-100"
                }`}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background: isActive
                    ? "linear-gradient(180deg, rgba(12,10,14,0.82) 0%, rgba(12,10,14,0.58) 55%, rgba(12,10,14,0.92) 100%)"
                    : "linear-gradient(90deg, rgba(12,10,14,0.78) 0%, rgba(12,10,14,0.45) 100%)",
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-white/15"
              />

              {isActive ? (
                <div className="relative z-10 h-full p-5 sm:p-6 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <Icon className="h-5 w-5 text-white" strokeWidth={1.9} />
                    <h3 className="font-greeting text-[28px] sm:text-[32px] font-normal leading-[1.08] text-white">
                      {item.headline}
                    </h3>
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-[13.5px] leading-[1.55] text-white/90">
                      {item.body}
                    </p>
                    <p className="text-[12px] font-medium text-white/75">
                      — {item.index} · {item.footer}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative z-10 h-full px-5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className="h-5 w-5 text-white shrink-0"
                      strokeWidth={1.9}
                    />
                    <span className="text-[15px] font-medium text-white truncate">
                      {item.label}
                    </span>
                  </div>
                  <span className="text-xs font-mono-meta text-white/70 shrink-0">
                    {item.index}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Subtle Unboxed Caption Indicator */}
      <div className="flex items-center justify-between gap-4 pt-1 text-[13px] text-[var(--tone-ink-subtle)]">
        <p className="tabular-nums">
          <span className="text-[var(--tone-ink)] font-medium">
            {PILLARS[activeIndex].index} · {PILLARS[activeIndex].label}
          </span>
          <span aria-hidden="true" className="mx-2 opacity-60">
            /
          </span>
          <span>Hover or select any strip to explore</span>
        </p>
        <div className="flex items-center gap-1.5 shrink-0">
          {PILLARS.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveIndex(i)}
              aria-label={`Show ${p.label}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                i === activeIndex
                  ? "w-6 bg-[var(--tone-accent)]"
                  : "w-1.5 bg-[var(--tone-border-strong)] hover:bg-[var(--tone-ink-subtle)]"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
