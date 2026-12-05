import * as React from "react";
import { useRouterState } from "@tanstack/react-router";

const TITLES: Array<[RegExp, string]> = [
  [/^\/login$/, "Sign in · Admin"],
  [/^\/forgot-password$/, "Reset password · Admin"],
  [/^\/reset-password$/, "Choose a new password · Admin"],
  [/^\/dashboard$/, "Dashboard · Admin"],
  [/^\/users\/create$/, "Invite user · Admin"],
  [/^\/users\/[^/]+\/edit$/, "Edit user · Admin"],
  [/^\/users\/[^/]+$/, "User profile · Admin"],
  [/^\/users$/, "Users · Admin"],
  [/^\/roles\/create$/, "Create role · Admin"],
  [/^\/roles\/[^/]+$/, "Role details · Admin"],
  [/^\/roles$/, "Roles · Admin"],
  [/^\/permissions$/, "Permission matrix · Admin"],
  [/^\/documents\/upload$/, "Upload documents · Admin"],
  [/^\/documents\/[^/]+$/, "Document details · Admin"],
  [/^\/documents$/, "Documents · Admin"],
  [/^\/storage\/usage$/, "Storage usage · Admin"],
  [/^\/storage$/, "Storage · Admin"],
  [/^\/settings\/security$/, "Security settings · Admin"],
  [/^\/settings\/profile$/, "Profile settings · Admin"],
  [/^\/settings$/, "Settings · Admin"],
  [/^\/forbidden$/, "Access denied · Admin"],
];

export function titleForPath(pathname: string): string {
  for (const [pattern, title] of TITLES) {
    if (pattern.test(pathname)) return title;
  }
  return "Admin · Control plane";
}

export function useDocumentTitle() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  React.useEffect(() => {
    document.title = titleForPath(pathname);
  }, [pathname]);
}
