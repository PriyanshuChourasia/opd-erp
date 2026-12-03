import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarCheck2, ClipboardCheck, FileHeart, Home } from "lucide-react";

import { Button } from "@/components/ui/button";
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
    description: "A trained collector visits your address with a sealed kit.",
  },
  {
    icon: FileHeart,
    title: "Read the report",
    description: "The structured report appears in your account when ready.",
  },
];

export function HomeCollectionSection() {
  const { openBooking } = useBookingDialog();

  return (
    <section className="section" aria-labelledby="home-collection-heading">
      <div className="shell">
        <div className="relative overflow-hidden rounded-[2rem] border border-brand-100 bg-brand-50">
          <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
            <div className="flex flex-col gap-7 p-7 sm:p-10 lg:p-12">
              <div className="flex flex-col gap-3">
                <span className="eyebrow text-brand-500">Home sample collection</span>
                <h2
                  id="home-collection-heading"
                  className="display text-[2rem] leading-[1.05] text-ink sm:text-[2.5rem]"
                >
                  The lab comes to you — <span className="text-brand-500 italic">calmly</span>.
                </h2>
                <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
                  Book a home visit, keep your morning, and skip the waiting room. The same collection
                  standards apply at your kitchen table as at a centre.
                </p>
              </div>

              <ol className="grid gap-4 sm:grid-cols-3">
                {STEPS.map(({ icon: Icon, title, description }, index) => (
                  <li key={title} className="flex flex-col gap-2">
                    <span className="flex items-center gap-2">
                      <span className="grid size-8 place-items-center rounded-full border border-brand-100 bg-white text-brand-500">
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <span className="nums text-[0.625rem] font-bold text-brand-300">
                        0{index + 1}
                      </span>
                    </span>
                    <h3 className="text-[0.8125rem] font-semibold text-ink">{title}</h3>
                    <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">
                      {description}
                    </p>
                  </li>
                ))}
              </ol>

              <div className="flex flex-wrap items-center gap-3">
                <Button type="button" onClick={() => openBooking({ name: "Home sample collection" })}>
                  <Home aria-hidden />
                  Book home collection
                </Button>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/home-collection">
                    How it works
                    <ArrowRight aria-hidden />
                  </Link>
                </Button>
              </div>

              <SampleNote>
                Sample service copy. Home collection availability, slots and response windows depend on
                the final operating model.
              </SampleNote>
            </div>

            <div className="relative min-h-[20rem] lg:min-h-full">
              <img
                src="/images/home-collection.jpg"
                alt="A home blood sample collection kit arranged on a pale teal surface, with sealed vials, gauze and a carry pouch"
                className="absolute inset-0 size-full object-cover"
                loading="lazy"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-tr from-brand-950/35 via-transparent to-transparent"
              />
              <div className="absolute right-4 bottom-4 left-4 flex items-center gap-3 rounded-2xl border border-white/60 bg-white/90 px-4 py-3 shadow-card backdrop-blur-sm sm:right-6 sm:bottom-6 sm:left-auto sm:w-[17rem]">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint-100 text-mint-600">
                  <CalendarCheck2 className="size-4" aria-hidden />
                </span>
                <div>
                  <p className="text-xs font-semibold text-ink">Sample kit preview</p>
                  <p className="text-[0.6875rem] text-muted-foreground">
                    Illustration only · no real kit shown
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
