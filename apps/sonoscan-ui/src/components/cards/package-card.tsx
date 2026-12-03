import { Link } from "@tanstack/react-router";
import { Clock3, ListChecks } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PriceBlock } from "@/components/cards/price-block";
import { useBookingDialog } from "@/features/booking/booking-context";
import type { HealthPackage } from "@/types/catalog";

const AUDIENCE_LABEL: Record<HealthPackage["audience"], string> = {
  all: "For everyone",
  men: "For men",
  women: "For women",
};

export function PackageCard({
  item,
  featured = false,
}: {
  item: HealthPackage;
  featured?: boolean;
}) {
  const { openBooking } = useBookingDialog();

  return (
    <article
      className={
        featured
          ? "group flex h-full flex-col rounded-3xl border border-brand-100 bg-brand-25 p-5 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card"
          : "group flex h-full flex-col rounded-3xl border border-border bg-card p-5 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card"
      }
    >
      <div className="flex items-center justify-between gap-2">
        <Badge variant={featured ? "default" : "soft"}>{AUDIENCE_LABEL[item.audience]}</Badge>
        {featured ? <span className="text-[0.6875rem] font-semibold text-brand-500">Popular</span> : null}
      </div>

      <h3 className="mt-3 text-base leading-snug font-semibold text-ink">
        <Link
          to="/packages/$packageId"
          params={{ packageId: item.slug }}
          className="rounded-sm transition-colors outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/25"
        >
          {item.name}
        </Link>
      </h3>
      <p className="mt-1 text-xs font-medium text-brand-500">{item.tagline}</p>
      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
        {item.description}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {item.highlights.slice(0, 2).map((highlight) => (
          <span
            key={highlight}
            className="rounded-full border border-border bg-white/70 px-2.5 py-1 text-[0.6875rem] font-medium text-muted-foreground"
          >
            {highlight}
          </span>
        ))}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-border/70 pt-3">
        <div className="flex items-center gap-2">
          <ListChecks className="size-4 text-brand-400" aria-hidden />
          <div>
            <dt className="text-[0.625rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              Included
            </dt>
            <dd className="nums text-xs font-semibold text-ink">{item.parameters} parameters</dd>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Clock3 className="size-4 text-brand-400" aria-hidden />
          <div>
            <dt className="text-[0.625rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              Report
            </dt>
            <dd className="text-xs font-semibold text-ink">~{item.reportHours} hrs</dd>
          </div>
        </div>
      </dl>

      <div className="mt-auto pt-4">
        <PriceBlock price={item.price} originalPrice={item.originalPrice} />
        <div className="mt-3 flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="flex-1">
            <Link to="/packages/$packageId" params={{ packageId: item.slug }}>
              View details
            </Link>
          </Button>
          <Button
            type="button"
            size="sm"
            className="flex-1"
            onClick={() =>
              openBooking({
                name: item.name,
                meta: `${item.parameters} parameters · sample price`,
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
