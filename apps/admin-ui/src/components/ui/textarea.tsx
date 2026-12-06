import * as React from "react";

import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-24 w-full rounded-lg border border-input bg-card px-3 py-2.5 text-[0.8125rem] leading-relaxed text-foreground shadow-[0_1px_1px_rgb(22_50_58/0.02)] transition-[border-color,box-shadow] outline-none",
        "placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20",
        "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/15",
        "disabled:cursor-not-allowed disabled:bg-muted/60 disabled:opacity-70",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
