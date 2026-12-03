import * as React from "react";
import { Link } from "@tanstack/react-router";
import { Clock3, MapPin, Navigation, Phone, Search, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState } from "@/components/common/states";
import { PageHeader } from "@/components/common/page-header";
import { SampleNote } from "@/components/common/sample-note";
import { Skeleton } from "@/components/ui/skeleton";
import { CENTRE_CITIES } from "@/data/centres";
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
        eyebrow="Diagnostic centres"
        title={
          <>
            Find a centre that fits your <span className="text-brand-500 italic">route</span>.
          </>
        }
        description="Every centre record in this prototype is a placeholder — names, addresses, phone numbers and hours are sample data, not real Sonoscan locations."
      >
        <div className="flex flex-col gap-4">
          <div className="relative max-w-xl">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Search by city, area or PIN code"
              aria-label="Search diagnostic centres"
              className="h-12 bg-white pr-11 pl-11 shadow-card"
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

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 flex items-center gap-1.5 text-[0.6875rem] font-bold tracking-[0.1em] text-muted-foreground uppercase">
              <Navigation className="size-3.5" aria-hidden />
              Cities
            </span>
            {CENTRE_CITIES.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => setLocation(location === city ? "" : city)}
                aria-pressed={location === city}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                  location === city
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-white text-muted-foreground hover:border-brand-300 hover:text-primary",
                )}
              >
                {city}
              </button>
            ))}
          </div>
        </div>
      </PageHeader>

      <section className="section">
        <div className="shell flex flex-col gap-6">
          <div className="relative overflow-hidden rounded-3xl border border-brand-100 bg-brand-950 px-6 py-8 text-white sm:px-8">
            <div aria-hidden className="scan-rings absolute inset-0 opacity-70" />
            <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-[0.625rem] font-bold tracking-[0.14em] text-brand-200 uppercase">
                  Map preview
                </p>
                <p className="display mt-1 text-xl text-white sm:text-2xl">
                  A real map arrives with the centre API.
                </p>
                <p className="mt-1 text-xs text-brand-100/70">
                  This panel intentionally shows no fabricated geography.
                </p>
              </div>
              <Button asChild variant="inverse" size="sm">
                <Link to="/home-collection">Book home collection instead</Link>
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold text-muted-foreground">
              {isPending
                ? "Loading sample centres…"
                : `${centres.length} sample ${centres.length === 1 ? "centre" : "centres"}${location ? ` for “${location}”` : ""}`}
            </p>
            {location ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => setLocation("")}>
                Clear filter
              </Button>
            ) : null}
          </div>

          {isPending ? (
            <div className="grid gap-4 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-56 rounded-3xl" />
              ))}
            </div>
          ) : isError ? (
            <ErrorState description="The sample centre directory could not be loaded." onRetry={() => void refetch()} />
          ) : centres.length === 0 ? (
            <EmptyState
              title="No sample centre matches that search"
              description="Try a city name or a six-digit PIN code. The sample directory covers Mumbai, Pune, Bengaluru, Hyderabad, Delhi and Chennai."
              action={
                <Button type="button" variant="outline" size="sm" onClick={() => setLocation("")}>
                  Clear search
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {centres.map((centre) => (
                <article
                  key={centre.id}
                  className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-6 transition-colors hover:border-brand-200"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full bg-brand-25 text-brand-500 ring-1 ring-brand-100">
                        <MapPin className="size-4" aria-hidden />
                      </span>
                      <div>
                        <h2 className="text-sm font-semibold text-ink">{centre.name}</h2>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {centre.address} · {centre.pincode}
                        </p>
                      </div>
                    </div>
                    <Badge variant="warn">Sample</Badge>
                  </div>

                  <div className="grid gap-2 text-xs text-muted-foreground">
                    <p className="flex items-center gap-2">
                      <Clock3 className="size-3.5 text-brand-400" aria-hidden />
                      {centre.hours}
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="size-3.5 text-brand-400" aria-hidden />
                      {centre.phone} · placeholder
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {centre.services.map((service) => (
                      <span
                        key={service}
                        className="rounded-full bg-surface px-2.5 py-1 text-[0.625rem] font-medium text-muted-foreground"
                      >
                        {service}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-border pt-4">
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
              ))}
            </div>
          )}

          <SampleNote>
            No real Sonoscan centre exists in this build. Do not use these records for travel or
            medical decisions.
          </SampleNote>
        </div>
      </section>
    </>
  );
}
