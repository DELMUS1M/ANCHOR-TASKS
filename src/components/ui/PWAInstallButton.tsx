import { useEffect, useState } from "react";
import { Download, Smartphone, WifiOff, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { BrandLogo } from "@/src/components/ui/BrandLogo";
import { useOnlineStatus, usePWAInstall } from "@/src/hooks/usePWAInstall";
import { iosSpringSheet } from "@/src/lib/motion";

const INSTALL_DISMISS_KEY = "anchor_install_prompt_dismissed_v1";

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-paper)] px-3 py-2 text-xs font-medium text-[var(--tone-ink)] hover:bg-[var(--tone-paper-muted)] transition whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5" />
        Install
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-paper)] px-3 py-2 text-xs font-medium text-[var(--tone-ink)] hover:bg-[var(--tone-paper-muted)] transition whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          Add App
        </button>

        <AnimatePresence>
          {showIOSGuide && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowIOSGuide(false)}
              className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4"
            >
              <motion.div
                onClick={(e) => e.stopPropagation()}
                initial={{ y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 24, opacity: 0 }}
                transition={iosSpringSheet}
                className="tone-paper w-full max-w-sm p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold">
                    Install on iPhone or iPad
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowIOSGuide(false)}
                    className="p-1 text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)]"
                    aria-label="Close guide"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <ol className="space-y-2 text-sm text-[var(--tone-ink-muted)] list-decimal list-inside leading-relaxed">
                  <li>
                    Tap the <strong className="text-[var(--tone-ink)]">Share</strong>{" "}
                    button in Safari.
                  </li>
                  <li>
                    Scroll down and select{" "}
                    <strong className="text-[var(--tone-ink)]">
                      Add to Home Screen
                    </strong>
                    .
                  </li>
                </ol>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="w-full rounded-[var(--radius-control)] bg-[var(--tone-accent)] hover:bg-[var(--tone-accent-hover)] text-[var(--tone-ink-on-accent)] py-2.5 text-sm font-medium transition"
                >
                  Done
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }

  return null;
}

/** System-style pop-up prompting visitors to install Anchor as an App (PWA). */
export function PWAInstallPrompt() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [open, setOpen] = useState(false);
  const [showManualSteps, setShowManualSteps] = useState(false);

  useEffect(() => {
    if (isInstalled) return;
    try {
      if (localStorage.getItem(INSTALL_DISMISS_KEY) === "1") return;
    } catch {
      // ignore storage errors
    }
    const timer = setTimeout(() => setOpen(true), 1200);
    return () => clearTimeout(timer);
  }, [isInstalled]);

  function dismiss() {
    setOpen(false);
    try {
      localStorage.setItem(INSTALL_DISMISS_KEY, "1");
    } catch {
      // ignore storage errors
    }
  }

  async function handleInstallClick() {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        dismiss();
        return;
      }
    }
    setShowManualSteps(true);
  }

  if (isInstalled) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="false"
          aria-label="Install Anchor as an app"
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.96 }}
          transition={iosSpringSheet}
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[360px] z-50 rounded-[22px] border border-[var(--tone-border)] bg-[var(--tone-paper)] p-4 sm:p-5 shadow-[0_20px_50px_rgba(20,20,17,0.22)] space-y-3.5"
        >
          <div className="flex items-start gap-3">
            <div className="shrink-0 rounded-2xl bg-[var(--tone-accent-soft)] p-1.5 border border-[var(--tone-accent-border)]">
              <BrandLogo size={36} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-display text-sm font-semibold text-[var(--tone-ink)] leading-snug">
                Install Anchor as an App
              </h3>
              <p className="text-xs text-[var(--tone-ink-muted)] mt-0.5 leading-relaxed">
                Get faster launches, offline access, and a clean full-screen
                desk on your phone or computer.
              </p>
            </div>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss install prompt"
              className="p-1 rounded-full text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)] hover:bg-[var(--tone-paper-muted)] transition shrink-0"
            >
              <X className="h-4 w-4" strokeWidth={1.7} />
            </button>
          </div>

          {showManualSteps && (
            <div className="rounded-[12px] border border-[var(--tone-border)] bg-[var(--tone-canvas)] p-3 text-xs text-[var(--tone-ink-muted)] leading-relaxed space-y-1">
              <p className="font-semibold text-[var(--tone-ink)] flex items-center gap-1.5">
                <Smartphone className="h-3.5 w-3.5 text-[var(--tone-accent)]" />
                {isIOS ? "On iPhone or iPad (Safari):" : "In your browser:"}
              </p>
              {isIOS ? (
                <p>
                  Tap <strong>Share</strong>, then choose{" "}
                  <strong>Add to Home Screen</strong>.
                </p>
              ) : (
                <p>
                  Open your browser menu (<strong>⋮</strong> or{" "}
                  <strong>Share</strong>) and select{" "}
                  <strong>Install Anchor</strong> or{" "}
                  <strong>Add to Home Screen</strong>.
                </p>
              )}
            </div>
          )}

          <div className="flex items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={handleInstallClick}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--tone-accent)] hover:bg-[var(--tone-accent-hover)] text-white py-2.5 px-4 text-xs font-medium transition active:scale-[0.98]"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={2} />
              <span>{showManualSteps ? "Got it" : "Install App"}</span>
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="rounded-full border border-[var(--tone-border)] bg-[var(--tone-canvas)] hover:bg-[var(--tone-paper-muted)] text-[var(--tone-ink-muted)] py-2.5 px-4 text-xs font-medium transition"
            >
              Not now
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-[var(--radius-control)] border border-[var(--tone-accent-border)] bg-[var(--tone-paper)] px-3.5 py-2 text-xs font-medium text-[var(--tone-ink)]"
    >
      <WifiOff className="h-3.5 w-3.5 text-[var(--tone-accent)]" />
      <span>Offline mode — changes are saved locally</span>
    </div>
  );
}
