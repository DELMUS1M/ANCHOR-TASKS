import { useState } from "react";
import { Download, WifiOff, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useOnlineStatus, usePWAInstall } from "@/src/hooks/usePWAInstall";
import { iosSpringSheet } from "@/src/lib/motion";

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
