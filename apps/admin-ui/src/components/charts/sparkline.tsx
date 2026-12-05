import { useId } from "react";

import { cn } from "@/lib/utils";

export function Sparkline({
  values,
  className,
  positive = true,
}: {
  values: number[];
  className?: string;
  positive?: boolean;
}) {
  const gradientId = useId().replace(/:/g, "");
  if (values.length < 2) return null;
  const width = 104;
  const height = 32;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * width;
    const y = height - ((value - min) / range) * (height - 6) - 3;
    return [x, y] as const;
  });
  const line = points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
  const area = `M0,${height} L${line.replaceAll(" ", " L")} L${width},${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cn("h-8 w-24 overflow-visible", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.18" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradientId})`} />
      <polyline
        points={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={positive ? 0.9 : 0.75}
      />
      <circle
        cx={points[points.length - 1]?.[0]}
        cy={points[points.length - 1]?.[1]}
        r="2"
        fill="currentColor"
      />
    </svg>
  );
}
