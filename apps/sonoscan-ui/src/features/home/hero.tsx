import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  FileText,
  Headset,
  Home,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/common/logo";
import { useBookingDialog } from "@/features/booking/booking-context";
import { HeroSearch } from "./hero-search";

const TRUST_POINTS = [
  { icon: Home, label: "Home & centre collection" },
  { icon: FileText, label: "Digital report access" },
  { icon: Headset, label: "Patient support" },
];

const REPORT_ROWS = [
  { name: "Complete blood count", meta: "24 parameters" },
  { name: "Lipid profile", meta: "8 parameters" },
  { name: "HbA1c", meta: "2 parameters" },
];

export function Hero() {
  const { openBooking } = useBookingDialog();

  return (
    <>
      <section className="relative overflow-hidden bg-brand-950 text-white">
        <div aria-hidden className="scan-rings pointer-events-none absolute inset-0 opacity-80" />
        <div
          aria-hidden
          className="pointer-events-none absolute top-[-12rem] left-[-8rem] size-[34rem] rounded-full bg-brand-500/25 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute right-[-10rem] bottom-[-14rem] size-[32rem] rounded-full bg-mint-500/15 blur-3xl"
        />

        <div className="shell relative grid gap-14 pt-12 pb-32 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:pt-20 lg:pb-40">
          <div className="flex max-w-2xl flex-col gap-6">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-[0.6875rem] font-semibold tracking-[0.12em] text-brand-100 uppercase backdrop-blur-sm">
              <Sparkles className="size-3.5 text-mint-400" aria-hidden />
              Diagnostics, designed around people
            </span>

            <h1 className="display text-[2.6rem] leading-[0.98] tracking-[-0.02em] text-white sm:text-[3.4rem] lg:text-[3.9rem] xl:text-[4.35rem]">
              The right test.
              <br />
              The <span className="text-mint-300 italic">clearer</span> next step.
            </h1>

            <p className="max-w-xl text-[0.9375rem] leading-relaxed text-brand-100/80 sm:text-base">
              Sonoscan brings blood tests, full-body health packages and home sample collection
              together in one calm experience — with digital reports that are easy to read and
              support that is easy to reach.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                type="button"
                variant="inverse"
                size="lg"
                onClick={() => openBooking()}
                className="shadow-lift"
              >
                Book a test
                <ArrowRight aria-hidden />
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/25 bg-transparent text-white hover:border-white/40 hover:bg-white/10 hover:text-white"
              >
                <Link to="/packages">Explore health packages</Link>
              </Button>
            </div>

            <ul className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2 text-[0.75rem] font-medium text-brand-100/80">
              {TRUST_POINTS.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2">
                  <Icon className="size-3.5 text-mint-400" aria-hidden />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-[26rem] lg:mx-0 lg:ml-auto">
            <div
              aria-hidden
              className="absolute inset-0 -m-8 rounded-full border border-white/8 sm:-m-12"
            />
            <div
              aria-hidden
              className="absolute inset-0 -m-16 hidden rounded-full border border-white/5 sm:block"
            />

            <div className="relative rounded-[1.75rem] border border-white/12 bg-white/[0.07] p-5 shadow-float backdrop-blur-xl sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <BrandMark className="size-8" />
                  <div>
                    <p className="text-[0.8125rem] leading-tight font-semibold">Sample report</p>
                    <p className="text-[0.625rem] text-brand-100/60">Digital preview</p>
                  </div>
                </div>
                <span className="rounded-full border border-mint-400/30 bg-mint-500/15 px-2.5 py-1 text-[0.5625rem] font-bold tracking-[0.1em] text-mint-300 uppercase">
                  Sample
                </span>
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-brand-950/40 p-4">
                <div className="flex items-center justify-between text-[0.625rem] text-brand-100/60">
                  <span>Collected · 24 Nov 2026</span>
                  <span className="flex items-center gap-1 text-mint-300">
                    <ShieldCheck className="size-3" aria-hidden />
                    Preview
                  </span>
                </div>
                <div className="mt-3 flex flex-col divide-y divide-white/8">
                  {REPORT_ROWS.map((row) => (
                    <div key={row.name} className="flex items-center justify-between gap-3 py-2.5">
                      <div>
                        <p className="text-[0.75rem] font-medium text-white">{row.name}</p>
                        <p className="text-[0.625rem] text-brand-100/55">{row.meta}</p>
                      </div>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[0.5625rem] font-semibold text-brand-100">
                        Ready
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-[0.625rem] text-brand-100/55">
                <span>Anonymised layout preview</span>
                <span className="nums">SN-2026-0001</span>
              </div>
            </div>

            <div className="absolute -bottom-6 -left-2 flex items-center gap-2.5 rounded-2xl border border-white/12 bg-white/[0.08] px-3.5 py-2.5 shadow-lift backdrop-blur-xl sm:-left-8">
              <span className="grid size-8 place-items-center rounded-full bg-mint-500/20 text-mint-300">
                <MapPin className="size-4" aria-hidden />
              </span>
              <div>
                <p className="text-[0.6875rem] font-semibold">Home collection</p>
                <p className="text-[0.625rem] text-brand-100/60">Sample slot · 7:00 – 9:00 am</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="relative z-10 bg-background">
        <div className="shell -mt-24 lg:-mt-28">
          <HeroSearch />
          <p className="mt-3 px-2 text-[0.6875rem] text-muted-foreground">
            Prototype catalogue: 15 tests and 7 packages. Prices, slots and turnaround windows are
            placeholders.
          </p>
        </div>
      </div>
    </>
  );
}
