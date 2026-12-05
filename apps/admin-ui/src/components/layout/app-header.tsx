import { MenuIcon, SearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Notifications } from "./notifications";
import { UserMenu } from "./user-menu";

export function AppHeader({ onOpenMobileNav }: { onOpenMobileNav: () => void }) {
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center border-b border-border bg-background/85 backdrop-blur-md">
      <div className="page-container flex h-full items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          className="lg:hidden"
          onClick={onOpenMobileNav}
          aria-label="Open navigation"
        >
          <MenuIcon />
        </Button>

        <div className="min-w-0 flex-1">
          <Breadcrumbs />
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("admin:command-menu"))}
            className="mr-1 hidden h-8 items-center gap-2 rounded-lg border border-border bg-card px-2.5 text-[0.75rem] text-muted-foreground shadow-card transition-colors hover:border-foreground/20 hover:text-foreground sm:flex"
            aria-label="Search and commands"
          >
            <SearchIcon className="size-3.5" />
            <span>Search</span>
            <kbd className="ml-2 rounded border border-border bg-muted px-1 py-0.5 font-sans text-[0.5625rem] font-medium text-muted-foreground">
              ⌘K
            </kbd>
          </button>
          <Button
            variant="ghost"
            size="icon-sm"
            className="sm:hidden"
            onClick={() => window.dispatchEvent(new Event("admin:command-menu"))}
            aria-label="Search"
          >
            <SearchIcon />
          </Button>
          <Notifications />
          <ThemeToggle />
          <span className="mx-1 hidden h-5 w-px bg-border sm:block" />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
