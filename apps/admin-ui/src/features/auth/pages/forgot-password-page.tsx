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
        <span className="grid size-10 place-items-center rounded-lg bg-success-soft text-success">
          <MailCheckIcon className="size-5" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold tracking-[-0.035em]">Request received</h1>
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted-foreground">
          In a real deployment, a reset link would be sent to{" "}
          <span className="font-medium text-foreground">{submittedEmail}</span>. In this demo, no
          email is sent and no account state changes.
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
        className="mb-6 inline-flex items-center gap-1.5 text-[0.6875rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-3.5" /> Back to sign in
      </Link>
      <p className="text-eyebrow">Account recovery</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-[-0.035em]">Reset your password</h1>
      <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted-foreground">
        Enter your workspace email. If an account exists, the identity service will send recovery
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
            placeholder="you@company.com"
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
        Demo only. The request does not reveal whether an email is registered, and no message is
        delivered.
      </p>
    </div>
  );
}
