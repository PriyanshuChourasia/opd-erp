import { Link } from "@tanstack/react-router";
import { LockKeyholeIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuthSession } from "../auth-store";

export function ForbiddenPage() {
  const session = useAuthSession();

  return (
    <div className="flex min-h-[65vh] items-center justify-center">
      <div className="max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-card">
        <span className="mx-auto grid size-11 place-items-center rounded-xl border border-warning/10 bg-warning-soft text-warning">
          <LockKeyholeIcon className="size-5" />
        </span>
        <p className="mt-4 text-eyebrow">Access denied</p>
        <h1 className="mt-2 text-xl font-semibold tracking-[-0.035em]">
          This section is outside your role.
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Your assigned roles do not include the permission required for this page. The Laravel API
          enforces the same rule on every request.
        </p>
        {session ? (
          <div className="mt-4">
            <Badge variant="outline">
              Signed in as {session.user.roles[0]?.display_name ?? session.user.name}
            </Badge>
          </div>
        ) : null}
        <div className="mt-5 flex justify-center gap-2">
          <Button variant="outline" asChild>
            <Link to="/account">View your access</Link>
          </Button>
          <Button asChild>
            <Link to="/dashboard">Back to dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
