import type { Paginated } from "@/types/api";

export type DocumentStatus = "ready" | "processing" | "failed";
export type DocumentKind = "pdf" | "doc" | "sheet" | "image" | "archive" | "text";

export interface DocumentItem {
  id: string;
  name: string;
  kind: DocumentKind;
  mimeType: string;
  sizeBytes: number;
  ownerId: string;
  ownerName: string;
  status: DocumentStatus;
  uploadedAt: string;
  updatedAt: string;
  description: string;
  tags: string[];
}

export interface DocumentListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  kind?: DocumentKind | "all";
  status?: DocumentStatus | "all";
  sort?: "name" | "uploadedAt" | "sizeBytes";
  direction?: "asc" | "desc";
}

export interface CreateDocumentInput {
  name: string;
  kind: DocumentKind;
  mimeType: string;
  sizeBytes: number;
  ownerId: string;
  ownerName: string;
  description: string;
  tags: string[];
}

export interface DocumentsService {
  list(params: DocumentListParams): Promise<Paginated<DocumentItem>>;
  get(id: string): Promise<DocumentItem | null>;
  create(input: CreateDocumentInput): Promise<DocumentItem>;
}
