<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\AuditLog;
use App\Models\Coach;
use App\Models\District;
use App\Models\Event;
use App\Models\EventRecord;
use App\Models\ExternalCoachingAssignment;
use App\Models\ExternalCoachPerformanceUpdate;
use App\Models\ExternalTrainingAttendance;
use App\Models\Member;
use App\Models\MemberPromotion;
use App\Models\MemberSpecialAchievement;
use App\Models\Organization;
use App\Models\Participation;
use App\Models\Permission;
use App\Models\Role;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\TeamMember;
use App\Models\Tournament;
use App\Models\TournamentTier;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

beforeEach(function () {
    // Mirror production: the tournament tier master is always seeded.
    TournamentTier::upsert([
        ['code' => 'INTERNATIONAL', 'label_hi' => 'अंतर्राष्ट्रीय', 'label_en' => 'International', 'weight' => 100],
        ['code' => 'NATIONAL', 'label_hi' => 'राष्ट्रीय', 'label_en' => 'National', 'weight' => 80],
        ['code' => 'AIPSC', 'label_hi' => 'अखिल भारतीय पुलिस खेल', 'label_en' => 'AIPSC', 'weight' => 70],
        ['code' => 'STATE', 'label_hi' => 'राज्यस्तरीय', 'label_en' => 'State', 'weight' => 60],
        ['code' => 'ZONAL', 'label_hi' => 'क्षेत्रीय', 'label_en' => 'Zonal', 'weight' => 40],
        ['code' => 'OTHER', 'label_hi' => 'अन्य', 'label_en' => 'Other', 'weight' => 10],
    ], uniqueBy: ['code']);
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function memberUser(string ...$permissions): User
{
    $org = Organization::factory()->create();
    $user = User::factory()->create(['organization_id' => $org->id]);

    if (count($permissions) > 0) {
        $role = Role::factory()->create(['organization_id' => $org->id]);
        DB::table('user_role')->insert(['user_id' => $user->id, 'role_id' => $role->id, 'organization_id' => $org->id]);

        foreach ($permissions as $code) {
            $perm = Permission::firstOrCreate(
                ['code' => $code],
                ['group' => explode('.', $code)[0], 'name_hi' => $code, 'name_en' => $code],
            );
            DB::table('role_permission')->insert(['role_id' => $role->id, 'permission_id' => $perm->id]);
        }
    }

    return $user;
}

function connectMemberToActiveTeam(Member $member): Team
{
    $session = SportSession::factory()->create(['organization_id' => $member->organization_id]);
    $team = Team::factory()->create([
        'organization_id' => $member->organization_id,
        'session_id' => $session->id,
        'is_active' => true,
    ]);

    TeamMember::factory()->create([
        'team_id' => $team->id,
        'member_id' => $member->id,
        'session_id' => $session->id,
        'left_on' => null,
    ]);

    return $team;
}

// ---------------------------------------------------------------------------
// index
// ---------------------------------------------------------------------------

test('unauthenticated user is redirected from index', function () {
    $this->get(route('members.index'))->assertRedirect(route('login'));
});

test('user with members.view sees index', function () {
    $user = memberUser('members.view');

    $this->actingAs($user)
        ->get(route('members.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/index')
            ->has('members')
        );
});

test('index sends the fields of the columns a user can add', function () {
    $user = memberUser('members.view');
    connectMemberToActiveTeam(Member::factory()->create([
        'organization_id' => $user->organization_id,
        'full_name_normalized' => 'Ravi Kumar',
        'father_name' => 'Ram Singh',
        'mobile' => '9876543210',
        'dob' => '1995-05-01',
        'joining_date' => '2018-07-02',
        'home_district_id' => null,
        'other_home_district' => 'Patna',
        'home_address' => 'Civil Lines',
        'current_status' => 'ACTIVE',
        'member_code' => 'M-001',
        'caste' => 'OBC',
        'initial_rank' => 'CONSTABLE',
        'promotion_date' => '2021-03-04',
        'appointment' => 'Sports cell',
        'team_since' => '2019-01-05',
        'other_notes' => 'Left handed',
    ]));

    $this->actingAs($user)
        ->get(route('members.index'))
        ->assertInertia(fn ($page) => $page
            ->where('members.data.0.full_name_normalized', 'Ravi Kumar')
            ->where('members.data.0.father_name', 'Ram Singh')
            ->where('members.data.0.mobile', '9876543210')
            ->where('members.data.0.dob', '1995-05-01')
            ->where('members.data.0.joining_date', '2018-07-02')
            ->where('members.data.0.home_district.name', 'Patna')
            ->where('members.data.0.home_address', 'Civil Lines')
            ->where('members.data.0.current_status', 'ACTIVE')
            ->where('members.data.0.member_code', 'M-001')
            ->where('members.data.0.caste', 'OBC')
            ->where('members.data.0.initial_rank', 'CONSTABLE')
            ->where('members.data.0.promotion_date', '2021-03-04')
            ->where('members.data.0.appointment', 'Sports cell')
            ->where('members.data.0.team_since', '2019-01-05')
            ->where('members.data.0.other_notes', 'Left handed')
        );
});

test('user without members.view gets 403', function () {
    $user = memberUser();

    $this->actingAs($user)
        ->get(route('members.index'))
        ->assertForbidden();
});

test('index filters by current_status', function () {
    $user = memberUser('members.view');
    $connected = Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'ACTIVE']);
    connectMemberToActiveTeam($connected);
    Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'ACTIVE']);
    Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'RETIRED']);

    $this->actingAs($user)
        ->get(route('members.index', ['filter' => ['current_status' => 'ACTIVE']]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/index')
            ->where('members.total', 1)
            ->where('members.data.0.id', $connected->id)
            ->where('members.data', fn ($data) => collect($data)->every(fn ($m) => $m['current_status'] === 'ACTIVE'))
        );
});

