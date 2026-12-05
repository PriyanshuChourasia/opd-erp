import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  DownloadIcon,
  FileWarningIcon,
  HardDriveIcon,
  LockIcon,
  TagIcon,
  UserRoundIcon,
} from "lucide-react";

import { FileTypeIcon, fileKindLabel } from "@/components/shared/file-icon";
import { PageHeader } from "@/components/shared/page-header";
import { DocumentStatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatBytes, formatDateTime, formatRelativeTime } from "@/lib/format";
import { useDocument } from "./hooks";

export function DocumentDetailPage({ documentId }: { documentId: string }) {
  const navigate = useNavigate();
  const { data: document } = useDocument(documentId);

  if (!document) {
    return (
      <div className="py-20 text-center">
        <p className="text-sm text-muted-foreground">This document could not be found.</p>
        <Button variant="outline" className="mt-4" asChild>
          <Link to="/documents">Back to documents</Link>
        </Button>
      </div>
    );
  }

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
        eyebrow="Content · Document"
        title={document.name}
        description={`${fileKindLabel(document.kind)} · ${formatBytes(document.sizeBytes)} · uploaded ${formatRelativeTime(document.uploadedAt)}`}
        actions={
          <>
            <DocumentStatusBadge status={document.status} />
            <Tooltip>
              <TooltipTrigger asChild>
                <span tabIndex={0} className="inline-flex">
                  <Button variant="outline" size="sm" disabled>
                    <DownloadIcon /> Download
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent>
                Download requires the secure storage API and a short-lived signed URL.
              </TooltipContent>
            </Tooltip>
          </>
        }
      />

      <div className="mt-5 grid gap-3 lg:grid-cols-[1fr_20rem]">
        <div className="flex flex-col gap-3">
          <Card>
            <CardContent className="flex min-h-64 flex-col items-center justify-center py-12 text-center">
              <div className="relative">
                <FileTypeIcon
                  kind={document.kind}
                  className="size-16 rounded-xl"
                  iconClassName="size-7"
                />
              </div>
              <p className="mt-4 text-sm font-medium">Preview unavailable</p>
              <p className="mt-1 max-w-xs text-[0.6875rem] leading-relaxed text-muted-foreground">
                Rendering and download links depend on the document storage service, which is not
                connected yet. The metadata shown here is the complete demo record.
              </p>
              <Badge variant="outline" className="mt-4">
                Secure preview pending backend
              </Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Details</CardTitle>
                <CardDescription>Description and classification for this document.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">
                {document.description || "No description was provided for this document."}
              </p>
              <Separator className="my-4" />
              <div className="flex items-start gap-2">
                <TagIcon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                <div className="flex flex-wrap gap-1.5">
                  {document.tags.length > 0 ? (
                    document.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="font-normal">
                        {tag}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-[0.6875rem] text-muted-foreground">No tags</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-3">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>File metadata</CardTitle>
                <CardDescription>Recorded by the mock adapter.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 pt-4">
              <div className="flex items-start justify-between gap-3">
                <span className="flex items-center gap-2 text-[0.6875rem] text-muted-foreground">
                  <HardDriveIcon className="size-3.5" /> Size
                </span>
                <span className="text-[0.6875rem] font-medium tabular">
                  {formatBytes(document.sizeBytes)}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="flex items-center gap-2 text-[0.6875rem] text-muted-foreground">
                  <FileWarningIcon className="size-3.5" /> MIME type
                </span>
                <span className="max-w-44 truncate text-right font-mono text-[0.625rem]">
                  {document.mimeType}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="flex items-center gap-2 text-[0.6875rem] text-muted-foreground">
                  <CalendarDaysIcon className="size-3.5" /> Uploaded
                </span>
                <span className="text-right text-[0.6875rem]">
                  {formatDateTime(document.uploadedAt)}
                </span>
              </div>
              <Separator />
              <div>
                <p className="flex items-center gap-2 text-[0.6875rem] text-muted-foreground">
                  <UserRoundIcon className="size-3.5" /> Owner
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <UserAvatar name={document.ownerName} />
                  <div className="min-w-0">
                    <p className="truncate text-[0.75rem] font-medium">{document.ownerName}</p>
                    <Link
                      to="/users/$userId"
                      params={{ userId: document.ownerId }}
                      className="text-[0.625rem] text-muted-foreground hover:text-foreground hover:underline"
                    >
                      View profile
                    </Link>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="rounded-lg border border-dashed border-border bg-muted/30 px-3.5 py-3">
            <p className="flex items-center gap-1.5 text-[0.625rem] font-semibold tracking-wide text-muted-foreground uppercase">
              <LockIcon className="size-3" /> Security boundary
            </p>
            <p className="mt-1.5 text-[0.6875rem] leading-relaxed text-muted-foreground">
              Document access must be re-checked server-side on every request. This page does not
              imply that the owner or signed-in user is authorized to download the file.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
