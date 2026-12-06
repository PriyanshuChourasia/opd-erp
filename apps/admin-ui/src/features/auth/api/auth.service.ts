import { apiGet, apiPatch, apiPost } from "@/lib/api/client";
import type { ResourceEnvelope } from "@/types/api";
import type { AuthService, AuthSession, AuthUser, ProfileInput } from "../types";
import { sessionExpiryFromNow } from "../auth-store";

interface SessionPayload {
  user: AuthUser;
  token: string;
}

function normalizeUser(user: AuthUser): AuthUser {
  return {
    ...user,
    roles: Array.isArray(user.roles) ? user.roles : [],
    permissions: Array.isArray(user.permissions) ? user.permissions : [],
  };
}

export const authService: AuthService = {
  async login({ email, password }) {
    const response = await apiPost<ResourceEnvelope<SessionPayload>, { email: string; password: string }>(
      "/auth/login",
      { email: email.trim().toLowerCase(), password },
    );

    return {
      user: normalizeUser(response.data.user),
      token: response.data.token,
      expiresAt: sessionExpiryFromNow(),
    } satisfies AuthSession;
  },

  async logout() {
    await apiPost<{ status: string }, Record<string, never>>("/auth/logout", {});
  },

  async me() {
    const response = await apiGet<ResourceEnvelope<{ user: AuthUser }>>("/auth/me");
    return normalizeUser(response.data.user);
  },

  async requestPasswordReset(email) {
    await apiPost<{ status: string }, { email: string }>("/auth/forgot-password", {
      email: email.trim().toLowerCase(),
    });
  },

  async resetPassword({ email, token, password }) {
    await apiPost<{ status: string }, Record<string, string>>("/auth/reset-password", {
      email: email.trim().toLowerCase(),
      token,
      password,
      password_confirmation: password,
    });
  },

  async updateProfile(input: ProfileInput) {
    const response = await apiPatch<ResourceEnvelope<{ user: AuthUser }>, ProfileInput>(
      "/auth/me",
      input,
    );
    return normalizeUser(response.data.user);
  },
};
