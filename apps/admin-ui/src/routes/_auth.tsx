import { createFileRoute, redirect } from "@tanstack/react-router";

import { AuthLayout } from "@/components/layout/auth-layout";
import { authStore } from "@/features/auth/auth-store";

export const Route = createFileRoute("/_auth")({
  beforeLoad: () => {
    if (authStore.getSession()) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: AuthLayout,
});
