import * as React from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Clock3,
  Mail,
  Menu,
  MapPin,
  Phone,
  Stethoscope,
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
  DIAGNOSTICS_NAV,
  PRIMARY_NAV,
  SECONDARY_NAV,
  type NavItem,
} from "@/config/navigation";
import { HOSPITAL_CONTACT } from "@/data/hospital";
import { useBookingDialog } from "@/features/booking/booking-context";
import { cn } from "@/lib/utils";

const PHONE_HREF = `tel:+91${HOSPITAL_CONTACT.phonePrimary}`;

function ScrollProgress() {
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <span
      aria-hidden
      className="absolute inset-x-0 bottom-0 h-px origin-left bg-clay transition-transform duration-150 ease-out"
      style={{ transform: `scaleX(${progress})` }}
    />
  );
}

function NavLink({
  item,
  mobile = false,
  onNavigate,
}: {
  item: NavItem;
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      to={item.to}
      onClick={onNavigate}
      className={cn(
        "group relative outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/25",
        mobile
          ? "flex items-center justify-between border-b border-border/70 px-1 py-3.5 text-[1.0625rem] font-medium text-ink hover:text-clay"
          : "py-2 text-[0.8125rem] font-semibold tracking-[-0.01em] text-ink-soft hover:text-ink",
      )}
      activeProps={{
        className: mobile ? "text-clay" : "text-ink",
      }}
      activeOptions={{ exact: item.to === "/" }}
    >
      <span className="relative">
        {item.label}
        <span
          aria-hidden
          className={cn(
            "absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-clay transition-transform duration-300 group-hover:scale-x-100",
            mobile && "hidden",
          )}
        />
      </span>
      {mobile ? <ArrowRight className="size-4 text-muted-foreground/60" aria-hidden /> : null}
    </Link>
  );
}

