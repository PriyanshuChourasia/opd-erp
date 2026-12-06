import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { requirePermission } from "@/features/auth/guards";
import { rolesService } from "@/features/roles/api/roles.service";
import { RolesPage } from "@/features/roles/roles-page";
import { queryKeys } from "@/lib/query-keys";

const searchSchema = z.object({
  q: z.string().trim().max(80).optional().catch(undefined),
});

export const Route = createFileRoute("/_app/roles/")({
  validateSearch: (search) => searchSchema.parse(search),
  beforeLoad: ({ location }) => {
    requirePermission("roles.view", location.href);
  },
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData({
      queryKey: queryKeys.roles.list({ search: deps.q }),
      queryFn: () => rolesService.list({ search: deps.q }),
    }),
  component: RolesRoute,
});

function RolesRoute() {
  const search = Route.useSearch();
  return <RolesPage search={search} />;
}
