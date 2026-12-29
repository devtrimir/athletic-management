<?php

declare(strict_types=1);

use App\Models\AuditLog;
use App\Models\District;
use App\Models\Incharge;
use App\Models\Organization;
use App\Models\Rank;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\TeamInchargeAssignment;
use App\Models\Unit;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;

test('incharges table exists with required columns', function (): void {
    expect(Schema::hasTable('incharges'))->toBeTrue();

    foreach (['organization_id', 'full_name', 'pno', 'rank', 'designation', 'mobile', 'email', 'status', 'remarks', 'deleted_at'] as $column) {
        expect(Schema::hasColumn('incharges', $column))->toBeTrue();
    }
});

test('incharge index requires permission', function (): void {
    $user = rcUser();

    $this->actingAs($user)
        ->get(route('incharges.index'))
        ->assertForbidden();
});

test('can create update and view an incharge profile', function (): void {
    $user = rcUser('incharges.view', 'incharges.create', 'incharges.update');

    $this->actingAs($user)
        ->post(route('incharges.store'), [
            'full_name' => 'Asha Singh',
            'pno' => 'PNO-100',
            'rank' => 'Inspector',
            'mobile' => '9999999999',
            'email' => 'asha@example.com',
            'remarks' => 'Handles multiple teams.',
        ])
        ->assertRedirect();

    $incharge = Incharge::query()->where('pno', 'PNO-100')->firstOrFail();

    expect($incharge->organization_id)->toBe($user->organization_id)
        ->and($incharge->full_name)->toBe('Asha Singh');

    $this->actingAs($user)
        ->patch(route('incharges.update', $incharge), [
            'full_name' => 'Asha Kumari',
            'pno' => 'PNO-100',
            'rank' => 'Inspector',
            'mobile' => '8888888888',
            'email' => 'asha.kumari@example.com',
            'remarks' => 'Updated.',
        ])
        ->assertRedirect(route('incharges.show', $incharge));

    expect($incharge->refresh()->full_name)->toBe('Asha Kumari')
        ->and($incharge->status)->toBe('ACTIVE');

    $this->actingAs($user)
        ->get(route('incharges.show', $incharge))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('incharges/show')
            ->where('activeTab', 'overview')
            ->where('incharge.full_name', 'Asha Kumari')
            ->has('summary')
            ->missing('assignments')
            ->missing('auditLog')
        );
});

test('incharge store validates required and unique pno fields', function (): void {
    $user = rcUser('incharges.view', 'incharges.create');
    Incharge::factory()->create(['organization_id' => $user->organization_id, 'pno' => 'PNO-100']);

    $this->actingAs($user)
        ->post(route('incharges.store'), [
            'full_name' => '',
            'pno' => 'PNO-100',
        ])
        ->assertSessionHasErrors(['full_name', 'pno']);
});

test('incharge profile tab routes return focused payloads', function (): void {
    $user = rcUser('incharges.view');
    $organization = Organization::findOrFail($user->organization_id);
    $incharge = Incharge::factory()->forOrganization($organization)->create();
    $team = Team::factory()->forOrganization($organization)->create();

    TeamInchargeAssignment::factory()->create([
        'team_id' => $team->id,
        'incharge_id' => $incharge->id,
        'full_name' => $incharge->full_name,
        'pno' => $incharge->pno,
    ]);

    $this->actingAs($user)
        ->get(route('incharges.teams', $incharge))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('incharges/show')
            ->where('activeTab', 'teams')
            ->has('assignments', 1)
            ->missing('auditLog')
        );

    AuditLog::create([
        'user_id' => $user->id,
        'organization_id' => $user->organization_id,
        'entity' => 'Incharge',
        'entity_id' => $incharge->id,
        'action' => 'updated',
        'diff' => ['old' => ['full_name' => 'Old'], 'new' => ['full_name' => $incharge->full_name]],
        'at' => now(),
    ]);

    $this->actingAs($user)
        ->get(route('incharges.changelog', $incharge))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('incharges/show')
            ->where('activeTab', 'changelog')
            ->has('auditLog')
            ->missing('assignments')
        );
});

test('incharge change log offers the filter choices of the whole log', function (): void {
    $user = rcUser('incharges.view');
    $incharge = Incharge::factory()->forOrganization(Organization::findOrFail($user->organization_id))->create();
    AuditLog::query()->delete();

    foreach (['created' => '2024-05-01', 'updated' => '2026-05-01'] as $action => $day) {
        $this->travelTo($day);
        AuditLog::create([
            'organization_id' => $user->organization_id,
            'entity' => 'Incharge',
            'entity_id' => $incharge->id,
            'action' => $action,
            'diff' => $action === 'updated' ? ['old' => ['rank' => 'A'], 'new' => ['rank' => 'B']] : ['rank' => 'A'],
        ]);
    }

    $this->actingAs($user)
        ->getJson(route('v1.incharges.audit-log.index', ['incharge' => $incharge, 'year' => '2026']))
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('meta.choices', [
            'years' => ['2026', '2024'],
            'actions' => ['updated', 'created'],
            'subjects' => ['Incharge'],
        ]);
});

