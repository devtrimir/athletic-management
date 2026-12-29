<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\AchievementBenefit;
use App\Models\Coach;
use App\Models\CoachAssignment;
use App\Models\CoachCertification;
use App\Models\CoachPromotion;
use App\Models\CoachPromotionEvidence;
use App\Models\CoachSport;
use App\Models\District;
use App\Models\Event;
use App\Models\Member;
use App\Models\NisMaster;
use App\Models\Organization;
use App\Models\Participation;
use App\Models\Permission;
use App\Models\Rank;
use App\Models\Role;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\TeamMember;
use App\Models\Tournament;
use App\Models\TournamentTier;
use App\Models\Unit;
use App\Models\User;
use App\Services\AuditLogBuilder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

function coachUser(string ...$permissions): User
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

function coachRank(string $code, int $order): Rank
{
    return Rank::create([
        'code' => $code,
        'name' => str($code)->replace('_', ' ')->title()->toString(),
        'short_name' => $code,
        'rank_order' => $order,
        'is_gazetted' => false,
        'is_active' => true,
    ]);
}

function coachedTeamMedal(array $overrides = []): Achievement
{
    $organization = $overrides['organization'] ?? Organization::factory()->create();
    $session = $overrides['session'] ?? SportSession::factory()->create(['organization_id' => $organization->id]);
    $sport = $overrides['sport'] ?? Sport::factory()->create(['organization_id' => $organization->id]);
    $team = $overrides['team'] ?? Team::factory()->create([
        'organization_id' => $organization->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
    ]);
    $lineupMembers = $overrides['lineup_members'] ?? [
        Member::factory()->create(['organization_id' => $organization->id, 'full_name' => 'Lineup Player One']),
        Member::factory()->create(['organization_id' => $organization->id, 'full_name' => 'Lineup Player Two']),
    ];
    $tier = $overrides['tier'] ?? TournamentTier::firstOrCreate(
        ['code' => $overrides['tier_code'] ?? 'NATIONAL'],
        ['label_hi' => 'राष्ट्रीय', 'label_en' => 'National', 'weight' => 80],
    );
    $tournament = $overrides['tournament'] ?? Tournament::factory()->create([
        'organization_id' => $organization->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
        'tier_id' => $tier->id,
        'name' => $overrides['tournament_name'] ?? 'National Police Games',
        'date_from' => $overrides['date_from'] ?? '2026-02-10',
    ]);
    $event = $overrides['event'] ?? Event::factory()->forTournament($tournament)->create([
        'name' => $overrides['event_name'] ?? 'Team Event',
        'event_type' => 'team',
    ]);

    if (($overrides['create_membership'] ?? true) === true) {
        foreach ($lineupMembers as $lineupMember) {
            TeamMember::factory()->create([
                'team_id' => $team->id,
                'member_id' => $lineupMember->id,
                'session_id' => $session->id,
            ]);
        }
    }

    $firstAchievement = null;
    foreach ($lineupMembers as $lineupMember) {
        $participation = Participation::factory()->forEvent($event)->create([
            'member_id' => $lineupMember->id,
            'team_id' => $team->id,
            'session_id' => $session->id,
            'position' => $overrides['participation_position'] ?? 1,
        ]);

        $achievement = Achievement::factory()->forParticipation($participation)->create([
            'medal_type' => $overrides['medal_type'] ?? 'GOLD',
            'position' => $overrides['position'] ?? 1,
            'remarks' => $overrides['remarks'] ?? null,
        ]);

        $firstAchievement ??= $achievement;
    }

    return $firstAchievement;
}

// ---------------------------------------------------------------------------
// index
// ---------------------------------------------------------------------------

test('unauthenticated user is redirected from coaches index', function () {
    $this->get(route('coaches.index'))->assertRedirect(route('login'));
});

test('user without coaches.view gets 403 on index', function () {
    $this->actingAs(coachUser())->get(route('coaches.index'))->assertForbidden();
});

test('user with coaches.view sees index', function () {
    $user = coachUser('coaches.view');

    $this->actingAs($user)
        ->get(route('coaches.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('coaches/index')
            ->has('coaches')
        );
});

test('index only shows coaches from own org', function () {
    $user = coachUser('coaches.view');
    $other = Organization::factory()->create();
    Coach::factory()->create(['organization_id' => $other->id]);

    $this->actingAs($user)
        ->get(route('coaches.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('coaches.total', 0));
});

test('index numbers the teams of the active tab across pages', function () {
    $user = coachUser('coaches.view');
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id, 'is_current' => true]);
    [$teamA, $teamB, $teamC] = Team::factory()->count(3)->create([
        'organization_id' => $user->organization_id,
        'session_id' => $session->id,
        'is_active' => true,
    ]);

    foreach (range(1, 51) as $number) {
        $coach = Coach::factory()->create([
            'organization_id' => $user->organization_id,
            'full_name' => sprintf('Coach %02d', $number),
        ]);
        $teams = match (true) {
            $number <= 25 => [$teamA],
            $number <= 50 => [$teamA, $teamB],
            default => [$teamC],
        };

        foreach ($teams as $team) {
            CoachAssignment::factory()->create([
                'coach_id' => $coach->id,
                'team_id' => $team->id,
                'session_id' => $session->id,
                'is_current' => true,
            ]);
        }
    }

    // Page 1 shows one team, page 2 shows two, so page 3 starts with the fourth.
    foreach ([1 => 1, 2 => 2, 3 => 4] as $page => $firstTeamNumber) {
        $this->actingAs($user)
            ->get(route('coaches.index', ['per_page' => 25, 'page' => $page]))
            ->assertOk()
            ->assertInertia(fn ($inertia) => $inertia->where('firstTeamNumber', $firstTeamNumber));
    }
});

test('index filters player-coaches by whether they have an assignment', function () {
    $user = coachUser('coaches.view');
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id, 'is_current' => true]);
    $team = Team::factory()->create(['organization_id' => $user->organization_id, 'session_id' => $session->id, 'is_active' => true]);
    $coaches = [];

    foreach (['Assigned', 'Free'] as $name) {
        $coaches[$name] = Coach::factory()->create([
            'organization_id' => $user->organization_id,
            'full_name' => $name,
            'member_id' => Member::factory()->create(['organization_id' => $user->organization_id])->id,
        ]);
    }

    CoachAssignment::factory()->create([
        'coach_id' => $coaches['Assigned']->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'is_current' => true,
    ]);

    foreach (['true' => 'Assigned', 'false' => 'Free'] as $hasAssignment => $name) {
        $filter = ['status_scope' => 'player_coaches', 'has_active_assignment' => $hasAssignment];

        $this->actingAs($user)
            ->get(route('coaches.index', ['filter' => $filter]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('filters.status_scope', 'player_coaches')
                ->where('coaches.total', 1)
                ->where('coaches.data.0.full_name', $name));
    }
});

test('index no longer narrows results by the nis_certified filter', function () {
    $user = coachUser('coaches.view');
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id, 'is_current' => true]);
    $team = Team::factory()->create(['organization_id' => $user->organization_id, 'session_id' => $session->id, 'is_active' => true]);

    foreach (['Certified Coach', 'Other Coach'] as $name) {
        $coach = Coach::factory()->create(['organization_id' => $user->organization_id, 'full_name' => $name]);
        $assignment = CoachAssignment::factory()->create([
            'coach_id' => $coach->id,
            'team_id' => $team->id,
            'session_id' => $session->id,
            'is_current' => true,
        ]);
        $assignment->update(['assigned_at' => '2026-01-05 00:00:00']);
    }

    $this->actingAs($user)
        ->get(route('coaches.index', ['filter' => ['nis_certified' => '1']]))
        ->assertBadRequest();
});

test('the list, print and profile call a coach active only in an active team of the current session', function () {
    $user = coachUser('coaches.view');
    $currentSession = SportSession::factory()->create(['organization_id' => $user->organization_id, 'is_current' => true]);
    $oldSession = SportSession::factory()->create(['organization_id' => $user->organization_id, 'is_current' => false]);
    $activeTeam = Team::factory()->create(['organization_id' => $user->organization_id, 'session_id' => $currentSession->id, 'is_active' => true]);
    $inactiveTeam = Team::factory()->create(['organization_id' => $user->organization_id, 'session_id' => $currentSession->id, 'is_active' => false]);
    $oldSessionTeam = Team::factory()->create(['organization_id' => $user->organization_id, 'session_id' => $oldSession->id, 'is_active' => true]);
    $activeCoach = Coach::factory()->create(['organization_id' => $user->organization_id, 'full_name' => 'Active Coach']);
    $inactiveCoach = Coach::factory()->create(['organization_id' => $user->organization_id, 'full_name' => 'Inactive Coach']);
    $inactiveTeamCoach = Coach::factory()->create(['organization_id' => $user->organization_id, 'full_name' => 'Inactive Team Coach']);
    $oldSessionCoach = Coach::factory()->create(['organization_id' => $user->organization_id, 'full_name' => 'Old Session Coach']);

    CoachAssignment::factory()->create([
        'coach_id' => $activeCoach->id,
        'team_id' => $activeTeam->id,
        'session_id' => $currentSession->id,
        'is_current' => true,
    ]);
    CoachAssignment::factory()->create([
        'coach_id' => $inactiveCoach->id,
        'team_id' => $activeTeam->id,
        'session_id' => $currentSession->id,
        'is_current' => false,
        'removed_at' => now(),
    ]);
    CoachAssignment::factory()->create([
        'coach_id' => $inactiveTeamCoach->id,
        'team_id' => $inactiveTeam->id,
        'session_id' => $currentSession->id,
        'is_current' => true,
    ]);
    CoachAssignment::factory()->create([
        'coach_id' => $oldSessionCoach->id,
        'team_id' => $oldSessionTeam->id,
        'session_id' => $oldSession->id,
        'is_current' => true,
    ]);

    $this->actingAs($user)
        ->get(route('coaches.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('filters.status_scope', 'active')
            ->where('coaches.total', 1)
            ->where('coaches.data.0.id', $activeCoach->id)
            ->where('activeCoachCount', 1)
            ->where('inactiveCoachCount', 3)
        );

    $this->get(route('coaches.index', ['filter' => ['status_scope' => 'inactive']]))
        ->assertInertia(fn ($page) => $page
            ->where('coaches.total', 3)
            ->where('coaches.data', fn ($coaches) => collect($coaches)->pluck('current_assignments')->flatten(1)->isEmpty())
        );

    $this->get(route('coaches.print'))
        ->assertOk()
        ->assertSee('Active Coach')
        ->assertDontSee('Inactive Team Coach')
        ->assertDontSee('Old Session Coach');

    expect($activeCoach->hasActiveCurrentSessionTeamAssignment())->toBeTrue()
        ->and($inactiveTeamCoach->hasActiveCurrentSessionTeamAssignment())->toBeFalse()
        ->and($oldSessionCoach->hasActiveCurrentSessionTeamAssignment())->toBeFalse();
});

test('index inactive tab shows coaches without active current-session team assignment', function () {
    $user = coachUser('coaches.view');
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id, 'is_current' => true]);
    $team = Team::factory()->create(['organization_id' => $user->organization_id, 'session_id' => $session->id, 'is_active' => true]);
    $activeCoach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $inactiveCoach = Coach::factory()->create(['organization_id' => $user->organization_id, 'full_name' => 'Available Coach']);

    CoachAssignment::factory()->create([
        'coach_id' => $activeCoach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'is_current' => true,
    ]);

    $this->actingAs($user)
        ->get(route('coaches.index', ['filter' => ['status_scope' => 'inactive']]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('filters.status_scope', 'inactive')
            ->where('coaches.total', 1)
            ->where('coaches.data.0.full_name', 'Available Coach')
        );
});

