import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  FileText,
  Home,
  Search,
  Sparkles,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { SampleNote } from "@/components/common/sample-note";

const FEATURES = [
  { icon: FileText, label: "Reports in one place, with the panel structure intact" },
  { icon: BellRing, label: "Booking and sample status without a phone call" },
  { icon: Home, label: "Home collection requests in a couple of taps" },
];

export function AppPromo() {
  return (
    <section className="pb-16 sm:pb-20" aria-labelledby="app-promo-heading">
      <div className="shell">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-950 px-6 py-10 text-white sm:px-10 lg:px-14 lg:py-14">
          <div aria-hidden className="scan-rings pointer-events-none absolute inset-0 opacity-70" />
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-mint-500/15 blur-3xl"
          />

          <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="flex max-w-xl flex-col gap-5">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[0.625rem] font-bold tracking-[0.12em] uppercase">
                <Sparkles className="size-3 text-mint-400" aria-hidden />
                Mobile app · in development
              </span>
              <h2
                id="app-promo-heading"
                className="display text-[2rem] leading-[1.03] text-white sm:text-[2.75rem]"
              >
                Your reports, <span className="text-mint-300 italic">wherever</span> the day takes you.
              </h2>
              <p className="text-sm leading-relaxed text-brand-100/80">
                The Sonoscan app is being designed as a quieter way to keep track of tests, bookings
                and reports. No store links are published yet — this section describes intent, not a
                shipped product.
              </p>

              <ul className="flex flex-col gap-2.5">
                {FEATURES.map(({ icon: Icon, label }) => (
                  <li
                    key={label}
                    className="flex items-start gap-2.5 text-[0.8125rem] text-brand-100/85"
                  >
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-white/10">
                      <Icon className="size-3 text-mint-300" aria-hidden />
                    </span>
                    {label}
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-3">
                <Button asChild variant="inverse" size="lg">
                  <Link to="/contact">
                    Register interest
                    <ArrowRight aria-hidden />
                  </Link>
                </Button>
                <span className="text-[0.6875rem] text-brand-100/60">
                  No App Store or Play Store link yet.
                </span>
              </div>

              <SampleNote tone="dark">
                App screens shown here are design previews, not a released product.
              </SampleNote>
            </div>

            <div className="relative mx-auto w-[15rem] sm:w-[16.5rem]">
              <div
                aria-hidden
                className="absolute inset-x-8 -bottom-6 h-24 rounded-full bg-mint-500/25 blur-2xl"
              />
              <div className="relative rounded-[2.5rem] border border-white/15 bg-white/[0.07] p-2 shadow-float backdrop-blur">
                <div className="overflow-hidden rounded-[2.1rem] bg-surface px-3 pt-2.5 pb-3 text-ink">
                  <div className="mx-auto mb-2.5 h-1 w-11 rounded-full bg-brand-200" />
                  <div className="flex items-center justify-between">
                    <span className="text-[0.6875rem] font-extrabold tracking-[-0.03em]">
                      sono<span className="text-brand-500">scan</span>
                    </span>
                    <span className="grid size-6 place-items-center rounded-full bg-brand-100">
                      <UserRound className="size-3 text-brand-600" aria-hidden />
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-1.5 rounded-full border border-border bg-white px-2.5 py-1.5">
                    <Search className="size-2.5 text-muted-foreground" aria-hidden />
                    <span className="text-[0.5rem] text-muted-foreground">
                      Search tests or packages
                    </span>
                  </div>

                  <div className="mt-2.5 rounded-xl border border-brand-100 bg-brand-25 p-2.5">
                    <p className="text-[0.5625rem] font-semibold">Sonoscan Essential</p>
                    <p className="text-[0.5rem] text-muted-foreground">62 parameters · sample</p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="nums text-[0.625rem] font-bold">₹1,499</span>
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[0.4375rem] font-semibold text-white">
                        Book
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 rounded-xl border border-border bg-white p-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-[0.5625rem] font-semibold">Sample report</p>
                      <CheckCircle2 className="size-3 text-mint-500" aria-hidden />
                    </div>
                    <div className="mt-1.5 flex flex-col gap-1">
                      <span className="h-1 w-4/5 rounded-full bg-surface-strong" />
                      <span className="h-1 w-3/5 rounded-full bg-surface-strong" />
                    </div>
                  </div>

                  <div className="mt-2 flex items-center gap-2 rounded-xl bg-brand-900 px-2.5 py-2 text-white">
                    <Home className="size-3 text-mint-300" aria-hidden />
                    <div>
                      <p className="text-[0.5rem] font-semibold">Home collection</p>
                      <p className="text-[0.4375rem] text-brand-100/70">Sample slot · 7–9 am</p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-around rounded-full bg-white px-2 py-1.5">
                    {[Home, FileText, UserRound].map((Icon, index) => (
                      <Icon
                        key={index}
                        className={index === 0 ? "size-3 text-brand-500" : "size-3 text-brand-200"}
                        aria-hidden
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
