import * as React from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeftIcon,
  DownloadIcon,
  EyeIcon,
  Loader2Icon,
  RotateCcwIcon,
  Trash2Icon,
  UploadCloudIcon,
} from "lucide-react";
import { toast } from "sonner";

import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuthSession } from "@/features/auth/auth-store";
import { useCan } from "@/features/auth/use-can";
import { ApiError } from "@/lib/api/errors";
import { downloadBlob, documentFilename } from "@/lib/download";
import { formatBytes, formatDateTime } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import { documentsService } from "./api/documents.service";
import { DocumentAccessPanel } from "./document-access-panel";
import { DocumentAuditPanel } from "./document-audit-panel";
import { DocumentMetadataForm } from "./document-metadata-form";
import { DocumentVersionsPanel } from "./document-versions-panel";
import {
  DocumentStatusBadge,
  DocumentTypeBadge,
  DocumentVisibilityBadge,
} from "./components/document-badges";
import { ConfirmDocumentDialog } from "./components/confirm-document-dialog";
import { DocumentPreviewDialog } from "./components/document-preview-dialog";
import { useDeleteDocument, useDocument, useRestoreDocument } from "./hooks";
import { documentTitle } from "./search";

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-[0.625rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="text-[0.75rem] break-words">{children}</dd>
    </div>
  );
}

