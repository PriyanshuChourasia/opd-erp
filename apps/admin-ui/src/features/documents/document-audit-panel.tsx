import * as React from "react";
import { HistoryIcon } from "lucide-react";

import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Pagination } from "@/components/shared/pagination";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/format";
import { DocumentOutcomeBadge } from "./components/document-badges";
import { useDocumentAudit } from "./hooks";
import type { AdminDocument, DocumentAuditEvent } from "./types";

function actionLabel(action: string): string {
  return action
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function contextSummary(context: Record<string, unknown> | null): string {
  if (!context || Object.keys(context).length === 0) return "—";

  return Object.entries(context)
    .map(([key, value]) => {
      const rendered = Array.isArray(value)
        ? value.join(", ")
        : typeof value === "object" && value !== null
          ? JSON.stringify(value)
          : String(value);
      return `${key.replace(/_/g, " ")}: ${rendered}`;
    })
    .join(" · ");
}

export function DocumentAuditPanel({ document }: { document: AdminDocument }) {
  const [page, setPage] = React.useState(1);
  const auditQuery = useDocumentAudit(document.id, page);
  const data = auditQuery.data;

  const columns: DataTableColumn<DocumentAuditEvent>[] = [
    {
      id: "created_at",
      header: "When",
      cell: (event) => (
        <span className="text-[0.6875rem] text-muted-foreground">
          {event.created_at ? formatDateTime(event.created_at) : "—"}
        </span>
      ),
    },
    {
      id: "action",
      header: "Action",
      cell: (event) => (
        <span className="text-[0.6875rem] font-medium">{actionLabel(event.action)}</span>
      ),
    },
    {
      id: "actor",
      header: "Actor",
      headerClassName: "hidden md:table-cell",
      className: "hidden md:table-cell",
      cell: (event) => (
        <span className="block max-w-44 truncate text-[0.6875rem] text-muted-foreground">
          {event.actor?.name ?? "Signed link"}
        </span>
      ),
    },
    {
      id: "outcome",
      header: "Outcome",
      cell: (event) => <DocumentOutcomeBadge outcome={event.outcome} />,
    },
    {
      id: "context",
      header: "Context",
      headerClassName: "hidden xl:table-cell",
      className: "hidden xl:table-cell",
      cell: (event) => (
        <span className="block max-w-64 truncate text-[0.625rem] text-muted-foreground">
          {contextSummary(event.context)}
        </span>
      ),
    },
    {
      id: "request",
      header: "Request",
      headerClassName: "hidden lg:table-cell",
      className: "hidden lg:table-cell",
      cell: (event) => (
        <code className="text-[0.625rem] text-muted-foreground">
          {event.request_id ? `${event.request_id.slice(0, 8)}…` : "—"}
        </code>
      ),
    },
  ];

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-border/70 pb-4">
        <div>
          <CardTitle>Access audit</CardTitle>
          <p className="mt-1 text-[0.6875rem] text-muted-foreground">
            Uploads, downloads, previews, metadata changes, deletions and denied attempts.
          </p>
        </div>
      </CardHeader>

      {auditQuery.isError ? (
        <div className="p-4">
          <ErrorState error={auditQuery.error} onRetry={() => void auditQuery.refetch()} />
        </div>
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={data?.items ?? []}
            getRowId={(event) => event.id}
            isLoading={auditQuery.isPending}
            skeletonRows={5}
            caption="Document audit events"
            emptyState={
              <EmptyState
                icon={HistoryIcon}
                title="No audit events yet"
                description="Security-relevant activity on this document will be recorded here."
              />
            }
          />

          {data ? (
            <Pagination
              page={data.page}
              pageCount={data.pageCount}
              total={data.total}
              pageSize={data.pageSize}
              onPageChange={setPage}
            />
          ) : null}
        </>
      )}
    </Card>
  );
}
