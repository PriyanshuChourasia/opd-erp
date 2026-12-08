import { z } from "zod";

import { DOCUMENT_TYPES, DOCUMENT_VISIBILITIES } from "./search";

export const documentMetadataSchema = z.object({
  displayName: z.string().trim().max(200).optional(),
  categoryId: z.string().optional(),
  documentType: z.enum(DOCUMENT_TYPES),
  visibility: z.enum(DOCUMENT_VISIBILITIES),
  status: z.enum(["active", "archived"]),
  notes: z.string().trim().max(1000).optional(),
});

export type DocumentMetadataValues = z.infer<typeof documentMetadataSchema>;

/**
 * Mirrors the backend allow-list in config/documents.php. The server remains
 * authoritative; this list only drives the category configuration UI.
 */
export const MIME_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "application/pdf", label: "PDF" },
  { value: "image/jpeg", label: "JPEG image" },
  { value: "image/png", label: "PNG image" },
  { value: "image/webp", label: "WebP image" },
  { value: "image/gif", label: "GIF image" },
  { value: "image/tiff", label: "TIFF image" },
  { value: "application/dicom", label: "DICOM" },
  { value: "text/plain", label: "Plain text" },
  { value: "text/csv", label: "CSV" },
  { value: "application/msword", label: "Word (legacy)" },
  {
    value: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    label: "Word (.docx)",
  },
  { value: "application/vnd.ms-excel", label: "Excel (legacy)" },
  {
    value: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    label: "Excel (.xlsx)",
  },
];

export const categoryFormSchema = z.object({
  name: z.string().trim().min(2, "Enter a category name").max(120),
  slug: z
    .string()
    .trim()
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens")
    .optional()
    .or(z.literal("")),
  description: z.string().trim().max(1000).optional(),
  allowedMimeTypes: z.array(z.string()),
  maxFileSizeKb: z
    .string()
    .trim()
    .regex(/^\d*$/, "Enter a whole number of kilobytes")
    .optional(),
  isActive: z.boolean(),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
