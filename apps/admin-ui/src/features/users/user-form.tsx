import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeftIcon, Loader2Icon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ApiError } from "@/lib/api/errors";
import type { Role } from "@/features/roles/types";
import { useCreateUser, useUpdateUser } from "./hooks";
import { userFormSchema, type UserFormValues } from "./schemas";
import type { AdminUser, CreateUserInput, UpdateUserInput } from "./types";

function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-[0.6875rem] text-destructive">{message}</p>;
}

export function UserForm({
  user,
  roles,
  onCancel,
  onSuccess,
}: {
  user?: AdminUser;
  roles: Role[];
  onCancel: () => void;
  onSuccess: (user: AdminUser) => void;
}) {
  const create = useCreateUser();
  const update = useUpdateUser(user?.id ?? "");
  const mutation = user ? update : create;
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      title: user?.title ?? "",
      roleId:
        user?.roleId ??
        roles.find((role) => role.name === "Contributor")?.id ??
        roles[0]?.id ??
        "",
      status: user?.status ?? "invited",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const input = {
        name: values.name,
        email: values.email,
        title: values.title,
        roleId: values.roleId,
        status: values.status,
      };
      const saved = user
        ? await update.mutateAsync(input satisfies UpdateUserInput)
        : await create.mutateAsync(input satisfies CreateUserInput);
      toast.success(user ? "User updated" : "User added to the demo workspace");
      onSuccess(saved);
    } catch {
      // The mutation error is rendered below.
    }
  });

  const errorMessage =
    mutation.error instanceof ApiError ? mutation.error.message : null;
  const busy = isSubmitting || mutation.isPending;

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-2xl">
      <div className="mb-4">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-[0.6875rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeftIcon className="size-3.5" /> {user ? "Back to user" : "Back to users"}
        </button>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>{user ? "Edit user details" : "New workspace user"}</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Profile details and role assignment. Access is enforced by the backend, not this
              form.
            </p>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {errorMessage ? (
            <div
              role="alert"
              className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-[0.75rem] text-destructive"
            >
              {errorMessage}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="user-name">Full name</Label>
              <Input
                id="user-name"
                placeholder="e.g. Alex Morgan"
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
                placeholder="alex@company.com"
                aria-invalid={Boolean(errors.email)}
                {...register("email")}
              />
              <FormError message={errors.email?.message} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="user-title">Title</Label>
            <Input
              id="user-title"
              placeholder="e.g. Operations associate"
              aria-invalid={Boolean(errors.title)}
              {...register("title")}
            />
            <FormError message={errors.title?.message} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="user-role">Role</Label>
              <Controller
                control={control}
                name="roleId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="user-role" aria-invalid={Boolean(errors.roleId)}>
                      <SelectValue placeholder="Choose a role" />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((role) => (
                        <SelectItem key={role.id} value={role.id}>
                          {role.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FormError message={errors.roleId?.message} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="user-status">Account status</Label>
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="user-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="invited">Invited</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? <Loader2Icon className="animate-spin" /> : null}
            {busy ? "Saving…" : user ? "Save changes" : "Create user"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
