import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ActivityIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  BarChart3Icon,
  Clock3Icon,
  KeyRoundIcon,
  ShieldCheckIcon,
  UserCheckIcon,
  UserPlusIcon,
  UsersRoundIcon,
} from "lucide-react";

import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { RoleTypeBadge, UserStatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthSession } from "@/features/auth/auth-store";
import { useCan } from "@/features/auth/use-can";
import { permissionsService } from "@/features/permissions/api/permissions.service";
import type { Permission } from "@/features/permissions/types";
import { rolesService } from "@/features/roles/api/roles.service";
import { usersService } from "@/features/users/api/users.service";
import type { AdminUser } from "@/features/users/types";
import { formatDate } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";

type CardTone = "teal" | "success" | "blue" | "amber";

const TONE_STYLES: Record<CardTone, { icon: string; line: string }> = {
  teal: {
    icon: "border-primary/10 bg-accent text-primary",
    line: "bg-primary/70",
  },
  success: {
    icon: "border-success/10 bg-success-soft text-success",
    line: "bg-success/70",
  },
  blue: {
    icon: "border-info/10 bg-info-soft text-info",
    line: "bg-info/70",
  },
  amber: {
    icon: "border-warning/10 bg-warning-soft text-warning",
    line: "bg-warning/70",
  },
};

function SummaryCard({
  icon: Icon,
  label,
  value,
  hint,
  to,
  loading,
  tone = "teal",
}: {
  icon: typeof UsersRoundIcon;
  label: string;
  value: number | string;
  hint: string;
  to?: "/users" | "/roles" | "/permissions";
  loading?: boolean;
  tone?: CardTone;
}) {
  const styles = TONE_STYLES[tone];

  const body = (
    <div className="relative h-full p-5">
      <span
        className={cn(
          "absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100",
          styles.line,
        )}
        aria-hidden
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.625rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
            {label}
          </p>
          {loading ? (
            <Skeleton className="mt-3 h-8 w-14" />
          ) : (
            <p className="mt-2.5 text-[2rem] leading-none font-semibold tracking-[-0.05em] tabular">
              {value}
            </p>
          )}
        </div>
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-xl border transition-transform duration-200 group-hover:-translate-y-0.5",
            styles.icon,
          )}
        >
          <Icon className="size-[1.1rem]" />
        </span>
      </div>
      <div className="mt-4 flex items-end justify-between gap-2 border-t border-border/80 pt-3">
        <p className="text-[0.625rem] leading-relaxed text-muted-foreground">{hint}</p>
        {to ? (
          <ArrowUpRightIcon className="size-3.5 shrink-0 text-muted-foreground/50 transition-colors group-hover:text-primary" />
        ) : null}
      </div>
    </div>
  );

  return (
    <Card className="group overflow-hidden shadow-none transition-[border-color,box-shadow] duration-200 hover:border-primary/25 hover:shadow-card">
      {to ? (
        <Link to={to} className="h-full">
          {body}
        </Link>
      ) : (
        body
      )}
    </Card>
  );
}

