<?php

namespace App\Services\Documents;

use App\Models\Document;
use App\Models\DocumentVersion;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Delivers document bytes with private caching, checksum ETags, conditional
 * request support and safe content types. Storage keys never reach the client.
 */
class DocumentDeliveryService
{
    public function __construct(private readonly DocumentStorageService $storage) {}

    public function response(Document $document, Request $request, bool $inline): Response
    {
        $etag = '"'.$document->checksum_sha256.'"';

        $cacheHeaders = [
            'ETag' => $etag,
            'Cache-Control' => 'private, max-age=0, must-revalidate',
            'X-Content-Type-Options' => 'nosniff',
            'X-Robots-Tag' => 'noindex, nofollow',
        ];

        $ifNoneMatch = (string) $request->header('If-None-Match');
        if ($ifNoneMatch !== '' && str_contains($ifNoneMatch, $document->checksum_sha256)) {
            return response('', 304, $cacheHeaders);
        }

        $previewable = in_array(
            $document->mime_type,
            (array) config('documents.preview_mimes', []),
            true,
        );

        $inlineAllowed = $inline && $previewable;
        $filename = $this->safeFilename($document);

        $headers = array_merge($cacheHeaders, [
            // Only allow-listed, non-executable types are ever rendered inline.
            'Content-Type' => $inlineAllowed ? $document->mime_type : 'application/octet-stream',
            'Content-Disposition' => $this->contentDisposition($inlineAllowed, $filename),
            'Accept-Ranges' => 'bytes',
        ]);

        $path = $this->storage->localPath($document->storage_key, $document->disk);

        if ($path !== null) {
            // BinaryFileResponse handles byte ranges and HEAD requests. Its
            // constructor defaults to public caching, so force private again
            // (documents are never publicly cacheable).
            $fileResponse = response()->file($path, $headers);
            $fileResponse->setPrivate();
            $fileResponse->setMaxAge(0);

            return $fileResponse;
        }

        $stream = $this->storage->readStream($document->storage_key, $document->disk);
        if ($stream === null) {
            throw DocumentException::missingContent();
        }

        return response()->stream(function () use ($stream) {
            fpassthru($stream);
            if (is_resource($stream)) {
                fclose($stream);
            }
        }, 200, array_merge($headers, ['Content-Length' => (string) $document->size_bytes]));
    }

    /**
     * Stream a historical version. Version files are retained until purge.
     */
    public function versionResponse(Document $document, DocumentVersion $version, Request $request): Response
    {
        $proxy = clone $document;
        $proxy->forceFill([
            'storage_key' => $version->storage_key,
            'disk' => $version->disk,
            'mime_type' => $version->mime_type,
            'checksum_sha256' => $version->checksum_sha256,
            'size_bytes' => $version->size_bytes,
            'original_filename' => $version->original_filename,
            'display_name' => $document->display_name,
        ]);

        return $this->response($proxy, $request, inline: false);
    }

    private function contentDisposition(bool $inline, string $filename): string
    {
        $ascii = preg_replace('/[^\x20-\x7E]/', '_', $filename) ?? 'document';
        $ascii = str_replace(['"', '\\'], '', $ascii);

        return sprintf(
            "%s; filename=\"%s\"; filename*=UTF-8''%s",
            $inline ? 'inline' : 'attachment',
            $ascii === '' ? 'document' : $ascii,
            rawurlencode($filename),
        );
    }

    private function safeFilename(Document $document): string
    {
        $candidate = $document->display_name ?: $document->original_filename;
        $candidate = basename(str_replace('\\', '/', (string) $candidate));
        $candidate = trim((string) preg_replace('/[\x00-\x1F\x7F]/u', '', $candidate));

        if ($candidate === '' || $candidate === '.' || $candidate === '..') {
            return 'document';
        }

        if (! str_contains($candidate, '.') && $document->extension !== '') {
            $candidate .= '.'.$document->extension;
        }

        return $candidate;
    }
}
