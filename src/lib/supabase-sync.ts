import type { User } from "@supabase/supabase-js";
import { supabase } from "@/src/lib/supabase";
import type { Profile, Task } from "@/src/types/planner";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isRealUuid(id: string): boolean {
  return UUID_RE.test(id);
}

export async function fetchUserProfile(
  user: User,
  fallback: Profile
): Promise<Profile> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const meta = (user.user_metadata ?? {}) as Record<string, string | undefined>;
  const provider =
    user.app_metadata?.provider === "google" ? "google" : "email";
  const email = user.email ?? fallback.email;
  const fallbackFirst =
    meta.first_name ||
    meta.full_name?.split(" ")[0] ||
    meta.name?.split(" ")[0] ||
    email.split("@")[0];

  if (error || !data) {
    const initial: Profile = {
      ...fallback,
      id: user.id,
      email,
      auth_provider: provider,
      first_name: meta.first_name ?? fallbackFirst,
      last_name: meta.last_name ?? "",
      nickname: meta.nickname ?? fallbackFirst,
      display_name:
        meta.nickname || meta.full_name || meta.name || fallbackFirst,
      avatar_url: meta.avatar_url ?? meta.picture ?? fallback.avatar_url ?? null,
    };
    await upsertUserProfile(initial).catch(() => null);
    return initial;
  }

  return {
    id: data.id,
    email,
    display_name: data.display_name || data.nickname || fallbackFirst,
    first_name: data.first_name ?? fallbackFirst,
    last_name: data.last_name ?? "",
    nickname: data.nickname ?? data.display_name ?? fallbackFirst,
    avatar_url: data.avatar_url ?? meta.avatar_url ?? meta.picture ?? null,
    bio: data.bio ?? "",
    preferred_theme: data.preferred_theme === "dark" ? "dark" : "light",
    capture_mode: data.capture_mode === "structured" ? "structured" : "quick",
    chime_enabled: data.chime_enabled ?? true,
    chime_sound: data.chime_sound ?? fallback.chime_sound ?? "soft_bell",
    auth_provider: provider,
    default_focus_minutes:
      data.default_focus_minutes ?? fallback.default_focus_minutes ?? 25,
    default_clock_style:
      data.default_clock_style === "analog" ? "analog" : "digital",
    default_view: data.default_view ?? fallback.default_view ?? "calendar",
    default_calendar_grain:
      data.default_calendar_grain ?? fallback.default_calendar_grain ?? "month",
    show_completed_ledger: data.show_completed_ledger ?? false,
    font_family: data.font_family === "system" ? "system" : "anchor",
    font_scale: data.font_scale ?? "normal",
    time_format: data.time_format === "24h" ? "24h" : "12h",
  };
}

export async function upsertUserProfile(profile: Profile): Promise<void> {
  if (!isRealUuid(profile.id)) return;
  await supabase.from("profiles").upsert(
    {
      id: profile.id,
      display_name: profile.display_name,
      first_name: profile.first_name ?? null,
      last_name: profile.last_name ?? null,
      nickname: profile.nickname ?? null,
      avatar_url: profile.avatar_url ?? null,
      bio: profile.bio ?? null,
      preferred_theme: profile.preferred_theme,
      capture_mode: profile.capture_mode,
      chime_enabled: profile.chime_enabled,
      chime_sound: profile.chime_sound ?? "soft_bell",
      default_focus_minutes: profile.default_focus_minutes ?? 25,
      default_clock_style: profile.default_clock_style ?? "digital",
      default_view: profile.default_view ?? "calendar",
      default_calendar_grain: profile.default_calendar_grain ?? "month",
      show_completed_ledger: profile.show_completed_ledger ?? false,
      font_family: profile.font_family ?? "anchor",
      font_scale: profile.font_scale ?? "normal",
      time_format: profile.time_format ?? "12h",
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );
}

export async function fetchUserTasks(userId: string): Promise<Task[] | null> {
  if (!isRealUuid(userId)) return null;
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) return null;
  return data as Task[];
}

function toDbTask(task: Task, userId: string) {
  return {
    id: isRealUuid(task.id) ? task.id : undefined,
    user_id: userId,
    title: task.title,
    context_cue: task.context_cue,
    notes: task.notes,
    status: task.status,
    zone: task.zone,
    is_anchor: task.is_anchor,
    priority: task.priority,
    project_tag: task.project_tag,
    scheduled_date: task.scheduled_date,
    scheduled_start: task.scheduled_start,
    duration_minutes: task.duration_minutes,
    remind_at: task.remind_at,
    reminded: task.reminded,
    last_triaged_at: task.last_triaged_at,
    completed_at: task.completed_at,
  };
}

export async function syncTasksDiff(
  userId: string,
  prev: Task[],
  next: Task[]
): Promise<void> {
  if (!isRealUuid(userId)) return;

  const prevMap = new Map(prev.map((t) => [t.id, t]));
  const nextIds = new Set(next.map((t) => t.id));

  // Deleted tasks
  const deletedIds = prev
    .filter((t) => !nextIds.has(t.id) && isRealUuid(t.id))
    .map((t) => t.id);

  if (deletedIds.length > 0) {
    await supabase
      .from("tasks")
      .delete()
      .eq("user_id", userId)
      .in("id", deletedIds);
  }

  // Created or updated tasks
  const changed = next.filter((t) => {
    const old = prevMap.get(t.id);
    if (!old) return true;
    return JSON.stringify(old) !== JSON.stringify(t);
  });

  if (changed.length > 0) {
    await supabase
      .from("tasks")
      .upsert(
        changed.map((t) => toDbTask(t, userId)),
        { onConflict: "id" }
      );
  }
}