test('index defaults to active members', function () {
    $user = memberUser('members.view');
    connectMemberToActiveTeam(Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'ACTIVE']));
    Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'RETIRED']);

    $this->actingAs($user)
        ->get(route('members.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/index')
            ->where('filters.current_status', 'ACTIVE')
            ->where('members.total', 1)
            ->where('members.data', fn ($data) => collect($data)->every(fn ($m) => $m['current_status'] === 'ACTIVE'))
        );
});

test('index treats active status member without active team as inactive', function () {
    $user = memberUser('members.view');
    $connected = Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'ACTIVE']);
    $unassigned = Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'ACTIVE']);
    $removed = Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'ACTIVE']);
    $inactiveTeam = Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'ACTIVE']);

    connectMemberToActiveTeam($connected);
    $removedTeam = connectMemberToActiveTeam($removed);
    TeamMember::query()
        ->where('team_id', $removedTeam->id)
        ->where('member_id', $removed->id)
        ->update(['left_on' => '2026-01-01']);
    $inactiveTeamModel = connectMemberToActiveTeam($inactiveTeam);
    $inactiveTeamModel->update(['is_active' => false]);

    $this->actingAs($user)
        ->get(route('members.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/index')
            ->where('members.total', 1)
            ->where('members.data.0.id', $connected->id)
        );

    $this->actingAs($user)
        ->get(route('members.index', ['filter' => ['status_scope' => 'inactive']]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/index')
            ->where('members.total', 3)
            ->where('members.data', fn ($data) => collect($data)->pluck('id')->sort()->values()->all() === collect([
                $unassigned->id,
                $removed->id,
                $inactiveTeam->id,
            ])->sort()->values()->all())
        );
});

test('index exposes active and inactive roster counts for status tabs', function () {
    $user = memberUser('members.view');
    connectMemberToActiveTeam(Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'ACTIVE']));
    Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'RETIRED']);
    Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'ACTIVE']);

    $this->actingAs($user)
        ->get(route('members.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/index')
            ->where('statusCounts.active', 1)
            ->where('statusCounts.inactive', 2)
        );
});

test('index allows explicit inactive status filter', function () {
    $user = memberUser('members.view');
    Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'ACTIVE']);
    Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'RETIRED']);

    $this->actingAs($user)
        ->get(route('members.index', ['filter' => ['current_status' => 'RETIRED']]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/index')
            ->where('filters.current_status', 'RETIRED')
            ->where('members.total', 1)
            ->where('members.data.0.current_status', 'RETIRED')
        );
});

test('index inactive status scope includes every non active member', function () {
    $user = memberUser('members.view');
    connectMemberToActiveTeam(Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'ACTIVE']));
    Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'RETIRED']);
    Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'DISMISSED']);

    $this->actingAs($user)
        ->get(route('members.index', ['filter' => ['status_scope' => 'inactive']]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/index')
            ->where('filters.status_scope', 'inactive')
            ->where('members.total', 2)
            ->where('members.data', fn ($data) => collect($data)->every(fn ($m) => $m['current_status'] !== 'ACTIVE'))
        );
});

