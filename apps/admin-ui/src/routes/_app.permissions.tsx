import { createFileRoute } from "@tanstack/react-router";

import { requirePermission } from "@/features/auth/guards";
import { PermissionsPage } from "@/features/permissions/permissions-page";

export const Route = createFileRoute("/_app/permissions")({
  beforeLoad: ({ location }) => {
    requirePermission("permissions.view", location.href);
  },
  component: PermissionsPage,
});
