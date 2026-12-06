import * as React from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { MoreHorizontalIcon, PlusIcon, SearchIcon, ShieldIcon, XIcon } from "lucide-react";

import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { RoleTypeBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useCan } from "@/features/auth/use-can";
import { formatDate } from "@/lib/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useRoles } from "./hooks";
import type { Role } from "./types";

export function RolesPage({ search }: { search: { q?: string } }) {
  const navigate = useNavigate({ from: "/roles/" });
  const canCreate = useCan("roles.create");
  const [query, setQuery] = React.useState(search.q ?? "");
  const debouncedQuery = useDebouncedValue(query, 300);
  const rolesQuery = useRoles({ search: search.q });

  React.useEffect(() => {
    setQuery(search.q ?? "");
  }, [search.q]);

  React.useEffect(() => {
    const current = search.q ?? "";
    if (debouncedQuery === current) return;
    void navigate({
      search: (previous) => ({ ...previous, q: debouncedQuery || undefined }),
      replace: true,
    });
  }, [debouncedQuery, navigate, search.q]);

  const columns: DataTableColumn<Role>[] = [
    {
      id: "role",
      header: "Role",
      cell: (role) => (
        <Link to="/roles/$roleId" params={{ roleId: role.id }} className="group block min-w-0">
          <span className="flex items-center gap-2">
            <span className="block truncate text-[0.8125rem] font-medium group-hover:underline">
              {role.display_name || role.name}
            </span>
            <RoleTypeBadge isSystem={role.is_system} />
          </span>
          <span className="mt-0.5 block truncate font-mono text-[0.625rem] text-muted-foreground">
            {role.name}
          </span>
        </Link>
      ),
    },
    {
      id: "description",
      header: "Description",
      headerClassName: "hidden md:table-cell",
      className: "hidden md:table-cell",
      cell: (role) => (
        <span className="line-clamp-1 max-w-md text-[0.6875rem] text-muted-foreground">
          {role.description || "—"}
        </span>
      ),
    },
    {
      id: "permissions",
      header: "Permissions",
      cell: (role) => (
        <Badge variant="outline" className="font-normal tabular">
          {role.permission_count ?? 0}
        </Badge>
      ),
    },
    {
      id: "members",
      header: "Members",
      headerClassName: "hidden sm:table-cell",
      className: "hidden sm:table-cell",
      cell: (role) => (
        <span className="text-[0.6875rem] text-muted-foreground tabular">
          {role.member_count ?? 0}
        </span>
      ),
    },
    {
      id: "created",
      header: "Created",
      headerClassName: "hidden xl:table-cell",
      className: "hidden xl:table-cell",
      cell: (role) => (
        <span className="text-[0.6875rem] text-muted-foreground">
          {role.created_at ? formatDate(role.created_at) : "—"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      headerClassName: "w-10",
      className: "w-10",
      cell: (role) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Actions for ${role.display_name || role.name}`}
              className="text-muted-foreground"
            >
              <MoreHorizontalIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link to="/roles/$roleId" params={{ roleId: role.id }}>
                View role
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const data = rolesQuery.data ?? [];

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <PageHeader
        eyebrow="Access policy"
        title="Roles"
        description="Compose access from the permission registry. System roles are managed by the application."
        actions={
          canCreate ? (
            <Button size="sm" asChild>
              <Link to="/roles/create">
                <PlusIcon /> Create role
              </Link>
            </Button>
          ) : (
            <Badge variant="outline">Read-only access</Badge>
          )
        }
      />

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border/70 pb-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <ShieldIcon className="size-4 text-primary" /> Access roles
            </CardTitle>
            <p className="mt-1 text-[0.6875rem] text-muted-foreground">
              Reusable policies that group capabilities for your teams.
            </p>
          </div>
          <Badge variant="accent" className="tabular">
            {rolesQuery.isPending
              ? "Loading…"
              : `${data.length} ${data.length === 1 ? "role" : "roles"}`}
          </Badge>
        </CardHeader>
        <div className="flex flex-col gap-2.5 border-b border-border bg-muted/20 p-3.5 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-primary" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search roles…"
              className="h-9 border-border/80 bg-card pl-8 text-xs"
              aria-label="Search roles"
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
          <span className="text-[0.6875rem] text-muted-foreground sm:ml-auto">
            {search.q ? "Filtered roles" : "Every role and policy"}
          </span>
        </div>

        {rolesQuery.isError ? (
          <div className="p-4">
            <ErrorState error={rolesQuery.error} onRetry={() => void rolesQuery.refetch()} />
          </div>
        ) : (
          <DataTable
            columns={columns}
            rows={data}
            getRowId={(role) => role.id}
            isLoading={rolesQuery.isPending}
            caption="Access roles"
            emptyState={
              <EmptyState
                icon={ShieldIcon}
                title={search.q ? "No roles match that search" : "No roles yet"}
                description={
                  search.q
                    ? "Try a different term to find the role you need."
                    : "Create a role to group permissions for a set of users."
                }
                action={
                  search.q ? (
                    <Button variant="outline" size="sm" onClick={() => setQuery("")}>
                      Clear search
                    </Button>
                  ) : canCreate ? (
                    <Button size="sm" asChild>
                      <Link to="/roles/create">Create role</Link>
                    </Button>
                  ) : undefined
                }
              />
            }
          />
        )}
      </Card>
    </div>
  );
}
