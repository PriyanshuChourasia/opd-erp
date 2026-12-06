import { createFileRoute } from "@tanstack/react-router";

import { requirePermission } from "@/features/auth/guards";
import { usersService } from "@/features/users/api/users.service";
import { UserEditPage } from "@/features/users/user-edit-page";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_app/users/$userId/edit")({
  beforeLoad: ({ location }) => {
    requirePermission("users.update", location.href);
  },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData({
      queryKey: queryKeys.users.detail(params.userId),
      queryFn: () => usersService.get(params.userId),
    }),
  component: UserEditRoute,
});

function UserEditRoute() {
  const { userId } = Route.useParams();
  return <UserEditPage userId={userId} />;
}
