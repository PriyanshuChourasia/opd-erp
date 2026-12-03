import { Link } from "@tanstack/react-router";
import { Clock3, Mail, MapPin, Phone } from "lucide-react";

import { Logo } from "@/components/common/logo";
import { SampleNote } from "@/components/common/sample-note";
import { FOOTER_COLUMNS } from "@/config/navigation";
import { env } from "@/config/env";

export function SiteFooter() {
  return (
    <footer className="bg-brand-950 text-brand-100">
      <div className="shell py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_repeat(3,1fr)_1.2fr]">
          <div className="flex flex-col gap-4">
            <Logo tone="light" />
            <p className="max-w-xs text-[0.8125rem] leading-relaxed text-brand-100/75">
              Diagnostic tests, health packages and home sample collection — designed to make
              clinical clarity easier to reach.
            </p>
            <SampleNote tone="dark">
              Prototype build. Prices, statistics, accreditations and reviews shown anywhere on this
              site are placeholders, not Sonoscan service commitments.
            </SampleNote>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title} className="flex flex-col gap-3">
              <h2 className="text-[0.6875rem] font-bold tracking-[0.16em] text-white uppercase">
                {column.title}
              </h2>
              <ul className="flex flex-col gap-2">
                {column.items.map((item) => (
                  <li key={`${column.title}-${item.label}`}>
                    <Link
                      to={item.to}
                      className="text-[0.8125rem] text-brand-100/75 transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="flex flex-col gap-3">
            <h2 className="text-[0.6875rem] font-bold tracking-[0.16em] text-white uppercase">
              Support
            </h2>
            <ul className="flex flex-col gap-3 text-[0.8125rem] text-brand-100/75">
              <li>
                <a
                  href={`tel:${env.supportPhone.replace(/\s/g, "")}`}
                  className="flex items-start gap-2.5 transition-colors hover:text-white"
                >
                  <Phone className="mt-0.5 size-3.5 shrink-0 text-mint-400" aria-hidden />
                  {env.supportPhone}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${env.supportEmail}`}
                  className="flex items-start gap-2.5 break-all transition-colors hover:text-white"
                >
                  <Mail className="mt-0.5 size-3.5 shrink-0 text-mint-400" aria-hidden />
                  {env.supportEmail}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock3 className="mt-0.5 size-3.5 shrink-0 text-mint-400" aria-hidden />
                Mon–Sat, 7:00 am – 8:00 pm
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-3.5 shrink-0 text-mint-400" aria-hidden />
                Sample centre addresses are placeholders
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-[0.6875rem] text-brand-100/60 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Sonoscan. Prototype for design review.</p>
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
            <span>Social profiles not published yet</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
