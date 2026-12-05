import type { ActivityItem, ActivityKind } from "@/features/dashboard/types";
import type { DocumentItem } from "@/features/documents/types";
import type { Role } from "@/features/roles/types";
import type { StorageSnapshot } from "@/features/storage/types";
import type { AdminUser } from "@/features/users/types";
import { seedActivity } from "./seed-activity";
import { seedDocuments } from "./seed-documents";
import { seedRoles } from "./seed-roles";
import { seedStorage } from "./seed-storage";
import { seedUsers } from "./seed-users";

interface MockDatabase {
  users: AdminUser[];
  documents: DocumentItem[];
  roles: Role[];
  activity: ActivityItem[];
  storage: StorageSnapshot;
}

function cloneSeed(): MockDatabase {
  return {
    users: structuredClone(seedUsers),
    documents: structuredClone(seedDocuments),
    roles: structuredClone(seedRoles),
    activity: structuredClone(seedActivity),
    storage: structuredClone(seedStorage),
  };
}

export const db: MockDatabase = cloneSeed();

export function resetMockDatabase() {
  const next = cloneSeed();
  db.users = next.users;
  db.documents = next.documents;
  db.roles = next.roles;
  db.activity = next.activity;
  db.storage = next.storage;
}

export function delay(min = 220, max = 480): Promise<void> {
  const duration = Math.round(min + Math.random() * (max - min));
  return new Promise((resolve) => {
    globalThis.setTimeout(resolve, duration);
  });
}

export function roleMemberCount(roleId: string): number {
  return db.users.filter((user) => user.roleId === roleId).length;
}

export function roleNameFor(roleId: string): string {
  return db.roles.find((role) => role.id === roleId)?.name ?? "Member";
}

export function nextId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function recordActivity(input: {
  actor: string;
  action: string;
  target: string;
  kind: ActivityKind;
}) {
  db.activity.unshift({
    id: nextId("act"),
    occurredAt: new Date().toISOString(),
    ...input,
  });
  db.activity = db.activity.slice(0, 40);
}

export function paginate<T>(
  items: T[],
  page: number,
  pageSize: number,
): { items: T[]; total: number; page: number; pageSize: number; pageCount: number } {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), pageCount);
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    pageCount,
  };
}
