import { cn } from "@/lib/utils";

export interface StatusChipProps {
  status: string;
  className?: string;
}

const STATUS_MAP: Record<string, string> = {
  SCHEDULED: "variant-neutral",
  CONFIRMED: "variant-good",
  CHECKED_IN: "variant-good",
  IN_PROGRESS: "variant-warning",
  COMPLETED: "variant-good",
  CANCELLED: "variant-destructive",
  NO_SHOW: "variant-destructive",
  WAITING: "variant-neutral",
  PENDING: "variant-warning",
  PAID: "variant-good",
  ACTIVE: "variant-good",
  DISPENSED: "variant-good",
  PARTIAL: "variant-warning",
  REFUNDED: "variant-neutral",
};

export function StatusChip({ status, className }: StatusChipProps) {
  const variant = STATUS_MAP[status] ?? "variant-neutral";
  const label = status.replace(/_/g, " ");
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-medium",
        variant === "variant-neutral"
          ? "bg-muted text-muted-foreground border-border"
          : variant === "variant-good"
          ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-400 dark:border-green-800"
          : variant === "variant-warning"
          ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800"
          : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800",
        className
      )}
    >
      {label}
    </span>
  );
}
