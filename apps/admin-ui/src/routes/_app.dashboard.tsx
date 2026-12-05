import { createFileRoute } from "@tanstack/react-router";

import { dashboardService } from "@/features/dashboard/api/dashboard.service";
import { DashboardPage } from "@/features/dashboard/dashboard-page";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_app/dashboard")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData({
      queryKey: queryKeys.dashboard,
      queryFn: () => dashboardService.get(),
    }),
  component: DashboardPage,
});
