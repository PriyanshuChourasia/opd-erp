import { Badge } from "@/components/ui/badge";

export function UserStatusBadge({ isActive }: { isActive: boolean }) {
  return isActive ? (
    <Badge variant="success">
      <span className="size-1.5 rounded-full bg-success" aria-hidden />
      Active
    </Badge>
  ) : (
    <Badge variant="default">
      <span className="size-1.5 rounded-full bg-muted-foreground/60" aria-hidden />
      Inactive
    </Badge>
  );
}

export function RoleTypeBadge({ isSystem }: { isSystem: boolean }) {
  return isSystem ? (
    <Badge variant="outline">System</Badge>
  ) : (
    <Badge variant="default">Custom</Badge>
  );
}
