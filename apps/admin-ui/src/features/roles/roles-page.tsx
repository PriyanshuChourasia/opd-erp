import { Link } from "@tanstack/react-router";
import {
  ChevronRightIcon,
  KeyRoundIcon,
  PlusIcon,
  ShieldCheckIcon,
  UsersRoundIcon,
} from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCan } from "@/features/auth/use-can";
import { formatRelativeTime } from "@/lib/format";
import { ALL_PERMISSIONS } from "@/lib/permissions";
import { useRoles } from "./hooks";
import type { Role } from "./types";

export function RolesPage() {
  const canManage = useCan("roles.manage");
  const { data: roles } = useRoles();
  const memberCount = roles.reduce((sum, role) => sum + role.memberCount, 0);

  const columns: DataTableColumn<Role>[] = [
    {
      id: "name",
      header: "Role",
      cell: (role) => (
        <Link
          to="/roles/$roleId"
          params={{ roleId: role.id }}
          className="group flex min-w-0 items-start gap-2.5"
        >
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-muted/50 text-muted-foreground group-hover:text-foreground">
            <ShieldCheckIcon className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-1.5">
              <span className="truncate text-[0.75rem] font-medium group-hover:underline">
                {role.name}
              </span>
              {role.isSystem ? <Badge variant="outline">System</Badge> : null}
            </span>
            <span className="mt-0.5 block max-w-md truncate text-[0.6875rem] text-muted-foreground">
              {role.description}
            </span>
          </span>
        </Link>
      ),
    },
    {
      id: "members",
      header: "Members",
      cell: (role) => (
        <span className="inline-flex items-center gap-1.5 text-[0.6875rem] text-muted-foreground">
          <UsersRoundIcon className="size-3.5" />
          {role.memberCount}
        </span>
      ),
    },
    {
      id: "permissions",
      header: "Permissions",
      cell: (role) => (
        <span className="inline-flex items-center gap-1.5 text-[0.6875rem] text-muted-foreground">
          <KeyRoundIcon className="size-3.5" />
          {role.permissions.includes("*")
            ? `All ${ALL_PERMISSIONS.length}`
            : role.permissions.length}
        </span>
      ),
    },
    {
      id: "updatedAt",
      header: "Updated",
      headerClassName: "hidden md:table-cell",
      className: "hidden md:table-cell",
      cell: (role) => (
        <span className="text-[0.6875rem] text-muted-foreground">
          {formatRelativeTime(role.updatedAt)}
        </span>
      ),
    },
    {
      id: "view",
      header: "",
      headerClassName: "w-10",
      className: "w-10",
      cell: (role) => (
        <Button
          variant="ghost"
          size="icon-sm"
          asChild
          className="text-muted-foreground"
          aria-label={`View ${role.name}`}
        >
          <Link to="/roles/$roleId" params={{ roleId: role.id }}>
            <ChevronRightIcon />
          </Link>
        </Button>
      ),
    },
  ];

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Access"
        title="Roles"
        description="Reusable access policies that group workspace permissions."
        actions={
          canManage ? (
            <Button size="sm" asChild>
              <Link to="/roles/create">
                <PlusIcon /> New role
              </Link>
            </Button>
          ) : (
            <Badge variant="outline">Read-only access</Badge>
          )
        }
      />

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Roles", value: roles.length, icon: ShieldCheckIcon },
          { label: "Assigned members", value: memberCount, icon: UsersRoundIcon },
          { label: "Permission definitions", value: ALL_PERMISSIONS.length, icon: KeyRoundIcon },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-card"
            >
              <span className="grid size-8 place-items-center rounded-lg border border-border bg-muted/50 text-muted-foreground">
                <Icon className="size-4" />
              </span>
              <div>
                <p className="text-lg leading-none font-semibold tracking-[-0.03em] tabular">
                  {item.value}
                </p>
                <p className="mt-1 text-[0.6875rem] text-muted-foreground">{item.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      <Card className="mt-3 overflow-hidden">
        <DataTable
          columns={columns}
          rows={roles}
          getRowId={(role) => role.id}
          caption="Workspace roles"
          emptyState={
            <div className="px-6 py-14 text-center">
              <p className="text-sm font-medium">No roles yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Create a role to start grouping permissions.
              </p>
            </div>
          }
        />
      </Card>

      <div className="mt-4 flex flex-col gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">
          Role changes in this demo are held in memory. The backend must enforce authorization for
          every API request.
        </p>
        <Button variant="outline" size="sm" asChild>
          <Link to="/permissions">Permission matrix</Link>
        </Button>
      </div>
    </div>
  );
}
