import { apiConfig } from "@/config/site";
import { ApiError } from "@/lib/api/errors";
import { DEMO_ACCOUNTS } from "../demo-accounts";
import type { AuthService, AuthSession, AuthUser, ProfileInput } from "../types";

const SESSION_TTL_MS = 1000 * 60 * 60 * 8;

function delay(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function createToken(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `demo_${crypto.randomUUID()}`;
  }
  return `demo_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

/**
 * Demo-only adapter. It accepts any password of eight or more characters for a
 * known demo email. No password is stored, transmitted or persisted.
 */
const mockAuthService: AuthService = {
  async login({ email, password }) {
    await delay(550);
    const account = DEMO_ACCOUNTS.find(
      (candidate) => candidate.email.toLowerCase() === email.trim().toLowerCase(),
    );

    if (!account || password.length < 8) {
      throw new ApiError({
        status: 401,
        code: "invalid_credentials",
        message: "Email or password is incorrect.",
      });
    }

    return {
      user: {
        id: account.id,
        name: account.name,
        email: account.email,
        title: account.title,
        roleId: account.roleId,
        roleName: account.roleName,
        permissions: [...account.permissions],
      },
      accessToken: createToken(),
      expiresAt: Date.now() + SESSION_TTL_MS,
      mode: "demo",
    } satisfies AuthSession;
  },

  async logout() {
    await delay(120);
  },

  async requestPasswordReset() {
    await delay(500);
    // Deliberately does not reveal whether an account exists.
  },

  async resetPassword() {
    await delay(500);
    // Demo only: no password store exists to update.
  },

  async updateProfile(user: AuthUser, input: ProfileInput) {
    await delay(450);
    return {
      ...user,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      title: input.title.trim(),
    };
  },
};

const httpAuthService: AuthService = {
  async login() {
    throw new ApiError({
      status: 501,
      code: "auth_adapter_not_configured",
      message:
        "The HTTP authentication adapter is not configured yet. Set VITE_API_MODE=mock or implement the agreed backend session protocol.",
    });
  },
  async logout() {
    // No backend contract yet. Clear local state only.
  },
  async requestPasswordReset() {
    throw new ApiError({
      status: 501,
      code: "auth_adapter_not_configured",
      message: "Password reset requires the backend identity contract.",
    });
  },
  async resetPassword() {
    throw new ApiError({
      status: 501,
      code: "auth_adapter_not_configured",
      message: "Password reset requires the backend identity contract.",
    });
  },
  async updateProfile() {
    throw new ApiError({
      status: 501,
      code: "auth_adapter_not_configured",
      message: "Profile updates require the backend identity contract.",
    });
  },
};

export const authService: AuthService = apiConfig.mode === "mock" ? mockAuthService : httpAuthService;
