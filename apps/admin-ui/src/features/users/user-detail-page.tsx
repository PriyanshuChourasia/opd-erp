import * as React from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeftIcon,
  CheckIcon,
  KeyRoundIcon,
  Loader2Icon,
  MailIcon,
  PencilIcon,
  ShieldCheckIcon,
  Trash2Icon,
  UserCheckIcon,
  UserXIcon,
} from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { RoleTypeBadge, UserStatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthSession } from "@/features/auth/auth-store";
import { useCan } from "@/features/auth/use-can";
import { useRoles } from "@/features/roles/hooks";
import { ApiError } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { formatDate, formatDateTime } from "@/lib/format";
import { useAssignUserRoles, useDeleteUser, useSetUserStatus, useUser } from "./hooks";

export function UserDetailPage({ userId }: { userId: string }) {
  const navigate = useNavigate();
  const session = useAuthSession();
  const userQuery = useUser(userId);
  const rolesQuery = useRoles();
  const statusMutation = useSetUserStatus();
  const roleMutation = useAssignUserRoles(userId);
  const deleteMutation = useDeleteUser();
  const [selectedRoles, setSelectedRoles] = React.useState<string[]>([]);

  const canUpdate = useCan("users.update");
  const canDelete = useCan("users.delete");
  const canChangeStatus = useCan("users.status");
  const canAssignRoles = useCan("users.roles.sync");

  const user = userQuery.data;
  const isSelf = session?.user.id === userId;

  React.useEffect(() => {
    if (!user) return;
    setSelectedRoles(user.roles.map((role) => role.id));
  }, [user]);

  if (userQuery.isPending) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (userQuery.isError || !user) {
    return (
      <ErrorState
        error={userQuery.error}
        title="Could not load this user"
        onRetry={() => void userQuery.refetch()}
      />
    );
  }

  const roles = rolesQuery.data ?? [];
  const rolesChanged =
    selectedRoles.length !== user.roles.length ||
    selectedRoles.some((id) => !user.roles.some((role) => role.id === id));

  function toggleRole(roleId: string, checked: boolean) {
    setSelectedRoles((current) =>
      checked ? [...new Set([...current, roleId])] : current.filter((id) => id !== roleId),
    );
  }

  async function saveRoles() {
    try {
      await roleMutation.mutateAsync(selectedRoles);
      toast.success("Role assignment updated");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not update roles.");
    }
  }

  async function changeStatus(isActive: boolean) {
    try {
      await statusMutation.mutateAsync({ id: user!.id, isActive });
      toast.success(isActive ? "Account activated" : "Account deactivated");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not change account status.");
      throw error;
    }
  }

  async function removeUser() {
    try {
      await deleteMutation.mutateAsync(user!.id);
      toast.success("User deleted");
      await navigate({ to: "/users" });
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not delete this user.");
      throw error;
    }
  }

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <Link
        to="/users"
        className="inline-flex w-fit items-center gap-1.5 text-[0.6875rem] font-semibold text-primary underline-offset-4 transition-colors hover:underline"
      >
        <ArrowLeftIcon className="size-3.5" /> All users
      </Link>

      <PageHeader
        eyebrow="User account"
        title={user.name}
        description={user.email}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {canUpdate ? (
              <Button variant="outline" size="sm" asChild>
                <Link to="/users/$userId/edit" params={{ userId: user.id }}>
                  <PencilIcon /> Edit details
                </Link>
              </Button>
            ) : null}
            {canChangeStatus && !isSelf ? (
              user.is_active ? (
                <ConfirmDialog
                  trigger={
                    <Button variant="outline" size="sm">
                      <UserXIcon /> Deactivate
                    </Button>
                  }
                  title="Deactivate this account?"
                  description={`${user.name} will be signed out immediately and blocked from signing in. Existing tokens are revoked by the API.`}
                  confirmLabel="Deactivate account"
                  pendingLabel="Deactivating…"
                  onConfirm={() => changeStatus(false)}
                />
              ) : (
                <ConfirmDialog
                  trigger={
                    <Button variant="outline" size="sm">
                      <UserCheckIcon /> Activate
                    </Button>
                  }
                  title="Activate this account?"
                  description={`${user.name} will be able to sign in again with their existing credentials.`}
                  confirmLabel="Activate account"
                  pendingLabel="Activating…"
                  destructive={false}
                  onConfirm={() => changeStatus(true)}
                />
              )
            ) : null}
            {canDelete && !isSelf ? (
              <ConfirmDialog
                trigger={
                  <Button variant="ghost" size="sm" className="text-destructive">
                    <Trash2Icon /> Delete
                  </Button>
                }
                title="Delete this user?"
                description={`${user.name} will be permanently removed along with their access tokens. This cannot be undone.`}
                confirmLabel="Delete user"
                pendingLabel="Deleting…"
                onConfirm={removeUser}
              />
            ) : null}
          </div>
        }
      />

      <div className="grid items-start gap-4 lg:grid-cols-[1.55fr_1fr]">
        <Card className="overflow-hidden">
          <div className="clinical-hero border-b border-border/70 px-5 py-5">
            <div className="flex items-center gap-4">
              <UserAvatar name={user.name} size="lg" className="size-14 text-base ring-2 ring-card" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-base font-semibold tracking-[-0.02em]">{user.name}</p>
                  <UserStatusBadge isActive={user.is_active} />
                </div>
                <p className="mt-1 flex items-center gap-1.5 truncate text-[0.6875rem] text-muted-foreground">
                  <MailIcon className="size-3 text-primary" /> {user.email}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {user.roles.length === 0 ? (
                    <span className="text-[0.625rem] text-muted-foreground">No roles assigned</span>
                  ) : (
                    user.roles.map((role) => (
                      <Badge key={role.id} variant="outline" className="bg-card/80">
                        {role.display_name || role.name}
                      </Badge>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
          <CardContent className="flex flex-col gap-5">
            <dl className="grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-[0.625rem] font-medium tracking-wide text-muted-foreground uppercase">
                  Account status
                </dt>
                <dd className="mt-1 text-[0.8125rem]">
                  {user.is_active ? "Active — can sign in" : "Inactive — sign-in blocked"}
                </dd>
              </div>
              <div>
                <dt className="text-[0.625rem] font-medium tracking-wide text-muted-foreground uppercase">
                  Created
                </dt>
                <dd className="mt-1 text-[0.8125rem]">
                  {user.created_at ? formatDate(user.created_at) : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[0.625rem] font-medium tracking-wide text-muted-foreground uppercase">
                  Last updated
                </dt>
                <dd className="mt-1 text-[0.8125rem]">
                  {user.updated_at ? formatDateTime(user.updated_at) : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[0.625rem] font-medium tracking-wide text-muted-foreground uppercase">
                  User ID
                </dt>
                <dd className="mt-1 truncate font-mono text-[0.6875rem] text-muted-foreground">
                  {user.id}
                </dd>
              </div>
            </dl>

            {isSelf ? (
              <p className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-[0.6875rem] leading-relaxed text-muted-foreground">
                This is your own account. Use <Link to="/account" className="font-medium text-foreground underline-offset-4 hover:underline">Account</Link> to change your profile or password.
              </p>
            ) : null}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-1.5">
                <ShieldCheckIcon className="size-3.5 text-muted-foreground" /> Assigned roles
              </CardTitle>
              <Badge variant="outline">{user.roles.length}</Badge>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-1.5">
                {user.roles.length === 0 ? (
                  <p className="text-[0.6875rem] text-muted-foreground">No roles assigned.</p>
                ) : (
                  user.roles.map((role) => (
                    <span key={role.id} className="inline-flex items-center gap-1.5">
                      <Badge variant="outline">{role.display_name || role.name}</Badge>
                      {role.is_system ? <RoleTypeBadge isSystem /> : null}
                    </span>
                  ))
                )}
              </div>

              {canAssignRoles ? (
                isSelf ? (
                  <p className="border-t border-border pt-3 text-[0.6875rem] leading-relaxed text-muted-foreground">
                    You cannot change your own roles. Ask another administrator.
                  </p>
                ) : (
                  <div className="flex flex-col gap-3 border-t border-border pt-3">
                    <p className="text-[0.625rem] font-medium tracking-wide text-muted-foreground uppercase">
                      Update assignment
                    </p>
                    <div className="flex flex-col gap-2">
                      {roles.map((role) => {
                        const checked = selectedRoles.includes(role.id);
                        const inputId = `role-${role.id}`;
                        return (
                          <div
                            key={role.id}
                            className={cn(
                              "flex items-start gap-2.5 rounded-xl border px-3 py-2.5 transition-colors",
                              checked
                                ? "border-primary/20 bg-accent/40"
                                : "border-border/80 bg-card hover:bg-muted/35",
                            )}
                          >
                            <Checkbox
                              id={inputId}
                              checked={checked}
                              onCheckedChange={(value) => toggleRole(role.id, value === true)}
                              className="mt-0.5"
                            />
                            <label htmlFor={inputId} className="min-w-0 flex-1 cursor-pointer">
                              <span className="flex items-center justify-between gap-2">
                                <span className="block text-[0.75rem] font-medium">
                                  {role.display_name || role.name}
                                </span>
                                {role.is_system ? <RoleTypeBadge isSystem /> : null}
                              </span>
                              <span className="mt-0.5 block text-[0.625rem] leading-relaxed text-muted-foreground">
                                {role.description || `${role.permission_count ?? 0} permissions`}
                              </span>
                            </label>
                          </div>
                        );
                      })}
                    </div>
                    <Button
                      size="sm"
                      onClick={() => void saveRoles()}
                      disabled={!rolesChanged || roleMutation.isPending}
                      className="w-fit"
                    >
                      {roleMutation.isPending ? (
                        <Loader2Icon className="animate-spin" />
                      ) : (
                        <CheckIcon />
                      )}
                      Save roles
                    </Button>
                    <p className="text-[0.625rem] leading-relaxed text-muted-foreground">
                      You cannot grant a role whose permissions exceed your own. The API rejects
                      such changes.
                    </p>
                  </div>
                )
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-1.5">
                <KeyRoundIcon className="size-3.5 text-muted-foreground" /> Effective access
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">
                Effective permissions are the union of every assigned role. Changes take effect on
                the user&apos;s next request.
              </p>
              <Link
                to="/permissions"
                className="text-[0.6875rem] font-medium text-accent-strong underline-offset-4 hover:underline"
              >
                View the permission registry
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
