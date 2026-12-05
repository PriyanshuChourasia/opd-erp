import * as React from "react";
import { useNavigate } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeftIcon, Loader2Icon } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api/errors";
import { PERMISSION_GROUPS } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import { useCreateRole } from "./hooks";
import { roleFormSchema, type RoleFormValues } from "./schemas";

export function RoleCreatePage() {
  const navigate = useNavigate();
  const create = useCreateRole();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: { name: "", description: "", permissions: [] },
  });
  const selected = watch("permissions");

  function togglePermission(permission: string, checked: boolean) {
    const next = checked
      ? [...selected, permission]
      : selected.filter((value) => value !== permission);
    setValue("permissions", next, { shouldValidate: true, shouldDirty: true });
  }

  function toggleGroup(permissions: string[], checked: boolean) {
    const next = checked
      ? [...new Set([...selected, ...permissions])]
      : selected.filter((value) => !permissions.includes(value));
    setValue("permissions", next, { shouldValidate: true, shouldDirty: true });
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      const role = await create.mutateAsync(values);
      toast.success(`${role.name} was created`);
      await navigate({ to: "/roles/$roleId", params: { roleId: role.id } });
    } catch {
      // The mutation error is shown below.
    }
  });

  const errorMessage = create.error instanceof ApiError ? create.error.message : null;
  const busy = isSubmitting || create.isPending;

  return (
    <div className="animate-fade-up">
      <button
        type="button"
        onClick={() => void navigate({ to: "/roles" })}
        className="mb-4 inline-flex items-center gap-1.5 text-[0.6875rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-3.5" /> All roles
      </button>
      <PageHeader
        eyebrow="Access · New role"
        title="Create a role"
        description="Name the policy, describe its purpose and select the permissions it grants."
      />

      <form onSubmit={onSubmit} noValidate className="mt-5 max-w-3xl">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Role details</CardTitle>
              <CardDescription>
                Permissions are additive. Workspace administrators should review scope before
                assigning a role.
              </CardDescription>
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
                <Label htmlFor="role-name">Role name</Label>
                <Input
                  id="role-name"
                  placeholder="e.g. Content reviewer"
                  aria-invalid={Boolean(errors.name)}
                  {...register("name")}
                />
                {errors.name ? (
                  <p className="text-[0.6875rem] text-destructive">{errors.name.message}</p>
                ) : null}
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="role-description">Description</Label>
                <Textarea
                  id="role-description"
                  placeholder="What should someone in this role be able to do?"
                  className="min-h-20"
                  aria-invalid={Boolean(errors.description)}
                  {...register("description")}
                />
                {errors.description ? (
                  <p className="text-[0.6875rem] text-destructive">
                    {errors.description.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div>
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-[0.8125rem] font-medium">Permissions</p>
                  <p className="mt-0.5 text-[0.6875rem] text-muted-foreground">
                    {selected.length} selected
                  </p>
                </div>
                {errors.permissions ? (
                  <p className="text-[0.6875rem] text-destructive">
                    {errors.permissions.message}
                  </p>
                ) : null}
              </div>

              <div className="mt-3 grid gap-2 md:grid-cols-2">
                {PERMISSION_GROUPS.map((group) => {
                  const groupIds = group.permissions.map((permission) => permission.id);
                  const allSelected = groupIds.every((id) => selected.includes(id));
                  const someSelected = groupIds.some((id) => selected.includes(id));
                  return (
                    <div
                      key={group.id}
                      className="rounded-lg border border-border bg-muted/20 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[0.75rem] font-medium">{group.label}</p>
                          <p className="mt-0.5 text-[0.625rem] text-muted-foreground">
                            {group.description}
                          </p>
                        </div>
                        <label className="flex shrink-0 items-center gap-1.5 text-[0.625rem] text-muted-foreground">
                          <Checkbox
                            checked={allSelected ? true : someSelected ? "indeterminate" : false}
                            onCheckedChange={(checked) =>
                              toggleGroup(groupIds, checked === true)
                            }
                            aria-label={`Select all ${group.label} permissions`}
                          />
                          All
                        </label>
                      </div>
                      <div className="mt-3 flex flex-col gap-2">
                        {group.permissions.map((permission) => {
                          const checked = selected.includes(permission.id);
                          return (
                            <label
                              key={permission.id}
                              htmlFor={`permission-${permission.id}`}
                              className={cn(
                                "flex cursor-pointer items-start gap-2 rounded-md px-1 py-1 transition-colors hover:bg-muted/50",
                              )}
                            >
                              <Checkbox
                                id={`permission-${permission.id}`}
                                checked={checked}
                                onCheckedChange={(value) =>
                                  togglePermission(permission.id, value === true)
                                }
                                className="mt-0.5"
                              />
                              <span>
                                <span className="block text-[0.6875rem] font-medium">
                                  {permission.label}
                                </span>
                                <span className="block text-[0.625rem] text-muted-foreground">
                                  {permission.description}
                                </span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
          <CardFooter className="justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => void navigate({ to: "/roles" })}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? <Loader2Icon className="animate-spin" /> : null}
              {busy ? "Creating…" : "Create role"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
