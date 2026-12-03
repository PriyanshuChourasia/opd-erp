import * as React from "react";

import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
  /** `center` is used by the single-column bands, `between` by catalogue rows. */
  align?: "between" | "center";
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  actions,
  className,
  align = "between",
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5",
        align === "between" && "md:flex-row md:items-end md:justify-between",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      <div className={cn("flex flex-col gap-2.5", align === "center" && "items-center")}>
        {eyebrow ? <span className="eyebrow text-brand-500">{eyebrow}</span> : null}
        <h2 className="display text-[1.75rem] leading-[1.1] text-ink sm:text-[2.125rem] lg:text-[2.5rem]">
          {title}
        </h2>
        {description ? (
          <p
            className={cn(
              "max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]",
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
