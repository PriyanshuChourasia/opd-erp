import { Outlet } from "@tanstack/react-router";
import { KeyRoundIcon, ShieldCheckIcon, UsersRoundIcon } from "lucide-react";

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
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-[#0b0c10] text-white lg:flex lg:flex-col">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.32]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.18) 1px, transparent 0)",
            backgroundSize: "22px 22px",
            maskImage: "radial-gradient(ellipse 80% 75% at 40% 35%, black 10%, transparent 78%)",
          }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -top-32 -right-24 size-[28rem] rounded-full bg-indigo-500/10 blur-3xl"
          aria-hidden
        />
        <div className="relative flex h-16 items-center px-10">
          <BrandLockup inverted />
        </div>

        <div className="relative flex flex-1 flex-col justify-center px-10 pb-8 xl:px-16">
          <p className="text-[0.625rem] font-semibold tracking-[0.16em] text-white/40 uppercase">
            Administration console
          </p>
          <p className="mt-4 max-w-md text-[2.4rem] leading-[1.06] font-semibold tracking-[-0.045em] text-white xl:text-[2.75rem]">
            Access, without the guesswork.
          </p>
          <p className="mt-4 max-w-sm text-[0.8125rem] leading-relaxed text-white/50">
            A focused control surface for the people, roles and permissions behind Sonoscan.
          </p>

          <div className="mt-10 flex max-w-sm flex-col gap-1">
            {MODULES.map((module) => {
              const Icon = module.icon;
              return (
                <div
                  key={module.title}
                  className="flex items-start gap-3 rounded-lg border border-white/[0.07] bg-white/[0.025] px-3.5 py-3"
                >
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md border border-white/10 bg-white/[0.04] text-white/60">
                    <Icon className="size-3.5" />
                  </span>
                  <span>
                    <span className="block text-[0.75rem] font-medium text-white/85">
                      {module.title}
                    </span>
                    <span className="mt-0.5 block text-[0.6875rem] leading-relaxed text-white/35">
                      {module.text}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative flex items-center justify-between border-t border-white/[0.07] px-10 py-5 text-[0.625rem] text-white/35">
          <span>{appConfig.name} · v{appConfig.version}</span>
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            Laravel API
          </span>
        </div>
      </aside>

      <section className="relative flex min-h-dvh flex-col">
        <div className="flex h-16 items-center justify-between px-5 sm:px-8 lg:justify-end">
          <div className="lg:hidden">
            <BrandLockup />
          </div>
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center px-5 py-8 sm:px-8">
          <div className="w-full max-w-[23rem]">
            <Outlet />
          </div>
        </div>
        <footer className="px-5 py-5 text-center text-[0.625rem] text-muted-foreground sm:px-8">
          <p>Authorized personnel only. Sessions expire after 8 hours.</p>
        </footer>
      </section>
    </div>
  );
}
