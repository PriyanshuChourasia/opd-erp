import * as React from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster as Sonner } from "sonner";

import { TooltipProvider } from "@/components/ui/tooltip";
import { queryClient } from "./query-client";
import { useTheme } from "./theme-provider";
import { ThemeProvider } from "./theme-provider";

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
        <TooltipProvider delayDuration={250}>{children}</TooltipProvider>
        <AppToaster />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
