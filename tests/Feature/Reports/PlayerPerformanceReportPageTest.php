<?php

declare(strict_types=1);

use App\Exports\ReportExport;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Sport;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Maatwebsite\Excel\Facades\Excel;

uses(RefreshDatabase::class);

test('player performance report detail returns member performance payload', function (): void {
    $user = rcUser('reports.view');
    $org = Organization::findOrFail($user->organization_id);
    $setup = pprSeedParticipation($org, [
        'medal_type' => 'GOLD',
        'award_type' => 'BEST_PLAYER',
    ]);
    $setup['tournament']->update([
        'date_from' => '2026-01-15',
    ]);

    $response = $this->actingAs($user)->get(
        route('reports.member-performance-detail', [
            'key' => 'player-performance-ranking',
            'member' => $setup['member']->id,
            'from_date' => '2020-01-01',
            'to_date' => '2030-12-31',
        ]),
    );

    $response->assertSuccessful()->assertJsonPath('member.id', $setup['member']->id);
    $response->assertJsonPath('performance.summary.overall_points', 60);
    $response->assertJsonCount(1, 'performance.ledger');
});

test('player performance report detail is limited to the signed in organisation', function (): void {
    $user = rcUser('reports.view');
    $otherOrganization = Organization::factory()->create();
    $otherMember = Member::factory()->create([
        'organization_id' => $otherOrganization->id,
    ]);

    $this->actingAs($user)->get(
        route('reports.member-performance-detail', [
            'key' => 'player-performance-ranking',
            'member' => $otherMember->id,
        ]),
    )->assertNotFound();
});

test('player performance report detail rejects other report keys', function (): void {
    $user = rcUser('reports.view');
    $org = Organization::findOrFail($user->organization_id);
    $setup = pprSeedParticipation($org);

    $this->actingAs($user)->get(
        route('reports.member-performance-detail', [
            'key' => 'medal-tally',
            'member' => $setup['member']->id,
        ]),
    )->assertNotFound();
});

test('player performance drilldown returns scoped rows', function (): void {
    $user = rcUser('reports.view');
    $org = Organization::findOrFail($user->organization_id);
    $setup = pprSeedParticipation($org, [
        'medal_type' => 'GOLD',
        'award_type' => 'BEST_PLAYER',
    ]);

    $response = $this->actingAs($user)->get(
        route('reports.player-performance-drilldown', [
            'key' => 'player-performance-ranking',
            'scope' => ['member' => $setup['member']->id],
            'member_id' => $setup['member']->id,
            'metric' => 'GOLD',
        ]),
    );

    $response->assertSuccessful()
        ->assertJsonPath('summary.count', 1)
        ->assertJsonPath('rows.0.member.id', $setup['member']->id)
        ->assertJsonPath('rows.0.achievement.medal_type', 'GOLD');
});

test('player performance drilldown of a subgroup leaves out the other groups', function (): void {
    $user = rcUser('reports.view');
    $org = Organization::findOrFail($user->organization_id);
    $first = pprSeedParticipation($org);
    $second = pprSeedParticipation($org, ['member' => $first['member'], 'sport' => $first['sport']]);

    $drilldown = fn (array $scope) => $this->actingAs($user)->getJson(
        route('reports.player-performance-drilldown', [
            'key' => 'player-performance-ranking',
            'scope' => $scope,
            'metric' => 'all',
        ]),
    );

    $drilldown(['sport' => $first['sport']->id])->assertJsonPath('summary.count', 2);
    $drilldown(['session' => $first['session']->id, 'sport' => $first['sport']->id])
        ->assertJsonPath('summary.count', 1)
        ->assertJsonPath('rows.0.participation_id', $first['participation']->id);
    // An empty id stands for the results without a unit, not for all of them.
    $drilldown(['session' => $second['session']->id, 'unit' => ''])->assertJsonPath('summary.count', 1);
    $drilldown(['unknown' => 1])->assertJsonValidationErrors(['scope']);
});

test('the page shows part of the rows, and the print and Excel show all of them', function (): void {
    Excel::fake();
    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);
    $org = Organization::findOrFail($user->organization_id);
    $sport = Sport::factory()->create(['organization_id' => $org->id, 'name' => 'Judo']);
    $other = Sport::factory()->create(['organization_id' => $org->id, 'name' => 'Boxing']);

    foreach (range(1, 11) as $index) {
        pprSeedParticipation($org, ['sport' => $sport]);
    }

    pprSeedParticipation($org, ['sport' => $other]);
    $query = [
        'key' => 'player-performance-ranking',
        'group_by' => 'sport',
        'sport_ids' => [$sport->id, $other->id],
        'columns' => ['position', 'points'],
    ];

    // The second page goes on with the numbers and the heading of the first one.
    $this->actingAs($user)
        ->get(route('reports.show', [...$query, 'per_page' => 10, 'page' => 2]))
        ->assertInertia(fn ($page) => $page
            ->has('table.rows', 2)
            ->where('table.rows.0.number', 11)
            ->where('table.rows.0.group', "sport={$sport->id}")
            ->where('table.rows.1.number', 1)
            ->where('table.rows.1.group', "sport={$other->id}")
            ->where('table.pagination.total', 12));

    $this->actingAs($user)
        ->get(route('reports.print', [...$query, 'ranking_scope' => 'overall', 'limit' => 100]))
        ->assertInertia(fn ($page) => $page
            ->has('table.rows', 12)
            ->where('chosenColumns', ['position', 'member', 'points'])
            ->where('filterLines', ['Sport: Judo, Boxing', 'Ranking: Overall', 'Top: 100']));

    $this->actingAs($user)->get(route('reports.export', [...$query, 'format' => 'xlsx']))->assertOk();
    Excel::assertDownloaded(
        'player-performance-ranking-'.now()->format('Y-m-d').'.xlsx',
        function (ReportExport $export): bool {
            $rows = $export->collection();

            // Two headings, twelve athletes and the total.
            return $export->headings() !== []
                && $rows->count() === 15
                && str_starts_with($rows[0][0], 'Judo')
                && str_starts_with($rows[12][0], 'Boxing');
        },
    );
});

test('ranking tiers are named in the language of the user', function (string $locale, string $label): void {
    $user = rcUser('reports.view');
    $user->update(['locale' => $locale]);
    $setup = pprSeedParticipation(Organization::findOrFail($user->organization_id));
    $setup['tier']->update(['label_hi' => 'राष्ट्रीय', 'label_en' => 'National']);

    $this->actingAs($user)
        ->get(route('reports.show', ['key' => 'player-performance-ranking', 'group_by' => 'tier']))
        ->assertInertia(fn ($page) => $page->where('table.rows.0.section', fn (string $section): bool => str_starts_with($section, $label)));
})->with([['hi', 'राष्ट्रीय'], ['en', 'National']]);