test('index inactive status scope keeps existing filters', function () {
    $user = memberUser('members.view');
    connectMemberToActiveTeam(Member::factory()->create([
        'organization_id' => $user->organization_id,
        'current_status' => 'ACTIVE',
        'player_category' => 'SPORTS_QUOTA',
    ]));
    Member::factory()->create([
        'organization_id' => $user->organization_id,
        'current_status' => 'RETIRED',
        'player_category' => 'SPORTS_QUOTA',
    ]);
    Member::factory()->create([
        'organization_id' => $user->organization_id,
        'current_status' => 'DISMISSED',
        'player_category' => 'GD',
    ]);

    $this->actingAs($user)
        ->get(route('members.index', [
            'filter' => [
                'status_scope' => 'inactive',
                'player_category' => 'SPORTS_QUOTA',
            ],
        ]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/index')
            ->where('filters.status_scope', 'inactive')
            ->where('filters.player_category', 'SPORTS_QUOTA')
            ->where('members.total', 1)
            ->where('members.data.0.current_status', 'RETIRED')
            ->where('members.data.0.player_category', 'SPORTS_QUOTA')
        );
});

test('index filters by sports quota category', function () {
    $user = memberUser('members.view');
    connectMemberToActiveTeam(Member::factory()->create(['organization_id' => $user->organization_id, 'player_category' => 'SPORTS_QUOTA']));
    Member::factory()->create(['organization_id' => $user->organization_id, 'player_category' => 'GD']);

    $this->actingAs($user)
        ->get(route('members.index', ['filter' => ['player_category' => 'SPORTS_QUOTA']]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/index')
            ->where('filters.player_category', 'SPORTS_QUOTA')
            ->where('members.total', 1)
            ->where('members.data.0.player_category', 'SPORTS_QUOTA')
        );
});

test('index normalizes legacy skilled category as sports quota', function () {
    $user = memberUser('members.view');
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    $member->forceFill(['player_category' => 'SKILLED'])->saveQuietly();
    connectMemberToActiveTeam($member);

    $this->actingAs($user)
        ->get(route('members.index', ['filter' => ['player_category' => 'SPORTS_QUOTA']]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/index')
            ->where('members.total', 1)
            ->where('members.data.0.player_category', 'SPORTS_QUOTA')
        );
});

test('index includes posting district independently from current unit district', function () {
    $user = memberUser('members.view');
    $unitDistrict = District::factory()->create();
    $postingDistrict = District::factory()->create();
    $unit = Unit::factory()->create([
        'organization_id' => $user->organization_id,
        'district_id' => $unitDistrict->id,
    ]);

    connectMemberToActiveTeam(Member::factory()->create([
        'organization_id' => $user->organization_id,
        'current_unit_id' => $unit->id,
        'posting_district_id' => $postingDistrict->id,
    ]));

    $this->actingAs($user)
        ->get(route('members.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/index')
            ->where('members.data.0.current_unit.name', $unit->name)
            ->where('members.data.0.posting_district.name', $postingDistrict->name)
        );
});

test('index exposes current unit when posting district is missing', function () {
    $user = memberUser('members.view');
    $unitDistrict = District::factory()->create();
    $unit = Unit::factory()->create([
        'organization_id' => $user->organization_id,
        'district_id' => $unitDistrict->id,
    ]);

    connectMemberToActiveTeam(Member::factory()->create([
        'organization_id' => $user->organization_id,
        'current_unit_id' => $unit->id,
        'posting_district_id' => null,
    ]));

    $this->actingAs($user)
        ->get(route('members.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/index')
            ->where('members.data.0.current_unit.name', $unit->name)
            ->where('members.data.0.posting_district', null)
        );
});

test('index includes primary and playable sports', function () {
    $user = memberUser('members.view');
    $primarySport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $playableSport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $member = Member::factory()->create([
        'organization_id' => $user->organization_id,
        'sport_id' => $primarySport->id,
    ]);
    connectMemberToActiveTeam($member);
    $member->playableSports()->sync([
        $playableSport->id => [
            'role' => 'Batsman',
            'position' => '3',
            'weight' => '55 kg',
            'notes' => 'Top order',
        ],
    ]);

    $this->actingAs($user)
        ->get(route('members.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/index')
            ->where('members.data.0.sport.id', $primarySport->id)
            ->where('members.data.0.playable_sports.0.id', $playableSport->id)
            ->where('members.data.0.playable_sports.0.role', 'Batsman')
            ->where('members.data.0.playable_sports.0.position', '3')
            ->where('members.data.0.playable_sports.0.weight', '55 kg')
            ->where('members.data.0.playable_sports.0.notes', 'Top order')
        );
});

test('member export uses posting district fallback from current unit', function () {
    $user = memberUser('members.view');
    $unitDistrict = District::factory()->create();
    $postingDistrict = District::factory()->create();
    $unit = Unit::factory()->create([
        'organization_id' => $user->organization_id,
        'district_id' => $unitDistrict->id,
    ]);
    $member = Member::factory()->create([
        'organization_id' => $user->organization_id,
        'current_unit_id' => $unit->id,
        'posting_district_id' => $postingDistrict->id,
    ]);

    $this->actingAs($user)
        ->get(route('members.export.show', $member, [
            'columns' => ['posting_district', 'promotion_date'],
        ]))
        ->assertOk()
        ->assertHeader('content-disposition');
});

test('index filters by rank', function () {
    $user = memberUser('members.view');
    connectMemberToActiveTeam(Member::factory()->create(['organization_id' => $user->organization_id, 'rank' => 'Inspector']));
    Member::factory()->create(['organization_id' => $user->organization_id, 'rank' => 'Constable']);

    $this->actingAs($user)
        ->get(route('members.index', ['filter' => ['rank' => 'Inspector']]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/index')
            ->where('filters.rank', 'Inspector')
            ->where('members.total', 1)
            ->where('members.data.0.rank', 'Inspector')
        );
});

test('index q filter searches by full_name', function () {
    $user = memberUser('members.view');
    connectMemberToActiveTeam(Member::factory()->create(['organization_id' => $user->organization_id, 'full_name' => 'राम कुमार']));
    Member::factory()->create(['organization_id' => $user->organization_id, 'full_name' => 'श्याम लाल']);

    $this->actingAs($user)
        ->get(route('members.index', ['filter' => ['q' => 'राम']]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/index')
            ->where('members.total', 1)
            ->where('members.data.0.full_name', 'राम कुमार')
        );
});

test('index q filter searches by pno', function () {
    $user = memberUser('members.view');
    $target = Member::factory()->create(['organization_id' => $user->organization_id, 'pno' => '1234567890']);
    connectMemberToActiveTeam($target);
    Member::factory()->create(['organization_id' => $user->organization_id, 'pno' => '9999999999']);

    $this->actingAs($user)
        ->get(route('members.index', ['filter' => ['q' => '1234567890']]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/index')
            ->where('members.total', 1)
            ->where('members.data.0.pno', '1234567890')
        );
});

// ---------------------------------------------------------------------------
// create
// ---------------------------------------------------------------------------

test('user with members.create sees create form', function () {
    $user = memberUser('members.create');

    $this->actingAs($user)
        ->get(route('members.create'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/create')
            ->has('districts')
            ->has('units')
            ->has('ranks')
        );
});

test('user without members.create gets 403 on create', function () {
    $user = memberUser();

    $this->actingAs($user)
        ->get(route('members.create'))
        ->assertForbidden();
});

// ---------------------------------------------------------------------------
// store
// ---------------------------------------------------------------------------

test('user without members.create gets 403 on store', function () {
    $user = memberUser();

    $this->actingAs($user)
        ->post(route('members.store'), [
            'full_name' => 'राम',
            'gender' => 'M',
            'player_category' => 'GD',
            'player_level' => 'ZONAL',
        ])
        ->assertForbidden();
});

test('store with invalid payload returns validation errors', function () {
    $user = memberUser('members.create');

    $this->actingAs($user)
        ->post(route('members.store'), [])
        ->assertSessionHasErrors(['full_name', 'gender', 'player_category', 'player_level']);
});

test('store creates member and redirects to show', function () {
    $user = memberUser('members.create');
    $postingDistrict = District::factory()->create();
    $primarySport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $otherSport = Sport::factory()->create(['organization_id' => $user->organization_id]);

    $response = $this->actingAs($user)
        ->post(route('members.store'), [
            'full_name' => 'राम कुमार',
            'gender' => 'M',
            'player_category' => 'GD',
            'player_level' => 'ZONAL',
            'posting_district_id' => $postingDistrict->id,
            'playable_sports' => [
                ['sport_id' => $primarySport->id, 'role' => 'Batsman', 'position' => '3', 'sport_event' => 'Cricket', 'weight' => '55 kg', 'notes' => ''],
                ['sport_id' => $otherSport->id, 'role' => 'Bowler', 'position' => '1', 'sport_event' => 'Baseball', 'weight' => '70 kg', 'notes' => ''],
            ],
        ]);

    $member = Member::withoutGlobalScopes()->latest()->first();
    expect($member)->not->toBeNull()
        ->and($member->full_name)->toBe('राम कुमार')
        ->and($member->posting_district_id)->toBe($postingDistrict->id)
        ->and($member->member_code)->toStartWith('UPP-');

    $response->assertRedirect(route('members.show', $member));

    expect(AuditLog::where('entity', 'MemberSport')->where('entity_id', $member->id)->where('action', 'created')->count())->toBe(2);
    $this->assertDatabaseHas('member_sport', [
        'member_id' => $member->id,
        'sport_id' => $primarySport->id,
        'weight' => '55 kg',
    ]);
});

test('store backfills sport event into playable sports when row event is empty', function () {
    $user = memberUser('members.create');
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->post(route('members.store'), [
            'full_name' => 'राम कुमार',
            'gender' => 'M',
            'player_category' => 'GD',
            'player_level' => 'ZONAL',
            'sport_event' => 'Cricket',
            'playable_sports' => [
                ['sport_id' => $sport->id, 'role' => 'Batsman', 'position' => '3', 'position' => '', 'notes' => ''],
            ],
        ])
        ->assertRedirect();

    $member = Member::withoutGlobalScopes()->latest()->first();
    $member?->load('playableSports');

    expect($member)->not->toBeNull();
    expect($member?->playableSports)->toHaveCount(1);
    expect($member?->playableSports->first()?->id)->toBe($sport->id);
    expect($member?->playableSports->first()?->pivot?->sport_event)->toBe('Cricket');
});

// ---------------------------------------------------------------------------
// show
// ---------------------------------------------------------------------------

test('show returns member data', function () {
    $user = memberUser('members.view');
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->get(route('members.show', $member))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/show')
            ->has('member')
            ->missing('auditLog')
        );
});

test('preview returns member print preview page', function () {
    $user = memberUser('members.view');
    $member = Member::factory()->create([
        'organization_id' => $user->organization_id,
        'photo_path' => 'members/test-photo.jpg',
    ]);

    $this->actingAs($user)
        ->get(route('members.preview', $member))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/print-preview')
            ->has('member')
            ->where('member.photo_path', 'members/test-photo.jpg')
            ->has('achievements')
            ->has('auditLog')
        );
});

test('preview includes achievement data for the member record', function () {
    $user = memberUser('members.view');
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    $organization = Organization::findOrFail($user->organization_id);
    $tournament = Tournament::factory()->forOrganization($organization)->create([
        'name' => 'राष्ट्रीय खेल',
        'date_from' => '2025-03-10',
        'date_to' => '2025-03-12',
    ]);
    $event = Event::factory()->forTournament($tournament)->create([
        'name' => '100 मीटर दौड़',
    ]);
    $record = EventRecord::factory()->create([
        'organization_id' => $organization->id,
        'event_id' => $event->id,
        'previous_record' => '10.62 s',
        'previous_holder_name' => 'Old Holder',
        'new_record' => '10.48 s',
    ]);
    $participation = Participation::factory()->forEvent($event)->create([
        'member_id' => $member->id,
        'event_record_id' => $record->id,
    ]);
    Achievement::factory()->forParticipation($participation)->create([
        'medal_type' => 'GOLD',
        'position' => 1,
    ]);

    $this->actingAs($user)
        ->get(route('members.preview', $member))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/print-preview')
            ->where('achievements.0.medal_type', 'GOLD')
            ->where('achievements.0.position', 1)
            ->where('achievements.0.participation_position', null)
            ->where('achievements.0.tournament.name', 'राष्ट्रीय खेल')
            ->where('achievements.0.event.name', '100 मीटर दौड़')
            ->where('achievements.0.event_record.new_record', '10.48 s')
            ->where('achievements.0.event_record.previous_record', '10.62 s')
            ->where('achievements.0.event_record.previous_holder_name', 'Old Holder')
        );
});

test('preview timeline names the document of a promotion without its file path', function () {
    $user = memberUser('members.view');
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    $promotion = MemberPromotion::create([
        'organization_id' => $user->organization_id,
        'member_id' => $member->id,
        'to_rank' => 'HEAD_CONSTABLE_CP',
        'document_path' => 'member-promotions/1/first.pdf',
        'document_original_name' => 'order.pdf',
    ]);
    $promotion->update(['document_path' => 'member-promotions/1/second.pdf']);

    $this->actingAs($user)
        ->get(route('members.preview', $member))
        ->assertOk()
        ->assertInertia(function ($page) {
            $changes = collect($page->toArray()['props']['auditLog'])->flatMap(fn (array $entry) => $entry['changes']);

            expect($changes)->toContain(['field' => 'Document name', 'old' => null, 'new' => 'order.pdf'])
                ->toContain(['field' => 'Document', 'old' => 'Attached', 'new' => 'Attached'])
                ->and($changes->toJson(JSON_UNESCAPED_SLASHES))->not->toContain('member-promotions/');
        });
});

test('preview includes special achievement and external coaching tab data', function () {
    $user = memberUser('members.view');
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);

    MemberSpecialAchievement::factory()->forMember($member)->create([
        'achievement_type' => 'COMMENDATION_DISC',
        'title' => 'Commendation Disc',
        'awarded_on' => '2026-02-01',
        'issuing_authority' => 'DGP UP',
        'order_reference' => 'DISC-100',
        'place' => 'Lucknow',
        'remarks' => 'Special departmental recognition.',
    ]);

    $assignment = ExternalCoachingAssignment::factory()->create([
        'organization_id' => $user->organization_id,
        'member_id' => $member->id,
        'sport_id' => $sport->id,
        'start_date' => '2026-01-10',
        'end_date' => '2026-03-10',
        'status' => 'active',
        'attendance_mode' => 'single_mark',
    ]);

    ExternalTrainingAttendance::factory()->create([
        'organization_id' => $user->organization_id,
        'external_coaching_assignment_id' => $assignment->id,
        'member_id' => $member->id,
        'external_coach_id' => $assignment->external_coach_id,
        'training_venue_id' => $assignment->training_venue_id,
        'attendance_date' => '2026-01-11',
        'attendance_status' => 'present',
        'geo_status' => 'valid',
        'review_status' => 'approved',
    ]);

    ExternalCoachPerformanceUpdate::factory()->create([
        'organization_id' => $user->organization_id,
        'external_coaching_assignment_id' => $assignment->id,
        'member_id' => $member->id,
        'external_coach_id' => $assignment->external_coach_id,
        'sport_id' => $sport->id,
        'update_date' => '2026-01-20',
        'performance_level' => 'excellent',
        'performance_score' => 9,
        'review_status' => 'approved',
        'training_summary' => 'Sprint drills improved.',
    ]);

    $this->actingAs($user)
        ->get(route('members.preview', $member))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/print-preview')
            ->where('specialAchievements.summary.total', 1)
            ->where('specialAchievements.records.0.title', 'Commendation Disc')
            ->where('externalCoaching.assignments.0.start_date', '2026-01-10')
            // The print shows only the assignments, so the rest is not loaded.
            ->missing('externalCoaching.summary')
            ->missing('externalCoaching.updates')
        );
});

test('preview keeps timeline entries without user attribution in the preview payload', function () {
    $user = memberUser('members.view');
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->get(route('members.preview', $member))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/print-preview')
            ->where('auditLog.0.by', null)
        );
});

test('show returns 404 for member in other org', function () {
    $user = memberUser('members.view');
    $otherOrg = Organization::factory()->create();
    $member = Member::factory()->create(['organization_id' => $otherOrg->id]);

    $this->actingAs($user)
        ->get(route('members.show', $member))
        ->assertNotFound();
});

// ---------------------------------------------------------------------------
// edit
// ---------------------------------------------------------------------------

test('edit returns member and selects', function () {
    $user = memberUser('members.update');
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    $member->playableSports()->sync([
        $sport->id => [
            'role' => 'Batsman',
            'position' => '3',
            'weight' => '55 kg',
            'notes' => 'Top order',
        ],
    ]);

    $this->actingAs($user)
        ->get(route('members.edit', $member))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/edit')
            ->has('member')
            ->where('member.playable_sports.0.id', $sport->id)
            ->where('member.playable_sports.0.pivot.role', 'Batsman')
            ->where('member.playable_sports.0.pivot.position', '3')
            ->where('member.playable_sports.0.pivot.weight', '55 kg')
            ->where('member.playable_sports.0.pivot.notes', 'Top order')
            ->has('districts')
            ->has('units')
            ->has('ranks')
        );
});

