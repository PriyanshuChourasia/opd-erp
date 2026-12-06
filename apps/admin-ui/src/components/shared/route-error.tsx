import type { ErrorComponentProps } from "@tanstack/react-router";
import { useRouter } from "@tanstack/react-router";
import { AlertTriangleIcon } from "lucide-react";

import { ApiError } from "@/lib/api/errors";
import { Button } from "@/components/ui/button";

export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const message =
    error instanceof ApiError
      ? error.message
      : "The page could not be loaded. Try again, or return to the dashboard.";

  return (
    <div className="page-container flex min-h-[60vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-card">
        <span className="mx-auto grid size-10 place-items-center rounded-lg bg-destructive/10 text-destructive">
          <AlertTriangleIcon className="size-5" />
        </span>
        <h1 className="mt-4 text-base font-semibold">Something went wrong</h1>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{message}</p>
        <div className="mt-5 flex justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => {
              reset();
              void router.invalidate();
            }}
          >
            Try again
          </Button>
          <Button onClick={() => void router.navigate({ to: "/dashboard" })}>
            Go to dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
