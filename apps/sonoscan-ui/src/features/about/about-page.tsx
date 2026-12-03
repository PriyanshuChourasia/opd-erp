import { Link } from "@tanstack/react-router";
import { ArrowRight, Compass, HandHeart, Microscope, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/page-header";
import { SampleNote } from "@/components/common/sample-note";
import { SectionHeading } from "@/components/common/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { useNetworkStats } from "@/hooks/use-centres";

const PRINCIPLES = [
  {
    icon: Compass,
    title: "Clarity over volume",
    text: "A report should read like a sentence, not a spreadsheet. Panels are grouped so the whole picture stays visible.",
  },
  {
    icon: ShieldCheck,
    title: "Quality, documented",
    text: "Collection, labelling and reporting steps are designed to be traceable end to end.",
  },
  {
    icon: HandHeart,
    title: "People before process",
    text: "Home or centre, the experience is designed around the person giving the sample.",
  },
  {
    icon: Microscope,
    title: "Science, respected",
    text: "Every test in the catalogue is a recognised diagnostic panel, described without over-claiming.",
  },
];

export function AboutPage() {
  const { data: stats, isPending } = useNetworkStats();

  return (
    <>
      <PageHeader
        eyebrow="About Sonoscan"
        title={
          <>
            Diagnostics, with the <span className="text-brand-500 italic">patient</span> in the room.
          </>
        }
        description="Sonoscan is a diagnostic healthcare platform in design: blood tests, full-body health packages, home sample collection and digital reports in one calm place."
      />

      <section className="section">
        <div className="shell grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div className="flex flex-col gap-5">
            <span className="eyebrow text-brand-500">Why we exist</span>
            <h2 className="display text-[1.75rem] leading-[1.08] text-ink sm:text-[2.25rem]">
              A diagnostic result should reduce worry, not add to it.
            </h2>
            <div className="flex flex-col gap-4 text-sm leading-relaxed text-muted-foreground">
              <p>
                Most people meet diagnostics at a stressful moment. A form is hard to read, a price is
                unclear, a report arrives as a wall of numbers with no context. Sonoscan is being
                designed to remove that friction from the first search to the final report.
              </p>
              <p>
                That means a catalogue that explains what each panel measures, packages that group
                panels the way clinicians actually review them, and reports that keep the structure
                intact instead of flattening it.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <Badge variant="soft">Patient-first design</Badge>
              <Badge variant="soft">Clinical accuracy</Badge>
              <Badge variant="soft">Accessible by default</Badge>
            </div>
            <SampleNote>
              This page describes a product concept. It is not a registered business, and no
              accreditation, certification or laboratory statistic has been supplied.
            </SampleNote>
          </div>

          <div className="relative overflow-hidden rounded-[2rem] border border-border">
            <img
              src="/images/laboratory.jpg"
              alt="A modern clinical laboratory bench with an analyser and sample racks in soft daylight"
              className="h-full w-full object-cover"
              loading="lazy"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-brand-950/45 via-transparent to-transparent"
            />
            <div className="absolute bottom-4 left-4 rounded-2xl border border-white/60 bg-white/90 px-4 py-3 backdrop-blur-sm">
              <p className="text-[0.6875rem] font-semibold text-ink">Illustrative laboratory image</p>
              <p className="text-[0.625rem] text-muted-foreground">Not a Sonoscan facility</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-surface">
        <div className="shell flex flex-col gap-8">
          <SectionHeading
            eyebrow="Our approach"
            title={
              <>
                Four principles, held to <span className="text-brand-500 italic">every</span> time.
              </>
            }
            description="These are design commitments for the Sonoscan experience — not clinical claims."
          />
          <ul className="grid gap-4 sm:grid-cols-2">
            {PRINCIPLES.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="flex gap-4 rounded-3xl border border-border bg-card p-6"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-25 text-brand-500 ring-1 ring-brand-100">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-ink">{title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="network-heading">
        <div className="shell flex flex-col gap-8">
          <SectionHeading
            eyebrow="Sample network"
            title={<span id="network-heading">Figures for layout only</span>}
            description="No verified Sonoscan network figures exist yet. The numbers below are placeholders so the layout can be reviewed."
          />
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {isPending
              ? Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-32 rounded-3xl" />
                ))
              : stats?.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-3xl border border-border bg-card p-6"
                  >
                    <dd className="nums display text-3xl leading-none text-brand-600">
                      {stat.value}
                    </dd>
                    <dt className="mt-2 text-sm font-semibold text-ink">{stat.label}</dt>
                    <p className="mt-1 text-xs text-muted-foreground">{stat.hint}</p>
                  </div>
                ))}
          </dl>
          <SampleNote>
            Sample figures. Nothing on this page should be quoted as a Sonoscan achievement.
          </SampleNote>
        </div>
      </section>

      <section className="pb-20">
        <div className="shell">
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-950 px-7 py-10 text-white sm:px-10">
            <div aria-hidden className="scan-rings absolute inset-0 opacity-60" />
            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="max-w-xl">
                <h2 className="display text-2xl leading-tight sm:text-3xl">
                  Questions are part of the process.
                </h2>
                <p className="mt-2 text-sm text-brand-100/75">
                  Support can help with a booking, a sample or a report. Nothing here replaces a
                  conversation with your clinician.
                </p>
              </div>
              <Button asChild variant="inverse" size="lg">
                <Link to="/contact">
                  Contact support
                  <ArrowRight aria-hidden />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
