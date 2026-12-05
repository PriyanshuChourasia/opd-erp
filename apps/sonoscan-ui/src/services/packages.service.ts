import { fetchResource } from "@/lib/axios/resource";
import {
  FEATURED_PACKAGES,
  PACKAGE_CATEGORIES,
  SAMPLE_PACKAGES,
} from "@/data/packages";
import type { HealthPackage, PackageCategory, PackageCategoryId } from "@/types/catalog";

export interface PackageFilters {
  query?: string;
  category?: PackageCategoryId | "all";
}

function matchesQuery(item: HealthPackage, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [item.name, item.tagline, item.description, ...item.groups.flatMap((g) => g.markers)]
    .join(" ")
    .toLowerCase()
    .includes(needle);
}

/** Synchronous local suggestions for the hero search dropdown. */
export function suggestPackages(query: string, limit = 4): HealthPackage[] {
  if (query.trim().length < 2) return [];
  return SAMPLE_PACKAGES.filter((item) => matchesQuery(item, query)).slice(0, limit);
}

export function fetchPackages(filters: PackageFilters = {}): Promise<HealthPackage[]> {
  const filtered = SAMPLE_PACKAGES.filter((item) =>
    matchesQuery(item, filters.query ?? ""),
  ).filter(
    (item) =>
      !filters.category || filters.category === "all" || item.category === filters.category,
  );

  return fetchResource<HealthPackage[]>("/packages", filtered, {
    params: { q: filters.query, category: filters.category },
  });
}

export function fetchPackageCategories(): Promise<PackageCategory[]> {
  return fetchResource<PackageCategory[]>("/packages/categories", PACKAGE_CATEGORIES);
}

export function fetchFeaturedPackages(): Promise<HealthPackage[]> {
  return fetchResource<HealthPackage[]>("/packages/featured", FEATURED_PACKAGES);
}

export function fetchPackageBySlug(slug: string): Promise<HealthPackage> {
  const item = SAMPLE_PACKAGES.find((entry) => entry.slug === slug);
  if (!item) {
    return Promise.reject(new Error(`No sample package exists for "${slug}".`));
  }
  return fetchResource<HealthPackage>(`/packages/${slug}`, item);
}

export function fetchPackagesByIds(ids: string[]): Promise<HealthPackage[]> {
  return fetchResource<HealthPackage[]>(
    "/packages",
    SAMPLE_PACKAGES.filter((item) => ids.includes(item.id)),
    { params: { ids: ids.join(",") } },
  );
}
