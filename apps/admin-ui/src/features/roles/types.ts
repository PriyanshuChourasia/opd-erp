export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  isSystem: boolean;
  memberCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface RoleInput {
  name: string;
  description: string;
  permissions: string[];
}

export interface RoleMember {
  id: string;
  name: string;
  email: string;
  title: string;
  status: string;
}

export interface RoleDetail {
  role: Role;
  members: RoleMember[];
}

export interface RolesService {
  list(): Promise<Role[]>;
  get(id: string): Promise<RoleDetail | null>;
  create(input: RoleInput): Promise<Role>;
  update(id: string, input: RoleInput): Promise<Role>;
  remove(id: string): Promise<void>;
}
