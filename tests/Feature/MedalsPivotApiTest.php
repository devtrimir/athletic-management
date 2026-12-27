<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\Event;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Participation;
use App\Models\Permission;
use App\Models\Role;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\Tournament;
use App\Models\TournamentTier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use PhpOffice\PhpSpreadsheet\IOFactory;

uses(RefreshDatabase::class);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function medalsUser(string ...$permissions): User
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

function medalsSetup(User $user, string $tierCode = 'NATIONAL', string $medalType = 'GOLD'): array
{
    $tier = TournamentTier::firstOrCreate(
        ['code' => $tierCode],
        ['label_hi' => $tierCode, 'label_en' => $tierCode, 'weight' => 80],
    );
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id]);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);

    $tournament = Tournament::factory()->create([
        'organization_id' => $user->organization_id,
        'session_id' => $session->id,
        'tier_id' => $tier->id,
        'sport_id' => $sport->id,
    ]);
    $event = Event::factory()->create(['tournament_id' => $tournament->id, 'sport_id' => $sport->id]);
    $participation = Participation::factory()->create([
        'member_id' => $member->id,
        'event_id' => $event->id,
        'session_id' => $session->id,
    ]);
    $achievement = Achievement::factory()->create([
        'participation_id' => $participation->id,
        'medal_type' => $medalType,
    ]);

    return compact('tier', 'session', 'sport', 'tournament', 'event', 'member', 'participation', 'achievement');
}

