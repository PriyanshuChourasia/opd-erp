import * as React from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, Search, Stethoscope, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/common/page-header";
import { Reveal } from "@/components/common/reveal";
import { DOCTORS, HOSPITAL_CONTACT } from "@/data/hospital";

const SPECIALTIES = Array.from(new Set(DOCTORS.map((doctor) => doctor.specialty))).sort();
const LOCATIONS = Array.from(new Set(DOCTORS.flatMap((doctor) => doctor.locations))).sort();

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
}

export function DoctorsPage() {
  const [query, setQuery] = React.useState("");
  const [specialty, setSpecialty] = React.useState("all");
  const [location, setLocation] = React.useState("all");

  const filtered = React.useMemo(() => {
    const term = query.trim().toLowerCase();
    return DOCTORS.filter((doctor) => {
      const matchesQuery =
        !term ||
        doctor.name.toLowerCase().includes(term) ||
        doctor.specialty.toLowerCase().includes(term) ||
        doctor.qualifications.toLowerCase().includes(term);
      const matchesSpecialty = specialty === "all" || doctor.specialty === specialty;
      const matchesLocation = location === "all" || doctor.locations.includes(location);
      return matchesQuery && matchesSpecialty && matchesLocation;
    });
  }, [query, specialty, location]);

  const hasFilters = Boolean(query.trim()) || specialty !== "all" || location !== "all";

  const clear = () => {
    setQuery("");
    setSpecialty("all");
    setLocation("all");
  };

  return (
    <>
      <PageHeader
        breadcrumb={
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[0.6875rem] text-muted-foreground">
            <Link to="/" className="transition-colors hover:text-clay">
              Home
            </Link>
            <span aria-hidden>/</span>
            <span className="font-semibold text-ink">Doctors</span>
          </nav>
        }
        eyebrow="Our doctors"
        title={
          <>
            Specialists you can <span className="text-clay italic">name.</span>
          </>
        }
        description="A consultant panel across medicine, surgery, neurosurgery, orthopaedics, paediatrics, chest medicine, ENT, dental and vascular care. Names and qualifications below are published on sonoscanhospital.com."
      />

      <section className="section">
        <div className="shell flex flex-col gap-8">
          <div className="grid gap-7 rounded-3xl border border-line bg-card p-5 sm:p-7 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="flex items-center gap-2 text-[0.625rem] font-bold tracking-[0.14em] text-clay uppercase">
                <Stethoscope className="size-3.5" aria-hidden />
                The consultant panel
              </p>
              <h2 className="display mt-3 text-[2rem] leading-tight text-ink sm:text-[2.4rem]">
                {DOCTORS.length} published consultants.
              </h2>
              <p className="mt-2 max-w-md text-[0.8125rem] leading-relaxed text-muted-foreground">
                Filter by speciality or city. Availability and appointment slots are not published
                here — call the hospital to confirm.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search name or speciality"
                  aria-label="Search doctors"
                  className="h-12 bg-paper pr-11 pl-11"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-3 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-brand-100 hover:text-primary"
                  >
                    <X className="size-3.5" aria-hidden />
                  </button>
                ) : null}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[0.5625rem] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                    Speciality
                  </span>
                  <select
                    value={specialty}
                    onChange={(event) => setSpecialty(event.target.value)}
                    className="h-10 rounded-xl border border-input bg-paper px-3 text-[0.8125rem] font-medium text-ink outline-none focus-visible:ring-3 focus-visible:ring-ring/20"
                  >
                    <option value="all">All specialities</option>
                    {SPECIALTIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[0.5625rem] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                    City
                  </span>
                  <select
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    className="h-10 rounded-xl border border-input bg-paper px-3 text-[0.8125rem] font-medium text-ink outline-none focus-visible:ring-3 focus-visible:ring-ring/20"
                  >
                    <option value="all">All cities</option>
                    {LOCATIONS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <p className="nums text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase">
              Showing {filtered.length} of {DOCTORS.length} consultants
            </p>
            {hasFilters ? (
              <button
                type="button"
                onClick={clear}
                className="flex items-center gap-1.5 text-[0.6875rem] font-semibold text-clay hover:underline"
              >
                <X className="size-3" aria-hidden />
                Clear filters
              </button>
            ) : null}
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-line bg-card px-6 py-16 text-center">
              <p className="display text-2xl text-ink">No consultant matches that search.</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Try a broader speciality or clear the city filter.
              </p>
              <Button type="button" variant="outline" size="sm" className="mt-5" onClick={clear}>
                Clear filters
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((doctor, index) => (
                <Reveal key={`${doctor.name}-${doctor.specialty}`} delay={(index % 6) * 45}>
                  <article className="group flex h-full flex-col rounded-3xl border border-line bg-card p-6 transition-[border-color,transform,box-shadow] duration-500 hover:-translate-y-1 hover:border-clay/35 hover:shadow-card">
                    <div className="flex items-start justify-between gap-3">
                      <span className="display grid size-14 place-items-center rounded-full border border-line bg-paper text-xl text-brand-700 transition-colors duration-500 group-hover:border-clay/30 group-hover:bg-clay group-hover:text-white">
                        {initials(doctor.name)}
                      </span>
                      <span className="rounded-full border border-line px-2.5 py-1 text-[0.5rem] font-bold tracking-[0.1em] text-muted-foreground uppercase">
                        {doctor.specialty}
                      </span>
                    </div>
                    <h3 className="display mt-6 text-[1.4rem] leading-tight text-ink">{doctor.name}</h3>
                    <p className="mt-2 text-[0.75rem] leading-relaxed text-muted-foreground">
                      {doctor.qualifications}
                    </p>
                    <p className="mt-auto flex items-center gap-1.5 border-t border-line pt-4 text-[0.6875rem] text-muted-foreground">
                      <MapPin className="size-3 text-brand-400" aria-hidden />
                      {doctor.locations.join(" · ")}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          )}

          <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">
            Source: sono-doctors.php, verified 5 December 2026. Duplicate city listings on the
            reference site are combined here. Call {HOSPITAL_CONTACT.phonePrimary} to confirm a
            consultant&apos;s availability.
          </p>
        </div>
      </section>

      <section className="pb-20">
        <div className="shell">
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-950 p-8 text-white sm:p-10">
            <div aria-hidden className="scan-rings pointer-events-none absolute inset-0 opacity-50" />
            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <p className="eyebrow text-clay-soft">Need help choosing?</p>
                <h2 className="display mt-3 text-[2rem] leading-tight text-white sm:text-[2.5rem]">
                  Speak to the hospital team.
                </h2>
                <p className="mt-2 text-sm text-brand-100/65">
                  24x7 support for emergencies; appointments confirmed by phone.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="inverse" size="lg" className="h-11">
                  <a href={`tel:+91${HOSPITAL_CONTACT.phonePrimary}`}>Call the hospital</a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-11 border-white/20 bg-transparent text-white hover:border-white/40 hover:bg-white/10 hover:text-white"
                >
                  <Link to="/contact">
                    Contact
                    <ArrowRight aria-hidden />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
