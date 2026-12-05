import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeftIcon,
  CheckIcon,
  KeyRoundIcon,
  MinusIcon,
  ShieldCheckIcon,
  UsersRoundIcon,
} from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatRelativeTime } from "@/lib/format";
import { PERMISSION_GROUPS, permissionLabel } from "@/lib/permissions";
import { useRole } from "./hooks";

export function RoleDetailPage({ roleId }: { roleId: string }) {
  const navigate = useNavigate();
  const { data } = useRole(roleId);

  if (!data) {
    return <p className="py-20 text-center text-sm text-muted-foreground">Role not found.</p>;
  }

  const { role, members } = data;
  const permissionCount = role.permissions.includes("*")
    ? PERMISSION_GROUPS.reduce((sum, group) => sum + group.permissions.length, 0)
    : role.permissions.length;

  return (
    <div className="animate-fade-up">
      <button
        type="button"
        onClick={() => void navigate({ to: "/roles" })}
        className="mb-4 inline-flex items-center gap-1.5 text-[0.6875rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-3.5" /> All roles
      </button>

      <PageHeader
        eyebrow="Access · Role"
        title={role.name}
        description={role.description}
        actions={
          <>
            {role.isSystem ? <Badge variant="outline">System role</Badge> : null}
            <Button variant="outline" size="sm" asChild>
              <Link to="/permissions">
                <KeyRoundIcon /> Permission matrix
              </Link>
            </Button>
          </>
        }
      />

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-card">
          <span className="grid size-8 place-items-center rounded-lg border border-border bg-muted/50 text-muted-foreground">
            <UsersRoundIcon className="size-4" />
          </span>
          <div>
            <p className="text-lg leading-none font-semibold tabular">{role.memberCount}</p>
            <p className="mt-1 text-[0.6875rem] text-muted-foreground">Members</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-card">
          <span className="grid size-8 place-items-center rounded-lg border border-border bg-muted/50 text-muted-foreground">
            <KeyRoundIcon className="size-4" />
          </span>
          <div>
            <p className="text-lg leading-none font-semibold tabular">{permissionCount}</p>
            <p className="mt-1 text-[0.6875rem] text-muted-foreground">Permissions</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-card">
          <span className="grid size-8 place-items-center rounded-lg border border-border bg-muted/50 text-muted-foreground">
            <ShieldCheckIcon className="size-4" />
          </span>
          <div>
            <p className="text-[0.75rem] leading-none font-semibold">
              {role.isSystem ? "System" : "Custom"}
            </p>
            <p className="mt-1.5 text-[0.6875rem] text-muted-foreground">
              Updated {formatRelativeTime(role.updatedAt)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-[1.1fr_1fr]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Permission policy</CardTitle>
              <CardDescription>
                {role.permissions.includes("*")
                  ? "This role bypasses individual checks with the wildcard permission."
                  : "These are the permissions granted by this role."}
              </CardDescription>
            </div>
            {role.permissions.includes("*") ? <Badge variant="accent">All access</Badge> : null}
          </CardHeader>
          <CardContent className="flex flex-col gap-4 pt-4">
            {PERMISSION_GROUPS.map((group) => {
              const granted = group.permissions.filter(
                (permission) =>
                  role.permissions.includes("*") || role.permissions.includes(permission.id),
              );
              if (granted.length === 0) return null;
              return (
                <div key={group.id}>
                  <p className="text-[0.625rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                    {group.label}
                  </p>
                  <ul className="mt-2 flex flex-col gap-1">
                    {group.permissions.map((permission) => {
                      const allowed =
                        role.permissions.includes("*") ||
                        role.permissions.includes(permission.id);
                      return (
                        <li
                          key={permission.id}
                          className="flex items-start gap-2.5 rounded-md px-1 py-1"
                        >
                          <span
                            className={
                              allowed
                                ? "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-success-soft text-success"
                                : "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground/50"
                            }
                          >
                            {allowed ? (
                              <CheckIcon className="size-2.5" strokeWidth={3} />
                            ) : (
                              <MinusIcon className="size-2.5" />
                            )}
                          </span>
                          <span>
                            <span
                              className={
                                allowed
                                  ? "block text-[0.75rem] font-medium"
                                  : "block text-[0.75rem] text-muted-foreground"
                              }
                            >
                              {permission.label}
                            </span>
                            <span className="block text-[0.625rem] text-muted-foreground">
                              {allowed ? permission.description : "Not granted by this role"}
                            </span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Assigned members</CardTitle>
              <CardDescription>People currently holding this role.</CardDescription>
            </div>
            <Badge variant="outline">{members.length}</Badge>
          </CardHeader>
          <CardContent className="px-0 pt-3 pb-0">
            {members.length === 0 ? (
              <EmptyState
                icon={UsersRoundIcon}
                title="No members assigned"
                description="Assign this role to a user to grant its permission policy."
                action={
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/users">Manage users</Link>
                  </Button>
                }
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-5">User</TableHead>
                    <TableHead className="hidden sm:table-cell">Status</TableHead>
                    <TableHead className="pr-5 text-right">Profile</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {members.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell className="pl-5">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar name={member.name} />
                          <div className="min-w-0">
                            <p className="truncate text-[0.75rem] font-medium">{member.name}</p>
                            <p className="truncate text-[0.625rem] text-muted-foreground">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <Badge
                          variant={
                            member.status === "active"
                              ? "success"
                              : member.status === "invited"
                                ? "warning"
                                : "default"
                          }
                          className="capitalize"
                        >
                          {member.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="pr-5 text-right">
                        <Button variant="ghost" size="sm" asChild>
                          <Link to="/users/$userId" params={{ userId: member.id }}>
                            View
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <p className="mt-4 text-[0.625rem] text-muted-foreground">
        Permission labels:{" "}
        {role.permissions.includes("*")
          ? "all permissions"
          : role.permissions.map(permissionLabel).join(", ")}
        . Backend authorization remains authoritative.
      </p>
    </div>
  );
}
