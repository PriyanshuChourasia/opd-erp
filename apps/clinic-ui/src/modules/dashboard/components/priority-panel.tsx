import * as React from "react";
import { Link } from "@tanstack/react-router";
import {
  Stethoscope,
  CheckCircle,
  Clock,
  XCircle,
  UserCheck,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusChip } from "@/components/status-chip";
import { cn, truncate } from "@/lib/utils";
import { Check, ClipboardList, ListOrdered } from "lucide-react";

/* ── Generic compact live list ────────────────────────────────────────────── */

export interface LiveRow {
  id: string;
  title: string;
  secondary?: string;
  time?: string;
  status?: string;
  meta?: React.ReactNode;
}

interface LiveListProps {
  title: string;
  icon: React.ElementType;
  learnMoreTo: string;
  rows: LiveRow[];
  loading?: boolean;
  emptyMessage?: string;
  accentFirstRow?: boolean;
  className?: string;
}

export function LiveList({
  title,
  icon: Icon,
  learnMoreTo,
  rows,
  loading = false,
  emptyMessage = "No items.",
  accentFirstRow = false,
  className,
}: LiveListProps) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="flex-row items-center justify-between border-b px-4 py-3">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Icon className="size-4 text-primary" />
          {title}
        </CardTitle>
        <Link
          to={learnMoreTo}
          className="text-[11px] font-medium text-primary hover:underline"
        >
          View all
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-3"
              >
                <div className="h-4 w-16 animate-pulse rounded bg-muted" />
                <div className="h-4 flex-1 animate-pulse rounded bg-muted" />
                <div className="h-4 w-20 animate-pulse rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <Icon className="size-6 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">{emptyMessage}</p>
          </div>
        ) : (
          <div className="divide-y">
            {rows.map((row, idx) => (
              <Link
                key={row.id}
                to={learnMoreTo}
                className={cn(
                  "flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-muted/50",
                  accentFirstRow && idx === 0 && "bg-primary/5"
                )}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-sm">{row.title}</p>
                  {row.secondary && (
                    <p className="mt-0.5 text-xs text-muted-foreground flex items-center gap-1">
                      <Stethoscope className="size-3" />
                      {row.secondary}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {row.time && (
                    <span className="text-xs text-muted-foreground">{row.time}</span>
                  )}
                  {row.status && <StatusChip status={row.status} />}
                  {row.meta}
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Queue-first priority panel (receptionist-shaped) ─────────────────────── */

export interface QueueRow {
  id: string;
  tokenNumber?: number | null;
  patientTitle: string;
  doctorSecondary: string;
  ageSecondary?: string;
  status: string;
  waitTime: string;
  meta?: React.ReactNode;
}

interface QueuePanelProps {
  rows: QueueRow[];
  loading?: boolean;
  className?: string;
}

export function QueuePanel({ rows, loading = false, className }: QueuePanelProps) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="flex-row items-center justify-between border-b px-4 py-3">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <ListOrdered className="size-4 text-primary" />
          Current queue
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-3"
              >
                <div className="h-4 w-16 animate-pulse rounded bg-muted" />
                <div className="h-4 flex-1 animate-pulse rounded bg-muted" />
                <div className="h-4 w-20 animate-pulse rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <ListOrdered className="size-6 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">No patients in queue.</p>
          </div>
        ) : (
          <div className="divide-y">
            {rows.map((row, idx) => (
              <div
                key={row.id}
                className={cn(
                  "flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-muted/50",
                  idx === 0 && "bg-primary/5"
                )}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {row.tokenNumber != null && (
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold font-mono",
                        idx === 0
                          ? "bg-primary text-primary-foreground"
                          : "bg-primary/10 text-primary"
                      )}
                    >
                      {row.tokenNumber}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-medium text-sm">{row.patientTitle}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground flex items-center gap-1">
                      <Stethoscope className="size-3" />
                      {row.doctorSecondary}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {row.ageSecondary && (
                    <span className="text-[11px] text-muted-foreground">
                      {row.ageSecondary}
                    </span>
                  )}
                  <StatusChip status={row.status} />
                  <span className="text-[11px] text-muted-foreground w-12 text-right tabular-nums">
                    {row.waitTime}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Doctor active patient panel ───────────────────────────────────────────── */

export interface DoctorPatientPanelProps {
  open: boolean;
  patient: {
    tokenNumber?: number | null;
    name: string;
    contactNo?: string | null;
    specialization?: string | null;
    status: string;
  } | null;
  waitingCount?: number;
  inProgressCount?: number;
  className?: string;
}

export function DoctorPatientPanel({
  open,
  patient,
  waitingCount = 0,
  inProgressCount = 0,
  className,
}: DoctorPatientPanelProps) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="flex-row items-center justify-between border-b px-4 py-3">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <ClipboardList className="size-4 text-primary" />
          Current patient
        </CardTitle>
        <span className="text-[11px] text-muted-foreground">
          {waitingCount} waiting · {inProgressCount} in progress
        </span>
      </CardHeader>
      <CardContent className="p-4">
        {!open || !patient ? (
          <div className="flex flex-col items-center gap-2 py-6 text-center">
            <ClipboardList className="size-6 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">No patient selected.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold font-mono",
                  patient.status === "IN_PROGRESS"
                    ? "bg-primary text-primary-foreground"
                    : "bg-primary/10 text-primary"
                )}
              >
                {patient.tokenNumber}
              </span>
              <div>
                <p className="text-sm font-medium">{patient.name}</p>
                <p className="text-xs text-muted-foreground">
                  {patient.contactNo}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                {patient.specialization ? (
                  <>
                    <Stethoscope className="size-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">{patient.specialization}</span>
                  </>
                ) : null}
              </div>
              <StatusChip status={patient.status} />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

