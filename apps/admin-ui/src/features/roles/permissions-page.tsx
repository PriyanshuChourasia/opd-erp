import * as React from "react";
import { Link } from "@tanstack/react-router";
import { CheckIcon, MinusIcon, ShieldCheckIcon } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCan } from "@/features/auth/use-can";
import { PERMISSION_GROUPS } from "@/lib/permissions";
import { useRoles } from "./hooks";

export function PermissionsPage() {
  const { data: roles } = useRoles();
  const canManage = useCan("roles.manage");
  const permissionCount = PERMISSION_GROUPS.reduce(
    (sum, group) => sum + group.permissions.length,
    0,
  );

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Access"
        title="Permission matrix"
        description="How each role maps to the workspace permission catalogue."
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link to="/roles">Roles</Link>
            </Button>
            {canManage ? (
              <Button size="sm" asChild>
                <Link to="/roles/create">New role</Link>
              </Button>
            ) : null}
          </>
        }
      />

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Badge variant="outline">{permissionCount} permission definitions</Badge>
        <Badge variant="outline">{roles.length} roles</Badge>
        <span className="text-[0.6875rem] text-muted-foreground">
          A check means the role grants that permission. The API must still authorize every
          request.
        </span>
      </div>

      <Card className="mt-3 overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="min-w-[820px]">
            <TableHeader>
              <TableRow>
                <TableHead className="sticky left-0 z-10 min-w-[16rem] bg-card pl-5">
                  Permission
                </TableHead>
                {roles.map((role) => (
                  <TableHead key={role.id} className="min-w-[8.5rem] text-center">
                    <Link
                      to="/roles/$roleId"
                      params={{ roleId: role.id }}
                      className="inline-flex flex-col items-center gap-0.5 hover:text-foreground"
                    >
                      <span className="text-[0.625rem] font-semibold tracking-normal text-foreground normal-case">
                        {role.name}
                      </span>
                      <span className="text-[0.5625rem] font-normal tracking-normal text-muted-foreground normal-case">
                        {role.memberCount} {role.memberCount === 1 ? "member" : "members"}
                      </span>
                    </Link>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {PERMISSION_GROUPS.map((group) => (
                <React.Fragment key={group.id}>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableCell
                      colSpan={roles.length + 1}
                      className="sticky left-0 pl-5 text-[0.625rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase"
                    >
                      {group.label}
                    </TableCell>
                  </TableRow>
                  {group.permissions.map((permission) => (
                    <TableRow key={permission.id}>
                      <TableCell className="sticky left-0 bg-card pl-5">
                        <p className="text-[0.75rem] font-medium">{permission.label}</p>
                        <p className="mt-0.5 text-[0.625rem] text-muted-foreground">
                          {permission.description}
                        </p>
                      </TableCell>
                      {roles.map((role) => {
                        const allowed =
                          role.permissions.includes("*") ||
                          role.permissions.includes(permission.id);
                        return (
                          <TableCell key={role.id} className="text-center">
                            <span
                              className={
                                allowed
                                  ? "mx-auto grid size-5 place-items-center rounded-full bg-success-soft text-success"
                                  : "mx-auto grid size-5 place-items-center rounded-full bg-muted text-muted-foreground/40"
                              }
                              aria-label={allowed ? "Granted" : "Not granted"}
                            >
                              {allowed ? (
                                <CheckIcon className="size-3" strokeWidth={2.5} />
                              ) : (
                                <MinusIcon className="size-3" />
                              )}
                            </span>
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-dashed border-border bg-muted/30 px-3.5 py-3">
        <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">
          This matrix describes intended frontend visibility only. It is not a security boundary:
          the backend must validate the authenticated identity and permission for every operation.
        </p>
      </div>
    </div>
  );
}
