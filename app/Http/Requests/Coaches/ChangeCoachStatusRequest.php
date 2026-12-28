<?php

declare(strict_types=1);

namespace App\Http\Requests\Coaches;

use App\Models\ServiceStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ChangeCoachStatusRequest extends FormRequest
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
            'status' => ['required', Rule::in(ServiceStatus::offeredCodes('coaches'))],
            'effective_on' => ['required', 'date'],
            'reason' => ['nullable', 'string'],
        ];
    }
}
