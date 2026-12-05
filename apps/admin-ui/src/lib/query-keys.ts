export const queryKeys = {
  dashboard: ["dashboard"] as const,
  users: {
    all: ["users"] as const,
    list: (params: unknown) => ["users", "list", params] as const,
    detail: (id: string) => ["users", "detail", id] as const,
  },
  roles: {
    all: ["roles"] as const,
    list: ["roles", "list"] as const,
    detail: (id: string) => ["roles", "detail", id] as const,
  },
  documents: {
    all: ["documents"] as const,
    list: (params: unknown) => ["documents", "list", params] as const,
    detail: (id: string) => ["documents", "detail", id] as const,
  },
  storage: ["storage"] as const,
  activity: ["activity"] as const,
};
