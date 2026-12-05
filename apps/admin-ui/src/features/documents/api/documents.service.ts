import { apiGet, apiPost } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { isMockMode } from "@/config/site";
import { db, delay, nextId, paginate, recordActivity } from "@/mocks/store";
import type {
  CreateDocumentInput,
  DocumentItem,
  DocumentListParams,
  DocumentsService,
} from "../types";

function sortDocuments(items: DocumentItem[], params: DocumentListParams): DocumentItem[] {
  const key = params.sort ?? "uploadedAt";
  const direction = params.direction ?? "desc";
  const factor = direction === "asc" ? 1 : -1;

  return [...items].sort((a, b) => {
    if (key === "name") return a.name.localeCompare(b.name) * factor;
    if (key === "sizeBytes") return (a.sizeBytes - b.sizeBytes) * factor;
    return a.uploadedAt.localeCompare(b.uploadedAt) * factor;
  });
}

const mockDocumentsService: DocumentsService = {
  async list(params) {
    await delay();
    const search = params.search?.trim().toLowerCase() ?? "";
    const filtered = db.documents.filter((document) => {
      const matchesSearch =
        !search ||
        document.name.toLowerCase().includes(search) ||
        document.ownerName.toLowerCase().includes(search) ||
        document.tags.some((tag) => tag.toLowerCase().includes(search));
      const matchesKind =
        !params.kind || params.kind === "all" || document.kind === params.kind;
      const matchesStatus =
        !params.status || params.status === "all" || document.status === params.status;
      return matchesSearch && matchesKind && matchesStatus;
    });

    return paginate(
      sortDocuments(filtered, params),
      params.page ?? 1,
      Math.min(Math.max(params.pageSize ?? 10, 5), 50),
    );
  },

  async get(id) {
    await delay(160, 280);
    return db.documents.find((document) => document.id === id) ?? null;
  },

  async create(input: CreateDocumentInput) {
    await delay(420, 700);
    if (!input.name.trim()) {
      throw new ApiError({
        status: 422,
        code: "invalid_document_name",
        message: "A document name is required.",
      });
    }
    const now = new Date().toISOString();
    const document: DocumentItem = {
      id: nextId("doc"),
      name: input.name.trim(),
      kind: input.kind,
      mimeType: input.mimeType,
      sizeBytes: Math.max(0, input.sizeBytes),
      ownerId: input.ownerId,
      ownerName: input.ownerName,
      status: "ready",
      uploadedAt: now,
      updatedAt: now,
      description: input.description.trim(),
      tags: [...new Set(input.tags.map((tag) => tag.trim()).filter(Boolean))],
    };
    db.documents.unshift(document);
    recordActivity({
      actor: input.ownerName,
      action: "uploaded",
      target: document.name,
      kind: "document",
    });
    return document;
  },
};

const httpDocumentsService: DocumentsService = {
  list: (params) => apiGet("/documents", { params }),
  async get(id) {
    try {
      return await apiGet<DocumentItem>(`/documents/${encodeURIComponent(id)}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }
  },
  create: (input) => apiPost<DocumentItem, CreateDocumentInput>("/documents", input),
};

export const documentsService: DocumentsService = isMockMode
  ? mockDocumentsService
  : httpDocumentsService;
