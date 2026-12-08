import * as React from "react";
import { DownloadIcon, HistoryIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { downloadBlob } from "@/lib/download";
import { formatBytes, formatDateTime } from "@/lib/format";
import { documentsService } from "./api/documents.service";
import { useDocumentVersions } from "./hooks";
import type { AdminDocument, DocumentVersion } from "./types";

export function DocumentVersionsPanel({ document }: { document: AdminDocument }) {
  const versionsQuery = useDocumentVersions(document.id);
  const [downloading, setDownloading] = React.useState<number | null>(null);

  async function downloadVersion(version: DocumentVersion) {
    setDownloading(version.version);
    try {
      const blob = await documentsService.downloadVersion(document.id, version.version);
      const base = document.original_filename.replace(/\.[^.]+$/, "");
      downloadBlob(blob, `${base}-v${version.version}.${version.extension}`);
    } catch {
      toast.error("That version could not be downloaded.");
    } finally {
      setDownloading(null);
    }
  }

  const columns: DataTableColumn<DocumentVersion>[] = [
    {
      id: "version",
      header: "Version",
      cell: (version) => (
        <span className="flex items-center gap-1.5">
          <Badge variant={version.version === document.version ? "accent" : "outline"}>
            v{version.version}
          </Badge>
          {version.version === document.version ? (
            <span className="text-[0.625rem] text-muted-foreground">current</span>
          ) : null}
        </span>
      ),
    },
    {
      id: "file",
      header: "File",
      headerClassName: "hidden sm:table-cell",
      className: "hidden sm:table-cell",
      cell: (version) => (
        <span className="block max-w-56 truncate text-[0.6875rem]">
          {version.original_filename}
        </span>
      ),
    },
    {
      id: "size",
      header: "Size",
      cell: (version) => (
        <span className="text-[0.6875rem] text-muted-foreground tabular">
          {formatBytes(version.size_bytes)}
        </span>
      ),
    },
    {
      id: "checksum",
      header: "SHA-256",
      headerClassName: "hidden lg:table-cell",
      className: "hidden lg:table-cell",
      cell: (version) => (
        <code className="text-[0.625rem] text-muted-foreground">
          {version.checksum_sha256.slice(0, 12)}…
        </code>
      ),
    },
    {
      id: "created_by",
      header: "Uploaded by",
      headerClassName: "hidden md:table-cell",
      className: "hidden md:table-cell",
      cell: (version) => (
        <span className="text-[0.6875rem] text-muted-foreground">
          {version.created_by?.name ?? "—"}
        </span>
      ),
    },
    {
      id: "created_at",
      header: "When",
      cell: (version) => (
        <span className="text-[0.6875rem] text-muted-foreground">
          {version.created_at ? formatDateTime(version.created_at) : "—"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      headerClassName: "w-10",
      className: "w-10",
      cell: (version) => (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Download version ${version.version}`}
          onClick={() => void downloadVersion(version)}
          disabled={downloading === version.version}
        >
          {downloading === version.version ? (
            <Loader2Icon className="animate-spin" />
          ) : (
            <DownloadIcon />
          )}
        </Button>
      ),
    },
  ];

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-border/70 pb-4">
        <div>
          <CardTitle>Version history</CardTitle>
          <p className="mt-1 text-[0.6875rem] text-muted-foreground">
            Each content replacement creates an immutable version with its own checksum.
          </p>
        </div>
        <Badge variant="outline" className="tabular">
          {versionsQuery.data?.total ?? 0} versions
        </Badge>
      </CardHeader>

      {versionsQuery.isError ? (
        <div className="p-4">
          <ErrorState error={versionsQuery.error} onRetry={() => void versionsQuery.refetch()} />
        </div>
      ) : (
        <DataTable
          columns={columns}
          rows={versionsQuery.data?.items ?? []}
          getRowId={(version) => version.id}
          isLoading={versionsQuery.isPending}
          skeletonRows={3}
          caption="Document versions"
          emptyState={
            <EmptyState
              icon={HistoryIcon}
              title="No versions recorded"
              description="Versions appear here once the document content is replaced."
            />
          }
        />
      )}
    </Card>
  );
}
