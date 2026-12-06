import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api/client", () => ({
  apiGet: vi.fn(),
  apiPost: vi.fn(),
  apiPatch: vi.fn(),
  setAccessTokenProvider: vi.fn(),
  setUnauthorizedHandler: vi.fn(),
}));

import { apiGet, apiPatch, apiPost } from "@/lib/api/client";
import { authService } from "./auth.service";

const user = {
  id: "user-1",
  name: "QA Admin",
  email: "qa@example.test",
  is_active: true,
  roles: [
    { id: "role-1", name: "admin", display_name: "Administrator", is_system: true },
  ],
  permissions: ["users.view", "roles.view"],
};

describe("authService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("logs in and returns a real session payload", async () => {
    vi.mocked(apiPost).mockResolvedValue({
      status: "success",
      data: { user, token: "1|plain-text-token" },
    } as never);

    const session = await authService.login({ email: "  QA@Example.Test ", password: "secret" });

    expect(apiPost).toHaveBeenCalledWith("/auth/login", {
      email: "qa@example.test",
      password: "secret",
    });
    expect(session.token).toBe("1|plain-text-token");
    expect(session.user.permissions).toEqual(["users.view", "roles.view"]);
    expect(session.expiresAt).toBeGreaterThan(Date.now());
  });

  it("restores the current user from /auth/me", async () => {
    vi.mocked(apiGet).mockResolvedValue({ status: "success", data: { user } } as never);

    const restored = await authService.me();

    expect(apiGet).toHaveBeenCalledWith("/auth/me");
    expect(restored.email).toBe("qa@example.test");
    expect(restored.roles).toHaveLength(1);
  });

  it("sends profile updates to the authenticated profile endpoint", async () => {
    vi.mocked(apiPatch).mockResolvedValue({
      status: "success",
      data: { user: { ...user, name: "Updated" } },
    } as never);

    const updated = await authService.updateProfile({ name: "Updated" });

    expect(apiPatch).toHaveBeenCalledWith("/auth/me", { name: "Updated" });
    expect(updated.name).toBe("Updated");
  });

  it("logs out through the backend", async () => {
    vi.mocked(apiPost).mockResolvedValue({ status: "success" } as never);

    await authService.logout();

    expect(apiPost).toHaveBeenCalledWith("/auth/logout", {});
  });
});
