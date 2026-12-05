import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  MapPin,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";
import { useBookingDialog } from "@/features/booking/booking-context";

const SERVICE_TICKER = [
  "Diagnostic imaging",
  "Pathology",
  "Critical care",
  "Dialysis",
  "Neurosurgery",
  "Orthopaedics",
  "ENT surgery",
  "General medicine",
  "24x7 emergency",
  "Home collection",
];

export function Hero() {
  const { openBooking } = useBookingDialog();

  return (
    <section className="relative overflow-hidden bg-brand-950 text-white">
      <div aria-hidden className="scan-rings pointer-events-none absolute inset-0 opacity-80" />
      <div aria-hidden className="grain pointer-events-none absolute inset-0 opacity-30" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[8%] size-[34rem] rounded-full bg-brand-500/15 blur-3xl"
      />

      <div className="shell relative grid gap-14 pt-12 pb-16 lg:grid-cols-[1.06fr_0.94fr] lg:items-center lg:gap-16 lg:pt-20 lg:pb-24">
        <div className="flex min-w-0 max-w-2xl flex-col gap-7">
          <Reveal>
            <div className="flex flex-wrap items-center gap-3 text-[0.625rem] font-semibold tracking-[0.16em] text-brand-100/70 uppercase">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-brand-100 backdrop-blur-sm">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint-400 opacity-60" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-mint-400" />
                </span>
                A SONOSCAN network hospital
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="size-3 text-clay" aria-hidden />
                Malda, West Bengal
              </span>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <h1 className="display text-[3.1rem] leading-[0.92] tracking-[-0.035em] text-white sm:text-[4.4rem] lg:text-[4.8rem] xl:text-[5.4rem]">
              Care that sees{" "}
              <br />
              the <span className="text-mint-200 italic">whole</span> person.
            </h1>
          </Reveal>

          <Reveal delay={150}>
            <p className="max-w-xl text-[0.9375rem] leading-relaxed text-brand-100/75 sm:text-base">
              Diagnostic, outdoor and hospital services built around one promise — quality healthcare
              at an affordable cost. For more than three decades, families across West Bengal have
              trusted Sonoscan with the moments that matter.
            </p>
          </Reveal>

          <Reveal delay={220}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                type="button"
                variant="inverse"
                size="lg"
                onClick={() => openBooking()}
                className="group h-12 px-6"
              >
                <CalendarDays aria-hidden />
                Book a visit
                <ArrowRight
                  className="transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden
                />
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 border-white/20 bg-transparent px-6 text-white hover:border-white/40 hover:bg-white/10 hover:text-white"
              >
                <Link to="/doctors">
                  Meet our doctors
                  <ArrowUpRight aria-hidden />
                </Link>
              </Button>
            </div>
          </Reveal>

          <Reveal delay={300}>
            <ul className="grid max-w-xl grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <li className="flex flex-col gap-1">
                <span className="display text-2xl text-mint-200">1990</span>
                <span className="text-[0.625rem] tracking-[0.1em] text-brand-100/55 uppercase">
                  The journey begins
                </span>
              </li>
              <li className="flex flex-col gap-1">
                <span className="display text-2xl text-mint-200">1 lakh+</span>
                <span className="text-[0.625rem] tracking-[0.1em] text-brand-100/55 uppercase">
                  Patients each month
                </span>
              </li>
              <li className="flex flex-col gap-1">
                <span className="display text-2xl text-mint-200">24x7</span>
                <span className="text-[0.625rem] tracking-[0.1em] text-brand-100/55 uppercase">
                  Emergency care
                </span>
              </li>
            </ul>
          </Reveal>
        </div>

        <Reveal delay={180} className="relative mx-auto w-full min-w-0 max-w-[29rem] lg:mx-0 lg:ml-auto">
          <div className="relative">
            <div
              aria-hidden
              className="absolute -inset-3 rounded-[2.4rem] border border-white/10 sm:-inset-5"
            />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/15">
              <img
                src="/images/laboratory.jpg"
                alt="A modern clinical laboratory analyser on a pale teal bench"
                className="hero-media h-full w-full object-cover"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/10 to-transparent"
              />
              <div className="absolute top-5 left-5 rounded-full border border-white/25 bg-brand-950/50 px-3 py-1.5 text-[0.5625rem] font-bold tracking-[0.14em] text-white uppercase backdrop-blur-md">
                Sonoscan Hospital (SHPL)
              </div>
              <span className="absolute right-4 bottom-4 rounded-full border border-white/20 bg-brand-950/45 px-2.5 py-1 text-[0.5rem] font-semibold tracking-[0.1em] text-brand-100/70 uppercase backdrop-blur-md">
                Illustrative image
              </span>

            </div>

            <div className="float-slow absolute -bottom-8 -left-4 w-[13.5rem] rounded-2xl border border-white/15 bg-paper p-4 text-ink shadow-float sm:-left-10">
              <p className="flex items-center gap-2 text-[0.5625rem] font-bold tracking-[0.14em] text-clay uppercase">
                <Clock3 className="size-3" aria-hidden />
                24x7 readiness
              </p>
              <p className="display mt-2 text-lg leading-tight">Emergency, ambulance and ICU.</p>
              <p className="mt-1 text-[0.625rem] text-muted-foreground">
                Round-the-clock support at our hospital.
              </p>
            </div>

            <div className="float-slower absolute -top-7 -right-3 rounded-2xl border border-white/15 bg-brand-900/80 px-4 py-3 shadow-lift backdrop-blur-md sm:-right-8">
              <p className="text-[0.5625rem] font-bold tracking-[0.14em] text-brand-200 uppercase">
                A legacy of care
              </p>
              <p className="display mt-1 text-2xl text-white">36+ years</p>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="ticker relative border-t border-white/10">
        <p className="sr-only">
          Sonoscan services include diagnostic imaging, pathology, critical care, dialysis,
          neurosurgery, orthopaedics, ENT surgery, general medicine, 24x7 emergency and home
          collection.
        </p>
        <div aria-hidden className="ticker-track flex w-max items-center gap-8 py-4">
          {[...SERVICE_TICKER, ...SERVICE_TICKER].map((service, index) => (
            <span
              key={`${service}-${index}`}
              className="flex items-center gap-8 text-[0.6875rem] font-semibold tracking-[0.14em] text-brand-100/55 uppercase"
            >
              {service}
              <span className="size-1 rounded-full bg-clay/70" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
