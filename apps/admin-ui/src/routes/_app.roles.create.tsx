import { createFileRoute } from "@tanstack/react-router";

import { requirePermission } from "@/features/auth/guards";
import { RoleCreatePage } from "@/features/roles/role-create-page";

export const Route = createFileRoute("/_app/roles/create")({
  beforeLoad: ({ location }) => {
    requirePermission("roles.manage", location.href);
  },
  component: RoleCreatePage,
});
