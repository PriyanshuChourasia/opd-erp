# Sonoscan Document Management

Centralized document and image management for Sonoscan: PostgreSQL metadata, private Laravel
filesystem storage, permission-driven access, an append-only audit trail, and authorized delivery
for the admin console (and, later, the Sonoscan client UI).

This phase implements the backend and the admin UI only. The Sonoscan end-user UI is not wired yet;
the contract it needs is documented in [Client integration](#client-integration-sonoscan-ui).

---

## Architecture decisions

1. **Metadata in PostgreSQL, bytes on a disk.** Documents are rows; binaries live on a Laravel
   filesystem disk behind opaque UUID keys. Nothing large is stored in the database.
2. **Private by default.** The default disk is `local`, rooted at `storage/app/private`, which is
   never web-served. Production can switch to object storage with `DOCUMENTS_DISK=s3` and the usual
   `AWS_*` variables; no application code changes.
3. **One opaque identifier.** `documents.id` is a UUID and is the only public identifier. Storage
   keys, disks and paths never appear in API responses.
4. **Content-based validation.** The client filename and `Content-Type` are treated as untrusted
   hints. MIME detection, signature checks, size ceilings and category rules run on the bytes.
5. **Storage and database consistency.** Files are written before the transaction and removed if the
   transaction fails (compensating cleanup). A failed upload never leaves a metadata row without
   content.
6. **Authorization is layered.** Route middleware checks capabilities from the existing permission
   registry; `DocumentPolicy` adds ownership and visibility rules per record. The admin UI only
   mirrors those decisions.
7. **Delivery is authorized and ephemeral.** Content is served by authenticated endpoints, or by
   short-lived signed links minted on demand. Expiring URLs are never persisted as metadata.

### Key files

```
app/Models/Document.php                     document row, visibility rules, relations
app/Models/DocumentCategory.php             category + effective MIME/size rules
app/Models/DocumentVersion.php              immutable content versions
app/Models/DocumentAccess.php               explicit grants for restricted documents
app/Models/DocumentAudit.php                append-only audit events

app/Services/Documents/
├── FileInspector.php                       MIME detection, signature checks, filename hygiene
├── DocumentStorageService.php              validation, opaque keys, store/delete/read
├── DocumentService.php                     lifecycle orchestration + compensating cleanup
├── DocumentDeliveryService.php             ETag/cache/disposition, range-friendly responses
├── DocumentInsightsService.php             storage statistics and health reporting
└── DocumentException.php                   client-safe domain errors

app/Policies/DocumentPolicy.php             capability + resource authorization
app/Http/Controllers/Api/V1/Documents/      document, category and storage endpoints
app/Http/Requests/Documents/                upload/update/category/access validation
app/Http/Resources/Document*.php            API serialization (no storage coordinates)
config/documents.php                        disk, limits, allow-list, signed-link TTLs
```

---

## Database schema

All IDs are UUIDs. All tables use foreign keys with explicit delete behaviour.

### `document_categories`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `name` | string | unique per validation |
| `slug` | string unique | generated from `name` when omitted |
| `description` | text null | |
| `allowed_mime_types` | jsonb null | `null` inherits the global allow-list; can only narrow it |
| `max_file_size_kb` | int null | `null` inherits the global ceiling; can only lower it |
| `is_active` | boolean | inactive categories reject new uploads |
| `created_at`, `updated_at` | timestamps | |

Indexes: `slug` unique, `is_active`, `name`.

### `documents`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | public identifier |
| `original_filename` | string | normalized client filename (display only) |
| `display_name` | string null | clinical title |
| `mime_type` | string(127) | canonical type derived from validated bytes |
| `extension` | string(16) | normalized, allow-listed |
| `size_bytes` | bigint | verified against the stored object |
| `disk` | string(32) | storage disk name (never exposed) |
| `storage_key` | string unique | opaque UUID path (never exposed) |
| `checksum_sha256` | char(64) | integrity + ETag source |
| `category_id` | uuid FK → categories | `nullOnDelete` |
| `document_type` | string(32) | `general`, `patient`, `medical_image`, `report`, `consent`, `invoice` |
| `visibility` | string(16) | `private`, `restricted`, `organization` |
| `owner_id` | uuid FK → users | uploader; `nullOnDelete` |
| `resource_type`, `resource_id` | string null, uuid null | optional association (patient, order…) |
| `status` | string(16) | `active`, `archived` |
| `version` | int | current version number |
| `metadata` | jsonb null | small, validated string map (e.g. `notes`) |
| `created_at`, `updated_at`, `deleted_at` | timestamps | soft deletion |

Indexes: `storage_key` unique, `category_id`, `owner_id`, `status`, `visibility`,
`document_type`, `mime_type`, `created_at`, `checksum_sha256`, `(resource_type, resource_id)`,
`(status, created_at)`.

### `document_versions`

`id`, `document_id` (cascade), `version`, `original_filename`, `mime_type`, `extension`,
`size_bytes`, `disk`, `storage_key`, `checksum_sha256`, `created_by` (nullOnDelete), timestamps.
Unique `(document_id, version)`. Every stored blob — including the current one — has a version row,
so historical content remains downloadable after a replacement.

### `document_access`

`id`, `document_id` (cascade), `user_id` (cascade), `granted_by` (nullOnDelete), timestamps.
Unique `(document_id, user_id)`. Only meaningful when `documents.visibility = restricted`.

### `document_audits`

`id`, `document_id` (nullOnDelete, nullable), `actor_id` (nullOnDelete, nullable), `action`,
`outcome` (`success`, `denied`, `failure`), `ip_address`, `user_agent`, `request_id`, `context`
jsonb, `created_at`. Append-only (no `updated_at`).

Indexes: `(document_id, created_at)`, `actor_id`, `action`, `outcome`, `created_at`.
Context stores request facts only (version number, field names, grant counts, link expiry) — never
content, tokens or storage keys.

**Retention.** Deleting a document soft-deletes the row and keeps its binaries so it can be restored.
`DocumentService::purge()` permanently removes every version object and the row; it is intentionally
not exposed over HTTP and is reserved for retention tooling.

---

## Storage and validation

Configuration (`config/documents.php`, overridable through `.env`):

| Variable | Default | Meaning |
|---|---|---|
| `DOCUMENTS_DISK` | `local` | Laravel disk used for binaries |
| `DOCUMENTS_PREFIX` | `documents` | key prefix inside the disk |
| `DOCUMENTS_MAX_FILE_SIZE_KB` | `20480` | global upload ceiling |
| `DOCUMENTS_SIGNED_URL_TTL_MINUTES` | `5` | default signed-link lifetime |
| `DOCUMENTS_SIGNED_URL_MAX_TTL_MINUTES` | `15` | maximum a caller may request |
| `DOCUMENTS_HEALTH_SCAN_LIMIT` | `2000` | objects inspected per health check |

Pipeline for every upload:

1. Upload completeness and non-empty size.
2. Filename normalization (basename only, control characters stripped).
3. Extension allow-list plus a hard block-list of executables, scripts, HTML and SVG.
4. Content MIME detection with `finfo` (never the client header).
5. Signature verification per extension (PDF `%PDF-`, JPEG/PNG/GIF/WebP/TIFF magic bytes, DICOM
   `DICM` at offset 128, OOXML zip container **and** the expected `word/document.xml` /
   `xl/workbook.xml` part, legacy OLE compound files).
6. Canonical MIME must be in the global allow-list (intersected with the category's list).
7. Size must be within `min(global ceiling, category ceiling)`.
8. SHA-256 checksum computed from the bytes.
9. Object written to `documents/{YYYY}/{MM}/{uuid}.{ext}` with private visibility; size and (on
   local disks) checksum re-verified after the write.
10. Metadata, version 1 and the `uploaded` audit event committed in one transaction; the new object
    is deleted if the transaction fails.

Storage keys never contain the client filename, so path traversal and content-type confusion are not
possible through the key.

---

## API inventory

Base path `/api/v1`. All protected routes require `Authorization: Bearer <token>` and the listed
permission; rate limiting applies. Paginated responses use `status`, `data`, `links`, `meta`.

### Documents

| Method | Path | Permission | Notes |
|---|---|---|---|
| GET | `/documents` | `documents.view` | Filters: `search`, `category`, `mime`, `type`, `status`, `visibility`, `owner`, `resource_type`, `resource_id`, `from`, `to`, `trashed=only\|with`, `sort`, `direction`, `page`, `per_page` (max 100). Results are scoped to what the actor may see. |
| POST | `/documents` | `documents.upload` | `multipart/form-data`: `file` + `display_name`, `category_id`, `document_type`, `visibility`, `resource_type`, `resource_id`, `metadata`. Returns 201. |
| GET | `/documents/{document}` | `documents.view` | Includes `capabilities` for the current actor. |
| PATCH | `/documents/{document}` | `documents.update` | Metadata only; content cannot be swapped here. |
| DELETE | `/documents/{document}` | `documents.delete` | Soft delete; content retained. |
| POST | `/documents/{document}/restore` | `documents.delete` | Restores a soft-deleted document. |
| PUT | `/documents/{document}/content` | `documents.update` | Replaces content and creates the next version. |
| GET | `/documents/{document}/download` | `documents.download` | Attachment; `application/octet-stream`; ETag. |
| GET | `/documents/{document}/preview` | `documents.download` | Inline for allow-listed image/PDF types; attachment otherwise. |
| POST | `/documents/{document}/link` | `documents.download` | Mints a short-lived signed URL (`?minutes=1..15`). |
| GET | `/documents/{document}/versions` | `documents.view` | Paginated version history. |
| GET | `/documents/{document}/versions/{version}/download` | `documents.download` | Historical content. |
| GET | `/documents/{document}/access` | `documents.update` | Explicit grants. |
| PUT | `/documents/{document}/access` | `documents.update` | Body `{ "users": [uuid, …] }`; empty clears. |
| GET | `/documents/{document}/audit` | `documents.view_audit` | Paginated audit trail. |
| GET | `/documents/access/candidates` | `documents.update` | Minimal active-user directory for the grant picker. |

### Signed delivery

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/documents/{document}/content` | URL signature | Minted by `POST …/link`; rejects tampered/expired links with 403. |

### Categories

| Method | Path | Permission | Notes |
|---|---|---|---|
| GET | `/documents/categories` | `documents.view` | `search`, `status=active\|inactive`, `per_page`. |
| POST | `/documents/categories` | `documents.manage_categories` | `name`, `slug?`, `description?`, `allowed_mime_types?`, `max_file_size_kb?`, `is_active?`. |
| PATCH | `/documents/categories/{category}` | `documents.manage_categories` | Same fields; `is_active` toggles the category. |
| DELETE | `/documents/categories/{category}` | `documents.manage_categories` | 409 `DOCUMENT_CATEGORY_IN_USE` when documents still reference it. |

### Storage administration

| Method | Path | Permission | Notes |
|---|---|---|---|
| GET | `/documents/stats` | `documents.manage_storage` | Counts, bytes, versions, grants, breakdowns by type/category/MIME group, disk name/driver. |
| GET | `/documents/storage/health` | `documents.manage_storage` | Missing content references, unreferenced object count, scan bounds. No paths or keys. |

### Document payload

```json
{
  "id": "3f1c…",
  "display_name": "Chest X-Ray",
  "original_filename": "scan.pdf",
  "mime_type": "application/pdf",
  "extension": "pdf",
  "size_bytes": 184320,
  "document_type": "medical_image",
  "visibility": "restricted",
  "status": "active",
  "version": 2,
  "checksum_sha256": "68d3…",
  "metadata": { "notes": "Follow-up study" },
  "category": { "id": "…", "name": "Radiology", "slug": "radiology" },
  "owner": { "id": "…", "name": "Dr Rao", "email": "rao@…" },
  "resource": { "type": "patient", "id": "…" },
  "capabilities": {
    "view": true, "update": true, "delete": false, "download": true,
    "replace_content": true, "manage_access": true, "view_audit": true
  },
  "created_at": "2026-12-08T07:23:49+00:00",
  "updated_at": "2026-12-08T07:23:49+00:00",
  "deleted_at": null
}
```

`capabilities` is only serialized on the single-document endpoint. Storage keys and disks are never
serialized.

### Errors

| Status | Shape |
|---|---|
| 401 | `{"status":"error","message":"Unauthenticated."}` |
| 403 | `{"status":"error","code":"FORBIDDEN","message":"This action is unauthorized."}` |
| 409 | `{"status":"error","code":"DOCUMENT_CATEGORY_IN_USE","message":"…"}` |
| 422 | `{"status":"error","message":"…","errors":{"file":["…"]}}` |
| 500 | `{"status":"error","code":"DOCUMENT_STORAGE_FAILURE","message":"…"}` |

---

## Authorization model

Permissions added to the existing registry (`PermissionSeeder`) and granted to system roles
(`RoleSeeder`):

| Permission | admin | manager | viewer |
|---|---|---|---|
| `documents.view` | ✅ | ✅ | ✅ |
| `documents.upload` | ✅ | ✅ | — |
| `documents.update` | ✅ | ✅ | — |
| `documents.delete` | ✅ | — | — |
| `documents.download` | ✅ | ✅ | ✅ |
| `documents.manage_categories` | ✅ | ✅ | — |
| `documents.manage_storage` | ✅ | — | — |
| `documents.view_audit` | ✅ | ✅ | — |

Resource-level rules in `DocumentPolicy`:

| Visibility | Who can view/download |
|---|---|
| `private` | Owner and administrators |
| `restricted` | Owner, administrators, and users with an explicit `document_access` grant |
| `organization` | Any user holding `documents.view` / `documents.download` |

Update, delete, restore and access management additionally require owner or administrator status.
`documents.delete` alone cannot delete someone else's document. List results are scoped with the
same visibility rules, so IDs cannot be enumerated across boundaries. Denied attempts are written to
the audit trail with `outcome=denied`.

---

## Delivery and image strategy

- **Authenticated endpoints** (`/download`, `/preview`) are the primary path for the admin console.
  The SPA fetches an authenticated blob and renders it from a short-lived object URL; no permanent
  URL is embedded in the page.
- **Signed links** (`POST …/link` → `GET …/content?expires=…&signature=…`) exist for contexts that
  cannot attach a bearer token, such as an `<img>` element in the future Sonoscan UI. Links default
  to 5 minutes, max 15, and are minted against the API host the caller used.
- **Headers:** `Content-Type` from validated metadata (only allow-listed image/PDF types are inline,
  everything else is `application/octet-stream` as an attachment), `Content-Disposition` with an
  ASCII fallback plus RFC 5987 filename, `ETag` = SHA-256, `Cache-Control: private, max-age=0,
  must-revalidate`, `X-Content-Type-Options: nosniff`, `X-Robots-Tag: noindex, nofollow`.
- **Conditional requests:** `If-None-Match` matching the checksum returns `304`.
- **Range requests:** local disks are served with Symfony's `BinaryFileResponse`, which supports byte
  ranges. Object-storage streaming is a plain 200 stream (no range) in this phase.
- **Revocation:** signed links cannot be revoked individually; they are short-lived by design.
  Deleting/archiving a document makes its signed links fail because `content` refuses non-active
  documents.

---

## Admin UI

Routes (permission-gated in `beforeLoad`):

| Route | Page | Requires |
|---|---|---|
| `/documents` | Library: search, category/type/MIME/status/visibility/date filters, sortable columns, pagination, secure preview, download, delete/restore | `documents.view` |
| `/documents/$documentId` | Metadata editing, file/integrity facts, version history, explicit access, audit trail, content replacement | `documents.view` |
| `/documents/categories` | Category CRUD, MIME allow-list, size ceilings, activation | `documents.view` (management needs `documents.manage_categories`) |
| `/documents/storage` | Usage statistics, breakdowns, storage health and missing-content report | `documents.manage_storage` |

Uploads support drag-and-drop, multi-file selection, per-file progress, cancellation and retry, with
server-side validation feedback. All data comes from the API; there are no runtime mocks.

Implementation notes: `src/features/documents/` (types, service, hooks, search schema, pages,
components), `src/routes/_app.documents.*.tsx`, navigation in `src/config/navigation.ts`, query keys
in `src/lib/query-keys.ts`. Previews/downloads go through `apiGetBlob`; multipart uploads through
`apiUpload`/`apiUploadPut`.

---

## Client integration (Sonoscan UI)

The future client does **not** need storage details. Recommended flow:

1. Persist the document UUID returned by the API (e.g. in the patient record payload).
2. Fetch metadata with `GET /api/v1/documents/{id}` using the user's bearer token.
3. Render images with a short-lived link:
   ```http
   POST /api/v1/documents/{id}/link
   Authorization: Bearer <token>

   200 { "data": { "url": "https://api…/api/v1/documents/{id}/content?expires=…&signature=…",
                   "expires_at": "2026-12-08T07:29:00+00:00" } }
   ```
   Use `url` directly in `<img src>`/`<iframe src>`; request a new link when it expires. Do not cache
   the URL as document metadata.
4. For files the client should save, use `GET /api/v1/documents/{id}/download` with the bearer token.
5. Handle `401` (re-authenticate), `403` (not permitted / no grant), `404` (deleted or unknown),
   `409` (content missing on storage), and `422` (validation).

Authorization requirements for the client: the end user must hold `documents.view` and
`documents.download`, **and** satisfy the document's visibility rule (owner, explicit grant, or
organization visibility). Patient-scoped access should be enforced by issuing grants or by scoping
document lists through `resource_type=patient&resource_id=…` with appropriate server-side rules.

Set `APP_URL` to the public API origin in production so signed links resolve correctly (the endpoint
also signs against the request host when behind a proxy).

---

## Operations

```sh
cd apps/sonosacn_api
php artisan migrate                 # creates the five document tables
php artisan db:seed                 # registers document permissions and role grants
php artisan test                    # full suite (includes 29 document tests)
vendor/bin/pint --test              # formatting
php artisan serve --port=8100       # API for the admin UI (VITE_API_BASE_URL)
```

Test coverage includes upload success, disallowed MIME, signature mismatch, executable extensions,
global/category size limits, duplicate checksums, metadata updates, inactive categories, download and
preview headers, ETags/304, deletion/restore, version replacement and historical download, category
CRUD and safe deletion, filtering/pagination, storage statistics/health, signed-link expiry and
tampering, storage failure with no DB rows, database failure with file cleanup, permission
enforcement, visibility boundaries, enumeration prevention, audit protection and access grants.

### Known limitations / next steps

- **No malware scanning.** Content-type and signature validation prevent executable uploads, but an
  AV hook (e.g. ClamAV) should be added before accepting untrusted third-party files.
- **No thumbnail generation.** Images are served at original size with browser scaling; a thumbnail
  pipeline would need its own lifecycle rules.
- **Retention cleanup is manual.** `DocumentService::purge()` exists but no scheduled command runs
  it yet; soft-deleted rows and old version objects accumulate until then.
- **Health scan is bounded** (`DOCUMENTS_HEALTH_SCAN_LIMIT`) and reports counts, not object keys;
  checksum re-verification across the whole store is not part of the endpoint.
- **Object-storage range requests** are not implemented; local disks support them.
- **No per-document signed-link revocation list**; links are short-lived and document deactivation
  invalidates them.
- **Sonoscan client UI integration** is deliberately out of scope for this phase.
