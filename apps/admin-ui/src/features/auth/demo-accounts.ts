import type { AuthUser } from "./types";

export interface DemoAccount extends AuthUser {
  description: string;
  accent: "indigo" | "teal";
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: "usr_demo_admin",
    name: "Maya Chen",
    email: "admin@acme.test",
    title: "Platform administrator",
    roleId: "role_admin",
    roleName: "Administrator",
    permissions: ["*"],
    description: "Full access to users, roles, documents, storage and settings.",
    accent: "indigo",
  },
  {
    id: "usr_demo_auditor",
    name: "Noah Williams",
    email: "auditor@acme.test",
    title: "Compliance auditor",
    roleId: "role_auditor",
    roleName: "Auditor",
    permissions: ["users.read", "roles.read", "documents.read", "audit.read"],
    description: "Read-only access. Storage and account changes are unavailable.",
    accent: "teal",
  },
];

export const DEMO_PASSWORD = "demo-password";
