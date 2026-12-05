import {
  FilesIcon,
  HardDriveIcon,
  KeyRoundIcon,
  LayoutDashboardIcon,
  Settings2Icon,
  ShieldCheckIcon,
  UsersRoundIcon,
  type LucideIcon,
} from "lucide-react";

import type { Permission } from "@/lib/permissions";

export type NavPath =
  | "/dashboard"
  | "/users"
  | "/roles"
  | "/permissions"
  | "/documents"
  | "/storage"
  | "/settings";

export interface NavItem {
  title: string;
  to: NavPath;
  icon: LucideIcon;
  permission?: Permission;
  match?: NavPath[];
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Overview",
    items: [{ title: "Dashboard", to: "/dashboard", icon: LayoutDashboardIcon }],
  },
  {
    label: "Access",
    items: [
      { title: "Users", to: "/users", icon: UsersRoundIcon, permission: "users.read" },
      { title: "Roles", to: "/roles", icon: ShieldCheckIcon, permission: "roles.read" },
      { title: "Permissions", to: "/permissions", icon: KeyRoundIcon, permission: "roles.read" },
    ],
  },
  {
    label: "Content",
    items: [
      {
        title: "Documents",
        to: "/documents",
        icon: FilesIcon,
        permission: "documents.read",
      },
      {
        title: "Storage",
        to: "/storage",
        icon: HardDriveIcon,
        permission: "storage.read",
      },
    ],
  },
  {
    label: "System",
    items: [{ title: "Settings", to: "/settings", icon: Settings2Icon }],
  },
];

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

export function isNavActive(pathname: string, item: NavItem): boolean {
  const paths = [item.to, ...(item.match ?? [])];
  return paths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}
