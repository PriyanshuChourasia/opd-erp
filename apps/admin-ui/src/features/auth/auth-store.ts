import { useSyncExternalStore } from "react";

import { apiConfig, isMockMode } from "@/config/site";
import { setAccessTokenProvider } from "@/lib/api/client";
import type { AuthSession, AuthUser } from "./types";

const STORAGE_KEY = "admin-ui.demo-session";
const listeners = new Set<() => void>();
let session: AuthSession | null = null;
let expiryTimer: number | undefined;

interface PersistedSession {
  user: AuthUser;
  expiresAt: number;
  mode: "demo";
}

function isPersistedSession(value: unknown): value is PersistedSession {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  if (
    typeof candidate.expiresAt !== "number" ||
    candidate.mode !== "demo" ||
    typeof candidate.user !== "object" ||
    candidate.user === null
  ) {
    return false;
  }
  const user = candidate.user as Record<string, unknown>;
  return (
    typeof user.id === "string" &&
    typeof user.name === "string" &&
    typeof user.email === "string" &&
    Array.isArray(user.permissions)
  );
}

function readPersistedSession(): AuthSession | null {
  if (!isMockMode || !apiConfig.demoAuth) return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isPersistedSession(parsed) || parsed.expiresAt <= Date.now()) {
      window.sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return {
      user: parsed.user,
      expiresAt: parsed.expiresAt,
      mode: "demo",
    };
  } catch {
    return null;
  }
}

function persistSession(next: AuthSession | null) {
  try {
    if (!next || next.mode !== "demo") {
      window.sessionStorage.removeItem(STORAGE_KEY);
      return;
    }
    const persisted: PersistedSession = {
      user: next.user,
      expiresAt: next.expiresAt,
      mode: "demo",
    };
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
  } catch {
    // Session persistence is optional; authentication still works in memory.
  }
}

function scheduleExpiry(next: AuthSession | null) {
  if (expiryTimer) window.clearTimeout(expiryTimer);
  if (!next) return;
  const remaining = next.expiresAt - Date.now();
  if (remaining <= 0) {
    authStore.clear();
    return;
  }
  expiryTimer = window.setTimeout(() => authStore.clear(), Math.min(remaining, 2_147_483_647));
}

function emit() {
  for (const listener of listeners) listener();
}

session = readPersistedSession();
scheduleExpiry(session);

setAccessTokenProvider(() => session?.accessToken);

export const authStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot(): AuthSession | null {
    return session;
  },
  getSession(): AuthSession | null {
    if (session && session.expiresAt <= Date.now()) {
      authStore.clear();
      return null;
    }
    return session;
  },
  getAccessToken(): string | undefined {
    return session?.accessToken;
  },
  setSession(next: AuthSession) {
    session = next;
    persistSession(next);
    scheduleExpiry(next);
    emit();
  },
  updateUser(patch: Partial<AuthUser>) {
    if (!session) return;
    session = {
      ...session,
      user: { ...session.user, ...patch },
    };
    persistSession(session);
    emit();
  },
  clear() {
    session = null;
    persistSession(null);
    if (expiryTimer) window.clearTimeout(expiryTimer);
    emit();
  },
};

export function useAuthSession(): AuthSession | null {
  return useSyncExternalStore(
    authStore.subscribe,
    authStore.getSnapshot,
    authStore.getSnapshot,
  );
}
