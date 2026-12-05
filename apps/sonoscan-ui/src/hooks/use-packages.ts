import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import {
  fetchFeaturedPackages,
  fetchPackageBySlug,
  fetchPackageCategories,
  fetchPackages,
  fetchPackagesByIds,
  type PackageFilters,
} from "@/services/packages.service";

export function usePackages(filters: PackageFilters = {}) {
  return useQuery({
    queryKey: queryKeys.packages.list(filters),
    queryFn: () => fetchPackages(filters),
  });
}

export function useFeaturedPackages() {
  return useQuery({
    queryKey: queryKeys.packages.featured,
    queryFn: fetchFeaturedPackages,
  });
}

export function usePackageCategories() {
  return useQuery({
    queryKey: queryKeys.packages.categories,
    queryFn: fetchPackageCategories,
    staleTime: 5 * 60_000,
  });
}

export function usePackage(slug: string) {
  return useQuery({
    queryKey: queryKeys.packages.detail(slug),
    queryFn: () => fetchPackageBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function usePackagesByIds(ids: string[]) {
  return useQuery({
    queryKey: queryKeys.packages.byIds(ids),
    queryFn: () => fetchPackagesByIds(ids),
    enabled: ids.length > 0,
  });
}
