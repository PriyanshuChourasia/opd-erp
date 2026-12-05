import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { isMockMode } from "@/config/site";
import { db, delay, nextId, recordActivity, roleMemberCount } from "@/mocks/store";
import type { Role, RoleDetail, RoleInput, RoleMember, RolesService } from "../types";

function withMemberCount(role: Role): Role {
  return { ...role, memberCount: roleMemberCount(role.id) };
}

const mockRolesService: RolesService = {
  async list() {
    await delay(200, 380);
    return db.roles.map(withMemberCount);
  },

  async get(id): Promise<RoleDetail | null> {
    await delay(180, 320);
    const role = db.roles.find((candidate) => candidate.id === id);
    if (!role) return null;
    const members: RoleMember[] = db.users
      .filter((user) => user.roleId === id)
      .map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        title: user.title,
        status: user.status,
      }));
    return { role: withMemberCount(role), members };
  },

  async create(input) {
    await delay(380, 620);
    if (db.roles.some((role) => role.name.toLowerCase() === input.name.trim().toLowerCase())) {
      throw new ApiError({
        status: 409,
        code: "role_name_in_use",
        message: "A role with that name already exists.",
      });
    }
    const now = new Date().toISOString();
    const role: Role = {
      id: nextId("role"),
      name: input.name.trim(),
      description: input.description.trim(),
      permissions: [...new Set(input.permissions)],
      isSystem: false,
      memberCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    db.roles.push(role);
    recordActivity({
      actor: "Maya Chen",
      action: "created role",
      target: role.name,
      kind: "role",
    });
    return role;
  },

  async update(id, input) {
    await delay(350, 560);
    const index = db.roles.findIndex((role) => role.id === id);
    const current = db.roles[index];
    if (!current) {
      throw new ApiError({ status: 404, code: "role_not_found", message: "Role not found." });
    }
    if (current.isSystem) {
      throw new ApiError({
        status: 409,
        code: "system_role_locked",
        message: "The system administrator role cannot be modified.",
      });
    }
    const next: Role = {
      ...current,
      name: input.name.trim(),
      description: input.description.trim(),
      permissions: [...new Set(input.permissions)],
      updatedAt: new Date().toISOString(),
    };
    db.roles[index] = next;
    recordActivity({
      actor: "Maya Chen",
      action: "updated permissions for",
      target: next.name,
      kind: "role",
    });
    return withMemberCount(next);
  },

  async remove(id) {
    await delay(300, 480);
    const role = db.roles.find((candidate) => candidate.id === id);
    if (!role) {
      throw new ApiError({ status: 404, code: "role_not_found", message: "Role not found." });
    }
    if (role.isSystem) {
      throw new ApiError({
        status: 409,
        code: "system_role_locked",
        message: "The system administrator role cannot be removed.",
      });
    }
    if (roleMemberCount(id) > 0) {
      throw new ApiError({
        status: 409,
        code: "role_in_use",
        message: "Reassign this role's members before removing it.",
      });
    }
    db.roles = db.roles.filter((candidate) => candidate.id !== id);
  },
};

const httpRolesService: RolesService = {
  list: () => apiGet<Role[]>("/roles"),
  get: (id) => apiGet<RoleDetail>(`/roles/${encodeURIComponent(id)}`),
  create: (input) => apiPost<Role, RoleInput>("/roles", input),
  update: (id, input) => apiPatch<Role, RoleInput>(`/roles/${encodeURIComponent(id)}`, input),
  remove: (id) => apiDelete<void>(`/roles/${encodeURIComponent(id)}`),
};

export const rolesService: RolesService = isMockMode ? mockRolesService : httpRolesService;
