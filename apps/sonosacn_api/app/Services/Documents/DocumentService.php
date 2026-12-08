<?php

namespace App\Services\Documents;

use App\Models\Document;
use App\Models\DocumentAudit;
use App\Models\DocumentCategory;
use App\Models\DocumentVersion;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Throwable;

/**
 * Orchestrates the document lifecycle. Filesystem writes happen first, then the
 * database transaction; if the transaction fails the new object is removed so
 * metadata and binaries cannot silently diverge.
 */
class DocumentService
{
    public function __construct(private readonly DocumentStorageService $storage) {}

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(User $actor, UploadedFile $file, array $attributes, ?DocumentCategory $category): Document
    {
        $validated = $this->storage->validate($file, $category);
        $stored = $this->storage->store($validated, $file);

        try {
            return DB::transaction(function () use ($actor, $validated, $stored, $attributes, $category) {
                $document = Document::create([
                    'original_filename' => $validated->originalFilename,
                    'display_name' => $attributes['display_name'] ?? null,
                    'mime_type' => $validated->mimeType,
                    'extension' => $validated->extension,
                    'size_bytes' => $validated->sizeBytes,
                    'disk' => $stored->disk,
                    'storage_key' => $stored->key,
                    'checksum_sha256' => $stored->checksumSha256,
                    'category_id' => $category?->id,
                    'document_type' => $attributes['document_type'] ?? 'general',
                    'visibility' => $attributes['visibility'] ?? Document::VISIBILITY_PRIVATE,
                    'owner_id' => $actor->id,
                    'resource_type' => $attributes['resource_type'] ?? null,
                    'resource_id' => $attributes['resource_id'] ?? null,
                    'status' => $attributes['status'] ?? Document::STATUS_ACTIVE,
                    'version' => 1,
                    'metadata' => $attributes['metadata'] ?? null,
                ]);

                DocumentVersion::create([
                    'document_id' => $document->id,
                    'version' => 1,
                    'original_filename' => $validated->originalFilename,
                    'mime_type' => $validated->mimeType,
                    'extension' => $validated->extension,
                    'size_bytes' => $validated->sizeBytes,
                    'disk' => $stored->disk,
                    'storage_key' => $stored->key,
                    'checksum_sha256' => $stored->checksumSha256,
                    'created_by' => $actor->id,
                ]);

                DocumentAudit::record(
                    DocumentAudit::ACTION_UPLOADED,
                    $document,
                    $actor,
                    DocumentAudit::OUTCOME_SUCCESS,
                    ['version' => 1, 'mime_type' => $validated->mimeType, 'size_bytes' => $validated->sizeBytes],
                );

                return $document;
            });
        } catch (Throwable $exception) {
            $this->storage->delete($stored->key, $stored->disk);

            throw $exception;
        }
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function updateMetadata(Document $document, User $actor, array $attributes): Document
    {
        return DB::transaction(function () use ($document, $actor, $attributes) {
            $changed = array_keys(array_filter(
                $attributes,
                fn ($value, $key) => $document->getAttribute($key) !== $value,
                ARRAY_FILTER_USE_BOTH,
            ));

            $document->fill($attributes)->save();

            DocumentAudit::record(
                DocumentAudit::ACTION_UPDATED,
                $document,
                $actor,
                DocumentAudit::OUTCOME_SUCCESS,
                ['fields' => array_values(array_intersect($changed, array_keys($attributes)))],
            );

            return $document->fresh();
        });
    }

    /**
     * Replace the binary content with a new version. Previous versions remain
     * readable and their files are retained.
     */
    public function replaceContent(Document $document, User $actor, UploadedFile $file): Document
    {
        $validated = $this->storage->validate($file, $document->category);
        $stored = $this->storage->store($validated, $file);

        try {
            return DB::transaction(function () use ($document, $actor, $validated, $stored) {
                // Serialize concurrent replacements so two requests cannot claim
                // the same version number.
                $current = Document::query()->whereKey($document->id)->lockForUpdate()->firstOrFail();

                // Keep the outgoing content in the version history even for
                // documents created before versioning was introduced.
                DocumentVersion::firstOrCreate(
                    ['document_id' => $current->id, 'version' => $current->version],
                    [
                        'original_filename' => $current->original_filename,
                        'mime_type' => $current->mime_type,
                        'extension' => $current->extension,
                        'size_bytes' => $current->size_bytes,
                        'disk' => $current->disk,
                        'storage_key' => $current->storage_key,
                        'checksum_sha256' => $current->checksum_sha256,
                        'created_by' => $current->owner_id,
                    ],
                );

                $nextVersion = $current->version + 1;

                DocumentVersion::create([
                    'document_id' => $current->id,
                    'version' => $nextVersion,
                    'original_filename' => $validated->originalFilename,
                    'mime_type' => $validated->mimeType,
                    'extension' => $validated->extension,
                    'size_bytes' => $validated->sizeBytes,
                    'disk' => $stored->disk,
                    'storage_key' => $stored->key,
                    'checksum_sha256' => $stored->checksumSha256,
                    'created_by' => $actor->id,
                ]);

                $current->fill([
                    'original_filename' => $validated->originalFilename,
                    'mime_type' => $validated->mimeType,
                    'extension' => $validated->extension,
                    'size_bytes' => $validated->sizeBytes,
                    'disk' => $stored->disk,
                    'storage_key' => $stored->key,
                    'checksum_sha256' => $stored->checksumSha256,
                    'version' => $nextVersion,
                ])->save();

                DocumentAudit::record(
                    DocumentAudit::ACTION_REPLACED,
                    $current,
                    $actor,
                    DocumentAudit::OUTCOME_SUCCESS,
                    ['version' => $nextVersion, 'size_bytes' => $validated->sizeBytes],
                );

                return $current->fresh();
            });
        } catch (Throwable $exception) {
            $this->storage->delete($stored->key, $stored->disk);

            throw $exception;
        }
    }

    public function delete(Document $document, User $actor): void
    {
        DB::transaction(function () use ($document, $actor) {
            $document->delete();

            DocumentAudit::record(
                DocumentAudit::ACTION_DELETED,
                $document,
                $actor,
                DocumentAudit::OUTCOME_SUCCESS,
                ['retained_version' => $document->version],
            );
        });
    }

    public function restore(Document $document, User $actor): Document
    {
        return DB::transaction(function () use ($document, $actor) {
            $document->restore();

            DocumentAudit::record(
                DocumentAudit::ACTION_RESTORED,
                $document,
                $actor,
                DocumentAudit::OUTCOME_SUCCESS,
            );

            return $document->fresh();
        });
    }

    /**
     * Permanently remove a document and every stored version. Only used by
     * explicit retention tooling — never by the regular delete endpoint.
     */
    public function purge(Document $document): void
    {
        $keys = $document->versions()->pluck('storage_key')->all();
        $keys[] = $document->storage_key;
        $disk = $document->disk;

        DB::transaction(fn () => $document->forceDelete());

        foreach (array_unique($keys) as $key) {
            $this->storage->delete($key, $disk);
        }
    }
}