test('index gender filter returns matching coaches only', function () {
    $user = coachUser('coaches.view');
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id, 'is_current' => true]);
    $team = Team::factory()->create(['organization_id' => $user->organization_id, 'session_id' => $session->id, 'is_active' => true]);
    $maleCoach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'full_name' => 'Male Coach',
        'gender' => 'M',
    ]);
    $femaleCoach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'full_name' => 'Female Coach',
        'gender' => 'F',
    ]);

    CoachAssignment::factory()->create([
        'coach_id' => $maleCoach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'is_current' => true,
    ]);
    CoachAssignment::factory()->create([
        'coach_id' => $femaleCoach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'is_current' => true,
    ]);

    $this->actingAs($user)
        ->get(route('coaches.index', ['filter' => ['gender' => 'M']]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('coaches.total', 1)
            ->where('coaches.data.0.full_name', 'Male Coach')
        );

    $this->actingAs($user)
        ->get(route('coaches.index', ['filter' => ['gender' => 'F']]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('coaches.total', 1)
            ->where('coaches.data.0.full_name', 'Female Coach')
        );
});

test('unauthenticated user is redirected from coaches print', function () {
    $this->get(route('coaches.print'))->assertRedirect(route('login'));
});

test('user without coaches.view gets 403 on coaches print', function () {
    $this->actingAs(coachUser())->get(route('coaches.print'))->assertForbidden();
});

test('coaches print active filter includes active current-session coaches only', function () {
    $user = coachUser('coaches.view');
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id, 'is_current' => true]);
    $team = Team::factory()->create(['organization_id' => $user->organization_id, 'session_id' => $session->id, 'is_active' => true]);
    $activeCoach = Coach::factory()->create(['organization_id' => $user->organization_id, 'full_name' => 'Print Active Coach']);
    Coach::factory()->create(['organization_id' => $user->organization_id, 'full_name' => 'Print Inactive Coach']);

    CoachAssignment::factory()->create([
        'coach_id' => $activeCoach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'is_current' => true,
    ]);

    $this->actingAs($user)
        ->get(route('coaches.print', ['filter' => ['status_scope' => 'active']]))
        ->assertOk()
        ->assertSeeText('Print Active Coach')
        ->assertDontSeeText('Print Inactive Coach');
});

test('coaches print inactive filter includes coaches without active current-session assignment', function () {
    $user = coachUser('coaches.view');
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id, 'is_current' => true]);
    $team = Team::factory()->create(['organization_id' => $user->organization_id, 'session_id' => $session->id, 'is_active' => true]);
    $activeCoach = Coach::factory()->create(['organization_id' => $user->organization_id, 'full_name' => 'Still Active Coach']);
    Coach::factory()->create(['organization_id' => $user->organization_id, 'full_name' => 'Printable Inactive Coach']);

    CoachAssignment::factory()->create([
        'coach_id' => $activeCoach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'is_current' => true,
    ]);

    $this->actingAs($user)
        ->get(route('coaches.print', ['filter' => ['status_scope' => 'inactive']]))
        ->assertOk()
        ->assertSeeText('Printable Inactive Coach')
        ->assertDontSeeText('Still Active Coach');
});

test('coaches print supports portrait and landscape page orientation', function () {
    $user = coachUser('coaches.view');

    $this->actingAs($user)
        ->get(route('coaches.print', ['orientation' => 'portrait']))
        ->assertOk()
        ->assertSee('@page{size:A4 portrait', false);

    $this->actingAs($user)
        ->get(route('coaches.print', ['orientation' => 'landscape']))
        ->assertOk()
        ->assertSee('@page{size:A4 landscape', false);
});

test('coaches print follows coaches listing layout columns', function () {
    $user = coachUser('coaches.view');
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id, 'is_current' => true]);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id, 'name' => 'Athletics']);
    $team = Team::factory()->create([
        'organization_id' => $user->organization_id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
        'is_active' => true,
    ]);
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'full_name' => 'Column Coach',
        'pno' => 'PNO-777',
        'mobile' => '9999999999',
    ]);

    $assignment = CoachAssignment::factory()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'is_current' => true,
    ]);
    $assignment->update(['assigned_at' => '2026-01-05 00:00:00']);

    $this->actingAs($user)
        ->get(route('coaches.print', [
            'filter' => ['status_scope' => 'active'],
        ]))
        ->assertOk()
        ->assertSeeText(__('Coach Listing Report'))
        ->assertSeeText(__('Sport'))
        ->assertSeeText(__('Team'))
        ->assertSeeText(__('Coaches in team'))
        ->assertSeeText(__('Name'))
        ->assertSeeText(__('PNO'))
        ->assertSeeText(__('Mobile'))
        ->assertSeeText(__('Role'))
        ->assertSeeText(__('Posting'))
        ->assertSeeText('Column Coach')
        ->assertSeeText('Athletics')
        ->assertSeeText('PNO-777')
        ->assertSeeText('9999999999');

});

test('coaches.print de-dupes duplicate columns and rows', function () {
    $user = coachUser('coaches.view');
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id, 'is_current' => true]);
    $team = Team::factory()->create(['organization_id' => $user->organization_id, 'session_id' => $session->id, 'is_active' => true]);
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'full_name' => 'Duplicate Column Coach',
        'pno' => 'PNO-11',
        'blood_group' => 'B+',
    ]);

    CoachAssignment::factory()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'is_current' => true,
    ]);

    $response = $this->actingAs($user)->get(route('coaches.print', [
        'filter' => ['status_scope' => 'active'],
        'columns' => ['coach', 'coach', 'blood_group', 'blood_group'],
    ]));

    $content = (string) $response->getContent();

    expect($response->getStatusCode())->toBe(200);
    // Fixed layout always has 4 outer th-group headers (S.No., Sport, Team, Coaches in team)
    expect(substr_count($content, 'class="th-group'))->toBe(4);
    // Each coach should appear exactly once
    expect(substr_count($content, 'Duplicate Column Coach'))->toBe(1);
});

test('coaches print leaves empty playable sport cells blank', function () {
    $user = coachUser('coaches.view');
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id, 'is_current' => true]);
    $team = Team::factory()->create(['organization_id' => $user->organization_id, 'session_id' => $session->id, 'is_active' => true]);
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'full_name' => 'No Sport Coach',
    ]);

    CoachAssignment::factory()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'is_current' => true,
    ]);

    $this->actingAs($user)
        ->get(route('coaches.print', [
            'filter' => ['status_scope' => 'active'],
        ]))
        ->assertOk()
        ->assertSeeText('No Sport Coach')
        ->assertDontSeeText(__('Not added'));
});

test('coaches print excludes coaches from other organizations', function () {
    $user = coachUser('coaches.view');
    $other = Organization::factory()->create();
    Coach::factory()->create(['organization_id' => $other->id, 'full_name' => 'Other Org Coach']);

    $this->actingAs($user)
        ->get(route('coaches.print', ['filter' => ['status_scope' => 'inactive']]))
        ->assertOk()
        ->assertDontSeeText('Other Org Coach');
});

