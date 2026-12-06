import { z } from "zod";

import type { UserListParams } from "./types";

export const usersSearchSchema = z.object({
  page: z.coerce.number().int().min(1).optional().catch(undefined),
  size: z.coerce.number().int().min(5).max(50).optional().catch(undefined),
  q: z.string().trim().max(80).optional().catch(undefined),
  role: z.string().trim().max(64).optional().catch(undefined),
  status: z.enum(["all", "active", "inactive"]).optional().catch(undefined),
});

export type UsersSearch = z.infer<typeof usersSearchSchema>;

export function toUserListParams(search: UsersSearch): UserListParams {
  return {
    page: search.page ?? 1,
    pageSize: search.size ?? 10,
    search: search.q,
    roleId: search.role,
    status: search.status ?? "all",
  };
}
