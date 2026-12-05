import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Building2,
  GraduationCap,
  HandHeart,
  ScanLine,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/page-header";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import {
  INSURANCE_PARTNERS,
  NETWORK_STATS,
  REFERENCE_URL,
  TIMELINE,
} from "@/data/hospital";

const BEYOND = [
  {
    icon: GraduationCap,
    title: "Sonoscan Educational Institute",
    body: "Paramedical technician courses in Malda, affiliated with the State Medical Faculty, Government of West Bengal.",
  },
  {
    icon: ScanLine,
    title: "CT scan at Malda Medical College",
    body: "A CT scan unit under the PPP model with the Government of West Bengal, serving patients from neighbouring states and countries since 2008.",
  },
  {
    icon: ShieldCheck,
    title: "Cashless insurance support",
    body: "Cashless treatment under PPN with National Insurance, Oriental Insurance, New India Insurance and United Insurance.",
  },
];

export function AboutPage() {
  return (
    <>
      <PageHeader
        breadcrumb={
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[0.6875rem] text-muted-foreground">
            <Link to="/" className="transition-colors hover:text-clay">
              Home
            </Link>
            <span aria-hidden>/</span>
            <span className="font-semibold text-ink">About</span>
          </nav>
        }
        eyebrow="About Sonoscan"
        title={
          <>
            A Malda story,{" "}
            <br />
            <span className="text-clay italic">thirty-six</span> years long.
          </>
        }
        description="From a diagnostic centre opened in 1990 to a multispecialty hospital and network across West Bengal, Sonoscan has grown around one promise — quality healthcare at an affordable cost."
      />

      <section className="section">
        <div className="shell grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16">
          <Reveal>
            <div className="flex flex-col gap-5">
              <span className="flex items-center gap-3">
                <span className="index-mark">01</span>
                <span aria-hidden className="h-px w-6 bg-clay" />
                <span className="eyebrow text-clay">Who we are</span>
              </span>
              <h2 className="display text-[2.25rem] leading-[1.03] text-ink sm:text-[2.9rem]">
                An endeavour succeeds when its outcome reaches <span className="text-clay italic">people.</span>
              </h2>
              <div className="flex flex-col gap-4 text-sm leading-relaxed text-ink-soft/80">
                <p>
                  Sonoscan began in 1990 with a mission to bring quality healthcare at an affordable
                  cost to society. It started state-of-the-art diagnostic and multispecialty services
                  in Malda with a full-time panel of reputed radiologists, pathologists and experienced
                  paramedics.
                </p>
                <p>
                  Today, Sonoscan treats more than one lakh patients per month and describes itself as
                  the single largest stand-alone diagnostic service provider in the eastern zone.
                  Inpatient admissions for neurosurgery, critical care and dialysis began in 2007;
                  general medicine, general surgery, ENT and orthopaedic surgery followed in 2018.
                </p>
                <p>
                  Kolkata joined the network in 2016 with an integrated, hi-tech centre. Balurghat,
                  Gangarampur and Park Clinic, Kolkata extend that same commitment to more
                  communities.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {["Since 1990", "1 lakh+ patients/month", "Kolkata · Malda · Balurghat · Gangarampur"].map(
                  (item) => (
                    <span
                      key={item}
                      className="rounded-full border border-line bg-card px-3 py-1.5 text-[0.625rem] font-semibold text-muted-foreground"
                    >
                      {item}
                    </span>
                  ),
                )}
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="relative">
              <div aria-hidden className="absolute -inset-3 rounded-[2.2rem] border border-line" />
              <div className="relative overflow-hidden rounded-[1.8rem] border border-line">
                <img
                  src="/images/laboratory.jpg"
                  alt="A clinical laboratory analyser on a pale teal bench"
                  className="h-[26rem] w-full object-cover sm:h-[32rem]"
                  loading="lazy"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-brand-950/45 via-transparent to-transparent"
                />
                <div className="absolute bottom-4 left-4 rounded-xl border border-white/50 bg-paper/90 px-3 py-2 backdrop-blur-sm">
                  <p className="text-[0.625rem] font-semibold text-ink">Illustrative laboratory image</p>
                  <p className="text-[0.5625rem] text-muted-foreground">Not a photograph of a Sonoscan facility</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-line bg-paper-deep/55">
        <div className="shell grid grid-cols-2 gap-px sm:grid-cols-4">
          {NETWORK_STATS.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 50}>
              <div className="flex h-full flex-col gap-2 px-4 py-8 sm:px-6 sm:py-10">
                <span className="display nums text-[2.4rem] leading-none text-brand-800 sm:text-[3rem]">
                  {stat.value}
                </span>
                <span className="text-[0.75rem] font-semibold text-ink">{stat.label}</span>
                <span className="text-[0.625rem] leading-relaxed text-muted-foreground">{stat.hint}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="shell flex flex-col gap-10">
          <SectionHeading
            index="02"
            eyebrow="The journey"
            title="Growth, without losing the original promise."
            description="A chronology drawn from Sonoscan's own about page. Each expansion added capability while keeping affordability at the centre."
          />

          <ol className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {TIMELINE.map((entry, index) => (
              <Reveal key={entry.year} delay={index * 45}>
                <li className="group flex h-full flex-col gap-3 bg-card p-6 transition-colors duration-500 hover:bg-brand-25 sm:p-7">
                  <span className="flex items-center justify-between">
                    <span className="display nums text-[2.1rem] leading-none text-clay">{entry.year}</span>
                    <span className="index-mark nums text-[0.6875rem]">0{index + 1}</span>
                  </span>
                  <h3 className="mt-4 text-[0.9375rem] font-semibold text-ink">{entry.title}</h3>
                  <p className="text-[0.78125rem] leading-relaxed text-muted-foreground">{entry.body}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="section bg-paper-deep/55">
        <div className="shell flex flex-col gap-10">
          <SectionHeading
            index="03"
            eyebrow="Beyond the hospital"
            title="Care extends past the consultation."
            description="Education, public partnership and insurance access are part of how Sonoscan serves the region."
          />

          <div className="grid gap-4 sm:grid-cols-3">
            {BEYOND.map(({ icon: Icon, title, body }, index) => (
              <Reveal key={title} delay={index * 60}>
                <article className="flex h-full flex-col rounded-3xl border border-line bg-card p-6">
                  <span className="grid size-10 place-items-center rounded-full border border-line bg-paper text-clay">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <h3 className="display mt-7 text-[1.4rem] leading-tight text-ink">{title}</h3>
                  <p className="mt-2 text-[0.78125rem] leading-relaxed text-muted-foreground">{body}</p>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="flex flex-col gap-4 rounded-3xl border border-line bg-card p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <p className="flex items-center gap-2 text-[0.625rem] font-bold tracking-[0.14em] text-clay uppercase">
                <ShieldCheck className="size-3.5" aria-hidden />
                Cashless PPN
              </p>
              <p className="mt-2 text-sm font-semibold text-ink">Supported government insurers</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {INSURANCE_PARTNERS.map((partner) => (
                <span
                  key={partner}
                  className="rounded-full border border-line px-3 py-1.5 text-[0.6875rem] text-muted-foreground"
                >
                  {partner}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal>
            <div className="flex flex-col gap-4">
              <span className="flex items-center gap-3">
                <span className="index-mark">04</span>
                <span aria-hidden className="h-px w-6 bg-clay" />
                <span className="eyebrow text-clay">Our promise</span>
              </span>
              <p className="display text-[2.1rem] leading-[1.06] text-ink sm:text-[2.7rem]">
                “Quality healthcare at an <span className="text-clay italic">affordable</span> cost.”
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                This is not a campaign line. It is the objective Sonoscan has published since 1990,
                and the standard against which every new service is measured.
              </p>
            </div>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                icon: HandHeart,
                title: "Patient-first",
                body: "A hospital experience should reduce worry, not add to it. That starts with clear information and reachable support.",
              },
              {
                icon: Building2,
                title: "Close to home",
                body: "Diagnostic and hospital services across Kolkata, Malda, Balurghat and Gangarampur.",
              },
              {
                icon: ShieldCheck,
                title: "Documented quality",
                body: "A full-time clinical panel, trained paramedics and advanced diagnostic methods.",
              },
              {
                icon: ScanLine,
                title: "Modern tools",
                body: "3 Tesla silent MRI, 128 slice CT, DR X-ray and advanced pathology under one network.",
              },
            ].map(({ icon: Icon, title, body }, index) => (
              <Reveal key={title} delay={index * 50}>
                <div className="flex h-full flex-col rounded-2xl border border-line bg-card p-5">
                  <Icon className="size-5 text-clay" aria-hidden />
                  <h3 className="mt-4 text-sm font-semibold text-ink">{title}</h3>
                  <p className="mt-1.5 text-[0.75rem] leading-relaxed text-muted-foreground">{body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="shell">
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-950 p-8 text-white sm:p-10">
            <div aria-hidden className="scan-rings pointer-events-none absolute inset-0 opacity-50" />
            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <p className="eyebrow text-clay-soft">Continue the conversation</p>
                <h2 className="display mt-3 text-[2rem] leading-tight text-white sm:text-[2.5rem]">
                  Meet the people behind the care.
                </h2>
                <p className="mt-2 text-sm text-brand-100/65">
                  Explore our specialities and the published consultant panel.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="inverse" size="lg" className="h-11">
                  <Link to="/doctors">Our doctors</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-11 border-white/20 bg-transparent text-white hover:border-white/40 hover:bg-white/10 hover:text-white"
                >
                  <Link to="/specialities">
                    Specialities
                    <ArrowRight aria-hidden />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          <p className="mt-4 text-[0.625rem] text-muted-foreground">
            Content on this page is paraphrased from the public Sonoscan about page (
            <a
              href={REFERENCE_URL}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-line underline-offset-2 hover:text-clay"
            >
              sonoscanhospital.com
            </a>
            ), verified 5 December 2026.
          </p>
        </div>
      </section>
    </>
  );
}
