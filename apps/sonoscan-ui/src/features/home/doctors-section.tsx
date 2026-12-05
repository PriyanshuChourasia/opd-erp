import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { DOCTORS } from "@/data/hospital";

const FEATURED = [
  "Ujjwal Kumar Biswas",
  "Sanjay Saha",
  "Priyanka Ghosh",
  "Ritam Kundu",
];

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
}

export function DoctorsSection() {
  const featured = FEATURED.map((name) => DOCTORS.find((doctor) => doctor.name === name)).filter(
    (doctor): doctor is (typeof DOCTORS)[number] => Boolean(doctor),
  );

  return (
    <section className="section" aria-labelledby="doctors-heading">
      <div className="shell flex flex-col gap-10">
        <SectionHeading
          index="04"
          eyebrow="Our doctors"
          title={
            <span id="doctors-heading">
              Experienced specialists,
              <br className="hidden sm:block" /> <span className="text-clay italic">named</span> and
              accountable.
            </span>
          }
          description="A published consultant panel across neurosurgery, orthopaedics, medicine, paediatrics, chest medicine, ENT, dental and vascular care."
          actions={
            <Button asChild variant="outline" size="sm" className="bg-transparent">
              <Link to="/doctors">
                View {DOCTORS.length} doctors
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          }
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((doctor, index) => (
            <Reveal key={doctor.name} delay={index * 70}>
              <Link
                to="/doctors"
                className="group flex h-full flex-col rounded-3xl border border-line bg-card p-6 transition-[border-color,transform,box-shadow] duration-500 outline-none hover:-translate-y-1 hover:border-clay/40 hover:shadow-card focus-visible:ring-3 focus-visible:ring-ring/25"
              >
                <div className="flex items-start justify-between">
                  <span className="display grid size-14 place-items-center rounded-full border border-line bg-paper text-xl text-brand-700 transition-colors duration-500 group-hover:border-clay/30 group-hover:bg-clay group-hover:text-white">
                    {initials(doctor.name)}
                  </span>
                  <ArrowUpRight
                    className="size-4 text-muted-foreground/50 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-clay"
                    aria-hidden
                  />
                </div>

                <h3 className="display mt-7 text-[1.35rem] leading-tight text-ink">{doctor.name}</h3>
                <p className="mt-1 text-[0.6875rem] font-bold tracking-[0.12em] text-clay uppercase">
                  {doctor.specialty}
                </p>
                <p className="mt-3 text-[0.75rem] leading-relaxed text-muted-foreground">
                  {doctor.qualifications}
                </p>

                <p className="mt-auto flex items-center gap-1.5 border-t border-line pt-4 text-[0.6875rem] text-muted-foreground">
                  <MapPin className="size-3 text-brand-400" aria-hidden />
                  {doctor.locations.join(" · ")}
                </p>
              </Link>
            </Reveal>
          ))}
        </div>

        <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">
          Doctor names and qualifications are published on sonoscanhospital.com. Availability is not
          shown here; please call the hospital to confirm an appointment.
        </p>
      </div>
    </section>
  );
}
