import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { ConditionIcon } from "@/components/common/condition-icon";
import { ErrorState } from "@/components/common/states";
import { PageHeader } from "@/components/common/page-header";
import { SampleNote } from "@/components/common/sample-note";
import { Skeleton } from "@/components/ui/skeleton";
import { useConditions } from "@/hooks/use-conditions";

export function ConditionsCatalogue() {
  const { data, isPending, isError, refetch } = useConditions();

  return (
    <>
      <PageHeader
        eyebrow="Health conditions"
        title={
          <>
            Start with a concern, not a test <span className="text-brand-500 italic">name</span>.
          </>
        }
        description="Each hub groups the sample tests and packages clinicians most often review for that concern. This is general information, not a diagnosis or a care plan."
      >
        <p className="max-w-2xl rounded-2xl border border-brand-100 bg-white px-4 py-3 text-xs leading-relaxed text-muted-foreground">
          If you are unwell or unsure what to test, speak to a qualified clinician first. Nothing on
          this page replaces a consultation.
        </p>
      </PageHeader>

      <section className="section">
        <div className="shell flex flex-col gap-6">
          {isPending ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 9 }).map((_, index) => (
                <Skeleton key={index} className="h-40 rounded-3xl" />
              ))}
            </div>
          ) : isError ? (
            <ErrorState description="The sample condition catalogue could not be loaded." onRetry={() => void refetch()} />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data?.map((condition) => (
                <Link
                  key={condition.id}
                  to="/health-conditions/$conditionId"
                  params={{ conditionId: condition.slug }}
                  className="group flex flex-col gap-4 rounded-3xl border border-border bg-card p-6 transition-[border-color,box-shadow,transform] duration-300 outline-none hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card focus-visible:ring-3 focus-visible:ring-ring/25"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid size-11 place-items-center rounded-full border border-brand-100 bg-brand-25 text-brand-500 transition-colors group-hover:bg-primary group-hover:text-white">
                      <ConditionIcon name={condition.icon} className="size-5" />
                    </span>
                    <ArrowUpRight className="size-4 text-brand-200 transition-colors group-hover:text-brand-500" aria-hidden />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-ink">{condition.name}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {condition.summary}
                    </p>
                  </div>
                  <div className="mt-auto flex items-center justify-between border-t border-border pt-3 text-[0.6875rem]">
                    <span className="text-muted-foreground">
                      {condition.testIds.length} sample tests · {condition.packageIds.length} packages
                    </span>
                    <span className="font-semibold text-brand-500 group-hover:underline">Explore</span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <SampleNote>
            Condition guidance is general sample content written for this prototype and has not been
            clinically reviewed.
          </SampleNote>
        </div>
      </section>
    </>
  );
}