/** A team result is stored as one row per player, each with the same medal. */
function addTeamMate(array $setup, Team $team, Member $member): void
{
    $participation = Participation::factory()->create([
        'member_id' => $member->id,
        'event_id' => $setup['event']->id,
        'session_id' => $setup['session']->id,
        'team_id' => $team->id,
    ]);

    Achievement::factory()->create([
        'participation_id' => $participation->id,
        'medal_type' => $setup['achievement']->medal_type,
    ]);
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

test('unauthenticated request to medals pivot returns 401', function () {
    $this->getJson(route('v1.reports.medals'))->assertUnauthorized();
});

test('user without reports.view gets 403 on medals pivot', function () {
    $user = medalsUser();

    $this->actingAs($user)->getJson(route('v1.reports.medals'))->assertForbidden();
});

test('medals pivot returns empty data when no achievements', function () {
    $user = medalsUser('reports.view');

    $response = $this->actingAs($user)->getJson(route('v1.reports.medals'))->assertOk();

    expect($response->json('data'))->toBeArray()->toBeEmpty();
    expect($response->json('filters.session_ids'))->toBe([])
        ->and($response->json('filters.sport_ids'))->toBe([])
        ->and($response->json('filters.unit_ids'))->toBe([])
        ->and($response->json('filters.tier_ids'))->toBe([]);
});

test('medals pivot returns correct tier row with GOLD count', function () {
    $user = medalsUser('reports.view');
    $setup = medalsSetup($user, 'NATIONAL', 'GOLD');

    $response = $this->actingAs($user)->getJson(route('v1.reports.medals'))->assertOk();

    $data = $response->json('data');
    expect($data)->toHaveCount(1);
    expect($data[0]['tier']['code'])->toBe('NATIONAL');
    expect($data[0]['GOLD'])->toBe(1);
    expect($data[0]['SILVER'])->toBe(0);
    expect($data[0]['BRONZE'])->toBe(0);
    expect($data[0]['MERIT'])->toBe(0);
});

test('medals pivot returns tier labels in selected user language', function () {
    $user = medalsUser('reports.view');
    $user->update(['locale' => 'en']);

    $setup = medalsSetup($user, 'NATIONAL', 'GOLD');
    $setup['tier']->update([
        'label_hi' => 'राष्ट्रीय',
        'label_en' => 'National',
    ]);

    $response = $this->actingAs($user)->getJson(route('v1.reports.medals'))->assertOk();

    expect($response->json('data.0.tier.label'))->toBe('National');
});

test('medals pivot athlete search matches pno', function () {
    $user = medalsUser('reports.view');
    $setup = medalsSetup($user, 'NATIONAL', 'GOLD');
    $setup['member']->update(['pno' => 'PNO-1001', 'full_name' => 'Amit Kumar']);

    $response = $this->actingAs($user)
        ->getJson(route('v1.reports.medals', ['member_name' => '1001']))
        ->assertOk();

    expect($response->json('data'))->toHaveCount(1);
    expect($response->json('data.0.tier.code'))->toBe('NATIONAL');
    expect($response->json('data.0.GOLD'))->toBe(1);
});

test('medals pivot session_id filter scopes correctly', function () {
    $user = medalsUser('reports.view');
    $setup = medalsSetup($user, 'NATIONAL', 'SILVER');

    // Achievement in a different session
    $otherSession = SportSession::factory()->create(['organization_id' => $user->organization_id]);
    $otherTier = TournamentTier::firstOrCreate(
        ['code' => 'STATE'],
        ['label_hi' => 'STATE', 'label_en' => 'State', 'weight' => 60],
    );
    $otherTournament = Tournament::factory()->create([
        'organization_id' => $user->organization_id,
        'session_id' => $otherSession->id,
        'tier_id' => $otherTier->id,
    ]);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $otherEvent = Event::factory()->create(['tournament_id' => $otherTournament->id, 'sport_id' => $sport->id]);
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    $otherPart = Participation::factory()->create([
        'member_id' => $member->id,
        'event_id' => $otherEvent->id,
        'session_id' => $otherSession->id,
    ]);
    Achievement::factory()->create(['participation_id' => $otherPart->id, 'medal_type' => 'GOLD']);

    // Filter to setup's session — should only see NATIONAL/SILVER, not STATE/GOLD
    $response = $this->actingAs($user)
        ->getJson(route('v1.reports.medals', ['session_id' => $setup['session']->id]))
        ->assertOk();

    $codes = collect($response->json('data'))->pluck('tier.code')->all();
    expect($codes)->toContain('NATIONAL');
    expect($codes)->not->toContain('STATE');
    expect($response->json('filters.session_ids'))->toBe([$setup['session']->id]);
});

test('medals pivot supports ui session_ids and year filters together', function () {
    $user = medalsUser('reports.view');
    $setup = medalsSetup($user, 'NATIONAL', 'SILVER');
    $setup['tournament']->update(['date_from' => '2026-02-01']);

    $otherSession = SportSession::factory()->create(['organization_id' => $user->organization_id]);
    $otherTier = TournamentTier::firstOrCreate(
        ['code' => 'STATE'],
        ['label_hi' => 'STATE', 'label_en' => 'State', 'weight' => 60],
    );
    $otherTournament = Tournament::factory()->create([
        'organization_id' => $user->organization_id,
        'session_id' => $otherSession->id,
        'tier_id' => $otherTier->id,
        'date_from' => '2025-02-01',
    ]);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $otherEvent = Event::factory()->create(['tournament_id' => $otherTournament->id, 'sport_id' => $sport->id]);
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    $otherPart = Participation::factory()->create([
        'member_id' => $member->id,
        'event_id' => $otherEvent->id,
        'session_id' => $otherSession->id,
    ]);
    Achievement::factory()->create(['participation_id' => $otherPart->id, 'medal_type' => 'GOLD']);

    $response = $this->actingAs($user)
        ->getJson(route('v1.reports.medals', [
            'session_ids' => [$setup['session']->id],
            'year_from' => 2026,
            'year_to' => 2026,
        ]))
        ->assertOk();

    $codes = collect($response->json('data'))->pluck('tier.code')->all();
    expect($codes)->toBe(['NATIONAL']);
    expect($response->json('filters.session_ids'))->toBe([$setup['session']->id]);
    expect($response->json('filters.year_from'))->toBe(2026);
    expect($response->json('filters.year_to'))->toBe(2026);
});

test('medals pivot supports combined multi-select filters', function () {
    $user = medalsUser('reports.view');
    $goldSetup = medalsSetup($user, 'NATIONAL', 'GOLD');
    $silverSetup = medalsSetup($user, 'STATE', 'SILVER');

    $response = $this->actingAs($user)
        ->getJson(route('v1.reports.medals', [
            'sport_ids' => [$goldSetup['sport']->id, $silverSetup['sport']->id],
            'event_ids' => [$silverSetup['event']->id],
            'medal_types' => ['SILVER'],
        ]))
        ->assertOk();

    $data = collect($response->json('data'))->keyBy('tier.code');

    expect($data)->toHaveKey('STATE')
        ->and($data)->not->toHaveKey('NATIONAL')
        ->and($data['STATE']['SILVER'])->toBe(1)
        ->and($response->json('filters.sport_ids'))->toBe([
            $goldSetup['sport']->id,
            $silverSetup['sport']->id,
        ])
        ->and($response->json('filters.event_ids'))->toBe([$silverSetup['event']->id])
        ->and($response->json('filters.medal_types'))->toBe(['SILVER']);
});

test('medals pivot excludes other org achievements', function () {
    $user = medalsUser('reports.view');

    // Another org's data
    $otherUser = medalsUser('reports.view');
    medalsSetup($otherUser, 'NATIONAL', 'GOLD');

    $response = $this->actingAs($user)->getJson(route('v1.reports.medals'))->assertOk();

    // Our org has no achievements
    expect($response->json('data'))->toBeEmpty();
});

test('pivot counts match seeded fixture ground truth', function () {
    $user = medalsUser('reports.view');
    $orgId = $user->organization_id;

    // Seed known fixture:
    // NATIONAL tier: 2 GOLD, 1 SILVER, 1 BRONZE, 0 MERIT
    // STATE tier:    0 GOLD, 0 SILVER, 0 BRONZE, 1 MERIT
    $national = TournamentTier::firstOrCreate(
        ['code' => 'NATIONAL'],
        ['label_hi' => 'राष्ट्रीय', 'label_en' => 'National', 'weight' => 80],
    );
    $state = TournamentTier::firstOrCreate(
        ['code' => 'STATE'],
        ['label_hi' => 'राज्य', 'label_en' => 'State', 'weight' => 60],
    );
    $session = SportSession::factory()->create(['organization_id' => $orgId]);
    $sport = Sport::factory()->create(['organization_id' => $orgId]);

    $makeTournament = fn ($tier) => Tournament::factory()->create([
        'organization_id' => $orgId,
        'session_id' => $session->id,
        'tier_id' => $tier->id,
        'sport_id' => $sport->id,
    ]);
    $makeAchievement = function (Tournament $tournament, string $medalType) use ($orgId, $sport) {
        $event = Event::factory()->create(['tournament_id' => $tournament->id, 'sport_id' => $sport->id]);
        $member = Member::factory()->create(['organization_id' => $orgId]);
        $part = Participation::factory()->create([
            'member_id' => $member->id,
            'event_id' => $event->id,
            'session_id' => $tournament->session_id,
        ]);
        Achievement::factory()->create(['participation_id' => $part->id, 'medal_type' => $medalType]);
    };

    $natTournament = $makeTournament($national);
    $makeAchievement($natTournament, 'GOLD');
    $makeAchievement($natTournament, 'GOLD');
    $makeAchievement($natTournament, 'SILVER');
    $makeAchievement($natTournament, 'BRONZE');

    $stateTournament = $makeTournament($state);
    $makeAchievement($stateTournament, 'MERIT');

    $response = $this->actingAs($user)->getJson(route('v1.reports.medals'))->assertOk();
    $data = collect($response->json('data'))->keyBy('tier.code');

    expect($data)->toHaveKey('NATIONAL')
        ->and($data['NATIONAL']['GOLD'])->toBe(2)
        ->and($data['NATIONAL']['SILVER'])->toBe(1)
        ->and($data['NATIONAL']['BRONZE'])->toBe(1)
        ->and($data['NATIONAL']['MERIT'])->toBe(0);

    expect($data)->toHaveKey('STATE')
        ->and($data['STATE']['GOLD'])->toBe(0)
        ->and($data['STATE']['SILVER'])->toBe(0)
        ->and($data['STATE']['BRONZE'])->toBe(0)
        ->and($data['STATE']['MERIT'])->toBe(1);
});

test('team medal tally groups team event medals by tier', function () {
    $user = medalsUser('reports.view');
    $setup = medalsSetup($user, 'NATIONAL', 'GOLD');
    $team = Team::factory()->create([
        'organization_id' => $user->organization_id,
        'sport_id' => $setup['sport']->id,
        'session_id' => $setup['session']->id,
        'name' => 'Lucknow Athletics',
    ]);

    $setup['event']->update(['event_type' => 'team']);
    $setup['participation']->update(['team_id' => $team->id]);

    $response = $this->actingAs($user)
        ->getJson(route('v1.reports.medals', ['group_by' => 'team']))
        ->assertOk();

    expect($response->json('group_by'))->toBe('team');
    expect($response->json('data'))->toHaveCount(1);
    expect($response->json('data.0.tier.code'))->toBe('NATIONAL');
    expect($response->json('data.0.GOLD'))->toBe(1);
    expect($response->json('data.0.SILVER'))->toBe(0);
    expect($response->json('data.0.display_only'))->toBe(0);
    expect($response->json('data.0'))->not->toHaveKey('event');
    expect($response->json('data.0'))->not->toHaveKey('teams');
    expect($response->json('data.0'))->not->toHaveKey('players');
});

test('team medal tally counts one team medal for a multi player lineup', function () {
    $user = medalsUser('reports.view');
    $setup = medalsSetup($user, 'NATIONAL', 'GOLD');
    $team = Team::factory()->create([
        'organization_id' => $user->organization_id,
        'sport_id' => $setup['sport']->id,
        'session_id' => $setup['session']->id,
        'name' => 'Cricket XI',
    ]);
    $secondMember = Member::factory()->create(['organization_id' => $user->organization_id]);

    $setup['event']->update(['event_type' => 'team']);
    $setup['participation']->update(['team_id' => $team->id]);
    addTeamMate($setup, $team, $secondMember);

    $response = $this->actingAs($user)
        ->getJson(route('v1.reports.medals', ['group_by' => 'team']))
        ->assertOk();

    expect($response->json('data'))->toHaveCount(1);
    expect($response->json('data.0.tier.code'))->toBe('NATIONAL');
    expect($response->json('data.0.GOLD'))->toBe(1);
    expect($response->json('data.0'))->not->toHaveKey('event');
    expect($response->json('data.0'))->not->toHaveKey('teams');
    expect($response->json('data.0'))->not->toHaveKey('players');
});

test('medal detail includes live medals when drilling into a session tier', function () {
    $user = medalsUser('reports.view');
    $tier = TournamentTier::firstOrCreate(
        ['code' => 'INTERNATIONAL'],
        ['label_hi' => 'International', 'label_en' => 'International', 'weight' => 100],
    );
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id]);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);

    $tournament = Tournament::factory()->create([
        'organization_id' => $user->organization_id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
        'tier_id' => $tier->id,
        'name' => 'International Tournament',
    ]);
    $event = Event::factory()->create(['tournament_id' => $tournament->id, 'sport_id' => $sport->id]);
    $participation = Participation::factory()->create([
        'member_id' => $member->id,
        'event_id' => $event->id,
        'session_id' => $session->id,
    ]);
    Achievement::factory()->create([
        'participation_id' => $participation->id,
        'medal_type' => 'GOLD',
    ]);

    $response = $this->actingAs($user)
        ->getJson(route('v1.reports.medals.detail', [
            'session_id' => $session->id,
            'tier_id' => $tier->id,
            'medal_type' => 'GOLD',
        ]))
        ->assertOk();

    expect($response->json('total'))->toBe(1);
    expect(collect($response->json('data'))->pluck('tournament.name')->all())
        ->toContain('International Tournament');
    expect($response->json('medal_counts.GOLD'))->toBe(1);
    expect($response->json('medal_total'))->toBe(1);
});

