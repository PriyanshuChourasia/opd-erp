import { CircleAlertIcon, RotateCwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/errors";

export function ErrorState({
  error,
  onRetry,
  title = "Could not load this section",
}: {
  error: unknown;
  onRetry?: () => void;
  title?: string;
}) {
  const message =
    error instanceof ApiError ? error.message : "An unexpected error occurred. Please try again.";

  return (
    <div className="flex flex-col items-center rounded-2xl border border-border bg-card px-6 py-12 text-center shadow-card">
      <span className="grid size-11 place-items-center rounded-xl border border-destructive/10 bg-destructive/10 text-destructive">
        <CircleAlertIcon className="size-5" />
      </span>
      <h3 className="mt-3 text-sm font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-muted-foreground">{message}</p>
      {onRetry ? (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          <RotateCwIcon /> Retry
        </Button>
      ) : null}
    </div>
  );
}
