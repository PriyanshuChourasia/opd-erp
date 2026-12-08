import {
  FolderOpenIcon,
  HardDriveIcon,
  KeyRoundIcon,
  LayoutDashboardIcon,
  ShieldCheckIcon,
  TagsIcon,
  UserRoundIcon,
  UsersRoundIcon,
  type LucideIcon,
} from "lucide-react";

export type NavPath =
  | "/dashboard"
  | "/documents"
  | "/documents/categories"
  | "/documents/storage"
  | "/users"
  | "/roles"
  | "/permissions"
  | "/account";

export interface NavItem {
  title: string;
  to: NavPath;
  icon: LucideIcon;
  permission?: string;
  match?: NavPath[];
  /** Highlight only on an exact path (used for section index routes). */
  exact?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Overview",
    items: [{ title: "Dashboard", to: "/dashboard", icon: LayoutDashboardIcon, exact: true }],
  },
  {
    label: "Documents",
    items: [
      {
        title: "Library",
        to: "/documents",
        icon: FolderOpenIcon,
        permission: "documents.view",
        exact: true,
      },
      {
        title: "Categories",
        to: "/documents/categories",
        icon: TagsIcon,
        permission: "documents.view",
      },
      {
        title: "Storage",
        to: "/documents/storage",
        icon: HardDriveIcon,
        permission: "documents.manage_storage",
      },
    ],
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
  if (item.exact) return pathname === item.to;

  const paths = [item.to, ...(item.match ?? [])];
  return paths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}
