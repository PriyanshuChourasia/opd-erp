import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export interface StatCardProps {
  title: string;
  value: React.ReactNode;
  subtitle?: string;
  icon: React.ElementType;
  loading?: boolean;
  className?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  loading = false,
  className,
}: StatCardProps) {
  return (
    <Card className={cn("py-2", className)}>
      <CardContent className="flex items-center gap-3 px-3 py-2">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
          <Icon className="size-4 text-primary" />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-muted-foreground">{title}</p>
          {loading ? (
            <Skeleton className="mt-0.5 h-5 w-14" />
          ) : (
            <p className="mt-0.5 text-lg font-semibold tabular-nums">{value}</p>
          )}
          {subtitle && (
            <p className="mt-0.5 text-[10px] text-muted-foreground leading-tight">
              {subtitle}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
