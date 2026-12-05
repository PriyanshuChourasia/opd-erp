import { useId } from "react";

import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface ChartPoint {
  label: string;
  value: number;
}

export function AreaChart({
  data,
  className,
  height = 236,
  color = "var(--chart-1)",
  yLabel = "Users",
}: {
  data: ChartPoint[];
  className?: string;
  height?: number;
  color?: string;
  yLabel?: string;
}) {
  const gradientId = useId().replace(/:/g, "");
  const width = 720;
  const padding = { top: 18, right: 16, bottom: 30, left: 44 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const values = data.map((point) => point.value);
  const maxValue = Math.max(...values, 1);
  const minValue = 0;
  const roundedMax = Math.ceil(maxValue / 500) * 500 || 500;
  const steps = 4;

  const points = data.map((point, index) => {
    const x = padding.left + (index / Math.max(data.length - 1, 1)) * plotWidth;
    const y =
      padding.top + plotHeight - ((point.value - minValue) / (roundedMax - minValue)) * plotHeight;
    return { ...point, x, y };
  });

  const line = points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)},${point.y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${padding.left + plotWidth},${padding.top + plotHeight} L${padding.left},${padding.top + plotHeight} Z`;
  const last = points[points.length - 1];

  return (
    <figure className={cn("w-full", className)}>
      <figcaption className="sr-only">
        {yLabel} trend by month.{" "}
        {data.map((point) => `${point.label}: ${formatNumber(point.value)}`).join(", ")}.
      </figcaption>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={`${yLabel} trend, monthly`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.2" />
            <stop offset="100%" stopColor={color} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {Array.from({ length: steps + 1 }).map((_, index) => {
          const y = padding.top + (plotHeight / steps) * index;
          const value = Math.round(roundedMax - (roundedMax / steps) * index);
          return (
            <g key={index}>
              <line
                x1={padding.left}
                x2={padding.left + plotWidth}
                y1={y}
                y2={y}
                stroke="var(--border)"
                strokeWidth="1"
                strokeDasharray={index === steps ? "0" : "3 4"}
              />
              <text
                x={padding.left - 10}
                y={y + 3}
                textAnchor="end"
                fontSize="9.5"
                fill="var(--muted-foreground)"
              >
                {value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}
              </text>
            </g>
          );
        })}

        <path d={area} fill={`url(#${gradientId})`} />
        <path
          d={line}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((point) => (
          <g key={point.label}>
            <circle cx={point.x} cy={point.y} r="6" fill={color} opacity="0.08" />
            <circle cx={point.x} cy={point.y} r="2" fill="var(--card)" stroke={color} strokeWidth="1.5">
              <title>{`${point.label}: ${formatNumber(point.value)}`}</title>
            </circle>
            <text
              x={point.x}
              y={height - 9}
              textAnchor="middle"
              fontSize="9.5"
              fill="var(--muted-foreground)"
            >
              {point.label}
            </text>
          </g>
        ))}

        {last ? (
          <g>
            <line
              x1={last.x}
              x2={last.x}
              y1={padding.top}
              y2={padding.top + plotHeight}
              stroke={color}
              strokeWidth="1"
              strokeDasharray="2 4"
              opacity="0.35"
            />
            <rect
              x={Math.min(last.x - 22, width - 52)}
              y={Math.max(last.y - 30, 2)}
              width="44"
              height="18"
              rx="4"
              fill="var(--foreground)"
            />
            <text
              x={Math.min(last.x + 0, width - 30)}
              y={Math.max(last.y - 17, 15)}
              textAnchor="middle"
              fontSize="9"
              fontWeight="600"
              fill="var(--background)"
            >
              {formatNumber(last.value)}
            </text>
          </g>
        ) : null}
      </svg>
    </figure>
  );
}