test('incharge routes do not expose another organization records', function (): void {
    $user = rcUser('incharges.view');
    $otherOrg = Organization::factory()->create();
    $incharge = Incharge::withoutGlobalScopes()->create(
        Incharge::factory()->make(['organization_id' => $otherOrg->id])->getAttributes()
    );

    $this->actingAs($user)
        ->get(route('incharges.show', $incharge))
        ->assertNotFound();
});

test('can soft delete an incharge', function (): void {
    $user = rcUser('incharges.view', 'incharges.delete');
    $incharge = Incharge::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->delete(route('incharges.destroy', $incharge))
        ->assertRedirect(route('incharges.index'));

    $this->assertSoftDeleted($incharge);
});

test('index provides rank master data so the listing can show the rank name', function (): void {
    $user = rcUser('incharges.view');
    $rank = Rank::create([
        'code' => 'INSPECTOR',
        'name' => 'निरीक्षक',
        'short_name' => 'INS',
        'rank_order' => 1,
        'is_active' => true,
    ]);
    $incharge = Incharge::factory()->create([
        'organization_id' => $user->organization_id,
        'rank' => $rank->code,
    ]);

    $this->actingAs($user)
        ->get(route('incharges.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('incharges/index')
            ->has('ranks')
            ->where('ranks.0.code', $rank->code)
            ->where('ranks.0.name', 'निरीक्षक')
            ->where('incharges.data.0.rank', $rank->code)
            ->where('incharges.data.0.full_name', $incharge->full_name)
        );
});

test('show provides rank master data so the profile can show the rank name', function (): void {
    $user = rcUser('incharges.view');
    $rank = Rank::create([
        'code' => 'INSPECTOR',
        'name' => 'निरीक्षक',
        'short_name' => 'INS',
        'rank_order' => 1,
        'is_active' => true,
    ]);
    $incharge = Incharge::factory()->create([
        'organization_id' => $user->organization_id,
        'rank' => $rank->code,
    ]);

    $this->actingAs($user)
        ->get(route('incharges.show', $incharge))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('incharges/show')
            ->has('ranks')
            ->where('ranks.0.code', $rank->code)
            ->where('ranks.0.name', 'निरीक्षक')
            ->where('incharge.rank', $rank->code)
        );
});

test('index filters prabhari by rank, assignment and the teams they hold', function (): void {
    $user = rcUser('incharges.view');
    $organization = Organization::findOrFail($user->organization_id);
    [$judo, $boxing] = Sport::factory()->count(2)->create();
    [$current, $previous] = SportSession::factory()->count(2)->create(['organization_id' => $organization->id]);

    $assigned = Incharge::factory()->create(['organization_id' => $organization->id, 'rank' => 'SI']);
    $unassigned = Incharge::factory()->create(['organization_id' => $organization->id, 'rank' => 'INSPECTOR']);

    foreach ([[$judo, $current], [$boxing, $previous]] as [$sport, $session]) {
        $team = Team::factory()->forOrganization($organization)->create([
            'sport_id' => $sport->id,
            'session_id' => $session->id,
        ]);
        TeamInchargeAssignment::factory()->create(['team_id' => $team->id, 'incharge_id' => $assigned->id]);
    }

    $idsFor = fn (array $filter): array => collect(
        $this->actingAs($user)
            ->get(route('incharges.index', ['filter' => $filter]))
            ->assertOk()
            ->inertiaProps('incharges.data')
    )->pluck('id')->all();

    expect($idsFor(['rank' => 'INSPECTOR']))->toBe([$unassigned->id])
        ->and($idsFor(['assignment' => 'assigned']))->toBe([$assigned->id])
        ->and($idsFor(['assignment' => 'unassigned']))->toBe([$unassigned->id])
        ->and($idsFor(['sport_id' => $judo->id, 'session_id' => $current->id]))->toBe([$assigned->id])
        ->and($idsFor(['sport_id' => $judo->id, 'session_id' => $previous->id]))->toBe([]);
});

