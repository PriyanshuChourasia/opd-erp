import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ActivityIcon,
  CheckIcon,
  KeyRoundIcon,
  Loader2Icon,
  ShieldCheckIcon,
  UserRoundIcon,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PageHeader } from "@/components/shared/page-header";
import { UserAvatar } from "@/components/shared/user-avatar";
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
import { formatDate } from "@/lib/format";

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
        eyebrow="Account & access"
        title="Your account"
        description="Manage your clinical profile and password, and review the access granted by your roles."
      />

      <Card className="clinical-hero overflow-hidden">
        <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex min-w-0 items-center gap-4">
            <UserAvatar name={user.name} size="lg" className="size-14 text-base ring-2 ring-card" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg font-semibold tracking-[-0.025em]">{user.name}</h2>
                <Badge variant="success">
                  <span className="size-1.5 rounded-full bg-success" aria-hidden /> Active
                </Badge>
              </div>
              <p className="mt-1 truncate text-[0.75rem] text-muted-foreground">{user.email}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {user.roles.length === 0 ? (
                  <span className="text-[0.625rem] text-muted-foreground">No roles assigned</span>
                ) : (
                  user.roles.map((role) => (
                    <Badge key={role.id} variant="outline" className="bg-card/80">
                      {role.display_name || role.name}
                    </Badge>
                  ))
                )}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 border-t border-primary/10 pt-4 sm:min-w-[18rem] sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
            <div>
              <p className="text-[0.5625rem] font-semibold tracking-[0.09em] text-muted-foreground uppercase">
                Capabilities
              </p>
              <p className="mt-1 text-lg font-semibold tracking-[-0.03em] tabular">
                {user.permissions.length}
              </p>
            </div>
            <div>
              <p className="text-[0.5625rem] font-semibold tracking-[0.09em] text-muted-foreground uppercase">
                Roles
              </p>
              <p className="mt-1 text-lg font-semibold tracking-[-0.03em] tabular">
                {user.roles.length}
              </p>
            </div>
            <div>
              <p className="text-[0.5625rem] font-semibold tracking-[0.09em] text-muted-foreground uppercase">
                Since
              </p>
              <p className="mt-1 text-[0.75rem] font-semibold">
                {user.created_at ? formatDate(user.created_at) : "—"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid items-start gap-4 xl:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader className="border-b border-border/70 pb-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <UserRoundIcon className="size-4 text-primary" /> Profile
                </CardTitle>
                <p className="mt-1 text-[0.6875rem] text-muted-foreground">
                  Your identity across the clinical console.
                </p>
              </div>
            </CardHeader>
            <CardContent className="pt-5">
              <form onSubmit={onProfileSubmit} className="flex flex-col gap-4" noValidate>
                <ApiErrorMessage error={updateProfile.error} />
                <div className="grid gap-4 sm:grid-cols-2">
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
            <CardHeader className="border-b border-border/70 pb-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <KeyRoundIcon className="size-4 text-primary" /> Password
                </CardTitle>
                <p className="mt-1 text-[0.6875rem] text-muted-foreground">
                  Use at least 8 characters with upper and lower case letters and a number.
                </p>
              </div>
            </CardHeader>
            <CardContent className="pt-5">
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
              <p className="flex items-start gap-2 border-t border-border pt-3 text-[0.625rem] leading-relaxed text-muted-foreground">
                <ActivityIcon className="mt-0.5 size-3 shrink-0 text-primary" />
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
