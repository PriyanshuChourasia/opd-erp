import { z } from "zod";

import type { DocumentKind, DocumentListParams, DocumentStatus } from "./types";

export const documentsSearchSchema = z.object({
  page: z.coerce.number().int().min(1).optional().catch(undefined),
  size: z.coerce.number().int().min(5).max(50).optional().catch(undefined),
  q: z.string().trim().max(80).optional().catch(undefined),
  kind: z.enum(["all", "pdf", "doc", "sheet", "image", "archive", "text"]).optional().catch(undefined),
  status: z.enum(["all", "ready", "processing", "failed"]).optional().catch(undefined),
  sort: z.enum(["name", "uploadedAt", "sizeBytes"]).optional().catch(undefined),
  dir: z.enum(["asc", "desc"]).optional().catch(undefined),
});

export type DocumentsSearch = z.infer<typeof documentsSearchSchema>;

export function toDocumentListParams(search: DocumentsSearch): DocumentListParams {
  return {
    page: search.page ?? 1,
    pageSize: search.size ?? 10,
    search: search.q,
    kind: (search.kind as DocumentKind | "all" | undefined) ?? "all",
    status: (search.status as DocumentStatus | "all" | undefined) ?? "all",
    sort: search.sort ?? "uploadedAt",
    direction: search.dir ?? "desc",
  };
}
