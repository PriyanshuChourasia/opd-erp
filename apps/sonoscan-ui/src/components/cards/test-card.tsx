import { Link } from "@tanstack/react-router";
import { Clock3, FlaskConical, Info } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PriceBlock } from "@/components/cards/price-block";
import { useBookingDialog } from "@/features/booking/booking-context";
import { TEST_CATEGORIES } from "@/data/tests";
import type { DiagnosticTest } from "@/types/catalog";

function categoryName(test: DiagnosticTest) {
  return TEST_CATEGORIES.find((category) => category.id === test.category)?.name ?? "Diagnostics";
}

export function TestCard({ test }: { test: DiagnosticTest }) {
  const { openBooking } = useBookingDialog();

  return (
    <article className="group flex h-full flex-col rounded-3xl border border-border bg-card p-5 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card">
      <div className="flex items-center justify-between gap-3">
        <Badge variant="soft">{categoryName(test)}</Badge>
        <span className="flex items-center gap-1 text-[0.6875rem] font-medium text-muted-foreground">
          <FlaskConical className="size-3" aria-hidden />
          {test.sampleType.split(" ")[0]}
        </span>
      </div>

      <h3 className="mt-3 text-[0.9375rem] leading-snug font-semibold text-ink">
        <Link
          to="/tests/$testId"
          params={{ testId: test.slug }}
          className="rounded-sm transition-colors outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/25"
        >
          {test.name}
        </Link>
      </h3>
      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
        {test.tagline}
      </p>

      <p className="mt-2 flex items-start gap-1.5 text-[0.6875rem] leading-relaxed text-brand-600/90">
        <Info className="mt-0.5 size-3 shrink-0" aria-hidden />
        <span className="line-clamp-2">
          <span className="font-semibold">Preparation:</span> {test.preparation}
        </span>
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-surface px-3 py-2.5">
        <div>
          <dt className="text-[0.625rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            Parameters
          </dt>
          <dd className="nums mt-0.5 text-sm font-semibold text-ink">{test.parameters}</dd>
        </div>
        <div>
          <dt className="text-[0.625rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            Report
          </dt>
          <dd className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-ink">
            <Clock3 className="size-3.5 text-brand-400" aria-hidden />~{test.reportHours} hrs
          </dd>
        </div>
      </dl>

      <div className="mt-auto pt-4">
        <PriceBlock price={test.price} originalPrice={test.originalPrice} />
        <div className="mt-3 flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="flex-1">
            <Link to="/tests/$testId" params={{ testId: test.slug }}>
              Details
            </Link>
          </Button>
          <Button
            type="button"
            size="sm"
            className="flex-1"
            onClick={() =>
              openBooking({
                name: test.name,
                meta: `${test.parameters} parameters · sample price`,
              })
            }
          >
            Book now
          </Button>
        </div>
      </div>
    </article>
  );
}
