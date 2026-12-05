import * as React from "react";

import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
  /** Optional editorial section number, e.g. "02". */
  index?: string;
  /** `center` is used by the single-column bands, `between` by catalogue rows. */
  align?: "between" | "center";
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  actions,
  className,
  index,
  align = "between",
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        align === "between" && "md:flex-row md:items-end md:justify-between",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      <div className={cn("flex max-w-3xl flex-col gap-3", align === "center" && "items-center")}>
        {eyebrow || index ? (
          <span className="flex items-center gap-3">
            {index ? <span className="index-mark">{index}</span> : null}
            {index ? <span aria-hidden className="h-px w-6 bg-clay/70" /> : null}
            {eyebrow ? <span className="eyebrow text-clay">{eyebrow}</span> : null}
          </span>
        ) : null}
        <h2 className="display text-[2rem] leading-[1.04] text-ink sm:text-[2.6rem] lg:text-[3.1rem]">
          {title}
        </h2>
        {description ? (
          <p
            className={cn(
              "max-w-2xl text-sm leading-relaxed text-ink-soft/80 sm:text-[0.9375rem]",
              align === "center" && "mx-auto",
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}
