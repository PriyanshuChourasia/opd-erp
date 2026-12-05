import * as React from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Filter, Search, SlidersHorizontal, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TestCard } from "@/components/cards/test-card";
import { EmptyState, ErrorState } from "@/components/common/states";
import { Field } from "@/components/common/field";
import { PageHeader } from "@/components/common/page-header";
import { SampleNote } from "@/components/common/sample-note";
import { Skeleton } from "@/components/ui/skeleton";
import { TEST_CATEGORIES } from "@/data/tests";
import { useConditions } from "@/hooks/use-conditions";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useTestCategorySummary, useTests } from "@/hooks/use-tests";
import { cn } from "@/lib/utils";
import type { PriceRangeId, TestFilters } from "@/services/tests.service";
import type { TestCategoryId } from "@/types/catalog";

const PAGE_SIZE = 6;

const PRICE_RANGES: { id: PriceRangeId; label: string }[] = [
  { id: "any", label: "Any price" },
  { id: "under-500", label: "Under ₹500" },
  { id: "500-1000", label: "₹500 – ₹1,000" },
  { id: "above-1000", label: "Above ₹1,000" },
];

interface TestsCatalogueProps {
  initialQuery?: string;
  initialCategory?: string;
  initialCondition?: string;
  initialPrice?: string;
}

function isCategory(value: string | undefined): value is TestCategoryId {
  return TEST_CATEGORIES.some((category) => category.id === value);
}

function isPriceRange(value: string | undefined): value is PriceRangeId {
  return PRICE_RANGES.some((range) => range.id === value);
}

