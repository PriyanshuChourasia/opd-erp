import * as React from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowRight,
  ChevronDown,
  Download,
  FileUp,
  HelpCircle,
  Menu,
  Phone,
  Search,
  UserRound,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "@/components/common/logo";
import {
  ACCOUNT_NAV,
  HELP_NAV,
  PRIMARY_NAV,
  SECONDARY_NAV,
  type NavItem,
} from "@/config/navigation";
import { env } from "@/config/env";
import { useBookingDialog } from "@/features/booking/booking-context";
import { cn } from "@/lib/utils";

const ACCOUNT_ICONS = [Download, FileUp, Search];

function NavLink({
  item,
  onNavigate,
  mobile = false,
}: {
  item: NavItem;
  onNavigate?: () => void;
  mobile?: boolean;
}) {
  return (
    <Link
      to={item.to}
      onClick={onNavigate}
      className={cn(
        "rounded-full text-[0.8125rem] font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/25",
        mobile
          ? "flex items-center justify-between px-4 py-3 text-[0.9375rem] hover:bg-brand-25"
          : "px-3 py-1.5 text-ink-soft hover:bg-brand-25 hover:text-primary",
      )}
      activeProps={{ className: "bg-brand-25 text-primary" }}
      activeOptions={{ exact: item.to === "/" }}
    >
      {item.label}
      {mobile ? <ArrowRight className="size-4 text-muted-foreground" aria-hidden /> : null}
    </Link>
  );
}

function AnnouncementBar() {
  const [visible, setVisible] = React.useState(true);
  if (!visible) return null;

  return (
    <div className="bg-brand-950 text-brand-100">
      <div className="shell flex h-9 items-center justify-between gap-4 text-[0.6875rem]">
        <p className="flex min-w-0 items-center gap-2">
          <span className="relative flex size-1.5 shrink-0">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint-400 opacity-70" />
            <span className="relative inline-flex size-1.5 rounded-full bg-mint-400" />
          </span>
          <span className="truncate">
            Home collection available daily
            <span className="hidden sm:inline">
              {" "}
              · Timings, prices and reviews on this site are sample data
            </span>
          </span>
        </p>
        <div className="flex shrink-0 items-center gap-4">
          <a
            href={`tel:${env.supportPhone.replace(/\s/g, "")}`}
            className="hidden items-center gap-1.5 transition-colors hover:text-white sm:flex"
          >
            <Phone className="size-3" aria-hidden />
            {env.supportPhone}
          </a>
          <Link to="/reports" className="hidden transition-colors hover:text-white md:inline">
            Track a sample
          </Link>
          <button
            type="button"
            onClick={() => setVisible(false)}
            aria-label="Dismiss announcement"
            className="grid size-5 place-items-center rounded-full text-brand-200 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="size-3" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}

function MobileNav({ onNavigate }: { onNavigate: () => void }) {
  const { openBooking } = useBookingDialog();

  return (
    <div className="flex flex-1 flex-col">
      <div className="border-b border-border px-5 py-4">
        <Logo />
      </div>
      <nav aria-label="Mobile navigation" className="flex flex-col gap-1 px-3 py-4">
        {PRIMARY_NAV.map((item) => (
          <NavLink key={item.to} item={item} mobile onNavigate={onNavigate} />
        ))}
        <div className="my-2 h-px bg-border" />
        {SECONDARY_NAV.map((item) => (
          <NavLink key={item.to} item={item} mobile onNavigate={onNavigate} />
        ))}
      </nav>
      <div className="mt-auto flex flex-col gap-3 border-t border-border p-5">
        <Button
          type="button"
          onClick={() => {
            onNavigate();
            openBooking();
          }}
        >
          Book a test
          <ArrowRight aria-hidden />
        </Button>
        <a
          href={`tel:${env.supportPhone.replace(/\s/g, "")}`}
          className="flex items-center justify-center gap-2 rounded-full border border-border py-3 text-sm font-semibold text-ink"
        >
          <Phone className="size-4 text-brand-500" aria-hidden />
          {env.supportPhone}
        </a>
        <p className="text-center text-[0.6875rem] text-muted-foreground">
          Sonoscan prototype · sample content
        </p>
      </div>
    </div>
  );
}

export function SiteHeader() {
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { openBooking } = useBookingDialog();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header className="relative z-40">
      <AnnouncementBar />

      <div
        className={cn(
          "sticky top-0 z-40 border-b bg-background/92 backdrop-blur-md transition-shadow",
          scrolled
            ? "border-border shadow-[0_14px_34px_-32px_rgba(4,34,42,0.6)]"
            : "border-border/70",
        )}
      >
        <div className="shell flex h-16 items-center justify-between gap-4">
          <Logo />

          <div className="flex items-center gap-1.5 sm:gap-2">
            <a
              href={`tel:${env.supportPhone.replace(/\s/g, "")}`}
              className="hidden items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-brand-25 hover:text-primary md:flex"
            >
              <Phone className="size-3.5 text-brand-500" aria-hidden />
              {env.supportPhone}
            </a>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
                  <UserRound aria-hidden />
                  My account
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Patient tools</DropdownMenuLabel>
                {ACCOUNT_NAV.map((item, index) => {
                  const Icon = ACCOUNT_ICONS[index] ?? Download;
                  return (
                    <DropdownMenuItem key={item.label} asChild>
                      <Link to={item.to}>
                        <Icon aria-hidden />
                        {item.label}
                      </Link>
                    </DropdownMenuItem>
                  );
                })}
                <DropdownMenuSeparator />
                <p className="px-3 py-2 text-[0.6875rem] leading-relaxed text-muted-foreground">
                  Sign-in is not part of this prototype.
                </p>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              type="button"
              size="sm"
              className="hidden sm:inline-flex"
              onClick={() => openBooking()}
            >
              Book a test
              <ArrowRight aria-hidden />
            </Button>

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Open menu"
                >
                  <Menu aria-hidden />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[min(22rem,90vw)]">
                <MobileNav onNavigate={() => setMobileOpen(false)} />
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <div className="hidden border-t border-border/70 lg:block">
          <div className="shell flex h-11 items-center justify-between gap-4">
            <nav aria-label="Primary" className="flex items-center gap-0.5">
              {PRIMARY_NAV.map((item) => (
                <NavLink key={item.to} item={item} />
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <Link
                to="/home-collection"
                className="text-[0.8125rem] font-semibold text-muted-foreground transition-colors hover:text-primary"
              >
                Home collection
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-muted-foreground transition-colors outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/25"
                  >
                    <HelpCircle className="size-3.5" aria-hidden />
                    Help & support
                    <ChevronDown className="size-3" aria-hidden />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {HELP_NAV.map((item) => (
                    <DropdownMenuItem key={item.label} asChild>
                      <Link to={item.to}>{item.label}</Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