test('index includes own organization certificate type filter values', function () {
    $user = coachUser('coaches.view');
    $other = Organization::factory()->create();

    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $otherCoach = Coach::factory()->create(['organization_id' => $other->id]);

    CoachCertification::factory()->create([
        'coach_id' => $coach->id,
        'certificate_type' => 'NIS',
    ]);
    CoachCertification::factory()->create([
        'coach_id' => $otherCoach->id,
        'certificate_type' => 'FITNESS',
    ]);

    $this->actingAs($user)
        ->get(route('coaches.index', ['filter' => ['status_scope' => 'active']]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('certificateTypes.0', 'NIS')
            ->missing('certificateTypes.1')
        );
});

test('index includes active nis master names as certificate type filter values', function () {
    $user = coachUser('coaches.view');

    NisMaster::query()->create([
        'kind' => 'nis',
        'code' => 'NIS_DIPLOMA',
        'name' => 'NIS diploma',
        'short_name' => 'Diploma',
        'sort_order' => 1,
        'is_active' => true,
    ]);

    $this->actingAs($user)
        ->get(route('coaches.index', ['filter' => ['status_scope' => 'active']]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('certificateTypes.0', 'NIS diploma')
        );
});

test('index includes resolved nis master names on coach rows', function () {
    $user = coachUser('coaches.view');

    $nisMaster = NisMaster::query()->create([
        'kind' => 'nis',
        'code' => 'NIS_DIPLOMA',
        'name' => 'NIS diploma',
        'short_name' => 'Diploma',
        'sort_order' => 1,
        'is_active' => true,
    ]);

    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'full_name' => 'NIS Coach',
        'nis_master_id' => $nisMaster->id,
    ]);

    $this->actingAs($user)
        ->get(route('coaches.index', ['filter' => ['status_scope' => 'inactive']]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('coaches.data', 1)
            ->where('coaches.data.0.id', $coach->id)
            ->where('coaches.data.0.nis_master.id', $nisMaster->id)
            ->where('coaches.data.0.nis_master.name', 'NIS diploma')
        );
});

// ---------------------------------------------------------------------------
// create
// ---------------------------------------------------------------------------

test('unauthenticated user is redirected from coaches create', function () {
    $this->get(route('coaches.create'))->assertRedirect(route('login'));
});

test('user without coaches.create gets 403 on create', function () {
    $this->actingAs(coachUser())->get(route('coaches.create'))->assertForbidden();
});

test('user with coaches.create sees create form', function () {
    $this->actingAs(coachUser('coaches.create'))
        ->get(route('coaches.create'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('coaches/create'));
});

// ---------------------------------------------------------------------------
// store
// ---------------------------------------------------------------------------

test('user without coaches.create gets 403 on store', function () {
    $this->actingAs(coachUser())
        ->post(route('coaches.store'), ['full_name' => 'राम'])
        ->assertForbidden();
});

test('store creates a standalone coach', function () {
    $user = coachUser('coaches.create');

    $this->actingAs($user)
        ->post(route('coaches.store'), [
            'full_name' => 'राम प्रसाद',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('coaches', [
        'full_name' => 'राम प्रसाद',
        'display_name' => 'राम प्रसाद',
        'member_id' => null,
        'organization_id' => $user->organization_id,
    ]);
});

test('store does not link a member whose PNO is different', function () {
    $user = coachUser('coaches.create');
    $member = Member::factory()->create(['organization_id' => $user->organization_id, 'pno' => '210712823']);

    $this->actingAs($user)
        ->post(route('coaches.store'), [
            'full_name' => 'राम प्रसाद',
            'member_id' => $member->id,
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('coaches', [
        'full_name' => 'राम प्रसाद',
        'member_id' => null,
        'organization_id' => $user->organization_id,
    ]);
});

test('store requires full_name', function () {
    $this->actingAs(coachUser('coaches.create'))
        ->post(route('coaches.store'), [])
        ->assertSessionHasErrors('full_name');
});

test('store rejects duplicate pno within the same org', function () {
    $user = coachUser('coaches.create');
    Coach::factory()->create(['organization_id' => $user->organization_id, 'pno' => '1234567890']);

    $this->actingAs($user)
        ->post(route('coaches.store'), [
            'full_name' => 'राम',
            'pno' => '1234567890',
        ])
        ->assertSessionHasErrors('pno');
});

test('store rejects a coach posted at both a unit and a district', function () {
    $user = coachUser('coaches.create');
    $district = District::factory()->create();
    $unit = Unit::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->post(route('coaches.store'), [
            'full_name' => 'राम प्रसाद',
            'unit_id' => $unit->id,
            'district_id' => $district->id,
        ])
        ->assertSessionHasErrors(['unit_id', 'district_id']);

    expect(Coach::withoutGlobalScopes()->count())->toBe(0);
});

test('store accepts a coach posted at a unit only', function () {
    $user = coachUser('coaches.create');
    $unit = Unit::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->post(route('coaches.store'), [
            'full_name' => 'राम प्रसाद',
            'unit_id' => $unit->id,
        ])
        ->assertSessionDoesntHaveErrors()
        ->assertRedirect();

    $this->assertDatabaseHas('coaches', [
        'full_name' => 'राम प्रसाद',
        'unit_id' => $unit->id,
        'district_id' => null,
        'organization_id' => $user->organization_id,
    ]);
});

test('store accepts a coach posted at a district only', function () {
    $user = coachUser('coaches.create');
    $district = District::factory()->create();

    $this->actingAs($user)
        ->post(route('coaches.store'), [
            'full_name' => 'राम प्रसाद',
            'district_id' => $district->id,
        ])
        ->assertSessionDoesntHaveErrors()
        ->assertRedirect();

    $this->assertDatabaseHas('coaches', [
        'full_name' => 'राम प्रसाद',
        'district_id' => $district->id,
        'unit_id' => null,
        'organization_id' => $user->organization_id,
    ]);
});

test('update rejects posting a coach at both a unit and a district', function () {
    $user = coachUser('coaches.update');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $district = District::factory()->create();
    $unit = Unit::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->patch(route('coaches.update', $coach), [
            'unit_id' => $unit->id,
            'district_id' => $district->id,
        ])
        ->assertSessionHasErrors(['unit_id', 'district_id']);

    expect($coach->refresh()->unit_id)->toBeNull()
        ->and($coach->district_id)->toBeNull();
});

test('store shows a clear error message when unit and district are both selected', function () {
    $user = coachUser('coaches.create');
    $district = District::factory()->create();
    $unit = Unit::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->post(route('coaches.store'), [
            'full_name' => 'राम प्रसाद',
            'unit_id' => $unit->id,
            'district_id' => $district->id,
        ])
        ->assertSessionHasErrors([
            'unit_id' => __('Please select either a unit or a district, not both.'),
            'district_id' => __('Please select either a unit or a district, not both.'),
        ]);
});

test('update shows a clear error message when unit and district are both selected', function () {
    $user = coachUser('coaches.update');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $district = District::factory()->create();
    $unit = Unit::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->patch(route('coaches.update', $coach), [
            'unit_id' => $unit->id,
            'district_id' => $district->id,
        ])
        ->assertSessionHasErrors([
            'unit_id' => __('Please select either a unit or a district, not both.'),
            'district_id' => __('Please select either a unit or a district, not both.'),
        ]);
});

// ---------------------------------------------------------------------------
// show
// ---------------------------------------------------------------------------

test('unauthenticated user is redirected from coaches show', function () {
    $coach = Coach::factory()->create();
    $this->get(route('coaches.show', $coach))->assertRedirect(route('login'));
});

test('user without coaches.view gets 403 on show', function () {
    $user = coachUser();
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $this->actingAs($user)->get(route('coaches.show', $coach))->assertForbidden();
});

test('show returns coach resource in Inertia props', function () {
    $user = coachUser('coaches.view');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->get(route('coaches.show', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('coaches/show')
            ->where('activeTab', 'overview')
            ->has('coach', fn ($c) => $c
                ->has('id')
                ->has('full_name')
                ->has('pno')
                ->has('mobile')
                ->where('team_activity_status', 'inactive')
                ->etc()
            )
        );
});

test('show includes nis master name when coach has nis info', function () {
    $user = coachUser('coaches.view');

    $nisMaster = NisMaster::query()->create([
        'kind' => 'nis',
        'code' => 'NIS_DIPLOMA',
        'name' => 'NIS diploma',
        'short_name' => 'Diploma',
        'sort_order' => 1,
        'is_active' => true,
    ]);

    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'nis_master_id' => $nisMaster->id,
    ]);

    $this->actingAs($user)
        ->get(route('coaches.show', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('coach.nis_master.id', $nisMaster->id)
            ->where('coach.nis_master.name', 'NIS diploma')
        );
});

test('coach overview includes the posting, level, blood group and sports', function () {
    $user = coachUser('coaches.view');
    $unit = Unit::factory()->create(['organization_id' => $user->organization_id]);
    $tier = TournamentTier::factory()->create();
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'blood_group' => 'B+',
        'unit_id' => $unit->id,
        'district_id' => null,
        'tier_master_id' => $tier->id,
    ]);
    $coach->sports()->attach($sport, ['is_primary' => true, 'sport_event' => 'Marathon']);

    $this->actingAs($user)
        ->get(route('coaches.show', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('coach.blood_group', 'B+')
            ->where('coach.unit.name', $unit->name)
            ->where('coach.district', null)
            ->where('coach.tier_master.label', $tier->label)
            ->where('coach.sports.0.name', $sport->name)
            ->where('coach.sports.0.is_primary', true)
            ->where('coach.sports.0.sport_event', 'Marathon')
        );
});

test('show includes rank master name when coach has a rank', function () {
    $user = coachUser('coaches.view');
    $rank = coachRank('INSPECTOR', 1);

    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'rank_master_id' => $rank->id,
    ]);

    $this->actingAs($user)
        ->get(route('coaches.show', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('coach.rank_master.id', $rank->id)
            ->where('coach.rank_master.name', 'Inspector')
        );
});

test('show marks coach active only when assigned to active team in current session', function () {
    $user = coachUser('coaches.view');
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id, 'is_current' => true]);
    $team = Team::factory()->create(['organization_id' => $user->organization_id, 'session_id' => $session->id, 'is_active' => true]);
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);

    CoachAssignment::factory()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'is_current' => true,
    ]);

    $this->actingAs($user)
        ->get(route('coaches.show', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('coach.team_activity_status', 'active')
        );
});

test('show does not expose member achievement or promotion props on coach profile', function () {
    $user = coachUser('coaches.view');
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
    ]);

    $this->actingAs($user)
        ->get(route('coaches.show', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('coaches/show')
            ->missing('coachedMembers')
            ->missing('coachedMemberHistory')
            ->missing('coachTeams')
            ->missing('auditLog')
            ->missing('statusHistory')
            ->missing('aliases')
            ->missing('sessions')
        );
});

test('coach assignment tab returns assignment data only on assignments route', function () {
    $user = coachUser('coaches.view');
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id]);
    $team = Team::factory()->create([
        'organization_id' => $user->organization_id,
        'sport_id' => $sport->id,
        'session_id' => $session->id,
        'name' => 'Athletics North',
    ]);
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);

    CoachAssignment::factory()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'role' => 'HEAD',
    ]);

    $this->actingAs($user)
        ->get(route('coaches.assignments', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('coaches/show')
            ->where('activeTab', 'assignments')
            ->has('coachTeams', 1)
            ->where('coachTeams.0.team.name', 'Athletics North')
            ->where('coachTeams.0.role', 'HEAD')
        );
});

test('coach events tab route is not registered', function () {
    $user = coachUser('coaches.view');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->get("/coaches/{$coach->id}/events")
        ->assertNotFound();
});

test('coach performance tab route is not registered', function () {
    $user = coachUser('coaches.view');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->get("/coaches/{$coach->id}/performance")
        ->assertNotFound();
});

test('coach sports tab returns sport rows and form options', function () {
    $user = coachUser('coaches.view');
    $sport = Sport::factory()->create([
        'organization_id' => $user->organization_id,
        'name' => 'Athletics',
    ]);
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);

    CoachSport::factory()->create([
        'coach_id' => $coach->id,
        'sport_id' => $sport->id,
        'is_primary' => true,
        'sport_event' => '100m',
    ]);

    $this->actingAs($user)
        ->get(route('coaches.sports', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('coaches/show')
            ->where('activeTab', 'sports')
            ->where('coach.sports.0.name', 'Athletics')
            ->where('coach.sports.0.sport_event', '100m')
            ->has('coach.sports.0.coach_sport_id')
            ->where('sports.0.name', 'Athletics')
            ->has('tiers')
        );
});

