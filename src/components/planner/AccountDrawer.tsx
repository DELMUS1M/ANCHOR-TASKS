import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Camera,
  Check,
  Clock,
  Download,
  LogOut,
  Moon,
  Palette,
  Sliders,
  Sun,
  Trash2,
  User,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { CHIME_OPTIONS, playChime } from "@/src/lib/chime";
import { iosSpringSheet, iosSpringSnappy } from "@/src/lib/motion";
import type {
  CalendarGrain,
  ChimeSound,
  Profile,
  WorkspaceView,
} from "@/src/types/planner";

type Props = {
  profile: Profile;
  stats: {
    total: number;
    active: number;
    anchors: number;
    completed: number;
  };
  onProfileChange: (patch: Partial<Profile>) => void;
  onExportBackup: () => void;
  onClearCompleted: () => void;
  onSignOut: () => void;
  onClose: () => void;
};

type AccountTab = "profile" | "preferences" | "focus" | "data";

const FOCUS_PRESETS = [15, 25, 45, 60];

export function AccountDrawer({
  profile,
  stats,
  onProfileChange,
  onExportBackup,
  onClearCompleted,
  onSignOut,
  onClose,
}: Props) {
  const [tab, setTab] = useState<AccountTab>("profile");
  const [firstName, setFirstName] = useState(profile.first_name ?? "");
  const [lastName, setLastName] = useState(profile.last_name ?? "");
  const [nickname, setNickname] = useState(profile.nickname ?? "");
  const [email, setEmail] = useState(profile.email ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const isProfileDirty =
    firstName !== (profile.first_name ?? "") ||
    lastName !== (profile.last_name ?? "") ||
    nickname !== (profile.nickname ?? "") ||
    email !== (profile.email ?? "") ||
    bio !== (profile.bio ?? "");

  const greetingName =
    nickname.trim() ||
    firstName.trim() ||
    profile.display_name ||
    "Personal Desk";

  const initials = (
    (nickname.trim() || firstName.trim() || profile.display_name || "A")
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "A"
  ).slice(0, 2);

  function handleSaveIdentity(e: React.FormEvent) {
    e.preventDefault();
    const nextFirst = firstName.trim();
    const nextLast = lastName.trim();
    const nextNick = nickname.trim();
    const nextDisplay =
      nextNick ||
      [nextFirst, nextLast].filter(Boolean).join(" ") ||
      "Personal Desk";

    onProfileChange({
      first_name: nextFirst,
      last_name: nextLast,
      nickname: nextNick,
      display_name: nextDisplay,
      email: email.trim() || profile.email,
      bio: bio.trim(),
    });
  }

  function handleAvatarFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarError(null);

    if (!file.type.startsWith("image/")) {
      setAvatarError("Please choose an image file (JPG, PNG, or WebP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Center-crop square avatar for crisp circular display
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.84);
        onProfileChange({ avatar_url: dataUrl });
      };
      img.onerror = () => setAvatarError("Could not read that image.");
      img.src = String(reader.result);
    };
    reader.onerror = () => setAvatarError("Could not load the selected file.");
    reader.readAsDataURL(file);

    // Allow re-uploading the same file later
    e.target.value = "";
  }

  const tabs: { id: AccountTab; label: string; icon: typeof User }[] = [
    { id: "profile", label: "Profile", icon: User },
    { id: "preferences", label: "Desk", icon: Sliders },
    { id: "focus", label: "Focus", icon: Clock },
    { id: "data", label: "Data", icon: Palette },
  ];

  const defaultFocus = profile.default_focus_minutes ?? 25;
  const defaultClock = profile.default_clock_style ?? "digital";
  const defaultView: WorkspaceView = profile.default_view ?? "calendar";
  const defaultGrain: CalendarGrain = profile.default_calendar_grain ?? "month";
  const showLedger = profile.show_completed_ledger !== false;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain touch-none"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="My account and settings"
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 36, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 36, opacity: 0, scale: 0.98 }}
        transition={iosSpringSheet}
        className="w-full sm:max-w-lg max-h-[90dvh] flex flex-col rounded-t-[24px] sm:rounded-[24px] border border-[var(--tone-border)] bg-[var(--tone-paper)] shadow-2xl overflow-hidden touch-auto"
      >
        {/* Frosted Burgundy-Tinted Header with Avatar */}
        <div className="relative px-5 pt-5 pb-4 border-b border-[var(--tone-border)] bg-[var(--tone-accent-wash)]">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account settings"
            className="absolute right-4 top-4 h-8 w-8 rounded-full inline-flex items-center justify-center text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)] hover:bg-[var(--tone-paper)]/80 transition"
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </button>

          <div className="flex items-center gap-4 pr-10">
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Change profile picture"
                className="group relative h-16 w-16 rounded-full overflow-hidden ring-2 ring-[var(--tone-accent)] ring-offset-2 ring-offset-[var(--tone-paper)] bg-[var(--tone-accent-soft)] text-[var(--tone-accent)] flex items-center justify-center text-lg font-semibold transition hover:opacity-95"
              >
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={greetingName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{initials}</span>
                )}
                <span className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
                  <Camera className="h-4 w-4" strokeWidth={1.8} />
                </span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Upload photo"
                className="absolute -bottom-0.5 -right-0.5 h-6 w-6 rounded-full bg-[var(--tone-accent)] text-white flex items-center justify-center ring-2 ring-[var(--tone-paper)] hover:bg-[var(--tone-accent-hover)] transition"
              >
                <Camera className="h-3 w-3" strokeWidth={2} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarFile}
                className="hidden"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <h2 className="font-display text-lg font-semibold tracking-[-0.015em] text-[var(--tone-ink)] truncate">
                {greetingName}
              </h2>
              <p className="text-xs text-[var(--tone-ink-muted)] truncate">
                {profile.email}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-medium text-[var(--tone-accent)] hover:underline"
                >
                  {profile.avatar_url ? "Change photo" : "Add photo"}
                </button>
                {profile.avatar_url && (
                  <>
                    <span
                      aria-hidden="true"
                      className="text-xs text-[var(--tone-ink-subtle)]"
                    >
                      ·
                    </span>
                    <button
                      type="button"
                      onClick={() => onProfileChange({ avatar_url: null })}
                      className="text-xs text-[var(--tone-ink-muted)] hover:text-[var(--tone-accent)]"
                    >
                      Remove
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {avatarError && (
            <p className="mt-2 text-xs text-[var(--tone-accent)]">
              {avatarError}
            </p>
          )}

          {/* Quick Actions Row: Capture Mode, Chimes Mute, Export JSON, Sign Out */}
          <div className="mt-3.5 grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={() =>
                onProfileChange({
                  capture_mode:
                    profile.capture_mode === "quick" ? "structured" : "quick",
                })
              }
              title={`Capture mode: ${
                profile.capture_mode === "quick" ? "Quick bar" : "Detailed form"
              }`}
              className="rounded-[10px] border border-[var(--tone-border)] bg-[var(--tone-paper)] hover:border-[var(--tone-accent)] py-2 px-2 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[var(--tone-ink)] transition whitespace-nowrap"
            >
              <Sliders className="h-3.5 w-3.5 text-[var(--tone-accent)] shrink-0" strokeWidth={1.7} />
              <span>{profile.capture_mode === "quick" ? "Quick" : "Form"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (typeof Notification !== "undefined") {
                  Notification.requestPermission().catch(() => null);
                }
                const next = !profile.chime_enabled;
                onProfileChange({ chime_enabled: next });
                if (next) {
                  playChime("bell", profile.chime_sound ?? "soft_bell");
                }
              }}
              aria-label={profile.chime_enabled ? "Mute chimes" : "Enable chimes"}
              title={profile.chime_enabled ? "Chimes on" : "Muted"}
              className={`rounded-[10px] border py-2 px-2 inline-flex items-center justify-center gap-1.5 text-xs font-medium transition whitespace-nowrap ${
                profile.chime_enabled
                  ? "border-[var(--tone-accent-border)] bg-[var(--tone-accent-soft)] text-[var(--tone-accent)]"
                  : "border-[var(--tone-border)] bg-[var(--tone-paper)] text-[var(--tone-ink-muted)]"
              }`}
            >
              {profile.chime_enabled ? (
                <Volume2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
              ) : (
                <VolumeX className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
              )}
              <span>{profile.chime_enabled ? "Sound" : "Muted"}</span>
            </button>

            <button
              type="button"
              onClick={onExportBackup}
              aria-label="Export JSON backup"
              title="Export JSON backup"
              className="rounded-[10px] border border-[var(--tone-border)] bg-[var(--tone-paper)] hover:border-[var(--tone-accent)] py-2 px-2 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[var(--tone-ink)] transition whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
              <span>Export</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onSignOut();
              }}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-[10px] border border-[var(--tone-border)] bg-[var(--tone-paper)] hover:border-[var(--tone-accent)] hover:text-[var(--tone-accent)] py-2 px-2 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[var(--tone-ink-muted)] transition whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
              <span>Log out</span>
            </button>
          </div>

          {/* Segmented Tabs */}
          <div className="mt-3 grid grid-cols-4 gap-1 rounded-full bg-[var(--tone-paper)]/85 p-1 border border-[var(--tone-border)]">
            {tabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 px-2 text-xs font-medium transition whitespace-nowrap ${
                    active
                      ? "bg-[var(--tone-pill-bg)] text-[var(--tone-pill-ink)]"
                      : "text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable only when content overflows (e.g. Large/XL text on mobile) */}
        <div className="flex-1 min-h-0 p-5 overflow-y-auto overscroll-contain">
          <AnimatePresence mode="wait">
            {tab === "profile" && (
              <motion.form
                key="profile"
                onSubmit={handleSaveIdentity}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={iosSpringSnappy}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--tone-ink-muted)]">
                      First name
                    </span>
                    <input
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Your first name"
                      className="w-full rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-3 py-2 text-base sm:text-sm text-[var(--tone-ink)] outline-none focus:border-[var(--tone-accent)]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--tone-ink-muted)]">
                      Last name
                    </span>
                    <input
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Your last name"
                      className="w-full rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-3 py-2 text-base sm:text-sm text-[var(--tone-ink)] outline-none focus:border-[var(--tone-accent)]"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[var(--tone-ink-muted)]">
                    Nickname (used to greet you)
                  </span>
                  <input
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="What should Anchor call you?"
                    className="w-full rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-3 py-2 text-base sm:text-sm text-[var(--tone-ink)] outline-none focus:border-[var(--tone-accent)]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[var(--tone-ink-muted)]">
                    Email address
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-3 py-2 text-base sm:text-sm text-[var(--tone-ink)] outline-none focus:border-[var(--tone-accent)]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[var(--tone-ink-muted)]">
                    Personal focus motto (optional)
                  </span>
                  <input
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    maxLength={80}
                    placeholder="e.g. Fewer tasks, deeper focus."
                    className="w-full rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-3 py-2 text-base sm:text-sm text-[var(--tone-ink)] outline-none focus:border-[var(--tone-accent)]"
                  />
                </label>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-[var(--tone-ink-subtle)] capitalize">
                    Signed in via {profile.auth_provider}
                  </span>
                  <button
                    type="submit"
                    disabled={!isProfileDirty}
                    className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-medium transition ${
                      isProfileDirty
                        ? "bg-[var(--tone-accent)] hover:bg-[var(--tone-accent-hover)] text-white active:scale-[0.98]"
                        : "bg-[var(--tone-paper-muted)] text-[var(--tone-ink-muted)] border border-[var(--tone-border)] cursor-default"
                    }`}
                  >
                    {isProfileDirty ? (
                      <span>Save profile</span>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--tone-accent)]" strokeWidth={2} />
                        <span>Saved</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.form>
            )}

            {tab === "preferences" && (
              <motion.div
                key="preferences"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={iosSpringSnappy}
                className="space-y-3.5"
              >
                {/* Font & Readability */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[var(--tone-ink-muted)]">
                      Font style
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { id: "anchor", label: "Anchor" },
                          { id: "system", label: "Phone font" },
                        ] as const
                      ).map((opt) => {
                        const active =
                          (profile.font_family ?? "anchor") === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              onProfileChange({ font_family: opt.id })
                            }
                            className={`rounded-[var(--radius-control)] border py-2 text-xs font-medium transition ${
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

                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[var(--tone-ink-muted)]">
                      Text size
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: "normal", label: "Normal" },
                          { id: "large", label: "Large" },
                          { id: "xlarge", label: "XL" },
                        ] as const
                      ).map((opt) => {
                        const active =
                          (profile.font_scale ?? "normal") === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              onProfileChange({ font_scale: opt.id })
                            }
                            className={`rounded-[var(--radius-control)] border py-2 text-xs font-medium transition ${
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
                </div>

                {/* Appearance & Clock Format */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[var(--tone-ink-muted)]">
                      Appearance
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(["light", "dark"] as const).map((mode) => {
                        const active = profile.preferred_theme === mode;
                        return (
                          <button
                            key={mode}
                            type="button"
                            onClick={() =>
                              onProfileChange({ preferred_theme: mode })
                            }
                            className={`rounded-[10px] border px-2 py-2 flex items-center justify-center gap-1.5 text-xs font-medium transition ${
                              active
                                ? "border-[var(--tone-accent)] bg-[var(--tone-accent-soft)] text-[var(--tone-accent)]"
                                : "border-[var(--tone-border)] bg-[var(--tone-canvas)] text-[var(--tone-ink)] hover:border-[var(--tone-border-strong)]"
                            }`}
                          >
                            {mode === "light" ? (
                              <Sun className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
                            ) : (
                              <Moon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
                            )}
                            <span>{mode === "light" ? "Light" : "Dark"}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[var(--tone-ink-muted)]">
                      Clock format
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { id: "12h", label: "12h AM/PM" },
                          { id: "24h", label: "24-hour" },
                        ] as const
                      ).map((opt) => {
                        const active =
                          (profile.time_format ?? "12h") === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              onProfileChange({ time_format: opt.id })
                            }
                            className={`rounded-[10px] border py-2 text-xs font-medium transition ${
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
                </div>

                {/* Default Capture Mode */}
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[var(--tone-ink-muted)]">
                    Default capture mode
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: "quick", label: "Quick shorthand", sub: "1-line bar" },
                        { id: "structured", label: "Detailed form", sub: "All fields" },
                      ] as const
                    ).map((opt) => {
                      const active = profile.capture_mode === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            onProfileChange({ capture_mode: opt.id })
                          }
                          className={`rounded-[var(--radius-control)] border px-3 py-2.5 text-left transition ${
                            active
                              ? "border-[var(--tone-accent)] bg-[var(--tone-accent-soft)] text-[var(--tone-accent)]"
                              : "border-[var(--tone-border)] bg-[var(--tone-canvas)] text-[var(--tone-ink)]"
                          }`}
                        >
                          <p className="text-xs font-medium">{opt.label}</p>
                          <p className="text-xs opacity-75">{opt.sub}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Default Workspace View */}
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[var(--tone-ink-muted)]">
                    Default view on sign-in
                  </p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(
                      [
                        { id: "sheet", label: "Sheet" },
                        { id: "timeblock", label: "Block" },
                        { id: "board", label: "Board" },
                        { id: "calendar", label: "Calendar" },
                      ] as const
                    ).map((v) => {
                      const active = defaultView === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => onProfileChange({ default_view: v.id })}
                          className={`rounded-[var(--radius-control)] border py-2 text-xs font-medium transition ${
                            active
                              ? "border-[var(--tone-accent)] bg-[var(--tone-accent)] text-white"
                              : "border-[var(--tone-border)] bg-[var(--tone-canvas)] text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)]"
                          }`}
                        >
                          {v.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Default Calendar Zoom */}
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[var(--tone-ink-muted)]">
                    Default calendar zoom
                  </p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(["month", "week", "day", "hour"] as const).map((g) => {
                      const active = defaultGrain === g;
                      return (
                        <button
                          key={g}
                          type="button"
                          onClick={() =>
                            onProfileChange({ default_calendar_grain: g })
                          }
                          className={`rounded-[var(--radius-control)] border py-2 text-xs font-medium capitalize transition ${
                            active
                              ? "border-[var(--tone-accent)] bg-[var(--tone-accent)] text-white"
                              : "border-[var(--tone-border)] bg-[var(--tone-canvas)] text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)]"
                          }`}
                        >
                          {g}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Toggle Completed Ledger */}
                <div className="flex items-center justify-between gap-3 rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-3.5 py-3">
                  <div>
                    <p className="text-xs font-medium text-[var(--tone-ink)]">
                      Show completed ledger
                    </p>
                    <p className="text-xs text-[var(--tone-ink-muted)]">
                      Display finished tasks beneath your desk
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showLedger}
                    onClick={() =>
                      onProfileChange({ show_completed_ledger: !showLedger })
                    }
                    className={`relative h-6 w-11 rounded-full transition shrink-0 ${
                      showLedger
                        ? "bg-[var(--tone-accent)]"
                        : "bg-[var(--tone-border-strong)]"
                    }`}
                  >
                    <span
                      className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        showLedger ? "translate-x-[22px]" : "translate-x-[2px]"
                      }`}
                    />
                  </button>
                </div>
              </motion.div>
            )}

            {tab === "focus" && (
              <motion.div
                key="focus"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={iosSpringSnappy}
                className="space-y-4"
              >
                {/* Default Focus Duration */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-[var(--tone-ink-muted)]">
                      Default Focus Lock length
                    </p>
                    <span className="font-mono-meta text-xs text-[var(--tone-accent)]">
                      {defaultFocus} min
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {FOCUS_PRESETS.map((m) => {
                      const active = defaultFocus === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() =>
                            onProfileChange({ default_focus_minutes: m })
                          }
                          className={`rounded-[var(--radius-control)] border py-2 text-xs font-medium tabular-nums transition ${
                            active
                              ? "border-[var(--tone-accent)] bg-[var(--tone-accent)] text-white"
                              : "border-[var(--tone-border)] bg-[var(--tone-canvas)] text-[var(--tone-ink-muted)] hover:text-[var(--tone-ink)]"
                          }`}
                        >
                          {m}m
                        </button>
                      );
                    })}
                  </div>
                  <label className="flex items-center justify-between gap-3 pt-1 text-xs text-[var(--tone-ink-muted)]">
                    <span>Custom minutes</span>
                    <input
                      type="number"
                      min={1}
                      max={240}
                      value={defaultFocus}
                      onChange={(e) =>
                        onProfileChange({
                          default_focus_minutes: Math.max(
                            1,
                            Math.min(240, Number(e.target.value) || 25)
                          ),
                        })
                      }
                      className="w-24 rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-2.5 py-1.5 text-right font-mono-meta text-xs text-[var(--tone-ink)] outline-none focus:border-[var(--tone-accent)]"
                    />
                  </label>
                </div>

                {/* Default Clock Face */}
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[var(--tone-ink-muted)]">
                    Default clock style
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: "analog", label: "Analog chronograph" },
                        { id: "digital", label: "Digital countdown" },
                      ] as const
                    ).map((opt) => {
                      const active = defaultClock === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            onProfileChange({ default_clock_style: opt.id })
                          }
                          className={`rounded-[var(--radius-control)] border px-3 py-2.5 text-xs font-medium transition ${
                            active
                              ? "border-[var(--tone-accent)] bg-[var(--tone-accent-soft)] text-[var(--tone-accent)]"
                              : "border-[var(--tone-border)] bg-[var(--tone-canvas)] text-[var(--tone-ink)]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Harmonic Chimes + 5 Selectable Sounds */}
                <div className="rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      {profile.chime_enabled ? (
                        <Volume2 className="h-4 w-4 text-[var(--tone-accent)]" />
                      ) : (
                        <VolumeX className="h-4 w-4 text-[var(--tone-ink-muted)]" />
                      )}
                      <div>
                        <p className="text-xs font-medium text-[var(--tone-ink)]">
                          Notification chimes
                        </p>
                        <p className="text-xs text-[var(--tone-ink-muted)]">
                          Tap any chime to select and preview
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={profile.chime_enabled}
                      onClick={() => {
                        const next = !profile.chime_enabled;
                        onProfileChange({ chime_enabled: next });
                        if (next) {
                          playChime("bell", profile.chime_sound ?? "soft_bell");
                        }
                      }}
                      className={`relative h-6 w-11 rounded-full transition shrink-0 ${
                        profile.chime_enabled
                          ? "bg-[var(--tone-accent)]"
                          : "bg-[var(--tone-border-strong)]"
                      }`}
                    >
                      <span
                        className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                          profile.chime_enabled
                            ? "translate-x-[22px]"
                            : "translate-x-[2px]"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {CHIME_OPTIONS.map((opt) => {
                      const active =
                        (profile.chime_sound ?? "soft_bell") === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            onProfileChange({
                              chime_sound: opt.id as ChimeSound,
                              chime_enabled: true,
                            });
                            playChime("bell", opt.id);
                          }}
                          title={opt.desc}
                          className={`rounded-[10px] border px-2.5 py-2 text-left transition ${
                            active
                              ? "border-[var(--tone-accent)] bg-[var(--tone-accent)] text-white"
                              : "border-[var(--tone-border)] bg-[var(--tone-paper)] text-[var(--tone-ink)] hover:border-[var(--tone-accent-border)]"
                          }`}
                        >
                          <p className="text-xs font-medium leading-tight truncate">
                            {opt.label}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {tab === "data" && (
              <motion.div
                key="data"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={iosSpringSnappy}
                className="space-y-4"
              >
                {/* Compact Desk Snapshot */}
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { label: "Active", value: stats.active },
                    { label: "Anchors", value: `${stats.anchors}/3` },
                    { label: "Done", value: stats.completed },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="rounded-[14px] border border-[var(--tone-border)] bg-[var(--tone-canvas)] p-3 text-center"
                    >
                      <p className="font-display text-lg font-semibold tabular-nums text-[var(--tone-ink)]">
                        {s.value}
                      </p>
                      <p className="text-xs text-[var(--tone-ink-muted)]">
                        {s.label}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Export JSON Backup */}
                <button
                  type="button"
                  onClick={onExportBackup}
                  className="w-full rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] hover:bg-[var(--tone-paper-muted)] px-4 py-3 flex items-center justify-between text-xs font-medium text-[var(--tone-ink)] transition"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Download className="h-4 w-4 text-[var(--tone-accent)]" />
                    Export backup JSON
                  </span>
                  <span className="font-mono-meta text-[var(--tone-ink-subtle)]">
                    {stats.total} tasks
                  </span>
                </button>

                {/* Clear Completed Tasks */}
                <div className="rounded-[var(--radius-control)] border border-[var(--tone-border)] bg-[var(--tone-canvas)] px-4 py-3 flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2.5 text-xs text-[var(--tone-ink)]">
                    <Trash2 className="h-4 w-4 text-[var(--tone-ink-muted)] shrink-0" />
                    <span>Clear completed ledger</span>
                  </div>
                  {confirmClear ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onClearCompleted();
                          setConfirmClear(false);
                        }}
                        className="rounded-full bg-[var(--tone-accent)] text-white px-3 py-1 text-xs font-medium"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="text-xs text-[var(--tone-ink-muted)]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={stats.completed === 0}
                      onClick={() => setConfirmClear(true)}
                      className="text-xs font-medium text-[var(--tone-accent)] hover:underline disabled:opacity-40 disabled:no-underline"
                    >
                      Clear ({stats.completed})
                    </button>
                  )}
                </div>

                {/* Sign Out */}
                <div className="pt-2 border-t border-[var(--tone-border)]">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSignOut();
                    }}
                    className="w-full rounded-[var(--radius-control)] border border-[var(--tone-accent-border)] bg-[var(--tone-accent-soft)] hover:bg-[var(--tone-accent)] text-[var(--tone-accent)] hover:text-white px-4 py-2.5 text-xs font-medium inline-flex items-center justify-center gap-2 transition"
                  >
                    <LogOut className="h-4 w-4" strokeWidth={1.6} />
                    <span>Sign out</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
