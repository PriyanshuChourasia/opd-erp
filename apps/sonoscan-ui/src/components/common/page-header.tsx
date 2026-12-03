import * as React from "react";

import { cn } from "@/lib/utils";

interface PageHeaderProps {
  breadcrumb?: React.ReactNode;
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}

/** Shared header band for inner pages, so typography stays consistent. */
export function PageHeader({
  breadcrumb,
  eyebrow,
  title,
  description,
  children,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn("border-b border-border bg-surface", className)}>
      <div className="shell py-10 sm:py-14">
        {breadcrumb ? <div className="mb-5">{breadcrumb}</div> : null}
        <div className="flex max-w-3xl flex-col gap-3">
          {eyebrow ? <span className="eyebrow text-brand-500">{eyebrow}</span> : null}
          <h1 className="display text-[2rem] leading-[1.06] text-ink sm:text-[2.625rem] lg:text-[3rem]">
            {title}
          </h1>
          {description ? (
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
              {description}
            </p>
          ) : null}
        </div>
        {children ? <div className="mt-7">{children}</div> : null}
      </div>
    </header>
  );
}
