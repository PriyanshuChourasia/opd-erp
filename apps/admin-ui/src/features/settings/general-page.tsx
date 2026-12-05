import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { BellIcon, CheckIcon, Loader2Icon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { useTheme } from "@/app/theme-provider";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { workspaceSettingsSchema, type WorkspaceSettingsValues } from "./schemas";

function LocalToggle({
  id,
  title,
  description,
  defaultChecked,
}: {
  id: string;
  title: string;
  description: string;
  defaultChecked?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <div>
        <Label htmlFor={id} className="text-[0.75rem]">
          {title}
        </Label>
        <p className="mt-1 text-[0.6875rem] leading-relaxed text-muted-foreground">{description}</p>
      </div>
      <Switch id={id} defaultChecked={defaultChecked} aria-label={title} />
    </div>
  );
}

export function SettingsGeneralPage() {
  const { theme, setTheme } = useTheme();
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<WorkspaceSettingsValues>({
    resolver: zodResolver(workspaceSettingsSchema),
    defaultValues: {
      name: "Acme workspace",
      slug: "acme",
      timezone: "Asia/Kolkata",
      dateFormat: "MMM d, yyyy",
    },
  });
  const timezone = watch("timezone");
  const dateFormat = watch("dateFormat");

  const onSubmit = handleSubmit(async () => {
    await new Promise((resolve) => setTimeout(resolve, 350));
    toast.success("Preferences applied for this browser session", {
      description: "No workspace settings were saved to a backend.",
    });
  });

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={onSubmit} noValidate>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Workspace</CardTitle>
              <CardDescription>
                General identity and locale. These values are demo-only until the backend
                configuration API exists.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 pt-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="workspace-name">Workspace name</Label>
                <Input id="workspace-name" {...register("name")} />
                {errors.name ? (
                  <p className="text-[0.6875rem] text-destructive">{errors.name.message}</p>
                ) : null}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="workspace-slug">Workspace slug</Label>
                <Input id="workspace-slug" {...register("slug")} />
                {errors.slug ? (
                  <p className="text-[0.6875rem] text-destructive">{errors.slug.message}</p>
                ) : null}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="timezone">Timezone</Label>
                <Select
                  value={timezone}
                  onValueChange={(value) =>
                    setValue("timezone", value, { shouldValidate: true })
                  }
                >
                  <SelectTrigger id="timezone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Asia/Kolkata">Asia/Kolkata (IST)</SelectItem>
                    <SelectItem value="Europe/London">Europe/London</SelectItem>
                    <SelectItem value="America/New_York">America/New_York</SelectItem>
                    <SelectItem value="UTC">UTC</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="date-format">Date format</Label>
                <Select
                  value={dateFormat}
                  onValueChange={(value) =>
                    setValue("dateFormat", value as WorkspaceSettingsValues["dateFormat"], {
                      shouldValidate: true,
                    })
                  }
                >
                  <SelectTrigger id="date-format">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MMM d, yyyy">Dec 5, 2026</SelectItem>
                    <SelectItem value="dd MMM yyyy">05 Dec 2026</SelectItem>
                    <SelectItem value="yyyy-MM-dd">2026-12-05</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit" size="sm" disabled={isSubmitting}>
                {isSubmitting ? <Loader2Icon className="animate-spin" /> : <CheckIcon />}
                {isSubmitting ? "Applying…" : "Apply preferences"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Choose how the control plane looks on this device.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              { value: "light" as const, label: "Light", icon: SunIcon },
              { value: "dark" as const, label: "Dark", icon: MoonIcon },
              { value: "system" as const, label: "System", icon: MonitorIcon },
            ].map((option) => {
              const Icon = option.icon;
              const active = theme === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setTheme(option.value)}
                  aria-pressed={active}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors",
                    active
                      ? "border-foreground/20 bg-muted text-foreground"
                      : "border-border text-muted-foreground hover:bg-muted/40 hover:text-foreground",
                  )}
                >
                  <Icon className="size-4" />
                  <span className="text-[0.75rem] font-medium">{option.label}</span>
                  {active ? <CheckIcon className="ml-auto size-3.5" /> : null}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[0.625rem] text-muted-foreground">
            Theme preference is stored locally in this browser.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>
              Local preferences only. Delivery requires the future event service.
            </CardDescription>
          </div>
          <BellIcon className="size-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="divide-y divide-border pt-2">
          <LocalToggle
            id="notify-access"
            title="Access changes"
            description="Role and permission updates across the workspace."
            defaultChecked
          />
          <LocalToggle
            id="notify-documents"
            title="Document activity"
            description="New uploads, failed processing and storage threshold warnings."
            defaultChecked
          />
          <LocalToggle
            id="notify-security"
            title="Security digest"
            description="A weekly summary of account and policy changes."
          />
        </CardContent>
      </Card>
    </div>
  );
}
