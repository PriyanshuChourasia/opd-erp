import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface CarouselRailProps {
  children: React.ReactNode;
  className?: string;
  ariaLabel: string;
}

/**
 * Horizontally scrollable rail with arrow controls. Arrows dim at the ends
 * instead of disappearing, and the rail itself keeps native touch scrolling.
 */
export function CarouselRail({ children, className, ariaLabel }: CarouselRailProps) {
  const railRef = React.useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = React.useState(true);
  const [atEnd, setAtEnd] = React.useState(false);

  const sync = React.useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    setAtStart(rail.scrollLeft <= 4);
    setAtEnd(rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4);
  }, []);

  React.useEffect(() => {
    sync();
    const rail = railRef.current;
    if (!rail) return;

    rail.addEventListener("scroll", sync, { passive: true });
    const observer = new ResizeObserver(sync);
    observer.observe(rail);

    return () => {
      rail.removeEventListener("scroll", sync);
      observer.disconnect();
    };
  }, [sync]);

  const scrollBy = (direction: 1 | -1) => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({ left: direction * Math.min(rail.clientWidth * 0.85, 720), behavior: "smooth" });
  };

  return (
    <div className={cn("relative", className)}>
      <div
        ref={railRef}
        role="region"
        aria-label={ariaLabel}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      <div className="mt-4 flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label="Scroll left"
          disabled={atStart}
          onClick={() => scrollBy(-1)}
          className="rounded-full disabled:opacity-40"
        >
          <ChevronLeft />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label="Scroll right"
          disabled={atEnd}
          onClick={() => scrollBy(1)}
          className="rounded-full disabled:opacity-40"
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}
