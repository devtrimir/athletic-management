<?php

declare(strict_types=1);

use App\Models\Member;
use App\Models\Organization;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\TournamentTier;
use App\Models\Unit;
use App\Services\Reports\PlayerPerformanceReport;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Collection;

uses(RefreshDatabase::class);

function pprOrg(): Organization
{
    return Organization::factory()->create();
}

/** The athletes of the ranking, without the total. */
function pprRows(Organization $org, array $filters = []): Collection
{
    return app(PlayerPerformanceReport::class)->run($org->id, $filters)->reject(fn (array $row): bool => $row['is_total'] ?? false);
}

function pprNoFilters(): array
{
    return [
        'session_id' => null,
        'sport_id' => null,
        'unit_id' => null,
        'tier_id' => null,
        'member_name' => null,
        'pno' => null,
        'from_date' => null,
        'to_date' => null,
    ];
}

test('returns ranked rows with totals and medal counts', function (): void {
    $org = pprOrg();
    $setup = pprSeedParticipation($org, [
        'medal_type' => 'GOLD',
        'award_type' => 'BEST_PLAYER',
    ]);

    $rows = pprRows($org, pprNoFilters());

    expect($rows)->toHaveCount(1)
        ->and($rows[0])->toMatchArray([
            'rank' => 1,
            'participation_count' => 1,
            'achievement_count' => 1,
            'award_count' => 1,
            'GOLD' => 1,
            'SILVER' => 0,
            'BRONZE' => 0,
            'MERIT' => 0,
            'total_points' => 60,
        ])
        ->and($rows[0]['member']['id'])->toBe($setup['member']->id);
});

test('limit truncates the ranking', function (): void {
    $org = pprOrg();

    foreach (range(1, 4) as $index) {
        pprSeedParticipation($org, ['medal_type' => $index === 1 ? 'GOLD' : 'BRONZE']);
    }

    $rows = pprRows($org, ['limit' => 2]);

    expect($rows)->toHaveCount(2)
        ->and($rows[0]['rank'])->toBe(1)
        ->and($rows[1]['rank'])->toBe(2);
});

test('filters by session sport tier and unit', function (): void {
    $org = pprOrg();
    $unit = Unit::factory()->create(['organization_id' => $org->id]);
    $session = SportSession::factory()->create(['organization_id' => $org->id]);
    $sport = Sport::factory()->create(['organization_id' => $org->id]);
    $tier = TournamentTier::firstOrCreate(
        ['code' => 'STATE'],
        ['label_hi' => 'राज्य', 'label_en' => 'State', 'weight' => 60],
    );

    $matching = pprSeedParticipation($org, [
        'unit_id' => $unit->id,
        'session' => $session,
        'sport' => $sport,
        'tier' => $tier,
        'medal_type' => 'SILVER',
    ]);

    pprSeedParticipation($org, ['medal_type' => 'GOLD']);

    $rows = pprRows($org, [
        'session_id' => $session->id,
        'sport_id' => $sport->id,
        'unit_id' => $unit->id,
        'tier_id' => $tier->id,
    ]);

    expect($rows)->toHaveCount(1)
        ->and($rows[0]['member']['id'])->toBe($matching['member']->id)
        ->and($rows[0]['SILVER'])->toBe(1);
});

test('filters by member name pno and tournament date range', function (): void {
    $org = pprOrg();

    $member = Member::factory()->create([
        'organization_id' => $org->id,
        'full_name' => 'Amit Kumar',
        'pno' => 'PNO-101',
    ]);
    $session = SportSession::factory()->create(['organization_id' => $org->id]);
    $sport = Sport::factory()->create(['organization_id' => $org->id]);
    $tier = TournamentTier::firstOrCreate(
        ['code' => 'STATE'],
        ['label_hi' => 'राज्य', 'label_en' => 'State', 'weight' => 60],
    );

    $matching = pprSeedParticipation($org, [
        'member' => $member,
        'session' => $session,
        'sport' => $sport,
        'tier' => $tier,
        'medal_type' => 'MERIT',
    ]);
    $matching['tournament']->update([
        'date_from' => '2026-01-15',
    ]);

    $other = pprSeedParticipation($org, [
        'medal_type' => 'GOLD',
    ]);
    $other['tournament']->update([
        'date_from' => '2025-01-15',
    ]);

    $rows = pprRows($org, [
        ...pprNoFilters(),
        'member_name' => 'Amit',
        'pno' => '101',
        'from_date' => '2026-01-01',
        'to_date' => '2026-12-31',
    ]);

    expect($rows)->toHaveCount(1)
        ->and($rows[0]['member']['id'])->toBe($member->id)
        ->and($rows[0]['MERIT'])->toBe(1);
});

test('excludes participations from other organisations', function (): void {
    $org = pprOrg();
    $other = pprOrg();

    pprSeedParticipation($other, ['medal_type' => 'GOLD']);

    expect(pprRows($org, pprNoFilters()))
        ->toBeEmpty();
});

