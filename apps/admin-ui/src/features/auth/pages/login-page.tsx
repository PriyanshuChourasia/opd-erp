import * as React from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CircleAlertIcon,
  EyeIcon,
  EyeOffIcon,
  Loader2Icon,
  ShieldCheckIcon,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api/errors";
import { useLogin } from "../hooks";
import { safeInternalPath } from "../guards";
import { loginSchema, type LoginValues } from "../schemas";

export function LoginPage({ redirectTo }: { redirectTo?: string }) {
  const login = useLogin();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const session = await login.mutateAsync(values);
      toast.success(`Signed in as ${session.user.name}`);
      await navigate({ to: safeInternalPath(redirectTo) ?? "/dashboard" });
    } catch {
      // The mutation error is rendered inline.
    }
  });

  const errorMessage = login.error instanceof ApiError ? login.error.message : null;
  const busy = isSubmitting || login.isPending;

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-eyebrow">Clinical administration</p>
          <h1 className="mt-2 text-[1.7rem] leading-tight font-semibold tracking-[-0.04em]">
            Welcome back
          </h1>
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-primary/10 bg-accent/60 text-primary">
          <ShieldCheckIcon className="size-5" />
        </span>
      </div>
      <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted-foreground">
        Sign in to your Sonoscan clinical administration workspace.
      </p>

      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4" noValidate>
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
            autoFocus
            placeholder="you@organization.org"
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
              className="text-[0.6875rem] font-semibold text-primary underline-offset-4 transition-colors hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Your password"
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
              {showPassword ? (
                <EyeOffIcon className="size-3.5" />
              ) : (
                <EyeIcon className="size-3.5" />
              )}
            </button>
          </div>
          {errors.password ? (
            <p id="password-error" className="text-[0.6875rem] text-destructive">
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <Button type="submit" size="lg" className="mt-1 w-full" disabled={busy}>
          {busy ? <Loader2Icon className="animate-spin" /> : null}
          {busy ? "Signing in…" : "Sign in securely"}
        </Button>
      </form>

      <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-primary/10 bg-accent/35 px-3 py-3 text-[0.625rem] leading-relaxed text-muted-foreground">
        <ShieldCheckIcon className="mt-0.5 size-3.5 shrink-0 text-primary" />
        <span>
          Access is verified server-side. Your session stays in this browser tab only and expires
          after eight hours.
        </span>
      </div>
    </div>
  );
}
