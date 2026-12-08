import { z } from "zod";

import type { AdminDocument, DocumentListParams } from "./types";

export const DOCUMENT_TYPES = [
  "general",
  "patient",
  "medical_image",
  "report",
  "consent",
  "invoice",
] as const;

export const DOCUMENT_VISIBILITIES = ["private", "restricted", "organization"] as const;

export const DOCUMENT_SORTS = [
  "created_at",
  "updated_at",
  "display_name",
  "size_bytes",
  "version",
] as const;

export const documentsSearchSchema = z.object({
  page: z.coerce.number().int().min(1).optional().catch(undefined),
  size: z.coerce.number().int().min(5).max(50).optional().catch(undefined),
  q: z.string().trim().max(120).optional().catch(undefined),
  category: z.string().trim().max(64).optional().catch(undefined),
  mime: z.string().trim().max(127).optional().catch(undefined),
  type: z.enum(DOCUMENT_TYPES).optional().catch(undefined),
  status: z.enum(["active", "archived"]).optional().catch(undefined),
  visibility: z.enum(DOCUMENT_VISIBILITIES).optional().catch(undefined),
  trashed: z.enum(["only", "with"]).optional().catch(undefined),
  from: z.string().trim().max(10).optional().catch(undefined),
  to: z.string().trim().max(10).optional().catch(undefined),
  sort: z.enum(DOCUMENT_SORTS).optional().catch(undefined),
  dir: z.enum(["asc", "desc"]).optional().catch(undefined),
});

export type DocumentsSearch = z.infer<typeof documentsSearchSchema>;

export function toDocumentListParams(search: DocumentsSearch): DocumentListParams {
  return {
    page: search.page ?? 1,
    pageSize: search.size ?? 10,
    search: search.q,
    categoryId: search.category,
    mime: search.mime,
    type: search.type,
    status: search.status,
    visibility: search.visibility,
    trashed: search.trashed,
    from: search.from,
    to: search.to,
    sort: search.sort ?? "created_at",
    direction: search.dir ?? "desc",
  };
}

export function documentTitle(document: AdminDocument): string {
  return document.display_name?.trim() || document.original_filename;
}

export function documentTypeLabel(type: string): string {
  switch (type) {
    case "medical_image":
      return "Medical image";
    case "patient":
      return "Patient document";
    default:
      return type.charAt(0).toUpperCase() + type.slice(1);
  }
}
