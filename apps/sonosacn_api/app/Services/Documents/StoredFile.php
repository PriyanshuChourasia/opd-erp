<?php

namespace App\Services\Documents;

final class StoredFile
{
    public function __construct(
        public readonly string $disk,
        public readonly string $key,
        public readonly string $checksumSha256,
        public readonly int $sizeBytes,
    ) {}
}
