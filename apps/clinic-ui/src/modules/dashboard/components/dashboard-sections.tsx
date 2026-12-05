import * as React from "react";
import { Link } from "@tanstack/react-router";
import {
  Activity,
  ClipboardList,
  DollarSign,
  Pill,
  Stethoscope,
  Users,
  Building2,
  Shield,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { StatusChip } from "@/components/status-chip";
import { StatCard } from "@/components/stat-card";
import { ShiftHeader } from "./shift-header";
import { LiveList } from "./priority-panel";
import {
  useDashboardStats,
  useDashboardCharts,
} from "../data/hooks";
import type { DashboardStats, DashboardCharts } from "../data/interface";
import { cn } from "@/lib/utils";
import { getHomeRoute } from "@/lib/roles";
import { useAppSelector } from "@/store/hooks";
import { useDateRangeSync } from "@/lib/date-range-search";
import { Navigate } from "@tanstack/react-router";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

/* ─── Local helpers ─────────────────────────────────────────────────────────── */

function currency(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

function todayStr() {
  return new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function timeAgo(timestamp: string) {
  const diff = Date.now() - new Date(timestamp).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function calculateAge(dob: string | null): string {
  if (!dob) return "—";
  const age = new Date().getFullYear() - new Date(dob).getFullYear();
  return `${age}y`;
}

/* ─── Local icon components ─────────────────────────────────────────────────── */

function CalendarClock({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function Receipt({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 2v20M4 2h16a2 2 0 012 2v12H6V4a2 2 0 012-2h8a2 2 0 012 2z" />
      <path d="M18 10h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2a2 2 0 012-2z" />
      <path d="M6 14h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2a2 2 0 012-2z" />
      <path d="M12 18h2a2 2 0 012 2v0a2 2 0 01-2 2h-2a2 2 0 01-2-2v0a2 2 0 012-2z" />
    </svg>
  );
}

function FileText({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  );
}

/* ─── Main composed dashboard ───────────────────────────────────────────────── */

export function DashboardPage() {
  const user = useAppSelector((state) => state.auth.user);
  const { dateRange } = useDateRangeSync();
  const statsQuery = useDashboardStats(dateRange);
  const chartsQuery = useDashboardCharts(dateRange);
  const home = getHomeRoute(user?.roleName);
  if (home !== "/dashboard") return <Navigate to={home} replace />;

  const stats = statsQuery.data;
  const charts = chartsQuery.data;
  const loading = statsQuery.isLoading;
  const chartsLoading = chartsQuery.isLoading;
  const statsOrEmpty: DashboardStats = stats ?? {
    todayAppointments: 0,
    completedAppointments: 0,
    pendingAppointments: 0,
    patientsInQueue: 0,
    registeredPatients: 0,
    pendingPrescriptions: 0,
    todayRevenue: 0,
    outstandingAmount: 0,
    lowStockMedicines: 0,
    totalDoctors: 0,
    activeDoctors: 0,
    totalStaff: 0,
    totalDepartments: 0,
    totalActiveUsers: 0,
    totalMedicines: 0,
    opdCompleted: 0,
    opdWaiting: 0,
    opdTotal: 0,
    latestAppointments: [],
    latestQueue: [],
    recentPatients: [],
    doctorAvailability: [],
  };

  return (
    <div className="flex flex-col gap-4">
      <ShiftHeader
        userName={user?.firstName ?? undefined}
        roleLabel="Clinic overview"
        todayLabel={todayStr()}
        priorityAction={{ label: "Quick appointment", to: "/appointments/new" }}
      />

      <StatRail
        stats={statsOrEmpty}
        loading={loading}
      />

      <TabbedSections
        stats={stats ?? undefined}
        charts={charts ?? undefined}
        loading={loading}
        chartsLoading={chartsLoading}
      />
    </div>
  );
}

/* ─── Stat rail ─────────────────────────────────────────────────────────────── */

type StatDef = {
  title: string;
  value: (s: DashboardStats) => number | string;
  subtitle: (s: DashboardStats) => string;
  icon: React.ElementType;
};

const STAT_DEFS: StatDef[] = [
  {
    title: "Today's Appointments",
    value: (s) => s.todayAppointments,
    subtitle: (s) => `${s.completedAppointments} completed · ${s.pendingAppointments} pending`,
    icon: ClipboardList,
  },
  {
    title: "Patients in Queue",
    value: (s) => s.patientsInQueue,
    subtitle: () => "Currently waiting",
    icon: Users,
  },
  {
    title: "Total Patients",
    value: (s) => s.registeredPatients,
    subtitle: () => "Registered patients",
    icon: Users,
  },
  {
    title: "Doctors",
    value: (s) => s.totalDoctors,
    subtitle: (s) => `${s.activeDoctors} available today`,
    icon: Stethoscope,
  },
];

const STAT_DEFS_EXTRA: StatDef[] = [
  {
    title: "Today's OPD Visits",
    value: (s) => s.opdTotal,
    subtitle: (s) => `${s.opdCompleted} completed · ${s.opdWaiting} waiting`,
    icon: Activity,
  },
  {
    title: "Pending Prescriptions",
    value: (s) => s.pendingPrescriptions,
    subtitle: () => "Require attention",
    icon: ClipboardList,
  },
  {
    title: "Outstanding Bills",
    value: (s) => currency(s.outstandingAmount),
    subtitle: () => "Unpaid invoices",
    icon: Receipt,
  },
  {
    title: "Low Stock Medicines",
    value: (s) => s.lowStockMedicines,
    subtitle: () => "Below threshold",
    icon: Pill,
  },
];

function StatRail({ stats, loading }: { stats: DashboardStats; loading?: boolean }) {
  const base = STAT_DEFS.map((d) => ({
    ...d,
    value: d.value(stats),
    subtitle: d.subtitle(stats),
  }));

  const extra = STAT_DEFS_EXTRA.map((d) => ({
    ...d,
    value: d.value(stats),
    subtitle: d.subtitle(stats),
  }));

  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {base.map((item) => (
        <StatCard
          key={item.title}
          title={item.title}
          value={item.value}
          subtitle={item.subtitle}
          icon={item.icon}
          loading={loading}
        />
      ))}
      {extra.map((item) => (
        <StatCard
          key={item.title}
          title={item.title}
          value={item.value}
          subtitle={item.subtitle}
          icon={item.icon}
          loading={loading}
        />
      ))}
    </div>
  );
}

/* ─── Tabs ──────────────────────────────────────────────────────────────────── */

interface TabbedSectionsProps {
  stats?: DashboardStats;
  charts?: DashboardCharts;
  loading?: boolean;
  chartsLoading?: boolean;
}

function TabbedSections({
  stats,
  charts,
  loading,
  chartsLoading,
}: TabbedSectionsProps) {
  return (
    <Tabs defaultValue="overview" className="w-full">
      <TabsList
        variant="line"
        className="w-full justify-start border border-border rounded-none p-1 bg-muted/30"
      >
        <TabsTrigger value="overview">Today</TabsTrigger>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
        <TabsTrigger value="operations">Operations</TabsTrigger>
        <TabsTrigger value="system">System</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="mt-4">
        <div className="grid gap-4 lg:grid-cols-2">
          <LiveList
            title="Today's appointments"
            icon={ClipboardList}
            learnMoreTo="/appointments"
            rows={
              stats?.latestAppointments?.map((appt) => ({
                id: appt.id,
                title: `${appt.patient.firstName} ${appt.patient.lastName}`,
                secondary: appt.doctor.specialization ?? "General",
                time: new Date(appt.date).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
                status: appt.status,
              })) ?? []
            }
            loading={loading}
            emptyMessage="No appointments today."
            accentFirstRow
          />
          <LiveList
            title="Today's queue"
            icon={Users}
            learnMoreTo="/queue"
            rows={
              stats?.latestQueue?.map((entry) => ({
                id: entry.id,
                title: `${entry.patient.firstName} ${entry.patient.lastName}`,
                secondary: entry.doctor.specialization ?? "General",
                time: timeAgo(entry.createdAt),
                status: entry.status,
              })) ?? []
            }
            loading={loading}
            emptyMessage="No patients in queue today."
            accentFirstRow
          />
        </div>
      </TabsContent>

      <TabsContent value="analytics" className="mt-4">
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Activity className="size-4 text-primary" />
                Appointment overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              {chartsLoading ? (
                <Skeleton className="h-48 w-full" />
              ) : !charts?.weeklyAppointmentStats?.length ? (
                <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                  No appointment data.
                </p>
              ) : (
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={charts.weeklyAppointmentStats}>
                      <XAxis
                        dataKey="day"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 0,
                          border: "1px solid hsl(var(--border))",
                          background: "hsl(var(--background))",
                        }}
                      />
                      <Bar
                        dataKey="total"
                        fill="var(--chart-1)"
                        radius={[2, 2, 0, 0]}
                        name="Total"
                      />
                      <Bar
                        dataKey="completed"
                        fill="var(--viz-status-good)"
                        radius={[2, 2, 0, 0]}
                        name="Completed"
                      />
                      <Bar
                        dataKey="cancelled"
                        fill="var(--destructive)"
                        radius={[2, 2, 0, 0]}
                        name="Cancelled"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                  <Activity className="size-4 text-primary" />
                  OPD overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-40 w-full" />
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      {opdMetric({
                        label: "Today's OPD",
                        value: stats?.opdTotal ?? 0,
                      })}
                      {opdMetric({
                        label: "Completed",
                        value: stats?.opdCompleted ?? 0,
                        valueClass: "text-green-600",
                      })}
                      {opdMetric({
                        label: "Waiting",
                        value: stats?.opdWaiting ?? 0,
                        valueClass: "text-amber-600",
                      })}
                      {opdMetric({ label: "Avg wait", value: "≈15m" })}
                    </div>
                    {stats && stats.opdTotal ? (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                          <span>Completion rate</span>
                          <span>
                            {Math.round(
                              ((stats.opdCompleted ?? 0) / stats.opdTotal) * 100
                            )}
                            %
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-green-500"
                            style={{
                              width: `${
                                ((stats.opdCompleted ?? 0) / stats.opdTotal) * 100
                              }%
                              `,
                            }}
                          />
                        </div>
                      </div>
                    ) : null}
                  </div>
                )}
              </CardContent>
            </Card>

            <RevenueSection stats={stats} charts={charts} loading={chartsLoading} />
          </div>
        </div>
      </TabsContent>

      <TabsContent value="operations" className="mt-4">
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                  <Stethoscope className="size-4 text-primary" />
                  Doctor availability
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {loading ? (
                  <Skeleton className="h-48 w-full" />
                ) : !stats?.doctorAvailability?.length ? (
                  <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                    No doctor data.
                  </p>
                ) : (
                  <div className="divide-y">
                    {stats.doctorAvailability.slice(0, 6).map((doc) => (
                      <div
                        key={doc.doctorId}
                        className="flex items-center justify-between gap-3 px-4 py-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-sm">{doc.name}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {doc.appointmentCount} appointments today
                          </p>
                        </div>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px]",
                            doc.available
                              ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-400 dark:border-green-800"
                              : "bg-muted text-muted-foreground border-border dark:bg-muted dark:text-muted-foreground"
                          )}
                        >
                          {doc.available ? "Available" : "Busy"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                  <Pill className="size-4 text-primary" />
                  Low stock medicines
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-20 w-full" />
                ) : (stats?.lowStockMedicines ?? 0) === 0 ? (
                  <div className="flex items-center gap-2 rounded-none border border-green-200 bg-green-50 p-2.5 text-sm text-green-700">
                    <Checkmark className="size-4" />
                    All medicines adequately stocked.
                  </div>
                ) : (
                  <div className="flex items-center gap-2 rounded-none border border-amber-200 bg-amber-50 p-2.5 text-sm text-amber-700">
                    <AlertTriangle className="size-4" />
                    {stats?.lowStockMedicines ?? 0} medicines need restocking.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Users className="size-4 text-primary" />
                Recent patients
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <Skeleton className="h-40 w-full" />
              ) : !(stats?.recentPatients ?? charts?.recentPatients)?.length ? (
                <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                  No recent patients.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50 text-left text-[11px] font-medium text-muted-foreground">
                        <th className="px-4 py-2">ID</th>
                        <th className="px-4 py-2">Name</th>
                        <th className="px-4 py-2">Age</th>
                        <th className="px-4 py-2">Gender</th>
                        <th className="px-4 py-2">Blood</th>
                        <th className="px-4 py-2">Registered</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {(stats?.recentPatients ?? charts?.recentPatients ?? [])
                        .slice(0, 5)
                        .map((p) => (
                          <tr key={p.id} className="hover:bg-muted/50">
                            <td className="px-4 py-2 text-[11px] font-mono text-muted-foreground">
                              {p.patientCode}
                            </td>
                            <td className="px-4 py-2 font-medium">
                              {p.firstName} {p.lastName}
                            </td>
                            <td className="px-4 py-2 text-muted-foreground">
                              {calculateAge(p.dateOfBirth)}
                            </td>
                            <td className="px-4 py-2 text-muted-foreground">
                              {p.gender ?? "—"}
                            </td>
                            <td className="px-4 py-2">
                              {p.bloodGroup ? (
                                <Badge variant="outline" className="text-[10px]">
                                  {p.bloodGroup}
                                </Badge>
                              ) : (
                                "—"
                              )}
                            </td>
                            <td className="px-4 py-2 text-[11px] text-muted-foreground">
                              {timeAgo(p.createdAt)}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Receipt className="size-4 text-primary" />
                Quick actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {quickActions.map((action) => (
                  <Link
                    key={action.to}
                    to={action.to}
                    className="flex flex-col items-center gap-1.5 rounded-none border p-3 text-center transition-colors hover:bg-muted/50"
                  >
                    <div
                      className={cn(
                        "flex size-8 items-center justify-center rounded-full",
                        action.color
                      )}
                    >
                      <action.icon className="size-4" />
                    </div>
                    <span className="text-[11px] font-medium">{action.label}</span>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      <TabsContent value="system" className="mt-4">
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Building2 className="size-4 text-primary" />
                Clinic overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-40 w-full" />
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {clinicMetrics.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center gap-2.5 rounded-none border p-2.5"
                    >
                      <div className="flex size-8 items-center justify-center rounded-full bg-muted">
                        <item.icon className="size-3.5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-[11px] text-muted-foreground">{item.label}</p>
                        <p className="text-base font-semibold tabular-nums">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Activity className="size-4 text-primary" />
                Recent activity
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {chartsLoading ? (
                <Skeleton className="h-40 w-full" />
              ) : !charts?.recentActivity?.length ? (
                <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                  No recent activity.
                </p>
              ) : (
                <div className="divide-y">
                  {charts.recentActivity.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-2.5 px-4 py-2.5"
                    >
                      <div
                        className={cn(
                          "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full",
                          item.type === "appointment"
                            ? "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400"
                            : item.type === "billing"
                            ? "bg-green-50 text-green-600 dark:bg-green-950/40 dark:text-green-400"
                            : "bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400"
                        )}
                      >
                        {item.type === "appointment" ? (
                          <CalendarClock className="size-3" />
                        ) : item.type === "billing" ? (
                          <Receipt className="size-3" />
                        ) : (
                          <FileText className="size-3" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm">{item.description}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {timeAgo(item.timestamp)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </TabsContent>
    </Tabs>
  );
}

/* ─── Sub-components ────────────────────────────────────────────────────────── */

function opdMetric({
  label,
  value,
  valueClass,
}: {
  label: string;
  value: string | number;
  valueClass?: string;
}) {
  return (
    <div className="rounded-none border p-3">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className={cn("text-lg font-semibold", valueClass ?? "")}>{value}</p>
    </div>
  );
}

function RevenueSection({
  stats,
  charts,
  loading,
}: {
  stats?: DashboardStats;
  charts?: DashboardCharts;
  loading?: boolean;
}) {
  const [period, setPeriod] = React.useState<"today" | "week" | "month">("today");
  const filtered = React.useMemo(() => {
    if (!charts?.revenueTrend) return [];
    if (period === "today") return charts.revenueTrend.slice(-1);
    if (period === "week") return charts.revenueTrend.slice(-7);
    return charts.revenueTrend;
  }, [charts?.revenueTrend, period]);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <DollarSign className="size-4 text-primary" />
            Revenue overview
          </CardTitle>
          <div className="flex items-center gap-0.5 rounded-none border p-0.5">
            {(["today", "week", "month"] as const).map((p) => (
              <button
                key={p}
                type="button"
                className={cn(
                  "rounded-none px-2 py-0.5 text-[11px] font-medium transition-colors",
                  period === p
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                )}
                onClick={() => setPeriod(p)}
              >
                {p === "today" ? "Today" : p === "week" ? "Week" : "Month"}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-36 w-full" />
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] text-muted-foreground">Today's revenue</p>
                <p className="text-lg font-semibold">
                  {currency(stats?.todayRevenue ?? 0)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground">Outstanding</p>
                <p className="text-lg font-semibold text-amber-600">
                  {currency(stats?.outstandingAmount ?? 0)}
                </p>
              </div>
            </div>
            {filtered.length > 0 && (
              <div className="h-36">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={filtered}>
                    <XAxis
                      dataKey="date"
                      fontSize={10}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => v.slice(5)}
                    />
                    <YAxis fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 0,
                        border: "1px solid hsl(var(--border))",
                        background: "hsl(var(--background))",
                      }}
                      formatter={(value: unknown) => [
                        `₹${Number(value).toLocaleString("en-IN")}`,
                        "Revenue",
                      ]}
                    />
                    <Bar
                      dataKey="revenue"
                      fill="var(--chart-1)"
                      radius={[2, 2, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Checkmark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function AlertTriangle({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

const quickActions: {
  label: string;
  to: string;
  icon: React.ElementType;
  color: string;
}[] = [
  {
    label: "Register patient",
    to: "/patients",
    icon: Users,
    color: "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400",
  },
  {
    label: "Book appointment",
    to: "/appointments/new",
    icon: ClipboardList,
    color: "bg-green-50 text-green-600 dark:bg-green-950/40 dark:text-green-400",
  },
  {
    label: "View doctors",
    to: "/doctors",
    icon: Stethoscope,
    color: "bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400",
  },
  {
    label: "Prescriptions",
    to: "/prescriptions",
    icon: FileText,
    color: "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400",
  },
  {
    label: "Medicine catalog",
    to: "/medicine-catalog",
    icon: Pill,
    color: "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400",
  },
  {
    label: "Billing",
    to: "/billing",
    icon: Receipt,
    color: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400",
  },
];

const clinicMetrics: {
  label: string;
  value: number;
  icon: React.ElementType;
}[] = [
  {
    label: "Total doctors",
    value: 0,
    icon: Stethoscope,
  },
  {
    label: "Total staff",
    value: 0,
    icon: Users,
  },
  {
    label: "Departments",
    value: 0,
    icon: Building2,
  },
  {
    label: "Active users",
    value: 0,
    icon: Shield,
  },
  {
    label: "Patients",
    value: 0,
    icon: Users,
  },
  {
    label: "Medicines",
    value: 0,
    icon: Pill,
  },
];
