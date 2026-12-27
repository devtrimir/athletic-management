<?php

declare(strict_types=1);

namespace App\Concerns;

use App\Models\ExternalCoachPerformanceUpdate;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;

trait PerformanceUpdateValidationRules
{
    /**
     * What the external coach reports and an admin may correct.
     *
     * @return array<string, list<ValidationRule|string|object>>
     */
    protected function performanceUpdateRules(): array
    {
        return [
            'performance_level' => ['nullable', 'string', Rule::in(ExternalCoachPerformanceUpdate::LEVELS)],
            'performance_score' => ['nullable', 'integer', 'min:1', 'max:10'],
            'training_summary' => ['required', 'string', 'max:3000'],
            'improvement_notes' => ['nullable', 'string', 'max:3000'],
            'injury_or_fitness_notes' => ['nullable', 'string', 'max:3000'],
            'next_focus' => ['nullable', 'string', 'max:3000'],
        ];
    }
}
