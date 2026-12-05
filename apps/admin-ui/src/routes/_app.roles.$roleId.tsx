import { createFileRoute, notFound } from "@tanstack/react-router";

import { requirePermission } from "@/features/auth/guards";
import { rolesService } from "@/features/roles/api/roles.service";
import { RoleDetailPage } from "@/features/roles/role-detail-page";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_app/roles/$roleId")({
  beforeLoad: ({ location }) => {
    requirePermission("roles.read", location.href);
  },
  loader: async ({ context, params }) => {
    const role = await context.queryClient.ensureQueryData({
      queryKey: queryKeys.roles.detail(params.roleId),
      queryFn: () => rolesService.get(params.roleId),
    });
    if (!role) throw notFound();
  },
  component: RoleDetailRoute,
});

function RoleDetailRoute() {
  const { roleId } = Route.useParams();
  return <RoleDetailPage roleId={roleId} />;
}
