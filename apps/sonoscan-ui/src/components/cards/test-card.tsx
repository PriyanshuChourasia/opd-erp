import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock3, FlaskConical } from "lucide-react";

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
    <article className="group flex h-full flex-col rounded-3xl border border-line bg-card p-5 transition-[border-color,box-shadow,transform] duration-500 hover:-translate-y-1 hover:border-clay/35 hover:shadow-card sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <span className="eyebrow text-[0.5625rem] text-clay">{categoryName(test)}</span>
        <span className="flex items-center gap-1 text-[0.5625rem] tracking-[0.08em] text-muted-foreground/80 uppercase">
          <FlaskConical className="size-3" aria-hidden />
          {test.sampleType.split(" ")[0]}
        </span>
      </div>

      <h3 className="display mt-4 text-[1.35rem] leading-[1.1] text-ink">
        <Link
          to="/tests/$testId"
          params={{ testId: test.slug }}
          className="rounded-sm outline-none transition-colors hover:text-clay focus-visible:ring-3 focus-visible:ring-ring/25"
        >
          {test.name}
        </Link>
      </h3>
      <p className="mt-1.5 line-clamp-2 text-[0.75rem] leading-relaxed text-muted-foreground">
        {test.tagline}
      </p>

      <dl className="mt-5 grid grid-cols-2 gap-3 border-y border-line/80 py-3.5">
        <div>
          <dt className="text-[0.5625rem] font-semibold tracking-[0.1em] text-muted-foreground/70 uppercase">
            Parameters
          </dt>
          <dd className="nums mt-0.5 text-sm font-semibold text-ink">{test.parameters}</dd>
        </div>
        <div>
          <dt className="text-[0.5625rem] font-semibold tracking-[0.1em] text-muted-foreground/70 uppercase">
            Report
          </dt>
          <dd className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-ink">
            <Clock3 className="size-3.5 text-brand-400" aria-hidden />~{test.reportHours} hrs
          </dd>
        </div>
      </dl>

      <p className="mt-3 line-clamp-2 text-[0.625rem] leading-relaxed text-muted-foreground">
        <span className="font-semibold text-ink-soft">Preparation:</span> {test.preparation}
      </p>

      <div className="mt-auto pt-5">
        <div className="flex items-end justify-between gap-2">
          <PriceBlock price={test.price} originalPrice={test.originalPrice} />
          <span className="text-[0.5625rem] font-semibold tracking-[0.1em] text-clay uppercase">
            Sample
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button asChild variant="outline" size="sm" className="bg-transparent">
            <Link to="/tests/$testId" params={{ testId: test.slug }}>
              Details
              <ArrowUpRight aria-hidden />
            </Link>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() =>
              openBooking({
                name: test.name,
                meta: `${test.parameters} parameters · sample price`,
              })
            }
          >
            Book
          </Button>
        </div>
      </div>
    </article>
  );
}
