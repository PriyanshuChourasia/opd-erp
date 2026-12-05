import { createFileRoute } from "@tanstack/react-router";

import { AppLayout } from "@/components/layout/app-layout";
import { requireSession } from "@/features/auth/guards";

export const Route = createFileRoute("/_app")({
  beforeLoad: ({ location }) => {
    requireSession(location.href);
  },
  component: AppLayout,
});
