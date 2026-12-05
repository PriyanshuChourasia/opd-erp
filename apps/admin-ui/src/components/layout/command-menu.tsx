import * as React from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowRightIcon,
  FileUpIcon,
  MoonIcon,
  SearchIcon,
  ShieldPlusIcon,
  SunIcon,
  UserPlusIcon,
  type LucideIcon,
} from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { NAV_GROUPS } from "@/config/navigation";
import { useAuthSession } from "@/features/auth/auth-store";
import { hasPermission, type Permission } from "@/lib/permissions";
import { useTheme } from "@/app/theme-provider";
import { cn } from "@/lib/utils";

type CommandPath =
  | "/dashboard"
  | "/users"
  | "/users/create"
  | "/roles"
  | "/roles/create"
  | "/permissions"
  | "/documents"
  | "/documents/upload"
  | "/storage"
  | "/settings";

interface CommandItem {
  id: string;
  label: string;
  hint?: string;
  group: "Navigate" | "Actions";
  icon: LucideIcon;
  to?: CommandPath;
  permission?: Permission;
  action?: () => void;
}

export function CommandMenu() {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState(0);
  const navigate = useNavigate();
  const session = useAuthSession();
  const { resolvedTheme, setTheme } = useTheme();
  const permissions = session?.user.permissions;

  const items = React.useMemo<CommandItem[]>(() => {
    const navigationItems: CommandItem[] = NAV_GROUPS.flatMap((group) =>
      group.items.map((item) => ({
        id: item.to,
        label: item.title,
        hint: group.label,
        group: "Navigate" as const,
        icon: item.icon,
        to: item.to,
        permission: item.permission,
      })),
    );

    const actionItems: CommandItem[] = [
      {
        id: "action-new-user",
        label: "Invite a user",
        hint: "Empty form",
        group: "Actions",
        icon: UserPlusIcon,
        to: "/users/create",
        permission: "users.write",
      },
      {
        id: "action-new-role",
        label: "Create a role",
        hint: "Permission policy",
        group: "Actions",
        icon: ShieldPlusIcon,
        to: "/roles/create",
        permission: "roles.manage",
      },
      {
        id: "action-upload",
        label: "Upload a document",
        hint: "Demo upload",
        group: "Actions",
        icon: FileUpIcon,
        to: "/documents/upload",
        permission: "documents.upload",
      },
      {
        id: "action-theme",
        label: resolvedTheme === "dark" ? "Switch to light theme" : "Switch to dark theme",
        hint: "Appearance",
        group: "Actions",
        icon: resolvedTheme === "dark" ? SunIcon : MoonIcon,
        action: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
      },
    ];

    return [...navigationItems, ...actionItems].filter(
      (item) => !item.permission || hasPermission(permissions, item.permission),
    );
  }, [permissions, resolvedTheme, setTheme]);

  const filtered = React.useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(normalized) ||
        item.hint?.toLowerCase().includes(normalized),
    );
  }, [items, query]);

  React.useEffect(() => {
    const openMenu = () => setOpen(true);
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("admin:command-menu", openMenu);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("admin:command-menu", openMenu);
    };
  }, []);

  React.useEffect(() => {
    if (!open) return;
    setQuery("");
    setSelected(0);
  }, [open]);

  React.useEffect(() => {
    setSelected(0);
  }, [query]);

  React.useEffect(() => {
    const element = document.getElementById(`command-item-${selected}`);
    element?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  function execute(item: CommandItem | undefined) {
    if (!item) return;
    setOpen(false);
    if (item.to) void navigate({ to: item.to });
    item.action?.();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelected((current) => (current + 1) % Math.max(filtered.length, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelected((current) => (current - 1 + filtered.length) % Math.max(filtered.length, 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      execute(filtered[selected]);
    }
  }

  let lastGroup = "";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-xl gap-0 overflow-hidden p-0" showClose={false}>
        <DialogTitle className="sr-only">Search and commands</DialogTitle>
        <DialogDescription className="sr-only">
          Search navigation, open a section, or run an administrative action.
        </DialogDescription>
        <div className="flex items-center gap-3 border-b border-border px-4">
          <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search pages and actions…"
            aria-label="Search pages and actions"
            className="h-13 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
          />
          <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-sans text-[0.625rem] text-muted-foreground">
            ESC
          </kbd>
        </div>

        <div className="max-h-[22rem] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-xs font-medium">No matches</p>
              <p className="mt-1 text-[0.6875rem] text-muted-foreground">
                Try a page name or an action.
              </p>
            </div>
          ) : (
            <div role="listbox" aria-label="Commands">
              {filtered.map((item, index) => {
                const Icon = item.icon;
                const showGroup = item.group !== lastGroup;
                lastGroup = item.group;
                return (
                  <React.Fragment key={item.id}>
                    {showGroup ? (
                      <p className="px-2.5 pt-2 pb-1 text-[0.5625rem] font-semibold tracking-[0.1em] text-muted-foreground/70 uppercase">
                        {item.group}
                      </p>
                    ) : null}
                    <button
                      type="button"
                      id={`command-item-${index}`}
                      role="option"
                      aria-selected={index === selected}
                      onMouseMove={() => setSelected(index)}
                      onClick={() => execute(item)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left transition-colors",
                        index === selected ? "bg-muted" : "hover:bg-muted/60",
                      )}
                    >
                      <span className="grid size-7 shrink-0 place-items-center rounded-md border border-border bg-card text-muted-foreground">
                        <Icon className="size-3.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[0.8125rem] font-medium">
                          {item.label}
                        </span>
                        {item.hint ? (
                          <span className="block truncate text-[0.625rem] text-muted-foreground">
                            {item.hint}
                          </span>
                        ) : null}
                      </span>
                      <ArrowRightIcon className="size-3 text-muted-foreground/50" />
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-muted/30 px-4 py-2.5">
          <span className="text-[0.625rem] text-muted-foreground">
            Actions respect your current permissions.
          </span>
          <span className="flex items-center gap-2 text-[0.625rem] text-muted-foreground">
            <kbd className="rounded border border-border bg-card px-1 py-0.5">↑↓</kbd>
            navigate
            <kbd className="rounded border border-border bg-card px-1 py-0.5">↵</kbd>
            open
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
