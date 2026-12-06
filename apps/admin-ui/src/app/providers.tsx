import * as React from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster as Sonner } from "sonner";

import { TooltipProvider } from "@/components/ui/tooltip";
import { setUnauthorizedHandler } from "@/lib/api/client";
import { authService } from "@/features/auth/api/auth.service";
import { authStore } from "@/features/auth/auth-store";
import { queryClient } from "./query-client";
import { useTheme } from "./theme-provider";
import { ThemeProvider } from "./theme-provider";

setUnauthorizedHandler(() => {
  const hadSession = Boolean(authStore.getSnapshot());
  authStore.clear();
  queryClient.clear();

  if (!hadSession) return;
  if (window.location.pathname.startsWith("/login")) return;

  const redirect = `${window.location.pathname}${window.location.search}`;
  window.location.assign(`/login?redirect=${encodeURIComponent(redirect)}`);
});

function SessionBootstrap() {
  React.useEffect(() => {
    if (!authStore.getSession()) return;
    let active = true;

    void authService
      .me()
      .then((user) => {
        if (active) authStore.updateUser(user);
      })
      .catch(() => {
        // A 401 is handled globally (clear + redirect). Other failures keep the
        // cached identity so the shell can render while API calls surface errors.
      });

    return () => {
      active = false;
    };
  }, []);

  return null;
}

function AppToaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Sonner
      theme={resolvedTheme}
      position="bottom-right"
      closeButton
      toastOptions={{
        classNames: {
          toast:
            "!rounded-lg !border !border-border !bg-popover !text-popover-foreground !shadow-float !text-[0.8125rem]",
          description: "!text-muted-foreground",
          actionButton: "!bg-primary !text-primary-foreground",
          cancelButton: "!bg-muted !text-muted-foreground",
        },
      }}
    />
  );
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <SessionBootstrap />
        <TooltipProvider delayDuration={250}>{children}</TooltipProvider>
        <AppToaster />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