test('medal detail separates medal total from expanded team event player rows', function () {
    $user = medalsUser('reports.view');
    $setup = medalsSetup($user, 'NATIONAL', 'GOLD');
    $team = Team::factory()->create([
        'organization_id' => $user->organization_id,
        'sport_id' => $setup['sport']->id,
        'session_id' => $setup['session']->id,
    ]);
    $secondMember = Member::factory()->create(['organization_id' => $user->organization_id]);

    $setup['event']->update(['event_type' => 'team']);
    $setup['participation']->update(['team_id' => $team->id]);
    addTeamMate($setup, $team, $secondMember);

    $response = $this->actingAs($user)
        ->getJson(route('v1.reports.medals.detail'))
        ->assertOk();

    expect($response->json('total'))->toBe(2);
    expect($response->json('medal_total'))->toBe(1);
    expect($response->json('medal_counts.GOLD'))->toBe(1);
});

test('other tier medals are shown as display only and excluded from calculated medal counts', function () {
    $user = medalsUser('reports.view');
    medalsSetup($user, 'OTHER', 'GOLD');

    $tierResponse = $this->actingAs($user)
        ->getJson(route('v1.reports.medals'))
        ->assertOk();

    expect($tierResponse->json('data'))->toHaveCount(1);
    expect($tierResponse->json('data.0.tier.code'))->toBe('OTHER');
    expect($tierResponse->json('data.0.GOLD'))->toBe(0);
    expect($tierResponse->json('data.0.display_only'))->toBe(1);
});

