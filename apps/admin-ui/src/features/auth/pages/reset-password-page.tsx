import * as React from "react";
import { Link } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeftIcon, CheckCircle2Icon, CircleAlertIcon, Loader2Icon } from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api/errors";
import { useResetPassword } from "../hooks";
import { resetPasswordSchema, type ResetPasswordValues } from "../schemas";

export function ResetPasswordPage({ token, initialEmail = "" }: { token?: string; initialEmail?: string }) {
  const [complete, setComplete] = React.useState(false);
  const reset = useResetPassword();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: initialEmail, password: "", confirmPassword: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (!token) {
        setComplete(false);
        return;
      }
      await reset.mutateAsync({ email: values.email, token, password: values.password });
      setComplete(true);
    } catch {
      // Error state is rendered below.
    }
  });

  const errorMessage = reset.error instanceof ApiError ? reset.error.message : null;

  if (complete) {
    return (
      <div>
        <span className="grid size-11 place-items-center rounded-xl border border-primary/10 bg-accent/60 text-primary">
          <CheckCircle2Icon className="size-5" />
        </span>
        <h1 className="mt-4 text-[1.65rem] font-semibold tracking-[-0.04em]">Password updated</h1>
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted-foreground">
          Your password has been changed. Sign in again with the new credentials.
        </p>
        <Button asChild className="mt-6 w-full">
          <Link to="/login">Return to sign in</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <Link
        to="/login"
        className="mb-6 inline-flex items-center gap-1.5 text-[0.6875rem] font-semibold text-primary underline-offset-4 transition-colors hover:underline"
      >
        <ArrowLeftIcon className="size-3.5" /> Back to sign in
      </Link>
      <p className="text-eyebrow">Account recovery</p>
      <h1 className="mt-2 text-[1.65rem] font-semibold tracking-[-0.04em]">Choose a new password</h1>
      <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted-foreground">
        Use at least 8 characters with upper and lower case letters and a number.
      </p>

      <form onSubmit={onSubmit} className="mt-7 flex flex-col gap-4" noValidate>
        {!token ? (
          <div
            role="alert"
            className="rounded-lg border border-warning/20 bg-warning-soft px-3 py-2.5 text-[0.75rem] leading-relaxed text-warning"
          >
            This page needs the reset token from your recovery email. Request a new link if it has
            expired.
          </div>
        ) : null}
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
          <Label htmlFor="reset-email">Email address</Label>
          <Input
            id="reset-email"
            type="email"
            autoComplete="email"
            placeholder="you@organization.org"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email ? (
            <p className="text-[0.6875rem] text-destructive">{errors.email.message}</p>
          ) : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="new-password">New password</Label>
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
          {errors.password ? (
            <p className="text-[0.6875rem] text-destructive">{errors.password.message}</p>
          ) : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="confirm-password">Confirm password</Label>
          <Input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirmPassword)}
            {...register("confirmPassword")}
          />
          {errors.confirmPassword ? (
            <p className="text-[0.6875rem] text-destructive">{errors.confirmPassword.message}</p>
          ) : null}
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting || reset.isPending || !token}>
          {isSubmitting || reset.isPending ? <Loader2Icon className="animate-spin" /> : null}
          {isSubmitting || reset.isPending ? "Updating…" : "Update password"}
        </Button>
      </form>
      <p className="mt-5 text-[0.625rem] leading-relaxed text-muted-foreground">
        Reset tokens are single-use and expire. Passwords are hashed by the API and never stored in
        the browser.
      </p>
    </div>
  );
}
