<?php

declare(strict_types=1);

namespace App\Http\Requests\ExternalCoaches;

use App\Models\ExternalCoachDocument;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Rule;

class StoreExternalCoachDocumentsRequest extends FormRequest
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
            'documents' => ['required', 'array', 'max:10'],
            'documents.*.type' => ['required', Rule::in(ExternalCoachDocument::TYPES)],
            'documents.*.file' => [
                // 17 MB, because the server takes 20 MB for one upload with all its files.
                'required', 'file', 'mimes:pdf,jpg,jpeg,png,webp', 'max:17408',
                // A "combined" document is every proof merged into one PDF.
                function (string $attribute, mixed $value, Closure $fail): void {
                    $type = $this->input(str_replace('.file', '.type', $attribute));

                    if ($type === 'combined' && $value instanceof UploadedFile && $value->getMimeType() !== 'application/pdf') {
                        $fail(__('A combined document must be a PDF.'));
                    }
                },
            ],
        ];
    }
}
