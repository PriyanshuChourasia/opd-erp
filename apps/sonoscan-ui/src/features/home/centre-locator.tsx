import * as React from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Clock3, MapPin, Navigation, Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SampleNote } from "@/components/common/sample-note";
import { SectionHeading } from "@/components/common/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useCentres } from "@/hooks/use-centres";

const CITY_CHIPS = ["Mumbai", "Pune", "Bengaluru", "Hyderabad"];

export function CentreLocatorSection() {
  const navigate = useNavigate();
  const [location, setLocation] = React.useState("");
  const debouncedLocation = useDebouncedValue(location, 300);
  const { data, isPending } = useCentres({ location: debouncedLocation });
  const centres = data?.slice(0, 3) ?? [];

  return (
    <section className="section bg-surface" aria-labelledby="locator-heading">
      <div className="shell flex flex-col gap-8">
        <SectionHeading
          eyebrow="Find a centre"
          title={
            <span id="locator-heading">
              A Sonoscan centre, <span className="text-brand-500 italic">nearby</span>.
            </span>
          }
          description="Enter a city or PIN code to preview the locator. Every address in this prototype is a placeholder."
          actions={
            <Button asChild variant="outline" size="sm">
              <Link to="/centres">
                All centres
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          }
        />

        <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="flex flex-col gap-4 rounded-3xl border border-border bg-white p-6">
            <form
              className="flex flex-col gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                void navigate({
                  to: "/centres",
                  search: { location: location.trim() || undefined },
                });
              }}
            >
              <label
                htmlFor="locator-input"
                className="text-[0.8125rem] font-semibold text-ink"
              >
                City or PIN code
              </label>
              <div className="flex gap-2">
                <Input
                  id="locator-input"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="e.g. Mumbai or 400069"
                  className="h-11"
                  autoComplete="postal-code"
                />
                <Button type="submit" size="icon" aria-label="Search centres">
                  <Search aria-hidden />
                </Button>
              </div>
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-[0.6875rem] font-semibold text-muted-foreground">
                <Navigation className="size-3" aria-hidden />
                Try
              </span>
              {CITY_CHIPS.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => setLocation(city)}
                  className="rounded-full border border-border px-2.5 py-1 text-[0.6875rem] font-medium text-muted-foreground transition-colors hover:border-brand-200 hover:bg-brand-25 hover:text-primary"
                >
                  {city}
                </button>
              ))}
            </div>

            <SampleNote>
              Locations, phone numbers and opening hours are sample records for the locator UI.
            </SampleNote>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-muted-foreground">
                {isPending
                  ? "Searching sample centres…"
                  : `${centres.length} sample ${centres.length === 1 ? "centre" : "centres"} match`}
              </p>
              {location ? (
                <button
                  type="button"
                  onClick={() => setLocation("")}
                  className="text-[0.6875rem] font-semibold text-brand-500 hover:underline"
                >
                  Clear filter
                </button>
              ) : null}
            </div>

            {isPending ? (
              Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-[5.75rem] rounded-3xl" />
              ))
            ) : centres.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border bg-white p-6 text-sm text-muted-foreground">
                No sample centre matches “{location}”. Try Mumbai, Pune or a six-digit PIN.
              </div>
            ) : (
              centres.map((centre) => (
                <article
                  key={centre.id}
                  className="flex items-start justify-between gap-4 rounded-3xl border border-border bg-white p-4 transition-colors hover:border-brand-200"
                >
                  <div className="flex min-w-0 gap-3">
                    <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-brand-25 text-brand-500">
                      <MapPin className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-[0.8125rem] font-semibold text-ink">
                          {centre.name}
                        </h3>
                        <Badge variant="outline" className="text-[0.5625rem]">
                          Sample
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-[0.6875rem] text-muted-foreground">
                        {centre.address} · {centre.pincode}
                      </p>
                      <p className="mt-1.5 flex items-center gap-1 text-[0.6875rem] text-muted-foreground">
                        <Clock3 className="size-3" aria-hidden />
                        {centre.hours}
                      </p>
                    </div>
                  </div>
                  <Button asChild variant="ghost" size="sm" className="shrink-0">
                    <Link to="/centres">Details</Link>
                  </Button>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
