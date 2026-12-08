import * as React from "react";
import { DownloadIcon, FileWarningIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { downloadBlob, documentFilename } from "@/lib/download";
import { formatBytes } from "@/lib/format";
import { documentsService } from "../api/documents.service";
import { documentTitle } from "../search";
import type { AdminDocument } from "../types";

/**
 * Previews are fetched as authenticated blobs and rendered from an object URL.
 * No durable or signed URL is stored in the DOM or application state.
 */
export function DocumentPreviewDialog({
  document,
  open,
  onOpenChange,
}: {
  document: AdminDocument | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [objectUrl, setObjectUrl] = React.useState<string | null>(null);
  const [error, setError] = React.useState<unknown>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [attempt, setAttempt] = React.useState(0);
  const [isDownloading, setIsDownloading] = React.useState(false);

  const documentId = document?.id;
  const mimeType = document?.mime_type ?? "";
  const isImage = mimeType.startsWith("image/");
  const isPdf = mimeType === "application/pdf";

  React.useEffect(() => {
    if (!open || !documentId) return;

    let cancelled = false;
    let createdUrl: string | null = null;
    const controller = new AbortController();

    setIsLoading(true);
    setError(null);
    setObjectUrl(null);

    documentsService
      .preview(documentId, { signal: controller.signal })
      .then((blob) => {
        if (cancelled) return;
        createdUrl = URL.createObjectURL(blob);
        setObjectUrl(createdUrl);
      })
      .catch((cause: unknown) => {
        if (!cancelled) setError(cause);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [open, documentId, attempt]);

  async function download() {
    if (!document) return;
    setIsDownloading(true);
    try {
      const blob = await documentsService.download(document.id);
      downloadBlob(blob, documentFilename(document));
    } catch {
      toast.error("The document could not be downloaded.");
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="truncate">
            {document ? documentTitle(document) : "Document preview"}
          </DialogTitle>
          <DialogDescription className="truncate">
            {document
              ? `${document.original_filename} · ${formatBytes(document.size_bytes)} · v${document.version}`
              : "Secure preview"}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-[18rem] overflow-hidden rounded-xl border border-border bg-muted/20">
          {isLoading ? (
            <div className="flex flex-col gap-3 p-6">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-64 w-full" />
            </div>
          ) : error ? (
            <div className="p-4">
              <ErrorState
                error={error}
                title="Preview unavailable"
                onRetry={() => setAttempt((value) => value + 1)}
              />
            </div>
          ) : objectUrl && isImage ? (
            <img
              src={objectUrl}
              alt={document ? documentTitle(document) : "Document preview"}
              className="mx-auto max-h-[65vh] w-auto object-contain"
            />
          ) : objectUrl && isPdf ? (
            <iframe
              src={objectUrl}
              title={document ? documentTitle(document) : "PDF preview"}
              className="h-[65vh] w-full bg-card"
            />
          ) : objectUrl ? (
            <div className="flex flex-col items-center px-6 py-16 text-center">
              <span className="grid size-11 place-items-center rounded-xl border border-primary/10 bg-accent/55 text-primary">
                <FileWarningIcon className="size-5" />
              </span>
              <h3 className="mt-4 text-sm font-semibold">Preview is not available for this type</h3>
              <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-muted-foreground">
                {mimeType || "This document"} cannot be rendered safely in the browser. Download it
                to inspect the content.
              </p>
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[0.6875rem] text-muted-foreground">
            Delivered through an authorized endpoint with a private cache policy.
          </p>
          <Button variant="outline" size="sm" onClick={download} disabled={isDownloading}>
            {isDownloading ? <Loader2Icon className="animate-spin" /> : <DownloadIcon />}
            Download
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
