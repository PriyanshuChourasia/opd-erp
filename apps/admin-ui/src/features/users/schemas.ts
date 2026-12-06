import { z } from "zod";

const optionalPassword = z
  .string()
  .optional()
  .refine((value) => !value || value.length >= 8, "Use at least 8 characters");

export const userFormSchema = z
  .object({
    name: z.string().trim().min(2, "Enter the user's full name").max(255, "Name is too long"),
    email: z.string().trim().email("Enter a valid email address").max(255),
    password: optionalPassword,
    confirmPassword: z.string().optional(),
    isActive: z.boolean(),
    roleIds: z.array(z.string()),
  })
  .refine((values) => !values.password || values.password === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type UserFormValues = z.infer<typeof userFormSchema>;
