import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronsUpDownIcon, LogOutIcon, Settings2Icon, UserRoundIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthSession } from "@/features/auth/auth-store";
import { useLogout } from "@/features/auth/hooks";
import { UserAvatar } from "@/components/shared/user-avatar";

export function UserMenu() {
  const session = useAuthSession();
  const navigate = useNavigate();
  const logout = useLogout();
  if (!session) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-9 gap-2 px-1.5 sm:pr-2"
          aria-label="Open account menu"
        >
          <UserAvatar name={session.user.name} size="md" />
          <span className="hidden min-w-0 text-left md:block">
            <span className="block max-w-32 truncate text-[0.75rem] leading-4 font-medium">
              {session.user.name}
            </span>
            <span className="block max-w-32 truncate text-[0.625rem] leading-3 text-muted-foreground">
              {session.user.roleName}
            </span>
          </span>
          <ChevronsUpDownIcon className="hidden size-3 text-muted-foreground md:block" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-60" align="end">
        <DropdownMenuLabel className="normal-case tracking-normal">
          <span className="block text-[0.75rem] font-semibold text-foreground">
            {session.user.name}
          </span>
          <span className="mt-0.5 block truncate text-[0.6875rem] font-normal text-muted-foreground">
            {session.user.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/settings/profile">
            <UserRoundIcon /> Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/settings">
            <Settings2Icon /> Workspace settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={logout.isPending}
          onSelect={(event) => {
            event.preventDefault();
            logout.mutate(undefined, {
              onSettled: () => {
                toast.success("Signed out of the demo workspace");
                void navigate({ to: "/login" });
              },
            });
          }}
          className="text-destructive focus:text-destructive"
        >
          <LogOutIcon /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
