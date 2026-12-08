import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertCircleIcon,
  BanIcon,
  CheckCircle2Icon,
  Loader2Icon,
  UploadCloudIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ApiError } from "@/lib/api/errors";
import { formatBytes } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";
import { documentsService } from "../api/documents.service";
import { useDocumentCategoryOptions } from "../hooks";
import { DOCUMENT_TYPES, documentTypeLabel } from "../search";
import type { DocumentType, DocumentVisibility } from "../types";

type UploadStatus = "queued" | "uploading" | "done" | "error" | "cancelled";

interface UploadItem {
  id: string;
  file: File;
  progress: number;
  status: UploadStatus;
  error?: string;
}

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

const VISIBILITY_OPTIONS: Array<{ value: DocumentVisibility; label: string }> = [
  { value: "private", label: "Private — owner and administrators" },
  { value: "restricted", label: "Restricted — explicit grants" },
  { value: "organization", label: "Organisation — all document readers" },
];

export function UploadDocumentDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const categoriesQuery = useDocumentCategoryOptions();
  const [items, setItems] = React.useState<UploadItem[]>([]);
  const [categoryId, setCategoryId] = React.useState("none");
  const [documentType, setDocumentType] = React.useState<DocumentType>("general");
  const [visibility, setVisibility] = React.useState<DocumentVisibility>("private");
  const [isUploading, setIsUploading] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const controllers = React.useRef(new Map<string, AbortController>());
  const closedRef = React.useRef(false);

  React.useEffect(() => {
    if (!open) return;
    closedRef.current = false;
    setItems([]);
    setCategoryId("none");
    setDocumentType("general");
    setVisibility("private");
  }, [open]);

  React.useEffect(
    () => () => {
      controllers.current.forEach((controller) => controller.abort());
      controllers.current.clear();
    },
    [],
  );

  function updateItem(id: string, patch: Partial<UploadItem>) {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }

  function addFiles(files: FileList | File[]) {
    const next: UploadItem[] = Array.from(files).map((file) => ({
      id: newId(),
      file,
      progress: 0,
      status: "queued",
    }));

    if (next.length === 0) return;

    setItems((current) => [...current, ...next]);
  }

  function removeItem(id: string) {
    if (controllers.current.has(id)) return;
    setItems((current) => current.filter((item) => item.id !== id));
  }

  function cancelItem(id: string) {
    controllers.current.get(id)?.abort();
  }

  async function startUpload(targetIds?: string[]) {
    const queue = items.filter((item) =>
      targetIds
        ? targetIds.includes(item.id)
        : item.status === "queued" || item.status === "error",
    );

    if (queue.length === 0) return;

    setIsUploading(true);
    closedRef.current = false;
    let succeeded = 0;

    for (const item of queue) {
      if (closedRef.current) break;

      const controller = new AbortController();
      controllers.current.set(item.id, controller);
      updateItem(item.id, { status: "uploading", progress: 0, error: undefined });

      try {
        await documentsService.upload(
          {
            file: item.file,
            categoryId: categoryId === "none" ? undefined : categoryId,
            documentType,
            visibility,
          },
          {
            signal: controller.signal,
            onProgress: (fraction) => updateItem(item.id, { progress: fraction }),
          },
        );

        updateItem(item.id, { status: "done", progress: 1 });
        succeeded += 1;
      } catch (error) {
        if (controller.signal.aborted) {
          updateItem(item.id, { status: "cancelled" });
        } else {
          updateItem(item.id, {
            status: "error",
            error: error instanceof ApiError ? error.message : "The upload failed.",
          });
        }
      } finally {
        controllers.current.delete(item.id);
      }
    }

    setIsUploading(false);

    if (succeeded > 0) {
      toast.success(`${succeeded} ${succeeded === 1 ? "document" : "documents"} uploaded`);
      void queryClient.invalidateQueries({ queryKey: queryKeys.documents.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.documentCategories.all });
    }
  }

  function handleOpenChange(next: boolean) {
    if (!next) {
      closedRef.current = true;
      controllers.current.forEach((controller) => controller.abort());
    }
    onOpenChange(next);
  }

  const pendingCount = items.filter(
    (item) => item.status === "queued" || item.status === "error",
  ).length;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Upload documents</DialogTitle>
          <DialogDescription>
            Files are validated on the server by content, stored privately and recorded in the audit
            trail. Executable and scriptable file types are rejected.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label className="text-[0.6875rem]">Category</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger className="h-9 w-full text-xs" aria-label="Upload category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Uncategorised</SelectItem>
                {(categoriesQuery.data?.items ?? [])
                  .filter((category) => category.is_active)
                  .map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-[0.6875rem]">Document type</Label>
            <Select
              value={documentType}
              onValueChange={(value) => setDocumentType(value as DocumentType)}
            >
              <SelectTrigger className="h-9 w-full text-xs" aria-label="Document type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DOCUMENT_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {documentTypeLabel(type)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-[0.6875rem]">Visibility</Label>
            <Select
              value={visibility}
              onValueChange={(value) => setVisibility(value as DocumentVisibility)}
            >
              <SelectTrigger className="h-9 w-full text-xs" aria-label="Document visibility">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {VISIBILITY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <label
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            addFiles(event.dataTransfer.files);
          }}
          className={cn(
            "flex cursor-pointer flex-col items-center rounded-xl border border-dashed px-6 py-8 text-center transition-colors",
            isDragging
              ? "border-primary bg-accent/60"
              : "border-border bg-muted/20 hover:border-primary/40 hover:bg-accent/30",
          )}
        >
          <input
            type="file"
            multiple
            className="sr-only"
            onChange={(event) => {
              if (event.target.files) addFiles(event.target.files);
              event.target.value = "";
            }}
          />
          <span className="grid size-11 place-items-center rounded-xl border border-primary/10 bg-accent/55 text-primary">
            <UploadCloudIcon className="size-5" />
          </span>
          <span className="mt-3 text-xs font-semibold">Drop files here or choose from disk</span>
          <span className="mt-1 text-[0.6875rem] text-muted-foreground">
            PDF, images (JPEG, PNG, WebP, GIF, TIFF), DICOM, text, CSV, Word and Excel.
          </span>
        </label>

        {items.length > 0 ? (
          <ul className="flex max-h-64 flex-col gap-1.5 overflow-y-auto pr-1">
            {items.map((item) => (
              <li
                key={item.id}
                className="rounded-lg border border-border bg-card px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.75rem] font-medium">
                      {item.file.name}
                    </span>
                    <span className="text-[0.625rem] text-muted-foreground">
                      {formatBytes(item.file.size)}
                      {item.status === "done" ? " · uploaded" : ""}
                      {item.status === "cancelled" ? " · cancelled" : ""}
                    </span>
                  </span>

                  {item.status === "uploading" ? (
                    <span className="flex items-center gap-1 text-[0.625rem] text-primary tabular">
                      <Loader2Icon className="size-3 animate-spin" />
                      {Math.round(item.progress * 100)}%
                    </span>
                  ) : null}
                  {item.status === "done" ? (
                    <CheckCircle2Icon className="size-4 text-success" aria-label="Uploaded" />
                  ) : null}
                  {item.status === "error" ? (
                    <AlertCircleIcon className="size-4 text-destructive" aria-label="Failed" />
                  ) : null}
                  {item.status === "cancelled" ? (
                    <BanIcon className="size-4 text-muted-foreground" aria-label="Cancelled" />
                  ) : null}

                  {item.status === "uploading" ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Cancel upload of ${item.file.name}`}
                      onClick={() => cancelItem(item.id)}
                    >
                      <XIcon />
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove ${item.file.name}`}
                      onClick={() => removeItem(item.id)}
                      disabled={isUploading}
                    >
                      <XIcon />
                    </Button>
                  )}
                </div>

                {item.status === "uploading" ? (
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-[width] duration-150"
                      style={{ width: `${Math.max(4, Math.round(item.progress * 100))}%` }}
                    />
                  </div>
                ) : null}

                {item.status === "error" && item.error ? (
                  <p className="mt-1 text-[0.625rem] text-destructive">{item.error}</p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}

        <DialogFooter className="flex-row flex-wrap items-center justify-between gap-2 sm:justify-between">
          <p className="text-[0.6875rem] text-muted-foreground">
            {items.length === 0
              ? "No files selected"
              : `${items.length} selected · ${pendingCount} pending`}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleOpenChange(false)}
            >
              {items.some((item) => item.status === "done") ? "Close" : "Cancel"}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => void startUpload()}
              disabled={isUploading || pendingCount === 0}
            >
              {isUploading ? <Loader2Icon className="animate-spin" /> : null}
              {isUploading ? "Uploading…" : `Upload ${pendingCount || ""}`.trim()}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
