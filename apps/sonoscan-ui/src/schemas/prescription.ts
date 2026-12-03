import { z } from "zod";

export const MAX_PRESCRIPTION_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_PRESCRIPTION_TYPES = ["application/pdf", "image/jpeg", "image/png"];

export const prescriptionSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80, "Name is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number"),
  city: z.string().min(1, "Choose a city"),
  notes: z.string().trim().max(300, "Keep notes under 300 characters"),
  files: z
    .array(
      z.custom<File>(
        (value) => value instanceof File,
        "Attach a prescription file",
      ),
    )
    .min(1, "Attach at least one prescription")
    .max(3, "Attach up to 3 files")
    .superRefine((files, ctx) => {
      files.forEach((file, index) => {
        if (!ACCEPTED_PRESCRIPTION_TYPES.includes(file.type)) {
          ctx.addIssue({
            code: "custom",
            path: [index],
            message: "Use a PDF, JPG or PNG file",
          });
        }
        if (file.size > MAX_PRESCRIPTION_BYTES) {
          ctx.addIssue({
            code: "custom",
            path: [index],
            message: "Each file must be under 5 MB",
          });
        }
      });
    }),
});

export type PrescriptionFormValues = z.infer<typeof prescriptionSchema>;
