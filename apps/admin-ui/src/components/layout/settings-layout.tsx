import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { Building2Icon, ShieldCheckIcon, UserRoundIcon } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const TABS = [
  { to: "/settings" as const, label: "General", icon: Building2Icon },
  { to: "/settings/security" as const, label: "Security", icon: ShieldCheckIcon },
  { to: "/settings/profile" as const, label: "Profile", icon: UserRoundIcon },
];

export function SettingsLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="System"
        title="Settings"
        description="Workspace preferences, security posture and your personal profile."
        actions={<Badge variant="outline">Demo configuration</Badge>}
      />

      <nav
        aria-label="Settings sections"
        className="mt-5 flex gap-1 overflow-x-auto border-b border-border"
      >
        {TABS.map((tab) => {
          const active = pathname === tab.to;
          const Icon = tab.icon;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex shrink-0 items-center gap-1.5 px-3 py-2.5 text-[0.75rem] font-medium transition-colors",
                active
                  ? "text-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-3.5" />
              {tab.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-5 max-w-4xl">
        <Outlet />
      </div>
    </div>
  );
}
