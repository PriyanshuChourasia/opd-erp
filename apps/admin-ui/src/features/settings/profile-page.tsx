import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckIcon, Loader2Icon } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { UserAvatar } from "@/components/shared/user-avatar";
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
import { useAuthSession } from "@/features/auth/auth-store";
import { useUpdateProfile } from "@/features/auth/hooks";
import { profileSchema, type ProfileValues } from "@/features/auth/schemas";
import { ApiError } from "@/lib/api/errors";
import { permissionLabel } from "@/lib/permissions";

export function SettingsProfilePage() {
  const session = useAuthSession();
  const update = useUpdateProfile();
  const user = session?.user;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      title: user?.title ?? "",
    },
  });

  React.useEffect(() => {
    if (!user) return;
    reset({ name: user.name, email: user.email, title: user.title });
  }, [reset, user]);

  if (!user) return null;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await update.mutateAsync({ user, input: values });
      toast.success("Profile updated for this demo session", {
        description: "A real backend must persist and verify the new email address.",
      });
    } catch {
      // Error rendered below.
    }
  });

  const errorMessage = update.error instanceof ApiError ? update.error.message : null;
  const busy = isSubmitting || update.isPending;

  return (
    <div className="flex flex-col gap-3">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Personal profile</CardTitle>
            <CardDescription>
              This updates the in-memory demo session. No identity provider is contacted.
            </CardDescription>
          </div>
          <Badge variant="outline">{user.roleName}</Badge>
        </CardHeader>
        <CardContent className="pt-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="flex flex-col items-center gap-2">
              <UserAvatar name={user.name} size="lg" className="size-14 text-base" />
              <p className="text-[0.625rem] text-muted-foreground">Initials avatar</p>
            </div>
            <form onSubmit={onSubmit} noValidate className="flex min-w-0 flex-1 flex-col gap-4">
              {errorMessage ? (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-[0.75rem] text-destructive"
                >
                  {errorMessage}
                </div>
              ) : null}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="profile-name">Full name</Label>
                <Input
                  id="profile-name"
                  aria-invalid={Boolean(errors.name)}
                  {...register("name")}
                />
                {errors.name ? (
                  <p className="text-[0.6875rem] text-destructive">{errors.name.message}</p>
                ) : null}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="profile-email">Email</Label>
                  <Input
                    id="profile-email"
                    type="email"
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    {...register("email")}
                  />
                  {errors.email ? (
                    <p className="text-[0.6875rem] text-destructive">{errors.email.message}</p>
                  ) : null}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="profile-title">Title</Label>
                  <Input
                    id="profile-title"
                    aria-invalid={Boolean(errors.title)}
                    {...register("title")}
                  />
                  {errors.title ? (
                    <p className="text-[0.6875rem] text-destructive">{errors.title.message}</p>
                  ) : null}
                </div>
              </div>
              <div className="flex justify-end">
                <Button type="submit" size="sm" disabled={busy}>
                  {busy ? <Loader2Icon className="animate-spin" /> : <CheckIcon />}
                  {busy ? "Saving…" : "Save profile"}
                </Button>
              </div>
            </form>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Effective permissions</CardTitle>
            <CardDescription>
              Derived from the current demo role. Backend authorization remains authoritative.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="flex flex-wrap gap-1.5">
            {user.permissions.includes("*") ? (
              <Badge variant="accent">All workspace permissions</Badge>
            ) : (
              user.permissions.map((permission) => (
                <Badge key={permission} variant="outline" className="font-normal">
                  {permissionLabel(permission)}
                </Badge>
              ))
            )}
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <p className="rounded-md bg-muted/40 px-3 py-2 text-[0.6875rem] text-muted-foreground">
              Role: <span className="font-medium text-foreground">{user.roleName}</span>
            </p>
            <p className="rounded-md bg-muted/40 px-3 py-2 text-[0.6875rem] text-muted-foreground">
              Auth mode: <span className="font-medium text-foreground">Isolated demo adapter</span>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
