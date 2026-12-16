export type TaskStatus = "inbox" | "todo" | "in_progress" | "done" | "dropped";
export type TaskZone = "morning" | "afternoon" | "waiting" | "radar";
export type TaskPriority = "low" | "normal" | "high";

export type Task = {
  id: string;
  user_id: string;
  title: string;
  context_cue: string | null;
  notes: string | null;
  status: TaskStatus;
  zone: TaskZone;
  is_anchor: boolean;
  priority: TaskPriority;
  project_tag: string | null;
  scheduled_date: string | null;
  scheduled_start: string | null;
  duration_minutes: number;
  remind_at: string | null;
  reminded: boolean;
  last_triaged_at: string;
  completed_at: string | null;
  created_at: string;
  updated_at?: string;
};

export type Profile = {
  id: string;
  email: string;
  display_name: string;
  first_name?: string;
  last_name?: string;
  nickname?: string;
  avatar_url?: string | null;
  bio?: string;
  preferred_theme: "light" | "dark";
  capture_mode: "quick" | "structured";
  chime_enabled: boolean;
  chime_sound?: ChimeSound;
  auth_provider: "email" | "google";
  default_focus_minutes?: number;
  default_clock_style?: "digital" | "analog";
  default_view?: WorkspaceView;
  default_calendar_grain?: CalendarGrain;
  show_completed_ledger?: boolean;
  font_family?: "anchor" | "system";
  font_scale?: "normal" | "large" | "xlarge";
  time_format?: "12h" | "24h";
};

export type ChimeSound =
  | "soft_bell"
  | "glass_harp"
  | "warm_marimba"
  | "zen_bowl"
  | "crisp_pulse";

export type WorkspaceView = "sheet" | "timeblock" | "board" | "calendar";
export type CalendarGrain = "hour" | "day" | "week" | "month";
export type AppRoute = "landing" | "login" | "app";
