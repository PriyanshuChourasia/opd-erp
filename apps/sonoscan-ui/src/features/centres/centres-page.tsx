import * as React from "react";
import { Link } from "@tanstack/react-router";
import { Clock3, MapPin, Navigation, Phone, Search, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState } from "@/components/common/states";
import { PageHeader } from "@/components/common/page-header";
import { Reveal } from "@/components/common/reveal";
import { SampleNote } from "@/components/common/sample-note";
import { Skeleton } from "@/components/ui/skeleton";
import { CENTRE_CITIES } from "@/data/centres";
import { NETWORK_LOCATIONS } from "@/data/hospital";
import { useBookingDialog } from "@/features/booking/booking-context";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useCentres } from "@/hooks/use-centres";
import { cn } from "@/lib/utils";

export function CentresPage({ initialLocation }: { initialLocation?: string }) {
  const [location, setLocation] = React.useState(initialLocation ?? "");

  React.useEffect(() => {
    setLocation(initialLocation ?? "");
  }, [initialLocation]);

  const debounced = useDebouncedValue(location, 250);
  const { data, isPending, isError, refetch } = useCentres({ location: debounced });
  const { openBooking } = useBookingDialog();
  const centres = data ?? [];

  return (
    <>
      <PageHeader
        breadcrumb={
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[0.6875rem] text-muted-foreground">
            <Link to="/" className="transition-colors hover:text-clay">
              Home
            </Link>
            <span aria-hidden>/</span>
            <span className="font-semibold text-ink">Centres</span>
          </nav>
        }
        eyebrow="Our network"
        title={
          <>
            Care, <span className="text-clay italic">closer</span> than you think.
          </>
        }
        description="Sonoscan serves patients across Kolkata, Malda, Balurghat and Gangarampur. The locator below is a clearly labelled prototype; the city list above it is the verified network."
      />

      <section className="section">
        <div className="shell flex flex-col gap-12">
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow text-clay">Verified network</p>
                <h2 className="display mt-2 text-[2rem] leading-tight text-ink sm:text-[2.6rem]">
                  Four cities, one standard.
                </h2>
              </div>
              <Button asChild variant="outline" size="sm" className="bg-transparent">
                <Link to="/home-collection">
                  Book home collection
                  <Navigation aria-hidden />
                </Link>
              </Button>
            </div>

            <div className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
              {NETWORK_LOCATIONS.map((item, index) => (
                <Reveal key={item.city} delay={index * 50}>
                  <article className="flex h-full flex-col gap-2 bg-card p-6">
                    <div className="flex items-start justify-between">
                      <span className="grid size-9 place-items-center rounded-full bg-paper text-clay">
                        <MapPin className="size-4" aria-hidden />
                      </span>
                      <span className="index-mark nums text-xs">0{index + 1}</span>
                    </div>
                    <h3 className="display mt-8 text-[1.8rem] leading-none text-ink">{item.city}</h3>
                    <p className="text-[0.75rem] font-semibold text-brand-600">{item.label}</p>
                    <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">{item.detail}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="grid gap-8 rounded-3xl border border-line bg-card p-6 lg:grid-cols-[0.85fr_1.15fr] lg:p-8">
            <div>
              <div className="flex items-center justify-between gap-3">
                <p className="eyebrow text-clay">Prototype locator</p>
                <Badge variant="warn">Sample records</Badge>
              </div>
              <h2 className="display mt-3 text-[1.9rem] leading-tight text-ink">
                Try the search experience.
              </h2>
              <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted-foreground">
                These records are placeholders used to demonstrate the locator UI. They are not real
                Sonoscan addresses and must not be used for travel or care decisions.
              </p>

              <div className="relative mt-6">
                <Search
                  className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <Input
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="Search by city, area or PIN code"
                  aria-label="Search sample diagnostic centres"
                  className="h-12 bg-paper pr-11 pl-11"
                  autoComplete="postal-code"
                />
                {location ? (
                  <button
                    type="button"
                    onClick={() => setLocation("")}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-3 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-brand-100 hover:text-primary"
                  >
                    <X className="size-3.5" aria-hidden />
                  </button>
                ) : null}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {CENTRE_CITIES.map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setLocation(location === city ? "" : city)}
                    aria-pressed={location === city}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-[0.6875rem] font-semibold transition-colors",
                      location === city
                        ? "border-brand-950 bg-brand-950 text-white"
                        : "border-line bg-paper text-muted-foreground hover:border-clay/40 hover:text-clay",
                    )}
                  >
                    {city}
                  </button>
                ))}
              </div>

              <SampleNote className="mt-6">
                Sample data only. No real Sonoscan centre is represented by these records.
              </SampleNote>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
                <p className="nums text-[0.625rem] tracking-[0.1em] text-muted-foreground uppercase">
                  {isPending
                    ? "Searching sample centres…"
                    : `${centres.length} sample ${centres.length === 1 ? "centre" : "centres"}${location ? ` for “${location}”` : ""}`}
                </p>
                {location ? (
                  <button
                    type="button"
                    onClick={() => setLocation("")}
                    className="text-[0.625rem] font-semibold text-clay hover:underline"
                  >
                    Clear
                  </button>
                ) : null}
              </div>

              {isPending ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-28 rounded-2xl" />
                ))
              ) : isError ? (
                <ErrorState description="The sample centre directory could not be loaded." onRetry={() => void refetch()} />
              ) : centres.length === 0 ? (
                <EmptyState
                  title="No sample centre matches that search"
                  description="Try a city name or a six-digit PIN code. The sample directory is clearly separate from the verified network above."
                  action={
                    <Button type="button" variant="outline" size="sm" onClick={() => setLocation("")}>
                      Clear search
                    </Button>
                  }
                />
              ) : (
                centres.map((centre) => (
                  <article
                    key={centre.id}
                    className="flex flex-col gap-3 rounded-2xl border border-line bg-paper p-4 transition-colors hover:border-clay/35"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-card text-brand-600">
                          <MapPin className="size-4" aria-hidden />
                        </span>
                        <div>
                          <h3 className="text-[0.8125rem] font-semibold text-ink">{centre.name}</h3>
                          <p className="mt-0.5 text-[0.6875rem] text-muted-foreground">
                            {centre.address} · {centre.pincode}
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full border border-line px-2 py-0.5 text-[0.5rem] font-bold tracking-[0.1em] text-muted-foreground uppercase">
                        Sample
                      </span>
                    </div>
                    <div className="grid gap-1 text-[0.6875rem] text-muted-foreground sm:grid-cols-2">
                      <p className="flex items-center gap-1.5">
                        <Clock3 className="size-3 text-brand-400" aria-hidden />
                        {centre.hours}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="size-3 text-brand-400" aria-hidden />
                        {centre.phone} · placeholder
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          openBooking({
                            name: centre.name,
                            meta: "Sample centre · placeholder address",
                          })
                        }
                      >
                        Book at this centre
                      </Button>
                      <Button asChild variant="ghost" size="sm">
                        <Link to="/home-collection">Home collection</Link>
                      </Button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
