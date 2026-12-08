<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Gate;

/**
 * Client-facing document metadata. Storage coordinates (disk, key) are never
 * serialized; clients persist the stable UUID and request content through the
 * authorized delivery endpoints.
 */
class DocumentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'display_name' => $this->display_name,
            'original_filename' => $this->original_filename,
            'mime_type' => $this->mime_type,
            'extension' => $this->extension,
            'size_bytes' => (int) $this->size_bytes,
            'document_type' => $this->document_type,
            'visibility' => $this->visibility,
            'status' => $this->status,
            'version' => (int) $this->version,
            'checksum_sha256' => $this->checksum_sha256,
            'metadata' => $this->metadata,
            'category' => $this->whenLoaded('category', fn () => $this->category ? [
                'id' => $this->category->id,
                'name' => $this->category->name,
                'slug' => $this->category->slug,
            ] : null),
            'owner' => $this->whenLoaded('owner', fn () => $this->owner ? [
                'id' => $this->owner->id,
                'name' => $this->owner->name,
                'email' => $this->owner->email,
            ] : null),
            'resource' => [
                'type' => $this->resource_type,
                'id' => $this->resource_id,
            ],
            'capabilities' => $this->when(
                $request->attributes->get('with_document_capabilities') === true,
                function () use ($request) {
                    $user = $request->user();

                    if (! $user) {
                        return null;
                    }

                    return [
                        'view' => Gate::forUser($user)->allows('view', $this->resource),
                        'update' => Gate::forUser($user)->allows('update', $this->resource),
                        'delete' => Gate::forUser($user)->allows('delete', $this->resource),
                        'download' => Gate::forUser($user)->allows('download', $this->resource),
                        'replace_content' => Gate::forUser($user)->allows('replaceContent', $this->resource),
                        'manage_access' => Gate::forUser($user)->allows('manageAccess', $this->resource),
                        'view_audit' => Gate::forUser($user)->allows('viewAudit', $this->resource),
                    ];
                },
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
            'deleted_at' => $this->deleted_at?->toIso8601String(),
        ];
    }
}
