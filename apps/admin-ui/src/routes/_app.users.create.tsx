import { createFileRoute } from "@tanstack/react-router";

import { requirePermission } from "@/features/auth/guards";
import { UserCreatePage } from "@/features/users/user-create-page";

export const Route = createFileRoute("/_app/users/create")({
  beforeLoad: ({ location }) => {
    requirePermission("users.create", location.href);
  },
  component: UserCreatePage,
});
