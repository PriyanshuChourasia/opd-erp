import type { Paginated } from "@/types/api";

export type DocumentVisibility = "private" | "restricted" | "organization";
export type DocumentStatus = "active" | "archived";
export type DocumentType =
  | "general"
  | "patient"
  | "medical_image"
  | "report"
  | "consent"
  | "invoice";
export type DocumentTrashedFilter = "only" | "with";
export type DocumentSort =
  | "created_at"
  | "updated_at"
  | "display_name"
  | "size_bytes"
  | "version";

export interface DocumentCategorySummary {
  id: string;
  name: string;
  slug: string;
}

export interface DocumentOwner {
  id: string;
  name: string;
  email: string;
}

export interface DocumentCapabilities {
  view: boolean;
  update: boolean;
  delete: boolean;
  download: boolean;
  replace_content: boolean;
  manage_access: boolean;
  view_audit: boolean;
}

export interface AdminDocument {
  id: string;
  display_name: string | null;
  original_filename: string;
  mime_type: string;
  extension: string;
  size_bytes: number;
  document_type: DocumentType;
  visibility: DocumentVisibility;
  status: DocumentStatus;
  version: number;
  checksum_sha256: string;
  metadata: Record<string, string> | null;
  category: DocumentCategorySummary | null;
  owner: DocumentOwner | null;
  resource: {
    type: string | null;
    id: string | null;
  };
  capabilities?: DocumentCapabilities | null;
  created_at: string | null;
  updated_at: string | null;
  deleted_at: string | null;
}

export interface DocumentCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  allowed_mime_types: string[] | null;
  max_file_size_kb: number | null;
  effective_max_file_size_kb: number;
  is_active: boolean;
  document_count?: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface DocumentVersion {
  id: string;
  version: number;
  original_filename: string;
  mime_type: string;
  extension: string;
  size_bytes: number;
  checksum_sha256: string;
  created_by: { id: string; name: string } | null;
  created_at: string | null;
}

export interface DocumentAccessGrant {
  id: string;
  user: { id: string; name: string; email: string } | null;
  granted_by: { id: string; name: string } | null;
  created_at: string | null;
}

export interface DocumentAccessCandidate {
  id: string;
  name: string;
  email: string;
}

export interface DocumentAuditEvent {
  id: string;
  action: string;
  outcome: "success" | "denied" | "failure";
  actor: { id: string; name: string; email: string } | null;
  ip_address: string | null;
  request_id: string | null;
  context: Record<string, unknown> | null;
  created_at: string | null;
}

export interface DocumentShareLink {
  url: string;
  expires_at: string;
}

export interface DocumentTypeBucket {
  document_type: DocumentType;
  count: number;
  total_bytes: number;
}

export interface DocumentCategoryBucket {
  category_id: string | null;
  name: string;
  count: number;
  total_bytes: number;
}

export interface DocumentMimeBucket {
  group: string;
  count: number;
  total_bytes: number;
}

export interface DocumentStats {
  documents: {
    total: number;
    active: number;
    archived: number;
    restricted: number;
    trashed: number;
    total_bytes: number;
    versions: number;
    access_grants: number;
    last_upload_at: string | null;
  };
  categories: {
    total: number;
    active: number;
  };
  by_type: DocumentTypeBucket[];
  by_category: DocumentCategoryBucket[];
  by_mime_group: DocumentMimeBucket[];
  disk: {
    name: string;
    driver: string;
  };
}

export interface MissingDocument {
  id: string;
  display_name: string | null;
  original_filename: string;
  status: DocumentStatus;
  is_deleted: boolean;
}

export interface DocumentHealth {
  checked_at: string;
  disk: { name: string; driver: string };
  documents_checked: number;
  versions_checked: number;
  missing_content_count: number;
  missing_documents: MissingDocument[];
  orphaned_file_count: number;
  scanned_file_count: number;
  scan_truncated: boolean;
  scan_failed: boolean;
}

export interface DocumentListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  categoryId?: string;
  mime?: string;
  type?: DocumentType;
  status?: DocumentStatus;
  visibility?: DocumentVisibility;
  trashed?: DocumentTrashedFilter;
  from?: string;
  to?: string;
  sort?: DocumentSort;
  direction?: "asc" | "desc";
}

export interface UploadDocumentInput {
  file: File;
  displayName?: string;
  categoryId?: string;
  documentType?: DocumentType;
  visibility?: DocumentVisibility;
}

export interface UploadOptions {
  onProgress?: (fraction: number) => void;
  signal?: AbortSignal;
}

export interface UpdateDocumentInput {
  display_name?: string | null;
  category_id?: string | null;
  document_type?: DocumentType;
  visibility?: DocumentVisibility;
  status?: DocumentStatus;
  metadata?: Record<string, string> | null;
}

export interface DocumentCategoryInput {
  name: string;
  slug?: string | null;
  description?: string | null;
  allowed_mime_types?: string[] | null;
  max_file_size_kb?: number | null;
  is_active?: boolean;
}

export interface DocumentsService {
  list(params: DocumentListParams): Promise<Paginated<AdminDocument>>;
  get(id: string): Promise<AdminDocument>;
  upload(input: UploadDocumentInput, options?: UploadOptions): Promise<AdminDocument>;
  update(id: string, input: UpdateDocumentInput): Promise<AdminDocument>;
  replaceContent(id: string, file: File, options?: UploadOptions): Promise<AdminDocument>;
  remove(id: string): Promise<void>;
  restore(id: string): Promise<AdminDocument>;
  download(id: string, options?: { signal?: AbortSignal }): Promise<Blob>;
  preview(id: string, options?: { signal?: AbortSignal }): Promise<Blob>;
  createShareLink(id: string, minutes?: number): Promise<DocumentShareLink>;
  versions(id: string, params?: { page?: number; pageSize?: number }): Promise<Paginated<DocumentVersion>>;
  downloadVersion(id: string, version: number): Promise<Blob>;
  access(id: string): Promise<Paginated<DocumentAccessGrant>>;
  syncAccess(id: string, userIds: string[]): Promise<DocumentAccessGrant[]>;
  accessCandidates(search?: string): Promise<DocumentAccessCandidate[]>;
  audit(id: string, params?: { page?: number; pageSize?: number }): Promise<Paginated<DocumentAuditEvent>>;
  stats(): Promise<DocumentStats>;
  health(): Promise<DocumentHealth>;
}

export interface DocumentCategoriesService {
  list(params?: { search?: string; status?: "active" | "inactive"; pageSize?: number }): Promise<Paginated<DocumentCategory>>;
  create(input: DocumentCategoryInput): Promise<DocumentCategory>;
  update(id: string, input: Partial<DocumentCategoryInput>): Promise<DocumentCategory>;
  remove(id: string): Promise<void>;
}