test('user without coaches view gets 403 on coach profile tab', function () {
    $user = coachUser();
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->get(route('coaches.status', $coach))
        ->assertForbidden();
});

test('user with coach sports permission can add sport from profile tab', function () {
    $user = coachUser('coaches.manageSports', 'coaches.view');
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'full_name' => 'Original Coach Name',
    ]);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->post(route('coaches.sports.store', $coach), [
            'sport_id' => $sport->id,
            'sport_event' => 'Freestyle',
            'level' => 'State',
            'is_primary' => true,
            'effective_from' => '2026-01-01',
        ])
        ->assertRedirect(route('coaches.sports', $coach));

    $this->assertDatabaseHas('coach_sport', [
        'coach_id' => $coach->id,
        'sport_id' => $sport->id,
        'sport_event' => 'Freestyle',
        'level' => 'State',
        'is_primary' => true,
    ]);
    $this->assertDatabaseHas('audit_logs', [
        'entity' => 'CoachSport',
        'action' => 'created',
    ]);
    expect($coach->fresh()->full_name)->toBe('Original Coach Name');

    expect(collect(app(AuditLogBuilder::class)->forCoach($coach))
        ->contains(fn (array $entry): bool => $entry['subject'] === 'Sport specialization'))
        ->toBeTrue();
});

test('editing a coach sport changes that entry instead of adding another', function () {
    $user = coachUser('coaches.manageSports', 'coaches.view');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    [$judo, $boxing, $karate] = Sport::factory()->count(3)->create(['organization_id' => $user->organization_id]);
    $entry = CoachSport::factory()->create(['coach_id' => $coach->id, 'sport_id' => $judo->id, 'is_primary' => false]);
    $other = CoachSport::factory()->create(['coach_id' => $coach->id, 'sport_id' => $karate->id, 'is_primary' => true]);

    $this->actingAs($user)
        ->patch(route('coaches.sports.update', [$coach, $entry]), ['sport_id' => $boxing->id, 'is_primary' => true, 'notes' => 'Moved'])
        ->assertRedirect(route('coaches.sports', $coach))
        ->assertInertiaFlash('toast.message', __('Sport specialization updated.'));

    expect(CoachSport::where('coach_id', $coach->id)->count())->toBe(2)
        ->and($entry->fresh())->sport_id->toBe($boxing->id)->is_primary->toBeTrue()->notes->toBe('Moved')
        ->and($other->fresh()->is_primary)->toBeFalse();
    $this->assertDatabaseHas('audit_logs', ['entity' => 'CoachSport', 'action' => 'updated', 'entity_id' => $entry->id]);
});

test('adding a primary coach sport replaces the previous primary', function () {
    $user = coachUser('coaches.manageSports', 'coaches.view');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    [$judo, $boxing] = Sport::factory()->count(2)->create(['organization_id' => $user->organization_id]);
    CoachSport::factory()->create(['coach_id' => $coach->id, 'sport_id' => $judo->id, 'is_primary' => true]);

    $this->actingAs($user)
        ->post(route('coaches.sports.store', $coach), ['sport_id' => $boxing->id, 'is_primary' => true])
        ->assertSessionHasNoErrors();

    expect(CoachSport::where('coach_id', $coach->id)->where('is_primary', true)->pluck('sport_id')->all())
        ->toBe([$boxing->id]);
});

test('a coach cannot have the same sport twice', function () {
    $user = coachUser('coaches.manageSports', 'coaches.view');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    [$judo, $boxing] = Sport::factory()->count(2)->create(['organization_id' => $user->organization_id]);
    $entry = CoachSport::factory()->create(['coach_id' => $coach->id, 'sport_id' => $judo->id, 'notes' => 'Kept']);
    $other = CoachSport::factory()->create(['coach_id' => $coach->id, 'sport_id' => $boxing->id]);

    $this->actingAs($user)
        ->patch(route('coaches.sports.update', [$coach, $other]), ['sport_id' => $judo->id])
        ->assertSessionHasErrors(['sport_id' => __('This coach already has this sport.')]);
    $this->actingAs($user)
        ->post(route('coaches.sports.store', $coach), ['sport_id' => $judo->id])
        ->assertSessionHasErrors(['sport_id' => __('This coach already has this sport.')]);

    expect($entry->fresh()->notes)->toBe('Kept')
        ->and($other->fresh()->sport_id)->toBe($boxing->id);

    // Another coach can still have it.
    $this->actingAs($user)
        ->post(route('coaches.sports.store', Coach::factory()->create(['organization_id' => $user->organization_id])), ['sport_id' => $judo->id])
        ->assertSessionHasNoErrors();
});

test('the sport of an active team cannot be changed but its details can', function () {
    $user = coachUser('coaches.manageSports', 'coaches.view');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    [$judo, $boxing] = Sport::factory()->count(2)->create(['organization_id' => $user->organization_id]);
    $entry = CoachSport::factory()->create(['coach_id' => $coach->id, 'sport_id' => $judo->id]);
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id]);
    $team = Team::factory()->create(['organization_id' => $user->organization_id, 'sport_id' => $judo->id, 'session_id' => $session->id, 'is_active' => true]);
    CoachAssignment::factory()->create(['coach_id' => $coach->id, 'team_id' => $team->id, 'session_id' => $session->id, 'is_current' => true, 'removed_at' => null]);

    $this->actingAs($user)
        ->patch(route('coaches.sports.update', [$coach, $entry]), ['sport_id' => $boxing->id])
        ->assertSessionHasErrors('sport_id');
    expect($entry->fresh()->sport_id)->toBe($judo->id);

    $this->actingAs($user)
        ->patch(route('coaches.sports.update', [$coach, $entry]), ['sport_id' => $judo->id, 'notes' => 'New note'])
        ->assertSessionHasNoErrors();
    expect($entry->fresh()->notes)->toBe('New note');
});

test('a coach sport cannot be edited without permission or through another coach', function () {
    $user = coachUser('coaches.view');
    $manager = coachUser('coaches.manageSports');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $entry = CoachSport::factory()->create(['coach_id' => $coach->id, 'sport_id' => $sport->id]);
    $managerCoach = Coach::factory()->create(['organization_id' => $manager->organization_id]);
    $managerSport = Sport::factory()->create(['organization_id' => $manager->organization_id]);

    $this->actingAs($user)
        ->patch(route('coaches.sports.update', [$coach, $entry]), ['sport_id' => $sport->id])
        ->assertForbidden();
    $this->actingAs($manager)
        ->patch(route('coaches.sports.update', [$managerCoach, $entry]), ['sport_id' => $managerSport->id])
        ->assertNotFound();
});

test('a coach sport cannot end before it starts', function () {
    $user = coachUser('coaches.manageSports', 'coaches.view');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->post(route('coaches.sports.store', $coach), ['sport_id' => $sport->id, 'effective_from' => '2026-02-01', 'effective_to' => '2026-01-01'])
        ->assertSessionHasErrors(['effective_to' => __('The "To" date must be on or after the "From" date.')]);
});

test('user with coach sports permission can remove sport from profile tab', function () {
    $user = coachUser('coaches.manageSports');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $coachSport = CoachSport::factory()->create([
        'coach_id' => $coach->id,
        'sport_id' => $sport->id,
    ]);

    $this->actingAs($user)
        ->delete(route('coaches.sports.destroy', [$coach, $coachSport]))
        ->assertRedirect(route('coaches.sports', $coach));

    $this->assertDatabaseMissing('coach_sport', ['id' => $coachSport->id]);
    $this->assertDatabaseHas('audit_logs', [
        'entity' => 'CoachSport',
        'action' => 'deleted',
    ]);
});

test('user cannot remove sport from coach if assigned to an active team for that sport', function () {
    $user = coachUser('coaches.manageSports');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id, 'name' => 'Wrestling']);
    $coachSport = CoachSport::factory()->create([
        'coach_id' => $coach->id,
        'sport_id' => $sport->id,
    ]);
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id]);
    $team = Team::factory()->create([
        'organization_id' => $user->organization_id,
        'sport_id' => $sport->id,
        'session_id' => $session->id,
        'name' => 'Police Wrestling Team',
        'is_active' => true,
    ]);
    CoachAssignment::factory()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'is_current' => true,
        'removed_at' => null,
    ]);

    $response = $this->actingAs($user)
        ->delete(route('coaches.sports.destroy', [$coach, $coachSport]));

    $response->assertSessionHasErrors('sport');
    $this->assertDatabaseHas('coach_sport', ['id' => $coachSport->id]);
});

test('user can remove sport from coach if team assignment is inactive or coach has left', function () {
    $user = coachUser('coaches.manageSports');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id, 'name' => 'Boxing']);
    $coachSport = CoachSport::factory()->create([
        'coach_id' => $coach->id,
        'sport_id' => $sport->id,
    ]);
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id]);
    $team = Team::factory()->create([
        'organization_id' => $user->organization_id,
        'sport_id' => $sport->id,
        'session_id' => $session->id,
        'name' => 'Police Boxing Team',
        'is_active' => true,
    ]);
    CoachAssignment::factory()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'is_current' => false,
        'removed_at' => now(),
    ]);

    $this->actingAs($user)
        ->delete(route('coaches.sports.destroy', [$coach, $coachSport]))
        ->assertRedirect(route('coaches.sports', $coach));

    $this->assertDatabaseMissing('coach_sport', ['id' => $coachSport->id]);
});

test('coach sports tab provides active_team_sports information for connected teams', function () {
    $user = coachUser('coaches.manageSports', 'coaches.view');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id, 'name' => 'Judo']);
    CoachSport::factory()->create([
        'coach_id' => $coach->id,
        'sport_id' => $sport->id,
    ]);
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id, 'name' => '2026-2027']);
    $team = Team::factory()->create([
        'organization_id' => $user->organization_id,
        'sport_id' => $sport->id,
        'session_id' => $session->id,
        'name' => 'Police Judo Team',
        'is_active' => true,
    ]);
    CoachAssignment::factory()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'role' => 'HEAD',
        'is_current' => true,
        'removed_at' => null,
    ]);

    $this->actingAs($user)
        ->get(route('coaches.sports', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('coaches/show')
            ->where('activeTab', 'sports')
            ->where('active_team_sports.0.team_id', $team->id)
            ->where('active_team_sports.0.team_name', 'Police Judo Team')
            ->where('active_team_sports.0.sport_id', $sport->id)
            ->where('active_team_sports.0.role', 'HEAD')
        );
});

