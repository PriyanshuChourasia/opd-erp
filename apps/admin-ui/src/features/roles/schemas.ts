import { z } from "zod";

export const roleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter an identifier")
    .max(255)
    .regex(/^[a-z0-9][a-z0-9._-]*$/, "Use lowercase letters, numbers, dots, dashes or underscores"),
  displayName: z.string().trim().min(2, "Enter a display name").max(255, "Name is too long"),
  description: z.string().trim().max(500, "Keep the description under 500 characters").optional(),
  permissionIds: z.array(z.string()),
});

export type RoleValues = z.infer<typeof roleSchema>;
