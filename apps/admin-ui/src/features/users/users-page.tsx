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
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { UserAvatar } from "@/components/shared/user-avatar";
import { UserStatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
import { formatDate, formatRelativeTime } from "@/lib/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useUsers } from "./hooks";
import { toUserListParams, type UsersSearch } from "./search";
import type { AdminUser } from "./types";

export function UsersPage({ search }: { search: UsersSearch }) {
  const navigate = useNavigate({ from: "/users/" });
  const canWrite = useCan("users.write");
  const params = toUserListParams(search);
  const { data } = useUsers(params);
  const { data: roles } = useRoles();
  const [query, setQuery] = React.useState(search.q ?? "");
  const debouncedQuery = useDebouncedValue(query, 300);

  React.useEffect(() => {
    setQuery(search.q ?? "");
  }, [search.q]);

  React.useEffect(() => {
    const current = search.q ?? "";
    if (debouncedQuery === current) return;
    void navigate({
      search: (previous) => ({
        ...previous,
        q: debouncedQuery || undefined,
        page: 1,
      }),
      replace: true,
    });
  }, [debouncedQuery, navigate, search.q]);

  function updateFilter(patch: Partial<UsersSearch>) {
    void navigate({
      search: (previous) => ({ ...previous, ...patch, page: 1 }),
      replace: true,
    });
  }

  function handleSort(columnId: string) {
    const nextSort = columnId as UsersSearch["sort"];
    const nextDirection =
      search.sort === nextSort && search.dir === "asc" ? "desc" : "asc";
    void navigate({
      search: (previous) => ({
        ...previous,
        sort: nextSort,
        dir: nextDirection,
        page: 1,
      }),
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
      sortable: true,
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
      id: "role",
      header: "Role",
      headerClassName: "hidden sm:table-cell",
      className: "hidden sm:table-cell",
      cell: (user) => (
        <Badge variant="outline" className="font-normal">
          {user.roleName}
        </Badge>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (user) => <UserStatusBadge status={user.status} />,
    },
    {
      id: "lastActiveAt",
      header: "Last active",
      sortable: true,
      headerClassName: "hidden lg:table-cell",
      className: "hidden lg:table-cell",
      cell: (user) =>
        user.lastActiveAt ? (
          <span className="text-[0.6875rem] text-muted-foreground">
            {formatRelativeTime(user.lastActiveAt)}
          </span>
        ) : (
          <span className="text-[0.6875rem] text-muted-foreground/60">Not yet</span>
        ),
    },
    {
      id: "createdAt",
      header: "Created",
      sortable: true,
      headerClassName: "hidden xl:table-cell",
      className: "hidden xl:table-cell",
      cell: (user) => (
        <span className="text-[0.6875rem] text-muted-foreground">
          {formatDate(user.createdAt)}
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
            {canWrite ? (
              <>
                <DropdownMenuItem asChild>
                  <Link to="/users/$userId/edit" params={{ userId: user.id }}>
                    Edit details
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/users/$userId" params={{ userId: user.id }}>
                    Manage access
                  </Link>
                </DropdownMenuItem>
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Access"
        title="Users"
        description="People with workspace access, their roles and account lifecycle."
        actions={
          canWrite ? (
            <Button size="sm" asChild>
              <Link to="/users/create">
                <UserPlusIcon /> Invite user
              </Link>
            </Button>
          ) : (
            <Badge variant="outline">Read-only access</Badge>
          )
        }
      />

      <Card className="mt-5 overflow-hidden">
        <div className="flex flex-col gap-2.5 border-b border-border p-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, email or title…"
              className="h-8 pl-8 text-xs"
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
              onValueChange={(value) =>
                updateFilter({ role: value === "all" ? undefined : value })
              }
            >
              <SelectTrigger className="h-8 w-[8.5rem] text-xs" aria-label="Filter by role">
                <SelectValue placeholder="All roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                {roles.map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={search.status ?? "all"}
              onValueChange={(value) =>
                updateFilter({
                  status: value as UsersSearch["status"],
                })
              }
            >
              <SelectTrigger className="h-8 w-[8rem] text-xs" aria-label="Filter by status">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="invited">Invited</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>
            {hasFilters ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="h-8 px-2 text-[0.6875rem] text-muted-foreground"
              >
                Reset
              </Button>
            ) : null}
          </div>
          <span className="ml-auto hidden text-[0.6875rem] text-muted-foreground sm:block">
            {data.total} {data.total === 1 ? "user" : "users"}
          </span>
        </div>

        <DataTable
          columns={columns}
          rows={data.items}
          getRowId={(user) => user.id}
          sort={search.sort ?? "createdAt"}
          direction={search.dir ?? "desc"}
          onSort={handleSort}
          caption="Workspace users"
          emptyState={
            <EmptyState
              icon={UserRoundSearchIcon}
              title={hasFilters ? "No users match those filters" : "No users yet"}
              description={
                hasFilters
                  ? "Try a different search or clear the filters to see the full directory."
                  : "Invite the first person to give them access to the workspace."
              }
              action={
                hasFilters ? (
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : canWrite ? (
                  <Button size="sm" asChild>
                    <Link to="/users/create">Invite user</Link>
                  </Button>
                ) : undefined
              }
            />
          }
        />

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
      </Card>

      <p className="mt-3 text-[0.625rem] text-muted-foreground">
        Demo directory · {data.total} sample users. Account status changes are stored in memory
        only.
      </p>
    </div>
  );
}
