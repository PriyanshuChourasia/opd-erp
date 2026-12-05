import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock3, Mail, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";
import { HOSPITAL_CONTACT } from "@/data/hospital";

export function ContactCta() {
  return (
    <section className="pb-20 pt-4 sm:pb-24" aria-labelledby="contact-cta-heading">
      <div className="shell">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-line bg-card">
            <div aria-hidden className="paper-texture pointer-events-none absolute inset-0" />
            <div className="relative grid gap-10 p-7 sm:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:p-14">
              <div>
                <span className="flex items-center gap-3">
                  <span className="index-mark">10</span>
                  <span aria-hidden className="h-px w-6 bg-clay" />
                  <span className="eyebrow text-clay">Here when you need us</span>
                </span>
                <h2
                  id="contact-cta-heading"
                  className="display mt-6 max-w-2xl text-[2.5rem] leading-[1] text-ink sm:text-[3.4rem]"
                >
                  The next step is a <span className="text-clay italic">conversation.</span>
                </h2>
                <p className="mt-5 max-w-xl text-sm leading-relaxed text-ink-soft/80">
                  Call the hospital, write to the team, or request a diagnostic visit. For a medical
                  emergency, please call 24x7 support rather than using a form.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Button asChild size="lg" className="h-11">
                    <a href={`tel:+91${HOSPITAL_CONTACT.phonePrimary}`}>
                      <Phone aria-hidden />
                      Call {HOSPITAL_CONTACT.phonePrimary}
                    </a>
                  </Button>
                  <Button asChild variant="outline" size="lg" className="h-11 bg-transparent">
                    <Link to="/contact">
                      Contact the hospital
                      <ArrowRight aria-hidden />
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="grid gap-4 border-t border-line pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
                <div className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-paper text-clay">
                    <Clock3 className="size-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[0.625rem] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                      24x7 emergency
                    </p>
                    <p className="mt-1 text-[0.8125rem] font-semibold text-ink">
                      Emergency, ambulance & critical care
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-paper text-clay">
                    <Phone className="size-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[0.625rem] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                      Hospital lines
                    </p>
                    <p className="nums mt-1 text-[0.8125rem] font-semibold text-ink">
                      {HOSPITAL_CONTACT.phonePrimary} / {HOSPITAL_CONTACT.phoneSecondary}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-paper text-clay">
                    <Mail className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[0.625rem] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                      Email
                    </p>
                    <a
                      href={`mailto:${HOSPITAL_CONTACT.email}`}
                      className="mt-1 block truncate text-[0.8125rem] font-semibold text-ink transition-colors hover:text-clay"
                    >
                      {HOSPITAL_CONTACT.email}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
