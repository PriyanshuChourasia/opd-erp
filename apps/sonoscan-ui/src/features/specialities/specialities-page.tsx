import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bone,
  Brain,
  Droplets,
  Ear,
  HeartPulse,
  ScanLine,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/page-header";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { DEPARTMENTS, INSURANCE_PARTNERS, TECHNOLOGY } from "@/data/hospital";

const ICONS = {
  "general-medicine": Stethoscope,
  "critical-care": HeartPulse,
  orthopaedics: Bone,
  ent: Ear,
  neurosurgery: Brain,
  dialysis: Droplets,
} as const;

export function SpecialitiesPage() {
  const core = DEPARTMENTS.filter((department) => department.group === "core");
  const consultant = DEPARTMENTS.filter((department) => department.group === "consultant");

  return (
    <>
      <PageHeader
        breadcrumb={
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[0.6875rem] text-muted-foreground">
            <Link to="/" className="transition-colors hover:text-clay">
              Home
            </Link>
            <span aria-hidden>/</span>
            <span className="font-semibold text-ink">Specialities</span>
          </nav>
        }
        eyebrow="Specialities"
        title={
          <>
            Care that goes <span className="text-clay italic">deeper</span> than a diagnosis.
          </>
        }
        description="Six core specialities anchor Sonoscan Hospital, supported by a wider consultant panel. Each service has grown from the same 1990 promise: quality healthcare at an affordable cost."
      />

      <section className="section">
        <div className="shell flex flex-col gap-10">
          <SectionHeading
            index="01"
            eyebrow="Core specialities"
            title="Six departments, one standard of care."
            description="The departments below are listed on the Sonoscan Hospital reference site. Inpatient admissions for neurosurgery, critical care and dialysis began in 2007; general medicine, general surgery, ENT and orthopaedics followed in 2018."
          />

          <div className="flex flex-col border-t border-line">
            {core.map((department, index) => {
              const Icon = ICONS[department.id as keyof typeof ICONS] ?? Stethoscope;
              return (
                <Reveal key={department.id} delay={index * 45}>
                  <article
                    id={department.id}
                    className="group grid scroll-mt-32 gap-5 border-b border-line py-8 transition-colors hover:bg-card sm:grid-cols-[3.5rem_1fr_9rem] sm:items-start sm:gap-8 sm:px-4"
                  >
                    <span className="index-mark nums text-sm">0{index + 1}</span>
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 place-items-center rounded-full border border-line bg-paper text-brand-600 transition-colors duration-500 group-hover:border-clay/30 group-hover:bg-clay group-hover:text-white">
                          <Icon className="size-4" aria-hidden />
                        </span>
                        <h3 className="display text-[1.8rem] leading-tight text-ink sm:text-[2.1rem]">
                          {department.name}
                        </h3>
                      </div>
                      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                        {department.summary}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                      <span className="rounded-full border border-line px-3 py-1 text-[0.5625rem] font-bold tracking-[0.1em] text-clay uppercase">
                        Since {department.since}
                      </span>
                      <Link
                        to="/contact"
                        className="flex items-center gap-1 text-[0.625rem] font-bold tracking-[0.12em] text-muted-foreground uppercase transition-colors hover:text-clay"
                      >
                        Enquire
                        <ArrowRight className="size-3" aria-hidden />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          <div className="grid gap-6 rounded-3xl border border-line bg-card p-6 sm:p-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div>
              <p className="eyebrow text-clay">Beyond the six</p>
              <h2 className="display mt-3 text-[1.9rem] leading-tight text-ink">
                A wider consultant panel.
              </h2>
              <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted-foreground">
                The published Sonoscan doctor panel also covers these specialities.
              </p>
            </div>
            <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
              {consultant.map((department) => (
                <div key={department.id} className="flex flex-col gap-1 bg-paper p-4">
                  <p className="text-[0.8125rem] font-semibold text-ink">{department.name}</p>
                  <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">
                    {department.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-brand-950 py-20 text-white lg:py-24">
        <div aria-hidden className="scan-rings pointer-events-none absolute inset-0 opacity-40" />
        <div className="shell relative flex flex-col gap-10">
          <SectionHeading
            index="02"
            eyebrow="Technology"
            title={
              <span className="text-white">
                The best care needs the <span className="text-mint-200 italic">best tools.</span>
              </span>
            }
            description="Sonoscan describes a 3 Tesla silent MRI, 128 slice CT, DR system X-rays and advanced pathology methods across its network."
          />

          <div className="grid gap-px overflow-hidden rounded-3xl border border-white/12 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {TECHNOLOGY.map((item, index) => (
              <Reveal key={item.title} delay={index * 60}>
                <article className="flex h-full flex-col gap-3 bg-brand-950/80 p-6">
                  <span className="flex items-center justify-between">
                    <ScanLine className="size-5 text-clay-soft" aria-hidden />
                    <span className="index-mark nums text-xs text-brand-200/50">0{index + 1}</span>
                  </span>
                  <h3 className="display mt-8 text-[1.35rem] leading-tight text-white">{item.title}</h3>
                  <p className="text-[0.75rem] leading-relaxed text-brand-100/60">{item.body}</p>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-[0.6875rem] tracking-[0.08em] text-brand-100/55 uppercase">
              <ShieldCheck className="size-3.5 text-clay" aria-hidden />
              Cashless PPN support with leading government insurers
            </p>
            <div className="flex flex-wrap gap-2">
              {INSURANCE_PARTNERS.map((partner) => (
                <span
                  key={partner}
                  className="rounded-full border border-white/12 px-3 py-1 text-[0.625rem] text-brand-100/65"
                >
                  {partner}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="pb-20 pt-16">
        <div className="shell">
          <div className="flex flex-col justify-between gap-6 rounded-[2rem] border border-line bg-card p-8 sm:flex-row sm:items-center sm:p-10">
            <div>
              <p className="eyebrow text-clay">Not sure where to start?</p>
              <h2 className="display mt-3 text-[2rem] leading-tight text-ink sm:text-[2.5rem]">
                Talk to the hospital team.
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                We can help direct you to the right speciality or diagnostic service.
              </p>
            </div>
            <Button asChild size="lg" className="h-11 shrink-0">
              <Link to="/contact">
                Contact Sonoscan
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
