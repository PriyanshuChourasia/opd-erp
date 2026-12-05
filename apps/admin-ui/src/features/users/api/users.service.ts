import { apiGet, apiPatch, apiPost } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { isMockMode } from "@/config/site";
import { db, delay, nextId, paginate, recordActivity, roleNameFor } from "@/mocks/store";
import type {
  AdminUser,
  CreateUserInput,
  UpdateUserInput,
  UserListParams,
  UserStatus,
  UsersService,
} from "../types";

function sortUsers(items: AdminUser[], params: UserListParams): AdminUser[] {
  const key = params.sort ?? "createdAt";
  const direction = params.direction ?? "desc";
  const factor = direction === "asc" ? 1 : -1;

  return [...items].sort((a, b) => {
    if (key === "name") return a.name.localeCompare(b.name) * factor;
    const aValue = key === "lastActiveAt" ? (a.lastActiveAt ?? "") : a[key];
    const bValue = key === "lastActiveAt" ? (b.lastActiveAt ?? "") : b[key];
    return aValue.localeCompare(bValue) * factor;
  });
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

const mockUsersService: UsersService = {
  async list(params) {
    await delay();
    const search = params.search?.trim().toLowerCase() ?? "";
    const filtered = db.users.filter((user) => {
      const matchesSearch =
        !search ||
        user.name.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search) ||
        user.title.toLowerCase().includes(search);
      const matchesRole = !params.roleId || params.roleId === "all" || user.roleId === params.roleId;
      const matchesStatus =
        !params.status || params.status === "all" || user.status === params.status;
      return matchesSearch && matchesRole && matchesStatus;
    });

    return paginate(
      sortUsers(filtered, params),
      params.page ?? 1,
      Math.min(Math.max(params.pageSize ?? 10, 5), 50),
    );
  },

  async get(id) {
    await delay(160, 280);
    return db.users.find((user) => user.id === id) ?? null;
  },

  async create(input) {
    await delay(380, 650);
    const email = normalizeEmail(input.email);
    if (db.users.some((user) => user.email.toLowerCase() === email)) {
      throw new ApiError({
        status: 409,
        code: "email_in_use",
        message: "A user with that email already exists.",
      });
    }
    const now = new Date().toISOString();
    const user: AdminUser = {
      id: nextId("usr"),
      name: input.name.trim(),
      email,
      title: input.title.trim(),
      roleId: input.roleId,
      roleName: roleNameFor(input.roleId),
      status: input.status,
      createdAt: now,
      lastActiveAt: input.status === "active" ? now : null,
    };
    db.users.unshift(user);
    recordActivity({
      actor: "Maya Chen",
      action: "invited",
      target: user.name,
      kind: "user",
    });
    return user;
  },

  async update(id, input: UpdateUserInput) {
    await delay(350, 560);
    const index = db.users.findIndex((user) => user.id === id);
    const current = db.users[index];
    if (!current) {
      throw new ApiError({ status: 404, code: "user_not_found", message: "User not found." });
    }
    if (input.email) {
      const email = normalizeEmail(input.email);
      if (
        db.users.some((user) => user.id !== id && user.email.toLowerCase() === email)
      ) {
        throw new ApiError({
          status: 409,
          code: "email_in_use",
          message: "A user with that email already exists.",
        });
      }
    }
    const next: AdminUser = {
      ...current,
      ...input,
      email: input.email ? normalizeEmail(input.email) : current.email,
      roleName: input.roleId ? roleNameFor(input.roleId) : current.roleName,
    };
    db.users[index] = next;
    return next;
  },

  async setStatus(id, status: UserStatus) {
    await delay(300, 500);
    const index = db.users.findIndex((user) => user.id === id);
    const current = db.users[index];
    if (!current) {
      throw new ApiError({ status: 404, code: "user_not_found", message: "User not found." });
    }
    const next: AdminUser = { ...current, status };
    db.users[index] = next;
    recordActivity({
      actor: "Maya Chen",
      action: status === "suspended" ? "suspended" : "reactivated",
      target: current.name,
      kind: "user",
    });
    return next;
  },
};

/**
 * Provisional REST adapter. Endpoint shapes are documented assumptions until the
 * backend contract is agreed. Authentication is carried by the shared Axios client.
 */
const httpUsersService: UsersService = {
  list(params) {
    return apiGet("/users", { params });
  },
  async get(id) {
    try {
      return await apiGet<AdminUser>(`/users/${encodeURIComponent(id)}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }
  },
  create(input) {
    return apiPost<AdminUser, CreateUserInput>("/users", input);
  },
  update(id, input) {
    return apiPatch<AdminUser, UpdateUserInput>(`/users/${encodeURIComponent(id)}`, input);
  },
  setStatus(id, status) {
    return apiPatch<AdminUser, { status: UserStatus }>(
      `/users/${encodeURIComponent(id)}/status`,
      { status },
    );
  },
};

export const usersService: UsersService = isMockMode ? mockUsersService : httpUsersService;
