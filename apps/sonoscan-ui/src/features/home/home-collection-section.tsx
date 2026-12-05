import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarCheck2, ClipboardCheck, FileHeart, Home } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";
import { SampleNote } from "@/components/common/sample-note";
import { useBookingDialog } from "@/features/booking/booking-context";

const STEPS = [
  {
    icon: CalendarCheck2,
    title: "Pick a slot",
    description: "Choose a morning or evening window that fits your day.",
  },
  {
    icon: ClipboardCheck,
    title: "Sample at home",
    description: "A trained collector visits with a sealed, single-use kit.",
  },
  {
    icon: FileHeart,
    title: "Read the report",
    description: "The structured report is ready when the panels are complete.",
  },
];

export function HomeCollectionSection() {
  const { openBooking } = useBookingDialog();

  return (
    <section className="section" aria-labelledby="home-collection-heading">
      <div className="shell">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-950 text-white">
            <div aria-hidden className="scan-rings pointer-events-none absolute inset-0 opacity-50" />

            <div className="relative grid lg:grid-cols-[1.02fr_0.98fr]">
              <div className="flex flex-col gap-8 p-7 sm:p-10 lg:p-14">
                <div className="flex flex-col gap-4">
                  <span className="flex items-center gap-3">
                    <span className="index-mark text-clay-soft">08</span>
                    <span aria-hidden className="h-px w-6 bg-clay" />
                    <span className="eyebrow text-clay-soft">Home collection</span>
                  </span>
                  <h2
                    id="home-collection-heading"
                    className="display text-[2.35rem] leading-[1.02] text-white sm:text-[3rem]"
                  >
                    The lab comes to you,
                    <br />
                    <span className="text-mint-200 italic">calmly.</span>
                  </h2>
                  <p className="max-w-lg text-sm leading-relaxed text-brand-100/70">
                    Keep your morning and skip the waiting room. Sonoscan&apos;s home collection request
                    brings the sample visit to your address, with the same care standards as a centre.
                  </p>
                </div>

                <ol className="grid gap-5 sm:grid-cols-3">
                  {STEPS.map(({ icon: Icon, title, description }, index) => (
                    <li key={title} className="flex flex-col gap-2">
                      <span className="flex items-center gap-2">
                        <span className="grid size-8 place-items-center rounded-full border border-white/15 bg-white/5 text-mint-200">
                          <Icon className="size-3.5" aria-hidden />
                        </span>
                        <span className="nums text-[0.5625rem] font-bold tracking-[0.1em] text-brand-200/50">
                          0{index + 1}
                        </span>
                      </span>
                      <h3 className="text-[0.8125rem] font-semibold text-white">{title}</h3>
                      <p className="text-[0.6875rem] leading-relaxed text-brand-100/55">{description}</p>
                    </li>
                  ))}
                </ol>

                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    variant="inverse"
                    size="lg"
                    className="h-11"
                    onClick={() => openBooking({ name: "Home sample collection" })}
                  >
                    <Home aria-hidden />
                    Request home collection
                  </Button>
                  <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="text-brand-100/70 hover:bg-white/10 hover:text-white"
                  >
                    <Link to="/home-collection">
                      How it works
                      <ArrowRight aria-hidden />
                    </Link>
                  </Button>
                </div>

                <SampleNote tone="dark">
                  Sample service copy. Home collection availability, slots and response windows depend
                  on the final operating model.
                </SampleNote>
              </div>

              <div className="image-zoom relative min-h-[22rem] overflow-hidden lg:min-h-full">
                <img
                  src="/images/home-collection.jpg"
                  alt="A home blood sample collection kit with sealed vials, gauze and a carry pouch"
                  className="absolute inset-0 size-full object-cover"
                  loading="lazy"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-brand-950/55 via-transparent to-brand-950/10"
                />
                <div className="absolute right-5 bottom-5 left-5 rounded-2xl border border-white/20 bg-brand-950/55 px-4 py-3 backdrop-blur-md sm:left-auto sm:w-[17rem]">
                  <p className="text-[0.5625rem] font-bold tracking-[0.14em] text-clay-soft uppercase">
                    Sealed kit
                  </p>
                  <p className="mt-1 text-xs font-semibold text-white">Illustrative collection kit</p>
                  <p className="mt-0.5 text-[0.625rem] text-brand-100/60">
                    Not a photograph of a live Sonoscan visit.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
