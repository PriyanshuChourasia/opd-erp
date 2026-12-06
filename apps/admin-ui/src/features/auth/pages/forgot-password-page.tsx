import * as React from "react";
import { Link } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeftIcon, CircleAlertIcon, Loader2Icon, MailCheckIcon } from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api/errors";
import { useRequestPasswordReset } from "../hooks";
import { forgotPasswordSchema, type ForgotPasswordValues } from "../schemas";

export function ForgotPasswordPage() {
  const [submittedEmail, setSubmittedEmail] = React.useState<string | null>(null);
  const reset = useRequestPasswordReset();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await reset.mutateAsync(values.email);
      setSubmittedEmail(values.email);
    } catch {
      // The error is rendered below.
    }
  });

  const errorMessage = reset.error instanceof ApiError ? reset.error.message : null;

  if (submittedEmail) {
    return (
      <div>
        <span className="grid size-11 place-items-center rounded-xl border border-primary/10 bg-accent/60 text-primary">
          <MailCheckIcon className="size-5" />
        </span>
        <h1 className="mt-4 text-[1.65rem] font-semibold tracking-[-0.04em]">Request received</h1>
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted-foreground">
          If an account exists for{" "}
          <span className="font-medium text-foreground">{submittedEmail}</span>, a password reset
          link is on its way. The response is intentionally identical for unknown addresses.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <Button asChild>
            <Link to="/login">Back to sign in</Link>
          </Button>
          <Button variant="ghost" onClick={() => setSubmittedEmail(null)}>
            Use a different email
          </Button>
        </div>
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
      <h1 className="mt-2 text-[1.65rem] font-semibold tracking-[-0.04em]">Reset your password</h1>
      <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted-foreground">
        Enter your clinical workspace email. If an account exists, we will send recovery
        instructions.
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
          <Label htmlFor="recovery-email">Email address</Label>
          <Input
            id="recovery-email"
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
        <Button type="submit" className="w-full" disabled={isSubmitting || reset.isPending}>
          {isSubmitting || reset.isPending ? <Loader2Icon className="animate-spin" /> : null}
          {isSubmitting || reset.isPending ? "Checking…" : "Send reset link"}
        </Button>
      </form>

      <p className="mt-5 text-[0.625rem] leading-relaxed text-muted-foreground">
        For security, the API does not reveal whether an email address is registered.
      </p>
    </div>
  );
}