test('report controller serves the player performance report', function (): void {
    $user = rcUser('reports.view');
    $org = Organization::findOrFail($user->organization_id);
    pprSeedParticipation($org, ['medal_type' => 'GOLD']);

    $response = $this->actingAs($user)->get(route('reports.show', 'player-performance-ranking'));

    $response->assertSuccessful();
    $response->assertInertia(
        fn ($page) => $page
            ->component('reports/player-performance-ranking')
            ->where('report.key', 'player-performance-ranking')
            ->has('table.rows', 1)
            ->where('table.rows.0.cells.points', 60)
            ->where('table.totals.points', 60)
            ->where('table.pagination.per_page', 50)
            ->where('filters.group_by', 'overall')
    );
});

test('groups have the most points first, and each has its own positions, heading and ids', function (): void {
    app()->setLocale('en');
    $org = pprOrg();
    $judo = Sport::factory()->create(['organization_id' => $org->id, 'name' => 'Judo']);
    $boxing = Sport::factory()->create(['organization_id' => $org->id, 'name' => 'Boxing']);
    pprSeedParticipation($org, ['sport' => $judo, 'medal_type' => 'GOLD']);
    pprSeedParticipation($org, ['sport' => $judo, 'medal_type' => 'BRONZE']);
    // Seeded last, so without an order by points this group would come first.
    pprSeedParticipation($org, ['sport' => $boxing, 'medal_type' => 'BRONZE']);

    $rows = pprRows($org, ['group_by' => 'sport']);
    $judoPoints = $rows[0]['total_points'] + $rows[1]['total_points'];

    expect($rows->pluck('rank')->all())->toBe([1, 2, 1])
        ->and($rows->pluck('group')->all())->toBe(["sport={$judo->id}", "sport={$judo->id}", "sport={$boxing->id}"])
        ->and($rows[0]['section'])->toBe("Judo  ·  Points: {$judoPoints}  ·  Achievements: 2")
        ->and($rows[2]['section'])->toStartWith('Boxing  ·  Points: ');
});

test('a subgroup names both groups, and a missing one is named too', function (): void {
    app()->setLocale('en');
    $org = pprOrg();
    $setup = pprSeedParticipation($org);

    $rows = pprRows($org, ['group_by' => 'sport', 'subgroup_by' => 'unit']);

    expect($rows)->toHaveCount(1)
        ->and($rows[0]['section'])->toStartWith("{$setup['sport']->name}  ·  Unit: Not set  ·  ")
        ->and($rows[0]['group'])->toBe("sport={$setup['sport']->id}&unit=");
});

test('sessions keep the newest first', function (): void {
    $org = pprOrg();
    $old = pprSeedParticipation($org, ['medal_type' => 'GOLD']);
    $new = pprSeedParticipation($org, ['medal_type' => 'BRONZE']);

    expect(pprRows($org, ['group_by' => 'session'])->pluck('group')->all())
        ->toBe(["session={$new['session']->id}", "session={$old['session']->id}"]);
});

test('the overall ranking keeps the position among all athletes, also for the limit', function (): void {
    $org = pprOrg();
    $judo = Sport::factory()->create(['organization_id' => $org->id]);
    $boxing = Sport::factory()->create(['organization_id' => $org->id]);
    pprSeedParticipation($org, ['sport' => $judo, 'medal_type' => 'GOLD']);
    pprSeedParticipation($org, ['sport' => $judo, 'medal_type' => 'SILVER']);
    pprSeedParticipation($org, ['sport' => $boxing, 'medal_type' => 'BRONZE']);
    $filters = ['group_by' => 'sport', 'ranking_scope' => 'overall'];

    expect(pprRows($org, $filters)->pluck('rank')->all())->toBe([1, 2, 3])
        ->and(pprRows($org, [...$filters, 'limit' => 2])->pluck('rank')->all())->toBe([1, 2])
        // Within the groups, the limit is that of each group.
        ->and(pprRows($org, ['group_by' => 'sport', 'limit' => 1])->pluck('rank')->all())->toBe([1, 1]);
});

test('the total counts the listed athletes and leaves out the medals', function (): void {
    $org = pprOrg();
    pprSeedParticipation($org, ['medal_type' => 'GOLD', 'award_type' => 'BEST_PLAYER']);
    pprSeedParticipation($org, ['medal_type' => 'BRONZE']);

    $total = app(PlayerPerformanceReport::class)->run($org->id, ['limit' => 1])->last();

    expect($total)->toMatchArray(['is_total' => true, 'participation_count' => 1, 'award_count' => 1, 'total_points' => 60])
        ->and($total)->not->toHaveKey('GOLD')
        ->and(app(PlayerPerformanceReport::class)->run(pprOrg()->id, []))->toBeEmpty();
});

test('the name filter also finds the PNO', function (): void {
    $org = pprOrg();
    $member = Member::factory()->create(['organization_id' => $org->id, 'full_name' => 'Asha Verma', 'pno' => '912345678']);
    pprSeedParticipation($org, ['member' => $member]);
    pprSeedParticipation($org, ['member' => Member::factory()->create(['organization_id' => $org->id, 'full_name' => 'Ravi Yadav', 'pno' => '900000001'])]);

    expect(pprRows($org, [...pprNoFilters(), 'member_name' => '12345'])->pluck('member.full_name')->all())->toBe(['Asha Verma'])
        ->and(pprRows($org, [...pprNoFilters(), 'member_name' => 'asha'])->pluck('member.full_name')->all())->toBe(['Asha Verma']);
});
