<?php

namespace App\Services\Documents;

use ZipArchive;

/**
 * Inspects uploaded files using their bytes. Client-supplied filenames and
 * Content-Type headers are treated as untrusted hints only.
 */
class FileInspector
{
    /**
     * Canonical MIME type for an extension. The detected type is used to verify
     * the bytes; the canonical type is what gets persisted and delivered.
     */
    private const EXTENSION_MIME = [
        'pdf' => 'application/pdf',
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'png' => 'image/png',
        'webp' => 'image/webp',
        'gif' => 'image/gif',
        'tif' => 'image/tiff',
        'tiff' => 'image/tiff',
        'dcm' => 'application/dicom',
        'txt' => 'text/plain',
        'csv' => 'text/csv',
        'doc' => 'application/msword',
        'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'xls' => 'application/vnd.ms-excel',
        'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ];

    /**
     * Detected container types that are acceptable for a given extension, in
     * addition to the canonical type itself.
     */
    private const CONTAINER_MIMES = [
        'application/zip',
        'application/x-zip-compressed',
        'application/octet-stream',
        'text/plain',
        'text/csv',
    ];

    public function detectedMime(string $path): string
    {
        if (! is_file($path) || ! is_readable($path)) {
            return 'application/octet-stream';
        }

        $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($path);

        return is_string($mime) && $mime !== '' ? strtolower($mime) : 'application/octet-stream';
    }

    /**
     * Normalize a client filename to a display-safe basename. It is stored as
     * metadata only and never used to build a storage key.
     */
    public function normalizeFilename(string $name): string
    {
        $base = basename(str_replace('\\', '/', $name));
        $base = (string) preg_replace('/[\x00-\x1F\x7F]/u', '', $base);
        $base = trim($base);

        if ($base === '' || $base === '.' || $base === '..') {
            return 'document';
        }

        if (mb_strlen($base) > 200) {
            $extension = pathinfo($base, PATHINFO_EXTENSION);
            $base = mb_substr($base, 0, 180).($extension !== '' ? '.'.$extension : '');
        }

        return $base;
    }

    public function extensionOf(string $filename): string
    {
        return strtolower(pathinfo($filename, PATHINFO_EXTENSION));
    }

    public function canonicalMime(string $extension, string $detected): string
    {
        return self::EXTENSION_MIME[$extension] ?? $detected;
    }

    /**
     * True when the bytes on disk match what the extension claims to be.
     */
    public function hasValidSignature(string $path, string $extension): bool
    {
        if (! is_file($path) || ! is_readable($path)) {
            return false;
        }

        $handle = fopen($path, 'rb');
        if ($handle === false) {
            return false;
        }

        $head = (string) fread($handle, 512);
        fclose($handle);

        return match ($extension) {
            'pdf' => str_starts_with($head, '%PDF-'),
            'jpg', 'jpeg' => str_starts_with($head, "\xFF\xD8\xFF"),
            'png' => str_starts_with($head, "\x89PNG\r\n\x1A\n"),
            'gif' => str_starts_with($head, 'GIF87a') || str_starts_with($head, 'GIF89a'),
            'webp' => str_starts_with($head, 'RIFF') && substr($head, 8, 4) === 'WEBP',
            'tif', 'tiff' => str_starts_with($head, "II*\x00") || str_starts_with($head, "MM\x00*"),
            'dcm' => substr($head, 128, 4) === 'DICM',
            'docx', 'xlsx' => str_starts_with($head, "PK\x03\x04") && $this->officeArchiveIsValid($path, $extension),
            'doc', 'xls' => str_starts_with($head, "\xD0\xCF\x11\xE0\xA1\xB1\x1A\xE1"),
            // Plain text has no magic number; the MIME check covers it.
            'txt', 'csv' => true,
            default => false,
        };
    }

    /**
     * Office Open XML files are zip archives. Verify the expected part exists so
     * a plain archive renamed to .docx/.xlsx is rejected.
     */
    private function officeArchiveIsValid(string $path, string $extension): bool
    {
        if (! class_exists(ZipArchive::class)) {
            return true;
        }

        $expected = $extension === 'docx' ? 'word/document.xml' : 'xl/workbook.xml';
        $archive = new ZipArchive;

        if ($archive->open($path) !== true) {
            return false;
        }

        $found = $archive->locateName($expected) !== false;
        $archive->close();

        return $found;
    }

    /**
     * Container types accepted for an extension alongside its canonical type.
     */
    public function acceptsDetectedMime(string $extension, string $detected): bool
    {
        $canonical = $this->canonicalMime($extension, $detected);

        if ($detected === $canonical) {
            return true;
        }

        return in_array($detected, self::CONTAINER_MIMES, true);
    }
}
