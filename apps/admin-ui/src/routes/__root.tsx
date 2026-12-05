import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";

import type { RouterContext } from "@/app/router-context";
import { useDocumentTitle } from "@/app/use-document-title";

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootRoute,
});

function RootRoute() {
  useDocumentTitle();
  return <Outlet />;
}
