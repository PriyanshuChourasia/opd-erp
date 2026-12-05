import { z } from "zod";

export const roleFormSchema = z.object({
  name: z.string().trim().min(2, "Enter a role name").max(40, "Keep the name under 40 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Describe what this role is for")
    .max(180, "Keep the description under 180 characters"),
  permissions: z.array(z.string()).min(1, "Select at least one permission"),
});

export type RoleFormValues = z.infer<typeof roleFormSchema>;
