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
import { OfflineIndicator } from "@/src/components/ui/PWAInstallButton";
import {
  isSessionActive,
  loadProfile,
  loadTasks,
  saveProfile,
  saveTasks,
  setSessionActive,
} from "@/src/lib/storage";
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
    setTasks(next);
    saveTasks(next);
  }

  function handleProfileChange(patch: Partial<Profile>) {
    const next = { ...profile, ...patch };
    setProfile(next);
    saveProfile(next);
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
          onEnterWorkspace={() => {
            setSessionActive(true);
            setSignedIn(true);
            navigateWithWireframe("app", true);
          }}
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

      <OfflineIndicator />
    </MotionConfig>
  );
}
