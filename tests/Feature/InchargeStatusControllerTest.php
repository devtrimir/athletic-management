<?php

declare(strict_types=1);

use App\Models\Incharge;
use App\Models\InchargeStatusHistory;
use App\Models\Team;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia;

test('a status change is recorded and becomes the current status', function (): void {
    $user = rcUser('incharges.view', 'incharges.update');
    $incharge = Incharge::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->post(route('incharges.status.store', $incharge), [
            'status' => 'RETIRED',
            'effective_on' => '2026-12-01',
            'reason' => 'Order 12/2026',
        ])
        ->assertRedirect(route('incharges.status', $incharge));

    expect($incharge->refresh()->status)->toBe('RETIRED');

    $this->actingAs($user)
        ->get(route('incharges.status', $incharge))
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('incharges/show')
            ->where('activeTab', 'status')
            ->where('incharge.status', 'RETIRED')
            ->has('statusHistory', 1)
            ->where('statusHistory.0.status', 'RETIRED')
            ->where('statusHistory.0.effective_on', '2026-12-01')
            ->where('statusHistory.0.reason', 'Order 12/2026')
            ->where('statusHistory.0.recorded_by_name', $user->name)
        );

    $this->actingAs($user)
        ->get(route('incharges.changelog', $incharge))
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('auditLog', fn ($entries): bool => collect($entries)->pluck('subject')->contains('Status'))
        );
});

test('the latest status is listed first and is printed', function (): void {
    $user = rcUser('incharges.view');
    $incharge = Incharge::factory()->create(['organization_id' => $user->organization_id]);
    InchargeStatusHistory::factory()->for($incharge)->create(['status' => 'ACTIVE', 'effective_on' => '2026-02-01']);
    InchargeStatusHistory::factory()->for($incharge)->create(['status' => 'SUSPENDED', 'effective_on' => '2025-02-01']);

    $this->actingAs($user)
        ->get(route('incharges.preview', $incharge))
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('statusHistory.0.status', 'ACTIVE')
            ->where('statusHistory.1.status', 'SUSPENDED')
        );
});

test('a status change needs a known status, a date and the update permission', function (): void {
    $user = rcUser('incharges.view', 'incharges.update');
    $incharge = Incharge::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->post(route('incharges.status.store', $incharge), ['status' => 'ON_LEAVE'])
        ->assertSessionHasErrors(['status', 'effective_on']);

    $viewer = rcUser('incharges.view');
    $otherIncharge = Incharge::factory()->create(['organization_id' => $viewer->organization_id]);

    $this->actingAs($viewer)
        ->post(route('incharges.status.store', $otherIncharge), ['status' => 'RETIRED', 'effective_on' => '2026-12-01'])
        ->assertForbidden();

    expect($otherIncharge->refresh()->status)->toBe('ACTIVE');
});

test('only active team prabharis can be assigned to a team', function (): void {
    $user = rcUser('teams.view', 'teams.update');
    $team = Team::factory()->create(['organization_id' => $user->organization_id]);
    $incharge = Incharge::factory()->create([
        'organization_id' => $user->organization_id,
        'status' => 'SUSPENDED',
    ]);

    $this->actingAs($user)
        ->post(route('teams.incharge.store', $team), ['incharge_id' => $incharge->id])
        ->assertSessionHasErrors(['incharge_id'], null, 'assignIncharge');
});

test('the list can be filtered by status', function (): void {
    $user = rcUser('incharges.view');
    Incharge::factory()->create(['organization_id' => $user->organization_id]);
    $retired = Incharge::factory()->create(['organization_id' => $user->organization_id, 'status' => 'RETIRED']);

    $this->actingAs($user)
        ->get(route('incharges.index', ['filter' => ['status' => 'RETIRED']]))
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->has('incharges.data', 1)
            ->where('incharges.data.0.id', $retired->id)
        );
});

test('the old active switch becomes a status and can be restored', function (): void {
    $active = Incharge::factory()->create();
    $retired = Incharge::factory()->create(['status' => 'RETIRED']);
    $migration = require database_path('migrations/2026_12_28_173957_replace_is_active_with_status_on_incharges_table.php');

    $migration->down();

    expect((bool) DB::table('incharges')->where('id', $active->id)->value('is_active'))->toBeTrue()
        ->and((bool) DB::table('incharges')->where('id', $retired->id)->value('is_active'))->toBeFalse();

    $migration->up();

    expect($active->refresh()->status)->toBe('ACTIVE')
        ->and($retired->refresh()->status)->toBe('INACTIVE');
});
