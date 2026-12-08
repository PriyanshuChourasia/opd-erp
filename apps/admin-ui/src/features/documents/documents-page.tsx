import * as React from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  DownloadIcon,
  EyeIcon,
  FileImageIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  MoreHorizontalIcon,
  PencilIcon,
  RotateCcwIcon,
  SearchIcon,
  Trash2Icon,
  UploadCloudIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";

import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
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
import { useAuthSession } from "@/features/auth/auth-store";
import { useCan } from "@/features/auth/use-can";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { ApiError } from "@/lib/api/errors";
import { downloadBlob, documentFilename } from "@/lib/download";
import { formatBytes, formatDate } from "@/lib/format";
import { documentsService } from "./api/documents.service";
import {
  DocumentStatusBadge,
  DocumentTypeBadge,
  DocumentVisibilityBadge,
} from "./components/document-badges";
import { ConfirmDocumentDialog } from "./components/confirm-document-dialog";
import { DocumentPreviewDialog } from "./components/document-preview-dialog";
import { UploadDocumentDialog } from "./components/upload-document-dialog";
import {
  useDeleteDocument,
  useDocumentCategoryOptions,
  useDocuments,
  useRestoreDocument,
} from "./hooks";
import { MIME_OPTIONS } from "./schemas";
import {
  DOCUMENT_TYPES,
  documentTitle,
  documentTypeLabel,
  toDocumentListParams,
  type DocumentsSearch,
} from "./search";
import type { AdminDocument, DocumentSort } from "./types";

function DocumentIcon({ mimeType }: { mimeType: string }) {
  if (mimeType.startsWith("image/")) return <FileImageIcon className="size-4" />;
  if (mimeType.includes("spreadsheet") || mimeType.includes("excel")) {
    return <FileSpreadsheetIcon className="size-4" />;
  }
  return <FileTextIcon className="size-4" />;
}