test('user with coach certification permission can save certification from profile tab', function () {
    $user = coachUser('coaches.manageCertifications', 'coaches.view');
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'full_name' => 'Original Coach Name',
    ]);

    $this->actingAs($user)
        ->post(route('coaches.certifications.store', $coach), [
            'name' => 'NIS Diploma',
            'certificate_type' => 'NIS',
            'issuer' => 'SAI',
            'issued_at' => '2026-01-01',
        ])
        ->assertRedirect(route('coaches.certifications', $coach));

    $certification = CoachCertification::query()->where('coach_id', $coach->id)->firstOrFail();

    expect($certification)
        ->name->toBe('NIS Diploma')
        ->certificate_type->toBe('NIS');
    expect($coach->fresh()->full_name)->toBe('Original Coach Name');
    expect(collect(app(AuditLogBuilder::class)->forCoach($coach))
        ->contains(fn (array $entry): bool => $entry['subject'] === 'Certification'))
        ->toBeTrue();
});

test('user with coach certification permission can update certification from profile tab', function () {
    $user = coachUser('coaches.manageCertifications');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $certification = CoachCertification::factory()->create([
        'coach_id' => $coach->id,
        'name' => 'Old Certificate',
    ]);

    $this->actingAs($user)
        ->post(route('coaches.certifications.store', $coach), [
            'id' => $certification->id,
            'name' => 'Updated Certificate',
            'certificate_type' => 'Federation',
        ])
        ->assertRedirect(route('coaches.certifications', $coach));

    expect($certification->fresh())
        ->name->toBe('Updated Certificate')
        ->certificate_type->toBe('Federation');
});

test('user with coach certification permission can remove certification from profile tab', function () {
    $user = coachUser('coaches.manageCertifications');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $certification = CoachCertification::factory()->create(['coach_id' => $coach->id]);

    $this->actingAs($user)
        ->delete(route('coaches.certifications.destroy', [$coach, $certification]))
        ->assertRedirect(route('coaches.certifications', $coach));

    $this->assertSoftDeleted('coach_certifications', ['id' => $certification->id]);
    $this->assertDatabaseHas('audit_logs', [
        'entity' => 'CoachCertification',
        'action' => 'deleted',
    ]);
});

test('coach achievements tab returns medals from coached team members', function () {
    $user = coachUser('coaches.view');
    $organization = Organization::findOrFail($user->organization_id);
    $session = SportSession::factory()->create(['organization_id' => $organization->id, 'name' => '2026-2027']);
    $sport = Sport::factory()->create(['organization_id' => $organization->id, 'name' => 'Athletics']);
    $team = Team::factory()->create([
        'organization_id' => $organization->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
        'name' => 'Athletics Team',
    ]);
    $coach = Coach::factory()->create(['organization_id' => $organization->id]);
    CoachAssignment::factory()->head()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'assigned_at' => '2026-01-01 00:00:00',
    ]);
    $achievement = coachedMedal([
        'organization' => $organization,
        'session' => $session,
        'sport' => $sport,
        'team' => $team,
        'member_name' => 'Winning Player',
        'medal_type' => 'GOLD',
        'event_name' => 'Long Jump',
    ]);
    AchievementBenefit::factory()->create([
        'organization_id' => $organization->id,
        'benefitable_type' => 'achievement',
        'benefitable_id' => $achievement->id,
        'benefit_type' => 'CASH_AWARD',
        'cash_amount' => 5000,
    ]);
    $promotion = CoachPromotion::factory()->create([
        'organization_id' => $organization->id,
        'coach_id' => $coach->id,
        'cash_reward_amount' => '7500.00',
        'cash_reward_date' => '2026-03-05',
        'cash_reward_reference' => 'REWARD-42',
    ]);
    CoachPromotionEvidence::factory()->create([
        'organization_id' => $organization->id,
        'coach_promotion_id' => $promotion->id,
        'session_id' => $session->id,
        'tournament_id' => $achievement->participation->event->tournament_id,
        'event_id' => null,
        'team_id' => $team->id,
    ]);

    $this->actingAs($user)
        ->get(route('coaches.achievements', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('coaches/show')
            ->where('activeTab', 'achievements')
            ->where('coachAchievements.summary.GOLD', 1)
            ->where('coachAchievements.summary.total_events', 1)
            ->where('coachAchievements.summary.medal_winning_players', 1)
            ->where('coachAchievements.groups.0.team.name', 'Athletics Team')
            ->where('coachAchievements.groups.0.event.name', 'Long Jump')
            ->where('coachAchievements.groups.0.rewards.0.cash_reward_amount', '7500.00')
            ->where('coachAchievements.groups.0.rewards.0.cash_reward_date', '2026-03-05')
            ->where('coachAchievements.groups.0.rewards.0.cash_reward_reference', 'REWARD-42')
            ->where('coachAchievements.groups.0.players.0.member.full_name', 'Winning Player')
            ->where('coachAchievements.groups.0.players.0.benefits.0.cash_amount', '5000.00')
            ->etc()
        );
});

test('coach achievements tab shows tournament cash reward only once across event groups', function () {
    $user = coachUser('coaches.view');
    $organization = Organization::findOrFail($user->organization_id);
    $session = SportSession::factory()->create(['organization_id' => $organization->id]);
    $sport = Sport::factory()->create(['organization_id' => $organization->id]);
    $team = Team::factory()->create([
        'organization_id' => $organization->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
    ]);
    $coach = Coach::factory()->create(['organization_id' => $organization->id]);
    CoachAssignment::factory()->head()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'assigned_at' => '2026-01-01 00:00:00',
    ]);
    $firstAchievement = coachedMedal([
        'organization' => $organization,
        'session' => $session,
        'sport' => $sport,
        'team' => $team,
        'event_name' => 'First Event',
    ]);
    $tournament = Tournament::withoutGlobalScopes()->findOrFail($firstAchievement->participation->event->tournament_id);
    $secondEvent = Event::factory()
        ->forTournament($tournament)
        ->create(['name' => 'Second Event']);
    coachedMedal([
        'organization' => $organization,
        'session' => $session,
        'sport' => $sport,
        'team' => $team,
        'event' => $secondEvent,
    ]);
    $promotion = CoachPromotion::factory()->create([
        'organization_id' => $organization->id,
        'coach_id' => $coach->id,
        'cash_reward_amount' => '9000.00',
    ]);
    CoachPromotionEvidence::factory()->create([
        'organization_id' => $organization->id,
        'coach_promotion_id' => $promotion->id,
        'session_id' => $session->id,
        'tournament_id' => $tournament->id,
        'event_id' => null,
        'team_id' => $team->id,
        'achievement_id' => null,
    ]);

    $this->actingAs($user)
        ->get(route('coaches.achievements', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('coaches/show')
            ->where('coachAchievements.groups', function ($groups): bool {
                $rewards = collect($groups)->flatMap(fn (array $group): array => $group['rewards']);

                return collect($groups)->count() === 2
                    && $rewards->count() === 1
                    && $rewards->sum(fn (array $reward): float => (float) $reward['cash_reward_amount']) === 9000.0;
            })
        );
});

test('coach achievements tab shows cash reward only once across separate per-event evidence rows', function () {
    $user = coachUser('coaches.view');
    $organization = Organization::findOrFail($user->organization_id);
    $session = SportSession::factory()->create(['organization_id' => $organization->id]);
    $sport = Sport::factory()->create(['organization_id' => $organization->id]);
    $team = Team::factory()->create([
        'organization_id' => $organization->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
    ]);
    $coach = Coach::factory()->create(['organization_id' => $organization->id]);
    CoachAssignment::factory()->head()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'assigned_at' => '2026-01-01 00:00:00',
    ]);
    $firstAchievement = coachedMedal([
        'organization' => $organization,
        'session' => $session,
        'sport' => $sport,
        'team' => $team,
        'event_name' => 'First Event',
    ]);
    $tournament = Tournament::withoutGlobalScopes()->findOrFail($firstAchievement->participation->event->tournament_id);
    $secondEvent = Event::factory()
        ->forTournament($tournament)
        ->create(['name' => 'Second Event']);
    $secondAchievement = coachedMedal([
        'organization' => $organization,
        'session' => $session,
        'sport' => $sport,
        'team' => $team,
        'event' => $secondEvent,
    ]);
    $promotion = CoachPromotion::factory()->create([
        'organization_id' => $organization->id,
        'coach_id' => $coach->id,
        'cash_reward_amount' => '9000.00',
    ]);
    // One reward, but justified by two separate per-event evidence rows (not a single tournament-level row).
    CoachPromotionEvidence::factory()->create([
        'organization_id' => $organization->id,
        'coach_promotion_id' => $promotion->id,
        'session_id' => $session->id,
        'tournament_id' => $tournament->id,
        'event_id' => $firstAchievement->participation->event_id,
        'team_id' => $team->id,
        'achievement_id' => $firstAchievement->id,
    ]);
    CoachPromotionEvidence::factory()->create([
        'organization_id' => $organization->id,
        'coach_promotion_id' => $promotion->id,
        'session_id' => $session->id,
        'tournament_id' => $tournament->id,
        'event_id' => $secondEvent->id,
        'team_id' => $team->id,
        'achievement_id' => $secondAchievement->id,
    ]);

    $this->actingAs($user)
        ->get(route('coaches.achievements', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('coaches/show')
            ->where('coachAchievements.groups', function ($groups): bool {
                $rewards = collect($groups)->flatMap(fn (array $group): array => $group['rewards']);

                return collect($groups)->count() === 2
                    && $rewards->count() === 1
                    && $rewards->sum(fn (array $reward): float => (float) $reward['cash_reward_amount']) === 9000.0;
            })
        );
});

