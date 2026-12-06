export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },
  users: {
    all: ["users"] as const,
    list: (params: unknown) => ["users", "list", params] as const,
    detail: (id: string) => ["users", "detail", id] as const,
    roles: (id: string) => ["users", id, "roles"] as const,
  },
  roles: {
    all: ["roles"] as const,
    list: (params: unknown) => ["roles", "list", params] as const,
    options: ["roles", "options"] as const,
    detail: (id: string) => ["roles", "detail", id] as const,
    permissions: (id: string) => ["roles", id, "permissions"] as const,
    members: (id: string, params: unknown) => ["roles", id, "members", params] as const,
  },
  permissions: {
    all: ["permissions"] as const,
    list: (params: unknown) => ["permissions", "list", params] as const,
    registry: ["permissions", "registry"] as const,
  },
};
