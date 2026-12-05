import { createFileRoute, notFound } from "@tanstack/react-router";

import { requirePermission } from "@/features/auth/guards";
import { rolesService } from "@/features/roles/api/roles.service";
import { usersService } from "@/features/users/api/users.service";
import { UserDetailPage } from "@/features/users/user-detail-page";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_app/users/$userId/")({
  beforeLoad: ({ location }) => {
    requirePermission("users.read", location.href);
  },
  loader: async ({ context, params }) => {
    const user = await context.queryClient.ensureQueryData({
      queryKey: queryKeys.users.detail(params.userId),
      queryFn: () => usersService.get(params.userId),
    });
    if (!user) throw notFound();
    await context.queryClient.ensureQueryData({
      queryKey: queryKeys.roles.detail(user.roleId),
      queryFn: () => rolesService.get(user.roleId),
    });
  },
  component: UserDetailRoute,
});

function UserDetailRoute() {
  const { userId } = Route.useParams();
  return <UserDetailPage userId={userId} />;
}
