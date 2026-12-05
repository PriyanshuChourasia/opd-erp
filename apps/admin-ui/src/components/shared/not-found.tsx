import { Link } from "@tanstack/react-router";
import { CompassIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-6">
      <div className="max-w-sm text-center">
        <span className="mx-auto grid size-11 place-items-center rounded-xl border border-border bg-card text-muted-foreground shadow-card">
          <CompassIcon className="size-5" />
        </span>
        <p className="mt-5 text-[0.6875rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
          404 · page not found
        </p>
        <h1 className="mt-2 text-xl font-semibold tracking-[-0.03em]">Nothing lives here.</h1>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          The address may be out of date, or the resource may have moved. Return to the control
          plane and continue from the dashboard.
        </p>
        <Button asChild className="mt-5">
          <Link to="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
