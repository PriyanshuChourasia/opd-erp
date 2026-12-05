import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  ClockIcon,
  MailIcon,
  PencilIcon,
  ShieldCheckIcon,
  UserCheckIcon,
  UserXIcon,
} from "lucide-react";
import { toast } from "sonner";

import { UserAvatar } from "@/components/shared/user-avatar";
import { UserStatusBadge } from "@/components/shared/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useCan } from "@/features/auth/use-can";
import { useRole } from "@/features/roles/hooks";
import { ApiError } from "@/lib/api/errors";
import { formatDateTime, formatRelativeTime } from "@/lib/format";
import { hasPermission, permissionLabel } from "@/lib/permissions";
import { useSetUserStatus, useUser } from "./hooks";
import type { UserStatus } from "./types";

export function UserDetailPage({ userId }: { userId: string }) {
  const navigate = useNavigate();
  const canWrite = useCan("users.write");
  const { data: user } = useUser(userId);
  const { data: roleDetail } = useRole(user?.roleId ?? "");
  const statusMutation = useSetUserStatus(userId);

  if (!user) {
    return (
      <div className="py-20 text-center">
        <p className="text-sm text-muted-foreground">This user could not be found.</p>
        <Button variant="outline" className="mt-4" asChild>
          <Link to="/users">Back to users</Link>
        </Button>
      </div>
    );
  }

  const role = roleDetail?.role;
  const permissions = role?.permissions ?? [];

  async function changeStatus(status: UserStatus) {
    try {
      await statusMutation.mutateAsync(status);
      toast.success(
        status === "suspended"
          ? `${user?.name ?? "User"} was suspended in the demo workspace`
          : `${user?.name ?? "User"} was reactivated`,
      );
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not update the account.");
      throw error;
    }
  }

  return (
    <div className="animate-fade-up">
      <button
        type="button"
        onClick={() => void navigate({ to: "/users" })}
        className="mb-4 inline-flex items-center gap-1.5 text-[0.6875rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-3.5" /> All users
      </button>

      <PageHeader
        eyebrow="User profile"
        title={user.name}
        description={`${user.title} · ${user.email}`}
        actions={
          <>
            {canWrite ? (
              <Button variant="outline" size="sm" asChild>
                <Link to="/users/$userId/edit" params={{ userId: user.id }}>
                  <PencilIcon /> Edit details
                </Link>
              </Button>
            ) : null}
            {canWrite ? (
              user.status === "suspended" ? (
                <ConfirmDialog
                  trigger={
                    <Button size="sm" variant="outline">
                      <UserCheckIcon /> Reactivate
                    </Button>
                  }
                  title="Reactivate this account?"
                  description={`${user.name} will regain the access granted by the ${user.roleName} role. This demo change is held in memory only.`}
                  confirmLabel="Reactivate user"
                  pendingLabel="Reactivating…"
                  destructive={false}
                  onConfirm={() => changeStatus("active")}
                />
              ) : (
                <ConfirmDialog
                  trigger={
                    <Button size="sm" variant="outline">
                      <UserXIcon /> Suspend
                    </Button>
                  }
                  title="Suspend this account?"
                  description={`${user.name} will no longer be able to sign in once the backend enforces account status. No request is sent in this demo.`}
                  confirmLabel="Suspend user"
                  pendingLabel="Suspending…"
                  onConfirm={() => changeStatus("suspended")}
                />
              )
            ) : null}
          </>
        }
      />

      <div className="mt-5 grid gap-3 lg:grid-cols-[19rem_1fr]">
        <Card className="self-start">
          <CardContent className="flex flex-col items-center py-7 text-center">
            <UserAvatar name={user.name} size="lg" className="size-14 text-base" />
            <h2 className="mt-3 text-base font-semibold tracking-[-0.02em]">{user.name}</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">{user.title}</p>
            <div className="mt-2.5">
              <UserStatusBadge status={user.status} />
            </div>
            <div className="mt-5 w-full space-y-2.5 border-t border-border pt-4 text-left">
              <div className="flex items-center gap-2.5 text-[0.6875rem]">
                <MailIcon className="size-3.5 shrink-0 text-muted-foreground" />
                <span className="truncate text-muted-foreground">{user.email}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[0.6875rem]">
                <CalendarDaysIcon className="size-3.5 shrink-0 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {user.status === "invited" ? "Invited" : "Joined"}{" "}
                  {formatDateTime(user.createdAt)}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-[0.6875rem]">
                <ClockIcon className="size-3.5 shrink-0 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {user.lastActiveAt
                    ? `Active ${formatRelativeTime(user.lastActiveAt)}`
                    : "No sign-in recorded"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Role & access</CardTitle>
                <CardDescription>
                  The workspace role assigned to this account.
                </CardDescription>
              </div>
              <Badge variant="accent">{user.roleName}</Badge>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 px-3.5 py-3">
                <div className="flex items-center gap-3">
                  <span className="grid size-8 place-items-center rounded-md border border-border bg-card text-muted-foreground">
                    <ShieldCheckIcon className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs font-medium">{role?.name ?? user.roleName}</p>
                    <p className="mt-0.5 text-[0.625rem] text-muted-foreground">
                      {permissions.includes("*")
                        ? "All workspace permissions"
                        : `${permissions.length} permissions granted`}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/roles/$roleId" params={{ roleId: user.roleId }}>
                    View role
                  </Link>
                </Button>
              </div>

              {role?.description ? (
                <p className="mt-3 text-[0.6875rem] leading-relaxed text-muted-foreground">
                  {role.description}
                </p>
              ) : null}

              <Separator className="my-4" />

              <p className="text-[0.625rem] font-semibold tracking-wide text-muted-foreground uppercase">
                Permission summary
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {permissions.includes("*") ? (
                  <Badge variant="outline">All permissions</Badge>
                ) : permissions.length > 0 ? (
                  permissions.slice(0, 6).map((permission) => (
                    <Badge key={permission} variant="outline" className="font-normal">
                      {permissionLabel(permission)}
                    </Badge>
                  ))
                ) : (
                  <span className="text-[0.6875rem] text-muted-foreground">
                    No permissions assigned.
                  </span>
                )}
              </div>
              <p className="mt-4 rounded-md bg-muted/50 px-3 py-2 text-[0.625rem] leading-relaxed text-muted-foreground">
                Frontend guards are a usability layer. The API must authorize every request
                independently.
              </p>
            </CardContent>
          </Card>

          <div className="grid gap-3 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Account status</CardTitle>
                  <CardDescription>Lifecycle state for this identity.</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium capitalize">{user.status}</p>
                    <p className="mt-0.5 text-[0.625rem] text-muted-foreground">
                      {user.status === "active"
                        ? "Can sign in when the backend is connected."
                        : user.status === "invited"
                          ? "Invitation pending delivery."
                          : "Sign-in should be blocked by the API."}
                    </p>
                  </div>
                  <UserStatusBadge status={user.status} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Session policy</CardTitle>
                  <CardDescription>Managed by the identity service.</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Session duration, MFA and token rotation are not implemented in this frontend
                  demo. They will follow the backend&apos;s agreed session protocol.
                </p>
              </CardContent>
            </Card>
          </div>

          {role && !permissions.includes("*") && hasPermission(permissions, "audit.read") ? (
            <p className="px-1 text-[0.625rem] text-muted-foreground">
              Audit visibility is read-only. Per-user session history is not exposed by the mock
              adapter.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
