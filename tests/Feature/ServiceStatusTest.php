<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\Coach;
use App\Models\Incharge;
use App\Models\Member;
use App\Models\MemberStatusHistory;
use App\Models\ServiceStatus;
use App\Models\User;
use App\Services\AuditLogBuilder;
use App\Services\Reports\JoiningExitReport;

/** Sends a status change for a new person of a module, and returns that person. */
function changeStatusOf(string $module, string $status): Member|Coach|Incharge
{
    $user = rcUser('members.changeStatus', 'coaches.update', 'incharges.update');
    $person = match ($module) {
        'members' => Member::factory(),
        'coaches' => Coach::factory(),
        'incharges' => Incharge::factory(),
    };
    $person = $person->create(['organization_id' => $user->organization_id]);
    $route = ['members' => 'members.status.store', 'coaches' => 'coaches.status.store', 'incharges' => 'incharges.status.store'][$module];

    test()->actingAs($user)->post(route($route, $person), [
        'status' => $status,
        'effective_on' => '2026-06-17',
        'reason' => 'Order 12',
    ]);

    return $person->refresh();
}

/** The status the person has now. */
function statusOf(Member|Coach|Incharge $person): ?string
{
    return $person->current_status ?? $person->coach_status ?? $person->status;
}

test('a new status can be given in the modules it is meant for', function (string $module): void {
    ServiceStatus::factory()->create(['code' => 'ON_LEAVE', 'modules' => [$module]]);

    $person = changeStatusOf($module, 'ON_LEAVE');

    expect(statusOf($person))->toBe('ON_LEAVE')
        ->and($person->statusHistory()->first()->status)->toBe('ON_LEAVE');
})->with(ServiceStatus::MODULES);

test('a status is refused outside its modules, or when it is switched off', function (string $module): void {
    ServiceStatus::factory()->create(['code' => 'ELSEWHERE', 'modules' => array_values(array_diff(ServiceStatus::MODULES, [$module]))]);
    ServiceStatus::factory()->create(['code' => 'OFF', 'is_active' => false]);

    foreach (['ELSEWHERE', 'OFF'] as $status) {
        $person = changeStatusOf($module, $status);

        expect(statusOf($person))->not->toBe($status)
            ->and($person->statusHistory()->count())->toBe(0);
    }
})->with(ServiceStatus::MODULES);

test('a coach keeps a status that is switched off when other details are saved', function (): void {
    ServiceStatus::firstWhere('code', 'TRANSFERRED')->update(['is_active' => false]);
    $user = rcUser('coaches.update');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id, 'coach_status' => 'TRANSFERRED']);

    $this->actingAs($user)
        ->put(route('coaches.update', $coach), ['full_name' => 'New name', 'coach_status' => 'TRANSFERRED'])
        ->assertSessionHasNoErrors();

    expect($coach->refresh()->full_name)->toBe('New name');
});

test('the exit report follows the setting for those who left the service', function (): void {
    ServiceStatus::factory()->create(['code' => 'VRS', 'has_left' => true]);
    ServiceStatus::factory()->create(['code' => 'ON_LEAVE', 'has_left' => false]);
    $member = Member::factory()->create(['current_status' => 'VRS']);
    Member::factory()->create(['organization_id' => $member->organization_id, 'current_status' => 'ON_LEAVE']);

    $rows = app(JoiningExitReport::class)->run($member->organization_id, ['group_by' => JoiningExitReport::LEFT]);

    expect($rows->pluck('status')->all())->toBe(['VRS']);
});

test('the change log shows the name of a status', function (): void {
    ServiceStatus::firstWhere('code', 'TRANSFERRED')->update(['name' => 'तबादला']);

    $coach = changeStatusOf('coaches', 'TRANSFERRED');

    expect(json_encode(app(AuditLogBuilder::class)->forCoach($coach), JSON_UNESCAPED_UNICODE))
        ->toContain('तबादला')
        ->not->toContain('"TRANSFERRED"');
});

test('the browser gets the texts again after a status is renamed', function (): void {
    $user = User::factory()->create(['locale' => 'hi']);
    $visit = fn (string $loaded) => $this->actingAs($user)->withHeaders([
        'X-Inertia' => 'true',
        'X-Inertia-Version' => app(HandleInertiaRequests::class)->version(request()),
        'X-Inertia-Except-Once-Props' => $loaded,
    ])->get(route('profile.edit'));

    $key = array_key_first($visit('')->json('onceProps'));

    expect($visit($key)->json('props'))->not->toHaveKey('translations');

    ServiceStatus::firstWhere('code', 'RETIRED')->update(['name' => 'सेवा पूर्ण']);

    expect($visit($key)->json('props.translations')['service_status.RETIRED'])->toBe('सेवा पूर्ण');
});

test('the command adds a status that people have, and leaves the others alone', function (): void {
    ServiceStatus::firstWhere('code', 'SUSPENDED')->delete();
    Member::factory()->create(['current_status' => 'ON_DEPUTATION']);
    Coach::factory()->create(['coach_status' => 'RETIRED']);

    $this->artisan('statuses:sync')->expectsOutputToContain('Added the status ON_DEPUTATION.')->assertSuccessful();
    $this->artisan('statuses:sync')->doesntExpectOutputToContain('Added')->assertSuccessful();

    expect(ServiceStatus::firstWhere('code', 'ON_DEPUTATION'))
        ->name->toBe('On Deputation')
        ->modules->toBe(['members'])
        ->and(ServiceStatus::where('code', 'SUSPENDED')->exists())->toBeFalse()
        ->and(ServiceStatus::count())->toBe(9);
});

test('people with the old doping status are dope positive after the migration', function (): void {
    $migration = require glob(database_path('migrations/*_rename_doping_status_to_dope_positive.php'))[0];
    $member = Member::factory()->create(['current_status' => 'DOPE_POSITIVE']);
    $history = MemberStatusHistory::factory()->create(['member_id' => $member->id, 'status' => 'DOPE_POSITIVE']);

    $migration->down();

    expect($member->refresh()->current_status)->toBe('DOPING_DISQUALIFIED')
        ->and($history->refresh()->status)->toBe('DOPING_DISQUALIFIED');

    $migration->up();

    expect($member->refresh()->current_status)->toBe('DOPE_POSITIVE')
        ->and($history->refresh()->status)->toBe('DOPE_POSITIVE')
        ->and(ServiceStatus::firstWhere('code', 'DOPE_POSITIVE'))->name_en->toBe('Dope positive')
        ->and(ServiceStatus::where('code', 'DOPING_DISQUALIFIED')->exists())->toBeFalse();
});
