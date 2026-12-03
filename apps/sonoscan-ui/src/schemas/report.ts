import { z } from "zod";

export const reportLookupSchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter the 10-digit mobile number used for the booking"),
  reportId: z
    .string()
    .trim()
    .min(4, "Enter the report ID from your booking confirmation")
    .max(24, "Report IDs are shorter than that"),
});

export type ReportLookupFormValues = z.infer<typeof reportLookupSchema>;