test('edit returns 403 without members.update', function () {
    $user = memberUser();
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->get(route('members.edit', $member))
        ->assertForbidden();
});

// ---------------------------------------------------------------------------
// update
// ---------------------------------------------------------------------------

test('update changes member and redirects to show', function () {
    $user = memberUser('members.update');
    $primarySport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $removedSport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $addedSport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    $member->playableSports()->sync([$removedSport->id]);
    $postingDistrict = District::factory()->create();

    $this->actingAs($user)
        ->put(route('members.update', $member), [
            'full_name' => 'नया नाम',
            'posting_district_id' => $postingDistrict->id,
            'playable_sports' => [
                ['sport_id' => $addedSport->id, 'role' => 'Keeper', 'position' => '1', 'sport_event' => 'Hockey', 'weight' => '61 kg', 'notes' => ''],
            ],
        ])
        ->assertRedirect(route('members.show', $member));

    $member->refresh();

    expect($member->full_name)->toBe('नया नाम')
        ->and($member->posting_district_id)->toBe($postingDistrict->id);

    $memberSportLogs = AuditLog::where('entity', 'MemberSport')
        ->where('entity_id', $member->id)
        ->get();

    expect($memberSportLogs->contains(fn (AuditLog $log) => $log->action === 'created' && (int) ($log->diff['sport_id'] ?? 0) === $addedSport->id))->toBeTrue();
    expect($memberSportLogs->contains(fn (AuditLog $log) => $log->action === 'deleted' && (int) ($log->diff['sport_id'] ?? 0) === $removedSport->id))->toBeTrue();
});

