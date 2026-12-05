import * as React from "react";
import { Link } from "@tanstack/react-router";

import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
}

/**
 * Sonoscan signal mark: concentric scan rings, a solid teal arc and a copper
 * pulse dot. Drawn in SVG so it stays crisp from favicon to hero scale.
 */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-label="Sonoscan"
      className={cn("size-10", className)}
    >
      <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.24" />
      <circle cx="24" cy="24" r="15.5" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.35" />
      <path
        d="M24 8.5a15.5 15.5 0 0 1 15.5 15.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M24 16a8 8 0 0 1 8 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        className="text-clay"
      />
      <circle cx="24" cy="24" r="2.6" className="fill-clay" />
    </svg>
  );
}

interface LogoProps {
  /** `light` sits on dark surfaces, `dark` on paper surfaces. */
  tone?: "light" | "dark";
  className?: string;
  withWordmark?: boolean;
}

export function Logo({ tone = "dark", className, withWordmark = true }: LogoProps) {
  return (
    <Link
      to="/"
      aria-label="Sonoscan Hospital — home"
      className={cn(
        "group inline-flex items-center gap-3 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
        className,
      )}
    >
      <BrandMark
        className={cn(
          "size-10 shrink-0 transition-transform duration-500 group-hover:rotate-12",
          tone === "light" ? "text-brand-100" : "text-brand-800",
        )}
      />
      {withWordmark ? (
        <span className="flex flex-col gap-1">
          <span
            className={cn(
              "text-[0.9375rem] leading-none font-extrabold tracking-[0.22em] uppercase",
              tone === "light" ? "text-white" : "text-ink",
            )}
          >
            Sonoscan
          </span>
          <span
            className={cn(
              "text-[0.5rem] leading-none font-semibold tracking-[0.16em] uppercase",
              tone === "light" ? "text-brand-200/80" : "text-muted-foreground",
            )}
          >
            Diagnostic · Hospital
          </span>
        </span>
      ) : null}
    </Link>
  );
}
