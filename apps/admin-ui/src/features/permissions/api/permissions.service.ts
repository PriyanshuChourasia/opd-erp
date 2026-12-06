import { apiGet } from "@/lib/api/client";
import { toPaginated } from "@/lib/api/pagination";
import type { PaginatedEnvelope } from "@/types/api";
import type { Permission, PermissionsService } from "../types";

export const permissionsService: PermissionsService = {
  async list(params) {
    const response = await apiGet<PaginatedEnvelope<Permission>>("/v1/permissions", {
      params: {
        page: params.page ?? 1,
        per_page: params.pageSize ?? 100,
        search: params.search?.trim() || undefined,
        resource: params.resource || undefined,
      },
    });
    return toPaginated(response);
  },

  async all() {
    const first = await permissionsService.list({ page: 1, pageSize: 100 });
    if (first.pageCount <= 1) return first.items;

    const remaining = await Promise.all(
      Array.from({ length: first.pageCount - 1 }, (_, index) =>
        permissionsService.list({ page: index + 2, pageSize: 100 }),
      ),
    );
    return [...first.items, ...remaining.flatMap((page) => page.items)];
  },
};
