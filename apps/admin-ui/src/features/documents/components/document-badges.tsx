import { Badge } from "@/components/ui/badge";
import { documentTypeLabel } from "../search";
import type {
  DocumentAuditEvent,
  DocumentStatus,
  DocumentType,
  DocumentVisibility,
} from "../types";

export function DocumentStatusBadge({
  status,
  deleted = false,
}: {
  status: DocumentStatus;
  deleted?: boolean;
}) {
  if (deleted) {
    return <Badge variant="destructive">Deleted</Badge>;
  }

  return status === "active" ? (
    <Badge variant="success">
      <span className="size-1.5 rounded-full bg-success" aria-hidden />
      Active
    </Badge>
  ) : (
    <Badge variant="default">Archived</Badge>
  );
}

const VISIBILITY_VARIANTS = {
  private: { label: "Private", variant: "default" },
  restricted: { label: "Restricted", variant: "warning" },
  organization: { label: "Organisation", variant: "info" },
} as const;

export function DocumentVisibilityBadge({ visibility }: { visibility: DocumentVisibility }) {
  const config = VISIBILITY_VARIANTS[visibility] ?? VISIBILITY_VARIANTS.private;

  return <Badge variant={config.variant}>{config.label}</Badge>;
}

export function DocumentTypeBadge({ type }: { type: DocumentType }) {
  return (
    <Badge variant="outline" className="font-normal">
      {documentTypeLabel(type)}
    </Badge>
  );
}

export function DocumentOutcomeBadge({ outcome }: { outcome: DocumentAuditEvent["outcome"] }) {
  switch (outcome) {
    case "denied":
      return <Badge variant="warning">Denied</Badge>;
    case "failure":
      return <Badge variant="destructive">Failed</Badge>;
    default:
      return <Badge variant="success">Success</Badge>;
  }
}
