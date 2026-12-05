import { Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, Navigation } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { NETWORK_LOCATIONS } from "@/data/hospital";

export function NetworkSection() {
  return (
    <section className="section bg-paper-deep/55" aria-labelledby="network-heading">
      <div className="shell grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading
            index="09"
            eyebrow="Our network"
            title={
              <span id="network-heading">
                One network,
                <br />
                <span className="text-clay italic">four</span> cities.
              </span>
            }
            description="Sonoscan serves patients across Kolkata, Malda, Balurghat and Gangarampur, with Park Clinic, Kolkata described as technically supported by Sonoscan."
          />
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="h-11">
              <Link to="/centres">
                Open centre locator
                <ArrowRight aria-hidden />
              </Link>
            </Button>
            <span className="flex items-center gap-1.5 text-[0.625rem] tracking-[0.08em] text-muted-foreground uppercase">
              <Navigation className="size-3 text-clay" aria-hidden />
              Sample records
            </span>
          </div>
        </div>

        <div className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2">
          {NETWORK_LOCATIONS.map((location, index) => (
            <Reveal key={location.city} delay={index * 60}>
              <article className="group flex h-full flex-col bg-card p-6 transition-colors duration-500 hover:bg-brand-25 sm:p-7">
                <div className="flex items-start justify-between">
                  <span className="grid size-10 place-items-center rounded-full border border-line bg-paper text-clay">
                    <MapPin className="size-4" aria-hidden />
                  </span>
                  <span className="index-mark nums text-xs">0{index + 1}</span>
                </div>
                <h3 className="display mt-10 text-[1.9rem] leading-none text-ink">{location.city}</h3>
                <p className="mt-2 text-[0.75rem] font-semibold text-brand-600">{location.label}</p>
                <p className="mt-2 text-[0.75rem] leading-relaxed text-muted-foreground">
                  {location.detail}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
