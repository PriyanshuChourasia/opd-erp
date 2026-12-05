import { apiGet } from "@/lib/api/client";
import { isMockMode } from "@/config/site";
import { seedMetrics, seedUserGrowth } from "@/mocks/seed-dashboard";
import { db, delay } from "@/mocks/store";
import type { DashboardSummary } from "../types";

const mockDashboardService = {
  async get(): Promise<DashboardSummary> {
    await delay(260, 480);
    const recentDocuments = [...db.documents]
      .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
      .slice(0, 5);

    return {
      metrics: seedMetrics.map((metric) => ({ ...metric, series: [...metric.series] })),
      userGrowth: seedUserGrowth.map((point) => ({ ...point })),
      storageUsedBytes: db.storage.usedBytes,
      storageQuotaBytes: db.storage.quotaBytes,
      storageChange: 2.1,
      activity: db.activity.slice(0, 6),
      recentDocuments,
      generatedAt: new Date().toISOString(),
    };
  },
};

const httpDashboardService = {
  get: () => apiGet<DashboardSummary>("/dashboard"),
};

export const dashboardService = isMockMode ? mockDashboardService : httpDashboardService;
