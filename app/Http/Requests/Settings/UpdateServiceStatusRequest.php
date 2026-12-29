<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use App\Models\ServiceStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** The code is left out, because the records of people hold it. */
class UpdateServiceStatusRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:100'],
            'name_en' => ['nullable', 'string', 'max:100'],
            'modules' => ['required', 'array', 'min:1'],
            'modules.*' => ['string', 'distinct', Rule::in(ServiceStatus::MODULES)],
            'has_left' => ['required', 'boolean'],
            'sort_order' => ['required', 'integer', 'min:0', 'max:32767'],
            'is_active' => ['required', 'boolean'],
        ];
    }
}
