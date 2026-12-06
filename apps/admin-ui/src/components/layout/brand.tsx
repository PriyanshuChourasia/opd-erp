import { cn } from "@/lib/utils";

/**
 * Clinical cross mark. The tile carries the medical signal; the cross uses the
 * inverse token so both light and dark themes stay legible.
 */
export function BrandMark({
  className,
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-8", className)} fill="none">
      <rect
        width="32"
        height="32"
        rx="9"
        className={inverted ? "fill-white" : "fill-primary"}
      />
      <rect
        x="13"
        y="7.5"
        width="6"
        height="17"
        rx="3"
        className={inverted ? "fill-primary" : "fill-primary-foreground"}
      />
      <rect
        x="7.5"
        y="13"
        width="17"
        height="6"
        rx="3"
        className={inverted ? "fill-primary" : "fill-primary-foreground"}
      />
      <circle cx="25.5" cy="6.5" r="1.75" className="fill-clinical-mint" />
    </svg>
  );
}

export function BrandLockup({
  collapsed = false,
  inverted = false,
  className,
}: {
  collapsed?: boolean;
  inverted?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <BrandMark inverted={inverted} />
      {!collapsed ? (
        <span className="min-w-0">
          <span
            className={cn(
              "block truncate text-[0.9375rem] leading-4 font-semibold tracking-[-0.025em]",
              inverted ? "text-white" : "text-foreground",
            )}
          >
            Sonoscan
          </span>
          <span
            className={cn(
              "mt-1 block truncate text-[0.55rem] leading-none font-semibold tracking-[0.16em] uppercase",
              inverted ? "text-white/60" : "text-primary",
            )}
          >
            Clinical administration
          </span>
        </span>
      ) : null}
    </span>
  );
}
