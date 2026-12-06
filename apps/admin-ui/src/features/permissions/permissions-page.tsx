import * as React from "react";
import { KeyRoundIcon, LockIcon, SearchIcon, XIcon } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useAllPermissions } from "./hooks";
import type { Permission } from "./types";

function groupPermissions(permissions: Permission[]): Array<[string, Permission[]]> {
  const groups = new Map<string, Permission[]>();
  for (const permission of permissions) {
    const key = permission.resource || "general";
    const list = groups.get(key) ?? [];
    list.push(permission);
    groups.set(key, list);
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
}

export function PermissionsPage() {
  const permissionsQuery = useAllPermissions();
  const [query, setQuery] = React.useState("");

  const normalized = query.trim().toLowerCase();
  const filtered = (permissionsQuery.data ?? []).filter((permission) => {
    if (!normalized) return true;
    return [permission.name, permission.display_name, permission.resource, permission.description]
      .filter(Boolean)
      .some((value) => value!.toLowerCase().includes(normalized));
  });
  const groups = groupPermissions(filtered);
  const total = permissionsQuery.data?.length ?? 0;

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <PageHeader
        eyebrow="System registry"
        title="Permissions"
        description="The system-managed capability registry. Roles reference these permissions; they cannot be created, renamed or deleted from the console."
        actions={
          <Badge variant="accent" className="gap-1.5">
            <LockIcon className="size-3" /> Read-only registry
          </Badge>
        }
      />

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-primary" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search permissions…"
            className="h-9 border-border/80 bg-card pl-8 text-xs"
            aria-label="Search permissions"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-2 grid size-5 -translate-y-1/2 place-items-center rounded text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <XIcon className="size-3" />
            </button>
          ) : null}
        </div>
        <div className="flex items-center gap-2 text-[0.6875rem] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-primary" />
          {permissionsQuery.isPending
            ? "Loading registry…"
            : `${total} capabilities across ${groupPermissions(permissionsQuery.data ?? []).length} resources`}
        </div>
      </div>

      {permissionsQuery.isPending ? (
        <div className="grid items-start gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-44 w-full" />
          ))}
        </div>
      ) : permissionsQuery.isError ? (
        <ErrorState
          error={permissionsQuery.error}
          title="Could not load the permission registry"
          onRetry={() => void permissionsQuery.refetch()}
        />
      ) : groups.length === 0 ? (
        <Card>
          <EmptyState
            icon={KeyRoundIcon}
            title={normalized ? "No permissions match that search" : "No permissions found"}
            description={
              normalized
                ? "Try a capability name such as users.view or roles.create."
                : "The registry is empty. Seed the application permissions on the server."
            }
            action={
              normalized ? (
                <Button variant="outline" size="sm" onClick={() => setQuery("")}>
                  Clear search
                </Button>
              ) : undefined
            }
          />
        </Card>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {groups.map(([resource, permissions]) => (
            <Card key={resource} className="overflow-hidden">
              <CardHeader className="border-b border-border/70 pb-4">
                <div className="flex min-w-0 items-start gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-primary/10 bg-accent/60 text-primary">
                    <KeyRoundIcon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <CardTitle className="truncate capitalize">
                      {resource.replace(/[_-]+/g, " ")}
                    </CardTitle>
                    <p className="mt-0.5 text-[0.625rem] text-muted-foreground">
                      Capabilities for this resource
                    </p>
                  </div>
                </div>
                <Badge variant="accent" className="tabular">
                  {permissions.length}
                </Badge>
              </CardHeader>
              <CardContent className="pt-1">
                <ul className="divide-y divide-border/80">
                  {permissions.map((permission) => (
                    <li
                      key={permission.id}
                      className="flex items-start justify-between gap-3 py-3 first:pt-2 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="text-[0.75rem] font-medium">{permission.display_name}</p>
                        <p className="mt-0.5 truncate font-mono text-[0.625rem] text-muted-foreground">
                          {permission.name}
                        </p>
                        {permission.description ? (
                          <p className="mt-1 text-[0.625rem] leading-relaxed text-muted-foreground">
                            {permission.description}
                          </p>
                        ) : null}
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-md border border-border bg-muted/55 px-1.5 py-0.5 font-mono text-[0.5625rem] text-muted-foreground",
                        )}
                      >
                        {permission.action}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <p className="text-[0.625rem] leading-relaxed text-muted-foreground">
        Permissions are seeded by the backend. Assign them to custom roles from a role&apos;s detail
        page.
      </p>
    </div>
  );
}
