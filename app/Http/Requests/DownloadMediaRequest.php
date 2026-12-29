<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class DownloadMediaRequest extends FormRequest
{
    /** Keeps the URL short enough for web servers and the ZIP quick to build. */
    public const MAX_FILES = 100;

    /** Who may download depends on the person, so the controllers check it. */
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
            'ids' => ['required', 'array', 'max:'.self::MAX_FILES],
            'ids.*' => ['integer'],
        ];
    }
}
