import type { DocumentItem } from "@/features/documents/types";

export type ActivityKind =
  | "user"
  | "role"
  | "document"
  | "settings"
  | "security"
  | "storage";

export interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  occurredAt: string;
  kind: ActivityKind;
}

export interface Metric {
  id: string;
  label: string;
  value: number;
  display: string;
  change: number;
  changeLabel: string;
  series: number[];
}

export interface TrendPoint {
  label: string;
  value: number;
}

export interface DashboardSummary {
  metrics: Metric[];
  userGrowth: TrendPoint[];
  storageUsedBytes: number;
  storageQuotaBytes: number;
  storageChange: number;
  activity: ActivityItem[];
  recentDocuments: DocumentItem[];
  generatedAt: string;
}
