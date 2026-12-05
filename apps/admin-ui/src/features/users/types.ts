import type { Paginated } from "@/types/api";

export type UserStatus = "active" | "invited" | "suspended";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  title: string;
  roleId: string;
  roleName: string;
  status: UserStatus;
  createdAt: string;
  lastActiveAt: string | null;
}

export interface UserListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  roleId?: string;
  status?: UserStatus | "all";
  sort?: "name" | "createdAt" | "lastActiveAt";
  direction?: "asc" | "desc";
}

export interface CreateUserInput {
  name: string;
  email: string;
  title: string;
  roleId: string;
  status: UserStatus;
}

export type UpdateUserInput = Partial<CreateUserInput>;

export interface UsersService {
  list(params: UserListParams): Promise<Paginated<AdminUser>>;
  get(id: string): Promise<AdminUser | null>;
  create(input: CreateUserInput): Promise<AdminUser>;
  update(id: string, input: UpdateUserInput): Promise<AdminUser>;
  setStatus(id: string, status: UserStatus): Promise<AdminUser>;
}
