<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\AchievementBenefit;
use App\Models\District;
use App\Models\Event;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Participation;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\TeamMember;
use App\Models\Tournament;
use App\Models\TournamentTier;
use App\Models\Unit;
use App\Services\Reports\MedalsByMemberReport;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function memberOrg(): Organization
{
    return Organization::factory()->create();
}

/**
 * Create one achievement for the given member in the given org.
 */
function memberAchievement(
    Organization $org,
    Member $member,
    string $tierCode = 'NATIONAL',
    string $medalType = 'GOLD',
    ?SportSession $session = null,
): Achievement {
    $tier = TournamentTier::firstOrCreate(
        ['code' => $tierCode],
        ['label_hi' => $tierCode, 'label_en' => $tierCode, 'weight' => 80],
    );
    $session = $session ?? SportSession::factory()->create(['organization_id' => $org->id]);
    $sport = Sport::factory()->create(['organization_id' => $org->id]);
    $tournament = Tournament::factory()->create([
        'organization_id' => $org->id,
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

    return Achievement::factory()->create([
        'participation_id' => $participation->id,
        'medal_type' => $medalType,
    ]);
}

function teamMemberAchievement(
    Organization $org,
    string $tierCode = 'NATIONAL',
    string $medalType = 'GOLD',
): array {
    $tier = TournamentTier::firstOrCreate(
        ['code' => $tierCode],
        ['label_hi' => $tierCode, 'label_en' => $tierCode, 'weight' => 80],
    );
    $session = SportSession::factory()->create(['organization_id' => $org->id]);
    $sport = Sport::factory()->create(['organization_id' => $org->id]);
    $team = Team::factory()->create([
        'organization_id' => $org->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
    ]);
    $members = Member::factory()->count(2)->create(['organization_id' => $org->id]);

    foreach ($members as $member) {
        TeamMember::factory()->create([
            'team_id' => $team->id,
            'member_id' => $member->id,
            'session_id' => $session->id,
        ]);
    }

    $tournament = Tournament::factory()->create([
        'organization_id' => $org->id,
        'session_id' => $session->id,
        'tier_id' => $tier->id,
        'sport_id' => $sport->id,
    ]);
    $event = Event::factory()->create([
        'tournament_id' => $tournament->id,
        'sport_id' => $sport->id,
        'event_type' => 'team',
    ]);
    $achievements = [];
    foreach ($members as $m) {
        $participation = Participation::factory()->create([
            'member_id' => $m->id,
            'team_id' => $team->id,
            'event_id' => $event->id,
            'session_id' => $session->id,
        ]);
        $achievements[] = Achievement::factory()->create([
            'participation_id' => $participation->id,
            'medal_type' => $medalType,
        ]);
    }

    return compact('session', 'sport', 'team', 'members', 'achievements');
}

function memberNoFilters(): array
{
    return ['session_id' => null, 'sport_id' => null, 'unit_id' => null, 'tier_id' => null];
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

test('returns empty collection when no achievements exist', function (): void {
    $org = memberOrg();
    $report = app(MedalsByMemberReport::class);

    expect($report->run($org->id, memberNoFilters()))->toBeEmpty();
});

test('returns correct medal counts for a single member', function (): void {
    $org = memberOrg();
    $member = Member::factory()->create(['organization_id' => $org->id]);
    memberAchievement($org, $member, medalType: 'GOLD');
    memberAchievement($org, $member, medalType: 'GOLD');
    memberAchievement($org, $member, medalType: 'SILVER');

    $report = app(MedalsByMemberReport::class);
    $rows = $report->run($org->id, memberNoFilters());

    expect($rows)->toHaveCount(1);
    expect($rows[0]['GOLD'])->toBe(2);
    expect($rows[0]['SILVER'])->toBe(1);
    expect($rows[0]['BRONZE'])->toBe(0);
    expect($rows[0]['MERIT'])->toBe(0);
    expect($rows[0]['total'])->toBe(3);
    expect($rows[0]['member']['id'])->toBe($member->id);
});

test('credits team event medals to every lineup member', function (): void {
    $org = memberOrg();
    $setup = teamMemberAchievement($org, medalType: 'BRONZE');

    $report = app(MedalsByMemberReport::class);
    $rows = $report->run($org->id, memberNoFilters());

    expect($rows)->toHaveCount(2);
    expect($rows->pluck('member.id')->all())->toEqualCanonicalizing($setup['members']->pluck('id')->all());
    expect($rows->pluck('BRONZE')->all())->toEqual([1, 1]);
    expect($rows->pluck('total')->all())->toEqual([1, 1]);
});

test('unit filter applies to team event lineup members', function (): void {
    $org = memberOrg();
    $unit = Unit::factory()->create(['organization_id' => $org->id]);
    $setup = teamMemberAchievement($org, medalType: 'GOLD');
    $matchingMember = $setup['members']->first();
    $matchingMember->update(['current_unit_id' => $unit->id]);

    $report = app(MedalsByMemberReport::class);
    $rows = $report->run($org->id, ['unit_id' => $unit->id]);

    expect($rows)->toHaveCount(1);
    expect($rows[0]['member']['id'])->toBe($matchingMember->id);
    expect($rows[0]['GOLD'])->toBe(1);
});

test('limit truncates result to top-N', function (): void {
    $org = memberOrg();
    foreach (range(1, 5) as $_) {
        $m = Member::factory()->create(['organization_id' => $org->id]);
        memberAchievement($org, $m);
    }

    $report = app(MedalsByMemberReport::class);
    $rows = $report->run($org->id, memberNoFilters(), limit: 3);

    expect($rows)->toHaveCount(3);
});

test('orders by total desc then GOLD desc', function (): void {
    $org = memberOrg();
    $alpha = Member::factory()->create(['organization_id' => $org->id]);
    $beta = Member::factory()->create(['organization_id' => $org->id]);

    // beta: 1 GOLD, alpha: 1 BRONZE — same total but beta wins on GOLD
    memberAchievement($org, $beta, medalType: 'GOLD');
    memberAchievement($org, $alpha, medalType: 'BRONZE');

    $report = app(MedalsByMemberReport::class);
    $rows = $report->run($org->id, memberNoFilters());

    expect($rows[0]['member']['id'])->toBe($beta->id);
    expect($rows[1]['member']['id'])->toBe($alpha->id);
});

test('unit_id filter excludes members from other units', function (): void {
    $org = memberOrg();
    $unit = Unit::factory()->create(['organization_id' => $org->id]);
    $inUnit = Member::factory()->create(['organization_id' => $org->id, 'current_unit_id' => $unit->id]);
    $outUnit = Member::factory()->create(['organization_id' => $org->id, 'current_unit_id' => null]);

    memberAchievement($org, $inUnit);
    memberAchievement($org, $outUnit);

    $report = app(MedalsByMemberReport::class);
    $rows = $report->run($org->id, ['session_id' => null, 'sport_id' => null, 'unit_id' => $unit->id, 'tier_id' => null]);

    expect($rows)->toHaveCount(1);
    expect($rows[0]['member']['id'])->toBe($inUnit->id);
});

test('excludes achievements from other organisations', function (): void {
    $org = memberOrg();
    $otherOrg = memberOrg();
    $member = Member::factory()->create(['organization_id' => $otherOrg->id]);
    memberAchievement($otherOrg, $member);

    $report = app(MedalsByMemberReport::class);

    expect($report->run($org->id, memberNoFilters()))->toBeEmpty();
});

test('session_id filter scopes to correct session', function (): void {
    $org = memberOrg();
    $session = SportSession::factory()->create(['organization_id' => $org->id]);
    $memberA = Member::factory()->create(['organization_id' => $org->id]);
    $memberB = Member::factory()->create(['organization_id' => $org->id]);

    memberAchievement($org, $memberA, session: $session);
    // memberB's achievement is in a different session (factory creates a new one)
    memberAchievement($org, $memberB);

    $report = app(MedalsByMemberReport::class);
    $rows = $report->run($org->id, ['session_id' => $session->id, 'sport_id' => null, 'unit_id' => null, 'tier_id' => null]);

    expect($rows)->toHaveCount(1);
    expect($rows[0]['member']['id'])->toBe($memberA->id);
});

test('a medal with several benefits counts once', function (): void {
    $org = memberOrg();
    $achievement = memberAchievement($org, Member::factory()->create(['organization_id' => $org->id]));
    AchievementBenefit::factory()->count(2)->create(['benefitable_id' => $achievement->id]);

    expect(app(MedalsByMemberReport::class)->run($org->id, memberNoFilters())->first()['total'])->toBe(1);
});

test('all members are listed when no limit is given', function (): void {
    $org = memberOrg();
    [$first, $others] = Member::factory()->count(51)->create(['organization_id' => $org->id])->partition(fn (Member $member, int $index): bool => $index === 0);
    $participation = memberAchievement($org, $first->first())->participation;

    foreach ($others as $member) {
        Achievement::factory()->create([
            'participation_id' => Participation::factory()->create([
                'member_id' => $member->id,
                'event_id' => $participation->event_id,
                'session_id' => $participation->session_id,
            ])->id,
        ]);
    }

    expect(app(MedalsByMemberReport::class)->run($org->id, memberNoFilters()))->toHaveCount(51);
});

test('names the rank, posting, sports and teams of the medals', function (): void {
    $org = memberOrg();
    $setup = teamMemberAchievement($org);
    $district = District::factory()->create();
    $member = $setup['members']->first();
    $member->update(['rank' => 'Inspector', 'current_unit_id' => null, 'posting_district_id' => $district->id]);
    memberAchievement($org, $member);
    $sports = Sport::withoutGlobalScopes()->where('organization_id', $org->id)->pluck('name');

    $row = app(MedalsByMemberReport::class)->run($org->id, ['member_ids' => [$member->id]])->sole();

    expect($row['member'])->toMatchArray(['rank' => 'Inspector', 'posting' => $district->name])
        ->and($row['sports'])->toEqualCanonicalizing($sports->all())
        ->and($row['sports'])->toHaveCount(2)
        ->and($row['teams'])->toBe([$setup['team']->name])
        ->and($row['total'])->toBe(2);
});

test('the page filters by posting', function (): void {
    $user = rcUser('reports.view');
    $org = Organization::findOrFail($user->organization_id);
    $unit = Unit::factory()->create(['organization_id' => $org->id]);
    memberAchievement($org, Member::factory()->create(['organization_id' => $org->id, 'full_name' => 'In Unit', 'current_unit_id' => $unit->id]));
    memberAchievement($org, Member::factory()->create(['organization_id' => $org->id, 'current_unit_id' => null]));

    // An older address still has the unit instead of the posting.
    foreach (['posting' => "unit:{$unit->id}", 'unit_id' => $unit->id] as $filter => $value) {
        $this->actingAs($user)
            ->get(route('reports.show', ['key' => 'medals-by-member', $filter => $value]))
            ->assertInertia(fn ($page) => $page
                ->has('table.rows', 1)
                ->where('table.rows.0.cells.member', 'In Unit')
                ->where('table.rows.0.cells.posting', $unit->name));
    }
});
