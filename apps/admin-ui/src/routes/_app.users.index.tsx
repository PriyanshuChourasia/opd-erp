import { createFileRoute } from "@tanstack/react-router";

import { UsersPage } from "@/features/users/users-page";
import { usersService } from "@/features/users/api/users.service";
import { toUserListParams, usersSearchSchema } from "@/features/users/search";
import { rolesService } from "@/features/roles/api/roles.service";
import { requirePermission } from "@/features/auth/guards";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_app/users/")({
  validateSearch: (search) => usersSearchSchema.parse(search),
  beforeLoad: ({ location }) => {
    requirePermission("users.read", location.href);
  },
  loaderDeps: ({ search }) => search,
  loader: async ({ context, deps }) => {
    const params = toUserListParams(deps);
    await Promise.all([
      context.queryClient.ensureQueryData({
        queryKey: queryKeys.users.list(params),
        queryFn: () => usersService.list(params),
      }),
      context.queryClient.ensureQueryData({
        queryKey: queryKeys.roles.list,
        queryFn: () => rolesService.list(),
      }),
    ]);
  },
  component: UsersRoute,
});

function UsersRoute() {
  const search = Route.useSearch();
  return <UsersPage search={search} />;
}