export function DocumentDetailPage({ documentId }: { documentId: string }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const session = useAuthSession();
  const documentQuery = useDocument(documentId);

  const canUpdate = useCan("documents.update");
  const canDelete = useCan("documents.delete");
  const canDownload = useCan("documents.download");
  const canViewAudit = useCan("documents.view_audit");

  const deleteMutation = useDeleteDocument();
  const restoreMutation = useRestoreDocument();

  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [downloading, setDownloading] = React.useState(false);
  const [replacing, setReplacing] = React.useState(false);
  const [confirm, setConfirm] = React.useState<"delete" | "restore" | null>(null);
  const replaceInputRef = React.useRef<HTMLInputElement>(null);

  if (documentQuery.isPending) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
          <Skeleton className="h-80 w-full rounded-2xl" />
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (documentQuery.isError || !documentQuery.data) {
    return (
      <ErrorState
        error={documentQuery.error}
        title="Could not load this document"
        onRetry={() => void documentQuery.refetch()}
      />
    );
  }

  const document = documentQuery.data;
  const capabilities = document.capabilities;
  const isAdmin = Boolean(session?.user.roles.some((role) => role.name === "admin"));
  const isOwner = document.owner?.id === session?.user.id;

  const canManageAccess = capabilities?.manage_access ?? (canUpdate && (isAdmin || isOwner));
  const canEdit = capabilities?.update ?? (canUpdate && (isAdmin || isOwner));
  const canReplace = capabilities?.replace_content ?? canEdit;
  const canRemove = capabilities?.delete ?? (canDelete && (isAdmin || isOwner));

  async function download() {
    setDownloading(true);
    try {
      const blob = await documentsService.download(document.id);
      downloadBlob(blob, documentFilename(document));
    } catch {
      toast.error("The document could not be downloaded.");
    } finally {
      setDownloading(false);
    }
  }

  async function replaceFile(file: File) {
    setReplacing(true);
    try {
      const updated = await documentsService.replaceContent(document.id, file);
      toast.success(`Content replaced — now version ${updated.version}`);
      await queryClient.invalidateQueries({ queryKey: queryKeys.documents.detail(document.id) });
      await queryClient.invalidateQueries({ queryKey: queryKeys.documents.versions(document.id) });
      await queryClient.invalidateQueries({ queryKey: queryKeys.documents.all });
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "The content could not be replaced.",
      );
    } finally {
      setReplacing(false);
      if (replaceInputRef.current) replaceInputRef.current.value = "";
    }
  }

  async function confirmAction() {
    if (!confirm) return;

    try {
      if (confirm === "delete") {
        await deleteMutation.mutateAsync(document.id);
        toast.success("Document deleted");
        await navigate({ to: "/documents" });
      } else {
        await restoreMutation.mutateAsync(document.id);
        toast.success("Document restored");
        await documentQuery.refetch();
      }
      setConfirm(null);
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "The action could not be completed.",
      );
    }
  }

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <PageHeader
        eyebrow="Document"
        title={documentTitle(document)}
        description={`${document.original_filename} · ${document.mime_type}`}
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link to="/documents">
                <ArrowLeftIcon /> Library
              </Link>
            </Button>
            {canDownload ? (
              <Button variant="outline" size="sm" onClick={() => setPreviewOpen(true)}>
                <EyeIcon /> Preview
              </Button>
            ) : null}
            {canDownload ? (
              <Button variant="outline" size="sm" onClick={() => void download()} disabled={downloading}>
                {downloading ? <Loader2Icon className="animate-spin" /> : <DownloadIcon />}
                Download
              </Button>
            ) : null}
            {canReplace ? (
              <>
                <input
                  ref={replaceInputRef}
                  type="file"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void replaceFile(file);
                  }}
                />
                <Button
                  variant="outline"
                  size="sm"
                  disabled={replacing}
                  onClick={() => replaceInputRef.current?.click()}
                >
                  {replacing ? <Loader2Icon className="animate-spin" /> : <UploadCloudIcon />}
                  Replace content
                </Button>
              </>
            ) : null}
            {canRemove ? (
              document.deleted_at ? (
                <Button size="sm" onClick={() => setConfirm("restore")}>
                  <RotateCcwIcon /> Restore
                </Button>
              ) : (
                <Button variant="destructive" size="sm" onClick={() => setConfirm("delete")}>
                  <Trash2Icon /> Delete
                </Button>
              )
            ) : null}
          </>
        }
      />

      {document.deleted_at ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-destructive/15 bg-destructive/10 px-3.5 py-2.5 text-[0.6875rem] text-destructive">
          <Trash2Icon className="size-3.5" />
          Deleted {formatDateTime(document.deleted_at)}. Content is retained until retention cleanup;
          restore to make it available again.
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        <DocumentMetadataForm document={document} canEdit={canEdit} />

        <Card>
          <CardHeader className="border-b border-border/70 pb-4">
            <div>
              <CardTitle>File & integrity</CardTitle>
              <p className="mt-1 text-[0.6875rem] text-muted-foreground">
                Stored privately; delivered only through authorized endpoints.
              </p>
            </div>
          </CardHeader>
          <CardContent className="pt-5">
            <div className="mb-4 flex flex-wrap items-center gap-1.5">
              <DocumentStatusBadge
                status={document.status}
                deleted={Boolean(document.deleted_at)}
              />
              <DocumentVisibilityBadge visibility={document.visibility} />
              <DocumentTypeBadge type={document.document_type} />
              <Badge variant="accent">v{document.version}</Badge>
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
              <Fact label="Category">{document.category?.name ?? "Uncategorised"}</Fact>
              <Fact label="Size">{formatBytes(document.size_bytes)}</Fact>
              <Fact label="MIME type">
                <code className="text-[0.6875rem]">{document.mime_type}</code>
              </Fact>
              <Fact label="Extension">.{document.extension}</Fact>
              <Fact label="Uploaded by">{document.owner?.name ?? "—"}</Fact>
              <Fact label="Uploaded">
                {document.created_at ? formatDateTime(document.created_at) : "—"}
              </Fact>
              <Fact label="Last updated">
                {document.updated_at ? formatDateTime(document.updated_at) : "—"}
              </Fact>
              <Fact label="Resource">
                {document.resource.type
                  ? `${document.resource.type} · ${document.resource.id ?? "—"}`
                  : "Not linked"}
              </Fact>
              <div className="col-span-2">
                <Fact label="SHA-256 checksum">
                  <code className="text-[0.625rem] break-all text-muted-foreground">
                    {document.checksum_sha256}
                  </code>
                </Fact>
              </div>
            </dl>

            {document.metadata && Object.keys(document.metadata).length > 0 ? (
              <div className="mt-4 border-t border-border pt-3">
                <p className="text-[0.625rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                  Metadata
                </p>
                <ul className="mt-1.5 flex flex-col gap-1">
                  {Object.entries(document.metadata).map(([key, value]) => (
                    <li key={key} className="text-[0.6875rem]">
                      <span className="text-muted-foreground">{key}:</span> {value}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="versions">
        <TabsList>
          <TabsTrigger value="versions">Versions</TabsTrigger>
          <TabsTrigger value="access">Access</TabsTrigger>
          {canViewAudit ? <TabsTrigger value="audit">Audit</TabsTrigger> : null}
        </TabsList>

        <TabsContent value="versions">
          <DocumentVersionsPanel document={document} />
        </TabsContent>

        <TabsContent value="access">
          {canManageAccess ? (
            <DocumentAccessPanel document={document} />
          ) : (
            <Card>
              <CardContent className="py-10 text-center text-xs text-muted-foreground">
                You do not have permission to manage explicit access for this document.
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {canViewAudit ? (
          <TabsContent value="audit">
            <DocumentAuditPanel document={document} />
          </TabsContent>
        ) : null}
      </Tabs>

      <DocumentPreviewDialog
        document={document}
        open={previewOpen}
        onOpenChange={setPreviewOpen}
      />

      <ConfirmDocumentDialog
        open={confirm !== null}
        onOpenChange={(open) => {
          if (!open) setConfirm(null);
        }}
        title={confirm === "restore" ? "Restore this document?" : "Delete this document?"}
        description={
          confirm === "restore"
            ? "The document becomes available again with its original access rules and versions."
            : "The document is removed from the library and can no longer be downloaded. Content is retained until retention cleanup."
        }
        confirmLabel={confirm === "restore" ? "Restore" : "Delete"}
        destructive={confirm !== "restore"}
        pending={deleteMutation.isPending || restoreMutation.isPending}
        onConfirm={() => void confirmAction()}
      />
    </div>
  );
}
