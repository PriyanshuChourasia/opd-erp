<?php

namespace App\Services\Documents;

use App\Models\Document;
use App\Models\DocumentCategory;
use App\Models\DocumentVersion;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Read-only reporting for the storage administration screen. Never exposes
 * filesystem roots, credentials or raw storage keys.
 */
class DocumentInsightsService
{
    public function __construct(private readonly DocumentStorageService $storage) {}

    /**
     * @return array<string, mixed>
     */
    public function statistics(): array
    {
        $documents = Document::query();

        $byType = (clone $documents)
            ->select('document_type', DB::raw('count(*) as aggregate'), DB::raw('coalesce(sum(size_bytes), 0) as bytes'))
            ->groupBy('document_type')
            ->orderByDesc('aggregate')
            ->get()
            ->map(fn ($row) => [
                'document_type' => (string) $row->document_type,
                'count' => (int) $row->aggregate,
                'total_bytes' => (int) $row->bytes,
            ])
            ->values()
            ->all();

        $byCategory = Document::query()
            ->leftJoin('document_categories', 'documents.category_id', '=', 'document_categories.id')
            ->select(
                'documents.category_id',
                'document_categories.name as category_name',
                DB::raw('count(*) as aggregate'),
                DB::raw('coalesce(sum(documents.size_bytes), 0) as bytes'),
            )
            ->groupBy('documents.category_id', 'document_categories.name')
            ->orderByDesc('aggregate')
            ->get()
            ->map(fn ($row) => [
                'category_id' => $row->category_id,
                'name' => $row->category_name ?? 'Uncategorised',
                'count' => (int) $row->aggregate,
                'total_bytes' => (int) $row->bytes,
            ])
            ->values()
            ->all();

        $byMimeGroup = (clone $documents)
            ->select(
                DB::raw("case
                    when mime_type like 'image/%' then 'image'
                    when mime_type = 'application/pdf' then 'pdf'
                    when mime_type like 'text/%' then 'text'
                    when mime_type in ('application/msword', 'application/vnd.ms-excel',
                        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') then 'office'
                    else 'other' end as mime_group"),
                DB::raw('count(*) as aggregate'),
                DB::raw('coalesce(sum(size_bytes), 0) as bytes'),
            )
            ->groupBy('mime_group')
            ->orderByDesc('aggregate')
            ->get()
            ->map(fn ($row) => [
                'group' => (string) $row->mime_group,
                'count' => (int) $row->aggregate,
                'total_bytes' => (int) $row->bytes,
            ])
            ->values()
            ->all();

        return [
            'documents' => [
                'total' => (clone $documents)->count(),
                'active' => (clone $documents)->where('status', Document::STATUS_ACTIVE)->count(),
                'archived' => (clone $documents)->where('status', Document::STATUS_ARCHIVED)->count(),
                'restricted' => (clone $documents)->where('visibility', Document::VISIBILITY_RESTRICTED)->count(),
                'trashed' => Document::onlyTrashed()->count(),
                'total_bytes' => (int) (clone $documents)->sum('size_bytes'),
                'versions' => DocumentVersion::query()->count(),
                'access_grants' => DB::table('document_access')->count(),
                'last_upload_at' => (clone $documents)->max('created_at'),
            ],
            'categories' => [
                'total' => DocumentCategory::query()->count(),
                'active' => DocumentCategory::query()->where('is_active', true)->count(),
            ],
            'by_type' => $byType,
            'by_category' => $byCategory,
            'by_mime_group' => $byMimeGroup,
            'disk' => [
                'name' => $this->storage->diskName(),
                'driver' => (string) config('filesystems.disks.'.config('documents.disk').'.driver', 'unknown'),
            ],
        ];
    }

    /**
     * Compare metadata with the filesystem. Bounded so it is safe to call from
     * the admin UI on large buckets.
     *
     * @return array<string, mixed>
     */
    public function health(): array
    {
        $diskName = $this->storage->diskName();
        $limit = max(1, (int) config('documents.health_scan_limit', 2000));

        $documents = Document::withTrashed()
            ->select(['id', 'display_name', 'original_filename', 'disk', 'storage_key', 'size_bytes', 'status', 'deleted_at'])
            ->get();

        $missing = [];
        $referenced = [];

        foreach ($documents as $document) {
            $referenced[$document->storage_key] = true;

            if (! $this->storage->exists($document->storage_key, $document->disk)) {
                $missing[] = [
                    'id' => $document->id,
                    'display_name' => $document->display_name,
                    'original_filename' => $document->original_filename,
                    'status' => $document->status,
                    'is_deleted' => $document->deleted_at !== null,
                ];
            }
        }

        $versions = DocumentVersion::query()->select(['storage_key', 'disk'])->get();
        foreach ($versions as $version) {
            $referenced[$version->storage_key] = true;
        }

        $scanned = 0;
        $orphaned = 0;
        $scanTruncated = false;
        $scanFailed = false;

        try {
            $prefix = trim((string) config('documents.prefix', 'documents'), '/');
            $files = $this->storage->disk($diskName)->allFiles($prefix);

            foreach ($files as $file) {
                if ($scanned >= $limit) {
                    $scanTruncated = true;
                    break;
                }

                $scanned++;

                if (! isset($referenced[$file])) {
                    $orphaned++;
                }
            }
        } catch (Throwable $exception) {
            $scanFailed = true;
            Log::warning('Document storage health scan failed.', [
                'disk' => $diskName,
                'error' => $exception->getMessage(),
            ]);
        }

        return [
            'checked_at' => now()->toIso8601String(),
            'disk' => [
                'name' => $diskName,
                'driver' => (string) config("filesystems.disks.{$diskName}.driver", 'unknown'),
            ],
            'documents_checked' => $documents->count(),
            'versions_checked' => $versions->count(),
            'missing_content_count' => count($missing),
            'missing_documents' => array_slice($missing, 0, 50),
            'orphaned_file_count' => $orphaned,
            'scanned_file_count' => $scanned,
            'scan_truncated' => $scanTruncated,
            'scan_failed' => $scanFailed,
        ];
    }
}
