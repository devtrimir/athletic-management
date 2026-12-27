<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\Competition;
use App\Models\District;
use App\Models\Event;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Participation;
use App\Models\ParticipationAward;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Tournament;
use App\Models\TournamentTier;
use App\Models\Unit;
use App\Services\Performance\PlayerPointsService;
use Database\Seeders\PointSchemeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

function ppOrg(): Organization
{
    return Organization::factory()->create();
}

/**
 * @return array{
 *     member: Member,
 *     participation: Participation,
 *     achievement: Achievement|null,
 *     tournament: Tournament,
 *     session: SportSession,
 *     sport: Sport
 * }
 */
function ppSetupParticipation(
    Organization $org,
    array $overrides = [],
): array {
    $unitId = $overrides['unit_id'] ?? null;
    $member = $overrides['member']
        ?? Member::factory()->create([
            'organization_id' => $org->id,
            'current_unit_id' => $unitId,
        ]);
    $session = $overrides['session']
        ?? SportSession::factory()->create(['organization_id' => $org->id]);
    $sport = $overrides['sport']
        ?? Sport::factory()->create(['organization_id' => $org->id]);
    $tier = $overrides['tier']
        ?? TournamentTier::firstOrCreate(
            ['code' => 'NATIONAL'],
            ['label_hi' => 'राष्ट्रीय', 'label_en' => 'National', 'weight' => 80],
        );
    // Classify under National Games so results score from the seeded Version 1.
    (new PointSchemeSeeder)->run();
    $competition = Competition::withoutGlobalScopes()->where('organization_id', $org->id)->where('name_en', 'National Games')->first();
    $tournament = Tournament::factory()->create([
        'competition_id' => $competition->id,
        'date_from' => '2026-03-01',
        'organization_id' => $org->id,
        'session_id' => $session->id,
        'tier_id' => $tier->id,
        'sport_id' => $sport->id,
    ]);
    $event = Event::factory()->create([
        'tournament_id' => $tournament->id,
        'sport_id' => $sport->id,
    ]);
    $participation = Participation::factory()->create([
        'member_id' => $member->id,
        'event_id' => $event->id,
        'session_id' => $session->id,
    ]);

    $achievement = null;

    if (($overrides['with_achievement'] ?? true) === true) {
        $achievement = Achievement::factory()->create([
            'participation_id' => $participation->id,
            'medal_type' => $overrides['medal_type'] ?? 'GOLD',
            'position' => $overrides['position'] ?? 1,
        ]);
    }

    return compact(
        'member',
        'participation',
        'achievement',
        'tournament',
        'session',
        'sport',
    );
}

test('returns empty structures when no participations exist', function (): void {
    $result = app(PlayerPointsService::class)->run(ppOrg()->id);

    expect($result['rows'])->toBeEmpty()
        ->and($result['by_session'])->toBeEmpty()
        ->and($result['by_sport'])->toBeEmpty()
        ->and($result['by_tier'])->toBeEmpty()
        ->and($result['totals']['points'])->toBe(0)
        ->and($result['totals']['participation_count'])->toBe(0)
        ->and($result['totals']['achievement_count'])->toBe(0)
        ->and($result['totals']['award_count'])->toBe(0)
        ->and(app(PlayerPointsService::class)->ranking(ppOrg()->id))->toBeEmpty();
});

test('calculates line item points and member summaries from achievements and awards', function (): void {
    $org = ppOrg();
    $setup = ppSetupParticipation($org, ['medal_type' => 'GOLD']);
    ParticipationAward::factory()
        ->forParticipation($setup['participation'])
        ->create([
            'organization_id' => $org->id,
            'award_type' => 'BEST_PLAYER',
            'title' => 'Best Player',
            'points_override' => null,
        ]);

    $result = app(PlayerPointsService::class)->run($org->id);

    expect($result['rows'])->toHaveCount(1);
    // National gold on Version 1; special awards are listed but not scored.
    expect($result['rows'][0]['scoring'])->toMatchArray(['total_points' => 60, 'result' => 'GOLD', 'version' => 1])
        ->and($result['rows'][0]['scoring']['game_level'])->not->toBeNull();

    $ranking = app(PlayerPointsService::class)->ranking($org->id);

    expect($ranking)->toHaveCount(1)
        ->and($ranking[0])->toMatchArray([
            'total_points' => 60,
            'participation_count' => 1,
            'achievement_count' => 1,
            'award_count' => 1,
            'GOLD' => 1,
            'SILVER' => 0,
            'BRONZE' => 0,
            'MERIT' => 0,
        ]);
});

