import * as React from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  DatabaseIcon,
  HardDriveIcon,
  Loader2Icon,
  RefreshCwIcon,
  ShieldAlertIcon,
} from "lucide-react";

import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBytes, formatDateTime, formatNumber, titleCase } from "@/lib/format";
import { useDocumentHealth, useDocumentStats } from "./hooks";

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <Card>
      <CardContent className="py-4">
        <p className="text-[0.625rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
          {label}
        </p>
        <p className="mt-1.5 text-[1.35rem] leading-none font-semibold tracking-[-0.03em] tabular">
          {value}
        </p>
        {hint ? <p className="mt-1.5 text-[0.625rem] text-muted-foreground">{hint}</p> : null}
      </CardContent>
    </Card>
  );
}

export function DocumentStoragePage() {
  const statsQuery = useDocumentStats();
  const healthQuery = useDocumentHealth();
  const [refreshing, setRefreshing] = React.useState(false);

  async function refresh() {
    setRefreshing(true);
    try {
      await Promise.all([statsQuery.refetch(), healthQuery.refetch()]);
    } finally {
      setRefreshing(false);
    }
  }

  const stats = statsQuery.data;
  const health = healthQuery.data;

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <PageHeader
        eyebrow="Document governance"
        title="Storage administration"
        description="Authorized usage statistics and storage health for the document store. No filesystem paths or credentials are exposed."
        actions={
          <Button variant="outline" size="sm" onClick={() => void refresh()} disabled={refreshing}>
            {refreshing ? <Loader2Icon className="animate-spin" /> : <RefreshCwIcon />}
            Refresh
          </Button>
        }
      />

      {statsQuery.isError ? (
        <ErrorState error={statsQuery.error} onRetry={() => void statsQuery.refetch()} />
      ) : statsQuery.isPending ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
      ) : stats ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Documents"
              value={formatNumber(stats.documents.total)}
              hint={`${formatNumber(stats.documents.active)} active · ${formatNumber(stats.documents.archived)} archived`}
            />
            <StatCard
              label="Stored bytes"
              value={formatBytes(stats.documents.total_bytes)}
              hint={`${formatNumber(stats.documents.versions)} versions retained`}
            />
            <StatCard
              label="Restricted"
              value={formatNumber(stats.documents.restricted)}
              hint={`${formatNumber(stats.documents.access_grants)} explicit grants`}
            />
            <StatCard
              label="Categories"
              value={formatNumber(stats.categories.total)}
              hint={`${formatNumber(stats.categories.active)} active · ${formatNumber(stats.documents.trashed)} deleted documents`}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="border-b border-border/70 pb-4">
                <div>
                  <CardTitle>By document type</CardTitle>
                  <p className="mt-1 text-[0.6875rem] text-muted-foreground">
                    Count and storage footprint per clinical classification.
                  </p>
                </div>
                <Badge variant="outline">
                  <DatabaseIcon /> {stats.disk.name}
                </Badge>
              </CardHeader>
              <CardContent className="pt-4">
                {stats.by_type.length === 0 ? (
                  <p className="py-6 text-center text-xs text-muted-foreground">
                    No documents stored yet.
                  </p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {stats.by_type.map((bucket) => (
                      <li
                        key={bucket.document_type}
                        className="flex items-center justify-between gap-3 border-b border-border/60 pb-2 last:border-0 last:pb-0"
                      >
                        <span className="text-[0.75rem]">{titleCase(bucket.document_type)}</span>
                        <span className="flex items-center gap-3 text-[0.6875rem] text-muted-foreground tabular">
                          <span>{formatNumber(bucket.count)} files</span>
                          <span className="font-medium text-foreground">
                            {formatBytes(bucket.total_bytes)}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b border-border/70 pb-4">
                <div>
                  <CardTitle>By category &amp; file type</CardTitle>
                  <p className="mt-1 text-[0.6875rem] text-muted-foreground">
                    Where the library is concentrated.
                  </p>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 pt-4">
                <ul className="flex flex-col gap-1.5">
                  {stats.by_category.length === 0 ? (
                    <li className="text-xs text-muted-foreground">No documents stored yet.</li>
                  ) : (
                    stats.by_category.map((bucket) => (
                      <li
                        key={bucket.category_id ?? "uncategorised"}
                        className="flex items-center justify-between gap-3"
                      >
                        <span className="min-w-0 truncate text-[0.75rem]">{bucket.name}</span>
                        <span className="text-[0.6875rem] text-muted-foreground tabular">
                          {formatNumber(bucket.count)} · {formatBytes(bucket.total_bytes)}
                        </span>
                      </li>
                    ))
                  )}
                </ul>

                <div className="flex flex-wrap gap-1.5 border-t border-border pt-3">
                  {stats.by_mime_group.map((bucket) => (
                    <Badge key={bucket.group} variant="outline" className="font-normal">
                      {titleCase(bucket.group)}: {formatNumber(bucket.count)}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}

      <Card>
        <CardHeader className="border-b border-border/70 pb-4">
          <div>
            <CardTitle>Storage health</CardTitle>
            <p className="mt-1 text-[0.6875rem] text-muted-foreground">
              Compares document metadata with the configured disk. Missing content is reported, not
              modified.
            </p>
          </div>
          <Badge variant="outline">
            <HardDriveIcon /> {health ? `${health.disk.name} · ${health.disk.driver}` : "—"}
          </Badge>
        </CardHeader>

        <CardContent className="pt-4">
          {healthQuery.isError ? (
            <ErrorState error={healthQuery.error} onRetry={() => void healthQuery.refetch()} />
          ) : healthQuery.isPending ? (
            <div className="flex flex-col gap-2">
              <Skeleton className="h-6 w-52" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : health ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {health.missing_content_count === 0 ? (
                  <Badge variant="success">
                    <CheckCircle2Icon /> All referenced content present
                  </Badge>
                ) : (
                  <Badge variant="destructive">
                    <AlertCircleIcon /> {formatNumber(health.missing_content_count)} missing
                  </Badge>
                )}
                {health.orphaned_file_count > 0 ? (
                  <Badge variant="warning">
                    <ShieldAlertIcon /> {formatNumber(health.orphaned_file_count)} unreferenced
                    objects
                  </Badge>
                ) : (
                  <Badge variant="outline">No unreferenced objects</Badge>
                )}
                <span className="text-[0.6875rem] text-muted-foreground">
                  {formatNumber(health.documents_checked)} documents ·{" "}
                  {formatNumber(health.versions_checked)} versions ·{" "}
                  {formatNumber(health.scanned_file_count)} objects scanned ·{" "}
                  {formatDateTime(health.checked_at)}
                </span>
              </div>

              {health.scan_truncated ? (
                <p className="rounded-lg border border-warning/20 bg-warning-soft px-3 py-2 text-[0.6875rem] text-warning">
                  The object scan reached its configured limit. Unreferenced object counts may be
                  incomplete.
                </p>
              ) : null}

              {health.scan_failed ? (
                <p className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-[0.6875rem] text-destructive">
                  The disk could not be scanned. Check the storage configuration and server logs.
                </p>
              ) : null}

              {health.missing_documents.length > 0 ? (
                <div className="overflow-hidden rounded-xl border border-border">
                  <table className="w-full text-left">
                    <caption className="sr-only">Documents with missing content</caption>
                    <thead className="bg-muted/40">
                      <tr>
                        <th className="px-3 py-2 text-[0.625rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                          Document
                        </th>
                        <th className="hidden px-3 py-2 text-[0.625rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase sm:table-cell">
                          File
                        </th>
                        <th className="px-3 py-2 text-[0.625rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                          State
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {health.missing_documents.map((document) => (
                        <tr key={document.id} className="border-t border-border/70">
                          <td className="px-3 py-2">
                            <Link
                              to="/documents/$documentId"
                              params={{ documentId: document.id }}
                              className="text-[0.75rem] font-medium hover:underline"
                            >
                              {document.display_name || document.original_filename}
                            </Link>
                          </td>
                          <td className="hidden px-3 py-2 text-[0.6875rem] text-muted-foreground sm:table-cell">
                            {document.original_filename}
                          </td>
                          <td className="px-3 py-2">
                            <Badge variant={document.is_deleted ? "destructive" : "warning"}>
                              {document.is_deleted ? "Deleted" : titleCase(document.status)}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}

              <p className="text-[0.625rem] text-muted-foreground">
                Storage keys and server paths are intentionally omitted from this report.
              </p>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
