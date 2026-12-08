<?php

namespace App\Http\Requests\Documents;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreDocumentCategoryRequest extends FormRequest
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
        return [
            'name' => ['required', 'string', 'max:120', 'unique:document_categories,name'],
            'slug' => ['nullable', 'string', 'max:120', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', 'unique:document_categories,slug'],
            'description' => ['nullable', 'string', 'max:1000'],
            'allowed_mime_types' => ['nullable', 'array', 'max:20'],
            'allowed_mime_types.*' => ['string', Rule::in((array) config('documents.allowed_mimes', []))],
            'max_file_size_kb' => ['nullable', 'integer', 'min:1', 'max:'.(int) config('documents.max_file_size_kb', 20480)],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
