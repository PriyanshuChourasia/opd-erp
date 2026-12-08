<?php

namespace App\Http\Requests\Documents;

use Illuminate\Foundation\Http\FormRequest;

class SyncDocumentAccessRequest extends FormRequest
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
            // `present` allows an empty array so grants can be revoked.
            'users' => ['present', 'array', 'max:100'],
            'users.*' => ['uuid', 'exists:users,id'],
        ];
    }
}
