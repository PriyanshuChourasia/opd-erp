import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock3, Mail, MapPin, Phone } from "lucide-react";

import { Logo } from "@/components/common/logo";
import { FOOTER_COLUMNS } from "@/config/navigation";
import { HOSPITAL_CONTACT, NETWORK_LOCATIONS } from "@/data/hospital";
import { useBookingDialog } from "@/features/booking/booking-context";

export function SiteFooter() {
  const { openBooking } = useBookingDialog();

  return (
    <footer className="relative overflow-hidden bg-brand-950 text-brand-100">
      <div aria-hidden className="scan-rings pointer-events-none absolute inset-0 opacity-50" />

      <div className="shell relative py-16 lg:py-20">
        <div className="grid gap-12 border-b border-white/10 pb-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <p className="eyebrow text-clay">Sonoscan Hospital (SHPL)</p>
            <p className="display mt-4 max-w-2xl text-[2.25rem] leading-[1.02] text-white sm:text-[3rem] lg:text-[3.5rem]">
              Your health, <span className="text-mint-200 italic">our mission.</span>
            </p>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-brand-100/70">
              Quality healthcare at an affordable cost — diagnostic, outdoor and hospital services
              across Kolkata, Malda, Balurghat and Gangarampur since 1990.
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 lg:items-end">
            <button
              type="button"
              onClick={() => openBooking()}
              className="group inline-flex items-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-brand-950 transition-colors hover:bg-mint-100"
            >
              Book a visit
              <span className="grid size-7 place-items-center rounded-full bg-brand-950 text-white transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="size-3.5" aria-hidden />
              </span>
            </button>
            <a
              href={`tel:+91${HOSPITAL_CONTACT.phonePrimary}`}
              className="nums text-lg font-semibold text-white transition-colors hover:text-mint-200"
            >
              {HOSPITAL_CONTACT.phonePrimary}
              <span className="text-brand-200/50"> / </span>
              {HOSPITAL_CONTACT.phoneSecondary}
            </a>
            <p className="flex items-center gap-2 text-[0.6875rem] tracking-wide text-brand-100/60 uppercase">
              <Clock3 className="size-3 text-clay" aria-hidden />
              24x7 emergency · ambulance · critical care
            </p>
          </div>
        </div>

        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.2fr_repeat(3,0.8fr)]">
          <div className="flex flex-col gap-5">
            <Logo tone="light" />
            <p className="max-w-xs text-[0.8125rem] leading-relaxed text-brand-100/65">
              A Sonoscan network hospital in Malda, with diagnostic and multispecialty services
              across West Bengal.
            </p>
            <div className="flex flex-col gap-2.5 text-[0.8125rem] text-brand-100/75">
              <a
                href={`mailto:${HOSPITAL_CONTACT.email}`}
                className="flex items-start gap-2.5 transition-colors hover:text-white"
              >
                <Mail className="mt-0.5 size-3.5 shrink-0 text-clay" aria-hidden />
                {HOSPITAL_CONTACT.email}
              </a>
              <a
                href={`tel:+91${HOSPITAL_CONTACT.phonePrimary}`}
                className="flex items-start gap-2.5 transition-colors hover:text-white"
              >
                <Phone className="mt-0.5 size-3.5 shrink-0 text-clay" aria-hidden />
                {HOSPITAL_CONTACT.phonePrimary} / {HOSPITAL_CONTACT.phoneSecondary}
              </a>
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-3.5 shrink-0 text-clay" aria-hidden />
                {HOSPITAL_CONTACT.address}
              </p>
            </div>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title} className="flex flex-col gap-4">
              <h2 className="text-[0.625rem] font-bold tracking-[0.18em] text-brand-200/70 uppercase">
                {column.title}
              </h2>
              <ul className="flex flex-col gap-2.5">
                {column.items.map((item) => (
                  <li key={`${column.title}-${item.label}`}>
                    <Link
                      to={item.to}
                      className="link-underline text-[0.8125rem] text-brand-100/72 transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="grid gap-6 border-t border-white/10 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {NETWORK_LOCATIONS.map((location) => (
            <div key={location.city} className="flex flex-col gap-1.5">
              <p className="flex items-center gap-2 text-[0.6875rem] font-bold tracking-[0.14em] text-brand-200/60 uppercase">
                <MapPin className="size-3 text-clay" aria-hidden />
                {location.city}
              </p>
              <p className="text-[0.8125rem] font-semibold text-white">{location.label}</p>
              <p className="text-[0.6875rem] leading-relaxed text-brand-100/55">{location.detail}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 pt-6 text-[0.6875rem] text-brand-100/50 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Sonoscan Hospital (SHPL). All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/privacy" className="transition-colors hover:text-white">
              Privacy policy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-white">
              Terms & conditions
            </Link>
            <Link to="/contact" className="transition-colors hover:text-white">
              Contact
            </Link>
            <span aria-hidden className="hidden h-3 w-px bg-white/15 md:block" />
            <span>Diagnostic catalogue in this build is sample data.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
