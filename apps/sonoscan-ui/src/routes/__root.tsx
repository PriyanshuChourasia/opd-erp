import { createRootRoute, Outlet, type ErrorComponentProps } from "@tanstack/react-router";
import { Toaster } from "sonner";

import { AppShell } from "@/components/layout/app-shell";
import { ErrorState } from "@/components/common/states";
import { NotFoundPage } from "@/components/common/not-found";
import { BookingProvider } from "@/features/booking/booking-context";

function RootComponent() {
  return (
    <BookingProvider>
      <AppShell>
        <Outlet />
      </AppShell>
      <Toaster
        position="top-center"
        closeButton
        toastOptions={{
          classNames: {
            toast: "rounded-2xl border border-border bg-white text-ink shadow-lift",
            description: "text-muted-foreground",
          },
        }}
      />
    </BookingProvider>
  );
}

// Page content only: the root component owns the single global shell.
function RootErrorComponent({ error, reset }: ErrorComponentProps) {
  return (
    <div className="shell py-20 sm:py-28">
      <ErrorState
        title="This page hit a snag"
        description={error.message || "An unexpected error occurred while rendering this page."}
        onRetry={reset}
      />
    </div>
  );
}

export const Route = createRootRoute({
  component: RootComponent,
  errorComponent: RootErrorComponent,
  notFoundComponent: NotFoundPage,
});
