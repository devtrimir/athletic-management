<?php

declare(strict_types=1);

use App\Models\Member;
use App\Models\Sport;
use App\Models\Unit;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('the print has the chosen columns and names the filters', function (): void {
    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id, 'name' => 'Judo']);
    Member::factory()->create(['organization_id' => $user->organization_id])->playableSports()->attach($sport->id);

    $this->actingAs($user)
        ->get(route('reports.print', ['key' => 'strength', 'sport_id' => $sport->id, 'columns' => ['total', 'women']]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('reports/print')
            ->where('title', 'Strength Report')
            ->where('chosenColumns', ['name', 'women', 'total'])
            ->where('filterLines', ['Sport: Judo'])
            ->has('table.rows', 1)
            ->where('table.totals.total', 1));
});

test('the print does not name a unit of another organisation', function (): void {
    $otherUnit = Unit::factory()->create();

    $this->actingAs(rcUser('reports.view'))
        ->get(route('reports.print', ['key' => 'medals-by-member', 'unit_id' => $otherUnit->id]))
        ->assertInertia(fn ($page) => $page->where('filterLines', []));
});

test('every report can be printed', function (string $key): void {
    $this->actingAs(rcUser('reports.view'))->get(route('reports.print', $key))->assertOk();
})->with([
    'medals-by-member', 'strength', 'strength-athletes', 'missing-details', 'team-roster', 'team-staffing', 'team-movements', 'joining-exit-log', 'service-status', 'age-service',
    'player-performance-ranking', 'achievement-history', 'participation', 'promotions-rewards', 'external-attendance', 'external-performance', 'sports-calendar',
]);

test('the print needs a known report and the permission', function (): void {
    $this->actingAs(rcUser('reports.view'))->get(route('reports.print', 'no-such-report'))->assertNotFound();
    $this->actingAs(rcUser())->get(route('reports.print', 'strength'))->assertForbidden();
});
