import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api/client", () => ({
  apiGet: vi.fn(),
  apiPost: vi.fn(),
  apiPatch: vi.fn(),
  apiPut: vi.fn(),
  apiDelete: vi.fn(),
}));

import { apiGet, apiPut } from "@/lib/api/client";
import { usersService } from "./users.service";

const user = {
  id: "user-1",
  name: "Alex Morgan",
  email: "alex@example.test",
  is_active: true,
  roles: [],
  created_at: "2026-01-01T00:00:00+00:00",
  updated_at: null,
};

describe("usersService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("maps Laravel pagination and query parameters", async () => {
    vi.mocked(apiGet).mockResolvedValue({
      status: "success",
      data: [user],
      links: { first: null, last: null, prev: null, next: null },
      meta: {
        current_page: 2,
        per_page: 10,
        total: 21,
        last_page: 3,
        from: 11,
        to: 20,
      },
    } as never);

    const result = await usersService.list({
      page: 2,
      pageSize: 10,
      search: "alex",
      roleId: "role-1",
      status: "active",
    });

    expect(apiGet).toHaveBeenCalledWith("/users", {
      params: { page: 2, per_page: 10, search: "alex", role: "role-1", status: "active" },
    });
    expect(result).toEqual({
      items: [user],
      page: 2,
      pageSize: 10,
      total: 21,
      pageCount: 3,
    });
  });

  it("uses the role sync endpoint", async () => {
    vi.mocked(apiPut).mockResolvedValue({
      status: "success",
      data: [{ id: "role-1", name: "viewer", display_name: "Viewer", is_system: true }],
    } as never);

    const roles = await usersService.assignRoles("user-1", ["role-1"]);

    expect(apiPut).toHaveBeenCalledWith("/v1/users/user-1/roles", { roles: ["role-1"] });
    expect(roles[0]?.name).toBe("viewer");
  });
});
