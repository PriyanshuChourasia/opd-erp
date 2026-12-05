import { Link } from "@tanstack/react-router";
import {
  ArrowRightIcon,
  DatabaseIcon,
  HardDriveIcon,
  LockKeyholeIcon,
  MapPinIcon,
  ShieldCheckIcon,
} from "lucide-react";

import { DonutChart } from "@/components/charts/donut-chart";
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
import { formatBytes, formatPercent, formatRelativeTime } from "@/lib/format";
import { useStorage } from "@/features/dashboard/hooks";

export function StoragePage() {
  const { data: storage } = useStorage();
  const percent = (storage.usedBytes / storage.quotaBytes) * 100;
  const free = storage.quotaBytes - storage.usedBytes;

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Content"
        title="Storage"
        description="Capacity, allocation and the largest objects in the demo workspace."
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link to="/storage/usage">
              Usage detail <ArrowRightIcon className="size-3.5" />
            </Link>
          </Button>
        }
      />

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          {
            label: "Used capacity",
            value: formatBytes(storage.usedBytes),
            detail: formatPercent(percent),
            icon: HardDriveIcon,
          },
          {
            label: "Available",
            value: formatBytes(free),
            detail: `of ${formatBytes(storage.quotaBytes)} quota`,
            icon: DatabaseIcon,
          },
          {
            label: "Largest objects",
            value: String(storage.objects.length),
            detail: "tracked in this demo",
            icon: ShieldCheckIcon,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex items-start justify-between rounded-xl border border-border bg-card p-4 shadow-card"
            >
              <div>
                <p className="text-[0.75rem] font-medium text-muted-foreground">{item.label}</p>
                <p className="mt-2 text-xl leading-none font-semibold tracking-[-0.03em] tabular">
                  {item.value}
                </p>
                <p className="mt-1.5 text-[0.625rem] text-muted-foreground">{item.detail}</p>
              </div>
              <span className="grid size-8 place-items-center rounded-lg border border-border bg-muted/50 text-muted-foreground">
                <Icon className="size-4" />
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_20rem]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Allocation</CardTitle>
              <CardDescription>Used capacity by object category.</CardDescription>
            </div>
            <Badge variant="outline">{formatBytes(storage.usedBytes)}</Badge>
          </CardHeader>
          <CardContent className="grid gap-6 pt-4 sm:grid-cols-[10rem_1fr] sm:items-center">
            <DonutChart
              slices={storage.categories.map((category) => ({
                id: category.id,
                label: category.label,
                value: category.bytes,
                color: category.color,
              }))}
              centerLabel="of quota"
              centerValue={formatPercent(percent)}
              className="mx-auto"
            />
            <div className="flex flex-col gap-3">
              {storage.categories.map((category) => {
                const share = (category.bytes / storage.usedBytes) * 100;
                return (
                  <div key={category.id}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-[0.75rem]">
                        <span
                          className="size-2 rounded-full"
                          style={{ backgroundColor: category.color }}
                        />
                        {category.label}
                      </span>
                      <span className="text-[0.6875rem] font-medium tabular">
                        {formatBytes(category.bytes)}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${share}%`,
                            backgroundColor: category.color,
                          }}
                        />
                      </div>
                      <span className="w-9 text-right text-[0.625rem] text-muted-foreground tabular">
                        {share.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Policy</CardTitle>
              <CardDescription>Workspace storage configuration.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 pt-4">
            <div className="flex items-start justify-between gap-3">
              <span className="flex items-center gap-2 text-[0.6875rem] text-muted-foreground">
                <MapPinIcon className="size-3.5" /> Region
              </span>
              <span className="font-mono text-[0.6875rem]">{storage.region}</span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="flex items-center gap-2 text-[0.6875rem] text-muted-foreground">
                <LockKeyholeIcon className="size-3.5" /> Encryption
              </span>
              <span className="text-right text-[0.6875rem]">{storage.encryption}</span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="flex items-center gap-2 text-[0.6875rem] text-muted-foreground">
                <DatabaseIcon className="size-3.5" /> Retention
              </span>
              <span className="text-[0.6875rem]">{storage.retentionDays} days</span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="flex items-center gap-2 text-[0.6875rem] text-muted-foreground">
                <ShieldCheckIcon className="size-3.5" /> Versioning
              </span>
              <Badge variant={storage.versioning ? "success" : "default"}>
                {storage.versioning ? "Enabled" : "Disabled"}
              </Badge>
            </div>
            <div className="mt-1 rounded-md bg-muted/50 px-3 py-2">
              <p className="text-[0.625rem] leading-relaxed text-muted-foreground">
                These values are mock configuration. Bucket policy, encryption and retention must
                be enforced by the storage service.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-3">
        <CardHeader>
          <div>
            <CardTitle>Largest objects</CardTitle>
            <CardDescription>Ordered by recorded size.</CardDescription>
          </div>
          <Badge variant="outline">Demo</Badge>
        </CardHeader>
        <CardContent className="px-0 pt-3 pb-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Object</TableHead>
                <TableHead className="hidden md:table-cell">Owner</TableHead>
                <TableHead className="hidden sm:table-cell">Updated</TableHead>
                <TableHead className="pr-5 text-right">Size</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...storage.objects]
                .sort((a, b) => b.bytes - a.bytes)
                .slice(0, 7)
                .map((object) => (
                  <TableRow key={object.id}>
                    <TableCell className="pl-5">
                      <div className="flex items-center gap-2.5">
                        <span className="grid size-8 place-items-center rounded-lg bg-muted text-muted-foreground">
                          <DatabaseIcon className="size-3.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="max-w-64 truncate text-[0.75rem] font-medium">
                            {object.name}
                          </p>
                          <p className="text-[0.625rem] text-muted-foreground">{object.kind}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden text-[0.6875rem] text-muted-foreground md:table-cell">
                      {object.owner}
                    </TableCell>
                    <TableCell className="hidden text-[0.6875rem] text-muted-foreground sm:table-cell">
                      {formatRelativeTime(object.updatedAt)}
                    </TableCell>
                    <TableCell className="pr-5 text-right text-[0.6875rem] font-medium tabular">
                      {formatBytes(object.bytes)}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