export function DocumentsPage({ search }: { search: DocumentsSearch }) {
  const navigate = useNavigate({ from: "/documents/" });
  const session = useAuthSession();
  const canUpload = useCan("documents.upload");
  const canUpdate = useCan("documents.update");
  const canDelete = useCan("documents.delete");
  const canDownload = useCan("documents.download");

  const params = toDocumentListParams(search);
  const documentsQuery = useDocuments(params);
  const categoriesQuery = useDocumentCategoryOptions();
  const deleteMutation = useDeleteDocument();
  const restoreMutation = useRestoreDocument();

  const [query, setQuery] = React.useState(search.q ?? "");
  const debouncedQuery = useDebouncedValue(query, 300);
  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [previewDocument, setPreviewDocument] = React.useState<AdminDocument | null>(null);
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null);
  const [confirm, setConfirm] = React.useState<{
    document: AdminDocument;
    action: "delete" | "restore";
  } | null>(null);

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

  function toggleSort(columnId: string) {
    const sort = columnId as DocumentSort;
    const direction =
      search.sort === sort
        ? search.dir === "asc"
          ? "desc"
          : "asc"
        : sort === "display_name"
          ? "asc"
          : "desc";

    updateFilter({ sort, dir: direction });
  }

  const hasFilters = Boolean(
    search.q ||
      search.category ||
      search.mime ||
      search.type ||
      search.status ||
      search.visibility ||
      search.trashed ||
      search.from ||
      search.to,
  );

  function clearFilters() {
    setQuery("");
    void navigate({ search: {}, replace: true });
  }

  const isAdmin = Boolean(session?.user.roles.some((role) => role.name === "admin"));

  function canManage(document: AdminDocument): boolean {
    return isAdmin || document.owner?.id === session?.user.id;
  }

  async function downloadDocument(document: AdminDocument) {
    setDownloadingId(document.id);
    try {
      const blob = await documentsService.download(document.id);
      downloadBlob(blob, documentFilename(document));
    } catch {
      toast.error("The document could not be downloaded.");
    } finally {
      setDownloadingId(null);
    }
  }

  async function confirmAction() {
    if (!confirm) return;

    try {
      if (confirm.action === "delete") {
        await deleteMutation.mutateAsync(confirm.document.id);
        toast.success("Document deleted");
      } else {
        await restoreMutation.mutateAsync(confirm.document.id);
        toast.success("Document restored");
      }
      setConfirm(null);
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "The action could not be completed.",
      );
    }
  }

  const columns: DataTableColumn<AdminDocument>[] = [
    {
      id: "display_name",
      header: "Document",
      sortable: true,
      cell: (document) => (
        <Link
          to="/documents/$documentId"
          params={{ documentId: document.id }}
          className="group flex min-w-0 items-center gap-2.5"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-primary/10 bg-accent/50 text-primary">
            <DocumentIcon mimeType={document.mime_type} />
          </span>
          <span className="min-w-0">
            <span className="block max-w-64 truncate text-[0.75rem] font-medium group-hover:underline">
              {documentTitle(document)}
            </span>
            <span className="mt-0.5 block max-w-64 truncate text-[0.6875rem] text-muted-foreground">
              {document.original_filename} · {document.extension.toUpperCase()}
            </span>
          </span>
        </Link>
      ),
    },
    {
      id: "category",
      header: "Category",
      headerClassName: "hidden md:table-cell",
      className: "hidden md:table-cell",
      cell: (document) =>
        document.category ? (
          <Badge variant="outline" className="font-normal">
            {document.category.name}
          </Badge>
        ) : (
          <span className="text-[0.6875rem] text-muted-foreground/70">Uncategorised</span>
        ),
    },
    {
      id: "type",
      header: "Type",
      headerClassName: "hidden xl:table-cell",
      className: "hidden xl:table-cell",
      cell: (document) => <DocumentTypeBadge type={document.document_type} />,
    },
    {
      id: "size_bytes",
      header: "Size",
      sortable: true,
      headerClassName: "hidden sm:table-cell",
      className: "hidden sm:table-cell",
      cell: (document) => (
        <span className="text-[0.6875rem] text-muted-foreground tabular">
          {formatBytes(document.size_bytes)}
        </span>
      ),
    },
    {
      id: "owner",
      header: "Uploaded by",
      headerClassName: "hidden xl:table-cell",
      className: "hidden xl:table-cell",
      cell: (document) => (
        <span className="block max-w-40 truncate text-[0.6875rem] text-muted-foreground">
          {document.owner?.name ?? "—"}
        </span>
      ),
    },
    {
      id: "created_at",
      header: "Uploaded",
      sortable: true,
      headerClassName: "hidden lg:table-cell",
      className: "hidden lg:table-cell",
      cell: (document) => (
        <span className="text-[0.6875rem] text-muted-foreground">
          {document.created_at ? formatDate(document.created_at) : "—"}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (document) => (
        <span className="flex flex-wrap items-center gap-1">
          <DocumentStatusBadge status={document.status} deleted={Boolean(document.deleted_at)} />
          <DocumentVisibilityBadge visibility={document.visibility} />
        </span>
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
              aria-label={`Actions for ${documentTitle(document)}`}
              className="text-muted-foreground"
            >
              <MoreHorizontalIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {canDownload ? (
              <DropdownMenuItem onSelect={() => setPreviewDocument(document)}>
                <EyeIcon /> Preview
              </DropdownMenuItem>
            ) : null}
            {canDownload ? (
              <DropdownMenuItem
                onSelect={() => void downloadDocument(document)}
                disabled={downloadingId === document.id}
              >
                <DownloadIcon />
                {downloadingId === document.id ? "Preparing…" : "Download"}
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem asChild>
              <Link to="/documents/$documentId" params={{ documentId: document.id }}>
                View details
              </Link>
            </DropdownMenuItem>

            {canUpdate && !document.deleted_at && canManage(document) ? (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/documents/$documentId" params={{ documentId: document.id }}>
                    <PencilIcon /> Edit metadata
                  </Link>
                </DropdownMenuItem>
              </>
            ) : null}

            {canDelete && canManage(document) ? (
              <>
                <DropdownMenuSeparator />
                {document.deleted_at ? (
                  <DropdownMenuItem
                    onSelect={() => setConfirm({ document, action: "restore" })}
                  >
                    <RotateCcwIcon /> Restore
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onSelect={() => setConfirm({ document, action: "delete" })}
                  >
                    <Trash2Icon /> Delete
                  </DropdownMenuItem>
                )}
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const data = documentsQuery.data;

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <PageHeader
        eyebrow="Clinical records"
        title="Document library"
        description="Every uploaded image, report and hospital document with its classification, custody and access state."
        actions={
          canUpload ? (
            <Button size="sm" onClick={() => setUploadOpen(true)}>
              <UploadCloudIcon /> Upload documents
            </Button>
          ) : (
            <Badge variant="outline">Read-only access</Badge>
          )
        }
      />

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border/70 pb-4">
          <div>
            <CardTitle>Documents</CardTitle>
            <p className="mt-1 text-[0.6875rem] text-muted-foreground">
              Search by filename, then narrow by category, type, visibility or date.
            </p>
          </div>
          <Badge variant="accent" className="tabular">
            {data ? `${data.total} ${data.total === 1 ? "document" : "documents"}` : "Loading…"}
          </Badge>
        </CardHeader>

        <div className="flex flex-col gap-2.5 border-b border-border bg-muted/20 p-3.5">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1 sm:max-w-xs">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-primary" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search filename or title…"
                className="h-9 border-border/80 bg-card pl-8 text-xs"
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
                value={search.category ?? "all"}
                onValueChange={(value) =>
                  updateFilter({ category: value === "all" ? undefined : value })
                }
              >
                <SelectTrigger
                  className="h-9 w-[9.5rem] border-border/80 bg-card text-xs"
                  aria-label="Filter by category"
                >
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {(categoriesQuery.data?.items ?? []).map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={search.type ?? "all"}
                onValueChange={(value) =>
                  updateFilter({
                    type: value === "all" ? undefined : (value as DocumentsSearch["type"]),
                  })
                }
              >
                <SelectTrigger
                  className="h-9 w-[8.5rem] border-border/80 bg-card text-xs"
                  aria-label="Filter by document type"
                >
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All types</SelectItem>
                  {DOCUMENT_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {documentTypeLabel(type)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={search.mime ?? "all"}
                onValueChange={(value) =>
                  updateFilter({ mime: value === "all" ? undefined : value })
                }
              >
                <SelectTrigger
                  className="h-9 w-[9rem] border-border/80 bg-card text-xs"
                  aria-label="Filter by file type"
                >
                  <SelectValue placeholder="All file types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All file types</SelectItem>
                  {MIME_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={search.status ?? "all"}
                onValueChange={(value) =>
                  updateFilter({
                    status: value === "all" ? undefined : (value as DocumentsSearch["status"]),
                  })
                }
              >
                <SelectTrigger
                  className="h-9 w-[7.75rem] border-border/80 bg-card text-xs"
                  aria-label="Filter by status"
                >
                  <SelectValue placeholder="Any status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={search.visibility ?? "all"}
                onValueChange={(value) =>
                  updateFilter({
                    visibility:
                      value === "all" ? undefined : (value as DocumentsSearch["visibility"]),
                  })
                }
              >
                <SelectTrigger
                  className="h-9 w-[8.5rem] border-border/80 bg-card text-xs"
                  aria-label="Filter by visibility"
                >
                  <SelectValue placeholder="Any visibility" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any visibility</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                  <SelectItem value="restricted">Restricted</SelectItem>
                  <SelectItem value="organization">Organisation</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={search.trashed ?? "none"}
                onValueChange={(value) =>
                  updateFilter({
                    trashed: value === "none" ? undefined : (value as DocumentsSearch["trashed"]),
                  })
                }
              >
                <SelectTrigger
                  className="h-9 w-[8.5rem] border-border/80 bg-card text-xs"
                  aria-label="Filter by deletion state"
                >
                  <SelectValue placeholder="Library" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Library</SelectItem>
                  <SelectItem value="only">Deleted only</SelectItem>
                  <SelectItem value="with">Including deleted</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[0.6875rem] font-medium text-muted-foreground">Uploaded</span>
            <Input
              type="date"
              value={search.from ?? ""}
              onChange={(event) =>
                updateFilter({ from: event.target.value || undefined })
              }
              className="h-9 w-[9.5rem] border-border/80 bg-card text-xs"
              aria-label="Uploaded from"
            />
            <span className="text-[0.6875rem] text-muted-foreground">to</span>
            <Input
              type="date"
              value={search.to ?? ""}
              onChange={(event) => updateFilter({ to: event.target.value || undefined })}
              className="h-9 w-[9.5rem] border-border/80 bg-card text-xs"
              aria-label="Uploaded to"
            />
            {hasFilters ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="h-9 px-2 text-[0.6875rem] text-muted-foreground"
              >
                Reset filters
              </Button>
            ) : null}
            <span className="text-[0.6875rem] text-muted-foreground sm:ml-auto">
              {search.trashed === "only"
                ? "Deleted documents are retained until retention cleanup"
                : hasFilters
                  ? "Filtered library"
                  : "Showing every document you can access"}
            </span>
          </div>
        </div>

        {documentsQuery.isError ? (
          <div className="p-4">
            <ErrorState error={documentsQuery.error} onRetry={() => void documentsQuery.refetch()} />
          </div>
        ) : (
          <>
            <DataTable
              columns={columns}
              rows={data?.items ?? []}
              getRowId={(document) => document.id}
              isLoading={documentsQuery.isPending}
              caption="Sonoscan documents"
              sort={search.sort ?? "created_at"}
              direction={search.dir ?? "desc"}
              onSort={toggleSort}
              rowClassName={(document) => (document.deleted_at ? "opacity-70" : undefined)}
              emptyState={
                <EmptyState
                  icon={FileTextIcon}
                  title={hasFilters ? "No documents match those filters" : "No documents yet"}
                  description={
                    hasFilters
                      ? "Try a different search or clear the filters to see the full library."
                      : canUpload
                        ? "Upload the first clinical document to start the library."
                        : "Documents uploaded by your team will appear here."
                  }
                  action={
                    hasFilters ? (
                      <Button variant="outline" size="sm" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    ) : canUpload ? (
                      <Button size="sm" onClick={() => setUploadOpen(true)}>
                        Upload documents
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

      <UploadDocumentDialog open={uploadOpen} onOpenChange={setUploadOpen} />

      <DocumentPreviewDialog
        document={previewDocument}
        open={previewDocument !== null}
        onOpenChange={(open) => {
          if (!open) setPreviewDocument(null);
        }}
      />

      <ConfirmDocumentDialog
        open={confirm !== null}
        onOpenChange={(open) => {
          if (!open) setConfirm(null);
        }}
        title={confirm?.action === "restore" ? "Restore this document?" : "Delete this document?"}
        description={
          confirm?.action === "restore"
            ? "The document becomes available again with its original access rules and versions."
            : "The document is removed from the library and can no longer be downloaded. Content is retained until retention cleanup."
        }
        confirmLabel={confirm?.action === "restore" ? "Restore" : "Delete"}
        destructive={confirm?.action !== "restore"}
        pending={deleteMutation.isPending || restoreMutation.isPending}
        onConfirm={() => void confirmAction()}
      />
    </div>
  );
}
