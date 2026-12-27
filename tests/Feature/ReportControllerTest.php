<?php

declare(strict_types=1);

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

test('authenticated user with reports.view sees reports gallery', function (): void {
    $user = rcUser('reports.view');

    $response = $this->actingAs($user)->get(route('reports.index'));

    $response->assertOk()->assertInertia(
        fn ($page) => $page
            ->component('reports/index')
            ->has('reports', 11)
            ->where('reports.0.key', 'medal-tally'),
    );
});

test('reports are named in the language of the user', function (string $locale, string $name): void {
    $user = rcUser('reports.view');
    $user->update(['locale' => $locale]);

    $this->actingAs($user)->get(route('reports.index'))
        ->assertInertia(fn ($page) => $page->where('reports.0.name', $name));
    $this->actingAs($user)->get(route('reports.show', 'medal-tally'))
        ->assertInertia(fn ($page) => $page->where('report.name', $name));
})->with([['hi', 'पदक तालिका'], ['en', 'Medal Tally']]);

// ---------------------------------------------------------------------------
// Show tests
// ---------------------------------------------------------------------------

test('unauthenticated user cannot access reports show', function (): void {
    $this->get(route('reports.show', 'medal-tally'))->assertRedirectToRoute('login');
});

test('user without reports.view gets 403 on show', function (): void {
    $user = rcUser();

    $this->actingAs($user)->get(route('reports.show', 'medal-tally'))->assertForbidden();
});

test('unknown report key returns 404', function (): void {
    $user = rcUser('reports.view');

    $this->actingAs($user)->get(route('reports.show', 'does-not-exist'))->assertNotFound();
});

test('medal-tally report returns 200 with correct structure', function (): void {
    $user = rcUser('reports.view');

    $response = $this->actingAs($user)->get(route('reports.show', 'medal-tally'));

    $response->assertOk()->assertInertia(
        fn ($page) => $page
            ->component('reports/show')
            ->has('report')
            ->where('report.key', 'medal-tally')
            ->has('table.columns')
            ->has('table.rows')
            ->has('filters')
            ->has('sessions')
            ->has('sports')
            ->has('tiers')
            ->has('units'),
    );
});

test('medals-by-member report returns 200', function (): void {
    $user = rcUser('reports.view');

    $this->actingAs($user)
        ->get(route('reports.show', 'medals-by-member'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('reports/show')->where('report.key', 'medals-by-member'));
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
    'strength',
    'missing-details',
    'player-performance-ranking',
    'achievement-history',
]);

test('the address of a replaced report leads to the new one', function (string $oldKey, string $newAddress): void {
    $this->actingAs(rcUser('reports.view'))
        ->get("/reports/{$oldKey}")
        ->assertRedirect($newAddress);
})->with([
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
