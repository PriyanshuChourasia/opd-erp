import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Bone,
  Brain,
  Droplets,
  Ear,
  HeartPulse,
  Stethoscope,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { DEPARTMENTS } from "@/data/hospital";

const ICONS = {
  "general-medicine": Stethoscope,
  "critical-care": HeartPulse,
  orthopaedics: Bone,
  ent: Ear,
  neurosurgery: Brain,
  dialysis: Droplets,
} as const;

export function SpecialitiesSection() {
  const core = DEPARTMENTS.filter((department) => department.group === "core");

  return (
    <section className="section bg-paper-deep/55" aria-labelledby="specialities-heading">
      <div className="shell flex flex-col gap-10">
        <SectionHeading
          index="02"
          eyebrow="Specialities"
          title={
            <span id="specialities-heading">
              Consultant-led care, <span className="text-clay italic">close</span> to home.
            </span>
          }
          description="Six core specialities anchor Sonoscan Hospital, supported by a wider consultant panel across medicine, surgery, paediatrics, chest medicine, dental and vascular care."
          actions={
            <Button asChild variant="outline" size="sm" className="bg-transparent">
              <Link to="/specialities">
                All specialities
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          }
        />

        <div className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
          {core.map((department, index) => {
            const Icon = ICONS[department.id as keyof typeof ICONS] ?? Stethoscope;
            return (
              <Reveal key={department.id} delay={index * 55}>
                <Link
                  to="/specialities"
                  hash={department.id}
                  className="group relative flex h-full min-h-[15rem] flex-col bg-card p-6 transition-colors duration-500 outline-none hover:bg-brand-950 focus-visible:ring-3 focus-visible:ring-ring/25 sm:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid size-11 place-items-center rounded-full border border-line bg-paper text-brand-600 transition-colors duration-500 group-hover:border-white/15 group-hover:bg-white/5 group-hover:text-mint-200">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="text-[0.5625rem] font-bold tracking-[0.14em] text-clay uppercase group-hover:text-clay-soft">
                      Since {department.since}
                    </span>
                  </div>

                  <h3 className="display mt-7 text-[1.65rem] leading-tight text-ink transition-colors duration-500 group-hover:text-white">
                    {department.name}
                  </h3>
                  <p className="mt-2 text-[0.78125rem] leading-relaxed text-muted-foreground transition-colors duration-500 group-hover:text-brand-100/65">
                    {department.summary}
                  </p>

                  <span className="mt-auto flex items-center gap-1.5 pt-6 text-[0.625rem] font-bold tracking-[0.14em] text-ink-soft uppercase transition-colors duration-500 group-hover:text-mint-200">
                    Explore
                    <ArrowUpRight
                      className="size-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden
                    />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
