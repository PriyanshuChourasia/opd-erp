import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { ConditionIcon } from "@/components/common/condition-icon";
import type { HealthCondition } from "@/types/catalog";

export function ConditionTile({ condition }: { condition: HealthCondition }) {
  return (
    <Link
      to="/health-conditions/$conditionId"
      params={{ conditionId: condition.slug }}
      className="group flex min-w-[8.75rem] flex-1 flex-col items-center gap-3 rounded-3xl border border-border bg-card px-4 py-5 text-center transition-[border-color,background-color,transform] duration-300 outline-none hover:-translate-y-0.5 hover:border-brand-200 hover:bg-brand-25 focus-visible:ring-3 focus-visible:ring-ring/25"
    >
      <span className="grid size-11 place-items-center rounded-full border border-brand-100 bg-brand-25 text-brand-500 transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
        <ConditionIcon name={condition.icon} className="size-5" />
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="text-xs font-semibold text-ink">{condition.name}</span>
        <span className="text-[0.625rem] text-muted-foreground">
          {condition.testIds.length} sample tests
        </span>
      </span>
      <ArrowUpRight
        className="size-3.5 text-brand-300 opacity-0 transition-opacity group-hover:opacity-100"
        aria-hidden
      />
    </Link>
  );
}
