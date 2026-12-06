import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent text-[0.8125rem] font-semibold whitespace-nowrap transition-[background-color,color,border-color,box-shadow,transform] duration-150 outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/35 disabled:pointer-events-none disabled:opacity-50 active:not-aria-[haspopup]:translate-y-px [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[0_1px_2px_rgb(15_118_110/0.22),inset_0_1px_0_rgb(255_255_255/0.12)] hover:bg-primary/92",
        accent:
          "bg-accent-strong text-primary-foreground shadow-[0_1px_2px_rgb(15_118_110/0.18)] hover:bg-accent-strong/90",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/75",
        outline:
          "border-border bg-card text-foreground shadow-card hover:border-primary/30 hover:bg-accent/45 hover:text-accent-foreground",
        ghost: "text-muted-foreground hover:bg-accent/55 hover:text-accent-foreground",
        destructive:
          "bg-destructive text-destructive-foreground shadow-[0_1px_2px_rgb(220_38_38/0.18)] hover:bg-destructive/90",
        link: "rounded-none text-primary underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-8 gap-1.5 px-3 text-xs",
        default: "h-9 px-3.5",
        lg: "h-10 px-4",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
