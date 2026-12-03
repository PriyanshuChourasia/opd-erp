import { Link } from "@tanstack/react-router";
import { ArrowLeft, Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConditionIcon } from "@/components/common/condition-icon";
import { TestCard } from "@/components/cards/test-card";
import { PackageCard } from "@/components/cards/package-card";
import { ErrorState } from "@/components/common/states";
import { SampleNote } from "@/components/common/sample-note";
import { Skeleton } from "@/components/ui/skeleton";
import { useCondition } from "@/hooks/use-conditions";
import { usePackagesByIds } from "@/hooks/use-packages";
import { useTests } from "@/hooks/use-tests";

export function ConditionDetail({ conditionId }: { conditionId: string }) {
  const { data: condition, isPending, isError, refetch } = useCondition(conditionId);
  const { data: allTests } = useTests();
  const { data: packages } = usePackagesByIds(condition?.packageIds ?? []);

  if (isPending) {
    return (
      <div className="shell flex flex-col gap-6 py-12">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-16 w-2/3" />
        <Skeleton className="h-28 w-full rounded-3xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-80 rounded-3xl" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !condition) {
    return (
      <div className="shell py-20">
        <ErrorState
          title="Condition not found"
          description="That health-condition hub is not part of the sample catalogue."
          onRetry={() => void refetch()}
        />
        <div className="mt-6 flex justify-center">
          <Button asChild variant="outline">
            <Link to="/health-conditions">
              <ArrowLeft aria-hidden />
              All conditions
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const tests = (allTests ?? []).filter((test) => condition.testIds.includes(test.id));

  return (
    <>
      <header className="border-b border-border bg-surface">
        <div className="shell flex flex-col gap-5 py-10 sm:py-14">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[0.6875rem] text-muted-foreground"
          >
            <Link to="/" className="hover:text-primary">
              Home
            </Link>
            <span aria-hidden>/</span>
            <Link to="/health-conditions" className="hover:text-primary">
              Health conditions
            </Link>
            <span aria-hidden>/</span>
            <span className="text-ink">{condition.name}</span>
          </nav>

          <div className="flex items-start gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-brand-100 bg-white text-brand-500">
              <ConditionIcon name={condition.icon} className="size-6" />
            </span>
            <div className="flex flex-col gap-2">
              <h1 className="display text-[2rem] leading-[1.06] text-ink sm:text-[2.75rem]">
                {condition.name}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {condition.summary}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {condition.markers.map((marker) => (
                  <Badge key={marker} variant="soft">
                    {marker}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="shell flex flex-col gap-10">
          <div className="rounded-3xl border border-brand-100 bg-brand-25 p-6">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 size-4 shrink-0 text-brand-500" aria-hidden />
              <div className="flex flex-col gap-3">
                <h2 className="text-sm font-semibold text-ink">How this hub is meant to be read</h2>
                <ul className="flex flex-col gap-2 text-[0.8125rem] leading-relaxed text-muted-foreground">
                  {condition.guidance.map((line) => (
                    <li key={line} className="flex gap-2">
                      <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-brand-300" />
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow text-brand-500">Related tests</p>
                <h2 className="display mt-1 text-2xl text-ink">Sample panels to review</h2>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to="/tests">All tests</Link>
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {tests.map((test) => (
                <TestCard key={test.id} test={test} />
              ))}
            </div>
          </div>

          {packages && packages.length > 0 ? (
            <div className="flex flex-col gap-5">
              <div>
                <p className="eyebrow text-brand-500">Related packages</p>
                <h2 className="display mt-1 text-2xl text-ink">Bundled sample reviews</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {packages.map((item) => (
                  <PackageCard key={item.id} item={item} />
                ))}
              </div>
            </div>
          ) : null}

          <SampleNote>
            This page is general information. It is not a diagnosis, a treatment plan or a substitute
            for a consultation with a qualified clinician.
          </SampleNote>
        </div>
      </section>
    </>
  );
}
