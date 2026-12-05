import * as React from "react";
import {
  BellIcon,
  FilesIcon,
  Settings2Icon,
  ShieldCheckIcon,
  UserRoundPlusIcon,
  HardDriveIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { seedActivity } from "@/mocks/seed-activity";
import { formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const ICONS = {
  user: UserRoundPlusIcon,
  role: ShieldCheckIcon,
  document: FilesIcon,
  settings: Settings2Icon,
  security: ShieldCheckIcon,
  storage: HardDriveIcon,
};

export function Notifications() {
  const [open, setOpen] = React.useState(false);
  const [read, setRead] = React.useState(false);
  const items = seedActivity.slice(0, 4);
  const unread = read ? 0 : 3;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="relative"
          aria-label={
            unread > 0 ? `Notifications, ${unread} unread` : "Notifications"
          }
        >
          <BellIcon />
          {unread > 0 ? (
            <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-accent-strong ring-2 ring-background" />
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[21rem] overflow-hidden p-0" align="end">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <p className="text-xs font-semibold">Notifications</p>
            <p className="mt-0.5 text-[0.625rem] text-muted-foreground">Demo workspace activity</p>
          </div>
          {unread > 0 ? (
            <button
              type="button"
              onClick={() => setRead(true)}
              className="text-[0.6875rem] font-medium text-accent-strong hover:underline"
            >
              Mark read
            </button>
          ) : (
            <span className="text-[0.6875rem] text-muted-foreground">All read</span>
          )}
        </div>
        <ul className="divide-y divide-border">
          {items.map((item, index) => {
            const Icon = ICONS[item.kind];
            const isUnread = !read && index < 3;
            return (
              <li key={item.id} className="flex gap-3 px-4 py-3 transition-colors hover:bg-muted/40">
                <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md border border-border bg-muted/50 text-muted-foreground">
                  <Icon className="size-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[0.75rem] leading-relaxed text-foreground">
                    <span className="font-medium">{item.actor}</span>{" "}
                    <span className="text-muted-foreground">{item.action}</span>{" "}
                    <span className="font-medium">{item.target}</span>
                  </p>
                  <p className="mt-0.5 text-[0.625rem] text-muted-foreground">
                    {formatRelativeTime(item.occurredAt)}
                  </p>
                </div>
                <span
                  className={cn(
                    "mt-1.5 size-1.5 shrink-0 rounded-full",
                    isUnread ? "bg-accent-strong" : "bg-transparent",
                  )}
                  aria-hidden
                />
              </li>
            );
          })}
        </ul>
        <div className="border-t border-border bg-muted/30 px-4 py-2.5">
          <p className="text-[0.625rem] text-muted-foreground">
            Notification delivery requires a backend event stream.
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
}
