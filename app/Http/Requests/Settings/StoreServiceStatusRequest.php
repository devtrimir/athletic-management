<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use Illuminate\Validation\Rule;

class StoreServiceStatusRequest extends UpdateServiceStatusRequest
{
    protected function prepareForValidation(): void
    {
        $this->merge(['code' => $this->string('code')->trim()->upper()->toString()]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            ...parent::rules(),
            'code' => ['required', 'string', 'max:20', 'regex:/^[A-Z][A-Z0-9_]*$/', Rule::unique('service_statuses', 'code')],
        ];
    }
}
