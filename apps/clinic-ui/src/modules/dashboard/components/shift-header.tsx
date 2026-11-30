import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { Plus, CalendarClock } from "lucide-react";

interface ShiftHeaderProps {
  userName?: string;
  roleLabel?: string;
  todayLabel: string;
  priorityAction?: { label: string; to: string };
  className?: string;
}

function LinkButton({
  label,
  to,
  className,
}: {
  label: string;
  to: string;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
        className
      )}
    >
      <Plus className="size-3.5" />
      {label}
    </Link>
  );
}

export function ShiftHeader({
  userName,
  roleLabel,
  todayLabel,
  priorityAction,
  className,
}: ShiftHeaderProps) {
  function ws(userName: string | undefined) {
    throw new Error("Function not implemented.");
  }

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardContent className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarClock className="size-4" />
            <span>{todayLabel}</span>
          </div>
          <div className="mt-0.5">
            <h1 className="text-xl font-semibold tracking-tight">
              {roleLabel ? (
                <>
                  <span className="text-foreground">{roleLabel}</span>
                  <span className="text-muted-foreground"> · </span>
                  <span className="text-muted-foreground">
                    {userName ? `Welcome, ${userName}` : "Welcome"}
                  </span>
                </>
              ) : (
                <>
                  Welcome{ws(userName)}
                </>
              )}
            </h1>
          </div>
        </div>
        {priorityAction && (
          <LinkButton label={priorityAction.label} to={priorityAction.to} />
        )}
      </CardContent>
    </Card>
  );
}

