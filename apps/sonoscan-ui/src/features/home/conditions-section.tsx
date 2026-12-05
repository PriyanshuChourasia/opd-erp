import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ConditionTile } from "@/components/cards/condition-tile";
import { ErrorState } from "@/components/common/states";
import { Reveal } from "@/components/common/reveal";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeading } from "@/components/common/section-heading";
import { useConditions } from "@/hooks/use-conditions";

export function ConditionsSection() {
  const { data, isPending, isError, refetch } = useConditions();

  return (
    <section className="section bg-paper-deep/55" aria-labelledby="conditions-heading">
      <div className="shell flex flex-col gap-9">
        <SectionHeading
          index="07"
          eyebrow="Browse by condition"
          title={
            <span id="conditions-heading">
              Start with what you are <span className="text-clay italic">feeling</span>.
            </span>
          }
          description="If you already know the concern, start here. Each hub groups the related sample tests and packages so the next conversation is easier to have."
          actions={
            <Button asChild variant="outline" size="sm" className="bg-transparent">
              <Link to="/health-conditions">
                All conditions
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          }
        />

        {isPending ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 12 }).map((_, index) => (
              <Skeleton key={index} className="h-[9.5rem] rounded-2xl" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {data?.map((condition, index) => (
              <Reveal key={condition.id} delay={index * 35}>
                <ConditionTile condition={condition} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
