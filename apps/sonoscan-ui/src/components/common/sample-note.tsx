import { Info } from "lucide-react";

import { cn } from "@/lib/utils";

interface SampleNoteProps {
  children: React.ReactNode;
  className?: string;
  tone?: "light" | "dark";
}

/**
 * Repeated, explicit labelling of prototype content. Prices, turnaround times,
 * network figures and reviews in this build are sample data — never present
 * them as Sonoscan commitments.
 */
export function SampleNote({ children, className, tone = "light" }: SampleNoteProps) {
  return (
    <p
      className={cn(
        "flex items-start gap-2 text-xs leading-relaxed",
        tone === "light" ? "text-muted-foreground" : "text-brand-100/80",
        className,
      )}
    >
      <Info className="mt-px size-3.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