function DiagnosticsMenu({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const active = ["/tests", "/packages", "/health-conditions", "/centres"].some((path) =>
    pathname.startsWith(path),
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "group flex items-center gap-1 py-2 text-[0.8125rem] font-semibold transition-colors outline-none hover:text-ink focus-visible:ring-3 focus-visible:ring-ring/25",
            active ? "text-ink" : "text-ink-soft",
          )}
        >
          Diagnostics
          <ChevronDown
            className="mt-0.5 size-3 transition-transform duration-300 group-data-[state=open]:rotate-180"
            aria-hidden
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72 p-2">
        <DropdownMenuLabel className="text-[0.5625rem] tracking-[0.16em] text-muted-foreground uppercase">
          Diagnostics & locations
        </DropdownMenuLabel>
        {DIAGNOSTICS_NAV.map((item) => (
          <DropdownMenuItem key={item.to} asChild className="items-start gap-2 p-2.5">
            <Link to={item.to} onClick={onNavigate}>
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-brand-25 text-brand-600">
                <Stethoscope className="size-3.5" aria-hidden />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-[0.8125rem] font-semibold text-ink">{item.label}</span>
                {item.description ? (
                  <span className="text-[0.6875rem] leading-snug text-muted-foreground">
                    {item.description}
                  </span>
                ) : null}
              </span>
            </Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="gap-2 p-2.5">
          <Link to="/home-collection" onClick={onNavigate}>
            <MapPin className="size-3.5 text-clay" aria-hidden />
            <span className="text-[0.75rem] font-semibold text-ink">Book home collection</span>
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MobileNav({ onNavigate }: { onNavigate: () => void }) {
  const { openBooking } = useBookingDialog();

  return (
    <div className="flex h-full flex-1 flex-col overflow-y-auto bg-paper">
      <div className="border-b border-border px-6 py-5">
        <Logo />
      </div>

      <nav aria-label="Mobile navigation" className="flex flex-col px-6 py-3">
        {PRIMARY_NAV.map((item) => (
          <NavLink key={item.to} item={item} mobile onNavigate={onNavigate} />
        ))}
      </nav>

      <div className="px-6 py-4">
        <p className="eyebrow text-clay">Diagnostics</p>
        <div className="mt-2 flex flex-col">
          {DIAGNOSTICS_NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className="flex items-center justify-between border-b border-border/60 py-3 text-sm font-medium text-ink-soft transition-colors hover:text-clay"
            >
              {item.label}
              <ArrowRight className="size-3.5 text-muted-foreground/60" aria-hidden />
            </Link>
          ))}
        </div>
      </div>

      <div className="px-6 py-4">
        <p className="eyebrow text-clay">Patient services</p>
        <div className="mt-2 flex flex-col">
          {SECONDARY_NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className="flex items-center justify-between border-b border-border/60 py-3 text-sm font-medium text-ink-soft transition-colors hover:text-clay"
            >
              {item.label}
              <ArrowRight className="size-3.5 text-muted-foreground/60" aria-hidden />
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-auto flex flex-col gap-3 border-t border-border bg-card p-6">
        <Button
          type="button"
          size="lg"
          onClick={() => {
            onNavigate();
            openBooking();
          }}
        >
          <CalendarDays aria-hidden />
          Book a visit
        </Button>
        <a
          href={PHONE_HREF}
          className="flex items-center justify-center gap-2 rounded-full border border-border py-3 text-sm font-semibold text-ink transition-colors hover:border-clay/40 hover:text-clay"
        >
          <Phone className="size-4 text-clay" aria-hidden />
          24x7 · {HOSPITAL_CONTACT.phonePrimary}
        </a>
        <p className="text-center text-[0.625rem] tracking-wide text-muted-foreground uppercase">
          Sonoscan Hospital (SHPL) · Malda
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
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header className="relative z-40">
      {/* Utility bar — the hospital's identity and emergency access first. */}
      <div className="hidden bg-brand-950 text-brand-100/85 md:block">
        <div className="shell flex h-9 items-center justify-between gap-6 text-[0.625rem]">
          <p className="flex items-center gap-2 tracking-[0.03em]">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint-400 opacity-60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-mint-400" />
            </span>
            <span className="font-semibold text-white">Sonoscan Hospital (SHPL)</span>
            <span className="text-brand-200/50">·</span>
            <span>Malda, West Bengal · Since 1990</span>
          </p>
          <div className="flex items-center gap-6">
            <a
              href={`mailto:${HOSPITAL_CONTACT.email}`}
              className="flex items-center gap-1.5 transition-colors hover:text-white"
            >
              <Mail className="size-3 text-brand-300" aria-hidden />
              {HOSPITAL_CONTACT.email}
            </a>
            <span className="flex items-center gap-1.5 text-white">
              <Clock3 className="size-3 text-clay" aria-hidden />
              24x7 Emergency
            </span>
            <a
              href={PHONE_HREF}
              className="nums flex items-center gap-1.5 font-semibold text-white transition-colors hover:text-mint-200"
            >
              <Phone className="size-3" aria-hidden />
              {HOSPITAL_CONTACT.phonePrimary} / {HOSPITAL_CONTACT.phoneSecondary}
            </a>
          </div>
        </div>
      </div>

      <div
        className={cn(
          "sticky top-0 z-40 border-b bg-paper/92 backdrop-blur-xl transition-[box-shadow,border-color] duration-300",
          scrolled
            ? "border-border shadow-[0_18px_40px_-38px_rgba(7,31,38,0.7)]"
            : "border-border/70",
        )}
      >
        <ScrollProgress />
        <div className="shell flex h-[4.5rem] items-center justify-between gap-6 lg:h-20">
          <Logo />

          <div className="flex items-center gap-5">
            <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
              {PRIMARY_NAV.slice(0, 4).map((item) => (
                <NavLink key={item.to} item={item} />
              ))}
              <DiagnosticsMenu />
              <NavLink item={PRIMARY_NAV[5]!} />
            </nav>

            <div className="hidden h-7 w-px bg-border lg:block" />

            <div className="flex items-center gap-2">
              <a
                href={PHONE_HREF}
                aria-label={`Call Sonoscan on ${HOSPITAL_CONTACT.phonePrimary}`}
                className="hidden size-10 place-items-center rounded-full border border-border text-ink-soft transition-colors hover:border-clay/50 hover:text-clay sm:grid"
              >
                <Phone className="size-4" aria-hidden />
              </a>

              <Button
                type="button"
                size="lg"
                className="hidden h-10 px-5 text-xs sm:inline-flex"
                onClick={() => openBooking()}
              >
                Book a visit
                <ArrowRight aria-hidden />
              </Button>

              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-10 rounded-full lg:hidden"
                    aria-label="Open menu"
                  >
                    <Menu aria-hidden />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[min(23rem,92vw)] p-0">
                  <MobileNav onNavigate={() => setMobileOpen(false)} />
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
