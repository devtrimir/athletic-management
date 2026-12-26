<?php

declare(strict_types=1);

namespace App\Http\Requests\ExternalCoaches;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateExternalCoachRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'phone' => $this->normalizeIndianMobile($this->input('phone')),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $externalCoach = $this->route('external_coach');
        $externalCoachId = is_object($externalCoach) && method_exists($externalCoach, 'getKey') ? $externalCoach->getKey() : null;

        return [
            ...StoreExternalCoachRequest::extraRules(),
            'name' => ['required', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'regex:/^[6-9]\d{9}$/', Rule::unique('external_coaches', 'phone')->ignore($externalCoachId)],
            'email' => ['required', 'email', 'max:255', Rule::unique('external_coaches', 'email')->ignore($externalCoachId)],
            'password' => ['nullable', 'string', 'min:8'],
            'gender' => ['nullable', Rule::in(['M', 'F', 'O'])],
            'date_of_birth' => ['nullable', 'date'],
            'address' => ['nullable', 'string', 'max:4000'],
            'district_id' => ['nullable', 'integer', Rule::exists('districts', 'id')],
            'city' => ['nullable', 'string', 'max:255'],
            'experience_years' => ['nullable', 'integer', 'min:0', 'max:80'],
            'certification_details' => ['nullable', 'string', 'max:4000'],
            'emergency_contact' => ['nullable', 'string', 'max:50'],
            'remarks' => ['nullable', 'string', 'max:4000'],
            'status' => ['required', Rule::in(['pending_invite', 'active', 'inactive', 'suspended', 'blacklisted'])],
            'status_reason' => ['nullable', 'string', 'max:4000', Rule::requiredIf(fn (): bool => $this->isNewlyBarred())],
        ];
    }

    /** The reason is stored with the change of the status, so an unchanged status needs none. */
    private function isNewlyBarred(): bool
    {
        $status = $this->string('status')->toString();

        return in_array($status, ['suspended', 'blacklisted'], true)
            && $this->route('external_coach')?->status !== $status;
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'phone.regex' => __('Enter a valid Indian mobile number.'),
        ];
    }

    private function normalizeIndianMobile(mixed $value): mixed
    {
        if (! is_string($value)) {
            return $value;
        }

        $digits = preg_replace('/\D+/', '', trim($value));

        if ($digits === '') {
            return null;
        }

        if (strlen($digits) === 12 && str_starts_with($digits, '91')) {
            return substr($digits, 2);
        }

        if (strlen($digits) === 11 && str_starts_with($digits, '0')) {
            return substr($digits, 1);
        }

        return $digits;
    }
}
