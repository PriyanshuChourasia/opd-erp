import {
  apiDelete,
  apiGet,
  apiGetBlob,
  apiPatch,
  apiPost,
  apiPut,
  apiUpload,
  apiUploadPut,
} from "@/lib/api/client";
import { toPaginated } from "@/lib/api/pagination";
import type { PaginatedEnvelope, ResourceEnvelope } from "@/types/api";
import type {
  AdminDocument,
  DocumentAccessCandidate,
  DocumentAccessGrant,
  DocumentAuditEvent,
  DocumentCategoriesService,
  DocumentCategory,
  DocumentCategoryInput,
  DocumentHealth,
  DocumentListParams,
  DocumentShareLink,
  DocumentStats,
  DocumentVersion,
  DocumentsService,
  UpdateDocumentInput,
  UploadDocumentInput,
  UploadOptions,
} from "../types";

function listQuery(params: DocumentListParams) {
  return {
    page: params.page ?? 1,
    per_page: params.pageSize ?? 10,
    search: params.search?.trim() || undefined,
    category: params.categoryId || undefined,
    mime: params.mime || undefined,
    type: params.type || undefined,
    status: params.status || undefined,
    visibility: params.visibility || undefined,
    trashed: params.trashed || undefined,
    from: params.from || undefined,
    to: params.to || undefined,
    sort: params.sort || undefined,
    direction: params.direction || undefined,
  };
}

function uploadConfig(options?: UploadOptions) {
  return {
    signal: options?.signal,
    onUploadProgress: (event: { loaded: number; total?: number }) => {
      if (!options?.onProgress || !event.total) return;
      options.onProgress(Math.min(1, event.loaded / event.total));
    },
  };
}

function documentForm(input: UploadDocumentInput): FormData {
  const form = new FormData();
  form.append("file", input.file);
  if (input.displayName?.trim()) form.append("display_name", input.displayName.trim());
  if (input.categoryId) form.append("category_id", input.categoryId);
  if (input.documentType) form.append("document_type", input.documentType);
  if (input.visibility) form.append("visibility", input.visibility);
  return form;
}

export const documentsService: DocumentsService = {
  async list(params) {
    const response = await apiGet<PaginatedEnvelope<AdminDocument>>("/v1/documents", {
      params: listQuery(params),
    });
    return toPaginated(response);
  },

  async get(id) {
    const response = await apiGet<ResourceEnvelope<AdminDocument>>(
      `/v1/documents/${encodeURIComponent(id)}`,
    );
    return response.data;
  },

  async upload(input, options) {
    const response = await apiUpload<ResourceEnvelope<AdminDocument>>(
      "/v1/documents",
      documentForm(input),
      uploadConfig(options),
    );
    return response.data;
  },

  async update(id, input: UpdateDocumentInput) {
    const response = await apiPatch<ResourceEnvelope<AdminDocument>, UpdateDocumentInput>(
      `/v1/documents/${encodeURIComponent(id)}`,
      input,
    );
    return response.data;
  },

  async replaceContent(id, file, options) {
    const form = new FormData();
    form.append("file", file);
    const response = await apiUploadPut<ResourceEnvelope<AdminDocument>>(
      `/v1/documents/${encodeURIComponent(id)}/content`,
      form,
      uploadConfig(options),
    );
    return response.data;
  },

  async remove(id) {
    await apiDelete<{ status: string; message: string }>(
      `/v1/documents/${encodeURIComponent(id)}`,
    );
  },

  async restore(id) {
    const response = await apiPost<ResourceEnvelope<AdminDocument>, Record<string, never>>(
      `/v1/documents/${encodeURIComponent(id)}/restore`,
      {},
    );
    return response.data;
  },

  download(id, options) {
    return apiGetBlob(`/v1/documents/${encodeURIComponent(id)}/download`, {
      signal: options?.signal,
    });
  },

  preview(id, options) {
    return apiGetBlob(`/v1/documents/${encodeURIComponent(id)}/preview`, {
      signal: options?.signal,
    });
  },

  async createShareLink(id, minutes) {
    const response = await apiPost<ResourceEnvelope<DocumentShareLink>, Record<string, never>>(
      `/v1/documents/${encodeURIComponent(id)}/link`,
      {},
      { params: minutes ? { minutes } : undefined },
    );
    return response.data;
  },

  async versions(id, params) {
    const response = await apiGet<PaginatedEnvelope<DocumentVersion>>(
      `/v1/documents/${encodeURIComponent(id)}/versions`,
      { params: { page: params?.page ?? 1, per_page: params?.pageSize ?? 20 } },
    );
    return toPaginated(response);
  },

  downloadVersion(id, version) {
    return apiGetBlob(
      `/v1/documents/${encodeURIComponent(id)}/versions/${encodeURIComponent(String(version))}/download`,
    );
  },

  async access(id) {
    const response = await apiGet<PaginatedEnvelope<DocumentAccessGrant>>(
      `/v1/documents/${encodeURIComponent(id)}/access`,
      { params: { per_page: 100 } },
    );
    return toPaginated(response);
  },

  async syncAccess(id, userIds) {
    const response = await apiPut<ResourceEnvelope<DocumentAccessGrant[]>, { users: string[] }>(
      `/v1/documents/${encodeURIComponent(id)}/access`,
      { users: userIds },
    );
    return response.data;
  },

  async accessCandidates(search) {
    const response = await apiGet<ResourceEnvelope<DocumentAccessCandidate[]>>(
      "/v1/documents/access/candidates",
      { params: { search: search?.trim() || undefined } },
    );
    return response.data;
  },

  async audit(id, params) {
    const response = await apiGet<PaginatedEnvelope<DocumentAuditEvent>>(
      `/v1/documents/${encodeURIComponent(id)}/audit`,
      { params: { page: params?.page ?? 1, per_page: params?.pageSize ?? 25 } },
    );
    return toPaginated(response);
  },

  async stats() {
    const response = await apiGet<ResourceEnvelope<DocumentStats>>("/v1/documents/stats");
    return response.data;
  },

  async health() {
    const response = await apiGet<ResourceEnvelope<DocumentHealth>>(
      "/v1/documents/storage/health",
    );
    return response.data;
  },
};

export const documentCategoriesService: DocumentCategoriesService = {
  async list(params) {
    const response = await apiGet<PaginatedEnvelope<DocumentCategory>>(
      "/v1/documents/categories",
      {
        params: {
          per_page: params?.pageSize ?? 100,
          search: params?.search?.trim() || undefined,
          status: params?.status,
        },
      },
    );
    return toPaginated(response);
  },

  async create(input: DocumentCategoryInput) {
    const response = await apiPost<ResourceEnvelope<DocumentCategory>, DocumentCategoryInput>(
      "/v1/documents/categories",
      input,
    );
    return response.data;
  },

  async update(id, input) {
    const response = await apiPatch<
      ResourceEnvelope<DocumentCategory>,
      Partial<DocumentCategoryInput>
    >(`/v1/documents/categories/${encodeURIComponent(id)}`, input);
    return response.data;
  },

  async remove(id) {
    await apiDelete<{ status: string; message: string }>(
      `/v1/documents/categories/${encodeURIComponent(id)}`,
    );
  },
};
