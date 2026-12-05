import * as React from "react";
import { Link } from "@tanstack/react-router";
import {
  ActivityIcon,
  ArrowRightIcon,
  FilesIcon,
  FlaskConicalIcon,
  HardDriveIcon,
  LockKeyholeIcon,
  PlusIcon,
  Settings2Icon,
  ShieldCheckIcon,
  UploadIcon,
  UserRoundPlusIcon,
  UsersRoundIcon,
} from "lucide-react";

import { AreaChart } from "@/components/charts/area-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import { StatCard } from "@/components/shared/stat-card";
import { PageHeader } from "@/components/shared/page-header";
import { FileTypeIcon } from "@/components/shared/file-icon";
import { UserAvatar } from "@/components/shared/user-avatar";
import { DocumentStatusBadge } from "@/components/shared/status-badge";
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
import { useAuthSession } from "@/features/auth/auth-store";
import { useCan } from "@/features/auth/use-can";
import { formatBytes, formatPercent, formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useDashboard } from "./hooks";
import type { ActivityKind } from "./types";

const METRIC_ICONS: Record<string, typeof UsersRoundIcon> = {
  total_users: UsersRoundIcon,
  active_users: ActivityIcon,
  documents: FilesIcon,
  storage: HardDriveIcon,
} as const;
const GB = 1024 ** 3;
const STORAGE_MIX = [
  { id: "documents", label: "Documents", bytes: 184.6 * GB, color: "var(--chart-1)" },
  { id: "media", label: "Media", bytes: 92.8 * GB, color: "var(--chart-2)" },
  { id: "backups", label: "Backups", bytes: 54.1 * GB, color: "var(--chart-3)" },
  { id: "other", label: "Other", bytes: 18.7 * GB, color: "var(--chart-5)" },
] as const;

