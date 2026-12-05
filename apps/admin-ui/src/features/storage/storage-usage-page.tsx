import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeftIcon, DatabaseIcon, TrendingUpIcon } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useStorage } from "@/features/dashboard/hooks";
import { formatBytes, formatPercent, formatRelativeTime } from "@/lib/format";

export function StorageUsagePage() {
  const navigate = useNavigate();
  const { data: storage } = useStorage();
  const percent = (storage.usedBytes / storage.quotaBytes) * 100;
  const maxGrowth = Math.max(...storage.growth.map((point) => point.bytes), 1);
  const last = storage.growth[storage.growth.length - 1];
  const previous = storage.growth[storage.growth.length - 2];
  const monthlyDelta = last && previous ? last.bytes - previous.bytes : 0;

  return (
    <div className="animate-fade-up">
      <button
        type="button"
        onClick={() => void navigate({ to: "/storage" })}
        className="mb-4 inline-flex items-center gap-1.5 text-[0.6875rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-3.5" /> Storage overview
      </button>

      <PageHeader
        eyebrow="Content · Storage"
        title="Usage detail"
        description="Capacity breakdown, monthly growth and the objects consuming the most space."
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link to="/documents">Browse documents</Link>
          </Button>
        }
      />

      <div className="mt-5 rounded-xl border border-border bg-card p-4 shadow-card">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[0.75rem] font-medium text-muted-foreground">
              Total workspace usage
            </p>
            <p className="mt-1 text-2xl font-semibold tracking-[-0.04em] tabular">
              {formatBytes(storage.usedBytes)}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                of {formatBytes(storage.quotaBytes)}
              </span>
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-lg font-semibold tabular">{formatPercent(percent)}</p>
            <p className="text-[0.625rem] text-muted-foreground">quota consumed</p>
          </div>
        </div>
        <div
          className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-muted"
          role="img"
          aria-label={`Storage usage ${formatPercent(percent)}`}
        >
          {storage.categories.map((category) => (
            <div
              key={category.id}
              className="h-full first:rounded-l-full last:rounded-r-full"
              style={{
                width: `${(category.bytes / storage.quotaBytes) * 100}%`,
                backgroundColor: category.color,
              }}
              title={`${category.label}: ${formatBytes(category.bytes)}`}
            />
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
          {storage.categories.map((category) => (
            <span
              key={category.id}
              className="flex items-center gap-1.5 text-[0.625rem] text-muted-foreground"
            >
              <span
                className="size-1.5 rounded-full"
                style={{ backgroundColor: category.color }}
              />
              {category.label}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_18rem]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Monthly growth</CardTitle>
              <CardDescription>Recorded storage footprint by month.</CardDescription>
            </div>
            <Badge variant="outline">
              +{formatBytes(monthlyDelta)} this month
            </Badge>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="flex h-40 items-end gap-2">
              {storage.growth.map((point) => (
                <div key={point.label} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                  <div
                    className="w-full rounded-t-sm bg-accent-strong/70 transition-colors hover:bg-accent-strong"
                    style={{ height: `${Math.max((point.bytes / maxGrowth) * 100, 4)}%` }}
                    title={`${point.label}: ${formatBytes(point.bytes)}`}
                  />
                  <span className="text-[0.5625rem] text-muted-foreground">{point.label}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[0.625rem] text-muted-foreground">
              <TrendingUpIcon className="size-3" />
              Mock growth series. A real retention policy and backup lifecycle must be enforced by
              the storage service.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Capacity</CardTitle>
              <CardDescription>Quota and lifecycle configuration.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 pt-4">
            {[
              ["Quota", formatBytes(storage.quotaBytes)],
              ["Used", formatBytes(storage.usedBytes)],
              ["Available", formatBytes(storage.quotaBytes - storage.usedBytes)],
              ["Region", storage.region],
              ["Retention", `${storage.retentionDays} days`],
              ["Versioning", storage.versioning ? "Enabled" : "Disabled"],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-3">
                <span className="text-[0.6875rem] text-muted-foreground">{label}</span>
                <span className="text-[0.6875rem] font-medium">{value}</span>
              </div>
            ))}
            <div className="rounded-md bg-muted/50 px-3 py-2">
              <p className="text-[0.625rem] leading-relaxed text-muted-foreground">
                Capacity and policy are demo values, not a real bucket configuration.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-3">
        <CardHeader>
          <div>
            <CardTitle>Category breakdown</CardTitle>
            <CardDescription>Allocation and share of total usage.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="px-0 pt-3 pb-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Category</TableHead>
                <TableHead>Used</TableHead>
                <TableHead className="hidden sm:table-cell">Share of usage</TableHead>
                <TableHead className="pr-5 text-right">Share of quota</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {storage.categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="pl-5">
                    <span className="flex items-center gap-2 text-[0.75rem] font-medium">
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      {category.label}
                    </span>
                  </TableCell>
                  <TableCell className="text-[0.6875rem] tabular">
                    {formatBytes(category.bytes)}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <div className="flex max-w-48 items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(category.bytes / storage.usedBytes) * 100}%`,
                            backgroundColor: category.color,
                          }}
                        />
                      </div>
                      <span className="text-[0.625rem] text-muted-foreground tabular">
                        {formatPercent((category.bytes / storage.usedBytes) * 100, 0)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="pr-5 text-right text-[0.6875rem] tabular">
                    {formatPercent((category.bytes / storage.quotaBytes) * 100, 0)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-dashed border-border bg-muted/30 px-3.5 py-3">
        <DatabaseIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">
          Largest objects:{" "}
          {[...storage.objects]
            .sort((a, b) => b.bytes - a.bytes)
            .slice(0, 3)
            .map((object) => `${object.name} (${formatBytes(object.bytes)}, updated ${formatRelativeTime(object.updatedAt)})`)
            .join(" · ")}
          . Object listing is sample data.
        </p>
      </div>
    </div>
  );
}
