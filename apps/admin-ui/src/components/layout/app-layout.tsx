import * as React from "react";
import { Outlet, useRouterState } from "@tanstack/react-router";

import { cn } from "@/lib/utils";
import { AppHeader } from "./app-header";
import { CommandMenu } from "./command-menu";
import { Sidebar } from "./sidebar";

const COLLAPSE_KEY = "admin-ui.sidebar-collapsed";

function readCollapsed(): boolean {
  try {
    return window.localStorage.getItem(COLLAPSE_KEY) === "true";
  } catch {
    return false;
  }
}

export function AppLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [collapsed, setCollapsed] = React.useState(readCollapsed);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    try {
      window.localStorage.setItem(COLLAPSE_KEY, String(collapsed));
    } catch {
      // Sidebar preference is optional.
    }
  }, [collapsed]);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-dvh bg-background">
      <Sidebar
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        mobileOpen={mobileOpen}
        onMobileOpenChange={setMobileOpen}
      />
      <div
        className={cn(
          "flex min-h-dvh flex-col transition-[padding] duration-200",
          collapsed ? "lg:pl-[4.25rem]" : "lg:pl-[15.5rem]",
        )}
      >
        <AppHeader onOpenMobileNav={() => setMobileOpen(true)} />
        <main className="min-w-0 flex-1">
          <div className="page-container py-6 sm:py-8">
            <Outlet />
          </div>
        </main>
      </div>
      <CommandMenu />
    </div>
  );
}
