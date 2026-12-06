import type { Paginated } from "@/types/api";

export interface Permission {
  id: string;
  name: string;
  slug: string;
  display_name: string;
  description: string | null;
  resource: string;
  action: string;
}

export interface PermissionListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  resource?: string;
}

export interface PermissionsService {
  list(params: PermissionListParams): Promise<Paginated<Permission>>;
  all(): Promise<Permission[]>;
}
