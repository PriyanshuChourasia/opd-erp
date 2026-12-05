export type Permission =
  | "users.read"
  | "users.write"
  | "users.delete"
  | "roles.read"
  | "roles.manage"
  | "documents.read"
  | "documents.upload"
  | "documents.manage"
  | "storage.read"
  | "settings.manage"
  | "audit.read";

export interface PermissionDefinition {
  id: Permission;
  label: string;
  description: string;
}

export interface PermissionGroup {
  id: string;
  label: string;
  description: string;
  permissions: PermissionDefinition[];
}

export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    id: "users",
    label: "Users",
    description: "Directory, invitations and account lifecycle.",
    permissions: [
      { id: "users.read", label: "View users", description: "See the user directory and profiles." },
      { id: "users.write", label: "Create and edit users", description: "Invite users and change profile details." },
      { id: "users.delete", label: "Remove users", description: "Deactivate or permanently remove accounts." },
    ],
  },
  {
    id: "roles",
    label: "Roles & permissions",
    description: "Access policy and role assignment.",
    permissions: [
      { id: "roles.read", label: "View roles", description: "See roles, permission policies and assignments." },
      { id: "roles.manage", label: "Manage roles", description: "Create roles and change permission grants." },
    ],
  },
  {
    id: "documents",
    label: "Documents",
    description: "Document metadata and upload operations.",
    permissions: [
      { id: "documents.read", label: "View documents", description: "Browse document metadata and details." },
      { id: "documents.upload", label: "Upload documents", description: "Add documents to the workspace." },
      { id: "documents.manage", label: "Manage documents", description: "Change status or remove documents." },
    ],
  },
  {
    id: "storage",
    label: "Storage",
    description: "Capacity, usage and retention visibility.",
    permissions: [
      { id: "storage.read", label: "View storage", description: "See usage, capacity and largest objects." },
    ],
  },
  {
    id: "system",
    label: "System",
    description: "Workspace and security configuration.",
    permissions: [
      { id: "settings.manage", label: "Manage settings", description: "Change workspace and security settings." },
      { id: "audit.read", label: "View audit log", description: "See administrative activity records." },
    ],
  },
];

export const ALL_PERMISSIONS: Permission[] = PERMISSION_GROUPS.flatMap((group) =>
  group.permissions.map((permission) => permission.id),
);

export function hasPermission(
  permissions: readonly string[] | undefined,
  permission: Permission,
): boolean {
  if (!permissions) return false;
  return permissions.includes("*") || permissions.includes(permission);
}

export function permissionLabel(permission: string): string {
  for (const group of PERMISSION_GROUPS) {
    const match = group.permissions.find((item) => item.id === permission);
    if (match) return match.label;
  }
  return permission;
}
