<?php

namespace App\Services\Documents;

use App\Models\DocumentCategory;
use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

/**
 * Owns everything that touches document binaries: validation, opaque key
 * generation, writes, reads and deletes. Database writes are the caller's
 * responsibility (DocumentService) so storage can compensate on failure.
 */
class DocumentStorageService
{
    public function __construct(private readonly FileInspector $inspector) {}

    public function diskName(): string
    {
        return (string) config('documents.disk', 'local');
    }

    public function disk(?string $name = null): Filesystem
    {
        return Storage::disk($name ?? $this->diskName());
    }

    /**
     * Validate an upload against the global allow-list and the category's
     * narrower rules. Throws DocumentException with a client-safe message.
     */
    public function validate(UploadedFile $file, ?DocumentCategory $category = null): ValidatedFile
    {
        if (! $file->isValid()) {
            throw DocumentException::invalidFile('The upload did not complete. Please try again.');
        }

        $originalName = $this->inspector->normalizeFilename($file->getClientOriginalName());
        $extension = $this->inspector->extensionOf($originalName);

        $blocked = array_map('strtolower', (array) config('documents.blocked_extensions', []));
        if ($extension === '' || in_array($extension, $blocked, true)) {
            throw DocumentException::invalidFile('This file type is not allowed.');
        }

        $allowedExtensions = array_map('strtolower', (array) config('documents.allowed_extensions', []));
        if (! in_array($extension, $allowedExtensions, true)) {
            throw DocumentException::invalidFile(
                'Unsupported file type. Allowed types: '.implode(', ', $allowedExtensions).'.'
            );
        }

        $path = $file->getRealPath();
        if (! is_string($path) || $path === '') {
            throw DocumentException::invalidFile('The uploaded file could not be read.');
        }

        $detected = $this->inspector->detectedMime($path);
        $canonical = $this->inspector->canonicalMime($extension, $detected);

        $allowedMimes = $category?->effectiveMimeTypes()
            ?? array_map('strtolower', (array) config('documents.allowed_mimes', []));

        if (! in_array($canonical, $allowedMimes, true) || ! $this->inspector->acceptsDetectedMime($extension, $detected)) {
            throw DocumentException::invalidFile(
                'The file content does not match an allowed document type.'
            );
        }

        if (! $this->inspector->hasValidSignature($path, $extension)) {
            throw DocumentException::invalidFile(
                'The file signature does not match its extension. The upload was rejected.'
            );
        }

        $size = (int) $file->getSize();
        $maxBytes = ($category?->effectiveMaxFileSizeKb()
            ?? (int) config('documents.max_file_size_kb', 20480)) * 1024;

        if ($size <= 0) {
            throw DocumentException::invalidFile('The uploaded file is empty.');
        }

        if ($size > $maxBytes) {
            throw DocumentException::invalidFile(
                'The file exceeds the maximum allowed size of '.round($maxBytes / 1024).' KB.'
            );
        }

        $checksum = hash_file('sha256', $path);
        if (! is_string($checksum) || strlen($checksum) !== 64) {
            throw DocumentException::storageFailure('The file checksum could not be computed.');
        }

        return new ValidatedFile($originalName, $extension, $canonical, $size, $checksum);
    }

    /**
     * Write a validated upload to the configured private disk using an opaque,
     * traversal-free key. The client filename never reaches the filesystem.
     */
    public function store(ValidatedFile $validated, UploadedFile $file): StoredFile
    {
        $diskName = $this->diskName();
        $key = $this->buildKey($validated->extension);

        $stored = $this->disk($diskName)->putFileAs(
            dirname($key),
            $file,
            basename($key),
            ['visibility' => 'private'],
        );

        if ($stored === false || ! $this->disk($diskName)->exists($key)) {
            throw DocumentException::storageFailure();
        }

        $storedSize = $this->disk($diskName)->size($key);
        if ($storedSize !== $validated->sizeBytes) {
            $this->delete($key, $diskName);

            throw DocumentException::storageFailure('The stored file did not match the upload. Nothing was saved.');
        }

        // Verify the bytes that actually landed on a local disk.
        $localPath = $this->localPath($key, $diskName);
        if ($localPath !== null) {
            $onDiskChecksum = hash_file('sha256', $localPath);
            if ($onDiskChecksum !== $validated->checksumSha256) {
                $this->delete($key, $diskName);

                throw DocumentException::storageFailure('The stored file failed its integrity check. Nothing was saved.');
            }
        }

        return new StoredFile($diskName, $key, $validated->checksumSha256, $validated->sizeBytes);
    }

    public function delete(string $key, ?string $diskName = null): void
    {
        try {
            $this->disk($diskName)->delete($key);
        } catch (Throwable $exception) {
            // Never fail a user-facing operation because cleanup failed; record
            // it for the storage health report instead.
            Log::warning('Document storage cleanup failed.', [
                'disk' => $diskName ?? $this->diskName(),
                'key' => $key,
                'error' => $exception->getMessage(),
            ]);
        }
    }

    public function exists(string $key, ?string $diskName = null): bool
    {
        try {
            return $this->disk($diskName)->exists($key);
        } catch (Throwable) {
            return false;
        }
    }

    public function size(string $key, ?string $diskName = null): ?int
    {
        try {
            return $this->disk($diskName)->size($key);
        } catch (Throwable) {
            return null;
        }
    }

    /**
     * Absolute path for local disks (used for range requests and checksums).
     * Returns null for object storage so callers fall back to streaming.
     */
    public function localPath(string $key, ?string $diskName = null): ?string
    {
        $diskName ??= $this->diskName();

        try {
            $adapter = $this->disk($diskName);

            if (config("filesystems.disks.{$diskName}.driver") !== 'local') {
                return null;
            }

            $path = $adapter->path($key);

            return is_string($path) && is_file($path) ? $path : null;
        } catch (Throwable) {
            return null;
        }
    }

    /**
     * @return resource|null
     */
    public function readStream(string $key, ?string $diskName = null)
    {
        try {
            $stream = $this->disk($diskName)->readStream($key);

            return is_resource($stream) ? $stream : null;
        } catch (Throwable) {
            return null;
        }
    }

    private function buildKey(string $extension): string
    {
        $prefix = trim((string) config('documents.prefix', 'documents'), '/');
        $safeExtension = preg_match('/^[a-z0-9]{1,10}$/', $extension) === 1 ? $extension : 'bin';

        return sprintf(
            '%s/%s/%s/%s.%s',
            $prefix,
            now()->format('Y'),
            now()->format('m'),
            (string) Str::uuid(),
            $safeExtension,
        );
    }
}