test('team medal tally export returns tier rows scoped to team events', function () {
    $user = medalsUser('reports.view');
    $user->update(['locale' => 'en']);
    $setup = medalsSetup($user, 'NATIONAL', 'SILVER');
    $team = Team::factory()->create([
        'organization_id' => $user->organization_id,
        'sport_id' => $setup['sport']->id,
        'session_id' => $setup['session']->id,
        'name' => 'Kanpur Team',
    ]);

    $setup['event']->update(['event_type' => 'team']);
    $setup['participation']->update(['team_id' => $team->id]);

    // A medal of a single athlete, which is not in the team tally.
    medalsSetup($user, 'NATIONAL', 'GOLD');

    $file = $this->actingAs($user)
        ->get(route('reports.medals.export', ['group_by' => 'team']))
        ->assertOk()
        ->baseResponse
        ->getFile();
    $rows = IOFactory::load($file->getPathname())->getActiveSheet()->rangeToArray('A3:H6');

    expect($rows[0][0])->toStartWith('Grouping: Team events')
        ->and($rows[1])->toBe(['S. No.', 'Tier', 'Gold', 'Silver', 'Bronze', 'Merit', 'Calculated', 'Display only'])
        ->and($rows[2])->toEqual([1, 'NATIONAL', 0, 1, 0, 0, 1, 0])
        ->and($rows[3])->toEqual([null, 'Total', 0, 1, 0, 0, 1, 0]);
});
