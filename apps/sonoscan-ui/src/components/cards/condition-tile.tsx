import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { ConditionIcon } from "@/components/common/condition-icon";
import type { HealthCondition } from "@/types/catalog";

export function ConditionTile({ condition }: { condition: HealthCondition }) {
  return (
    <Link
      to="/health-conditions/$conditionId"
      params={{ conditionId: condition.slug }}
      className="group flex h-full min-w-0 flex-col gap-4 rounded-2xl border border-line bg-card p-4 transition-[border-color,background-color,transform] duration-500 outline-none hover:-translate-y-1 hover:border-clay/35 hover:bg-brand-25 focus-visible:ring-3 focus-visible:ring-ring/25"
    >
      <span className="grid size-10 place-items-center rounded-full border border-line bg-paper text-brand-600 transition-colors duration-500 group-hover:border-clay/30 group-hover:bg-clay group-hover:text-white">
        <ConditionIcon name={condition.icon} className="size-[1.125rem]" />
      </span>
      <span className="flex items-start justify-between gap-2">
        <span className="flex flex-col gap-1">
          <span className="text-[0.8125rem] leading-snug font-semibold text-ink">{condition.name}</span>
          <span className="nums text-[0.625rem] text-muted-foreground">
            {condition.testIds.length} sample tests
          </span>
        </span>
        <ArrowUpRight
          className="mt-0.5 size-3.5 shrink-0 text-muted-foreground/40 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-clay"
          aria-hidden
        />
      </span>
    </Link>
  );
}