const ACTIVITY_ICONS: Record<ActivityKind, typeof UserRoundPlusIcon> = {
  user: UserRoundPlusIcon,
  role: ShieldCheckIcon,
  document: FilesIcon,
  settings: Settings2Icon,
  security: ShieldCheckIcon,
  storage: HardDriveIcon,
};

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function DashboardPage() {
  const { data } = useDashboard();
  const session = useAuthSession();
  const canInvite = useCan("users.write");
  const canUpload = useCan("documents.upload");
  const canViewStorage = useCan("storage.read");
  const [range, setRange] = React.useState<"6m" | "12m">("12m");
  const firstName = session?.user.name.split(" ")[0] ?? "there";
  const usedPercent = (data.storageUsedBytes / data.storageQuotaBytes) * 100;
  const growth = range === "6m" ? data.userGrowth.slice(-6) : data.userGrowth;
  const visibleMetrics = data.metrics.filter(
    (metric) => metric.id !== "storage" || canViewStorage,
  );

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Overview"
        title={`${greeting()}, ${firstName}`}
        description="A working snapshot of people, access, documents and storage across the workspace."
        actions={
          <>
            {canInvite ? (
              <Button variant="outline" size="sm" asChild>
                <Link to="/users/create">
                  <PlusIcon /> Invite user
                </Link>
              </Button>
            ) : null}
            {canUpload ? (
              <Button size="sm" asChild>
                <Link to="/documents/upload">
                  <UploadIcon /> Upload
                </Link>
              </Button>
            ) : null}
          </>
        }
      />

      <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-lg border border-dashed border-border bg-muted/30 px-3 py-2">
        <FlaskConicalIcon className="size-3.5 text-muted-foreground" />
        <span className="text-[0.6875rem] font-medium">Demo data</span>
        <span className="text-[0.6875rem] text-muted-foreground">
          All metrics and activity are generated locally. No production data is shown.
        </span>
        <span className="ml-auto text-[0.625rem] text-muted-foreground">
          Generated {formatRelativeTime(data.generatedAt)}
        </span>
      </div>

      <div
        className={cn(
          "mt-5 grid gap-3 sm:grid-cols-2",
          visibleMetrics.length === 4 ? "xl:grid-cols-4" : "xl:grid-cols-3",
        )}
      >
        {visibleMetrics.map((metric, index) => {
          const Icon = METRIC_ICONS[metric.id] ?? ActivityIcon;
          return <StatCard key={metric.id} metric={metric} icon={Icon} index={index} />;
        })}
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>User growth</CardTitle>
              <CardDescription>New registrations by month.</CardDescription>
            </div>
            <div className="flex items-center rounded-lg border border-border bg-muted/40 p-0.5">
              {(["6m", "12m"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRange(value)}
                  className={cn(
                    "rounded-md px-2 py-1 text-[0.625rem] font-medium transition-colors",
                    range === value
                      ? "bg-card text-foreground shadow-card"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {value === "6m" ? "6 months" : "12 months"}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="mb-3 flex items-baseline gap-2">
              <span className="text-2xl font-semibold tracking-[-0.04em] tabular">
                {data.userGrowth[data.userGrowth.length - 1]?.value.toLocaleString("en-US")}
              </span>
              <Badge variant="success" className="mb-0.5">
                +8.2%
              </Badge>
              <span className="text-[0.6875rem] text-muted-foreground">this month</span>
            </div>
            <AreaChart data={growth} />
          </CardContent>
        </Card>

        {canViewStorage ? (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Storage allocation</CardTitle>
                <CardDescription>Used capacity by category.</CardDescription>
              </div>
              <Badge variant="outline">{formatPercent(usedPercent)}</Badge>
            </CardHeader>
            <CardContent className="flex flex-col items-center pt-4">
              <DonutChart
                slices={STORAGE_MIX.map((item) => ({
                  id: item.id,
                  label: item.label,
                  value: item.bytes,
                  color: item.color,
                }))}
                centerLabel="of quota"
                centerValue={formatPercent(usedPercent)}
              />
              <div className="mt-2 w-full space-y-2.5">
                {STORAGE_MIX.map((item) => (
                  <div key={item.id} className="flex items-center gap-2">
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="min-w-0 flex-1 text-[0.6875rem] text-muted-foreground">
                      {item.label}
                    </span>
                    <span className="text-[0.6875rem] font-medium tabular">
                      {formatBytes(item.bytes)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 w-full border-t border-border pt-3">
                <Button variant="ghost" size="sm" className="w-full justify-between px-1" asChild>
                  <Link to="/storage">
                    Storage details <ArrowRightIcon className="size-3.5" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Storage allocation</CardTitle>
                <CardDescription>Capacity visibility is restricted.</CardDescription>
              </div>
              <LockKeyholeIcon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <span className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground">
                <LockKeyholeIcon className="size-4" />
              </span>
              <p className="mt-3 text-xs font-medium">Not available for this role</p>
              <p className="mt-1 max-w-52 text-[0.625rem] leading-relaxed text-muted-foreground">
                Storage metrics require the storage visibility permission. The API must enforce
                the same boundary.
              </p>
              <Button variant="outline" size="sm" className="mt-4" asChild>
                <Link to="/permissions">View permission matrix</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Recent uploads</CardTitle>
              <CardDescription>Latest document metadata in the demo workspace.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/documents">
                View all <ArrowRightIcon className="size-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="px-0 pt-3 pb-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Document</TableHead>
                  <TableHead className="hidden sm:table-cell">Owner</TableHead>
                  <TableHead className="hidden md:table-cell">Size</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-5 text-right">Uploaded</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentDocuments.map((document) => (
                  <TableRow key={document.id}>
                    <TableCell className="pl-5">
                      <Link
                        to="/documents/$documentId"
                        params={{ documentId: document.id }}
                        className="flex min-w-0 items-center gap-2.5 hover:underline"
                      >
                        <FileTypeIcon kind={document.kind} />
                        <span className="max-w-52 truncate text-[0.75rem] font-medium">
                          {document.name}
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <span className="flex items-center gap-1.5 text-[0.6875rem] text-muted-foreground">
                        <UserAvatar name={document.ownerName} size="sm" />
                        <span className="max-w-24 truncate">{document.ownerName}</span>
                      </span>
                    </TableCell>
                    <TableCell className="hidden text-[0.6875rem] text-muted-foreground tabular md:table-cell">
                      {formatBytes(document.sizeBytes)}
                    </TableCell>
                    <TableCell>
                      <DocumentStatusBadge status={document.status} />
                    </TableCell>
                    <TableCell className="pr-5 text-right text-[0.625rem] whitespace-nowrap text-muted-foreground">
                      {formatRelativeTime(document.uploadedAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Activity</CardTitle>
              <CardDescription>Administrative changes across the workspace.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-3">
            <ol className="relative flex flex-col gap-4">
              <span className="absolute top-2 bottom-2 left-[13px] w-px bg-border" aria-hidden />
              {data.activity.map((item) => {
                const Icon = ACTIVITY_ICONS[item.kind];
                return (
                  <li key={item.id} className="relative flex gap-3">
                    <span className="relative z-10 grid size-7 shrink-0 place-items-center rounded-full border border-border bg-card text-muted-foreground">
                      <Icon className="size-3" />
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <p className="text-[0.6875rem] leading-relaxed">
                        <span className="font-medium">{item.actor}</span>{" "}
                        <span className="text-muted-foreground">{item.action}</span>{" "}
                        <span className="font-medium">{item.target}</span>
                      </p>
                      <p className="mt-0.5 text-[0.625rem] text-muted-foreground">
                        {formatRelativeTime(item.occurredAt)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </CardContent>
        </Card>
      </div>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-[0.625rem] text-muted-foreground">
        <FlaskConicalIcon className="size-3" />
        Dashboard metrics are mock values, including the storage quota.
      </p>
    </div>
  );
}
