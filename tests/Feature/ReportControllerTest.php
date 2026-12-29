<?php

declare(strict_types=1);

use App\Http\Controllers\ReportController;
use App\Models\Member;
use App\Models\MemberStatusHistory;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

// ---------------------------------------------------------------------------
// Index tests
// ---------------------------------------------------------------------------

test('unauthenticated user cannot access reports index', function (): void {
    $this->get(route('reports.index'))->assertRedirectToRoute('login');
});

test('user without reports.view gets 403 on index', function (): void {
    $user = rcUser();

    $this->actingAs($user)->get(route('reports.index'))->assertForbidden();
});

test('authenticated user with reports.view sees the reports page', function (): void {
    $this->actingAs(rcUser('reports.view'))
        ->get(route('reports.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('reports/index'));
});

test('the reports page and its side menu list every report once', function (): void {
    $reports = (new ReflectionClassConstant(ReportController::class, 'REPORTS'))->getValue();
    preg_match_all("/ key: '([^']+)',\s+name: '([^']+)'/", file_get_contents(resource_path('js/components/reports/report-groups.ts')), $listed);

    expect(array_combine($listed[1], $listed[2]))->toEqual(array_map(fn (array $report): string => $report['name_en'], $reports))
        ->and($listed[1])->toHaveCount(count($reports));
});

test('the numbers of each chart are columns of its report', function (): void {
    $charts = preg_split('/ \[([A-Z_]+)\]: \{/', file_get_contents(resource_path('js/components/reports/show/report-charts.ts')), flags: PREG_SPLIT_DELIM_CAPTURE);
    $reports = ['STRENGTH' => 'strength', 'EXTERNAL_ATTENDANCE' => 'external-attendance'];
    $this->actingAs(rcUser('reports.view'));

    expect([$charts[1], $charts[3]])->toEqualCanonicalizing(array_keys($reports));

    foreach ([1, 3] as $index) {
        preg_match_all("/ key: '([^']+)'/", $charts[$index + 1], $series);

        $this->get(route('reports.show', $reports[$charts[$index]]))
            ->assertInertia(fn ($page) => $page->where(
                'table.columns',
                fn ($columns): bool => $series[1] !== [] && array_diff(['name', ...$series[1]], collect($columns)->pluck('key')->all()) === [],
            ));
    }
});

test('reports are named in the language of the user', function (string $locale, string $name): void {
    $user = rcUser('reports.view');
    $user->update(['locale' => $locale]);

    $this->actingAs($user)->get(route('reports.show', 'strength'))
        ->assertInertia(fn ($page) => $page->where('report.name', $name));
})->with([['hi', 'संख्यात्मक रिपोर्ट'], ['en', 'Strength Report']]);

// ---------------------------------------------------------------------------
// Show tests
// ---------------------------------------------------------------------------

test('unauthenticated user cannot access reports show', function (): void {
    $this->get(route('reports.show', 'medals-by-member'))->assertRedirectToRoute('login');
});

test('user without reports.view gets 403 on show', function (): void {
    $user = rcUser();

    $this->actingAs($user)->get(route('reports.show', 'medals-by-member'))->assertForbidden();
});

test('unknown report key returns 404', function (): void {
    $user = rcUser('reports.view');

    $this->actingAs($user)->get(route('reports.show', 'does-not-exist'))->assertNotFound();
});

test('medals-by-member report returns 200', function (): void {
    $user = rcUser('reports.view');

    $this->actingAs($user)
        ->get(route('reports.show', 'medals-by-member'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('reports/show')
            ->where('report.key', 'medals-by-member')
            ->has('table.columns')
            ->has('table.rows')
            ->has('filters')
            ->has('sessions')
            ->has('sports')
            ->has('tiers')
            ->has('units'));
});

test('each valid report key returns 200', function (string $key): void {
    $user = rcUser('reports.view');

    $this->actingAs($user)
        ->get(route('reports.show', $key))
        ->assertOk();
})->with([
    'team-roster',
    'team-staffing',
    'team-movements',
    'age-service',
    'joining-exit-log',
    'service-status',
    'strength',
    'strength-athletes',
    'missing-details',
    'player-performance-ranking',
    'achievement-history',
    'merit-records',
    'participation',
    'promotions-rewards',
    'external-attendance',
    'external-performance',
    'sports-calendar',
]);

test('the address of a replaced report leads to the new one', function (string $oldKey, string $newAddress): void {
    $this->actingAs(rcUser('reports.view'))
        ->get("/reports/{$oldKey}")
        ->assertRedirect($newAddress);
})->with([
    ['medal-tally', '/reports/medals'],
    ['unit-headcount', '/reports/strength'],
    ['player-level-summary', '/reports/strength'],
    ['new-joiners', '/reports/joining-exit-log?group_by=joined'],
    ['resignation-dismissal-log', '/reports/joining-exit-log?group_by=left'],
]);

test('medals-by-member page has no limit unless one is asked for', function (): void {
    $user = rcUser('reports.view');

    $this->actingAs($user)
        ->get(route('reports.show', 'medals-by-member'))
        ->assertInertia(fn ($page) => $page->where('filters.limit', null));

    $this->actingAs($user)
        ->get(route('reports.show', ['key' => 'medals-by-member', 'limit' => 5]))
        ->assertInertia(fn ($page) => $page->where('filters.limit', 5));
});

test('the medal details can be loaded in one page for a whole tournament', function (): void {
    $this->actingAs(rcUser('reports.view'))
        ->getJson(route('v1.reports.medals.detail', ['per_page' => 1000]))
        ->assertOk()
        ->assertJsonPath('per_page', 1000);
});

test('columns and codes of a report are named in the language of the user', function (string $locale, array $expected): void {
    $user = rcUser('reports.view');
    $user->update(['locale' => $locale]);
    $member = Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'RESIGNED']);
    MemberStatusHistory::factory()->create(['member_id' => $member->id, 'status' => 'RESIGNED', 'effective_on' => '2024-01-10']);

    $this->actingAs($user)
        ->get(route('reports.show', ['key' => 'joining-exit-log', 'group_by' => 'left']))
        ->assertInertia(fn ($page) => $page
            ->where('table.columns.0.key', 'name')
            ->where('table.columns.0.label', $expected['name'])
            ->where('table.rows.0.cells.status', $expected['resigned']));
})->with([
    ['en', ['name' => 'Name', 'resigned' => 'Resigned']],
    ['hi', ['name' => 'नाम', 'resigned' => 'त्याग-पत्र']],
]);

test('a report with a row per athlete or event comes in pages', function (string $key): void {
    $this->actingAs(rcUser('reports.view'))
        ->get(route('reports.show', $key))
        ->assertInertia(fn ($page) => $page->where('table.pagination.per_page', 25));
})->with([
    'medals-by-member', 'missing-details', 'team-roster', 'team-movements', 'joining-exit-log', 'service-status', 'age-service',
    'achievement-history', 'merit-records', 'participation', 'promotions-rewards',
]);
