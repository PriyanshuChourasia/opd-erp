import * as React from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PackageCard } from "@/components/cards/package-card";
import { CardGridSkeleton, EmptyState, ErrorState } from "@/components/common/states";
import { Reveal } from "@/components/common/reveal";
import { SampleNote } from "@/components/common/sample-note";
import { SectionHeading } from "@/components/common/section-heading";
import { usePackages } from "@/hooks/use-packages";
import { cn } from "@/lib/utils";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "men", label: "For men" },
  { id: "women", label: "For women" },
  { id: "senior", label: "Senior care" },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

export function HealthPackagesSection() {
  const [filter, setFilter] = React.useState<FilterId>("all");
  const { data, isPending, isError, refetch } = usePackages();

  const packages = React.useMemo(() => {
    if (!data) return [];
    if (filter === "all") {
      return [...data].sort((a, b) => Number(b.popular) - Number(a.popular)).slice(0, 4);
    }
    return data.filter((item) => item.category === filter).slice(0, 4);
  }, [data, filter]);

  return (
    <section className="section bg-paper-deep/55" aria-labelledby="packages-heading">
      <div className="shell flex flex-col gap-9">
        <SectionHeading
          index="05"
          eyebrow="Health packages"
          title={
            <span id="packages-heading">
              A check-up built for the <span className="text-clay italic">moment</span> you are in.
            </span>
          }
          description="Curated panels that group the tests most often reviewed together — so the report reads as a whole picture, not a pile of numbers."
          actions={
            <Button asChild variant="outline" size="sm" className="bg-transparent">
              <Link to="/packages">
                All packages
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
          <div role="tablist" aria-label="Filter packages by audience" className="flex flex-wrap items-center gap-1">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={filter === item.id}
                onClick={() => setFilter(item.id)}
                className={cn(
                  "rounded-full px-4 py-2 text-[0.75rem] font-semibold transition-colors",
                  filter === item.id
                    ? "bg-brand-950 text-white"
                    : "text-muted-foreground hover:bg-card hover:text-ink",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          <span className="nums text-[0.6875rem] tracking-wide text-muted-foreground uppercase">
            {packages.length} sample {packages.length === 1 ? "package" : "packages"}
          </span>
        </div>

        {isPending ? (
          <CardGridSkeleton />
        ) : isError ? (
          <ErrorState description="The sample package catalogue could not be loaded." onRetry={() => void refetch()} />
        ) : packages.length === 0 ? (
          <EmptyState
            title="No sample packages in this group yet"
            description="Try another audience filter, or browse the full sample catalogue."
            action={
              <Button asChild variant="outline" size="sm">
                <Link to="/packages">Browse all packages</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {packages.map((item, index) => (
              <Reveal key={item.id} delay={index * 60}>
                <PackageCard item={item} featured={filter === "all" && index === 0} />
              </Reveal>
            ))}
          </div>
        )}

        <SampleNote>
          Package contents, parameter counts, prices and report windows are sample data for this
          prototype.
        </SampleNote>
      </div>
    </section>
  );
}
