<?php

declare(strict_types=1);

use App\Concerns\HasReportFilters;
use Illuminate\Http\Request;

// Minimal anonymous class so we can test the trait in isolation.
function makeFilterHost(): object
{
    return new class
    {
        use HasReportFilters;

        public function filterRules(): array
        {
            return $this->reportFilterRules();
        }

        public function filters(Request $request): array
        {
            return $this->resolvedFilters($request);
        }
    };
}

test('reportFilterRules returns rules for all four filter keys', function (): void {
    $rules = makeFilterHost()->filterRules();

    expect($rules)->toHaveKeys(['session_id', 'sport_id', 'unit_id', 'tier_id']);

    foreach (['session_id', 'sport_id', 'unit_id', 'tier_id'] as $key) {
        expect($rules[$key])->toContain('nullable', 'integer');
    }
});

test('resolvedFilters returns empty filters when no query params present', function (): void {
    $request = Request::create('/reports', 'GET');

    $filters = makeFilterHost()->filters($request);

    expect($filters)->toMatchArray([
        'session_ids' => [],
        'sport_ids' => [],
        'unit_ids' => [],
        'tier_ids' => [],
        'year_from' => null,
        'year_to' => null,
    ]);
});

test('resolvedFilters returns correct integers when params present', function (): void {
    $request = Request::create('/reports', 'GET', [
        'session_id' => '3',
        'sport_id' => '7',
        'unit_id' => '12',
        'tier_id' => '2',
    ]);

    $filters = makeFilterHost()->filters($request);

    expect($filters)->toMatchArray([
        'session_ids' => [3],
        'sport_ids' => [7],
        'unit_ids' => [12],
        'tier_ids' => [2],
    ]);
});

test('resolvedFilters ignores zero', function (): void {
    $request = Request::create('/reports', 'GET', ['session_id' => '0']);

    $filters = makeFilterHost()->filters($request);

    expect($filters['session_ids'])->toBe([]);
});
