import * as React from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  MoreHorizontalIcon,
  SearchIcon,
  UserPlusIcon,
  UserRoundSearchIcon,
  XIcon,
} from "lucide-react";

import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { UserStatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCan } from "@/features/auth/use-can";
import { useRoles } from "@/features/roles/hooks";
import { formatDate } from "@/lib/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useUsers } from "./hooks";
import { toUserListParams, type UsersSearch } from "./search";
import type { AdminUser } from "./types";

function RolesCell({ user }: { user: AdminUser }) {
  if (user.roles.length === 0) {
    return <span className="text-[0.6875rem] text-muted-foreground/70">No role</span>;
  }
  const [first, ...rest] = user.roles;
  return (
    <span className="flex flex-wrap items-center gap-1">
      <Badge variant="outline" className="font-normal">
        {first?.display_name ?? first?.name}
      </Badge>
      {rest.length > 0 ? (
        <Badge variant="default" className="font-normal">
          +{rest.length}
        </Badge>
      ) : null}
    </span>
  );
}

export function UsersPage({ search }: { search: UsersSearch }) {
  const navigate = useNavigate({ from: "/users/" });
  const canCreate = useCan("users.create");
  const canUpdate = useCan("users.update");
  const canManageRoles = useCan("users.roles.sync");
  const params = toUserListParams(search);
  const usersQuery = useUsers(params);
  const rolesQuery = useRoles();
  const [query, setQuery] = React.useState(search.q ?? "");
  const debouncedQuery = useDebouncedValue(query, 300);

  React.useEffect(() => {
    setQuery(search.q ?? "");
  }, [search.q]);

  React.useEffect(() => {
    const current = search.q ?? "";
    if (debouncedQuery === current) return;
    void navigate({
      search: (previous) => ({ ...previous, q: debouncedQuery || undefined, page: 1 }),
      replace: true,
    });
  }, [debouncedQuery, navigate, search.q]);

  function updateFilter(patch: Partial<UsersSearch>) {
    void navigate({
      search: (previous) => ({ ...previous, ...patch, page: 1 }),
      replace: true,
    });
  }

  const hasFilters = Boolean(search.q || search.role || (search.status && search.status !== "all"));

  function clearFilters() {
    setQuery("");
    void navigate({ search: {}, replace: true });
  }

  const columns: DataTableColumn<AdminUser>[] = [
    {
      id: "name",
      header: "User",
      cell: (user) => (
        <Link
          to="/users/$userId"
          params={{ userId: user.id }}
          className="group flex min-w-0 items-center gap-2.5"
        >
          <UserAvatar name={user.name} />
          <span className="min-w-0">
            <span className="block max-w-48 truncate text-[0.75rem] font-medium group-hover:underline">
              {user.name}
            </span>
            <span className="mt-0.5 block max-w-52 truncate text-[0.6875rem] text-muted-foreground">
              {user.email}
            </span>
          </span>
        </Link>
      ),
    },
    {
      id: "roles",
      header: "Roles",
      headerClassName: "hidden sm:table-cell",
      className: "hidden sm:table-cell",
      cell: (user) => <RolesCell user={user} />,
    },
    {
      id: "status",
      header: "Status",
      cell: (user) => <UserStatusBadge isActive={user.is_active} />,
    },
    {
      id: "created_at",
      header: "Created",
      headerClassName: "hidden lg:table-cell",
      className: "hidden lg:table-cell",
      cell: (user) => (
        <span className="text-[0.6875rem] text-muted-foreground">
          {user.created_at ? formatDate(user.created_at) : "—"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      headerClassName: "w-10",
      className: "w-10",
      cell: (user) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Actions for ${user.name}`}
              className="text-muted-foreground"
            >
              <MoreHorizontalIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link to="/users/$userId" params={{ userId: user.id }}>
                View profile
              </Link>
            </DropdownMenuItem>
            {canUpdate ? (
              <DropdownMenuItem asChild>
                <Link to="/users/$userId/edit" params={{ userId: user.id }}>
                  Edit details
                </Link>
              </DropdownMenuItem>
            ) : null}
            {canUpdate || canManageRoles ? <DropdownMenuSeparator /> : null}
            {canUpdate || canManageRoles ? (
              <DropdownMenuItem asChild>
                <Link to="/users/$userId" params={{ userId: user.id }}>
                  Manage account
                </Link>
              </DropdownMenuItem>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const data = usersQuery.data;

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <PageHeader
        eyebrow="People & access"
        title="Users"
        description="The people entrusted with Sonoscan access, the roles they hold and their account state."
        actions={
          canCreate ? (
            <Button size="sm" asChild>
              <Link to="/users/create">
                <UserPlusIcon /> Create user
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
            <CardTitle>User directory</CardTitle>
            <p className="mt-1 text-[0.6875rem] text-muted-foreground">
              Search, filter and manage clinical console access.
            </p>
          </div>
          <Badge variant="accent" className="tabular">
            {data ? `${data.total} ${data.total === 1 ? "user" : "users"}` : "Loading…"}
          </Badge>
        </CardHeader>
        <div className="flex flex-col gap-2.5 border-b border-border bg-muted/20 p-3.5 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-primary" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name or email…"
              className="h-9 border-border/80 bg-card pl-8 text-xs"
              aria-label="Search users"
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
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={search.role ?? "all"}
              onValueChange={(value) => updateFilter({ role: value === "all" ? undefined : value })}
            >
              <SelectTrigger className="h-9 w-[8.5rem] border-border/80 bg-card text-xs" aria-label="Filter by role">
                <SelectValue placeholder="All roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                {(rolesQuery.data ?? []).map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    {role.display_name || role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={search.status ?? "all"}
              onValueChange={(value) =>
                updateFilter({ status: value as UsersSearch["status"] })
              }
            >
              <SelectTrigger className="h-9 w-[7.75rem] border-border/80 bg-card text-xs" aria-label="Filter by status">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            {hasFilters ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="h-9 px-2 text-[0.6875rem] text-muted-foreground"
              >
                Reset
              </Button>
            ) : null}
          </div>
          <span className="text-[0.6875rem] text-muted-foreground sm:ml-auto">
            {hasFilters ? "Filtered directory" : "Showing every account"}
          </span>
        </div>

        {usersQuery.isError ? (
          <div className="p-4">
            <ErrorState error={usersQuery.error} onRetry={() => void usersQuery.refetch()} />
          </div>
        ) : (
          <>
            <DataTable
              columns={columns}
              rows={data?.items ?? []}
              getRowId={(user) => user.id}
              isLoading={usersQuery.isPending}
              caption="Sonoscan users"
              emptyState={
                <EmptyState
                  icon={UserRoundSearchIcon}
                  title={hasFilters ? "No users match those filters" : "No users yet"}
                  description={
                    hasFilters
                      ? "Try a different search or clear the filters to see the full directory."
                      : "Create the first account and assign it a role to grant access."
                  }
                  action={
                    hasFilters ? (
                      <Button variant="outline" size="sm" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    ) : canCreate ? (
                      <Button size="sm" asChild>
                        <Link to="/users/create">Create user</Link>
                      </Button>
                    ) : undefined
                  }
                />
              }
            />

            {data ? (
              <Pagination
                page={data.page}
                pageCount={data.pageCount}
                total={data.total}
                pageSize={data.pageSize}
                onPageChange={(page) => {
                  void navigate({ search: (previous) => ({ ...previous, page }), replace: true });
                }}
                onPageSizeChange={(size) => {
                  void navigate({
                    search: (previous) => ({ ...previous, size, page: 1 }),
                    replace: true,
                  });
                }}
              />
            ) : null}
          </>
        )}
      </Card>
    </div>
  );
}
