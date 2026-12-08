<?php

namespace App\Http\Requests\Documents;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateDocumentCategoryRequest extends FormRequest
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
        $categoryId = $this->route('category');
        $categoryId = is_object($categoryId) ? $categoryId->id : $categoryId;

        return [
            'name' => [
                'sometimes',
                'string',
                'max:120',
                Rule::unique('document_categories', 'name')->ignore($categoryId),
            ],
            'slug' => [
                'sometimes',
                'nullable',
                'string',
                'max:120',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('document_categories', 'slug')->ignore($categoryId),
            ],
            'description' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'allowed_mime_types' => ['sometimes', 'nullable', 'array', 'max:20'],
            'allowed_mime_types.*' => ['string', Rule::in((array) config('documents.allowed_mimes', []))],
            'max_file_size_kb' => ['sometimes', 'nullable', 'integer', 'min:1', 'max:'.(int) config('documents.max_file_size_kb', 20480)],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
