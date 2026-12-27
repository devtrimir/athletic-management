<?php

declare(strict_types=1);

namespace App\Support\Coaches;

use App\Models\Coach;
use Illuminate\Database\Eloquent\Builder;

/**
 * The status tabs of the coach list, shared by its print and Excel file.
 *
 * A coach is active while assigned to an active team of the current session.
 */
class CoachStatusScope
{
    /** @param  array<string, mixed>  $filters */
    public static function fromFilters(array $filters): string
    {
        if (($filters['status_scope'] ?? null) === 'player_coaches') {
            return 'player_coaches';
        }

        $assignmentScope = $filters['has_active_assignment'] ?? null;

        if (in_array($assignmentScope, [false, 'false', '0', 0], true)) {
            return 'inactive';
        }

        if (in_array($assignmentScope, [true, 'true', '1', 1], true)) {
            return 'active';
        }

        return ($filters['status_scope'] ?? null) === 'inactive' ? 'inactive' : 'active';
    }

    /**
     * @param  Builder<Coach>  $query
     * @return Builder<Coach>
     */
    public static function apply(Builder $query, string $scope): Builder
    {
        return match ($scope) {
            'player_coaches' => $query->playerCoaches(),
            'inactive' => $query->whereDoesntHave('activeCurrentSessionAssignments'),
            default => $query->whereHas('activeCurrentSessionAssignments'),
        };
    }

    /** @param  Builder<Coach>  $query */
    public static function filterByAssignment(Builder $query, mixed $value): void
    {
        if ($value === 'true' || $value === true) {
            self::apply($query, 'active');
        } elseif ($value === 'false' || $value === false) {
            self::apply($query, 'inactive');
        }
    }
}
