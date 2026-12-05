import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import {
  fetchPopularTests,
  fetchTestBySlug,
  fetchTestCategorySummary,
  fetchTests,
  fetchTestsByCondition,
  type TestFilters,
} from "@/services/tests.service";

export function useTests(filters: TestFilters = {}) {
  return useQuery({
    queryKey: queryKeys.tests.list(filters),
    queryFn: () => fetchTests(filters),
  });
}

export function usePopularTests() {
  return useQuery({
    queryKey: queryKeys.tests.popular,
    queryFn: fetchPopularTests,
  });
}

export function useTestCategorySummary() {
  return useQuery({
    queryKey: queryKeys.tests.categories,
    queryFn: fetchTestCategorySummary,
    staleTime: 10 * 60_000,
  });
}

export function useTest(slug: string) {
  return useQuery({
    queryKey: queryKeys.tests.detail(slug),
    queryFn: () => fetchTestBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function useTestsByCondition(conditionId: string) {
  return useQuery({
    queryKey: queryKeys.tests.byCondition(conditionId),
    queryFn: () => fetchTestsByCondition(conditionId),
    enabled: Boolean(conditionId),
  });
}
