<?php

declare(strict_types=1);

namespace App\Http\Requests\ExternalCoachPerformanceUpdates;

use App\Concerns\PerformanceUpdateValidationRules;
use App\Models\ExternalCoachPerformanceUpdate;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReviewExternalCoachPerformanceUpdateRequest extends FormRequest
{
    use PerformanceUpdateValidationRules;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $update = $this->route('performance_update');
        $ability = $this->input('action') === 'correct' ? 'correct' : 'update';

        return $update instanceof ExternalCoachPerformanceUpdate
            && $this->user()?->can($ability, $update) === true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        // The report itself changes only when it is corrected.
        $correctionRules = array_map(
            fn (array $rules): array => ['exclude_unless:action,correct', ...$rules],
            $this->performanceUpdateRules(),
        );

        return [
            ...$correctionRules,
            'action' => ['required', 'string', Rule::in(['accept', 'reject', 'correct', 'lock'])],
            'review_remarks' => [
                Rule::requiredIf(fn (): bool => $this->input('action') === 'reject'),
                'nullable',
                'string',
                'max:2000',
            ],
        ];
    }
}
