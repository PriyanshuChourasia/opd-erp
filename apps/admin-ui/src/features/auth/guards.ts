import { redirect } from "@tanstack/react-router";

import { hasPermission, type Permission } from "@/lib/permissions";
import { authStore } from "./auth-store";
import type { AuthSession } from "./types";

export function safeInternalPath(value: string | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

export function requireSession(href: string): AuthSession {
  const session = authStore.getSession();
  if (!session) {
    throw redirect({
      to: "/login",
      search: { redirect: safeInternalPath(href) ?? "/dashboard" },
    });
  }
  return session;
}

export function requirePermission(permission: Permission, href: string): AuthSession {
  const session = requireSession(href);
  if (!hasPermission(session.user.permissions, permission)) {
    throw redirect({ to: "/forbidden" });
  }
  return session;
}
