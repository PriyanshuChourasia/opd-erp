import * as React from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeftIcon,
  KeyRoundIcon,
  ShieldCheckIcon,
  Trash2Icon,
  UsersRoundIcon,
} from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { RoleTypeBadge, UserStatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCan } from "@/features/auth/use-can";
import type { AdminUser } from "@/features/users/types";
import { ApiError } from "@/lib/api/errors";
import { formatDateTime } from "@/lib/format";
import { useDeleteRole, useRole, useRoleMembers } from "./hooks";
import type { Permission } from "@/features/permissions/types";
import { RoleForm } from "./role-form";

function groupByResource(permissions: Permission[]): Array<[string, Permission[]]> {
  const groups = new Map<string, Permission[]>();
  for (const permission of permissions) {
    const key = permission.resource || "general";
    const list = groups.get(key) ?? [];
    list.push(permission);
    groups.set(key, list);
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
}

function ReadOnlyPermissions({ permissions }: { permissions: Permission[] }) {
  const groups = groupByResource(permissions);
  return (
    <div className="flex flex-col gap-3">
      {groups.map(([resource, list]) => (
        <div key={resource} className="rounded-xl border border-border/80 bg-muted/20 p-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[0.625rem] font-semibold tracking-wide text-muted-foreground uppercase capitalize">
              {resource.replace(/[_-]+/g, " ")}
            </p>
            <Badge variant="default" className="tabular">
              {list.length}
            </Badge>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {list.map((permission) => (
              <Badge
                key={permission.id}
                variant="outline"
                className="bg-card font-normal"
                title={permission.description ?? permission.name}
              >
                {permission.display_name}
              </Badge>
            ))}
          </div>
        </div>
      ))}
      {permissions.length === 0 ? (
        <p className="text-[0.6875rem] text-muted-foreground">No permissions assigned.</p>
      ) : null}
    </div>
  );
}

function RoleMembers({ roleId }: { roleId: string }) {
  const [page, setPage] = React.useState(1);
  const membersQuery = useRoleMembers(roleId, page);

  const columns: DataTableColumn<AdminUser>[] = [
    {
      id: "name",
      header: "Member",
      cell: (user) => (
        <Link
          to="/users/$userId"
          params={{ userId: user.id }}
          className="group flex items-center gap-2.5"
        >
          <UserAvatar name={user.name} />
          <span className="min-w-0">
            <span className="block truncate text-[0.75rem] font-medium group-hover:text-primary">
              {user.name}
            </span>
            <span className="mt-0.5 block truncate text-[0.625rem] text-muted-foreground">
              {user.email}
            </span>
          </span>
        </Link>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (user) => <UserStatusBadge isActive={user.is_active} />,
    },
  ];

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-border/70 pb-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <UsersRoundIcon className="size-4 text-primary" /> Members
          </CardTitle>
          <p className="mt-1 text-[0.6875rem] text-muted-foreground">
            People who currently hold this role.
          </p>
        </div>
        <Badge variant="accent" className="tabular">
          {membersQuery.data?.total ?? 0}
        </Badge>
      </CardHeader>
      {membersQuery.isError ? (
        <div className="p-4">
          <ErrorState
            error={membersQuery.error}
            title="Could not load members"
            onRetry={() => void membersQuery.refetch()}
          />
        </div>
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={membersQuery.data?.items ?? []}
            getRowId={(user) => user.id}
            isLoading={membersQuery.isPending}
            skeletonRows={3}
            caption="Users assigned to this role"
            emptyState={
              <EmptyState
                icon={UsersRoundIcon}
                title="No members"
                description="No user currently holds this role. Assign it from a user's account page."
              />
            }
          />
          {membersQuery.data && membersQuery.data.total > 0 ? (
            <Pagination
              page={membersQuery.data.page}
              pageCount={membersQuery.data.pageCount}
              total={membersQuery.data.total}
              pageSize={membersQuery.data.pageSize}
              onPageChange={setPage}
            />
          ) : null}
        </>
      )}
    </Card>
  );
}

export function RoleDetailPage({ roleId }: { roleId: string }) {
  const navigate = useNavigate();
  const roleQuery = useRole(roleId);
  const deleteRole = useDeleteRole();
  const canUpdate = useCan("roles.update");
  const canSync = useCan("roles.permissions.sync");
  const canViewUsers = useCan("users.view");
  const canDelete = useCan("roles.delete");

  if (roleQuery.isPending) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    );
  }

  if (roleQuery.isError || !roleQuery.data) {
    return (
      <ErrorState
        error={roleQuery.error}
        title="Could not load this role"
        onRetry={() => void roleQuery.refetch()}
      />
    );
  }

  const role = roleQuery.data;
  const canEdit = canUpdate && !role.is_system;

  async function removeRole() {
    try {
      await deleteRole.mutateAsync(role.id);
      toast.success("Role deleted");
      await navigate({ to: "/roles" });
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not delete this role.");
      throw error;
    }
  }

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <Link
        to="/roles"
        className="inline-flex w-fit items-center gap-1.5 text-[0.6875rem] font-semibold text-primary underline-offset-4 transition-colors hover:underline"
      >
        <ArrowLeftIcon className="size-3.5" /> All roles
      </Link>

      <PageHeader
        eyebrow="Access role"
        title={role.display_name || role.name}
        description={role.description ?? "No description has been added for this role."}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <RoleTypeBadge isSystem={role.is_system} />
            <Badge variant="accent">
              {role.permission_count ?? role.permissions.length}{" "}
              {(role.permission_count ?? role.permissions.length) === 1 ? "permission" : "permissions"}
            </Badge>
            <Badge variant="outline">
              {role.member_count ?? 0}{" "}
              {(role.member_count ?? 0) === 1 ? "member" : "members"}
            </Badge>
            {canDelete && !role.is_system ? (
              <ConfirmDialog
                trigger={
                  <Button variant="ghost" size="sm" className="text-destructive">
                    <Trash2Icon /> Delete
                  </Button>
                }
                title="Delete this role?"
                description={`${role.display_name || role.name} will be removed. Users holding it lose these permissions immediately.`}
                confirmLabel="Delete role"
                pendingLabel="Deleting…"
                onConfirm={removeRole}
              />
            ) : null}
          </div>
        }
      />

      {role.is_system ? (
        <div className="grid items-start gap-4 xl:grid-cols-[1fr_1.3fr]">
          <Card>
            <CardHeader className="border-b border-border/70 pb-4">
              <div className="flex items-start gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-primary/10 bg-accent/60 text-primary">
                  <ShieldCheckIcon className="size-4" />
                </span>
                <div>
                  <CardTitle>Role details</CardTitle>
                  <p className="mt-1 text-[0.6875rem] text-muted-foreground">
                    Identity and protection state for this policy.
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div>
                <p className="text-[0.625rem] font-medium tracking-wide text-muted-foreground uppercase">
                  Identifier
                </p>
                <p className="mt-1 font-mono text-[0.75rem]">{role.name}</p>
              </div>
              <div>
                <p className="text-[0.625rem] font-medium tracking-wide text-muted-foreground uppercase">
                  Created
                </p>
                <p className="mt-1 text-[0.75rem]">
                  {role.created_at ? formatDateTime(role.created_at) : "—"}
                </p>
              </div>
              <p className="rounded-lg border border-border bg-muted/40 px-3 py-2.5 text-[0.6875rem] leading-relaxed text-muted-foreground">
                This is a system role. Its identifier and permission set are managed by the
                application and cannot be edited or deleted.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-border/70 pb-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <KeyRoundIcon className="size-4 text-primary" /> Permissions
                </CardTitle>
                <p className="mt-1 text-[0.6875rem] text-muted-foreground">
                  Read-only capabilities granted by this system role.
                </p>
              </div>
            </CardHeader>
            <CardContent className="pt-5">
              <ReadOnlyPermissions permissions={role.permissions} />
            </CardContent>
          </Card>
        </div>
      ) : canEdit ? (
        <RoleForm
          role={role}
          showBack={false}
          onSuccess={() => {
            toast.success("Role saved");
          }}
        />
      ) : (
        <div className="grid items-start gap-4 xl:grid-cols-[1fr_1.3fr]">
          <Card>
            <CardHeader className="border-b border-border/70 pb-4">
              <div className="flex items-start gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-primary/10 bg-accent/60 text-primary">
                  <ShieldCheckIcon className="size-4" />
                </span>
                <div>
                  <CardTitle>Role details</CardTitle>
                  <p className="mt-1 text-[0.6875rem] text-muted-foreground">
                    Identity and protection state for this policy.
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div>
                <p className="text-[0.625rem] font-medium tracking-wide text-muted-foreground uppercase">
                  Identifier
                </p>
                <p className="mt-1 font-mono text-[0.75rem]">{role.name}</p>
              </div>
              <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">
                You do not have permission to edit this role
                {canSync ? "" : " or its permissions"}.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="border-b border-border/70 pb-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <KeyRoundIcon className="size-4 text-primary" /> Permissions
                </CardTitle>
                <p className="mt-1 text-[0.6875rem] text-muted-foreground">
                  Capabilities currently attached to this role.
                </p>
              </div>
            </CardHeader>
            <CardContent className="pt-5">
              <ReadOnlyPermissions permissions={role.permissions} />
            </CardContent>
          </Card>
        </div>
      )}

      {canViewUsers ? <RoleMembers roleId={role.id} /> : null}
    </div>
  );
}
