import type { Paginated } from "@/types/api";

export type UserStatus = "active" | "inactive";

export interface RoleSummary {
  id: string;
  name: string;
  slug: string;
  display_name: string;
  is_system: boolean;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  is_active: boolean;
  roles: RoleSummary[];
  created_at: string | null;
  updated_at: string | null;
}

export interface UserListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  roleId?: string;
  status?: UserStatus | "all";
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  is_active: boolean;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  password?: string;
  password_confirmation?: string;
  is_active?: boolean;
}

export interface UsersService {
  list(params: UserListParams): Promise<Paginated<AdminUser>>;
  get(id: string): Promise<AdminUser>;
  create(input: CreateUserInput): Promise<AdminUser>;
  update(id: string, input: UpdateUserInput): Promise<AdminUser>;
  setStatus(id: string, isActive: boolean): Promise<AdminUser>;
  remove(id: string): Promise<void>;
  assignRoles(id: string, roleIds: string[]): Promise<RoleSummary[]>;
}
