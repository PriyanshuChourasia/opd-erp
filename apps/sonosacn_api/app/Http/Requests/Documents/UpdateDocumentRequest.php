<?php

namespace App\Http\Requests\Documents;

use App\Models\Document;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Content replacement has its own endpoint; this request only accepts
     * metadata so a PATCH can never swap the binary silently.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'display_name' => ['sometimes', 'nullable', 'string', 'max:200'],
            'category_id' => ['sometimes', 'nullable', 'uuid', 'exists:document_categories,id'],
            'document_type' => ['sometimes', 'string', Rule::in(Document::TYPES)],
            'visibility' => ['sometimes', 'string', Rule::in(Document::VISIBILITIES)],
            'status' => ['sometimes', 'string', Rule::in(Document::STATUSES)],
            'resource_type' => ['sometimes', 'nullable', 'string', 'max:64'],
            'resource_id' => ['sometimes', 'nullable', 'uuid'],
            'metadata' => ['sometimes', 'nullable', 'array', 'max:30'],
            'metadata.*' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
