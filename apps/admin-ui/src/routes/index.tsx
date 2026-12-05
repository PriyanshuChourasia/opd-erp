import { createFileRoute, redirect } from "@tanstack/react-router";

import { authStore } from "@/features/auth/auth-store";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    if (authStore.getSession()) {
      throw redirect({ to: "/dashboard" });
    }
    throw redirect({ to: "/login" });
  },
});
