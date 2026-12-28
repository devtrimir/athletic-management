<?php

declare(strict_types=1);

namespace App\Http\Requests\Incharges;

use App\Rules\UniquePnoAcrossPeople;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInchargeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        $orgId = (int) $this->user()->organization_id;

        return [
            'full_name' => ['required', 'string', 'max:255'],
            'full_name_en' => ['nullable', 'string', 'max:255'],
            'father_name' => ['nullable', 'string', 'max:255'],
            'gender' => ['nullable', Rule::in(['M', 'F', 'O'])],
            'date_of_birth' => ['nullable', 'date', 'before:today'],
            'blood_group' => ['nullable', Rule::in(['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'])],
            'pno' => ['required', 'string', 'max:20', new UniquePnoAcrossPeople($orgId)],
            'rank' => ['nullable', 'string', 'max:100'],
            'mobile' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string', 'max:4000'],
            'home_district_id' => ['nullable', 'integer', Rule::exists('districts', 'id'), 'prohibits:other_home_district'],
            'other_home_district' => ['nullable', 'string', 'max:255', 'prohibits:home_district_id'],
            // Posted at a unit or in a district, never both.
            'unit_id' => ['nullable', 'integer', Rule::exists('units', 'id')->where('organization_id', $orgId), 'prohibits:district_id'],
            'district_id' => ['nullable', 'integer', Rule::exists('districts', 'id'), 'prohibits:unit_id'],
            'joining_date' => ['nullable', 'date'],
            'initial_rank' => ['nullable', 'string', 'max:100'],
            'promotion_date' => ['nullable', 'date'],
            'is_active' => ['boolean'],
            'remarks' => ['nullable', 'string'],
        ];
    }
}
