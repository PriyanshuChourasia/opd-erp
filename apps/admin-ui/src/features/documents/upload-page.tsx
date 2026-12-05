import * as React from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowLeftIcon,
  CheckCircle2Icon,
  CloudUploadIcon,
  FileWarningIcon,
  Loader2Icon,
  UploadIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";

import { FileTypeIcon } from "@/components/shared/file-icon";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuthSession } from "@/features/auth/auth-store";
import { formatBytes, fileExtension } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCreateDocument } from "./hooks";
import type { DocumentKind } from "./types";

const MAX_FILES = 5;
const MAX_BYTES = 25 * 1024 * 1024;
const ACCEPTED = ".pdf,.doc,.docx,.xls,.xlsx,.csv,.png,.jpg,.jpeg,.webp,.zip,.txt,.md";

function kindForFile(file: File): DocumentKind | null {
  const extension = fileExtension(file.name);
  if (extension === "pdf") return "pdf";
  if (["doc", "docx"].includes(extension)) return "doc";
  if (["xls", "xlsx", "csv"].includes(extension)) return "sheet";
  if (["png", "jpg", "jpeg", "webp"].includes(extension)) return "image";
  if (["zip", "tar", "gz", "7z"].includes(extension)) return "archive";
  if (["txt", "md"].includes(extension)) return "text";
  return null;
}

