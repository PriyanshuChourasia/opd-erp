import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import { permissionsService } from "./api/permissions.service";
import type { PermissionListParams } from "./types";

export function usePermissionRegistry(params: PermissionListParams = {}) {
  return useQuery({
    queryKey: queryKeys.permissions.list(params),
    queryFn: () => permissionsService.list(params),
    placeholderData: (previous) => previous,
  });
}

export function useAllPermissions() {
  return useQuery({
    queryKey: queryKeys.permissions.registry,
    queryFn: () => permissionsService.all(),
    staleTime: 5 * 60 * 1000,
  });
}
