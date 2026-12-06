import { Outlet } from "@tanstack/react-router";
import {
  ActivityIcon,
  HeartPulseIcon,
  KeyRoundIcon,
  ShieldCheckIcon,
  UsersRoundIcon,
} from "lucide-react";

import { ThemeToggle } from "@/components/ui/theme-toggle";
import { appConfig } from "@/config/site";
import { BrandLockup } from "./brand";

const MODULES = [
  {
    icon: UsersRoundIcon,
    title: "People",
    text: "Accounts, activation state and the roles they hold.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Roles & policy",
    text: "Compose access from an explicit, audited permission set.",
  },
  {
    icon: KeyRoundIcon,
    title: "Permission registry",
    text: "System-managed capabilities, grouped by resource.",
  },
];

export function AuthLayout() {
  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[1.02fr_1fr]">
      <aside className="relative hidden overflow-hidden border-r border-border bg-accent/35 lg:flex lg:flex-col">
        <div className="grid-paper pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div
          className="pointer-events-none absolute -top-40 -right-32 size-[32rem] rounded-full border border-primary/10"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -top-24 -right-20 size-[24rem] rounded-full border border-primary/10"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-44 -left-36 size-[30rem] rounded-full bg-primary/[0.04]"
          aria-hidden
        />

        <svg
          viewBox="0 0 360 90"
          preserveAspectRatio="none"
          className="pointer-events-none absolute right-0 bottom-20 w-[72%] text-primary/25"
          aria-hidden
        >
          <path
            d="M0 48h74l12-22 18 44 17-35 12 13h227"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="relative flex h-20 items-center justify-between gap-6 px-10 xl:px-14">
          <BrandLockup />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-card/70 px-2.5 py-1 text-[0.5625rem] font-semibold tracking-[0.1em] text-primary uppercase">
            <span className="size-1.5 rounded-full bg-success" />
            Secure access
          </span>
        </div>

        <div className="relative flex flex-1 flex-col justify-center px-10 pb-10 xl:px-14">
          <p className="text-eyebrow">Clinical administration</p>
          <h2 className="mt-3 max-w-lg text-[2.55rem] leading-[1.04] font-semibold tracking-[-0.05em] text-foreground xl:text-[3rem]">
            Clear access.
            <br />
            Calm operations.
          </h2>
          <p className="mt-4 max-w-md text-[0.8125rem] leading-relaxed text-muted-foreground">
            A considered control surface for the people, roles and permissions behind Sonoscan.
            Designed for the quiet precision that clinical teams rely on.
          </p>

          <div className="mt-9 flex max-w-md flex-col gap-2">
            {MODULES.map((module, index) => {
              const Icon = module.icon;
              return (
                <div
                  key={module.title}
                  className="flex items-start gap-3 rounded-xl border border-primary/10 bg-card/70 px-3.5 py-3 shadow-card backdrop-blur-[2px]"
                >
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-primary">
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[0.75rem] font-semibold text-foreground">
                      {module.title}
                    </span>
                    <span className="mt-0.5 block text-[0.6875rem] leading-relaxed text-muted-foreground">
                      {module.text}
                    </span>
                  </span>
                  <span className="ml-auto font-mono text-[0.5625rem] text-primary/35">
                    0{index + 1}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-7 flex max-w-md items-start gap-3 border-t border-primary/10 pt-5">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-primary/15 bg-card/75 text-primary">
              <HeartPulseIcon className="size-4" />
            </span>
            <p className="text-[0.625rem] leading-relaxed text-muted-foreground">
              Access is verified server-side on every request. Sessions are short-lived and
              revocation takes effect immediately.
            </p>
          </div>
        </div>

        <div className="relative flex items-center justify-between gap-4 border-t border-primary/10 px-10 py-5 text-[0.625rem] text-muted-foreground xl:px-14">
          <span>
            {appConfig.name} · v{appConfig.version}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ActivityIcon className="size-3 text-primary" />
            Laravel API
          </span>
        </div>
      </aside>

      <section className="relative flex min-h-dvh flex-col bg-background">
        <div className="flex h-20 items-center justify-between px-5 sm:px-8 lg:justify-end">
          <div className="lg:hidden">
            <BrandLockup />
          </div>
          <ThemeToggle />
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-7 sm:px-8">
          <div className="w-full max-w-[24rem] rounded-2xl border border-border/90 bg-card p-6 text-card-foreground shadow-card sm:p-7">
            <Outlet />
          </div>
        </div>

        <footer className="px-5 py-5 text-center text-[0.625rem] leading-relaxed text-muted-foreground sm:px-8">
          Authorized personnel only. Clinical sessions expire after 8 hours.
        </footer>
      </section>
    </div>
  );
}
