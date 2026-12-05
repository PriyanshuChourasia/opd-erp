import type { Metric, TrendPoint } from "@/features/dashboard/types";

export const seedMetrics: Metric[] = [
  {
    id: "total_users",
    label: "Total users",
    value: 12480,
    display: "12,480",
    change: 8.2,
    changeLabel: "vs. last month",
    series: [58, 63, 60, 68, 72, 78, 81, 86, 92, 97, 104, 112],
  },
  {
    id: "active_users",
    label: "Active users",
    value: 9842,
    display: "9,842",
    change: 4.6,
    changeLabel: "30-day active",
    series: [72, 69, 74, 76, 78, 74, 81, 84, 86, 83, 89, 94],
  },
  {
    id: "documents",
    label: "Documents",
    value: 3214,
    display: "3,214",
    change: 12.4,
    changeLabel: "vs. last month",
    series: [40, 42, 46, 44, 50, 55, 57, 63, 64, 70, 74, 82],
  },
  {
    id: "storage",
    label: "Storage used",
    value: 68.4,
    display: "68.4%",
    change: 2.1,
    changeLabel: "of 512 GB quota",
    series: [54, 56, 57, 59, 60, 62, 63, 64, 66, 67, 68, 68.4],
  },
];

export const seedUserGrowth: TrendPoint[] = [
  { label: "Jan", value: 420 },
  { label: "Feb", value: 468 },
  { label: "Mar", value: 512 },
  { label: "Apr", value: 604 },
  { label: "May", value: 688 },
  { label: "Jun", value: 744 },
  { label: "Jul", value: 820 },
  { label: "Aug", value: 902 },
  { label: "Sep", value: 1048 },
  { label: "Oct", value: 1126 },
  { label: "Nov", value: 1184 },
  { label: "Dec", value: 1260 },
];