export function DocumentUploadPage() {
  const navigate = useNavigate();
  const session = useAuthSession();
  const create = useCreateDocument();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [files, setFiles] = React.useState<File[]>([]);
  const [dragging, setDragging] = React.useState(false);
  const [errors, setErrors] = React.useState<string[]>([]);
  const [description, setDescription] = React.useState("");
  const [tags, setTags] = React.useState("");
  const [progress, setProgress] = React.useState(0);

  function addFiles(incoming: File[]) {
    const nextErrors: string[] = [];
    const accepted: File[] = [];
    const combined = [...files, ...incoming];
    const limited = combined.slice(0, MAX_FILES);
    if (combined.length > MAX_FILES) {
      nextErrors.push(`You can add up to ${MAX_FILES} files at a time.`);
    }
    for (const file of limited) {
      if (!kindForFile(file)) {
        nextErrors.push(`${file.name} is not a supported file type.`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        nextErrors.push(`${file.name} is larger than 25 MB.`);
        continue;
      }
      accepted.push(file);
    }
    setFiles(accepted);
    setErrors(nextErrors);
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    addFiles(Array.from(event.dataTransfer.files));
  }

  function removeFile(index: number) {
    setFiles((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!session || files.length === 0) return;
    const parsedTags = tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 8);
    setProgress(0);
    try {
      for (const [index, file] of files.entries()) {
        const kind = kindForFile(file) ?? "text";
        await create.mutateAsync({
          name: file.name,
          kind,
          mimeType: file.type || "application/octet-stream",
          sizeBytes: file.size,
          ownerId: session.user.id,
          ownerName: session.user.name,
          description,
          tags: parsedTags,
        });
        setProgress(index + 1);
      }
      toast.success(
        `${files.length} document${files.length === 1 ? "" : "s"} added to the demo library`,
      );
      await navigate({ to: "/documents" });
    } catch {
      toast.error("The document metadata could not be added.");
    }
  }

  const busy = create.isPending;

  return (
    <div className="animate-fade-up">
      <button
        type="button"
        onClick={() => void navigate({ to: "/documents" })}
        className="mb-4 inline-flex items-center gap-1.5 text-[0.6875rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-3.5" /> All documents
      </button>

      <PageHeader
        eyebrow="Content · Upload"
        title="Add documents"
        description="Prepare document metadata and a clean upload handoff for the future storage service."
        actions={<span className="text-[0.625rem] text-muted-foreground">Metadata only demo</span>}
      />

      <div className="mt-5 grid max-w-5xl gap-3 lg:grid-cols-[1fr_18rem]">
        <form onSubmit={handleSubmit}>
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Select files</CardTitle>
                <CardDescription>
                  Drag files into the drop zone or browse from your device. Nothing is transmitted.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 pt-4">
              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                className={cn(
                  "flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center transition-colors",
                  dragging
                    ? "border-accent-strong bg-accent/40"
                    : "border-border bg-muted/20 hover:border-foreground/20",
                )}
              >
                <span className="grid size-11 place-items-center rounded-xl border border-border bg-card text-muted-foreground shadow-card">
                  <CloudUploadIcon className="size-5" />
                </span>
                <p className="mt-3 text-[0.8125rem] font-medium">
                  {dragging ? "Drop to add files" : "Drop files here"}
                </p>
                <p className="mt-1 text-[0.6875rem] text-muted-foreground">
                  PDF, Office, CSV, images, text or ZIP · up to 5 files · 25 MB each
                </p>
                <input
                  ref={inputRef}
                  type="file"
                  multiple
                  accept={ACCEPTED}
                  className="sr-only"
                  onChange={(event) => {
                    addFiles(Array.from(event.target.files ?? []));
                    event.target.value = "";
                  }}
                  aria-label="Choose files"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => inputRef.current?.click()}
                >
                  Browse files
                </Button>
              </div>

              {errors.length > 0 ? (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5"
                >
                  {errors.map((message) => (
                    <p
                      key={message}
                      className="flex items-start gap-1.5 text-[0.6875rem] text-destructive"
                    >
                      <FileWarningIcon className="mt-0.5 size-3.5 shrink-0" />
                      {message}
                    </p>
                  ))}
                </div>
              ) : null}

              {files.length > 0 ? (
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <p className="text-[0.6875rem] font-medium">
                      {files.length} of {MAX_FILES} files ready
                    </p>
                    <button
                      type="button"
                      onClick={() => setFiles([])}
                      className="text-[0.625rem] text-muted-foreground hover:text-foreground"
                    >
                      Remove all
                    </button>
                  </div>
                  {files.map((file, index) => {
                    const kind = kindForFile(file) ?? "text";
                    return (
                      <div
                        key={`${file.name}-${file.size}-${file.lastModified}`}
                        className="flex items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5"
                      >
                        <FileTypeIcon kind={kind} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[0.75rem] font-medium">{file.name}</p>
                          <p className="mt-0.5 text-[0.625rem] text-muted-foreground">
                            {formatBytes(file.size)} · browser selection only
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => removeFile(index)}
                          aria-label={`Remove ${file.name}`}
                          className="text-muted-foreground"
                        >
                          <XIcon />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              ) : null}

              <div className="grid gap-4 border-t border-border pt-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="document-description">Description (optional)</Label>
                  <Textarea
                    id="document-description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="What is this document for? This text is saved with the mock metadata."
                    className="min-h-20"
                    maxLength={280}
                  />
                  <p className="text-right text-[0.625rem] text-muted-foreground">
                    {description.length}/280
                  </p>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="document-tags">Tags (optional)</Label>
                  <Input
                    id="document-tags"
                    value={tags}
                    onChange={(event) => setTags(event.target.value)}
                    placeholder="policy, security, approved"
                  />
                  <p className="text-[0.625rem] text-muted-foreground">
                    Comma-separated. Up to eight tags.
                  </p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => void navigate({ to: "/documents" })}
                disabled={busy}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={files.length === 0 || busy}>
                {busy ? <Loader2Icon className="animate-spin" /> : <UploadIcon />}
                {busy
                  ? `Adding ${progress + 1} of ${files.length}…`
                  : `Add ${files.length || ""} to library`}
              </Button>
            </CardFooter>
          </Card>
        </form>

        <aside className="flex flex-col gap-3">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>What happens here</CardTitle>
                <CardDescription>Honest limits of the demo upload.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 pt-4 text-[0.6875rem] leading-relaxed text-muted-foreground">
              <p className="flex gap-2">
                <CheckCircle2Icon className="mt-0.5 size-3.5 shrink-0 text-success" />
                File names, types and sizes are read locally to prepare metadata.
              </p>
              <p className="flex gap-2">
                <CheckCircle2Icon className="mt-0.5 size-3.5 shrink-0 text-success" />
                A mock document record is added to the in-memory library.
              </p>
              <p className="flex gap-2">
                <FileWarningIcon className="mt-0.5 size-3.5 shrink-0 text-warning" />
                No bytes are uploaded, no signed URL is created and no virus scan runs.
              </p>
              <p className="flex gap-2">
                <FileWarningIcon className="mt-0.5 size-3.5 shrink-0 text-warning" />
                Closing the tab discards the selected files and the mock records.
              </p>
            </CardContent>
          </Card>

          <div className="rounded-lg border border-dashed border-border bg-muted/30 px-3.5 py-3">
            <p className="text-[0.625rem] font-semibold tracking-wide text-muted-foreground uppercase">
              Backend handoff
            </p>
            <p className="mt-1.5 text-[0.6875rem] leading-relaxed text-muted-foreground">
              The future contract needs a pre-signed upload endpoint, checksum verification, scan
              status and server-side authorization. The UI should treat those as asynchronous
              states, not success-on-click.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
