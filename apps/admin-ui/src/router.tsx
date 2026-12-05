import { createRouter } from "@tanstack/react-router";

import { queryClient } from "@/app/query-client";
import { routeTree } from "./routeTree.gen";
import { RouteError } from "@/components/shared/route-error";
import { RoutePending } from "@/components/shared/route-pending";
import { NotFoundPage } from "@/components/shared/not-found";

export const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: "intent",
  defaultPreloadStaleTime: 15_000,
  defaultPendingMs: 180,
  defaultPendingMinMs: 300,
  defaultPendingComponent: RoutePending,
  defaultErrorComponent: RouteError,
  defaultNotFoundComponent: NotFoundPage,
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
