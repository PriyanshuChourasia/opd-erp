import * as React from "react";
import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { PackageCard } from "@/components/cards/package-card";
import { EmptyState, ErrorState } from "@/components/common/states";
import { PageHeader } from "@/components/common/page-header";
import { SampleNote } from "@/components/common/sample-note";
import { Skeleton } from "@/components/ui/skeleton";
import { PACKAGE_CATEGORIES } from "@/data/packages";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { usePackages } from "@/hooks/use-packages";
import { cn } from "@/lib/utils";
import type { PackageCategoryId } from "@/types/catalog";

interface PackagesCatalogueProps {
  initialQuery?: string;
  initialCategory?: string;
}

export function PackagesCatalogue({ initialQuery, initialCategory }: PackagesCatalogueProps) {
  const [query, setQuery] = React.useState(initialQuery ?? "");
  const [category, setCategory] = React.useState<PackageCategoryId | "all">(
    PACKAGE_CATEGORIES.some((item) => item.id === initialCategory)
      ? (initialCategory as PackageCategoryId)
      : "all",
  );

  React.useEffect(() => {
    setQuery(initialQuery ?? "");
  }, [initialQuery]);

  const debouncedQuery = useDebouncedValue(query, 250);
  const { data, isPending, isError, refetch } = usePackages({
    query: debouncedQuery,
    category,
  });
  const packages = data ?? [];

  return (
    <>
      <PageHeader
        eyebrow="Health packages"
        title={
          <>
            Fewer decisions, <span className="text-brand-500 italic">better</span> questions.
          </>
        }
        description="Packages group the panels most often reviewed together. Every price and parameter count in this catalogue is sample data."
      >
        <div className="flex flex-col gap-4">
          <div className="relative max-w-xl">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search packages, e.g. women's wellness, diabetes"
              aria-label="Search health packages"
              className="h-12 bg-white pr-11 pl-11 shadow-card"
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

          <div className="flex flex-wrap items-center gap-2">
            {[{ id: "all" as const, name: "All packages" }, ...PACKAGE_CATEGORIES].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(item.id)}
                aria-pressed={category === item.id}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                  category === item.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-white text-muted-foreground hover:border-brand-300 hover:text-primary",
                )}
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>
      </PageHeader>

      <section className="section">
        <div className="shell flex flex-col gap-6">
          <p className="text-xs font-semibold text-muted-foreground">
            {isPending
              ? "Loading sample packages…"
              : `${packages.length} sample ${packages.length === 1 ? "package" : "packages"}`}
          </p>

          {isPending ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-96 rounded-3xl" />
              ))}
            </div>
          ) : isError ? (
            <ErrorState description="The sample package catalogue could not be loaded." onRetry={() => void refetch()} />
          ) : packages.length === 0 ? (
            <EmptyState
              title="No packages match those filters"
              description="Try a broader search or another audience filter."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((item, index) => (
                <PackageCard key={item.id} item={item} featured={index === 0} />
              ))}
            </div>
          )}

          <SampleNote>
            Package composition, discounts and report windows are illustrative. Actual packages will
            be defined with the Sonoscan clinical team.
          </SampleNote>
        </div>
      </section>
    </>
  );
}
