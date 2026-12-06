import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from "@/lib/api/client";
import { toPaginated } from "@/lib/api/pagination";
import type { PaginatedEnvelope, ResourceEnvelope } from "@/types/api";
import type { Permission } from "@/features/permissions/types";
import type { AdminUser } from "@/features/users/types";
import type { Role, RoleDetail, RolesService, UpdateRoleInput } from "../types";

interface RolePayload extends Role {
  permissions?: Permission[];
}

function toRoleDetail(role: RolePayload): RoleDetail {
  return {
    ...role,
    permissions: Array.isArray(role.permissions) ? role.permissions : [],
  };
}

export const rolesService: RolesService = {
  async list(params = {}) {
    const response = await apiGet<PaginatedEnvelope<RolePayload>>("/v1/roles", {
      params: {
        per_page: 100,
        search: params.search?.trim() || undefined,
        status: params.kind === "system" ? "system" : undefined,
      },
    });
    const roles = toPaginated(response).items.map(toRoleDetail);
    if (params.kind === "custom") return roles.filter((role) => !role.is_system);
    return roles;
  },

  async get(id) {
    const response = await apiGet<ResourceEnvelope<RolePayload>>(
      `/v1/roles/${encodeURIComponent(id)}`,
    );
    return toRoleDetail(response.data);
  },

  async members(id, params = {}) {
    const response = await apiGet<PaginatedEnvelope<AdminUser>>(
      `/v1/roles/${encodeURIComponent(id)}/users`,
      {
        params: {
          page: params.page ?? 1,
          per_page: params.pageSize ?? 10,
        },
      },
    );
    return toPaginated(response);
  },

  async create(input) {
    const response = await apiPost<
      ResourceEnvelope<RolePayload>,
      { name: string; display_name?: string; description?: string; permissions: string[] }
    >("/v1/roles", {
      name: input.name,
      display_name: input.display_name,
      description: input.description,
      permissions: input.permissionIds,
    });
    return toRoleDetail(response.data);
  },

  async update(id, input: UpdateRoleInput) {
    await apiPatch<ResourceEnvelope<RolePayload>, { name: string; display_name?: string; description?: string }>(
      `/v1/roles/${encodeURIComponent(id)}`,
      {
        name: input.name,
        display_name: input.display_name,
        description: input.description,
      },
    );

    if (input.permissionIds) {
      await apiPut<ResourceEnvelope<RolePayload>, { permissions: string[] }>(
        `/v1/roles/${encodeURIComponent(id)}/permissions`,
        { permissions: input.permissionIds },
      );
    }

    return rolesService.get(id);
  },

  async remove(id) {
    await apiDelete<{ status: string; message: string }>(
      `/v1/roles/${encodeURIComponent(id)}`,
    );
  },

  async syncPermissions(id, permissionIds) {
    const response = await apiPut<ResourceEnvelope<RolePayload>, { permissions: string[] }>(
      `/v1/roles/${encodeURIComponent(id)}/permissions`,
      { permissions: permissionIds },
    );
    return toRoleDetail(response.data);
  },
};
