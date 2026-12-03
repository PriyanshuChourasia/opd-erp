import { Link } from "@tanstack/react-router";

import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
}

/**
 * Original Sonoscan mark: a scan pulse — a quiet outer ring, a bright inner arc
 * and a signal dot. Drawn in SVG so it stays crisp at every size.
 */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      role="img"
      aria-label="Sonoscan"
      className={cn("size-9", className)}
    >
      <rect width="40" height="40" rx="12" className="fill-brand-800" />
      <circle
        cx="20"
        cy="20"
        r="12.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        className="text-brand-200"
        opacity="0.55"
      />
      <path
        d="M20 10.5a9.5 9.5 0 0 1 9.5 9.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        className="text-brand-100"
      />
      <path
        d="M20 15a5 5 0 0 1 5 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        className="text-mint-400"
      />
      <circle cx="20" cy="20" r="2.1" className="fill-mint-400" />
    </svg>
  );
}

interface LogoProps {
  /** `light` sits on dark surfaces, `dark` on white surfaces. */
  tone?: "light" | "dark";
  className?: string;
  withWordmark?: boolean;
}

export function Logo({ tone = "dark", className, withWordmark = true }: LogoProps) {
  return (
    <Link
      to="/"
      aria-label="Sonoscan — home"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
        className,
      )}
    >
      <BrandMark className="size-9 transition-transform duration-300 group-hover:scale-[1.04]" />
      {withWordmark ? (
        <span
          className={cn(
            "text-[1.0625rem] leading-none font-extrabold tracking-[-0.035em]",
            tone === "light" ? "text-white" : "text-ink",
          )}
        >
          sono<span className={tone === "light" ? "text-mint-400" : "text-brand-500"}>scan</span>
        </span>
      ) : null}
    </Link>
  );
}
