import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Eye, EyeOff, Moon, Sun } from "lucide-react";
import { iosSpringSheet, iosSpringSnappy } from "@/src/lib/motion";
import { isSupabaseConfigured, supabase } from "@/src/lib/supabase";
import { BrandLogo } from "@/src/components/ui/BrandLogo";

type AuthPayload = {
  email: string;
  firstName: string;
  lastName: string;
  nickname: string;
  displayName: string;
  provider: "email" | "google";
};

type Props = {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onAuthenticate: (payload: AuthPayload) => void;
  onBack: () => void;
};

function GoogleLogo() {
  return (
    <svg className="h-[18px] w-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
      />
    </svg>
  );
}

export function LoginPage({ theme, onToggleTheme, onAuthenticate, onBack }: Props) {
  const [mode, setMode] = useState<"signin" | "signup" | "reset">("signin");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<{
    type: "error" | "ok";
    text: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleGoogle() {
    setLoading(true);
    setStatus(null);
    if (!isSupabaseConfigured) {
      setLoading(false);
      setStatus({
        type: "error",
        text: "Supabase is not configured yet. Please check your environment settings.",
      });
      return;
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) {
      setLoading(false);
      const msg = error.message.toLowerCase();
      setStatus({
        type: "error",
        text: msg.includes("provider")
          ? "Google Sign-In isn't turned on yet in your Supabase project. Use Email + Password for now, or enable Google under Authentication → Providers."
          : error.message,
      });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);

    const trimmedEmail = email.trim();
    if (mode === "reset") {
      if (!trimmedEmail) {
        setStatus({ type: "error", text: "Please enter your email address." });
        return;
      }
      setLoading(true);
      const { error } = await supabase.auth.resetPasswordForEmail(
        trimmedEmail,
        { redirectTo: window.location.origin }
      );
      setLoading(false);
      if (error) {
        setStatus({ type: "error", text: error.message });
      } else {
        setStatus({
          type: "ok",
          text: "Password reset link sent! Check your email inbox.",
        });
      }
      return;
    }

    if (mode === "signup" && !firstName.trim()) {
      setStatus({ type: "error", text: "Please enter your first name." });
      return;
    }
    if (!trimmedEmail) {
      setStatus({ type: "error", text: "Please enter your email address." });
      return;
    }
    if (password.length < 6) {
      setStatus({
        type: "error",
        text: "Password must be at least 6 characters.",
      });
      return;
    }

    setLoading(true);
    const resolvedFirst = firstName.trim() || trimmedEmail.split("@")[0];
    const resolvedLast = lastName.trim();
    const resolvedNick = nickname.trim() || resolvedFirst;

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            full_name: [resolvedFirst, resolvedLast].filter(Boolean).join(" "),
            first_name: resolvedFirst,
            last_name: resolvedLast,
            nickname: resolvedNick,
          },
        },
      });
      setLoading(false);
      if (error) {
        setStatus({ type: "error", text: error.message });
        return;
      }
      if (!data.session) {
        setStatus({
          type: "ok",
          text: "Account created! Check your email to confirm your address, then sign in.",
        });
        return;
      }
      onAuthenticate({
        email: trimmedEmail,
        firstName: resolvedFirst,
        lastName: resolvedLast,
        nickname: resolvedNick,
        displayName: resolvedNick,
        provider: "email",
      });
      return;
    }

    // Sign in
    const { data, error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });
    setLoading(false);
    if (error) {
      setStatus({ type: "error", text: error.message });
      return;
    }

    const meta = (data.user?.user_metadata ?? {}) as Record<
      string,
      string | undefined
    >;
    onAuthenticate({
      email: data.user?.email ?? trimmedEmail,
      firstName: meta.first_name ?? resolvedFirst,
      lastName: meta.last_name ?? resolvedLast,
      nickname: meta.nickname ?? meta.first_name ?? resolvedNick,
      displayName: meta.nickname ?? meta.full_name ?? resolvedNick,
      provider: "email",
    });
  }

  return (
    <main className="relative min-h-dvh flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-[var(--tone-canvas)]">
      {/* Ambient Burgundy Backdrop Geometry for Frosted Glass Depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-28 -left-24 h-[440px] w-[440px] rounded-full opacity-35 dark:opacity-30 blur-[90px]"
          style={{ background: "radial-gradient(circle, #6b1228 0%, transparent 70%)" }}
        />
        <div
          className="absolute -bottom-32 -right-24 h-[480px] w-[480px] rounded-full opacity-30 dark:opacity-25 blur-[100px]"
          style={{ background: "radial-gradient(circle, #8e1e3a 0%, transparent 70%)" }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[320px] w-[520px] rounded-full opacity-15 dark:opacity-20 blur-[90px]"
          style={{ background: "radial-gradient(circle, #6b1228 0%, transparent 70%)" }}
        />
      </div>

      {/* Subtle Floating Top Utility Row */}
      <div className="fixed top-4 inset-x-0 z-20 px-4 sm:px-6 flex items-center justify-between max-w-4xl mx-auto">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-full floating-glass-pill px-3.5 py-2 text-[13px] font-medium text-[var(--tone-ink)] hover:opacity-85 transition"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={
            theme === "light" ? "Switch to dark mode" : "Switch to light mode"
          }
          className="h-9 w-9 rounded-full floating-glass-pill inline-flex items-center justify-center text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)] transition"
        >
          {theme === "light" ? (
            <Moon className="h-4 w-4" strokeWidth={1.5} />
          ) : (
            <Sun className="h-4 w-4" strokeWidth={1.5} />
          )}
        </button>
      </div>

      {/* Frosted Glass Pop-up Card */}
      <motion.section
        initial={{ opacity: 0, y: 18, scale: 0.975 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={iosSpringSheet}
        className="relative z-10 w-full max-w-[460px] mt-10 mb-6 rounded-[28px] p-7 sm:p-9 border border-white/60 dark:border-white/10"
        style={{
          background:
            theme === "light"
              ? "rgba(255, 255, 255, 0.72)"
              : "rgba(24, 24, 22, 0.72)",
          backdropFilter: "blur(28px) saturate(165%)",
          WebkitBackdropFilter: "blur(28px) saturate(165%)",
          boxShadow:
            theme === "light"
              ? "inset 0 1px 0 rgba(255,255,255,0.9), 0 24px 64px rgba(107,18,40,0.12), 0 4px 16px rgba(27,27,24,0.06)"
              : "inset 0 1px 0 rgba(255,255,255,0.1), 0 28px 72px rgba(0,0,0,0.6), 0 0 0 1px rgba(184,51,83,0.18)",
        }}
      >
        {/* Sculptural Large Anchor Logo Emblem */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="relative mb-4 flex items-center justify-center">
            <div
              aria-hidden="true"
              className="h-28 w-28 rounded-full bg-[var(--tone-accent-soft)] blur-xl opacity-80 absolute"
            />
            <div className="relative flex items-center justify-center p-2">
              <BrandLogo size={108} alt="Anchor monogram" />
            </div>
          </div>

          <h1 className="font-display text-2xl sm:text-[28px] font-semibold tracking-[-0.025em] text-[var(--tone-ink)]">
            {mode === "signin"
              ? "Welcome back to Anchor"
              : mode === "signup"
              ? "Create your Anchor desk"
              : "Reset your password"}
          </h1>
          <p className="mt-1.5 text-[14px] text-[var(--tone-ink-muted)]">
            {mode === "signin"
              ? "Pick up right where your focus left off."
              : mode === "signup"
              ? "Tell us what to call you each time you open the app."
              : "Enter your email to receive a reset link."}
          </p>
        </div>

        {/* Mode Segmented Toggle */}
        {mode !== "reset" && (
          <>
            <div className="relative grid grid-cols-2 rounded-full bg-[var(--tone-paper-muted)]/85 p-1 mb-5 border border-[var(--tone-border)]">
              {(["signin", "signup"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setMode(tab);
                    setStatus(null);
                  }}
                  className="relative z-10 py-2 text-[13px] font-medium text-[var(--tone-ink)] whitespace-nowrap"
                >
                  {mode === tab && (
                    <motion.span
                      layoutId="auth-glass-tab"
                      transition={iosSpringSnappy}
                      className="absolute inset-0 rounded-full bg-[var(--tone-paper)] border border-[var(--tone-border)] shadow-sm -z-10"
                    />
                  )}
                  {tab === "signin" ? "Sign in" : "Create account"}
                </button>
              ))}
            </div>

            {/* Official Multicolor Google Button */}
            <button
              type="button"
              onClick={handleGoogle}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2.5 rounded-full border border-[var(--tone-border-strong)] bg-white dark:bg-[#1f1f1d] px-4 py-3 text-[14px] font-medium text-[#1b1b18] dark:text-[#f1f0ec] hover:bg-[#f7f7f5] dark:hover:bg-[#272724] active:scale-[0.985] transition disabled:opacity-60 shadow-xs"
            >
              <GoogleLogo />
              <span>Continue with Google</span>
            </button>

            <div className="my-5 flex items-center gap-3 text-[12px] text-[var(--tone-ink-subtle)]">
              <div className="h-px flex-1 bg-[var(--tone-border)]" />
              <span>or continue with email</span>
              <div className="h-px flex-1 bg-[var(--tone-border)]" />
            </div>
          </>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <AnimatePresence initial={false}>
            {mode === "signup" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={iosSpringSnappy}
                className="overflow-hidden space-y-3.5"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="auth-first-name"
                      className="block text-[13px] font-medium text-[var(--tone-ink-muted)] mb-1"
                    >
                      First name
                    </label>
                    <input
                      id="auth-first-name"
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Alex"
                      className="w-full rounded-[12px] border border-[var(--tone-border)] bg-[var(--tone-paper)]/85 px-3.5 py-2.5 text-base sm:text-[14px] text-[var(--tone-ink)] placeholder:text-[var(--tone-ink-subtle)] outline-none focus:border-[var(--tone-accent)] transition"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="auth-last-name"
                      className="block text-[13px] font-medium text-[var(--tone-ink-muted)] mb-1"
                    >
                      Last name
                    </label>
                    <input
                      id="auth-last-name"
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Morgan"
                      className="w-full rounded-[12px] border border-[var(--tone-border)] bg-[var(--tone-paper)]/85 px-3.5 py-2.5 text-base sm:text-[14px] text-[var(--tone-ink)] placeholder:text-[var(--tone-ink-subtle)] outline-none focus:border-[var(--tone-accent)] transition"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-nickname"
                    className="block text-[13px] font-medium text-[var(--tone-ink-muted)] mb-1"
                  >
                    Nickname{" "}
                    <span className="font-normal text-[var(--tone-ink-subtle)]">
                      (what we’ll call you each time)
                    </span>
                  </label>
                  <input
                    id="auth-nickname"
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="e.g. Al, Lex, Captain"
                    className="w-full rounded-[12px] border border-[var(--tone-border)] bg-[var(--tone-paper)]/85 px-3.5 py-2.5 text-base sm:text-[14px] text-[var(--tone-ink)] placeholder:text-[var(--tone-ink-subtle)] outline-none focus:border-[var(--tone-accent)] transition"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <label
              htmlFor="auth-email"
              className="block text-[13px] font-medium text-[var(--tone-ink-muted)] mb-1"
            >
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-[12px] border border-[var(--tone-border)] bg-[var(--tone-paper)]/85 px-3.5 py-2.5 text-base sm:text-[14px] text-[var(--tone-ink)] placeholder:text-[var(--tone-ink-subtle)] outline-none focus:border-[var(--tone-accent)] transition"
            />
          </div>

          {mode !== "reset" && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="auth-password"
                  className="text-[13px] font-medium text-[var(--tone-ink-muted)]"
                >
                  Password
                </label>
                {mode === "signin" && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("reset");
                      setStatus(null);
                    }}
                    className="text-[12px] font-medium text-[var(--tone-accent)] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>

              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-[12px] border border-[var(--tone-border)] bg-[var(--tone-paper)]/85 pl-3.5 pr-11 py-2.5 text-base sm:text-[14px] text-[var(--tone-ink)] placeholder:text-[var(--tone-ink-subtle)] outline-none focus:border-[var(--tone-accent)] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full inline-flex items-center justify-center text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)] hover:bg-[var(--tone-paper-muted)]/70 transition"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.6} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.6} />
                  )}
                </button>
              </div>
            </div>
          )}

          {status && (
            <p
              className={`text-[13px] rounded-[12px] px-3.5 py-2.5 border ${
                status.type === "error"
                  ? "bg-[var(--tone-accent-soft)] border-[var(--tone-accent-border)] text-[var(--tone-accent)]"
                  : "bg-[var(--tone-paper-muted)] border-[var(--tone-border)] text-[var(--tone-ink)]"
              }`}
            >
              {status.text}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-1 rounded-full bg-[var(--tone-accent)] hover:bg-[var(--tone-accent-hover)] text-[var(--tone-ink-on-accent)] py-3 text-[14px] font-medium active:scale-[0.985] transition disabled:opacity-60 shadow-[0_8px_24px_rgba(107,18,40,0.28)]"
          >
            {loading
              ? "Opening your desk..."
              : mode === "signin"
              ? "Sign in"
              : mode === "signup"
              ? "Create account"
              : "Send reset link"}
          </button>

          {mode === "reset" && (
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setStatus(null);
              }}
              className="w-full text-[13px] text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)] py-1.5"
            >
              Back to sign in
            </button>
          )}
        </form>
      </motion.section>
    </main>
  );
}
