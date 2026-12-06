import { useSyncExternalStore } from "react";

import { apiConfig } from "@/config/site";
import { setAccessTokenProvider } from "@/lib/api/client";
import type { AuthSession, AuthUser } from "./types";

const STORAGE_KEY = "sonoscan.admin.session";
const listeners = new Set<() => void>();
let session: AuthSession | null = null;
let expiryTimer: number | undefined;

interface PersistedSession {
  user: AuthUser;
  token: string;
  expiresAt: number;
}

function isPersistedSession(value: unknown): value is PersistedSession {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.token !== "string" || candidate.token === "") return false;
  if (typeof candidate.expiresAt !== "number") return false;
  if (typeof candidate.user !== "object" || candidate.user === null) return false;
  const user = candidate.user as Record<string, unknown>;
  return (
    typeof user.id === "string" &&
    typeof user.name === "string" &&
    typeof user.email === "string" &&
    Array.isArray(user.roles) &&
    Array.isArray(user.permissions)
  );
}

function readPersistedSession(): AuthSession | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isPersistedSession(parsed) || parsed.expiresAt <= Date.now()) {
      window.sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return { user: parsed.user, token: parsed.token, expiresAt: parsed.expiresAt };
  } catch {
    return null;
  }
}

function persistSession(next: AuthSession | null) {
  try {
    if (!next) {
      window.sessionStorage.removeItem(STORAGE_KEY);
      return;
    }
    const persisted: PersistedSession = {
      user: next.user,
      token: next.token,
      expiresAt: next.expiresAt,
    };
    // sessionStorage (not localStorage): the token is cleared when the tab closes
    // and is never shared across browser sessions.
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
  } catch {
    // Storage can be blocked; authentication still works for the current tab.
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

setAccessTokenProvider(() => authStore.getAccessToken());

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
    const current = authStore.getSession();
    return current?.token;
  },
  setSession(next: AuthSession) {
    session = next;
    persistSession(next);
    scheduleExpiry(next);
    emit();
  },
  updateUser(user: AuthUser) {
    if (!session) return;
    session = { ...session, user };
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

/** Client-side expiry used when the backend does not return an explicit timestamp. */
export function sessionExpiryFromNow(): number {
  return Date.now() + apiConfig.sessionTtlMs;
}

export function useAuthSession(): AuthSession | null {
  return useSyncExternalStore(authStore.subscribe, authStore.getSnapshot, authStore.getSnapshot);
}
