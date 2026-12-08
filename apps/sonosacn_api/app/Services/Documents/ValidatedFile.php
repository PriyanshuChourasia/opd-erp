<?php

namespace App\Services\Documents;

final class ValidatedFile
{
    public function __construct(
        public readonly string $originalFilename,
        public readonly string $extension,
        public readonly string $mimeType,
        public readonly int $sizeBytes,
        public readonly string $checksumSha256,
    ) {}
}