test('coach achievements show other tier rows without counting medals', function () {
    $user = coachUser('coaches.view');
    $organization = Organization::findOrFail($user->organization_id);
    $session = SportSession::factory()->create(['organization_id' => $organization->id]);
    $sport = Sport::factory()->create(['organization_id' => $organization->id]);
    $team = Team::factory()->create([
        'organization_id' => $organization->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
    ]);
    $coach = Coach::factory()->create(['organization_id' => $organization->id]);
    CoachAssignment::factory()->head()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'assigned_at' => '2026-01-01 00:00:00',
    ]);

    coachedMedal([
        'organization' => $organization,
        'session' => $session,
        'sport' => $sport,
        'team' => $team,
        'tier_code' => 'OTHER',
        'member_name' => 'Other Tier Player',
        'medal_type' => 'GOLD',
        'event_name' => 'Invitation Event',
    ]);

    $this->actingAs($user)
        ->get(route('coaches.achievements', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('coaches/show')
            ->where('coachAchievements.summary.GOLD', 0)
            ->where('coachAchievements.summary.total_events', 0)
            ->where('coachAchievements.summary.medal_winning_players', 0)
            ->where('coachAchievements.groups.0.tournament.tier_code', 'OTHER')
            ->where('coachAchievements.groups.0.event.name', 'Invitation Event')
            ->where('coachAchievements.groups.0.medal_counts.GOLD', 0)
            ->where('coachAchievements.groups.0.players.0.member.full_name', 'Other Tier Player')
            ->where('coachAchievements.groups.0.players.0.medal_type', 'GOLD')
            ->etc()
        );
});

test('coach achievements exclude unassigned teams sessions organizations and missing memberships', function () {
    $user = coachUser('coaches.view');
    $organization = Organization::findOrFail($user->organization_id);
    $otherOrganization = Organization::factory()->create();
    $session = SportSession::factory()->create(['organization_id' => $organization->id]);
    $otherSession = SportSession::factory()->create(['organization_id' => $organization->id]);
    $sport = Sport::factory()->create(['organization_id' => $organization->id]);
    $team = Team::factory()->create([
        'organization_id' => $organization->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
    ]);
    $otherTeam = Team::factory()->create([
        'organization_id' => $organization->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
    ]);
    $coach = Coach::factory()->create(['organization_id' => $organization->id]);
    CoachAssignment::factory()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'assigned_at' => '2026-01-01 00:00:00',
    ]);

    coachedMedal([
        'organization' => $organization,
        'session' => $session,
        'sport' => $sport,
        'team' => $team,
        'member_name' => 'Visible Player',
    ]);
    coachedMedal([
        'organization' => $organization,
        'session' => $session,
        'sport' => $sport,
        'team' => $otherTeam,
        'member_name' => 'Other Team Player',
    ]);
    coachedMedal([
        'organization' => $organization,
        'session' => $otherSession,
        'sport' => $sport,
        'team' => $team,
        'member_name' => 'Other Session Player',
    ]);
    coachedMedal([
        'organization' => $otherOrganization,
        'member_name' => 'Other Org Player',
    ]);
    coachedMedal([
        'organization' => $organization,
        'session' => $session,
        'sport' => $sport,
        'team' => $team,
        'member_name' => 'No Membership Player',
        'create_membership' => false,
    ]);

    $players = $this->actingAs($user)
        ->get(route('coaches.achievements', $coach))
        ->assertOk()
        ->inertiaProps('coachAchievements.groups.0.players');

    expect($players)->toHaveCount(1)
        ->and($players[0]['member']['full_name'])->toBe('Visible Player');
});

test('assistant coach receives team medal credit', function () {
    $user = coachUser('coaches.view');
    $organization = Organization::findOrFail($user->organization_id);
    $session = SportSession::factory()->create(['organization_id' => $organization->id]);
    $team = Team::factory()->create(['organization_id' => $organization->id, 'session_id' => $session->id]);
    $coach = Coach::factory()->create(['organization_id' => $organization->id]);
    CoachAssignment::factory()->assistant()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'assigned_at' => '2026-01-01 00:00:00',
    ]);
    coachedMedal([
        'organization' => $organization,
        'session' => $session,
        'team' => $team,
        'member_name' => 'Assistant Coached Player',
        'medal_type' => 'SILVER',
    ]);

    $this->actingAs($user)
        ->get(route('coaches.achievements', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('coachAchievements.summary.SILVER', 1)
            ->where('coachAchievements.groups.0.players.0.member.full_name', 'Assistant Coached Player')
            ->etc()
        );
});

test('coach achievements respect assignment date window when tournament date exists', function () {
    $user = coachUser('coaches.view');
    $organization = Organization::findOrFail($user->organization_id);
    $session = SportSession::factory()->create(['organization_id' => $organization->id]);
    $sport = Sport::factory()->create(['organization_id' => $organization->id]);
    $team = Team::factory()->create([
        'organization_id' => $organization->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
    ]);
    $coach = Coach::factory()->create(['organization_id' => $organization->id]);
    CoachAssignment::factory()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'assigned_at' => '2026-02-01 00:00:00',
        'removed_at' => '2026-02-28 23:59:59',
        'is_current' => false,
    ]);
    coachedMedal([
        'organization' => $organization,
        'session' => $session,
        'sport' => $sport,
        'team' => $team,
        'member_name' => 'Inside Window',
        'date_from' => '2026-02-10',
    ]);
    coachedMedal([
        'organization' => $organization,
        'session' => $session,
        'sport' => $sport,
        'team' => $team,
        'member_name' => 'Before Window',
        'date_from' => '2026-01-10',
    ]);
    coachedMedal([
        'organization' => $organization,
        'session' => $session,
        'sport' => $sport,
        'team' => $team,
        'member_name' => 'After Window',
        'date_from' => '2026-03-10',
    ]);

    $players = $this->actingAs($user)
        ->get(route('coaches.achievements', $coach))
        ->assertOk()
        ->inertiaProps('coachAchievements.groups.0.players');

    expect($players)->toHaveCount(1)
        ->and($players[0]['member']['full_name'])->toBe('Inside Window')
        ->and($players[0]['member']['is_coach'])->toBeFalse();
});

test('coach achievements include individual medals via auto-resolved participation team', function () {
    $user = coachUser('coaches.view', 'tournaments.update');
    $organization = Organization::findOrFail($user->organization_id);
    $session = SportSession::factory()->create(['organization_id' => $organization->id]);
    $sport = Sport::factory()->create(['organization_id' => $organization->id]);
    $team = Team::factory()->create([
        'organization_id' => $organization->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
        'is_active' => true,
    ]);
    $coach = Coach::factory()->create(['organization_id' => $organization->id]);
    CoachAssignment::factory()->head()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'assigned_at' => '2026-01-01 00:00:00',
    ]);
    $tier = TournamentTier::firstOrCreate(
        ['code' => 'NATIONAL'],
        ['label_hi' => 'राष्ट्रीय', 'label_en' => 'National', 'weight' => 80],
    );
    $tournament = Tournament::factory()->create([
        'organization_id' => $organization->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
        'tier_id' => $tier->id,
        'date_from' => '2026-02-10',
    ]);
    $event = Event::factory()->forTournament($tournament)->create(['name' => 'Long Jump']);
    $member = Member::factory()->create([
        'organization_id' => $organization->id,
        'full_name' => 'Individual Medalist',
    ]);
    TeamMember::factory()->create([
        'team_id' => $team->id,
        'member_id' => $member->id,
        'session_id' => $session->id,
        'left_on' => null,
    ]);

    // The roster-validated team_id is submitted, but the stored value is
    // resolved from the member's active team membership by the controller.
    $this->actingAs($user)
        ->post(route('tournaments.events.participants.store', [$tournament, $event]), [
            'participants' => [
                ['member_id' => $member->id, 'team_id' => $team->id, 'medal_type' => 'GOLD'],
            ],
        ])
        ->assertRedirect(route('tournaments.events.show', [$tournament, $event]));

    $participation = Participation::where('event_id', $event->id)->where('member_id', $member->id)->first();
    expect($participation)->not->toBeNull()
        ->and($participation->team_id)->toBe($team->id);

    Coach::factory()->create([
        'organization_id' => $organization->id,
        'member_id' => $member->id,
    ]);

    $this->actingAs($user)
        ->get(route('coaches.achievements', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('coachAchievements.summary.GOLD', 1)
            ->where('coachAchievements.groups.0.players.0.member.full_name', 'Individual Medalist')
            ->where('coachAchievements.groups.0.players.0.member.is_coach', true)
            ->where('coachAchievements.groups.0.players.0.member.coach_id', fn ($val) => ! empty($val))
            ->etc()
        );
});

test('coach achievements exclude auto-resolved individual medals when assigned after the tournament date', function () {
    $user = coachUser('coaches.view', 'tournaments.update');
    $organization = Organization::findOrFail($user->organization_id);
    $session = SportSession::factory()->create(['organization_id' => $organization->id]);
    $sport = Sport::factory()->create(['organization_id' => $organization->id]);
    $team = Team::factory()->create([
        'organization_id' => $organization->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
        'is_active' => true,
    ]);
    $coach = Coach::factory()->create(['organization_id' => $organization->id]);
    CoachAssignment::factory()->head()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'assigned_at' => '2026-03-01 00:00:00',
    ]);
    $tier = TournamentTier::firstOrCreate(
        ['code' => 'NATIONAL'],
        ['label_hi' => 'राष्ट्रीय', 'label_en' => 'National', 'weight' => 80],
    );
    $tournament = Tournament::factory()->create([
        'organization_id' => $organization->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
        'tier_id' => $tier->id,
        'date_from' => '2026-02-10',
    ]);
    $event = Event::factory()->forTournament($tournament)->create(['name' => 'Long Jump']);
    $member = Member::factory()->create(['organization_id' => $organization->id]);
    TeamMember::factory()->create([
        'team_id' => $team->id,
        'member_id' => $member->id,
        'session_id' => $session->id,
        'left_on' => null,
    ]);

    $this->actingAs($user)
        ->post(route('tournaments.events.participants.store', [$tournament, $event]), [
            'participants' => [
                ['member_id' => $member->id, 'team_id' => $team->id, 'medal_type' => 'GOLD'],
            ],
        ])
        ->assertRedirect(route('tournaments.events.show', [$tournament, $event]));

    expect(Participation::where('event_id', $event->id)->where('member_id', $member->id)->value('team_id'))
        ->toBe($team->id);

    $this->actingAs($user)
        ->get(route('coaches.achievements', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('coachAchievements.summary.GOLD', 0)
            ->where('coachAchievements.summary.total_events', 0)
            ->etc()
        );
});