test('update propagates a changed pno to the linked coach', function () {
    $user = memberUser('members.update');
    $member = Member::factory()->create([
        'organization_id' => $user->organization_id,
        'pno' => 'OLD-PNO',
    ]);
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'member_id' => $member->id,
        'pno' => 'OLD-PNO',
    ]);

    $this->actingAs($user)
        ->put(route('members.update', $member), [
            'full_name' => $member->full_name,
            'pno' => 'NEW-PNO',
        ])
        ->assertRedirect(route('members.show', $member));

    expect($member->fresh()->pno)->toBe('NEW-PNO')
        ->and($coach->fresh()->pno)->toBe('NEW-PNO');
});

test('update normalizes player_category aliases to canonical code', function () {
    $user = memberUser('members.update');
    $member = Member::factory()->create([
        'organization_id' => $user->organization_id,
        'player_category' => 'GD',
    ]);

    $this->actingAs($user)
        ->put(route('members.update', $member), [
            'player_category' => 'Sport Quota',
        ])
        ->assertRedirect(route('members.show', $member));

    $member->refresh();
    expect($member->player_category)->toBe('SPORTS_QUOTA');
});

test('update with invalid payload returns validation errors', function () {
    $user = memberUser('members.update');
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->put(route('members.update', $member), ['gender' => 'X'])
        ->assertSessionHasErrors(['gender']);
});

