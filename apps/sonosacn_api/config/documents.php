<?php

/*
|--------------------------------------------------------------------------
| Document Management Configuration
|--------------------------------------------------------------------------
|
| Metadata lives in PostgreSQL; binary content lives on a Laravel filesystem
| disk. The default disk is the private "local" disk, which is rooted at
| storage/app/private and is never web-served. Set DOCUMENTS_DISK=s3 (with the
| AWS_* variables) to move binaries to object storage in production without
| changing application code.
|
*/

return [

    /*
    | Disk that stores document binaries. Must be a private disk.
    */
    'disk' => env('DOCUMENTS_DISK', 'local'),

    /*
    | Key prefix inside the disk. Storage keys are opaque (UUID based) and are
    | never exposed to API clients.
    */
    'prefix' => env('DOCUMENTS_PREFIX', 'documents'),

    /*
    | Global upload ceiling in kilobytes. Categories may lower this but can
    | never raise it above the global value.
    */
    'max_file_size_kb' => (int) env('DOCUMENTS_MAX_FILE_SIZE_KB', 20480),

    /*
    | Content types accepted by the upload pipeline. These are matched against
    | the MIME type detected from the file's bytes, never the client-supplied
    | Content-Type header.
    */
    'allowed_mimes' => [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/gif',
        'image/tiff',
        'application/dicom',
        'text/plain',
        'text/csv',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ],

    /*
    | Extensions accepted by the upload pipeline. The extension is used to pick
    | a signature check and to build the storage key; it is never trusted as a
    | MIME source.
    */
    'allowed_extensions' => [
        'pdf', 'jpg', 'jpeg', 'png', 'webp', 'gif', 'tif', 'tiff', 'dcm',
        'txt', 'csv', 'doc', 'docx', 'xls', 'xlsx',
    ],

    /*
    | Extensions that must never be stored, regardless of detected MIME type.
    | This blocks server-side executables, scripts and browser-renderable
    | markup (which could otherwise be used for stored XSS).
    */
    'blocked_extensions' => [
        'php', 'php3', 'php4', 'php5', 'phtml', 'phar', 'pht',
        'exe', 'dll', 'so', 'bat', 'cmd', 'com', 'msi', 'scr', 'ps1', 'sh',
        'js', 'mjs', 'html', 'htm', 'xhtml', 'svg', 'svgz', 'xml', 'jar',
        'htaccess', 'htpasswd',
    ],

    /*
    | MIME types that may be rendered inline in a browser preview. Everything
    | else is delivered as an attachment with a generic download content type.
    */
    'preview_mimes' => [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/gif',
        'image/tiff',
    ],

    /*
    | Short-lived signed delivery links. Links are minted on demand and are
    | never persisted as document metadata.
    */
    'signed_url' => [
        'ttl_minutes' => (int) env('DOCUMENTS_SIGNED_URL_TTL_MINUTES', 5),
        'max_ttl_minutes' => (int) env('DOCUMENTS_SIGNED_URL_MAX_TTL_MINUTES', 15),
    ],

    /*
    | Maximum number of storage objects inspected by the health endpoint in one
    | run. Keeps the maintenance endpoint bounded on large buckets.
    */
    'health_scan_limit' => (int) env('DOCUMENTS_HEALTH_SCAN_LIMIT', 2000),

];
