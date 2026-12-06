import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRightIcon,
  KeyRoundIcon,
  ShieldCheckIcon,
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
import { rolesService } from "@/features/roles/api/roles.service";
import { usersService } from "@/features/users/api/users.service";
import type { AdminUser } from "@/features/users/types";
import { formatDate } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";

function SummaryCard({
  icon: Icon,
  label,
  value,
  hint,
  to,
  loading,
}: {
  icon: typeof UsersRoundIcon;
  label: string;
  value: number | string;
  hint: string;
  to?: "/users" | "/roles" | "/permissions";
  loading?: boolean;
}) {
  const body = (
    <div className="flex h-full flex-col justify-between gap-6 p-4 transition-colors hover:border-foreground/15">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.75rem] font-medium text-muted-foreground">{label}</p>
          {loading ? (
            <Skeleton className="mt-2 h-7 w-12" />
          ) : (
            <p className="mt-2 text-[1.55rem] leading-none font-semibold tracking-[-0.04em] tabular">
              {value}
            </p>
          )}
        </div>
        <span className="grid size-8 place-items-center rounded-lg border border-border bg-muted/50 text-muted-foreground">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="text-[0.625rem] leading-relaxed text-muted-foreground">{hint}</p>
    </div>
  );

  return (
    <Card className="shadow-none">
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
          <span className="block truncate text-[0.75rem] font-medium group-hover:underline">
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
        label="Users"
        value={recentUsers.data?.total ?? "—"}
        hint="Accounts with access to the console"
        to="/users"
        loading={recentUsers.isPending}
      />,
      <SummaryCard
        key="active"
        icon={UserPlusIcon}
        label="Active accounts"
        value={activeUsers.data?.total ?? "—"}
        hint="Users currently allowed to sign in"
        to="/users"
        loading={activeUsers.isPending}
      />,
    );
  }

  if (canViewRoles) {
    cards.push(
      <SummaryCard
        key="roles"
        icon={ShieldCheckIcon}
        label="Roles"
        value={roles.length}
        hint="Access policies composed from permissions"
        to="/roles"
        loading={rolesQuery.isPending}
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
        hint="System-managed capabilities in the registry"
        to="/permissions"
        loading={permissionsQuery.isPending}
      />,
    );
  }

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back, ${firstName}`}
        description="The current state of access in this Sonoscan installation. Every figure below comes from the live API."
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

      <div
        className={cn(
          "grid gap-4 sm:grid-cols-2",
          cards.length >= 4 ? "xl:grid-cols-4" : cards.length === 3 ? "xl:grid-cols-3" : "",
        )}
      >
        {cards}
        <SummaryCard
          icon={KeyRoundIcon}
          label="Your permissions"
          value={user.permissions.length}
          hint={`Across ${user.roles.length} ${user.roles.length === 1 ? "role" : "roles"} assigned to you`}
        />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[1.7fr_1fr]">
        <Card className="overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle>Recent users</CardTitle>
            {canViewUsers ? (
              <Link
                to="/users"
                className="inline-flex items-center gap-1 text-[0.6875rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                View all <ArrowRightIcon className="size-3" />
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

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-1.5">
                <ShieldCheckIcon className="size-3.5 text-muted-foreground" /> Access landscape
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {canViewRoles ? (
                rolesQuery.isPending ? (
                  <div className="flex flex-col gap-2">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <Skeleton key={index} className="h-10 w-full" />
                    ))}
                  </div>
                ) : roles.length === 0 ? (
                  <p className="text-[0.6875rem] text-muted-foreground">No roles defined.</p>
                ) : (
                  roles.slice(0, 5).map((role) => (
                    <Link
                      key={role.id}
                      to="/roles/$roleId"
                      params={{ roleId: role.id }}
                      className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 transition-colors hover:bg-muted/40"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-[0.75rem] font-medium">
                          {role.display_name || role.name}
                        </span>
                        <RoleTypeBadge isSystem={role.is_system} />
                      </span>
                      <span className="shrink-0 text-[0.625rem] text-muted-foreground tabular">
                        {role.member_count ?? 0} members
                      </span>
                    </Link>
                  ))
                )
              ) : (
                <p className="text-[0.6875rem] text-muted-foreground">
                  Role information requires roles.view.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Your access</CardTitle>
              <Badge variant="outline">{user.roles.length} roles</Badge>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-1.5">
                {user.roles.length === 0 ? (
                  <p className="text-[0.6875rem] text-muted-foreground">No roles assigned.</p>
                ) : (
                  user.roles.map((role) => (
                    <Badge key={role.id} variant="outline">
                      {role.display_name || role.name}
                    </Badge>
                  ))
                )}
              </div>
              <p className="border-t border-border pt-3 text-[0.625rem] leading-relaxed text-muted-foreground">
                {user.permissions.length} capabilities granted.{" "}
                <Link to="/account" className="font-medium text-foreground hover:underline">
                  Review your account
                </Link>
                .
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
