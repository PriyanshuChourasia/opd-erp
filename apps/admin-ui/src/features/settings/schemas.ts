import { z } from "zod";

export const workspaceSettingsSchema = z.object({
  name: z.string().trim().min(2, "Enter a workspace name").max(60, "Name is too long"),
  slug: z
    .string()
    .trim()
    .min(2, "Enter a workspace slug")
    .max(40, "Slug is too long")
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens only"),
  timezone: z.string().min(1, "Choose a timezone"),
  dateFormat: z.enum(["MMM d, yyyy", "dd MMM yyyy", "yyyy-MM-dd"]),
});

export type WorkspaceSettingsValues = z.infer<typeof workspaceSettingsSchema>;

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z
      .string()
      .min(10, "Use at least 10 characters")
      .regex(/[a-z]/, "Include a lowercase letter")
      .regex(/[A-Z]/, "Include an uppercase letter")
      .regex(/\d/, "Include a number"),
    confirmPassword: z.string().min(1, "Confirm the new password"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type PasswordChangeValues = z.infer<typeof passwordChangeSchema>;
