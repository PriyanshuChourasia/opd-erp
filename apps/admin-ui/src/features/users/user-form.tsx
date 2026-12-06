import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeftIcon, Loader2Icon, ShieldCheckIcon, UserRoundIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAuthSession } from "@/features/auth/auth-store";
import { useCan } from "@/features/auth/use-can";
import { useRoles } from "@/features/roles/hooks";
import { ApiError } from "@/lib/api/errors";
import { usersService } from "./api/users.service";
import { useAssignUserRoles, useCreateUser, useUpdateUser } from "./hooks";
import { userFormSchema, type UserFormValues } from "./schemas";
import type { AdminUser } from "./types";

function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-[0.6875rem] text-destructive">{message}</p>;
}

export function UserForm({
  user,
  onCancel,
  onSuccess,
}: {
  user?: AdminUser;
  onCancel: () => void;
  onSuccess: (user: AdminUser) => void;
}) {
  const isEdit = Boolean(user);
  const session = useAuthSession();
  const canAssignRoles = useCan("users.roles.sync");
  const rolesQuery = useRoles();
  const create = useCreateUser();
  const update = useUpdateUser(user?.id ?? "");
  const assignRoles = useAssignUserRoles(user?.id ?? "");
  const [formError, setFormError] = React.useState<string | null>(null);

  const isSelf = Boolean(user && session?.user.id === user.id);
  const roles = rolesQuery.data ?? [];

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      password: "",
      confirmPassword: "",
      isActive: user?.is_active ?? true,
      roleIds: user?.roles.map((role) => role.id) ?? [],
    },
  });

  const busy = isSubmitting || create.isPending || update.isPending || assignRoles.isPending;

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);

    if (!isEdit && !values.password) {
      setError("password", { message: "Enter a password for the new account" });
      return;
    }

    const passwordInput =
      values.password && values.confirmPassword
        ? {
            password: values.password,
            password_confirmation: values.confirmPassword,
          }
        : {};

    try {
      if (user) {
        const updated = await update.mutateAsync({
          name: values.name,
          email: values.email,
          is_active: values.isActive,
          ...passwordInput,
        });

        if (canAssignRoles && !isSelf) {
          const currentRoleIds = user.roles.map((role) => role.id);
          const changed =
            values.roleIds.length !== currentRoleIds.length ||
            values.roleIds.some((id) => !currentRoleIds.includes(id));
          if (changed) await assignRoles.mutateAsync(values.roleIds);
        }

        toast.success("User updated");
        onSuccess(updated);
        return;
      }

      const created = await create.mutateAsync({
        name: values.name,
        email: values.email,
        password: values.password ?? "",
        password_confirmation: values.confirmPassword ?? "",
        is_active: values.isActive,
      });

      if (canAssignRoles && values.roleIds.length > 0) {
        try {
          await usersService.assignRoles(created.id, values.roleIds);
        } catch (error) {
          toast.warning("User created, but roles could not be assigned.", {
            description:
              error instanceof ApiError ? error.message : "Assign roles from the user page.",
          });
        }
      }

      toast.success("User created");
      onSuccess(created);
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "The account could not be saved.";
      setFormError(message);
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex w-fit items-center gap-1.5 text-[0.6875rem] font-semibold text-primary underline-offset-4 transition-colors hover:underline"
      >
        <ArrowLeftIcon className="size-3.5" /> {isEdit ? "Back to user" : "Back to users"}
      </button>

      <div className="grid items-start gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader className="border-b border-border/70 pb-4">
            <div className="flex items-start gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-primary/10 bg-accent/60 text-primary">
                <UserRoundIcon className="size-4" />
              </span>
              <div>
                <CardTitle>{isEdit ? "Account details" : "New account"}</CardTitle>
                <p className="mt-1 text-[0.6875rem] text-muted-foreground">
                  {isEdit ? "Update profile and sign-in state." : "Create a user with a password."}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-5 pt-5">
            {formError ? (
              <div
                role="alert"
                className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-[0.75rem] leading-relaxed text-destructive"
              >
                {formError}
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="user-name">Full name</Label>
                <Input
                  id="user-name"
                  placeholder="e.g. Alex Morgan"
                  autoComplete="off"
                  aria-invalid={Boolean(errors.name)}
                  {...register("name")}
                />
                <FormError message={errors.name?.message} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="user-email">Email address</Label>
                <Input
                  id="user-email"
                  type="email"
                  placeholder="alex@organization.org"
                  autoComplete="off"
                  aria-invalid={Boolean(errors.email)}
                  {...register("email")}
                />
                <FormError message={errors.email?.message} />
              </div>
            </div>

            <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="user-password">
                  {isEdit ? "New password" : "Password"}
                  {isEdit ? (
                    <span className="font-normal text-muted-foreground">(optional)</span>
                  ) : null}
                </Label>
                <Input
                  id="user-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder={isEdit ? "Leave blank to keep current" : "At least 8 characters"}
                  aria-invalid={Boolean(errors.password)}
                  {...register("password")}
                />
                <FormError message={errors.password?.message} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="user-password-confirm">Confirm password</Label>
                <Input
                  id="user-password-confirm"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Repeat the password"
                  aria-invalid={Boolean(errors.confirmPassword)}
                  {...register("confirmPassword")}
                />
                <FormError message={errors.confirmPassword?.message} />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
              <div>
                <p className="text-[0.8125rem] font-medium">Account active</p>
                <p className="mt-0.5 text-[0.6875rem] text-muted-foreground">
                  Inactive accounts cannot sign in.
                </p>
              </div>
              <Controller
                control={control}
                name="isActive"
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    aria-label="Account active"
                  />
                )}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-border/70 pb-4">
            <div className="flex items-start gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-primary/10 bg-accent/60 text-primary">
                <ShieldCheckIcon className="size-4" />
              </span>
              <div>
                <CardTitle>Role assignment</CardTitle>
                <p className="mt-1 text-[0.6875rem] text-muted-foreground">
                  Grant access through reusable policies.
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 pt-5">
            {!canAssignRoles ? (
              <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">
                Your account cannot assign roles. Existing roles stay unchanged.
              </p>
            ) : isSelf ? (
              <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">
                You cannot change your own roles. Ask another administrator.
              </p>
            ) : rolesQuery.isError ? (
              <p className="text-[0.6875rem] leading-relaxed text-destructive">
                Roles could not be loaded.
              </p>
            ) : (
              <>
                {roles.map((role) => {
                  const id = `assign-role-${role.id}`;
                  return (
                    <Controller
                      key={role.id}
                      control={control}
                      name="roleIds"
                      render={({ field }) => {
                        const checked = field.value.includes(role.id);
                        return (
                          <div
                            className={
                              checked
                                ? "flex items-start gap-2.5 rounded-xl border border-primary/20 bg-accent/40 px-3 py-2.5"
                                : "flex items-start gap-2.5 rounded-xl border border-border/80 bg-card px-3 py-2.5 transition-colors hover:bg-muted/35"
                            }
                          >
                            <Checkbox
                              id={id}
                              checked={checked}
                              onCheckedChange={(value) =>
                                field.onChange(
                                  value === true
                                    ? [...field.value, role.id]
                                    : field.value.filter((roleId) => roleId !== role.id),
                                )
                              }
                              className="mt-0.5"
                            />
                            <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer">
                              <span className="block text-[0.75rem] font-medium">
                                {role.display_name || role.name}
                              </span>
                              <span className="mt-0.5 block text-[0.625rem] leading-relaxed text-muted-foreground">
                                {role.description || `${role.permission_count ?? 0} permissions`}
                              </span>
                            </label>
                          </div>
                        );
                      }}
                    />
                  );
                })}
                {roles.length === 0 ? (
                  <p className="text-[0.6875rem] text-muted-foreground">No roles available.</p>
                ) : (
                  <p className="mt-1 border-t border-border pt-3 text-[0.625rem] leading-relaxed text-muted-foreground">
                    Roles can be adjusted later. The API limits assignments to your own permission
                    scope.
                  </p>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end gap-2 rounded-2xl border border-border bg-card p-3 shadow-card">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? <Loader2Icon className="animate-spin" /> : null}
          {busy ? "Saving…" : isEdit ? "Save changes" : "Create user"}
        </Button>
      </div>
    </form>
  );
}
