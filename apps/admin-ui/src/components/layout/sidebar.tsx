import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronsLeftIcon, ChevronsRightIcon, CircleDotIcon } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { appConfig } from "@/config/site";
import { useAuthSession } from "@/features/auth/auth-store";
import { hasPermission } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import { NAV_GROUPS, isNavActive, type NavItem } from "@/config/navigation";
import { BrandLockup } from "./brand";

function NavLink({
  item,
  collapsed,
  pathname,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  pathname: string;
  onNavigate?: () => void;
}) {
  const active = isNavActive(pathname, item);
  const Icon = item.icon;
  const link = (
    <Link
      to={item.to}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[0.8125rem] font-medium transition-colors",
        collapsed && "justify-center px-0",
        active
          ? "bg-accent text-accent-foreground"
          : "text-sidebar-foreground hover:bg-muted/70 hover:text-foreground",
      )}
    >
      {active ? (
        <span className="absolute top-1/2 left-0 h-4 w-0.5 -translate-y-1/2 rounded-full bg-accent-strong" />
      ) : null}
      <Icon
        className={cn(
          "size-4 shrink-0",
          active ? "text-accent-strong" : "text-muted-foreground group-hover:text-foreground",
        )}
      />
      {!collapsed ? <span className="truncate">{item.title}</span> : null}
    </Link>
  );

  if (!collapsed) return link;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">{item.title}</TooltipContent>
    </Tooltip>
  );
}

function SidebarBody({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const session = useAuthSession();
  const permissions = session?.user.permissions;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        className={cn(
          "flex h-14 shrink-0 items-center border-b border-sidebar-border",
          collapsed ? "justify-center px-3" : "px-4",
        )}
      >
        <Link
          to="/dashboard"
          onClick={onNavigate}
          aria-label="Sonoscan dashboard"
          className="rounded-md focus-visible:ring-2 focus-visible:ring-ring"
        >
          <BrandLockup collapsed={collapsed} />
        </Link>
      </div>

      <nav aria-label="Primary navigation" className="min-h-0 flex-1 overflow-y-auto px-2.5 py-4">
        <div className="flex flex-col gap-5">
          {NAV_GROUPS.map((group) => {
            const items = group.items.filter(
              (item) => !item.permission || hasPermission(permissions, item.permission),
            );
            if (items.length === 0) return null;
            return (
              <div key={group.label} className="flex flex-col gap-1">
                {!collapsed ? (
                  <p className="px-2.5 pb-1 text-[0.5625rem] font-semibold tracking-[0.12em] text-muted-foreground/70 uppercase">
                    {group.label}
                  </p>
                ) : (
                  <div className="mx-auto mb-1 h-px w-6 bg-sidebar-border" />
                )}
                {items.map((item) => (
                  <NavLink
                    key={item.to}
                    item={item}
                    collapsed={collapsed}
                    pathname={pathname}
                    onNavigate={onNavigate}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </nav>

      <div
        className={cn(
          "shrink-0 border-t border-sidebar-border p-3",
          collapsed ? "flex justify-center" : "",
        )}
      >
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="grid size-8 place-items-center rounded-lg border border-border bg-card text-success">
                <CircleDotIcon className="size-3.5" />
              </span>
            </TooltipTrigger>
            <TooltipContent side="right">
              {session ? "Authenticated session" : "No active session"}
            </TooltipContent>
          </Tooltip>
        ) : (
          <div className="rounded-lg border border-sidebar-border bg-card px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[0.6875rem] font-semibold">Sonoscan access</p>
              <span className="flex items-center gap-1 text-[0.5625rem] font-medium text-success">
                <span className="size-1.5 rounded-full bg-success" />
                Live API
              </span>
            </div>
            <p className="mt-0.5 text-[0.625rem] text-muted-foreground">
              Sanctum session · v{appConfig.version}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function Sidebar({
  collapsed,
  onCollapsedChange,
  mobileOpen,
  onMobileOpenChange,
}: {
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
}) {
  return (
    <>
      <aside
        aria-label="Sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200 lg:flex lg:flex-col",
          collapsed ? "w-[4.25rem]" : "w-[15.5rem]",
        )}
      >
        <SidebarBody collapsed={collapsed} />
        <button
          type="button"
          onClick={() => onCollapsedChange(!collapsed)}
          className="absolute -right-3 top-[4.25rem] grid size-6 place-items-center rounded-full border border-border bg-card text-muted-foreground shadow-card transition-colors hover:text-foreground"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronsRightIcon className="size-3" />
          ) : (
            <ChevronsLeftIcon className="size-3" />
          )}
        </button>
      </aside>

      <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <SheetContent side="left" className="p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Primary administration navigation and account sections.
          </SheetDescription>
          <SidebarBody collapsed={false} onNavigate={() => onMobileOpenChange(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
