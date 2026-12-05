import { createFileRoute, notFound } from "@tanstack/react-router";

import { requirePermission } from "@/features/auth/guards";
import { rolesService } from "@/features/roles/api/roles.service";
import { usersService } from "@/features/users/api/users.service";
import { UserEditPage } from "@/features/users/user-edit-page";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_app/users/$userId/edit")({
  beforeLoad: ({ location }) => {
    requirePermission("users.write", location.href);
  },
  loader: async ({ context, params }) => {
    const user = await context.queryClient.ensureQueryData({
      queryKey: queryKeys.users.detail(params.userId),
      queryFn: () => usersService.get(params.userId),
    });
    if (!user) throw notFound();
    await context.queryClient.ensureQueryData({
      queryKey: queryKeys.roles.list,
      queryFn: () => rolesService.list(),
    });
    await context.queryClient.ensureQueryData({
      queryKey: queryKeys.roles.detail(user.roleId),
      queryFn: () => rolesService.get(user.roleId),
    });
  },
  component: UserEditRoute,
});

function UserEditRoute() {
  const { userId } = Route.useParams();
  return <UserEditPage userId={userId} />;
}
