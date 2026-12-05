import { fetchResource } from "@/lib/axios/resource";
import { POPULAR_TESTS, SAMPLE_TESTS, TEST_CATEGORIES } from "@/data/tests";
import type { DiagnosticTest, TestCategoryId } from "@/types/catalog";

export type PriceRangeId = "any" | "under-500" | "500-1000" | "above-1000";

export interface TestFilters {
  query?: string;
  category?: TestCategoryId | "all";
  /** Health-condition id, matched against the test's `conditionIds`. */
  condition?: string;
  price?: PriceRangeId;
}

export interface TestCategorySummary {
  id: TestCategoryId;
  name: string;
  count: number;
}

const PRICE_BOUNDS: Record<Exclude<PriceRangeId, "any">, { min: number; max: number }> = {
  "under-500": { min: 0, max: 499 },
  "500-1000": { min: 500, max: 1000 },
  "above-1000": { min: 1001, max: Number.POSITIVE_INFINITY },
};

function matchesQuery(test: DiagnosticTest, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;

  return [test.name, test.tagline, test.description, test.sampleType, ...test.markers]
    .join(" ")
    .toLowerCase()
    .includes(needle);
}

function matchesPrice(test: DiagnosticTest, price: PriceRangeId | undefined) {
  if (!price || price === "any") return true;
  const bounds = PRICE_BOUNDS[price];
  return test.price >= bounds.min && test.price <= bounds.max;
}

function applyFilters(filters: TestFilters) {
  return SAMPLE_TESTS.filter((test) => matchesQuery(test, filters.query ?? ""))
    .filter(
      (test) =>
        !filters.category || filters.category === "all" || test.category === filters.category,
    )
    .filter((test) => !filters.condition || test.conditionIds.includes(filters.condition))
    .filter((test) => matchesPrice(test, filters.price));
}

/** Client-side filter used to answer search suggestions without a round trip. */
export function suggestTests(query: string, limit = 6): DiagnosticTest[] {
  if (query.trim().length < 2) return [];
  return SAMPLE_TESTS.filter((test) => matchesQuery(test, query)).slice(0, limit);
}

export function fetchTests(filters: TestFilters = {}): Promise<DiagnosticTest[]> {
  return fetchResource<DiagnosticTest[]>("/tests", applyFilters(filters), {
    params: {
      q: filters.query,
      category: filters.category,
      condition: filters.condition,
      price: filters.price,
    },
  });
}

export function fetchPopularTests(): Promise<DiagnosticTest[]> {
  return fetchResource<DiagnosticTest[]>("/tests/popular", POPULAR_TESTS);
}

export function fetchTestCategorySummary(): Promise<TestCategorySummary[]> {
  const summary = TEST_CATEGORIES.map((category) => ({
    ...category,
    count: SAMPLE_TESTS.filter((test) => test.category === category.id).length,
  }));

  return fetchResource<TestCategorySummary[]>("/tests/categories", summary);
}

export function fetchTestBySlug(slug: string): Promise<DiagnosticTest> {
  const test = SAMPLE_TESTS.find((item) => item.slug === slug);
  if (!test) {
    return Promise.reject(new Error(`No sample test exists for "${slug}".`));
  }
  return fetchResource<DiagnosticTest>(`/tests/${slug}`, test);
}

export function fetchTestsByCondition(conditionId: string): Promise<DiagnosticTest[]> {
  return fetchResource<DiagnosticTest[]>(
    `/health-conditions/${conditionId}/tests`,
    SAMPLE_TESTS.filter((test) => test.conditionIds.includes(conditionId)),
  );
}