test('coach achievements tab includes team event medals with lineup players', function () {
    $user = coachUser('coaches.view');
    $organization = Organization::findOrFail($user->organization_id);
    $session = SportSession::factory()->create(['organization_id' => $organization->id]);
    $sport = Sport::factory()->create(['organization_id' => $organization->id]);
    $team = Team::factory()->create([
        'organization_id' => $organization->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
    ]);
    $coach = Coach::factory()->create(['organization_id' => $organization->id]);
    CoachAssignment::factory()->head()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'assigned_at' => '2026-01-01 00:00:00',
    ]);
    $firstLineup = Member::factory()->create([
        'organization_id' => $organization->id,
        'full_name' => 'Lineup Player A',
    ]);
    $secondLineup = Member::factory()->create([
        'organization_id' => $organization->id,
        'full_name' => 'Lineup Player B',
    ]);
    $achievement = coachedTeamMedal([
        'organization' => $organization,
        'session' => $session,
        'sport' => $sport,
        'team' => $team,
        'lineup_members' => [$firstLineup, $secondLineup],
        'event_name' => 'Volleyball Team',
        'medal_type' => 'GOLD',
    ]);

    expect($achievement->participation->member_id)->toBe($firstLineup->id);

    $this->actingAs($user)
        ->get(route('coaches.achievements', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('coaches/show')
            ->where('coachAchievements.summary.GOLD', 1)
            ->where('coachAchievements.summary.total_events', 1)
            ->where('coachAchievements.summary.medal_winning_players', 2)
            ->where('coachAchievements.groups.0.event.name', 'Volleyball Team')
            ->where('coachAchievements.groups.0.medal_counts.GOLD', 1)
            ->has('coachAchievements.groups.0.players', 2)
            ->where('coachAchievements.groups.0.players.0.member.id', $firstLineup->id)
            ->where('coachAchievements.groups.0.players.0.member.full_name', 'Lineup Player A')
            ->where('coachAchievements.groups.0.players.0.medal_type', 'GOLD')
            ->where('coachAchievements.groups.0.players.1.member.id', $secondLineup->id)
            ->where('coachAchievements.groups.0.players.1.member.full_name', 'Lineup Player B')
            ->etc()
        );
});

test('coach achievements exclude team event medals when assigned after the tournament date', function () {
    $user = coachUser('coaches.view');
    $organization = Organization::findOrFail($user->organization_id);
    $session = SportSession::factory()->create(['organization_id' => $organization->id]);
    $sport = Sport::factory()->create(['organization_id' => $organization->id]);
    $team = Team::factory()->create([
        'organization_id' => $organization->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
    ]);
    $coach = Coach::factory()->create(['organization_id' => $organization->id]);
    CoachAssignment::factory()->head()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'assigned_at' => '2026-03-01 00:00:00',
    ]);
    coachedTeamMedal([
        'organization' => $organization,
        'session' => $session,
        'sport' => $sport,
        'team' => $team,
        'event_name' => 'Volleyball Team',
        'date_from' => '2026-02-10',
        'medal_type' => 'GOLD',
    ]);

    $this->actingAs($user)
        ->get(route('coaches.achievements', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('coaches/show')
            ->where('coachAchievements.summary.GOLD', 0)
            ->where('coachAchievements.summary.total_events', 0)
            ->where('coachAchievements.summary.medal_winning_players', 0)
            ->where('coachAchievements.groups', [])
        );
});

test('coach promotions tab returns promotion rows and rank options', function () {
    $user = coachUser('coaches.view');
    $fromRank = coachRank('CONSTABLE', 1);
    $toRank = coachRank('HEAD_CONSTABLE', 2);
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'rank_master_id' => $fromRank->id,
    ]);
    CoachPromotion::factory()->create([
        'coach_id' => $coach->id,
        'organization_id' => $user->organization_id,
        'promotion_date' => '2026-02-01',
        'from_rank' => $fromRank->code,
        'to_rank' => $toRank->code,
        'cash_reward_amount' => '5000.00',
    ]);

    $this->actingAs($user)
        ->get(route('coaches.promotions', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('coaches/show')
            ->where('activeTab', 'promotions')
            ->where('coach.promotions.0.to_rank', $toRank->code)
            ->where('coach.promotions.0.cash_reward_amount', '5000.00')
            ->where('ranks.0.code', $fromRank->code)
        );
});

test('user with coach promotions permission can add promotion and reward from profile tab', function () {
    $user = coachUser('coaches.managePromotions', 'coaches.view');
    $fromRank = coachRank('CONSTABLE', 1);
    $toRank = coachRank('HEAD_CONSTABLE', 2);
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'rank_master_id' => $fromRank->id,
    ]);
    $achievement = coachedMedal([
        'organization' => Organization::findOrFail($user->organization_id),
        'team' => Team::factory()->create(['organization_id' => $user->organization_id]),
    ]);
    $teamId = $achievement->participation->team_id;
    $sessionId = $achievement->participation->session_id;
    CoachAssignment::factory()->head()->create([
        'coach_id' => $coach->id,
        'team_id' => $teamId,
        'session_id' => $sessionId,
    ]);

    $this->actingAs($user)
        ->post(route('coaches.promotions.store', $coach), [
            'promotion_date' => '2026-02-01',
            'from_rank' => $fromRank->code,
            'to_rank' => $toRank->code,
            'cash_reward_amount' => '5000.00',
            'cash_reward_date' => '2026-02-02',
            'cash_reward_reference' => 'ORDER-42',
            'reason' => 'Outstanding coaching performance.',
            'evidences' => [[
                'session_id' => $sessionId,
                'tournament_id' => $achievement->participation->event->tournament_id,
                'team_id' => $teamId,
            ]],
        ])
        ->assertRedirect(route('coaches.promotions', $coach));

    $this->assertDatabaseHas('coach_promotions', [
        'coach_id' => $coach->id,
        'to_rank' => $toRank->code,
        'cash_reward_reference' => 'ORDER-42',
    ]);
    $promotion = CoachPromotion::where('coach_id', $coach->id)->firstOrFail();
    $this->assertDatabaseHas('coach_promotion_evidence', [
        'coach_promotion_id' => $promotion->id,
        'session_id' => $sessionId,
        'event_id' => null,
        'team_id' => $teamId,
    ]);
    expect($coach->fresh()->rank_master_id)->toBe($toRank->id);
    expect(collect(app(AuditLogBuilder::class)->forCoach($coach))
        ->contains(fn (array $entry): bool => $entry['subject'] === 'Promotion + Reward'))
        ->toBeTrue();
    expect(collect(app(AuditLogBuilder::class)->forCoach($coach))
        ->contains(fn (array $entry): bool => $entry['subject'] === 'Reward event'))
        ->toBeTrue();
});

test('coach promotion can be reward only', function () {
    $user = coachUser('coaches.managePromotions');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $achievement = coachedMedal([
        'organization' => Organization::findOrFail($user->organization_id),
        'team' => Team::factory()->create(['organization_id' => $user->organization_id]),
    ]);
    $teamId = $achievement->participation->team_id;
    $sessionId = $achievement->participation->session_id;
    CoachAssignment::factory()->create([
        'coach_id' => $coach->id,
        'team_id' => $teamId,
        'session_id' => $sessionId,
    ]);

    $this->actingAs($user)
        ->post(route('coaches.promotions.store', $coach), [
            'cash_reward_amount' => '7500.00',
            'cash_reward_date' => '2026-03-01',
            'cash_reward_reference' => 'REWARD-1',
            'evidences' => [[
                'session_id' => $sessionId,
                'tournament_id' => $achievement->participation->event->tournament_id,
                'team_id' => $teamId,
            ]],
        ])
        ->assertRedirect(route('coaches.promotions', $coach));

    $this->assertDatabaseHas('coach_promotions', [
        'coach_id' => $coach->id,
        'to_rank' => null,
        'cash_reward_amount' => '7500.00',
        'cash_reward_reference' => 'REWARD-1',
    ]);
    $this->assertDatabaseHas('coach_promotion_evidence', [
        'session_id' => $sessionId,
        'tournament_id' => $achievement->participation->event->tournament_id,
        'event_id' => null,
        'team_id' => $teamId,
    ]);
});

test('coach reward evidence options exclude already rewarded tournaments', function () {
    $user = coachUser('coaches.view', 'coaches.managePromotions');
    $organization = Organization::findOrFail($user->organization_id);
    $session = SportSession::factory()->create(['organization_id' => $organization->id]);
    $sport = Sport::factory()->create(['organization_id' => $organization->id]);
    $team = Team::factory()->create([
        'organization_id' => $organization->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
    ]);
    $coach = Coach::factory()->create(['organization_id' => $organization->id]);
    CoachAssignment::factory()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
    ]);
    $achievement = coachedMedal([
        'organization' => $organization,
        'session' => $session,
        'sport' => $sport,
        'team' => $team,
    ]);
    $sameTournament = Tournament::withoutGlobalScopes()->findOrFail($achievement->participation->event->tournament_id);
    $secondEvent = Event::factory()
        ->forTournament($sameTournament)
        ->create(['name' => 'Second Event']);
    $sameTournamentAchievement = coachedMedal([
        'organization' => $organization,
        'session' => $session,
        'sport' => $sport,
        'team' => $team,
        'event' => $secondEvent,
    ]);
    $promotion = CoachPromotion::factory()->create([
        'organization_id' => $organization->id,
        'coach_id' => $coach->id,
        'cash_reward_amount' => '7500.00',
        'to_rank' => null,
    ]);
    CoachPromotionEvidence::factory()->create([
        'organization_id' => $organization->id,
        'coach_promotion_id' => $promotion->id,
        'session_id' => $session->id,
        'tournament_id' => $achievement->participation->event->tournament_id,
        'event_id' => null,
        'team_id' => $team->id,
        'achievement_id' => null,
    ]);

    $this->actingAs($user)
        ->get(route('coaches.promotions', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('coaches/show')
            ->where('rewardEvidenceOptions', [])
            ->where('coach.promotions.0.evidences.0.event_id', null)
        );

    $this->actingAs($user)
        ->post(route('coaches.promotions.store', $coach), [
            'cash_reward_amount' => '5000.00',
            'cash_reward_date' => '2026-04-01',
            'cash_reward_reference' => 'REWARD-2',
            'evidences' => [[
                'session_id' => $session->id,
                'tournament_id' => $sameTournamentAchievement->participation->event->tournament_id,
                'team_id' => $team->id,
            ]],
        ])
        ->assertInvalid(['evidences']);

    $this->assertDatabaseMissing('coach_promotion_evidence', [
        'event_id' => $sameTournamentAchievement->participation->event_id,
        'team_id' => $team->id,
    ]);
});

