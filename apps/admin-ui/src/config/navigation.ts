import {
  KeyRoundIcon,
  LayoutDashboardIcon,
  ShieldCheckIcon,
  UserRoundIcon,
  UsersRoundIcon,
  type LucideIcon,
} from "lucide-react";

export type NavPath = "/dashboard" | "/users" | "/roles" | "/permissions" | "/account";

export interface NavItem {
  title: string;
  to: NavPath;
  icon: LucideIcon;
  permission?: string;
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
    label: "Access control",
    items: [
      { title: "Users", to: "/users", icon: UsersRoundIcon, permission: "users.view" },
      { title: "Roles", to: "/roles", icon: ShieldCheckIcon, permission: "roles.view" },
      {
        title: "Permissions",
        to: "/permissions",
        icon: KeyRoundIcon,
        permission: "permissions.view",
      },
    ],
  },
  {
    label: "Account",
    items: [{ title: "My account", to: "/account", icon: UserRoundIcon }],
  },
];

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

export function isNavActive(pathname: string, item: NavItem): boolean {
  const paths = [item.to, ...(item.match ?? [])];
  return paths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}
