import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from "@/lib/api/client";
import { toPaginated } from "@/lib/api/pagination";
import type { PaginatedEnvelope, ResourceEnvelope } from "@/types/api";
import type {
  AdminUser,
  CreateUserInput,
  RoleSummary,
  UpdateUserInput,
  UserListParams,
  UsersService,
} from "../types";

function listQuery(params: UserListParams) {
  return {
    page: params.page ?? 1,
    per_page: params.pageSize ?? 10,
    search: params.search?.trim() || undefined,
    role: params.roleId || undefined,
    status: params.status && params.status !== "all" ? params.status : undefined,
  };
}

export const usersService: UsersService = {
  async list(params) {
    const response = await apiGet<PaginatedEnvelope<AdminUser>>("/users", {
      params: listQuery(params),
    });
    return toPaginated(response);
  },

  async get(id) {
    const response = await apiGet<ResourceEnvelope<AdminUser>>(`/users/${encodeURIComponent(id)}`);
    return response.data;
  },

  async create(input) {
    const response = await apiPost<ResourceEnvelope<AdminUser>, CreateUserInput>("/users", input);
    return response.data;
  },

  async update(id, input) {
    const response = await apiPatch<ResourceEnvelope<AdminUser>, UpdateUserInput>(
      `/users/${encodeURIComponent(id)}`,
      input,
    );
    return response.data;
  },

  async setStatus(id, isActive) {
    const response = await apiPatch<ResourceEnvelope<AdminUser>, { is_active: boolean }>(
      `/users/${encodeURIComponent(id)}/status`,
      { is_active: isActive },
    );
    return response.data;
  },

  async remove(id) {
    await apiDelete<{ status: string; message: string }>(`/users/${encodeURIComponent(id)}`);
  },

  async assignRoles(id, roleIds) {
    const response = await apiPut<ResourceEnvelope<RoleSummary[]>, { roles: string[] }>(
      `/v1/users/${encodeURIComponent(id)}/roles`,
      { roles: roleIds },
    );
    return response.data;
  },
};