test('a merit medal scores as participation and awards add no points', function (): void {
    $org = ppOrg();
    $setup = ppSetupParticipation($org, ['medal_type' => 'MERIT']);
    ParticipationAward::factory()
        ->forParticipation($setup['participation'])
        ->create([
            'organization_id' => $org->id,
            'award_type' => 'MAN_OF_THE_MATCH',
            'title' => 'Man of the Match',
            'points_override' => 11,
        ]);

    $result = app(PlayerPointsService::class)->run($org->id);

    expect($result['rows'][0]['scoring']['result'])->toBe('PARTICIPATION')
        ->and($result['rows'][0]['scoring']['total_points'])->toBe(30)
        ->and($result['totals']['award_count'])->toBe(1);
});

test('filters by unit and session and excludes other organisations', function (): void {
    $org = ppOrg();
    $otherOrg = ppOrg();
    $unit = Unit::factory()->create(['organization_id' => $org->id]);
    $session = SportSession::factory()->create(['organization_id' => $org->id]);

    ppSetupParticipation($org, [
        'unit_id' => $unit->id,
        'session' => $session,
        'medal_type' => 'SILVER',
    ]);
    ppSetupParticipation($org, [
        'unit_id' => null,
        'medal_type' => 'GOLD',
    ]);
    ppSetupParticipation($otherOrg, ['medal_type' => 'GOLD']);

    $filters = ['unit_id' => $unit->id, 'session_id' => $session->id];
    $result = app(PlayerPointsService::class)->run($org->id, $filters);
    $ranking = app(PlayerPointsService::class)->ranking($org->id, $filters);

    expect($result['rows'])->toHaveCount(1)
        ->and($result['totals']['points'])->toBe(50)
        ->and($ranking)->toHaveCount(1)
        ->and($ranking[0]['SILVER'])->toBe(1);
});

test('member summaries are ordered by points then medal strength', function (): void {
    $org = ppOrg();

    $memberA = Member::factory()->create(['organization_id' => $org->id]);
    $memberB = Member::factory()->create(['organization_id' => $org->id]);

    ppSetupParticipation($org, ['member' => $memberA, 'medal_type' => 'BRONZE']);
    ppSetupParticipation($org, ['member' => $memberB, 'medal_type' => 'GOLD']);

    expect(app(PlayerPointsService::class)->ranking($org->id)->pluck('member.id')->all())->toBe([$memberB->id, $memberA->id]);
});

test('several awards for one result do not count its points and medal again', function (): void {
    $org = ppOrg();
    $first = ppSetupParticipation($org, ['medal_type' => 'GOLD']);
    ppSetupParticipation($org, ['member' => $first['member'], 'medal_type' => 'SILVER']);
    ParticipationAward::factory()->count(2)->forParticipation($first['participation'])->create(['organization_id' => $org->id]);

    expect(app(PlayerPointsService::class)->ranking($org->id)->all())->toHaveCount(1)
        ->and(app(PlayerPointsService::class)->ranking($org->id)[0])
        ->toMatchArray(['total_points' => 110, 'participation_count' => 2, 'award_count' => 2, 'GOLD' => 1, 'SILVER' => 1]);
});

test('an athlete has one row in each group, and the district of the unit when none is set', function (): void {
    $org = ppOrg();
    $unit = Unit::factory()->create(['organization_id' => $org->id, 'district_id' => District::factory()]);
    $member = Member::factory()->create(['organization_id' => $org->id, 'current_unit_id' => $unit->id, 'posting_district_id' => null]);
    $gold = ppSetupParticipation($org, ['member' => $member, 'medal_type' => 'GOLD']);
    $silver = ppSetupParticipation($org, ['member' => $member, 'medal_type' => 'SILVER']);

    $ranking = app(PlayerPointsService::class)->ranking($org->id, [], ['sport', 'district']);

    expect($ranking->pluck('groups')->all())->toBe([
        ['sport' => $gold['sport']->id, 'district' => $unit->district_id],
        ['sport' => $silver['sport']->id, 'district' => $unit->district_id],
    ])->and($ranking->pluck('total_points')->all())->toBe([60, 50])
        ->and($ranking[0]['member']['district']['id'])->toBe($unit->district_id);
});
