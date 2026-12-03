import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CalendarPlus,
  FileDown,
  FileUp,
  Home,
  MapPin,
} from "lucide-react";

import { useBookingDialog } from "@/features/booking/booking-context";

const ACTIONS = [
  {
    id: "book",
    title: "Book a test",
    description: "Search the sample catalogue and pick a slot.",
    icon: CalendarPlus,
    action: "dialog" as const,
  },
  {
    id: "prescription",
    title: "Upload prescription",
    description: "Share a prescription and map the tests.",
    icon: FileUp,
    action: "link" as const,
    to: "/upload-prescription" as const,
  },
  {
    id: "reports",
    title: "Download reports",
    description: "Open a report with the sample report ID.",
    icon: FileDown,
    action: "link" as const,
    to: "/reports" as const,
  },
  {
    id: "centre",
    title: "Find a centre",
    description: "Browse sample locations by city or PIN.",
    icon: MapPin,
    action: "link" as const,
    to: "/centres" as const,
  },
  {
    id: "home",
    title: "Book home collection",
    description: "Request a sample visit at your address.",
    icon: Home,
    action: "link" as const,
    to: "/home-collection" as const,
  },
];

export function ServiceActions() {
  const { openBooking } = useBookingDialog();

  return (
    <section aria-label="Quick services" className="pb-4">
      <div className="shell">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ACTIONS.map((action) => {
            const Icon = action.icon;
            const content = (
              <>
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-25 text-brand-500 ring-1 ring-brand-100 transition-colors duration-300 group-hover:bg-primary group-hover:text-white group-hover:ring-primary">
                  <Icon className="size-[1.125rem]" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-[0.8125rem] font-semibold text-ink">
                    {action.title}
                    <ArrowUpRight
                      className="size-3.5 text-brand-300 opacity-0 transition-opacity group-hover:opacity-100"
                      aria-hidden
                    />
                  </span>
                  <span className="mt-0.5 block text-[0.6875rem] leading-relaxed text-muted-foreground">
                    {action.description}
                  </span>
                </span>
              </>
            );

            if (action.action === "dialog") {
              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => openBooking()}
                  className="group flex items-start gap-3 rounded-3xl border border-border bg-card p-4 text-left transition-[border-color,box-shadow,transform] duration-300 outline-none hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card focus-visible:ring-3 focus-visible:ring-ring/25"
                >
                  {content}
                </button>
              );
            }

            return (
              <Link
                key={action.id}
                to={action.to}
                className="group flex items-start gap-3 rounded-3xl border border-border bg-card p-4 transition-[border-color,box-shadow,transform] duration-300 outline-none hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card focus-visible:ring-3 focus-visible:ring-ring/25"
              >
                {content}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