test('saves and shows the personal and service details of a prabhari', function (): void {
    $user = rcUser('incharges.view', 'incharges.create', 'incharges.update');
    [$home, $posting] = District::factory()->count(2)->create();
    $details = [
        'full_name' => 'आशा सिंह',
        'full_name_en' => 'Asha Singh',
        'father_name' => 'राम सिंह',
        'gender' => 'F',
        'date_of_birth' => '1985-04-10',
        'blood_group' => 'B+',
        'address' => 'Civil Lines',
        'home_district_id' => $home->id,
        'other_home_district' => null,
        'pno' => 'PNO-200',
        'joining_date' => '2006-07-01',
        'initial_rank' => 'Constable',
        'promotion_date' => '2018-01-15',
        'unit_id' => null,
        'district_id' => $posting->id,
    ];

    $this->actingAs($user)
        ->post(route('incharges.store'), $details)
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    $incharge = Incharge::query()->where('pno', 'PNO-200')->firstOrFail();

    foreach (['incharges.show', 'incharges.edit', 'incharges.preview'] as $page) {
        $this->actingAs($user)
            ->get(route($page, $incharge))
            ->assertOk()
            ->assertInertia(function ($inertia) use ($details, $home, $posting): void {
                foreach ($details as $field => $value) {
                    $inertia->where("incharge.{$field}", $value);
                }

                $inertia->where('incharge.home_district', ['id' => $home->id, 'name' => $home->name, 'is_other' => false])
                    ->where('incharge.district.name', $posting->name);
            });
    }

    $this->actingAs($user)
        ->get(route('incharges.index'))
        ->assertInertia(fn ($page) => $page
            ->where('incharges.data.0.date_of_birth', '1985-04-10')
            ->where('incharges.data.0.resolved_home_district', $home->name)
            ->where('incharges.data.0.district.name', $posting->name));

    $unit = Unit::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->patch(route('incharges.update', $incharge), [
            ...$details,
            'home_district_id' => '',
            'other_home_district' => 'Rohtak, Haryana',
            'unit_id' => $unit->id,
            'district_id' => '',
        ])
        ->assertSessionHasNoErrors();

    $this->actingAs($user)
        ->get(route('incharges.show', $incharge))
        ->assertInertia(fn ($page) => $page
            ->where('incharge.home_district', ['id' => null, 'name' => 'Rohtak, Haryana', 'is_other' => true])
            ->where('incharge.unit.name', $unit->name)
            ->where('incharge.district', null));
});

test('refuses personal and service details that cannot be right', function (array $wrong, array $fields): void {
    $user = rcUser('incharges.create');
    $district = District::factory()->create()->id;
    $values = array_map(fn (mixed $value): mixed => $value === 'district' ? $district : $value, $wrong);

    $this->actingAs($user)
        ->post(route('incharges.store'), ['full_name' => 'Asha Singh', 'pno' => 'PNO-300', ...$values])
        ->assertSessionHasErrors($fields);

    expect(Incharge::query()->count())->toBe(0);
})->with([
    'unknown gender' => [['gender' => 'X'], ['gender']],
    'unknown blood group' => [['blood_group' => 'C+'], ['blood_group']],
    'birth in the future' => [['date_of_birth' => '2999-01-01'], ['date_of_birth']],
    'unit and district' => [['unit_id' => 1, 'district_id' => 'district'], ['unit_id', 'district_id']],
    'two home districts' => [
        ['home_district_id' => 'district', 'other_home_district' => 'Rohtak'],
        ['home_district_id', 'other_home_district'],
    ],
]);

test('refuses a unit of another organization', function (): void {
    $this->actingAs(rcUser('incharges.create'))
        ->post(route('incharges.store'), [
            'full_name' => 'Asha Singh',
            'pno' => 'PNO-300',
            'unit_id' => Unit::factory()->create()->id,
        ])
        ->assertSessionHasErrors('unit_id');
});

test('the change log names the districts and the unit of a prabhari', function (): void {
    $user = rcUser('incharges.view', 'incharges.update');
    $incharge = Incharge::factory()->create(['organization_id' => $user->organization_id]);
    $district = District::factory()->create();

    $this->actingAs($user)
        ->patch(route('incharges.update', $incharge), [
            'full_name' => $incharge->full_name,
            'pno' => $incharge->pno,
            'district_id' => $district->id,
        ])
        ->assertSessionHasNoErrors();

    $changes = collect($this->actingAs($user)
        ->get(route('incharges.changelog', $incharge))
        ->inertiaProps('auditLog'))
        ->flatMap(fn (array $entry): array => $entry['changes']);

    expect($changes->firstWhere('field', 'Posting district')['new'] ?? null)->toBe($district->name);
});

test('a photo added in the list returns to the list, which then shows it', function (): void {
    Storage::fake('public');
    $user = rcUser('incharges.view', 'incharges.update');
    $incharge = Incharge::factory()->create(['organization_id' => $user->organization_id]);
    $list = route('incharges.index', ['filter' => ['q' => $incharge->pno]]);

    $this->actingAs($user)
        ->from($list)
        ->post(route('incharges.photo.store', $incharge), ['photo' => UploadedFile::fake()->image('prabhari.jpg')])
        ->assertRedirect($list);

    $path = $incharge->refresh()->photo_path;
    Storage::disk('public')->assertExists($path);

    $this->get($list)
        ->assertInertia(fn ($page) => $page->where('incharges.data.0.photo_path', $path));

    $this->from($list)
        ->delete(route('incharges.photo.destroy', $incharge))
        ->assertRedirect($list);

    expect($incharge->refresh()->photo_path)->toBeNull();
    Storage::disk('public')->assertMissing($path);
});

test('a photo cannot be added without the permission to update', function (): void {
    Storage::fake('public');
    $user = rcUser('incharges.view');
    $incharge = Incharge::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->post(route('incharges.photo.store', $incharge), ['photo' => UploadedFile::fake()->image('prabhari.jpg')])
        ->assertForbidden();

    expect($incharge->refresh()->photo_path)->toBeNull();
});
