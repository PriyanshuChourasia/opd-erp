import { z } from "zod";

export const userFormSchema = z.object({
  name: z.string().trim().min(2, "Enter the user's full name").max(80, "Name is too long"),
  email: z.string().trim().min(1, "Enter an email address").email("Enter a valid email address"),
  title: z.string().trim().min(2, "Enter a role or title").max(80, "Title is too long"),
  roleId: z.string().min(1, "Choose a role"),
  status: z.enum(["active", "invited", "suspended"]),
});

export type UserFormValues = z.infer<typeof userFormSchema>;
