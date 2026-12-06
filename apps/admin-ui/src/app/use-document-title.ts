import * as React from "react";
import { useRouterState } from "@tanstack/react-router";

import { appConfig } from "@/config/site";

const TITLES: Array<[RegExp, string]> = [
  [/^\/login$/, "Sign in"],
  [/^\/forgot-password$/, "Reset password"],
  [/^\/reset-password$/, "Choose a new password"],
  [/^\/dashboard$/, "Dashboard"],
  [/^\/users\/create$/, "Create user"],
  [/^\/users\/[^/]+\/edit$/, "Edit user"],
  [/^\/users\/[^/]+$/, "User details"],
  [/^\/users$/, "Users"],
  [/^\/roles\/create$/, "Create role"],
  [/^\/roles\/[^/]+$/, "Role details"],
  [/^\/roles$/, "Roles"],
  [/^\/permissions$/, "Permissions"],
  [/^\/account$/, "Account"],
  [/^\/forbidden$/, "Access denied"],
];

export function titleForPath(pathname: string): string {
  for (const [pattern, title] of TITLES) {
    if (pattern.test(pathname)) return `${title} · ${appConfig.name}`;
  }
  return appConfig.name;
}

export function useDocumentTitle() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  React.useEffect(() => {
    document.title = titleForPath(pathname);
  }, [pathname]);
}
