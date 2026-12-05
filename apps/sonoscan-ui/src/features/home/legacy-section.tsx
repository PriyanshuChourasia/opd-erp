import { Link } from "@tanstack/react-router";
import { ArrowRight, GraduationCap, ScanLine } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";
import { TIMELINE } from "@/data/hospital";

export function LegacySection() {
  return (
    <section className="relative overflow-hidden bg-brand-950 py-20 text-white lg:py-28">
      <div aria-hidden className="scan-rings pointer-events-none absolute inset-0 opacity-40" />
      <div className="shell relative grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Reveal>
            <span className="flex items-center gap-3">
              <span className="index-mark text-clay-soft">03</span>
              <span aria-hidden className="h-px w-7 bg-clay" />
              <span className="eyebrow text-clay-soft">Our story</span>
            </span>
            <h2 className="display mt-6 text-[2.35rem] leading-[1.02] text-white sm:text-[3rem]">
              A legacy measured in years.
              <br />
              And in <span className="text-mint-200 italic">people.</span>
            </h2>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-brand-100/70">
              What began in 1990 as a diagnostic centre in Malda has grown into a hospital and
              multispecialty network — without losing the promise it started with.
            </p>

            <div className="mt-8 flex flex-col gap-4 border-t border-white/10 pt-6">
              <p className="flex items-start gap-3 text-[0.75rem] leading-relaxed text-brand-100/65">
                <GraduationCap className="mt-0.5 size-4 shrink-0 text-clay" aria-hidden />
                Paramedical technician courses at Sonoscan Educational Institute, affiliated with the
                State Medical Faculty, Government of West Bengal.
              </p>
              <p className="flex items-start gap-3 text-[0.75rem] leading-relaxed text-brand-100/65">
                <ScanLine className="mt-0.5 size-4 shrink-0 text-clay" aria-hidden />
                A CT scan unit at Malda Medical College under the PPP model with the Government of
                West Bengal since 2008.
              </p>
            </div>

            <Button
              asChild
              variant="outline"
              size="sm"
              className="mt-8 border-white/20 bg-transparent text-white hover:border-white/40 hover:bg-white/10 hover:text-white"
            >
              <Link to="/about">
                Read the full story
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          </Reveal>
        </div>

        <ol className="flex flex-col">
          {TIMELINE.map((entry, index) => (
            <Reveal key={entry.year} delay={index * 40}>
              <li className="group grid gap-4 border-t border-white/12 py-7 first:border-t-0 first:pt-0 sm:grid-cols-[6rem_1fr] sm:gap-8">
                <span className="display nums text-[2rem] leading-none text-mint-200/85 transition-colors group-hover:text-mint-200 sm:text-[2.4rem]">
                  {entry.year}
                </span>
                <div className="flex flex-col gap-2">
                  <h3 className="text-[0.9375rem] font-semibold text-white">{entry.title}</h3>
                  <p className="max-w-xl text-[0.8125rem] leading-relaxed text-brand-100/62">
                    {entry.body}
                  </p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
