import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeftIcon, CheckIcon, Loader2Icon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useCan } from "@/features/auth/use-can";
import { useAllPermissions } from "@/features/permissions/hooks";
import type { Permission } from "@/features/permissions/types";
import { ApiError } from "@/lib/api/errors";
import { useCreateRole, useUpdateRole } from "./hooks";
import { roleSchema, type RoleValues } from "./schemas";
import type { RoleDetail } from "./types";

function groupPermissions(permissions: Permission[]): Array<[string, Permission[]]> {
  const groups = new Map<string, Permission[]>();
  for (const permission of permissions) {
    const key = permission.resource || "general";
    const list = groups.get(key) ?? [];
    list.push(permission);
    groups.set(key, list);
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
}

function GroupHeading({ resource, count }: { resource: string; count: number }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <p className="text-[0.6875rem] font-semibold tracking-wide text-foreground capitalize">
        {resource.replace(/[_-]+/g, " ")}
      </p>
      <span className="text-[0.625rem] text-muted-foreground tabular">{count}</span>
    </div>
  );
}

export function RoleForm({
  role,
  onCancel,
  onSuccess,
  showBack = true,
}: {
  role?: RoleDetail;
  onCancel?: () => void;
  onSuccess: (role: RoleDetail) => void;
  showBack?: boolean;
}) {
  const isEdit = Boolean(role);
  const canSyncPermissions = useCan("roles.permissions.sync");
  const permissionsQuery = useAllPermissions();
  const create = useCreateRole();
  const update = useUpdateRole(role?.id ?? "");
  const [formError, setFormError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RoleValues>({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      name: role?.name ?? "",
      displayName: role?.display_name ?? "",
      description: role?.description ?? "",
      permissionIds: role?.permissions.map((permission) => permission.id) ?? [],
    },
  });

  const selected = watch("permissionIds");
  const groups = React.useMemo(
    () => groupPermissions(permissionsQuery.data ?? []),
    [permissionsQuery.data],
  );
  const busy = isSubmitting || create.isPending || update.isPending;

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const permissionIds = canSyncPermissions ? values.permissionIds : [];

      if (role) {
        const saved = await update.mutateAsync({
          name: values.name,
          display_name: values.displayName,
          description: values.description,
          ...(canSyncPermissions ? { permissionIds } : {}),
        });
        toast.success("Role updated");
        onSuccess(saved);
        return;
      }

      const created = await create.mutateAsync({
        name: values.name,
        display_name: values.displayName,
        description: values.description,
        permissionIds,
      });
      toast.success("Role created");
      onSuccess(created);
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "The role could not be saved.");
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {showBack && onCancel ? (
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex w-fit items-center gap-1.5 text-[0.6875rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeftIcon className="size-3.5" /> {isEdit ? "Back to role" : "Back to roles"}
        </button>
      ) : null}

      {formError ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-[0.75rem] leading-relaxed text-destructive"
        >
          {formError}
        </div>
      ) : null}

      <div className="grid items-start gap-4 xl:grid-cols-[1fr_1.3fr]">
        <Card>
          <CardHeader>
            <CardTitle>{isEdit ? "Role details" : "New role"}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="role-name">Identifier</Label>
              <Input
                id="role-name"
                placeholder="e.g. operations_manager"
                autoComplete="off"
                aria-invalid={Boolean(errors.name)}
                {...register("name")}
              />
              <p className="text-[0.625rem] text-muted-foreground">
                Lowercase identifier used by the API and audit logs.
              </p>
              {errors.name ? (
                <p className="text-[0.6875rem] text-destructive">{errors.name.message}</p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="role-display-name">Display name</Label>
              <Input
                id="role-display-name"
                placeholder="e.g. Operations manager"
                autoComplete="off"
                aria-invalid={Boolean(errors.displayName)}
                {...register("displayName")}
              />
              {errors.displayName ? (
                <p className="text-[0.6875rem] text-destructive">{errors.displayName.message}</p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="role-description">Description</Label>
              <textarea
                id="role-description"
                rows={4}
                placeholder="What is this role responsible for?"
                className="w-full resize-y rounded-lg border border-input bg-card px-3 py-2 text-[0.8125rem] text-foreground shadow-[0_1px_1px_rgb(0_0_0/0.02)] transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"
                aria-invalid={Boolean(errors.description)}
                {...register("description")}
              />
              {errors.description ? (
                <p className="text-[0.6875rem] text-destructive">{errors.description.message}</p>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Permissions</CardTitle>
            <span className="text-[0.6875rem] text-muted-foreground tabular">
              {canSyncPermissions ? `${selected.length} selected` : "Restricted"}
            </span>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            {!canSyncPermissions ? (
              <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">
                You can edit role details but not its permissions. Ask an administrator with the
                permission-sync capability.
              </p>
            ) : permissionsQuery.isPending ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Skeleton key={index} className="h-10 w-full" />
                ))}
              </div>
            ) : permissionsQuery.isError ? (
              <p className="text-[0.6875rem] leading-relaxed text-destructive">
                The permission registry could not be loaded.
              </p>
            ) : (
              <>
                <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2">
                  <p className="text-[0.625rem] leading-relaxed text-muted-foreground">
                    Permissions are seeded by the application and cannot be changed here.
                  </p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 shrink-0 px-2 text-[0.625rem]"
                    onClick={() =>
                      setValue(
                        "permissionIds",
                        selected.length === (permissionsQuery.data ?? []).length
                          ? []
                          : (permissionsQuery.data ?? []).map((permission) => permission.id),
                        { shouldDirty: true },
                      )
                    }
                  >
                    {selected.length === (permissionsQuery.data ?? []).length
                      ? "Clear all"
                      : "Select all"}
                  </Button>
                </div>

                <div className="flex max-h-[30rem] flex-col gap-5 overflow-y-auto pr-1">
                  {groups.map(([resource, permissions]) => {
                    const allSelected = permissions.every((permission) =>
                      selected.includes(permission.id),
                    );
                    return (
                      <section key={resource} className="flex flex-col gap-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <GroupHeading resource={resource} count={permissions.length} />
                          <button
                            type="button"
                            onClick={() => {
                              const ids = new Set(selected);
                              permissions.forEach((permission) =>
                                allSelected ? ids.delete(permission.id) : ids.add(permission.id),
                              );
                              setValue("permissionIds", [...ids], { shouldDirty: true });
                            }}
                            className="text-[0.5625rem] font-medium text-accent-strong hover:underline"
                          >
                            {allSelected ? "Clear" : "Select all"}
                          </button>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {permissions.map((permission) => {
                            const id = `permission-${permission.id}`;
                            return (
                              <Controller
                                key={permission.id}
                                control={control}
                                name="permissionIds"
                                render={({ field }) => (
                                  <div className="flex items-start gap-2 rounded-md border border-transparent px-1 py-1 hover:border-border hover:bg-muted/30">
                                    <Checkbox
                                      id={id}
                                      checked={field.value.includes(permission.id)}
                                      onCheckedChange={(value) =>
                                        field.onChange(
                                          value === true
                                            ? [...field.value, permission.id]
                                            : field.value.filter(
                                                (permissionId) => permissionId !== permission.id,
                                              ),
                                        )
                                      }
                                    />
                                    <label htmlFor={id} className="min-w-0 cursor-pointer">
                                      <span className="block truncate text-[0.6875rem] font-medium">
                                        {permission.display_name}
                                      </span>
                                      <span
                                        className="mt-0.5 block truncate font-mono text-[0.5625rem] text-muted-foreground"
                                        title={permission.description ?? permission.name}
                                      >
                                        {permission.name}
                                      </span>
                                    </label>
                                  </div>
                                )}
                              />
                            );
                          })}
                        </div>
                      </section>
                    );
                  })}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end gap-2">
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" disabled={busy}>
          {busy ? <Loader2Icon className="animate-spin" /> : <CheckIcon />}
          {busy ? "Saving…" : isEdit ? "Save role" : "Create role"}
        </Button>
      </div>
    </form>
  );
}
