import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Home,
  ListChecks,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PriceBlock } from "@/components/cards/price-block";
import { PackageCard } from "@/components/cards/package-card";
import { ErrorState } from "@/components/common/states";
import { SampleNote } from "@/components/common/sample-note";
import { Skeleton } from "@/components/ui/skeleton";
import { useBookingDialog } from "@/features/booking/booking-context";
import { usePackage, usePackages } from "@/hooks/use-packages";
import { useTests } from "@/hooks/use-tests";

export function PackageDetail({ packageId }: { packageId: string }) {
  const { data: item, isPending, isError, refetch } = usePackage(packageId);
  const { data: allPackages } = usePackages();
  const { data: allTests } = useTests();
  const { openBooking } = useBookingDialog();

  if (isPending) {
    return (
      <div className="shell grid gap-8 py-12 lg:grid-cols-[1.5fr_1fr]">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-64 w-full rounded-3xl" />
        </div>
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    );
  }

  if (isError || !item) {
    return (
      <div className="shell py-20">
        <ErrorState
          title="Package not found"
          description="This sample catalogue does not contain that package."
          onRetry={() => void refetch()}
        />
        <div className="mt-6 flex justify-center">
          <Button asChild variant="outline">
            <Link to="/packages">
              <ArrowLeft aria-hidden />
              Back to packages
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const includedTests = (allTests ?? []).filter((test) => item.testIds.includes(test.id));
  const related = (allPackages ?? [])
    .filter((entry) => entry.id !== item.id && entry.audience === item.audience)
    .slice(0, 2);

  return (
    <div className="bg-background">
      <div className="paper-texture relative border-b border-line bg-paper">
        <div className="shell flex flex-col gap-4 py-12 sm:py-16">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[0.6875rem] text-muted-foreground"
          >
            <Link to="/" className="hover:text-primary">
              Home
            </Link>
            <span aria-hidden>/</span>
            <Link to="/packages" className="hover:text-primary">
              Packages
            </Link>
            <span aria-hidden>/</span>
            <span className="truncate text-ink">{item.name}</span>
          </nav>
          <div className="flex flex-wrap items-center gap-2">
            {item.highlights.map((highlight) => (
              <Badge key={highlight} variant="soft">
                {highlight}
              </Badge>
            ))}
          </div>
          <h1 className="display max-w-4xl text-[2.4rem] leading-[1] text-ink sm:text-[3.2rem]">
            {item.name}
          </h1>
          <p className="text-sm font-medium text-brand-500">{item.tagline}</p>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
            {item.description}
          </p>
        </div>
      </div>

      <div className="shell grid gap-10 py-10 lg:grid-cols-[1.55fr_0.95fr] lg:gap-12 lg:py-14">
        <div className="flex flex-col gap-8">
          <section aria-labelledby="included-heading" className="flex flex-col gap-4">
            <h2 id="included-heading" className="text-base font-semibold text-ink">
              What is inside
            </h2>
            <Accordion
              type="multiple"
              defaultValue={item.groups.map((group) => group.name)}
              className="rounded-3xl border border-border bg-card px-5"
            >
              {item.groups.map((group) => (
                <AccordionItem key={group.name} value={group.name}>
                  <AccordionTrigger>
                    <span className="flex items-center gap-2">
                      {group.name}
                      <span className="nums text-[0.6875rem] font-medium text-muted-foreground">
                        {group.markers.length} markers
                      </span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                      {group.markers.map((marker) => (
                        <li key={marker} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-mint-500" aria-hidden />
                          {marker}
                        </li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
            <SampleNote>
              Marker lists are illustrative. A final package would be reviewed and published by the
              Sonoscan clinical team.
            </SampleNote>
          </section>

          <section aria-labelledby="tests-included-heading" className="flex flex-col gap-4">
            <h2 id="tests-included-heading" className="text-base font-semibold text-ink">
              Individual tests in this package
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {includedTests.map((test) => (
                <Link
                  key={test.id}
                  to="/tests/$testId"
                  params={{ testId: test.slug }}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 transition-colors hover:border-brand-200 hover:bg-brand-25"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[0.8125rem] font-semibold text-ink">{test.name}</p>
                    <p className="text-[0.6875rem] text-muted-foreground">
                      {test.parameters} parameters · {test.sampleType}
                    </p>
                  </div>
                  <span className="text-[0.6875rem] font-semibold text-brand-500 group-hover:underline">
                    View
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card p-6">
            <h2 className="text-base font-semibold text-ink">How a package works</h2>
            <ol className="mt-4 grid gap-4 sm:grid-cols-3">
              {[
                { title: "One collection", text: "A single sample visit covers every panel inside." },
                { title: "One report", text: "Results are grouped by panel, not scattered." },
                { title: "One review", text: "Share the structured report with your clinician." },
              ].map((step, index) => (
                <li key={step.title} className="flex flex-col gap-1.5">
                  <span className="nums text-[0.625rem] font-bold text-brand-300">0{index + 1}</span>
                  <h3 className="text-[0.8125rem] font-semibold text-ink">{step.title}</h3>
                  <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">{step.text}</p>
                </li>
              ))}
            </ol>
          </section>

          {related.length > 0 ? (
            <section className="flex flex-col gap-4">
              <h2 className="text-base font-semibold text-ink">Other sample packages</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {related.map((entry) => (
                  <PackageCard key={entry.id} item={entry} />
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="lg:sticky lg:top-32 lg:self-start">
          <div className="flex flex-col gap-5 rounded-3xl border border-border bg-card p-6 shadow-card">
            <div className="flex items-center justify-between">
              <span className="text-[0.6875rem] font-bold tracking-[0.1em] text-muted-foreground uppercase">
                Sample package price
              </span>
              <Badge variant="outline">Prototype</Badge>
            </div>

            <PriceBlock price={item.price} originalPrice={item.originalPrice} size="lg" />

            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-surface p-4">
              <div>
                <p className="flex items-center gap-1.5 text-[0.625rem] font-bold tracking-[0.08em] text-muted-foreground uppercase">
                  <ListChecks className="size-3" aria-hidden />
                  Included
                </p>
                <p className="nums mt-1 text-sm font-semibold text-ink">{item.parameters} parameters</p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-[0.625rem] font-bold tracking-[0.08em] text-muted-foreground uppercase">
                  <Clock3 className="size-3" aria-hidden />
                  Sample report
                </p>
                <p className="mt-1 text-sm font-semibold text-ink">~{item.reportHours} hrs</p>
              </div>
            </div>

            <Button
              type="button"
              size="lg"
              onClick={() =>
                openBooking({
                  name: item.name,
                  meta: `${item.parameters} parameters · sample price`,
                })
              }
            >
              <CalendarDays aria-hidden />
              Book this package
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/home-collection">
                <Home aria-hidden />
                Book home collection
              </Link>
            </Button>

            <Separator />
            <SampleNote>
              Sample price and contents. Nothing is charged and no appointment is created.
            </SampleNote>
          </div>
        </aside>
      </div>
    </div>
  );
}
