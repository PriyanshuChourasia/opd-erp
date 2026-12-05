import type { LucideIcon } from "lucide-react";
import { ArrowDownRightIcon, ArrowUpRightIcon } from "lucide-react";

import { Sparkline } from "@/components/charts/sparkline";
import type { Metric } from "@/features/dashboard/types";
import { cn } from "@/lib/utils";

export function StatCard({
  metric,
  icon: Icon,
  index = 0,
}: {
  metric: Metric;
  icon: LucideIcon;
  index?: number;
}) {
  const positive = metric.change >= 0;
  const ChangeIcon = positive ? ArrowUpRightIcon : ArrowDownRightIcon;

  return (
    <div
      className="group relative overflow-hidden rounded-xl border border-border bg-card p-4 shadow-card transition-colors hover:border-foreground/15"
      style={{ animationDelay: `${index * 45}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.75rem] font-medium text-muted-foreground">{metric.label}</p>
          <p className="mt-2 text-[1.6rem] leading-none font-semibold tracking-[-0.04em] tabular">
            {metric.display}
          </p>
        </div>
        <span className="grid size-8 place-items-center rounded-lg border border-border bg-muted/50 text-muted-foreground transition-colors group-hover:text-foreground">
          <Icon className="size-4" />
        </span>
      </div>
      <div className="mt-5 flex items-end justify-between gap-3">
        <div className="flex items-center gap-1.5 text-[0.6875rem]">
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded px-1 py-0.5 font-semibold",
              positive
                ? "bg-success-soft text-success"
                : "bg-destructive/10 text-destructive",
            )}
          >
            <ChangeIcon className="size-3" />
            {positive ? "+" : ""}
            {metric.change}%
          </span>
          <span className="text-muted-foreground">{metric.changeLabel}</span>
        </div>
        <span className={positive ? "text-accent-strong" : "text-destructive"}>
          <Sparkline values={metric.series} positive={positive} />
        </span>
      </div>
    </div>
  );
}
