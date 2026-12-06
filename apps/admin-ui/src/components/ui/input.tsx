import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-10 w-full min-w-0 rounded-lg border border-input bg-card px-3 py-1 text-[0.8125rem] text-foreground shadow-[0_1px_1px_rgb(22_50_58/0.02)] transition-[border-color,box-shadow,background-color] outline-none",
        "placeholder:text-muted-foreground/70 file:mr-2 file:h-7 file:rounded-md file:border-0 file:bg-muted file:px-2 file:text-xs file:font-medium file:text-foreground",
        "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20",
        "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/15",
        "disabled:cursor-not-allowed disabled:bg-muted/60 disabled:opacity-70",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
