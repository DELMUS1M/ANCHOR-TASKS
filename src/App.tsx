import { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { LandingPage } from "@/src/components/LandingPage";
import { LoginPage } from "@/src/components/LoginPage";
import { PlannerShell } from "@/src/components/planner/PlannerShell";
import {
  AuthWireframe,
  LandingWireframe,
  WorkspaceWireframe,
} from "@/src/components/ui/WireframeSkeleton";
import {
  OfflineIndicator,
  PWAInstallPrompt,
} from "@/src/components/ui/PWAInstallButton";
import {
  isSessionActive,
  loadProfile,
  loadTasks,
  saveProfile,
  saveTasks,
  setSessionActive,
} from "@/src/lib/storage";
import { isSupabaseConfigured, supabase } from "@/src/lib/supabase";
import {
  fetchUserProfile,
  fetchUserTasks,
  isRealUuid,
  syncTasksDiff,
  upsertUserProfile,
} from "@/src/lib/supabase-sync";
import type { AppRoute, Profile, Task } from "@/src/types/planner";

const DEFAULT_PROFILE: Profile = {
  id: "local-user",
  email: "desk@anchor.local",
  display_name: "Personal Desk",
  preferred_theme: "light",
  capture_mode: "quick",
  chime_enabled: true,
  auth_provider: "email",
};

export default function App() {
  const [signedIn, setSignedIn] = useState<boolean>(() => isSessionActive());
  const [route, setRoute] = useState<AppRoute>(() =>
    isSessionActive() ? "app" : "landing"
  );
  const [loadingRoute, setLoadingRoute] = useState<AppRoute | null>(() =>
    isSessionActive() ? "app" : "landing"
  );

  const [profile, setProfile] = useState<Profile>(
    () => loadProfile() ?? DEFAULT_PROFILE
  );
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks(profile.id));

  // Initial graceful wireframe load matching the active destination
  useEffect(() => {
    const id = setTimeout(() => setLoadingRoute(null), 420);
    return () => clearTimeout(id);
  }, []);

  // Hydrate Supabase Auth session, profile, tasks, and Realtime updates
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    async function hydrateUser(user: NonNullable<Parameters<typeof fetchUserProfile>[0]>) {
      const remoteProfile = await fetchUserProfile(user, profile);
      if (!active) return;
      setProfile(remoteProfile);
      saveProfile(remoteProfile);
      setSessionActive(true);
      setSignedIn(true);
      setRoute("app");

      const remoteTasks = await fetchUserTasks(user.id);
      if (!active) return;
      if (remoteTasks) {
        setTasks(remoteTasks);
        saveTasks(remoteTasks);
      }

      if (channel) {
        supabase.removeChannel(channel);
      }
      channel = supabase
        .channel(`anchor-tasks-${user.id}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "tasks",
            filter: `user_id=eq.${user.id}`,
          },
          async () => {
            const latest = await fetchUserTasks(user.id);
            if (active && latest) {
              setTasks(latest);
              saveTasks(latest);
            }
          }
        )
        .subscribe();
    }

    supabase.auth.getSession().then(({ data }) => {
      if (active && data.session?.user) {
        hydrateUser(data.session.user);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!active) return;
        if (session?.user) {
          hydrateUser(session.user);
        }
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
      if (channel) supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep dark class synchronized on <html>
  useEffect(() => {
    document.documentElement.classList.toggle(
      "dark",
      profile.preferred_theme === "dark"
    );
  }, [profile.preferred_theme]);

  // Keep font family & readability scale synchronized on <html>
  useEffect(() => {
    const family = profile.font_family ?? "anchor";
    const scale = profile.font_scale ?? "normal";
    document.documentElement.dataset.font = family;
    document.documentElement.dataset.fontScale = scale;
  }, [profile.font_family, profile.font_scale]);

  // Register PWA service worker
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => null);
    }
  }, []);

  function navigateWithWireframe(target: AppRoute, nextSignedIn = signedIn) {
    const resolved: AppRoute =
      nextSignedIn && target !== "app" ? "app" : target;
    setLoadingRoute(resolved);
    setRoute(resolved);
    setTimeout(() => setLoadingRoute(null), 320);
  }

  function handleTasksChange(next: Task[]) {
    const prev = tasks;
    setTasks(next);
    saveTasks(next);
    if (isSupabaseConfigured && isRealUuid(profile.id)) {
      syncTasksDiff(profile.id, prev, next).catch(() => null);
    }
  }

  function handleProfileChange(patch: Partial<Profile>) {
    const next = { ...profile, ...patch };
    setProfile(next);
    saveProfile(next);
    if (isSupabaseConfigured && isRealUuid(next.id)) {
      upsertUserProfile(next).catch(() => null);
    }
  }

  function handleToggleTheme() {
    handleProfileChange({
      preferred_theme: profile.preferred_theme === "light" ? "dark" : "light",
    });
  }

  function handleAuthenticate(payload: {
    email: string;
    firstName: string;
    lastName: string;
    nickname: string;
    displayName: string;
    provider: "email" | "google";
  }) {
    const nextProfile: Profile = {
      ...profile,
      email: payload.email,
      first_name: payload.firstName,
      last_name: payload.lastName,
      nickname: payload.nickname,
      display_name: payload.nickname || payload.firstName || payload.displayName,
      auth_provider: payload.provider,
    };
    setProfile(nextProfile);
    saveProfile(nextProfile);
    setSessionActive(true);
    setSignedIn(true);
    navigateWithWireframe("app", true);
  }

  function handleSignOut() {
    if (isSupabaseConfigured) {
      supabase.auth.signOut().catch(() => null);
    }
    setSessionActive(false);
    setSignedIn(false);
    navigateWithWireframe("landing", false);
  }

  return (
    <MotionConfig reducedMotion="user">
      {loadingRoute === "landing" ? (
        <LandingWireframe />
      ) : loadingRoute === "login" ? (
        <AuthWireframe />
      ) : loadingRoute === "app" ? (
        <WorkspaceWireframe />
      ) : !signedIn && route === "landing" ? (
        <LandingPage
          theme={profile.preferred_theme}
          onToggleTheme={handleToggleTheme}
          onOpenAuth={() => navigateWithWireframe("login")}
        />
      ) : !signedIn && route === "login" ? (
        <LoginPage
          theme={profile.preferred_theme}
          onToggleTheme={handleToggleTheme}
          onAuthenticate={handleAuthenticate}
          onBack={() => navigateWithWireframe("landing")}
        />
      ) : (
        <PlannerShell
          tasks={tasks}
          profile={profile}
          onTasksChange={handleTasksChange}
          onProfileChange={handleProfileChange}
          onSignOut={handleSignOut}
        />
      )}

      <PWAInstallPrompt />
      <OfflineIndicator />
    </MotionConfig>
  );
}
