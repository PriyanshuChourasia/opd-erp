import { Badge } from "@/components/ui/badge";
import type { DocumentStatus } from "@/features/documents/types";
import type { UserStatus } from "@/features/users/types";

export function UserStatusBadge({ status }: { status: UserStatus }) {
  if (status === "active") return <Badge variant="success">Active</Badge>;
  if (status === "invited") return <Badge variant="warning">Invited</Badge>;
  return <Badge variant="default">Suspended</Badge>;
}

export function DocumentStatusBadge({ status }: { status: DocumentStatus }) {
  if (status === "ready") return <Badge variant="success">Ready</Badge>;
  if (status === "processing") return <Badge variant="warning">Processing</Badge>;
  return <Badge variant="destructive">Failed</Badge>;
}
