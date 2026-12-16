import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  "https://puchinkaaoylcjviejfy.supabase.co";

const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_xZsx42cRNzYd8t0FNUK6Rg_jTQIYccz";

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabasePublishableKey
);

/**
 * Shared Supabase client for ANCHOR-TASKS.
 * Supports Database, Auth, Storage, Realtime, and Edge Functions.
 * Only uses the public publishable key — never put secret keys in client code.
 */
export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
  }
);

/** Read-only connection check against the hosted Supabase project. */
export async function checkSupabaseConnection(): Promise<{
  ok: boolean;
  message: string;
}> {
  if (!isSupabaseConfigured) {
    return {
      ok: false,
      message:
        "Missing VITE_SUPABASE_PUBLISHABLE_KEY. Add it to .env.local and restart.",
    };
  }
  try {
    const { error } = await supabase.auth.getSession();
    if (error) {
      return { ok: false, message: error.message };
    }
    return { ok: true, message: "Connected to Supabase (ANCHOR-TASKS)." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Connection failed.",
    };
  }
}
