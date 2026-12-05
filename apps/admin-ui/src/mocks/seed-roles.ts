import type { Role } from "@/features/roles/types";

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

export const seedRoles: Role[] = [
  {
    id: "role_admin",
    name: "Administrator",
    description: "Unrestricted workspace administration, including access policy and settings.",
    permissions: ["*"],
    isSystem: true,
    memberCount: 0,
    createdAt: daysAgo(720),
    updatedAt: daysAgo(12),
  },
  {
    id: "role_ops",
    name: "Operations Lead",
    description: "Runs the workspace day to day: user lifecycle, documents and audit visibility.",
    permissions: [
      "users.read",
      "users.write",
      "documents.read",
      "documents.upload",
      "documents.manage",
      "storage.read",
      "audit.read",
    ],
    isSystem: false,
    memberCount: 0,
    createdAt: daysAgo(540),
    updatedAt: daysAgo(24),
  },
  {
    id: "role_support",
    name: "Support Specialist",
    description: "Helps customers and manages account details without access to policy.",
    permissions: ["users.read", "users.write", "documents.read", "documents.upload"],
    isSystem: false,
    memberCount: 0,
    createdAt: daysAgo(480),
    updatedAt: daysAgo(48),
  },
  {
    id: "role_auditor",
    name: "Auditor",
    description: "Read-only visibility across the directory, policy and document metadata.",
    permissions: ["users.read", "roles.read", "documents.read", "audit.read"],
    isSystem: false,
    memberCount: 0,
    createdAt: daysAgo(360),
    updatedAt: daysAgo(80),
  },
  {
    id: "role_contributor",
    name: "Contributor",
    description: "Can browse and upload documents, with no account administration.",
    permissions: ["documents.read", "documents.upload"],
    isSystem: false,
    memberCount: 0,
    createdAt: daysAgo(210),
    updatedAt: daysAgo(7),
  },
];

export const ROLE_NAMES: Record<string, string> = Object.fromEntries(
  seedRoles.map((role) => [role.id, role.name]),
);