test('coach promotion requires rank or reward amount', function () {
    $user = coachUser('coaches.managePromotions');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->from(route('coaches.promotions', $coach))
        ->post(route('coaches.promotions.store', $coach), [
            'reason' => 'Empty record',
        ])
        ->assertRedirect(route('coaches.promotions', $coach))
        ->assertSessionHasErrors('to_rank');

    $this->assertDatabaseMissing('coach_promotions', [
        'coach_id' => $coach->id,
        'reason' => 'Empty record',
    ]);
});

test('user with coach promotions permission can update promotion from profile tab', function () {
    $user = coachUser('coaches.managePromotions');
    $fromRank = coachRank('CONSTABLE', 1);
    $toRank = coachRank('HEAD_CONSTABLE', 2);
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'rank_master_id' => $fromRank->id,
    ]);
    $promotion = CoachPromotion::factory()->create([
        'coach_id' => $coach->id,
        'organization_id' => $user->organization_id,
        'from_rank' => $fromRank->code,
        'to_rank' => $toRank->code,
        'cash_reward_amount' => '1000.00',
        'cash_reward_date' => '2026-01-01',
        'cash_reward_reference' => 'ORIG-REF',
    ]);

    $this->actingAs($user)
        ->patch(route('coaches.promotions.update', [$coach, $promotion]), [
            'from_rank' => $fromRank->code,
            'to_rank' => $toRank->code,
            'cash_reward_amount' => '2500.00',
            'cash_reward_date' => '2026-02-01',
            'cash_reward_reference' => 'UPDATED',
        ])
        ->assertRedirect(route('coaches.promotions', $coach));

    expect($promotion->fresh())
        ->cash_reward_amount->toBe('2500.00')
        ->cash_reward_reference->toBe('UPDATED');
});

test('user with coach promotions permission can remove promotion from profile tab', function () {
    $user = coachUser('coaches.managePromotions');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $promotion = CoachPromotion::factory()->create([
        'coach_id' => $coach->id,
        'organization_id' => $user->organization_id,
    ]);

    $this->actingAs($user)
        ->delete(route('coaches.promotions.destroy', [$coach, $promotion]))
        ->assertRedirect(route('coaches.promotions', $coach));

    $this->assertDatabaseMissing('coach_promotions', ['id' => $promotion->id]);
    $this->assertDatabaseHas('audit_logs', [
        'entity' => 'CoachPromotion',
        'action' => 'deleted',
    ]);
});

// ---------------------------------------------------------------------------
// edit
// ---------------------------------------------------------------------------

test('unauthenticated user is redirected from coaches edit', function () {
    $coach = Coach::factory()->create();
    $this->get(route('coaches.edit', $coach))->assertRedirect(route('login'));
});

test('user without coaches.update gets 403 on edit', function () {
    $user = coachUser();
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $this->actingAs($user)->get(route('coaches.edit', $coach))->assertForbidden();
});

test('user with coaches.update sees edit form', function () {
    $user = coachUser('coaches.update');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->get(route('coaches.edit', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('coaches/edit')
            ->has('coach')
        );
});

test('edit page formats date of birth as a date string without time or timezone', function () {
    $user = coachUser('coaches.update');
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'date_of_birth' => '1985-06-15',
    ]);

    $this->actingAs($user)
        ->get(route('coaches.edit', $coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('coaches/edit')
            ->where('coach.date_of_birth', '1985-06-15')
        );
});

// ---------------------------------------------------------------------------
// update
// ---------------------------------------------------------------------------

test('user without coaches.update gets 403 on update', function () {
    $user = coachUser();
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $this->actingAs($user)
        ->patch(route('coaches.update', $coach), ['full_name' => 'नया नाम'])
        ->assertForbidden();
});

test('update persists changed fields and redirects', function () {
    $user = coachUser('coaches.update');
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'full_name' => 'पुराना नाम',
    ]);

    $this->actingAs($user)
        ->patch(route('coaches.update', $coach), [
            'full_name' => 'नया नाम',
        ])
        ->assertRedirect(route('coaches.show', $coach));

    expect($coach->fresh())
        ->full_name->toBe('नया नाम')
        ->display_name->toBe('नया नाम');
});

test('update keeps the existing photo and ignores any submitted photo_path', function () {
    $user = coachUser('coaches.update');
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'photo_path' => 'coach-photos/1/photo.jpg',
    ]);

    $this->actingAs($user)
        ->patch(route('coaches.update', $coach), [
            'full_name' => 'नया नाम',
            'mobile' => '9876543210',
            'photo_path' => null,
        ])
        ->assertRedirect(route('coaches.show', $coach));

    expect($coach->fresh()->photo_path)->toBe('coach-photos/1/photo.jpg');
});

test('update ignores submitted member_id because coach members come from team assignments', function () {
    $user = coachUser('coaches.update');
    $member = Member::factory()->create([
        'organization_id' => $user->organization_id,
    ]);
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'member_id' => null,
        'full_name' => 'पुराना नाम',
    ]);

    $this->actingAs($user)
        ->patch(route('coaches.update', $coach), [
            'full_name' => 'नया नाम',
            'member_id' => $member->id,
        ])
        ->assertRedirect(route('coaches.show', $coach));

    expect($coach->fresh())
        ->full_name->toBe('नया नाम')
        ->member_id->toBeNull();
});

test('update forces a linked coach pno to stay in sync with its member', function () {
    $user = coachUser('coaches.update');
    $member = Member::factory()->create([
        'organization_id' => $user->organization_id,
        'pno' => 'MEMBER-PNO-1',
    ]);
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'member_id' => $member->id,
        'pno' => 'MEMBER-PNO-1',
    ]);

    $this->actingAs($user)
        ->patch(route('coaches.update', $coach), [
            'full_name' => $coach->full_name,
            'pno' => 'SPOOFED-PNO',
        ])
        ->assertRedirect(route('coaches.show', $coach));

    expect($coach->fresh()->pno)->toBe('MEMBER-PNO-1');
});

test('profile update keeps existing certifications and sports when tab data is omitted', function () {
    $user = coachUser('coaches.update');
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'full_name' => 'पुराना नाम',
    ]);
    $certification = CoachCertification::factory()->create(['coach_id' => $coach->id]);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $coachSport = CoachSport::factory()->create([
        'coach_id' => $coach->id,
        'sport_id' => $sport->id,
    ]);

    $this->actingAs($user)
        ->patch(route('coaches.update', $coach), ['full_name' => 'नया नाम'])
        ->assertRedirect(route('coaches.show', $coach));

    expect($coach->fresh()->full_name)->toBe('नया नाम');
    $this->assertDatabaseHas('coach_certifications', [
        'id' => $certification->id,
        'deleted_at' => null,
    ]);
    $this->assertDatabaseHas('coach_sport', ['id' => $coachSport->id]);
});

// ---------------------------------------------------------------------------
// destroy
// ---------------------------------------------------------------------------

test('user without coaches.delete gets 403 on destroy', function () {
    $user = coachUser();
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $this->actingAs($user)->delete(route('coaches.destroy', $coach))->assertForbidden();
});

test('destroy soft-deletes coach and redirects to index', function () {
    $user = coachUser('coaches.delete');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->delete(route('coaches.destroy', $coach))
        ->assertRedirect(route('coaches.index'));

    $this->assertSoftDeleted('coaches', ['id' => $coach->id]);
});

test('saves and shows the personal and service details of a coach', function () {
    $user = coachUser('coaches.view', 'coaches.create', 'coaches.update');
    coachRank('CONSTABLE', 1);
    $home = District::factory()->create();
    $details = [
        'full_name' => 'आशा सिंह',
        'full_name_en' => 'Asha Singh',
        'father_name' => 'राम सिंह',
        'pno' => 'PNO-200',
        'home_district_id' => $home->id,
        'other_home_district' => null,
        'joining_date' => '2006-07-01',
        'initial_rank' => 'CONSTABLE',
        'promotion_date' => '2018-01-15',
    ];

    $this->actingAs($user)
        ->post(route('coaches.store'), $details)
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    $coach = Coach::query()->where('pno', 'PNO-200')->firstOrFail();

    foreach (['coaches.show', 'coaches.edit', 'coaches.preview'] as $page) {
        $this->actingAs($user)
            ->get(route($page, $coach))
            ->assertOk()
            ->assertInertia(function ($inertia) use ($details, $home) {
                foreach ($details as $field => $value) {
                    $inertia->where("coach.{$field}", $value);
                }

                $inertia->where('coach.home_district', ['id' => $home->id, 'name' => $home->name, 'is_other' => false])
                    ->where('ranks.0.code', 'CONSTABLE');
            });
    }

    $this->actingAs($user)
        ->get(route('coaches.index', ['filter' => ['status_scope' => 'inactive']]))
        ->assertInertia(fn ($page) => $page
            ->where('coaches.data.0.father_name', 'राम सिंह')
            ->where('coaches.data.0.joining_date', '2006-07-01')
            ->where('coaches.data.0.promotion_date', '2018-01-15')
            ->where('coaches.data.0.resolved_home_district', $home->name));

    $this->actingAs($user)
        ->getJson(route('v1.coaches.preview', $coach))
        ->assertOk()
        ->assertJsonPath('father_name', 'राम सिंह')
        ->assertJsonPath('home_district.name', $home->name)
        ->assertJsonPath('joining_date', '2006-07-01')
        ->assertJsonPath('initial_rank', 'Constable');

    $this->actingAs($user)
        ->patch(route('coaches.update', $coach), [
            ...$details,
            'home_district_id' => '',
            'other_home_district' => 'Rohtak, Haryana',
        ])
        ->assertSessionHasNoErrors();

    $this->actingAs($user)
        ->get(route('coaches.show', $coach))
        ->assertInertia(fn ($page) => $page
            ->where('coach.home_district', ['id' => null, 'name' => 'Rohtak, Haryana', 'is_other' => true]));

    $changes = collect(app(AuditLogBuilder::class)->forCoach($coach))->flatMap(fn (array $entry): array => $entry['changes']);

    expect($changes->where('field', 'Home district')->pluck('old'))->toContain($home->name);
});

test('refuses two home districts for a coach', function () {
    $user = coachUser('coaches.create', 'coaches.update');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $both = [
        'full_name' => 'Asha Singh',
        'home_district_id' => District::factory()->create()->id,
        'other_home_district' => 'Rohtak',
    ];

    $this->actingAs($user)
        ->post(route('coaches.store'), $both)
        ->assertSessionHasErrors(['home_district_id', 'other_home_district']);
    $this->actingAs($user)
        ->patch(route('coaches.update', $coach), $both)
        ->assertSessionHasErrors(['home_district_id', 'other_home_district']);
});
