import { createFileRoute } from "@tanstack/react-router";

import { requirePermission } from "@/features/auth/guards";
import { rolesService } from "@/features/roles/api/roles.service";
import { RolesPage } from "@/features/roles/roles-page";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_app/roles/")({
  beforeLoad: ({ location }) => {
    requirePermission("roles.read", location.href);
  },
  loader: ({ context }) =>
    context.queryClient.ensureQueryData({
      queryKey: queryKeys.roles.list,
      queryFn: () => rolesService.list(),
    }),
  component: RolesPage,
});
