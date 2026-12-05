import { useId } from "react";

import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface DonutSlice {
  id: string;
  label: string;
  value: number;
  color: string;
}

export function DonutChart({
  slices,
  centerLabel,
  centerValue,
  className,
}: {
  slices: DonutSlice[];
  centerLabel: string;
  centerValue: string;
  className?: string;
}) {
  const titleId = useId();
  const size = 160;
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = slices.reduce((sum, slice) => sum + slice.value, 0) || 1;
  let offset = 0;

  return (
    <div className={cn("relative size-40", className)}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="size-full -rotate-90"
        role="img"
        aria-labelledby={titleId}
      >
        <title id={titleId}>
          Storage allocation:{" "}
          {slices.map((slice) => `${slice.label} ${formatBytes(slice.value)}`).join(", ")}
        </title>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--muted)"
          strokeWidth={stroke}
        />
        {slices.map((slice) => {
          const fraction = slice.value / total;
          const dash = Math.max(fraction * circumference - 2.5, 0);
          const circle = (
            <circle
              key={slice.id}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={slice.color}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
              className="transition-[stroke-dasharray] duration-500"
            />
          );
          offset += fraction * circumference;
          return circle;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[0.6875rem] font-medium text-muted-foreground">{centerLabel}</span>
        <span className="mt-0.5 text-xl font-semibold tracking-[-0.03em] tabular">{centerValue}</span>
      </div>
    </div>
  );
}
