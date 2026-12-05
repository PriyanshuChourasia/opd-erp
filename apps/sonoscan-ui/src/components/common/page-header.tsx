import * as React from "react";
import { Clock3 } from "lucide-react";

import { cn } from "@/lib/utils";

interface PageHeaderProps {
  breadcrumb?: React.ReactNode;
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}

/** Shared masthead for inner pages: warm paper, serif scale and quiet identity meta. */
export function PageHeader({
  breadcrumb,
  eyebrow,
  title,
  description,
  children,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "paper-texture relative overflow-hidden border-b border-line bg-paper",
        className,
      )}
    >
      <div className="shell relative py-12 sm:py-16 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
          <div className="flex flex-col">
            {breadcrumb ? <div className="mb-8">{breadcrumb}</div> : null}

            <div className="flex max-w-3xl flex-col gap-5">
              {eyebrow ? (
                <span className="flex items-center gap-3">
                  <span aria-hidden className="h-px w-8 bg-clay" />
                  <span className="eyebrow text-clay">{eyebrow}</span>
                </span>
              ) : null}
              <h1 className="display text-[2.6rem] leading-[0.98] text-ink sm:text-[3.5rem] lg:text-[4.25rem]">
                {title}
              </h1>
              {description ? (
                <p className="max-w-xl text-sm leading-relaxed text-ink-soft/85 sm:text-[0.9375rem]">
                  {description}
                </p>
              ) : null}
            </div>
          </div>

          <div className="hidden flex-col gap-4 border-l border-line pl-8 lg:flex">
            <p className="index-mark">Sonoscan Hospital</p>
            <p className="text-[0.6875rem] leading-relaxed tracking-[0.08em] text-muted-foreground uppercase">
              Diagnostic · Outdoor · Hospital
              <br />
              Malda, West Bengal · Since 1990
            </p>
            <p className="flex items-center gap-2 border-t border-line pt-4 text-[0.6875rem] font-semibold text-ink-soft">
              <Clock3 className="size-3.5 text-clay" aria-hidden />
              24x7 emergency & critical care
            </p>
          </div>
        </div>

        {children ? <div className="mt-9 max-w-4xl">{children}</div> : null}
      </div>
    </header>
  );
}
