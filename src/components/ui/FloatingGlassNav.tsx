import { useEffect, useRef, useState } from "react";
import { Moon, Sun } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { BrandLogo } from "@/src/components/ui/BrandLogo";

export type NavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
};

type Props = {
  items: NavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  onBrandClick: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  actionLabel: string;
  actionAriaLabel: string;
  onAction: () => void;
  accentAction?: boolean;
  hideActionOnMobile?: boolean;
  accountAvatarUrl?: string | null;
  accountInitials?: string;
  accountAriaLabel?: string;
  onAccountClick?: () => void;
};

export function FloatingGlassNav({
  items,
  activeId,
  onSelect,
  onBrandClick,
  theme,
  onToggleTheme,
  actionLabel,
  actionAriaLabel,
  onAction,
  accentAction = false,
  hideActionOnMobile = false,
  accountAvatarUrl,
  accountInitials,
  accountAriaLabel = "My account and settings",
  onAccountClick,
}: Props) {
  const [hidden, setHidden] = useState(false);
  const lastYRef = useRef(0);

  useEffect(() => {
    lastYRef.current = window.scrollY;

    const handleScroll = () => {
      const y = window.scrollY;
      const delta = y - lastYRef.current;

      if (y <= 72) {
        setHidden(false);
      } else if (delta > 6) {
        setHidden(true);
      } else if (delta < -6) {
        setHidden(false);
      }

      lastYRef.current = y;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      className="fixed top-3 sm:top-4 inset-x-0 z-30 px-3 sm:px-6 pointer-events-none flex justify-center"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <header
        className="pill-nav-shell floating-glass-pill w-full max-w-[960px] rounded-full flex items-center justify-between gap-1 sm:gap-2 pl-2 pr-1.5 py-1.5 sm:pl-4 sm:pr-2"
        style={{
          transform: hidden ? "translateY(-96px)" : "translateY(0)",
          opacity: hidden ? 0 : 1,
          pointerEvents: hidden ? "none" : "auto",
        }}
      >
        {/* Zone 1: Brand (icon-only on mobile, icon + wordmark on sm+) */}
        <button
          type="button"
          onClick={onBrandClick}
          aria-label="Anchor home"
          className="inline-flex items-center gap-2 shrink-0 whitespace-nowrap rounded-full p-0.5 sm:py-1 sm:px-1 text-[var(--tone-ink)] hover:opacity-80 transition-opacity"
        >
          <BrandLogo size={32} />
          <span className="hidden sm:inline text-[15px] font-semibold tracking-[-0.025em]">
            Anchor
          </span>
        </button>

        {/* Zone 2: Expanding Active-Pill Nav */}
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-0.5 sm:gap-1 min-w-0 justify-center"
        >
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                aria-current={isActive ? "page" : undefined}
                aria-label={item.label}
                className={`pill-nav-item inline-flex items-center justify-center gap-1 sm:gap-1.5 min-h-[34px] sm:min-h-[36px] rounded-full text-[12px] sm:text-[13px] font-medium whitespace-nowrap shrink-0 ${
                  isActive
                    ? "bg-[var(--tone-pill-bg)] text-[var(--tone-pill-ink)] px-2.5 sm:px-4"
                    : "bg-transparent text-[var(--tone-ink-muted)] hover:bg-[var(--tone-paper-muted)]/75 hover:text-[var(--tone-ink)] w-8 sm:w-auto px-0 sm:px-3"
                }`}
              >
                <Icon className="h-[15px] w-[15px] shrink-0" strokeWidth={1.6} />
                <span
                  className={
                    isActive
                      ? "hidden min-[360px]:inline"
                      : "hidden md:inline"
                  }
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Utilities + Anchored Circular Badge */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === "light" ? "Switch to dark mode" : "Switch to light mode"
            }
            className="pill-utility-btn h-8 w-8 sm:h-9 sm:w-9 rounded-full inline-flex items-center justify-center text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)] hover:bg-[var(--tone-paper-muted)]/80"
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Sun className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>

          <button
            type="button"
            onClick={onAction}
            aria-label={actionAriaLabel}
            className={`pill-utility-btn h-8 sm:h-9 min-w-[32px] sm:min-w-[36px] px-2.5 rounded-full items-center justify-center text-[12px] font-semibold tracking-tight whitespace-nowrap ${
              hideActionOnMobile ? "hidden sm:inline-flex" : "inline-flex"
            } ${
              accentAction
                ? "bg-[var(--tone-accent)] hover:bg-[var(--tone-accent-hover)] text-[var(--tone-ink-on-accent)]"
                : "bg-[var(--tone-pill-bg)] text-[var(--tone-pill-ink)] hover:opacity-90"
            }`}
          >
            {actionLabel}
          </button>

          {onAccountClick && (
            <button
              type="button"
              onClick={onAccountClick}
              aria-label={accountAriaLabel}
              title={accountAriaLabel}
              className="pill-utility-btn h-8 w-8 sm:h-9 sm:w-9 rounded-full overflow-hidden shrink-0 inline-flex items-center justify-center ring-1 ring-[var(--tone-accent-border)] bg-[var(--tone-accent-soft)] text-[var(--tone-accent)] text-[12px] font-semibold tracking-tight hover:ring-[var(--tone-accent)] transition"
            >
              {accountAvatarUrl ? (
                <img
                  src={accountAvatarUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{accountInitials || "A"}</span>
              )}
            </button>
          )}
        </div>
      </header>
    </div>
  );
}
