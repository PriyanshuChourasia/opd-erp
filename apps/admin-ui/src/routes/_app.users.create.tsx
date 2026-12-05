import { createFileRoute } from "@tanstack/react-router";

import { requirePermission } from "@/features/auth/guards";
import { rolesService } from "@/features/roles/api/roles.service";
import { queryKeys } from "@/lib/query-keys";
import { UserCreatePage } from "@/features/users/user-create-page";

export const Route = createFileRoute("/_app/users/create")({
  beforeLoad: ({ location }) => {
    requirePermission("users.write", location.href);
  },
  loader: ({ context }) =>
    context.queryClient.ensureQueryData({
      queryKey: queryKeys.roles.list,
      queryFn: () => rolesService.list(),
    }),
  component: UserCreatePage,
});
