import type { AdminUser, UserStatus } from "@/features/users/types";
import { ROLE_NAMES } from "./seed-roles";

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();

interface SeedUserInput {
  n: number;
  name: string;
  email: string;
  title: string;
  roleId: string;
  status: UserStatus;
  createdDaysAgo: number;
  activeHoursAgo: number | null;
}

const users: SeedUserInput[] = [
  { n: 1, name: "Maya Chen", email: "admin@acme.test", title: "Platform administrator", roleId: "role_admin", status: "active", createdDaysAgo: 420, activeHoursAgo: 0.5 },
  { n: 2, name: "Noah Williams", email: "auditor@acme.test", title: "Compliance auditor", roleId: "role_auditor", status: "active", createdDaysAgo: 300, activeHoursAgo: 6 },
  { n: 3, name: "Elena Rossi", email: "elena.rossi@acme.test", title: "Operations manager", roleId: "role_ops", status: "active", createdDaysAgo: 280, activeHoursAgo: 1 },
  { n: 4, name: "Marcus Johnson", email: "marcus.johnson@acme.test", title: "Support lead", roleId: "role_support", status: "active", createdDaysAgo: 250, activeHoursAgo: 2 },
  { n: 5, name: "Priya Shah", email: "priya.shah@acme.test", title: "Content strategist", roleId: "role_contributor", status: "active", createdDaysAgo: 240, activeHoursAgo: 3 },
  { n: 6, name: "Daniel Kim", email: "daniel.kim@acme.test", title: "Support specialist", roleId: "role_support", status: "active", createdDaysAgo: 220, activeHoursAgo: 5 },
  { n: 7, name: "Sofia Alvarez", email: "sofia.alvarez@acme.test", title: "Workspace operations", roleId: "role_ops", status: "active", createdDaysAgo: 210, activeHoursAgo: 8 },
  { n: 8, name: "Liam O'Brien", email: "liam.obrien@acme.test", title: "Customer support", roleId: "role_support", status: "invited", createdDaysAgo: 5, activeHoursAgo: null },
  { n: 9, name: "Aisha Rahman", email: "aisha.rahman@acme.test", title: "Risk auditor", roleId: "role_auditor", status: "active", createdDaysAgo: 200, activeHoursAgo: 26 },
  { n: 10, name: "Tom Becker", email: "tom.becker@acme.test", title: "Data analyst", roleId: "role_contributor", status: "suspended", createdDaysAgo: 190, activeHoursAgo: 240 },
  { n: 11, name: "Grace Liu", email: "grace.liu@acme.test", title: "Provisioning lead", roleId: "role_ops", status: "active", createdDaysAgo: 180, activeHoursAgo: 2 },
  { n: 12, name: "Omar Haddad", email: "omar.haddad@acme.test", title: "Support specialist", roleId: "role_support", status: "active", createdDaysAgo: 160, activeHoursAgo: 12 },
  { n: 13, name: "Ana Martins", email: "ana.martins@acme.test", title: "Internal auditor", roleId: "role_auditor", status: "active", createdDaysAgo: 150, activeHoursAgo: 30 },
  { n: 14, name: "Ben Carter", email: "ben.carter@acme.test", title: "Finance partner", roleId: "role_contributor", status: "active", createdDaysAgo: 140, activeHoursAgo: 4 },
  { n: 15, name: "Yuki Tanaka", email: "yuki.tanaka@acme.test", title: "Fulfilment operations", roleId: "role_ops", status: "active", createdDaysAgo: 130, activeHoursAgo: 1 },
  { n: 16, name: "Zara Ali", email: "zara.ali@acme.test", title: "Customer support", roleId: "role_support", status: "invited", createdDaysAgo: 3, activeHoursAgo: null },
  { n: 17, name: "Felix Weber", email: "felix.weber@acme.test", title: "Compliance analyst", roleId: "role_auditor", status: "active", createdDaysAgo: 120, activeHoursAgo: 20 },
  { n: 18, name: "Nina Petrova", email: "nina.petrova@acme.test", title: "Product designer", roleId: "role_contributor", status: "active", createdDaysAgo: 110, activeHoursAgo: 7 },
  { n: 19, name: "Carlos Mendes", email: "carlos.mendes@acme.test", title: "Operations associate", roleId: "role_ops", status: "active", createdDaysAgo: 100, activeHoursAgo: 9 },
  { n: 20, name: "Hana Sato", email: "hana.sato@acme.test", title: "Support specialist", roleId: "role_support", status: "active", createdDaysAgo: 90, activeHoursAgo: 15 },
  { n: 21, name: "Isaac Mensah", email: "isaac.mensah@acme.test", title: "Solutions engineer", roleId: "role_support", status: "active", createdDaysAgo: 80, activeHoursAgo: 3 },
  { n: 22, name: "Leila Haddad", email: "leila.haddad@acme.test", title: "People operations", roleId: "role_contributor", status: "active", createdDaysAgo: 70, activeHoursAgo: 28 },
  { n: 23, name: "Mateo Silva", email: "mateo.silva@acme.test", title: "Provisioning specialist", roleId: "role_ops", status: "active", createdDaysAgo: 60, activeHoursAgo: 4 },
  { n: 24, name: "Chloe Dubois", email: "chloe.dubois@acme.test", title: "Audit associate", roleId: "role_auditor", status: "active", createdDaysAgo: 50, activeHoursAgo: 50 },
  { n: 25, name: "Ravi Kapoor", email: "ravi.kapoor@acme.test", title: "Product engineer", roleId: "role_contributor", status: "invited", createdDaysAgo: 1, activeHoursAgo: null },
  { n: 26, name: "Sara Lindqvist", email: "sara.lindqvist@acme.test", title: "Support specialist", roleId: "role_support", status: "active", createdDaysAgo: 40, activeHoursAgo: 6 },
  { n: 27, name: "Jamal Brooks", email: "jamal.brooks@acme.test", title: "Legal counsel", roleId: "role_contributor", status: "suspended", createdDaysAgo: 35, activeHoursAgo: 400 },
  { n: 28, name: "Ines Costa", email: "ines.costa@acme.test", title: "Operations analyst", roleId: "role_ops", status: "active", createdDaysAgo: 20, activeHoursAgo: 0.25 },
];

export const seedUsers: AdminUser[] = users.map((user) => ({
  id: `usr_${String(user.n).padStart(3, "0")}`,
  name: user.name,
  email: user.email,
  title: user.title,
  roleId: user.roleId,
  roleName: ROLE_NAMES[user.roleId] ?? "Member",
  status: user.status,
  createdAt: daysAgo(user.createdDaysAgo),
  lastActiveAt: user.activeHoursAgo === null ? null : hoursAgo(user.activeHoursAgo),
}));
