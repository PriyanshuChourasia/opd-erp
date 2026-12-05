import * as React from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  MoreHorizontalIcon,
  SearchIcon,
  UploadIcon,
  FileSearchIcon,
  XIcon,
} from "lucide-react";

import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { FileTypeIcon, fileKindLabel } from "@/components/shared/file-icon";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { DocumentStatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
import { formatBytes, formatRelativeTime } from "@/lib/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useDocuments } from "./hooks";
import { toDocumentListParams, type DocumentsSearch } from "./search";
import type { DocumentItem } from "./types";

export function DocumentsPage({ search }: { search: DocumentsSearch }) {
  const navigate = useNavigate({ from: "/documents/" });
  const canUpload = useCan("documents.upload");
  const { data } = useDocuments(toDocumentListParams(search));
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

  function updateFilter(patch: Partial<DocumentsSearch>) {
    void navigate({
      search: (previous) => ({ ...previous, ...patch, page: 1 }),
      replace: true,
    });
  }

  function handleSort(columnId: string) {
    const nextSort = columnId as DocumentsSearch["sort"];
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

  const hasFilters = Boolean(
    search.q || (search.kind && search.kind !== "all") || (search.status && search.status !== "all"),
  );

  function clearFilters() {
    setQuery("");
    void navigate({ search: {}, replace: true });
  }

  const columns: DataTableColumn<DocumentItem>[] = [
    {
      id: "name",
      header: "Document",
      sortable: true,
      cell: (document) => (
        <Link
          to="/documents/$documentId"
          params={{ documentId: document.id }}
          className="group flex min-w-0 items-center gap-2.5"
        >
          <FileTypeIcon kind={document.kind} />
          <span className="min-w-0">
            <span className="block max-w-64 truncate text-[0.75rem] font-medium group-hover:underline">
              {document.name}
            </span>
            <span className="mt-0.5 block text-[0.625rem] text-muted-foreground">
              {fileKindLabel(document.kind)} · {formatBytes(document.sizeBytes)}
            </span>
          </span>
        </Link>
      ),
    },
    {
      id: "owner",
      header: "Owner",
      headerClassName: "hidden md:table-cell",
      className: "hidden md:table-cell",
      cell: (document) => (
        <span className="flex items-center gap-1.5 text-[0.6875rem] text-muted-foreground">
          <UserAvatar name={document.ownerName} size="sm" />
          <span className="max-w-28 truncate">{document.ownerName}</span>
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (document) => <DocumentStatusBadge status={document.status} />,
    },
    {
      id: "uploadedAt",
      header: "Uploaded",
      sortable: true,
      cell: (document) => (
        <span className="text-[0.6875rem] whitespace-nowrap text-muted-foreground">
          {formatRelativeTime(document.uploadedAt)}
        </span>
      ),
    },
    {
      id: "tags",
      header: "Tags",
      headerClassName: "hidden xl:table-cell",
      className: "hidden xl:table-cell",
      cell: (document) =>
        document.tags.length > 0 ? (
          <Badge variant="outline" className="font-normal">
            {document.tags[0]}
          </Badge>
        ) : (
          <span className="text-[0.625rem] text-muted-foreground">—</span>
        ),
    },
    {
      id: "actions",
      header: "",
      headerClassName: "w-10",
      className: "w-10",
      cell: (document) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Actions for ${document.name}`}
              className="text-muted-foreground"
            >
              <MoreHorizontalIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link to="/documents/$documentId" params={{ documentId: document.id }}>
                View details
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem disabled>Download · needs storage API</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Content"
        title="Documents"
        description="Metadata for documents in the workspace. File storage is not connected yet."
        actions={
          canUpload ? (
            <Button size="sm" asChild>
              <Link to="/documents/upload">
                <UploadIcon /> Upload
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
              placeholder="Search documents or tags…"
              className="h-8 pl-8 text-xs"
              aria-label="Search documents"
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
              value={search.kind ?? "all"}
              onValueChange={(value) =>
                updateFilter({ kind: value as DocumentsSearch["kind"] })
              }
            >
              <SelectTrigger className="h-8 w-[7.5rem] text-xs" aria-label="Filter by file type">
                <SelectValue placeholder="All types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="pdf">PDF</SelectItem>
                <SelectItem value="doc">Document</SelectItem>
                <SelectItem value="sheet">Spreadsheet</SelectItem>
                <SelectItem value="image">Image</SelectItem>
                <SelectItem value="archive">Archive</SelectItem>
                <SelectItem value="text">Text</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={search.status ?? "all"}
              onValueChange={(value) =>
                updateFilter({ status: value as DocumentsSearch["status"] })
              }
            >
              <SelectTrigger className="h-8 w-[7.5rem] text-xs" aria-label="Filter by status">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="ready">Ready</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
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
            {data.total} {data.total === 1 ? "document" : "documents"}
          </span>
        </div>

        <DataTable
          columns={columns}
          rows={data.items}
          getRowId={(document) => document.id}
          sort={search.sort ?? "uploadedAt"}
          direction={search.dir ?? "desc"}
          onSort={handleSort}
          caption="Workspace documents"
          emptyState={
            <EmptyState
              icon={FileSearchIcon}
              title={hasFilters ? "No documents match those filters" : "No documents yet"}
              description={
                hasFilters
                  ? "Try a different file type, status or search term."
                  : "Uploaded document metadata will appear here once storage is connected."
              }
              action={
                hasFilters ? (
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : canUpload ? (
                  <Button size="sm" asChild>
                    <Link to="/documents/upload">Upload document</Link>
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
        Demo metadata only. No file bytes, previews or download URLs are stored by this frontend.
      </p>
    </div>
  );
}
