<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DocumentCategoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'allowed_mime_types' => $this->allowed_mime_types,
            'max_file_size_kb' => $this->max_file_size_kb,
            'effective_max_file_size_kb' => $this->effectiveMaxFileSizeKb(),
            'is_active' => (bool) $this->is_active,
            'document_count' => $this->whenCounted('documents'),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
