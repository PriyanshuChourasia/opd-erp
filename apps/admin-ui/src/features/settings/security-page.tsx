import { zodResolver } from "@hookform/resolvers/zod";
import {
  KeyRoundIcon,
  Loader2Icon,
  LockKeyholeIcon,
  MonitorSmartphoneIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { passwordChangeSchema, type PasswordChangeValues } from "./schemas";

export function SettingsSecurityPage() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordChangeValues>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = handleSubmit(async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    reset();
    toast.info("Password validation passed", {
      description:
        "No password was changed. The backend identity service must own credential updates.",
    });
  });

  return (
    <div className="flex flex-col gap-3">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Change password</CardTitle>
            <CardDescription>
              Input is validated locally, but this demo cannot update credentials.
            </CardDescription>
          </div>
          <KeyRoundIcon className="size-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="pt-4">
          <form onSubmit={onSubmit} noValidate className="flex max-w-lg flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="current-password">Current password</Label>
              <Input
                id="current-password"
                type="password"
                autoComplete="current-password"
                aria-invalid={Boolean(errors.currentPassword)}
                {...register("currentPassword")}
              />
              {errors.currentPassword ? (
                <p className="text-[0.6875rem] text-destructive">
                  {errors.currentPassword.message}
                </p>
              ) : null}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="security-new-password">New password</Label>
                <Input
                  id="security-new-password"
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.newPassword)}
                  {...register("newPassword")}
                />
                {errors.newPassword ? (
                  <p className="text-[0.6875rem] text-destructive">
                    {errors.newPassword.message}
                  </p>
                ) : null}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="security-confirm-password">Confirm password</Label>
                <Input
                  id="security-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.confirmPassword)}
                  {...register("confirmPassword")}
                />
                {errors.confirmPassword ? (
                  <p className="text-[0.6875rem] text-destructive">
                    {errors.confirmPassword.message}
                  </p>
                ) : null}
              </div>
            </div>
            <div className="rounded-lg border border-warning/20 bg-warning-soft px-3 py-2.5 text-[0.6875rem] leading-relaxed text-warning">
              Demo only: submitting validates the form and clears it. No credential is changed or
              transmitted.
            </div>
            <div className="flex justify-end">
              <Button type="submit" size="sm" disabled={isSubmitting}>
                {isSubmitting ? <Loader2Icon className="animate-spin" /> : null}
                {isSubmitting ? "Validating…" : "Validate password change"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Multi-factor authentication</CardTitle>
              <CardDescription>Second-factor enrollment for workspace accounts.</CardDescription>
            </div>
            <ShieldAlertIcon className="size-4 text-warning" />
          </CardHeader>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 px-3 py-3">
              <div>
                <p className="text-[0.75rem] font-medium">Not configured</p>
                <p className="mt-0.5 text-[0.625rem] text-muted-foreground">
                  Requires an identity provider contract.
                </p>
              </div>
              <Badge variant="warning">Backend required</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Session policy</CardTitle>
              <CardDescription>Expected policy for the future backend.</CardDescription>
            </div>
            <MonitorSmartphoneIcon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="flex flex-col gap-3 pt-4 text-[0.6875rem]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Idle timeout</span>
              <span className="font-medium">30 minutes</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Absolute lifetime</span>
              <span className="font-medium">8 hours</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Transport</span>
              <span className="font-medium">HttpOnly cookie</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Revocation</span>
              <span className="font-medium">Server-side</span>
            </div>
            <p className="rounded-md bg-muted/50 px-3 py-2 text-[0.625rem] leading-relaxed text-muted-foreground">
              These values describe the intended session model. They are not enforced by this
              frontend.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Security checklist</CardTitle>
            <CardDescription>Controls the backend must own.</CardDescription>
          </div>
          <ShieldCheckIcon className="size-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="grid gap-2 pt-4 sm:grid-cols-2">
          {[
            "Authorize every API request against the session identity.",
            "Store credentials only as strong, slow password hashes.",
            "Rate-limit sign-in and password recovery endpoints.",
            "Rotate and revoke sessions server-side.",
            "Validate uploads, scan files and issue short-lived signed URLs.",
            "Record administrative changes in an append-only audit log.",
          ].map((item) => (
            <p
              key={item}
              className="flex items-start gap-2 rounded-md bg-muted/30 px-3 py-2 text-[0.6875rem] leading-relaxed text-muted-foreground"
            >
              <LockKeyholeIcon className="mt-0.5 size-3.5 shrink-0" />
              {item}
            </p>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
