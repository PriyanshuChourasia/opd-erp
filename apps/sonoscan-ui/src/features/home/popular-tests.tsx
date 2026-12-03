import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TestCard } from "@/components/cards/test-card";
import { CardGridSkeleton, ErrorState } from "@/components/common/states";
import { SampleNote } from "@/components/common/sample-note";
import { SectionHeading } from "@/components/common/section-heading";
import { usePopularTests } from "@/hooks/use-tests";

export function PopularTestsSection() {
  const { data, isPending, isError, refetch } = usePopularTests();
  const tests = data?.slice(0, 8) ?? [];

  return (
    <section className="section bg-surface" aria-labelledby="tests-heading">
      <div className="shell flex flex-col gap-8">
        <SectionHeading
          eyebrow="Most booked tests"
          title={
            <span id="tests-heading">
              The panels people ask for <span className="text-brand-500 italic">first</span>.
            </span>
          }
          description="Routine blood tests that answer common questions — with the parameter list visible before you book."
          actions={
            <Button asChild variant="outline" size="sm">
              <Link to="/tests">
                All tests
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          }
        />

        {isPending ? (
          <CardGridSkeleton count={8} />
        ) : isError ? (
          <ErrorState description="The sample test catalogue could not be loaded." onRetry={() => void refetch()} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tests.map((test) => (
              <TestCard key={test.id} test={test} />
            ))}
          </div>
        )}

        <SampleNote>
          Prices, parameter counts and report windows are sample data. Turnaround is not a service
          commitment in this prototype.
        </SampleNote>
      </div>
    </section>
  );
}