test('update returns 403 without members.update', function () {
    $user = memberUser();
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->put(route('members.update', $member), ['full_name' => 'नया नाम'])
        ->assertForbidden();
});

test('edit returns active_team_sports for member with active teams', function () {
    $user = memberUser('members.update');
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id]);
    $team = Team::factory()->create([
        'organization_id' => $user->organization_id,
        'sport_id' => $sport->id,
        'session_id' => $session->id,
        'is_active' => true,
    ]);
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    $member->playableSports()->sync([$sport->id]);

    TeamMember::factory()->create([
        'team_id' => $team->id,
        'member_id' => $member->id,
        'session_id' => $session->id,
        'role' => 'PLAYER',
        'left_on' => null,
    ]);

    $this->actingAs($user)
        ->get(route('members.edit', $member))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/edit')
            ->has('active_team_sports', 1)
            ->where('active_team_sports.0.team_id', $team->id)
            ->where('active_team_sports.0.sport_id', $sport->id)
        );
});

test('update prevents removing sport when member is active in a team of that sport', function () {
    $user = memberUser('members.update');
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id, 'name' => 'Football']);
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id]);
    $team = Team::factory()->create([
        'organization_id' => $user->organization_id,
        'name' => 'UP Police Football Team',
        'sport_id' => $sport->id,
        'session_id' => $session->id,
        'is_active' => true,
    ]);
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    $member->playableSports()->sync([$sport->id]);

    TeamMember::factory()->create([
        'team_id' => $team->id,
        'member_id' => $member->id,
        'session_id' => $session->id,
        'left_on' => null,
    ]);

    $this->actingAs($user)
        ->put(route('members.update', $member), [
            'full_name' => $member->full_name,
            'playable_sports' => [],
        ])
        ->assertSessionHasErrors(['playable_sports']);

    expect($member->fresh()->playableSports()->where('sports.id', $sport->id)->exists())->toBeTrue();
});

