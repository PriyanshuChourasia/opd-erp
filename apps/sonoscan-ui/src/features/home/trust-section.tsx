import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  FileText,
  Headset,
  Home,
  ShieldCheck,
  Stethoscope,
  Workflow,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SampleNote } from "@/components/common/sample-note";
import { SectionHeading } from "@/components/common/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { useNetworkStats } from "@/hooks/use-centres";

const REASONS = [
  {
    icon: ShieldCheck,
    title: "Quality-focused processes",
    description:
      "Collection, labelling and reporting steps are designed to be documented and traceable.",
  },
  {
    icon: Stethoscope,
    title: "Experienced professionals",
    description:
      "Sample collection and report review are designed around trained clinical teams.",
  },
  {
    icon: Home,
    title: "Convenient sample collection",
    description: "Choose a home visit or walk into a Sonoscan centre, whichever suits the day.",
  },
  {
    icon: FileText,
    title: "Digital report access",
    description: "Reports are designed to be read in one place, with the panel structure intact.",
  },
  {
    icon: Headset,
    title: "Patient support",
    description: "Help before booking and after the report — one number, one inbox.",
  },
  {
    icon: Workflow,
    title: "Reliable processes",
    description: "Booking status and sample progress are visible instead of guessed.",
  },
];

export function TrustSection() {
  const { data: stats, isPending } = useNetworkStats();

  return (
    <section className="section bg-surface" aria-labelledby="trust-heading">
      <div className="shell grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <div className="flex flex-col gap-8">
          <SectionHeading
            eyebrow="Why Sonoscan"
            title={
              <span id="trust-heading">
                Trust is built in the <span className="text-brand-500 italic">details</span>.
              </span>
            }
            description="From the first search to the final report, every step is designed to feel considered, legible and calm."
          />

          <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {REASONS.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex gap-3.5">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-white text-brand-500 ring-1 ring-brand-100">
                  <Icon className="size-4" aria-hidden />
                </span>
                <div>
                  <h3 className="text-[0.8125rem] font-semibold text-ink">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
                </div>
              </li>
            ))}
          </ul>

          <div>
            <Button asChild variant="ghost" size="sm" className="px-0">
              <Link to="/about">
                Read our approach
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <div className="rounded-3xl border border-brand-100 bg-white p-6 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[0.625rem] font-bold tracking-[0.14em] text-brand-400 uppercase">
                  Quality & accreditation
                </p>
                <h3 className="mt-2 text-base font-semibold text-ink">Verification details</h3>
              </div>
              <Badge variant="warn">Placeholder</Badge>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              No accreditation, certification or laboratory statistic has been supplied for Sonoscan.
              This panel is reserved for verified information — it intentionally makes no claim.
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-5">
              {isPending
                ? Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="flex flex-col gap-2">
                      <Skeleton className="size-9 rounded-full" />
                      <Skeleton className="h-5 w-16" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  ))
                : stats?.map((stat) => (
                    <div key={stat.label}>
                      <dd className="nums display text-2xl leading-none text-brand-600">
                        {stat.value}
                      </dd>
                      <dt className="mt-1 text-[0.75rem] font-semibold text-ink">{stat.label}</dt>
                      <p className="mt-0.5 text-[0.6875rem] text-muted-foreground">{stat.hint}</p>
                    </div>
                  ))}
            </dl>

            <SampleNote className="mt-5 border-t border-border pt-4">
              Network figures above are sample values for layout only.
            </SampleNote>
          </div>

          <div className="rounded-3xl bg-brand-900 p-6 text-brand-50">
            <p className="display text-lg leading-snug">
              “Clarity is not more data. It is the right data, explained well.”
            </p>
            <p className="mt-3 text-[0.6875rem] font-semibold tracking-[0.12em] text-brand-200 uppercase">
              Sonoscan design principle
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
