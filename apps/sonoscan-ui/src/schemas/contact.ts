import { z } from "zod";

export const CONTACT_TOPICS = [
  "Booking a test",
  "Home sample collection",
  "Report access",
  "Prescription upload",
  "Something else",
] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80, "Name is too long"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.union([
    z.literal(""),
    z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number"),
  ]),
  topic: z.string().min(1, "Choose a topic"),
  message: z
    .string()
    .trim()
    .min(20, "Tell us a little more — at least 20 characters")
    .max(1200, "Keep this under 1,200 characters"),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