export function TestsCatalogue({
  initialQuery,
  initialCategory,
  initialCondition,
  initialPrice,
}: TestsCatalogueProps) {
  const [query, setQuery] = React.useState(initialQuery ?? "");
  const [category, setCategory] = React.useState<TestCategoryId | "all">(
    isCategory(initialCategory) ? initialCategory : "all",
  );
  const [condition, setCondition] = React.useState(initialCondition ?? "all");
  const [price, setPrice] = React.useState<PriceRangeId>(
    isPriceRange(initialPrice) ? initialPrice : "any",
  );
  const [visibleCount, setVisibleCount] = React.useState(PAGE_SIZE);

  // Deep links (`/tests?q=…&category=…`) seed the filters; local edits don't loop.
  React.useEffect(() => {
    setQuery(initialQuery ?? "");
    setCategory(isCategory(initialCategory) ? initialCategory : "all");
    setCondition(initialCondition ?? "all");
    setPrice(isPriceRange(initialPrice) ? initialPrice : "any");
  }, [initialQuery, initialCategory, initialCondition, initialPrice]);

  const debouncedQuery = useDebouncedValue(query, 250);

  const filters: TestFilters = {
    query: debouncedQuery,
    category,
    condition: condition === "all" ? undefined : condition,
    price,
  };

  React.useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [debouncedQuery, category, condition, price]);

  const { data, isPending, isError, refetch } = useTests(filters);
  const { data: categories } = useTestCategorySummary();
  const { data: conditions } = useConditions();

  const tests = data ?? [];
  const visibleTests = tests.slice(0, visibleCount);
  const activeFilterCount =
    (query.trim() ? 1 : 0) +
    (category !== "all" ? 1 : 0) +
    (condition !== "all" ? 1 : 0) +
    (price !== "any" ? 1 : 0);
  const hasFilters = activeFilterCount > 0;

  const clearFilters = () => {
    setQuery("");
    setCategory("all");
    setCondition("all");
    setPrice("any");
  };

  const popularCategories = (categories ?? []).filter((item) => item.count > 0);

  return (
    <>
      <PageHeader
        breadcrumb={
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[0.6875rem] text-muted-foreground"
          >
            <Link to="/" className="transition-colors hover:text-primary">
              Home
            </Link>
            <ChevronRight className="size-3" aria-hidden />
            <span aria-current="page" className="font-semibold text-ink">
              Tests
            </span>
          </nav>
        }
        eyebrow="Test catalogue"
        title={
          <>
            Find the right <span className="text-brand-500 italic">diagnostic test</span>.
          </>
        }
        description="Search the sample catalogue by panel, marker or health condition. Parameter lists, sample type, preparation notes and turnaround are visible before you book."
      >
        <div className="relative max-w-xl">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tests, e.g. CBC, HbA1c, thyroid, ferritin"
            aria-label="Search the test catalogue"
            className="h-12 bg-white pr-11 pl-11 text-[0.9375rem] shadow-card"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-brand-100 hover:text-primary"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          ) : null}
        </div>
      </PageHeader>

      <section className="section">
        <div className="shell flex flex-col gap-6">
          <div className="flex flex-col gap-5 rounded-3xl border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-[0.6875rem] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                <SlidersHorizontal className="size-3.5" aria-hidden />
                Filters
                {activeFilterCount > 0 ? (
                  <span className="nums grid size-5 place-items-center rounded-full bg-primary text-[0.625rem] text-primary-foreground">
                    {activeFilterCount}
                  </span>
                ) : null}
              </p>
              {hasFilters ? (
                <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field id="filter-category" label="Test category">
                <Select
                  value={category}
                  onValueChange={(value) =>
                    setCategory(isCategory(value) ? value : "all")
                  }
                >
                  <SelectTrigger id="filter-category" className="bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All categories</SelectItem>
                    {TEST_CATEGORIES.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field id="filter-condition" label="Health condition">
                <Select value={condition} onValueChange={setCondition}>
                  <SelectTrigger id="filter-condition" className="bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any condition</SelectItem>
                    {conditions?.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field id="filter-price" label="Price range (sample)">
                <Select
                  value={price}
                  onValueChange={(value) =>
                    setPrice(isPriceRange(value) ? value : "any")
                  }
                >
                  <SelectTrigger id="filter-price" className="bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRICE_RANGES.map((range) => (
                      <SelectItem key={range.id} value={range.id}>
                        {range.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            {popularCategories.length > 0 ? (
              <div className="flex flex-col gap-2.5 border-t border-border pt-4">
                <p className="flex items-center gap-1.5 text-[0.6875rem] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                  <Filter className="size-3" aria-hidden />
                  Popular test categories
                </p>
                <div className="flex flex-wrap gap-2">
                  {popularCategories.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setCategory(category === item.id ? "all" : item.id)
                      }
                      aria-pressed={category === item.id}
                      className={cn(
                        "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.6875rem] font-semibold transition-colors",
                        category === item.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-white text-muted-foreground hover:border-brand-300 hover:text-primary",
                      )}
                    >
                      {item.name}
                      <span
                        className={cn(
                          "nums rounded-full px-1.5 py-0.5 text-[0.5625rem]",
                          category === item.id
                            ? "bg-white/15 text-white"
                            : "bg-surface text-brand-500",
                        )}
                      >
                        {item.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold text-muted-foreground" aria-live="polite">
              {isPending
                ? "Loading sample tests…"
                : `Showing ${visibleTests.length} of ${tests.length} sample ${
                    tests.length === 1 ? "test" : "tests"
                  }`}
            </p>
            {hasFilters ? (
              <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
                <X aria-hidden />
                Reset {activeFilterCount} {activeFilterCount === 1 ? "filter" : "filters"}
              </Button>
            ) : null}
          </div>

          {isPending ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: PAGE_SIZE }).map((_, index) => (
                <Skeleton key={index} className="h-96 rounded-3xl" />
              ))}
            </div>
          ) : isError ? (
            <ErrorState
              description="The sample test catalogue could not be loaded."
              onRetry={() => void refetch()}
            />
          ) : tests.length === 0 ? (
            <EmptyState
              title="No tests match those filters"
              description="Try a different panel name, a marker such as “ferritin”, or clear the condition and price filters."
              action={
                <Button type="button" variant="outline" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visibleTests.map((test) => (
                  <TestCard key={test.id} test={test} />
                ))}
              </div>

              {visibleTests.length < tests.length ? (
                <div className="flex flex-col items-center gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                  >
                    Load more tests
                  </Button>
                  <p className="text-[0.6875rem] text-muted-foreground">
                    {tests.length - visibleTests.length} more in this sample result set
                  </p>
                </div>
              ) : null}
            </>
          )}

          <SampleNote>
            Sample catalogue only. Test names are real diagnostic panels; prices, parameter counts,
            preparation notes and report windows are placeholders, not Sonoscan service commitments.
          </SampleNote>
        </div>
      </section>
    </>
  );
}
