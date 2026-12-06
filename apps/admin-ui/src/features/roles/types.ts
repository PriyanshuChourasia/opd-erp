import type { Paginated } from "@/types/api";
import type { Permission } from "@/features/permissions/types";
import type { AdminUser } from "@/features/users/types";

export interface Role {
  id: string;
  name: string;
  slug: string;
  display_name: string;
  description: string | null;
  is_system: boolean;
  permission_count?: number;
  member_count?: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface RoleDetail extends Role {
  permissions: Permission[];
}

export interface RoleListParams {
  search?: string;
  kind?: "all" | "system" | "custom";
}

export interface CreateRoleInput {
  name: string;
  display_name?: string;
  description?: string;
  permissionIds: string[];
}

export interface UpdateRoleInput {
  name: string;
  display_name?: string;
  description?: string;
  permissionIds?: string[];
}

export interface RolesService {
  list(params?: RoleListParams): Promise<Role[]>;
  get(id: string): Promise<RoleDetail>;
  members(id: string, params?: { page?: number; pageSize?: number }): Promise<Paginated<AdminUser>>;
  create(input: CreateRoleInput): Promise<RoleDetail>;
  update(id: string, input: UpdateRoleInput): Promise<RoleDetail>;
  remove(id: string): Promise<void>;
  syncPermissions(id: string, permissionIds: string[]): Promise<RoleDetail>;
}
