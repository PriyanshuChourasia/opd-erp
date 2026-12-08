<?php

namespace App\Http\Requests\Documents;

use Illuminate\Foundation\Http\FormRequest;

class ReplaceDocumentContentRequest extends FormRequest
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
        $maxKb = (int) config('documents.max_file_size_kb', 20480);

        return [
            'file' => ['required', 'file', 'max:'.$maxKb],
        ];
    }
}
