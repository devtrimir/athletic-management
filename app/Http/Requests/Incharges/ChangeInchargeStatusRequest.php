<?php

declare(strict_types=1);

namespace App\Http\Requests\Incharges;

use App\Models\ServiceStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ChangeInchargeStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        return [
            'status' => ['required', Rule::in(ServiceStatus::offeredCodes('incharges'))],
            'effective_on' => ['required', 'date'],
            'reason' => ['nullable', 'string'],
        ];
    }
}