test('update allows removing sport if member has left the team of that sport', function () {
    $user = memberUser('members.update');
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id]);
    $team = Team::factory()->create([
        'organization_id' => $user->organization_id,
        'sport_id' => $sport->id,
        'session_id' => $session->id,
        'is_active' => true,
    ]);
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    $member->playableSports()->sync([$sport->id]);

    TeamMember::factory()->create([
        'team_id' => $team->id,
        'member_id' => $member->id,
        'session_id' => $session->id,
        'left_on' => now()->subMonths(2),
    ]);

    $this->actingAs($user)
        ->put(route('members.update', $member), [
            'full_name' => $member->full_name,
            'playable_sports' => [],
        ])
        ->assertRedirect(route('members.show', $member));

    expect($member->fresh()->playableSports()->where('sports.id', $sport->id)->exists())->toBeFalse();
});

// ---------------------------------------------------------------------------
// destroy
// ---------------------------------------------------------------------------

test('destroy soft-deletes member and redirects to index', function () {
    $user = memberUser('members.delete');
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->delete(route('members.destroy', $member))
        ->assertRedirect(route('members.index'));

    $this->assertSoftDeleted($member);
});

test('destroy returns 403 without permission', function () {
    $user = memberUser();
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->delete(route('members.destroy', $member))
        ->assertForbidden();
});

