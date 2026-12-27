<?php

declare(strict_types=1);

namespace App\Http\Requests\ExternalCoaches;

use Illuminate\Foundation\Http\FormRequest;

class StoreExternalCoachPhotoRequest extends FormRequest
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
            'photo' => ['required', ...StoreExternalCoachRequest::PHOTO_RULES],
        ];
    }
}
