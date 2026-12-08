<?php

namespace App\Services\Documents;

use RuntimeException;

/**
 * A document operation failed for a reason the caller can act on (invalid file,
 * inconsistent storage, unsafe category change). The HTTP layer maps the code to
 * a status and the message to a client-safe error payload.
 */
class DocumentException extends RuntimeException
{
    public function __construct(
        string $message,
        public readonly string $errorCode = 'document_error',
        public readonly int $status = 422,
        public readonly ?string $field = null,
    ) {
        parent::__construct($message);
    }

    public static function invalidFile(string $message, string $field = 'file'): self
    {
        return new self($message, 'DOCUMENT_INVALID_FILE', 422, $field);
    }

    public static function storageFailure(string $message = 'The file could not be stored. Please try again.'): self
    {
        return new self($message, 'DOCUMENT_STORAGE_FAILURE', 500);
    }

    public static function conflict(string $message, string $code = 'DOCUMENT_CONFLICT'): self
    {
        return new self($message, $code, 409);
    }

    public static function missingContent(string $message = 'The stored file is no longer available.'): self
    {
        return new self($message, 'DOCUMENT_CONTENT_MISSING', 409);
    }
}
