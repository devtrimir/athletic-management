<?php

declare(strict_types=1);

namespace App\Http\Requests\Coaches;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCoachSportRequest extends FormRequest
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
        $orgId = (int) $this->user()->organization_id;

        return [
            'sport_id' => [
                'required',
                'integer',
                Rule::exists('sports', 'id')->where('organization_id', $orgId),
                Rule::unique('coach_sport', 'sport_id')
                    ->where('coach_id', $this->route('coach')->id)
                    ->ignore($this->route('coachSport')),
            ],
            'level_master_id' => ['nullable', 'integer', Rule::exists('tournament_tiers', 'id')],
            'level' => ['nullable', 'string', 'max:100'],
            'sport_event' => ['nullable', 'string', 'max:255'],
            'is_primary' => ['nullable', 'boolean'],
            'effective_from' => ['nullable', 'date'],
            'effective_to' => ['nullable', 'date', 'after_or_equal:effective_from'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'sport_id.unique' => __('This coach already has this sport.'),
            'effective_to.after_or_equal' => __('The "To" date must be on or after the "From" date.'),
        ];
    }
}
