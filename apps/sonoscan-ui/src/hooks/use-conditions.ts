import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import {
  fetchConditionBySlug,
  fetchConditions,
} from "@/services/conditions.service";

export function useConditions() {
  return useQuery({
    queryKey: queryKeys.conditions.all,
    queryFn: fetchConditions,
    staleTime: 5 * 60_000,
  });
}

export function useCondition(slug: string) {
  return useQuery({
    queryKey: queryKeys.conditions.detail(slug),
    queryFn: () => fetchConditionBySlug(slug),
    enabled: Boolean(slug),
  });
}
