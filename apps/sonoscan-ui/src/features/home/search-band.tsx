import { Search, SlidersHorizontal } from "lucide-react";

import { Reveal } from "@/components/common/reveal";
import { HeroSearch } from "./hero-search";

export function SearchBand() {
  return (
    <section className="relative z-10 -mt-10 sm:-mt-12" aria-labelledby="search-band-heading">
      <div className="shell">
        <Reveal>
          <div className="rounded-[1.75rem] border border-line bg-card p-5 shadow-float sm:p-6 lg:p-7">
            <div className="grid gap-6 lg:grid-cols-[0.34fr_0.66fr] lg:items-center lg:gap-10">
              <div className="flex flex-col gap-2">
                <span className="eyebrow flex items-center gap-2 text-clay">
                  <SlidersHorizontal className="size-3" aria-hidden />
                  Find a test
                </span>
                <h2
                  id="search-band-heading"
                  className="display text-[1.75rem] leading-[1.06] text-ink sm:text-[2rem]"
                >
                  Start with a <span className="text-clay italic">panel</span>, not a queue.
                </h2>
                <p className="max-w-xs text-[0.75rem] leading-relaxed text-muted-foreground">
                  Search the sample catalogue by test or health package. Prices and turnaround remain
                  clearly labelled as sample data.
                </p>
              </div>

              <div className="flex items-end gap-2">
                <Search className="mb-3 hidden size-4 shrink-0 text-clay sm:block" aria-hidden />
                <div className="min-w-0 flex-1">
                  <HeroSearch />
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