test('store creates member with other_home_district', function () {
    $user = memberUser('members.create');

    $response = $this->actingAs($user)
        ->post(route('members.store'), [
            'full_name' => 'रोहतक खिलाड़ी',
            'gender' => 'M',
            'player_category' => 'GD',
            'player_level' => 'ZONAL',
            'other_home_district' => 'रोहतक, हरियाणा',
        ]);

    $member = Member::withoutGlobalScopes()->where('full_name', 'रोहतक खिलाड़ी')->first();
    expect($member)->not->toBeNull()
        ->and($member->home_district_id)->toBeNull()
        ->and($member->other_home_district)->toBe('रोहतक, हरियाणा')
        ->and($member->resolved_home_district)->toBe('रोहतक, हरियाणा');

    $response->assertRedirect(route('members.show', $member));
});

test('update transitions from home_district_id to other_home_district and vice versa', function () {
    $user = memberUser('members.update');
    $district = District::factory()->create(['name' => 'वाराणसी']);
    $member = Member::factory()->create([
        'organization_id' => $user->organization_id,
        'home_district_id' => $district->id,
        'other_home_district' => null,
    ]);

    // Update to other_home_district
    $this->actingAs($user)
        ->put(route('members.update', $member), [
            'home_district_id' => null,
            'other_home_district' => 'अंबाला, पंजाब',
        ])
        ->assertRedirect(route('members.show', $member));

    $member->refresh();
    expect($member->home_district_id)->toBeNull()
        ->and($member->other_home_district)->toBe('अंबाला, पंजाब')
        ->and($member->resolved_home_district)->toBe('अंबाला, पंजाब');

    // Update back to home_district_id
    $this->actingAs($user)
        ->put(route('members.update', $member), [
            'home_district_id' => $district->id,
            'other_home_district' => null,
        ])
        ->assertRedirect(route('members.show', $member));

    $member->refresh();
    expect($member->home_district_id)->toBe($district->id)
        ->and($member->other_home_district)->toBeNull()
        ->and($member->resolved_home_district)->toBe('वाराणसी');
});

test('show returns other_home_district with is_other flag', function () {
    $user = memberUser('members.view');
    $member = Member::factory()->create([
        'organization_id' => $user->organization_id,
        'home_district_id' => null,
        'other_home_district' => 'करनाल, हरियाणा',
    ]);

    $this->actingAs($user)
        ->get(route('members.show', $member))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/show')
            ->where('member.home_district.name', 'करनाल, हरियाणा')
            ->where('member.home_district.is_other', true)
            ->where('member.other_home_district', 'करनाल, हरियाणा')
        );
});

test('saves, shows and exports the email of an athlete', function (): void {
    $user = memberUser('members.view', 'members.create', 'members.update');
    $details = [
        'full_name' => 'Asha Singh',
        'pno' => 'PNO-200',
        'gender' => 'F',
        'player_category' => 'GD',
        'player_level' => 'STATE',
    ];

    $this->actingAs($user)
        ->post(route('members.store'), [...$details, 'email' => 'not an email'])
        ->assertSessionHasErrors('email');
    $this->actingAs($user)
        ->post(route('members.store'), [...$details, 'email' => 'asha@example.com'])
        ->assertSessionHasNoErrors();

    $member = Member::query()->where('pno', 'PNO-200')->firstOrFail();

    $this->actingAs($user)
        ->get(route('members.show', $member))
        ->assertInertia(fn ($page) => $page->where('member.email', 'asha@example.com'));
    $this->actingAs($user)
        ->get(route('members.print', ['ids' => [$member->id], 'columns' => ['email']]))
        ->assertInertia(fn ($page) => $page->where('rows.0.email', 'asha@example.com'));

    $this->actingAs($user)
        ->patch(route('members.update', $member), [...$details, 'email' => ''])
        ->assertSessionHasNoErrors();

    expect($member->refresh()->email)->toBeNull();
});
