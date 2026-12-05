import { useSuspenseQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import { dashboardService } from "./api/dashboard.service";
import { storageService } from "@/features/storage/api/storage.service";

export function useDashboard() {
  return useSuspenseQuery({
    queryKey: queryKeys.dashboard,
    queryFn: () => dashboardService.get(),
    staleTime: 30_000,
  });
}

export function useStorage() {
  return useSuspenseQuery({
    queryKey: queryKeys.storage,
    queryFn: () => storageService.get(),
    staleTime: 60_000,
  });
}
