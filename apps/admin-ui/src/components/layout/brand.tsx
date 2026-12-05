import { cn } from "@/lib/utils";

export function BrandMark({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden
      className={cn("size-7", className)}
      fill="none"
    >
      <rect width="32" height="32" rx="8" className={inverted ? "fill-white" : "fill-foreground"} />
      <path
        d="M9 10.5 16 7l7 3.5v11L16 25l-7-3.5v-11Z"
        className={inverted ? "stroke-[#0b0c10]" : "stroke-background/80"}
        strokeWidth="1.5"
      />
      <path d="M9 10.5 16 14l7-3.5M16 14v11" className={inverted ? "stroke-[#0b0c10]" : "stroke-background/80"} strokeWidth="1.5" />
      <circle cx="16" cy="14" r="1.6" className={inverted ? "fill-[#0b0c10]" : "fill-background"} />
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
              "block truncate text-[0.9375rem] leading-4 font-semibold tracking-[-0.02em]",
              inverted ? "text-white" : "text-foreground",
            )}
          >
            Admin
          </span>
          <span
            className={cn(
              "mt-1 block truncate text-[0.5625rem] leading-none font-semibold tracking-[0.13em] uppercase",
              inverted ? "text-white/45" : "text-muted-foreground",
            )}
          >
            Control plane
          </span>
        </span>
      ) : null}
    </span>
  );
}
