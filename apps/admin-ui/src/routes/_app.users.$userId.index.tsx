import { createFileRoute } from "@tanstack/react-router";

import { requirePermission } from "@/features/auth/guards";
import { usersService } from "@/features/users/api/users.service";
import { UserDetailPage } from "@/features/users/user-detail-page";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_app/users/$userId/")({
  beforeLoad: ({ location }) => {
    requirePermission("users.view", location.href);
  },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData({
      queryKey: queryKeys.users.detail(params.userId),
      queryFn: () => usersService.get(params.userId),
    }),
  component: UserDetailRoute,
});

function UserDetailRoute() {
  const { userId } = Route.useParams();
  return <UserDetailPage userId={userId} />;
}
