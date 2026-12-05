import type { TestFilters } from "@/services/tests.service";
import type { PackageFilters } from "@/services/packages.service";
import type { CentreFilters } from "@/services/centres.service";

/** One place for every cache key, so mutations can invalidate precisely. */
export const queryKeys = {
  tests: {
    all: ["tests"] as const,
    list: (filters: TestFilters) => ["tests", "list", filters] as const,
    popular: ["tests", "popular"] as const,
    categories: ["tests", "categories"] as const,
    detail: (slug: string) => ["tests", "detail", slug] as const,
    byCondition: (conditionId: string) =>
      ["tests", "condition", conditionId] as const,
  },
  packages: {
    all: ["packages"] as const,
    list: (filters: PackageFilters) => ["packages", "list", filters] as const,
    featured: ["packages", "featured"] as const,
    detail: (slug: string) => ["packages", "detail", slug] as const,
    byIds: (ids: string[]) => ["packages", "ids", ids.join(",")] as const,
    categories: ["packages", "categories"] as const,
  },
  conditions: {
    all: ["conditions"] as const,
    detail: (slug: string) => ["conditions", "detail", slug] as const,
  },
  centres: {
    all: ["centres"] as const,
    list: (filters: CentreFilters) => ["centres", "list", filters] as const,
    cities: ["centres", "cities"] as const,
    networkStats: ["centres", "network-stats"] as const,
  },
  editorial: {
    articles: ["editorial", "articles"] as const,
    testimonials: ["editorial", "testimonials"] as const,
  },
};
