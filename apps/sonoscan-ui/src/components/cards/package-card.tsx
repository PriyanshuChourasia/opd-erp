import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock3, ListChecks } from "lucide-react";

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
          ? "group relative flex h-full flex-col overflow-hidden rounded-3xl border border-brand-800 bg-brand-950 p-6 text-white shadow-card transition-[border-color,box-shadow,transform] duration-500 hover:-translate-y-1 hover:shadow-lift"
          : "group flex h-full flex-col rounded-3xl border border-line bg-card p-6 transition-[border-color,box-shadow,transform] duration-500 hover:-translate-y-1 hover:border-clay/35 hover:shadow-card"
      }
    >
      {featured ? (
        <div aria-hidden className="scan-rings pointer-events-none absolute inset-0 opacity-50" />
      ) : null}

      <div className="relative flex items-center justify-between gap-2">
        <span
          className={
            featured
              ? "text-[0.5625rem] font-bold tracking-[0.14em] text-clay-soft uppercase"
              : "eyebrow text-[0.5625rem] text-clay"
          }
        >
          {AUDIENCE_LABEL[item.audience]}
        </span>
        {featured ? (
          <span className="rounded-full border border-white/15 px-2.5 py-1 text-[0.5rem] font-bold tracking-[0.12em] text-brand-100 uppercase">
            Popular
          </span>
        ) : (
          <span className="text-[0.5625rem] font-semibold tracking-[0.1em] text-muted-foreground/70 uppercase">
            Sample
          </span>
        )}
      </div>

      <h3
        className={
          featured
            ? "display relative mt-4 text-[1.65rem] leading-[1.08] text-white"
            : "display mt-4 text-[1.5rem] leading-[1.1] text-ink"
        }
      >
        <Link
          to="/packages/$packageId"
          params={{ packageId: item.slug }}
          className={
            featured
              ? "rounded-sm outline-none transition-colors hover:text-mint-200 focus-visible:ring-3 focus-visible:ring-ring/25"
              : "rounded-sm outline-none transition-colors hover:text-clay focus-visible:ring-3 focus-visible:ring-ring/25"
          }
        >
          {item.name}
        </Link>
      </h3>
      <p
        className={
          featured
            ? "relative mt-1.5 text-[0.75rem] font-medium text-mint-200/85"
            : "mt-1.5 text-[0.75rem] font-medium text-clay"
        }
      >
        {item.tagline}
      </p>
      <p
        className={
          featured
            ? "relative mt-3 line-clamp-2 text-[0.75rem] leading-relaxed text-brand-100/60"
            : "mt-3 line-clamp-2 text-[0.75rem] leading-relaxed text-muted-foreground"
        }
      >
        {item.description}
      </p>

      <div className="relative mt-4 flex flex-wrap gap-1.5">
        {item.highlights.slice(0, 2).map((highlight) => (
          <span
            key={highlight}
            className={
              featured
                ? "rounded-full border border-white/12 px-2.5 py-1 text-[0.625rem] font-medium text-brand-100/75"
                : "rounded-full border border-line bg-paper px-2.5 py-1 text-[0.625rem] font-medium text-muted-foreground"
            }
          >
            {highlight}
          </span>
        ))}
      </div>

      <dl
        className={
          featured
            ? "relative mt-5 grid grid-cols-2 gap-2 border-t border-white/12 pt-4"
            : "mt-5 grid grid-cols-2 gap-2 border-t border-line/80 pt-4"
        }
      >
        <div className="flex items-center gap-2">
          <ListChecks className={featured ? "size-4 text-mint-300" : "size-4 text-brand-400"} aria-hidden />
          <div>
            <dt
              className={
                featured
                  ? "text-[0.5rem] font-semibold tracking-[0.1em] text-brand-100/50 uppercase"
                  : "text-[0.5rem] font-semibold tracking-[0.1em] text-muted-foreground/70 uppercase"
              }
            >
              Included
            </dt>
            <dd className={featured ? "nums text-xs font-semibold text-white" : "nums text-xs font-semibold text-ink"}>
              {item.parameters} parameters
            </dd>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Clock3 className={featured ? "size-4 text-mint-300" : "size-4 text-brand-400"} aria-hidden />
          <div>
            <dt
              className={
                featured
                  ? "text-[0.5rem] font-semibold tracking-[0.1em] text-brand-100/50 uppercase"
                  : "text-[0.5rem] font-semibold tracking-[0.1em] text-muted-foreground/70 uppercase"
              }
            >
              Report
            </dt>
            <dd className={featured ? "text-xs font-semibold text-white" : "text-xs font-semibold text-ink"}>
              ~{item.reportHours} hrs
            </dd>
          </div>
        </div>
      </dl>

      <div className="relative mt-auto pt-5">
        <div className={featured ? "[&_.text-ink]:text-white [&_.text-muted-foreground]:text-brand-100/50" : ""}>
          <PriceBlock price={item.price} originalPrice={item.originalPrice} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button
            asChild
            variant={featured ? "outline" : "outline"}
            size="sm"
            className={
              featured
                ? "border-white/20 bg-transparent text-white hover:border-white/40 hover:bg-white/10 hover:text-white"
                : "bg-transparent"
            }
          >
            <Link to="/packages/$packageId" params={{ packageId: item.slug }}>
              Details
              <ArrowUpRight aria-hidden />
            </Link>
          </Button>
          <Button
            type="button"
            size="sm"
            variant={featured ? "inverse" : "default"}
            onClick={() =>
              openBooking({
                name: item.name,
                meta: `${item.parameters} parameters · sample price`,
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
