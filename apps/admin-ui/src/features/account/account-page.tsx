import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckIcon, KeyRoundIcon, Loader2Icon, ShieldCheckIcon, UserRoundIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthSession } from "@/features/auth/auth-store";
import { useUpdateProfile } from "@/features/auth/hooks";
import {
  changePasswordSchema,
  profileSchema,
  type ChangePasswordValues,
  type ProfileValues,
} from "@/features/auth/schemas";
import { ApiError } from "@/lib/api/errors";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-[0.6875rem] text-destructive">{message}</p>;
}

function ApiErrorMessage({ error }: { error: unknown }) {
  const message = error instanceof ApiError ? error.message : null;
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-[0.6875rem] leading-relaxed text-destructive"
    >
      {message}
    </p>
  );
}

export function AccountPage() {
  const session = useAuthSession();
  const updateProfile = useUpdateProfile();

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    values: session
      ? { name: session.user.name, email: session.user.email }
      : { name: "", email: "" },
  });

  const passwordForm = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", password: "", confirmPassword: "" },
  });

  const onProfileSubmit = profileForm.handleSubmit(async (values) => {
    try {
      await updateProfile.mutateAsync(values);
      toast.success("Profile updated");
    } catch {
      // Rendered by ApiErrorMessage.
    }
  });

  const onPasswordSubmit = passwordForm.handleSubmit(async (values) => {
    try {
      await updateProfile.mutateAsync({
        current_password: values.currentPassword,
        password: values.password,
        password_confirmation: values.confirmPassword,
      });
      passwordForm.reset();
      toast.success("Password changed");
    } catch {
      // Rendered by ApiErrorMessage.
    }
  });

  const permissionGroups = React.useMemo(() => {
    const groups = new Map<string, string[]>();
    for (const permission of session?.user.permissions ?? []) {
      const resource = permission.split(".")[0] ?? "general";
      const list = groups.get(resource) ?? [];
      list.push(permission);
      groups.set(resource, list);
    }
    return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [session]);

  if (!session) return null;

  const user = session.user;

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <PageHeader
        eyebrow="Account"
        title="Your account"
        description="Manage your profile and password, and review the access granted by your roles."
      />

      <div className="grid items-start gap-4 xl:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-1.5">
                <UserRoundIcon className="size-3.5 text-muted-foreground" /> Profile
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={onProfileSubmit} className="flex flex-col gap-4" noValidate>
                <ApiErrorMessage error={updateProfile.error} />
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="profile-name">Full name</Label>
                  <Input
                    id="profile-name"
                    autoComplete="name"
                    aria-invalid={Boolean(profileForm.formState.errors.name)}
                    {...profileForm.register("name")}
                  />
                  <FieldError message={profileForm.formState.errors.name?.message} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="profile-email">Email address</Label>
                  <Input
                    id="profile-email"
                    type="email"
                    autoComplete="email"
                    aria-invalid={Boolean(profileForm.formState.errors.email)}
                    {...profileForm.register("email")}
                  />
                  <FieldError message={profileForm.formState.errors.email?.message} />
                </div>
                <Button
                  type="submit"
                  size="sm"
                  className="w-fit"
                  disabled={profileForm.formState.isSubmitting || updateProfile.isPending}
                >
                  {profileForm.formState.isSubmitting || updateProfile.isPending ? (
                    <Loader2Icon className="animate-spin" />
                  ) : (
                    <CheckIcon />
                  )}
                  Save profile
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-1.5">
                <KeyRoundIcon className="size-3.5 text-muted-foreground" /> Password
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={onPasswordSubmit} className="flex flex-col gap-4" noValidate>
                <ApiErrorMessage
                  error={passwordForm.formState.isSubmitted ? updateProfile.error : null}
                />
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="current-password">Current password</Label>
                  <Input
                    id="current-password"
                    type="password"
                    autoComplete="current-password"
                    aria-invalid={Boolean(passwordForm.formState.errors.currentPassword)}
                    {...passwordForm.register("currentPassword")}
                  />
                  <FieldError message={passwordForm.formState.errors.currentPassword?.message} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="new-password">New password</Label>
                    <Input
                      id="new-password"
                      type="password"
                      autoComplete="new-password"
                      aria-invalid={Boolean(passwordForm.formState.errors.password)}
                      {...passwordForm.register("password")}
                    />
                    <FieldError message={passwordForm.formState.errors.password?.message} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="confirm-new-password">Confirm password</Label>
                    <Input
                      id="confirm-new-password"
                      type="password"
                      autoComplete="new-password"
                      aria-invalid={Boolean(passwordForm.formState.errors.confirmPassword)}
                      {...passwordForm.register("confirmPassword")}
                    />
                    <FieldError message={passwordForm.formState.errors.confirmPassword?.message} />
                  </div>
                </div>
                <Button
                  type="submit"
                  size="sm"
                  variant="outline"
                  className="w-fit"
                  disabled={passwordForm.formState.isSubmitting || updateProfile.isPending}
                >
                  {passwordForm.formState.isSubmitting || updateProfile.isPending ? (
                    <Loader2Icon className="animate-spin" />
                  ) : (
                    <KeyRoundIcon />
                  )}
                  Change password
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-1.5">
                <ShieldCheckIcon className="size-3.5 text-muted-foreground" /> Roles
              </CardTitle>
              <Badge variant="outline">{user.roles.length}</Badge>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1.5">
              {user.roles.length === 0 ? (
                <p className="text-[0.6875rem] text-muted-foreground">No roles assigned.</p>
              ) : (
                user.roles.map((role) => (
                  <Badge key={role.id} variant="outline">
                    {role.display_name || role.name}
                  </Badge>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Effective permissions</CardTitle>
              <Badge variant="outline">{user.permissions.length}</Badge>
            </CardHeader>
            <CardContent className="flex max-h-[28rem] flex-col gap-4 overflow-y-auto">
              {permissionGroups.length === 0 ? (
                <p className="text-[0.6875rem] text-muted-foreground">
                  No permissions are granted by your current roles.
                </p>
              ) : (
                permissionGroups.map(([resource, permissions]) => (
                  <div key={resource}>
                    <p className="text-[0.625rem] font-semibold tracking-wide text-muted-foreground uppercase capitalize">
                      {resource.replace(/[_-]+/g, " ")}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {permissions.map((permission) => (
                        <Badge
                          key={permission}
                          variant="default"
                          className="font-mono text-[0.5625rem] font-normal"
                        >
                          {permission}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))
              )}
              <p className="border-t border-border pt-3 text-[0.625rem] leading-relaxed text-muted-foreground">
                Access is re-evaluated by the API on every request. Changes to your roles take
                effect immediately.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
