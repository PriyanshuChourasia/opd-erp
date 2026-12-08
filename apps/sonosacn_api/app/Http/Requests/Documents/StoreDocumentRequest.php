<?php

namespace App\Http\Requests\Documents;

use App\Models\Document;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        // The real MIME, signature and category-limit checks happen in the
        // storage service against the file bytes. This rule only rejects
        // oversized bodies early so PHP does not buffer unbounded input.
        $maxKb = (int) config('documents.max_file_size_kb', 20480);

        return [
            'file' => ['required', 'file', 'max:'.$maxKb],
            'display_name' => ['nullable', 'string', 'max:200'],
            'category_id' => ['nullable', 'uuid', 'exists:document_categories,id'],
            'document_type' => ['nullable', 'string', Rule::in(Document::TYPES)],
            'visibility' => ['nullable', 'string', Rule::in(Document::VISIBILITIES)],
            'resource_type' => ['nullable', 'string', 'max:64'],
            'resource_id' => ['nullable', 'uuid'],
            'metadata' => ['nullable', 'array', 'max:30'],
            'metadata.*' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
