import type { Profile, Task } from "@/src/types/planner";
import { toLocalYmd } from "@/src/lib/quick-parse";

const TASKS_KEY = "anchor_tasks_v1";
const PROFILE_KEY = "anchor_profile_v1";
const SESSION_KEY = "anchor_session_v1";

function hoursAgo(h: number): string {
  return new Date(Date.now() - h * 60 * 60 * 1000).toISOString();
}

function todayAt(hour: number, minute = 0): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function getSeedTasks(userId: string): Task[] {
  const today = toLocalYmd(new Date());
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = toLocalYmd(tomorrowDate);

  return [
    {
      id: "seed-1",
      user_id: userId,
      title: "Finalize Q1 project roadmap deck",
      context_cue: "Before Thursday leadership sync — keep milestones on 1 slide",
      notes: "Double-check budget assumptions with Maya.\nConfirm launch window for beta cohort.",
      status: "in_progress",
      zone: "morning",
      is_anchor: true,
      priority: "high",
      project_tag: "strategy",
      scheduled_date: today,
      scheduled_start: todayAt(10, 0),
      duration_minutes: 60,
      remind_at: null,
      reminded: true,
      last_triaged_at: hoursAgo(2),
      completed_at: null,
      created_at: hoursAgo(3),
    },
    {
      id: "seed-2",
      user_id: userId,
      title: "Send revised invoice to Northwind Studio",
      context_cue: "Include updated VAT number and payment link",
      notes: "Email thread subject: 'Winter Design Retainer - Final'.",
      status: "todo",
      zone: "morning",
      is_anchor: true,
      priority: "high",
      project_tag: "finance",
      scheduled_date: today,
      scheduled_start: todayAt(13, 30),
      duration_minutes: 30,
      remind_at: null,
      reminded: true,
      last_triaged_at: hoursAgo(4),
      completed_at: null,
      created_at: hoursAgo(18),
    },
    {
      id: "seed-3",
      user_id: userId,
      title: "Draft onboarding checklist for family workspace",
      context_cue: "Keep it simple enough for phone setup in 2 minutes",
      notes: null,
      status: "todo",
      zone: "afternoon",
      is_anchor: false,
      priority: "normal",
      project_tag: "product",
      scheduled_date: today,
      scheduled_start: todayAt(15, 0),
      duration_minutes: 45,
      remind_at: null,
      reminded: true,
      last_triaged_at: hoursAgo(1),
      completed_at: null,
      created_at: hoursAgo(6),
    },
    {
      id: "seed-4",
      user_id: userId,
      title: "Follow up on plumber quote for kitchen sink",
      context_cue: "Call Marcus if no reply by end of week",
      notes: null,
      status: "todo",
      zone: "waiting",
      is_anchor: false,
      priority: "normal",
      project_tag: "home",
      scheduled_date: tomorrow,
      scheduled_start: null,
      duration_minutes: 15,
      remind_at: null,
      reminded: true,
      last_triaged_at: hoursAgo(32),
      completed_at: null,
      created_at: hoursAgo(50),
    },
    {
      id: "seed-5",
      user_id: userId,
      title: "Renew passport before autumn travel",
      context_cue: "Book photo slot at local post office next week",
      notes: "Need 2 matte color photos and old passport.",
      status: "todo",
      zone: "radar",
      is_anchor: false,
      priority: "low",
      project_tag: "personal",
      scheduled_date: tomorrow,
      scheduled_start: null,
      duration_minutes: 30,
      remind_at: null,
      reminded: true,
      last_triaged_at: hoursAgo(36),
      completed_at: null,
      created_at: hoursAgo(76),
    },
    {
      id: "seed-6",
      user_id: userId,
      title: "Collect design feedback on mobile menu",
      context_cue: "Check thumb reachability on smaller iPhones",
      notes: null,
      status: "inbox",
      zone: "afternoon",
      is_anchor: false,
      priority: "normal",
      project_tag: "design",
      scheduled_date: today,
      scheduled_start: null,
      duration_minutes: 30,
      remind_at: null,
      reminded: true,
      last_triaged_at: hoursAgo(2),
      completed_at: null,
      created_at: hoursAgo(5),
    },
    {
      id: "seed-7",
      user_id: userId,
      title: "Back up tax receipts folder to drive",
      context_cue: "Quarterly archive for accountant",
      notes: null,
      status: "done",
      zone: "morning",
      is_anchor: false,
      priority: "normal",
      project_tag: "finance",
      scheduled_date: today,
      scheduled_start: null,
      duration_minutes: 20,
      remind_at: null,
      reminded: true,
      last_triaged_at: hoursAgo(5),
      completed_at: hoursAgo(1.5),
      created_at: hoursAgo(12),
    },
  ];
}

export function loadTasks(userId: string): Task[] {
  try {
    const raw = localStorage.getItem(TASKS_KEY);
    if (!raw) {
      const seeded = getSeedTasks(userId);
      localStorage.setItem(TASKS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Task[];
    return Array.isArray(parsed) ? parsed : getSeedTasks(userId);
  } catch {
    return getSeedTasks(userId);
  }
}

export function saveTasks(tasks: Task[]) {
  try {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadProfile(): Profile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as Profile) : null;
  } catch {
    return null;
  }
}

export function saveProfile(profile: Profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export function isSessionActive(): boolean {
  try {
    return localStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function setSessionActive(active: boolean) {
  try {
    if (active) localStorage.setItem(SESSION_KEY, "1");
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}
