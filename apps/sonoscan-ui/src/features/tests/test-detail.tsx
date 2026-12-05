import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  FlaskConical,
  Home,
  Info,
  ListChecks,
  ShieldCheck,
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
import { TestCard } from "@/components/cards/test-card";
import { ErrorState } from "@/components/common/states";
import { SampleNote } from "@/components/common/sample-note";
import { Skeleton } from "@/components/ui/skeleton";
import { TEST_CATEGORIES } from "@/data/tests";
import { useBookingDialog } from "@/features/booking/booking-context";
import { useTest, useTests } from "@/hooks/use-tests";

export function TestDetail({ testId }: { testId: string }) {
  const { data: test, isPending, isError, refetch } = useTest(testId);
  const { data: allTests } = useTests();
  const { openBooking } = useBookingDialog();

  if (isPending) {
    return (
      <div className="shell grid gap-8 py-12 lg:grid-cols-[1.5fr_1fr]">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-56 w-full rounded-3xl" />
        </div>
        <Skeleton className="h-80 w-full rounded-3xl" />
      </div>
    );
  }

  if (isError || !test) {
    return (
      <div className="shell py-20">
        <ErrorState
          title="Test not found"
          description="This sample catalogue does not contain that test. It may have been renamed in the prototype."
          onRetry={() => void refetch()}
        />
        <div className="mt-6 flex justify-center">
          <Button asChild variant="outline">
            <Link to="/tests">
              <ArrowLeft aria-hidden />
              Back to tests
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const category = TEST_CATEGORIES.find((item) => item.id === test.category)?.name ?? "Diagnostics";
  const related = (allTests ?? [])
    .filter((item) => item.id !== test.id && item.conditionIds.some((id) => test.conditionIds.includes(id)))
    .slice(0, 3);

  return (
    <div className="bg-background">
      <div className="paper-texture relative border-b border-line bg-paper">
        <div className="shell flex flex-col gap-4 py-12 sm:py-16">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[0.6875rem] text-muted-foreground">
            <Link to="/" className="hover:text-primary">
              Home
            </Link>
            <span aria-hidden>/</span>
            <Link to="/tests" className="hover:text-primary">
              Tests
            </Link>
            <span aria-hidden>/</span>
            <span className="truncate text-ink">{test.name}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="soft">{category}</Badge>
            <Badge variant="mint">Sample price</Badge>
            {test.homeCollection ? (
              <Badge variant="outline">
                <Home aria-hidden />
                Home collection
              </Badge>
            ) : null}
          </div>

          <h1 className="display max-w-4xl text-[2.4rem] leading-[1] text-ink sm:text-[3.2rem]">
            {test.name}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
            {test.description}
          </p>
        </div>
      </div>

      <div className="shell grid gap-10 py-10 lg:grid-cols-[1.55fr_0.95fr] lg:gap-12 lg:py-14">
        <div className="flex flex-col gap-8">
          <section aria-labelledby="markers-heading" className="flex flex-col gap-4">
            <h2 id="markers-heading" className="text-base font-semibold text-ink">
              What this panel measures
            </h2>
            <div className="rounded-3xl border border-border bg-card p-6">
              <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {test.markers.map((marker) => (
                  <li key={marker} className="flex items-start gap-2 text-sm text-ink-soft">
                    <ListChecks className="mt-0.5 size-4 shrink-0 text-brand-400" aria-hidden />
                    {marker}
                  </li>
                ))}
              </ul>
              <Separator className="my-5" />
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-[0.625rem] font-bold tracking-[0.1em] text-muted-foreground uppercase">
                    Parameters
                  </p>
                  <p className="nums mt-1 text-sm font-semibold text-ink">{test.parameters}</p>
                </div>
                <div>
                  <p className="text-[0.625rem] font-bold tracking-[0.1em] text-muted-foreground uppercase">
                    Sample
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink">{test.sampleType}</p>
                </div>
                <div>
                  <p className="text-[0.625rem] font-bold tracking-[0.1em] text-muted-foreground uppercase">
                    Sample report window
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-ink">
                    <Clock3 className="size-3.5 text-brand-400" aria-hidden />~{test.reportHours} hrs
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section aria-labelledby="preparation-heading" className="flex flex-col gap-4">
            <h2 id="preparation-heading" className="text-base font-semibold text-ink">
              Before the sample
            </h2>
            <div className="flex items-start gap-3 rounded-3xl border border-brand-100 bg-brand-25 p-5">
              <Info className="mt-0.5 size-4 shrink-0 text-brand-500" aria-hidden />
              <div>
                <p className="text-sm leading-relaxed text-ink-soft">{test.preparation}</p>
                <p className="mt-2 text-[0.6875rem] text-muted-foreground">
                  General preparation note for the prototype. Follow the instruction shared with your
                  booking, and ask your clinician about prescribed medication.
                </p>
              </div>
            </div>
          </section>

          <section aria-labelledby="faq-heading" className="flex flex-col gap-2">
            <h2 id="faq-heading" className="text-base font-semibold text-ink">
              Common questions
            </h2>
            <Accordion type="single" collapsible className="rounded-3xl border border-border bg-card px-5">
              {test.faqs.map((faq, index) => (
                <AccordionItem key={faq.question} value={`faq-${index}`}>
                  <AccordionTrigger>{faq.question}</AccordionTrigger>
                  <AccordionContent>{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          {related.length > 0 ? (
            <section aria-labelledby="related-heading" className="flex flex-col gap-4">
              <h2 id="related-heading" className="text-base font-semibold text-ink">
                Often reviewed together
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {related.map((item) => (
                  <TestCard key={item.id} test={item} />
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="lg:sticky lg:top-32 lg:self-start">
          <div className="flex flex-col gap-5 rounded-3xl border border-border bg-card p-6 shadow-card">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[0.6875rem] font-bold tracking-[0.1em] text-muted-foreground uppercase">
                <FlaskConical className="size-3.5" aria-hidden />
                Sample price
              </span>
              <Badge variant="outline">Prototype</Badge>
            </div>

            <PriceBlock price={test.price} originalPrice={test.originalPrice} size="lg" />

            <p className="text-xs leading-relaxed text-muted-foreground">
              Includes a digital report preview. Home collection and centre visit are both shown as
              available in this sample catalogue.
            </p>

            <Button
              type="button"
              size="lg"
              onClick={() =>
                openBooking({
                  name: test.name,
                  meta: `${test.parameters} parameters · sample price`,
                })
              }
            >
              <CalendarDays aria-hidden />
              Book this test
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/home-collection">
                <Home aria-hidden />
                Book home collection
              </Link>
            </Button>

            <Separator />

            <ul className="flex flex-col gap-2.5 text-xs text-muted-foreground">
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-brand-400" aria-hidden />
                Report structure preview available in this prototype
              </li>
              <li className="flex items-start gap-2">
                <Clock3 className="mt-0.5 size-3.5 shrink-0 text-brand-400" aria-hidden />~{" "}
                {test.reportHours}-hour sample report window
              </li>
              <li className="flex items-start gap-2">
                <Info className="mt-0.5 size-3.5 shrink-0 text-brand-400" aria-hidden />
                {test.preparation}
              </li>
            </ul>

            <SampleNote>
              Sample pricing and turnaround. Nothing is charged and no appointment is created.
            </SampleNote>
          </div>
        </aside>
      </div>
    </div>
  );
}
