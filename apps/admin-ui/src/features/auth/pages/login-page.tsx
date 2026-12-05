import * as React from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlertIcon, EyeIcon, EyeOffIcon, Loader2Icon, ShieldCheckIcon, UsersRoundIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api/errors";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "../demo-accounts";
import { useLogin } from "../hooks";
import { safeInternalPath } from "../guards";
import { loginSchema, type LoginValues } from "../schemas";

const DEMO_ICONS = {
  indigo: ShieldCheckIcon,
  teal: UsersRoundIcon,
};

export function LoginPage({ redirectTo }: { redirectTo?: string }) {
  const login = useLogin();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = React.useState(false);
  const [demoPending, setDemoPending] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function continueToDashboard() {
    await navigate({ to: safeInternalPath(redirectTo) ?? "/dashboard" });
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      const session = await login.mutateAsync(values);
      toast.success(`Signed in as ${session.user.name}`);
      await continueToDashboard();
    } catch {
      // The mutation error is rendered inline without exposing backend detail.
    }
  });

  async function signInAsDemo(account: (typeof DEMO_ACCOUNTS)[number]) {
    setDemoPending(account.id);
    login.reset();
    try {
      const session = await login.mutateAsync({
        email: account.email,
        password: DEMO_PASSWORD,
      });
      toast.success(`Signed in as ${session.user.name}`);
      await continueToDashboard();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not sign in.");
    } finally {
      setDemoPending(null);
    }
  }

  const busy = isSubmitting || login.isPending || demoPending !== null;
  const errorMessage = login.error instanceof ApiError ? login.error.message : null;

  return (
    <div>
      <p className="text-eyebrow">Welcome back</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-[-0.035em]">Sign in to Admin</h1>
      <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted-foreground">
        Use a demo identity to explore the control plane. The backend will replace this adapter
        when its session protocol is agreed.
      </p>

      <form onSubmit={onSubmit} className="mt-7 flex flex-col gap-4" noValidate>
        {errorMessage ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-[0.75rem] leading-relaxed text-destructive"
          >
            <CircleAlertIcon className="mt-0.5 size-3.5 shrink-0" />
            {errorMessage}
          </div>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            type="email"
            autoComplete="username"
            placeholder="you@company.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...register("email")}
          />
          {errors.email ? (
            <p id="email-error" className="text-[0.6875rem] text-destructive">
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              to="/forgot-password"
              className="text-[0.6875rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="At least 8 characters"
              className="pr-10"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOffIcon className="size-3.5" /> : <EyeIcon className="size-3.5" />}
            </button>
          </div>
          {errors.password ? (
            <p id="password-error" className="text-[0.6875rem] text-destructive">
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <Button type="submit" className="mt-1 w-full" disabled={busy}>
          {isSubmitting || login.isPending ? <Loader2Icon className="animate-spin" /> : null}
          {isSubmitting || login.isPending ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-[0.625rem] font-medium tracking-wide text-muted-foreground uppercase">
          Demo access
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="flex flex-col gap-2">
        {DEMO_ACCOUNTS.map((account) => {
          const Icon = DEMO_ICONS[account.accent];
          return (
            <button
              key={account.id}
              type="button"
              disabled={busy}
              onClick={() => void signInAsDemo(account)}
              className="group flex w-full items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5 text-left shadow-card transition-colors hover:border-foreground/20 hover:bg-muted/40 disabled:pointer-events-none disabled:opacity-60"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-md border border-border bg-muted/50 text-muted-foreground">
                {demoPending === account.id ? (
                  <Loader2Icon className="size-4 animate-spin" />
                ) : (
                  <Icon className="size-4" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.75rem] font-medium">
                  Continue as {account.roleName.toLowerCase()}
                </span>
                <span className="mt-0.5 block truncate text-[0.625rem] text-muted-foreground">
                  {account.email}
                  <span className="hidden sm:inline"> · {account.description}</span>
                </span>
              </span>
              <span className="text-[0.625rem] font-medium text-accent-strong opacity-0 transition-opacity group-hover:opacity-100">
                Use
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-4 rounded-lg bg-muted/60 px-3 py-2 text-[0.625rem] leading-relaxed text-muted-foreground">
        Demo mode accepts any password of 8 or more characters for those emails. Nothing is sent
        to a server and no password is stored.
      </p>
    </div>
  );
}
