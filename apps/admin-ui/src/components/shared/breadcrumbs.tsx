import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronRightIcon } from "lucide-react";

type CrumbPath = "/dashboard" | "/users" | "/roles" | "/permissions" | "/documents" | "/storage" | "/settings";

interface Crumb {
  label: string;
  to?: CrumbPath;
}

const SECTION_LABELS: Record<string, string> = {
  users: "Users",
  roles: "Roles",
  permissions: "Permissions",
  documents: "Documents",
  storage: "Storage",
  settings: "Settings",
};

const LEAF_LABELS: Record<string, string> = {
  create: "Create",
  edit: "Edit",
  upload: "Upload",
  usage: "Usage",
  security: "Security",
  profile: "Profile",
  forbidden: "Access denied",
};

function buildCrumbs(pathname: string): Crumb[] {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return [{ label: "Dashboard" }];
  const first = segments[0] ?? "";
  if (first === "dashboard") return [{ label: "Dashboard" }];
  const crumbs: Crumb[] = [{ label: "Control plane", to: "/dashboard" }];
  if (first === "forbidden") return [...crumbs, { label: "Access denied" }];
  const section = SECTION_LABELS[first];
  if (!section) return [...crumbs, { label: "Page" }];

  const sectionPath = `/${first}` as CrumbPath;
  crumbs.push({ label: section, to: sectionPath });

  const second = segments[1];
  if (!second) return crumbs;

  if (second === "create") {
    crumbs.push({ label: "Create" });
    return crumbs;
  }
  if (second === "upload") {
    crumbs.push({ label: "Upload" });
    return crumbs;
  }
  if (second === "usage") {
    crumbs.push({ label: "Usage" });
    return crumbs;
  }
  if (first === "settings") {
    crumbs.push({ label: LEAF_LABELS[second] ?? "Settings" });
    return crumbs;
  }
  if (first === "users") {
    crumbs.push({ label: "User details" });
    if (segments[2] === "edit") crumbs.push({ label: "Edit" });
    return crumbs;
  }
  if (first === "documents") {
    crumbs.push({ label: "Document details" });
    return crumbs;
  }
  if (first === "roles") {
    crumbs.push({ label: "Role details" });
    return crumbs;
  }

  crumbs.push({ label: LEAF_LABELS[second] ?? "Details" });
  return crumbs;
}

export function Breadcrumbs() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const crumbs = buildCrumbs(pathname);

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-1.5 text-[0.75rem]">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <li key={`${crumb.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
              {index > 0 ? (
                <ChevronRightIcon className="size-3 shrink-0 text-muted-foreground/50" />
              ) : null}
              {crumb.to && !isLast ? (
                <Link
                  to={crumb.to}
                  className="truncate text-muted-foreground transition-colors hover:text-foreground"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={isLast ? "truncate font-medium text-foreground" : "truncate text-muted-foreground"}
                >
                  {crumb.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