function permissionCounts(permissions: Permission[]): Array<[string, number]> {
  const groups = new Map<string, number>();
  for (const permission of permissions) {
    const key = permission.resource || "general";
    groups.set(key, (groups.get(key) ?? 0) + 1);
  }
  return [...groups.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

const columns: DataTableColumn<AdminUser>[] = [
  {
    id: "name",
    header: "User",
    cell: (user) => (
      <Link
        to="/users/$userId"
        params={{ userId: user.id }}
        className="group flex items-center gap-2.5"
      >
        <UserAvatar name={user.name} size="sm" />
        <span className="min-w-0">
          <span className="block truncate text-[0.75rem] font-medium group-hover:text-primary">
            {user.name}
          </span>
          <span className="block truncate text-[0.625rem] text-muted-foreground">{user.email}</span>
        </span>
      </Link>
    ),
  },
  {
    id: "roles",
    header: "Role",
    headerClassName: "hidden sm:table-cell",
    className: "hidden sm:table-cell",
    cell: (user) =>
      user.roles[0] ? (
        <Badge variant="outline" className="font-normal">
          {user.roles[0].display_name || user.roles[0].name}
        </Badge>
      ) : (
        <span className="text-[0.625rem] text-muted-foreground">No role</span>
      ),
  },
  {
    id: "status",
    header: "Status",
    cell: (user) => <UserStatusBadge isActive={user.is_active} />,
  },
  {
    id: "created",
    header: "Created",
    headerClassName: "hidden md:table-cell",
    className: "hidden md:table-cell",
    cell: (user) => (
      <span className="text-[0.625rem] text-muted-foreground">
        {user.created_at ? formatDate(user.created_at) : "—"}
      </span>
    ),
  },
];

export function DashboardPage() {
  const session = useAuthSession();
  const canViewUsers = useCan("users.view");
  const canViewRoles = useCan("roles.view");
  const canViewPermissions = useCan("permissions.view");
  const canCreateUsers = useCan("users.create");

  const recentUsers = useQuery({
    queryKey: queryKeys.users.list({ page: 1, pageSize: 5, status: "all" }),
    queryFn: () => usersService.list({ page: 1, pageSize: 5 }),
    enabled: canViewUsers,
  });

  const activeUsers = useQuery({
    queryKey: queryKeys.users.list({ page: 1, pageSize: 1, status: "active" }),
    queryFn: () => usersService.list({ page: 1, pageSize: 1, status: "active" }),
    enabled: canViewUsers,
  });

  const rolesQuery = useQuery({
    queryKey: queryKeys.roles.list({}),
    queryFn: () => rolesService.list(),
    enabled: canViewRoles,
  });

  const permissionsQuery = useQuery({
    queryKey: queryKeys.permissions.registry,
    queryFn: () => permissionsService.all(),
    enabled: canViewPermissions,
  });

  if (!session) return null;
  const user = session.user;
  const firstName = user.name.split(/\s+/)[0] ?? user.name;
  const roles = rolesQuery.data ?? [];

  const cards: ReactNode[] = [];

  if (canViewUsers) {
    cards.push(
      <SummaryCard
        key="users"
        icon={UsersRoundIcon}
        label="Total users"
        value={recentUsers.data?.total ?? "—"}
        hint="Accounts with access to the console"
        to="/users"
        loading={recentUsers.isPending}
        tone="teal"
      />,
      <SummaryCard
        key="active"
        icon={UserCheckIcon}
        label="Active accounts"
        value={activeUsers.data?.total ?? "—"}
        hint="Users currently allowed to sign in"
        to="/users"
        loading={activeUsers.isPending}
        tone="success"
      />,
    );
  }

  if (canViewRoles) {
    cards.push(
      <SummaryCard
        key="roles"
        icon={ShieldCheckIcon}
        label="Access roles"
        value={roles.length}
        hint="Policies composed from permissions"
        to="/roles"
        loading={rolesQuery.isPending}
        tone="blue"
      />,
    );
  }

  if (canViewPermissions) {
    cards.push(
      <SummaryCard
        key="permissions"
        icon={KeyRoundIcon}
        label="Permissions"
        value={permissionsQuery.data?.length ?? "—"}
        hint="Capabilities in the system registry"
        to="/permissions"
        loading={permissionsQuery.isPending}
        tone="amber"
      />,
    );
  }

  const maxMembers = Math.max(1, ...roles.map((role) => role.member_count ?? 0));
  const totalMembers = roles.reduce((sum, role) => sum + (role.member_count ?? 0), 0);
  const hasRoles = canViewRoles && roles.length > 0;
  const coverage = permissionCounts(permissionsQuery.data ?? []);
  const maxCoverage = Math.max(1, ...coverage.map(([, count]) => count));

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <PageHeader
        eyebrow="Clinical operations"
        title={`Welcome back, ${firstName}`}
        description="A calm, current view of access across this Sonoscan installation. Every figure is read from the live API."
        actions={
          canCreateUsers ? (
            <Button size="sm" asChild>
              <Link to="/users/create">
                <UserPlusIcon /> Create user
              </Link>
            </Button>
          ) : null
        }
      />

      <div className="flex flex-col gap-3 rounded-2xl border border-primary/10 bg-accent/35 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="relative flex size-2 shrink-0">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-40" />
            <span className="relative inline-flex size-2 rounded-full bg-success" />
          </span>
          <p className="text-xs font-semibold text-foreground">Live clinical session</p>
          <span className="hidden text-[0.6875rem] text-muted-foreground md:inline">
            Server-verified access with immediate revocation.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.625rem] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock3Icon className="size-3 text-primary" /> 8-hour session policy
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheckIcon className="size-3 text-primary" /> Server verified
          </span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards}
        {cards.length < 4 ? (
          <SummaryCard
            icon={KeyRoundIcon}
            label="Your permissions"
            value={user.permissions.length}
            hint={`Across ${user.roles.length} ${user.roles.length === 1 ? "assigned role" : "assigned roles"}`}
            tone="teal"
          />
        ) : null}
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[1.65fr_1fr]">
        <div className="flex flex-col gap-4">
          <Card className="overflow-hidden">
          <CardHeader className="pb-3">
            <div>
              <CardTitle>Recent users</CardTitle>
              <p className="mt-1 text-[0.6875rem] text-muted-foreground">
                The newest accounts in your directory.
              </p>
            </div>
            {canViewUsers ? (
              <Link
                to="/users"
                className="inline-flex items-center gap-1 text-[0.6875rem] font-semibold text-primary underline-offset-4 transition-colors hover:underline"
              >
                View directory <ArrowRightIcon className="size-3" />
              </Link>
            ) : null}
          </CardHeader>
          {!canViewUsers ? (
            <EmptyState
              icon={UsersRoundIcon}
              title="User directory restricted"
              description="Your roles do not include users.view, so account data is not requested."
            />
          ) : recentUsers.isError ? (
            <div className="p-4">
              <ErrorState
                error={recentUsers.error}
                title="Could not load recent users"
                onRetry={() => void recentUsers.refetch()}
              />
            </div>
          ) : (
            <DataTable
              columns={columns}
              rows={recentUsers.data?.items ?? []}
              getRowId={(entry) => entry.id}
              isLoading={recentUsers.isPending}
              skeletonRows={5}
              caption="Recently created users"
              emptyState={
                <EmptyState
                  icon={UsersRoundIcon}
                  title="No users yet"
                  description="Create the first account to begin assigning access."
                  action={
                    canCreateUsers ? (
                      <Button size="sm" asChild>
                        <Link to="/users/create">Create user</Link>
                      </Button>
                    ) : undefined
                  }
                />
              }
            />
          )}
          </Card>

          {canViewPermissions ? (
            <Card>
              <CardHeader className="border-b border-border/70 pb-4">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <KeyRoundIcon className="size-4 text-primary" /> Permission coverage
                  </CardTitle>
                  <p className="mt-1 text-[0.6875rem] text-muted-foreground">
                    Capabilities grouped by resource in the system registry.
                  </p>
                </div>
                <Link
                  to="/permissions"
                  className="text-[0.6875rem] font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Registry
                </Link>
              </CardHeader>
              <CardContent className="grid gap-x-6 gap-y-4 pt-5 sm:grid-cols-2">
                {permissionsQuery.isPending ? (
                  Array.from({ length: 4 }).map((_, index) => (
                    <Skeleton key={index} className="h-8 w-full" />
                  ))
                ) : permissionsQuery.isError ? (
                  <p className="text-[0.6875rem] text-muted-foreground sm:col-span-2">
                    The permission registry could not be loaded.
                  </p>
                ) : coverage.length === 0 ? (
                  <p className="text-[0.6875rem] text-muted-foreground sm:col-span-2">
                    No capabilities are registered.
                  </p>
                ) : (
                  coverage.slice(0, 4).map(([resource, count], index) => (
                    <div key={resource}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[0.6875rem] font-medium capitalize">
                          {resource.replace(/[_-]+/g, " ")}
                        </span>
                        <span className="text-[0.625rem] text-muted-foreground tabular">
                          {count}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            index % 2 === 0 ? "bg-primary" : "bg-clinical-blue",
                          )}
                          style={{ width: `${Math.max((count / maxCoverage) * 100, 6)}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          ) : null}
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3Icon className="size-4 text-primary" /> Role membership
                </CardTitle>
                <p className="mt-1 text-[0.6875rem] text-muted-foreground">
                  Live member counts across access roles.
                </p>
              </div>
              {canViewRoles ? (
                <Link
                  to="/roles"
                  className="text-[0.6875rem] font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Manage
                </Link>
              ) : null}
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {!canViewRoles ? (
                <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">
                  Role information requires roles.view.
                </p>
              ) : rolesQuery.isPending ? (
                <div className="flex flex-col gap-3">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <Skeleton key={index} className="h-9 w-full" />
                  ))}
                </div>
              ) : !hasRoles ? (
                <p className="text-[0.6875rem] text-muted-foreground">No roles defined.</p>
              ) : (
                roles.slice(0, 5).map((role, index) => {
                  const members = role.member_count ?? 0;
                  return (
                    <Link
                      key={role.id}
                      to="/roles/$roleId"
                      params={{ roleId: role.id }}
                      className="group block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span className="truncate text-[0.75rem] font-medium group-hover:text-primary">
                            {role.display_name || role.name}
                          </span>
                          {role.is_system ? <RoleTypeBadge isSystem /> : null}
                        </span>
                        <span className="shrink-0 text-[0.625rem] text-muted-foreground tabular">
                          {members} {members === 1 ? "member" : "members"}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className={cn(
                            "h-full rounded-full transition-[width] duration-500",
                            index % 2 === 0 ? "bg-primary" : "bg-clinical-blue",
                          )}
                          style={{
                            width: members > 0 ? `${Math.max((members / maxMembers) * 100, 5)}%` : "0%",
                          }}
                        />
                      </div>
                    </Link>
                  );
                })
              )}
              {hasRoles ? (
                <p className="border-t border-border pt-3 text-[0.625rem] leading-relaxed text-muted-foreground">
                  {totalMembers} {totalMembers === 1 ? "assignment" : "assignments"} across{" "}
                  {roles.length} {roles.length === 1 ? "role" : "roles"}.
                </p>
              ) : null}
            </CardContent>
          </Card>

          <Card className="clinical-hero overflow-hidden">
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheckIcon className="size-4 text-primary" /> Your access
                </CardTitle>
                <p className="mt-1 text-[0.6875rem] text-muted-foreground">
                  The access currently granted to your account.
                </p>
              </div>
              <Badge variant="accent">
                {user.roles.length} {user.roles.length === 1 ? "role" : "roles"}
              </Badge>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-1.5">
                {user.roles.length === 0 ? (
                  <p className="text-[0.6875rem] text-muted-foreground">No roles assigned.</p>
                ) : (
                  user.roles.map((role) => (
                    <Badge key={role.id} variant="outline" className="bg-card/80">
                      {role.display_name || role.name}
                    </Badge>
                  ))
                )}
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-primary/10 pt-3 text-[0.625rem]">
                <span className="text-muted-foreground">
                  <span className="font-semibold text-foreground tabular">
                    {user.permissions.length}
                  </span>{" "}
                  capabilities granted
                </span>
                <Link
                  to="/account"
                  className="inline-flex items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Review account <ArrowRightIcon className="size-3" />
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="flex items-start gap-2.5 rounded-xl border border-border bg-card px-3.5 py-3 text-[0.625rem] leading-relaxed text-muted-foreground">
            <ActivityIcon className="mt-0.5 size-3.5 shrink-0 text-primary" />
            Access changes are enforced by the API on every request, not cached in the browser.
          </div>
        </div>
      </div>
    </div>
  );
}
