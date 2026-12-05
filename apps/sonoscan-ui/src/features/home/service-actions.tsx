import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CalendarPlus,
  FileDown,
  FileUp,
  Home,
  MapPin,
} from "lucide-react";

import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { useBookingDialog } from "@/features/booking/booking-context";

const ACTIONS = [
  {
    id: "book",
    title: "Book a visit",
    description: "Choose a diagnostic test or package and request a slot.",
    icon: CalendarPlus,
    action: "dialog" as const,
  },
  {
    id: "prescription",
    title: "Upload prescription",
    description: "Share the tests your clinician has advised.",
    icon: FileUp,
    action: "link" as const,
    to: "/upload-prescription" as const,
  },
  {
    id: "reports",
    title: "Access reports",
    description: "Open a structured sample report online.",
    icon: FileDown,
    action: "link" as const,
    to: "/reports" as const,
  },
  {
    id: "centre",
    title: "Find a centre",
    description: "Preview the diagnostic centre locator.",
    icon: MapPin,
    action: "link" as const,
    to: "/centres" as const,
  },
  {
    id: "home",
    title: "Home collection",
    description: "Request a sample visit at your address.",
    icon: Home,
    action: "link" as const,
    to: "/home-collection" as const,
  },
];

export function ServiceActions() {
  const { openBooking } = useBookingDialog();

  return (
    <section className="section" aria-labelledby="care-pathways-heading">
      <div className="shell flex flex-col gap-10">
        <SectionHeading
          index="01"
          eyebrow="Care, connected"
          title={
            <span id="care-pathways-heading">
              The next step, <span className="text-clay italic">clearly</span> signposted.
            </span>
          }
          description="From a first concern to a report in hand, every Sonoscan pathway is designed to reduce friction — not add another queue."
        />

        <div className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
          {ACTIONS.map((action, index) => {
            const Icon = action.icon;
            const content = (
              <>
                <span className="flex items-start justify-between gap-3">
                  <span className="index-mark nums text-xs">0{index + 1}</span>
                  <span className="grid size-10 place-items-center rounded-full border border-line bg-paper text-brand-600 transition-colors duration-300 group-hover:border-clay/40 group-hover:bg-clay group-hover:text-white">
                    <Icon className="size-[1.05rem]" aria-hidden />
                  </span>
                </span>
                <span className="mt-6 flex flex-col gap-1.5 sm:mt-8">
                  <span className="text-[0.9375rem] font-semibold text-ink">{action.title}</span>
                  <span className="text-[0.75rem] leading-relaxed text-muted-foreground">
                    {action.description}
                  </span>
                </span>
                <span className="mt-4 flex items-center gap-1.5 text-[0.625rem] font-bold tracking-[0.12em] text-clay uppercase sm:mt-5">
                  Open
                  <ArrowUpRight
                    className="size-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden
                  />
                </span>
              </>
            );

            const className =
              "group flex min-h-[10.5rem] flex-col bg-card p-5 text-left transition-colors duration-300 outline-none hover:bg-brand-25 focus-visible:ring-3 focus-visible:ring-ring/25 sm:min-h-[13rem] sm:p-6";

            return (
              <Reveal key={action.id} delay={index * 60}>
                {action.action === "dialog" ? (
                  <button type="button" onClick={() => openBooking()} className={`${className} h-full w-full`}>
                    {content}
                  </button>
                ) : (
                  <Link to={action.to} className={`${className} h-full`}>
                    {content}
                  </Link>
                )}
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
