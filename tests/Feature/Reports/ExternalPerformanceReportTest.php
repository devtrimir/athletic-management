<?php

declare(strict_types=1);

use App\Models\ExternalCoach;
use App\Models\ExternalCoachingAssignment;
use App\Models\ExternalCoachPerformanceUpdate;
use App\Models\Member;
use App\Models\Organization;
use App\Services\Reports\ExternalPerformanceReport;
use App\Support\Reports\ReportTable;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

/** @param  array<string, int|null>  $scores  Score by day. */
function scored(ExternalCoachingAssignment $assignment, array $scores, array $details = []): void
{
    foreach ($scores as $day => $score) {
        ExternalCoachPerformanceUpdate::factory()->create([
            'organization_id' => $assignment->organization_id,
            'external_coaching_assignment_id' => $assignment->id,
            'member_id' => $assignment->member_id,
            'external_coach_id' => $assignment->external_coach_id,
            'sport_id' => $assignment->sport_id,
            'update_date' => $day,
            'performance_score' => $score,
            'performance_level' => 'stable',
            'review_status' => 'accepted',
            ...$details,
        ]);
    }
}

function performanceTable(Organization $org, array $filters = []): ReportTable
{
    return ReportTable::build(app(ExternalPerformanceReport::class), $org->id, $filters);
}

/** @return list<array<string, mixed>> */
function performanceCells(Organization $org, array $filters = []): array
{
    return array_column(performanceTable($org, $filters)->rows, 'cells');
}

test('the first and the latest score are compared by date, not by the order they were sent', function (): void {
    $org = Organization::factory()->create();
    $assignment = coachingAssignment($org);
    scored($assignment, ['2026-03-20' => 8], ['performance_level' => 'excellent']);
    scored($assignment, ['2026-03-01' => 5, '2026-03-10' => 4]);

    expect(performanceCells($org))->toHaveCount(1)
        ->and(performanceCells($org)[0])->toMatchArray([
            'name' => 'Amit', 'sport' => 'Judo', 'coaches' => 'Coach A',
            'first_date' => '01/03/2026', 'first_score' => 5,
            'latest_date' => '20/03/2026', 'latest_score' => 8,
            'change' => 3, 'average' => 5.7, 'scores' => 3, 'latest_level' => __('excellent'), 'not_accepted' => 0,
        ]);
});

test('one score is no change', function (): void {
    $org = Organization::factory()->create();
    scored(coachingAssignment($org), ['2026-03-01' => 5]);

    expect(performanceCells($org)[0])->toMatchArray(['first_score' => 5, 'latest_score' => 5, 'change' => null, 'scores' => 1]);
});

test('each sport of an athlete has its own row, and its coaches are put together', function (): void {
    $org = Organization::factory()->create();
    scored(coachingAssignment($org, coach: 'Coach A'), ['2026-03-01' => 6]);
    scored(coachingAssignment($org, coach: 'Coach B'), ['2026-03-02' => 4]);
    scored(coachingAssignment($org, coach: 'Coach B', sport: 'Karate'), ['2026-03-01' => 3, '2026-03-02' => 9]);

    $rows = performanceCells($org);

    expect($rows)->toHaveCount(2)
        ->and($rows[0])->toMatchArray(['sport' => 'Judo', 'coaches' => 'Coach A, Coach B', 'change' => -2])
        ->and($rows[1])->toMatchArray(['sport' => 'Karate', 'coaches' => 'Coach B', 'change' => 6]);
});

test('the largest drop comes first and athletes with one score last', function (): void {
    $org = Organization::factory()->create();
    scored(coachingAssignment($org, 'Once'), ['2026-03-01' => 1]);
    scored(coachingAssignment($org, 'Better'), ['2026-03-01' => 1, '2026-03-02' => 2]);
    scored(coachingAssignment($org, 'Same'), ['2026-03-01' => 5, '2026-03-02' => 5]);
    scored(coachingAssignment($org, 'Worse'), ['2026-03-01' => 9, '2026-03-02' => 2]);

    expect(array_column(performanceCells($org), 'name'))->toBe(['Worse', 'Same', 'Better', 'Once']);
});

test('rejected, deleted and empty scores do not count, and those not accepted yet do', function (): void {
    $org = Organization::factory()->create();
    $assignment = coachingAssignment($org);
    scored($assignment, ['2026-03-01' => 1], ['review_status' => 'rejected']);
    scored($assignment, ['2026-03-02' => 1], ['deleted_at' => now()]);
    scored($assignment, ['2026-03-03' => null]);
    scored($assignment, ['2026-03-04' => 6], ['review_status' => 'locked']);
    scored($assignment, ['2026-03-05' => 7], ['review_status' => 'pending']);
    scored($assignment, ['2026-03-06' => 8], ['review_status' => 'needs_correction']);
    scored($assignment, ['2026-03-07' => 9], ['review_status' => 'corrected']);

    expect(performanceCells($org)[0])->toMatchArray([
        'first_score' => 6, 'latest_score' => 9, 'scores' => 4, 'not_accepted' => 2,
    ]);
});

test('the filters limit the scores', function (): void {
    $org = Organization::factory()->create();
    scored(coachingAssignment($org, 'Amit', 'Coach A'), ['2026-03-01' => 5, '2026-03-02' => 6, '2026-03-03' => 7]);
    $karate = coachingAssignment($org, 'Bina', 'Coach B', sport: 'Karate');
    scored($karate, ['2026-03-01' => 5, '2026-03-02' => 6]);
    $scores = fn (array $filters): int => array_sum(array_column(performanceCells($org, $filters), 'scores'));

    expect($scores(['sport_id' => $karate->sport_id]))->toBe(2)
        ->and($scores(['external_coach_id' => $karate->external_coach_id]))->toBe(2)
        ->and($scores(['member_name' => 'Amit']))->toBe(3)
        ->and($scores(['pno' => 'PNO-Bina']))->toBe(2)
        // The first and the last day are included.
        ->and($scores(['from_date' => '2026-03-02']))->toBe(3)
        ->and($scores(['to_date' => '2026-03-02']))->toBe(4);
});

test('a deleted coach stays, a deleted athlete and another organisation are left out', function (): void {
    $org = Organization::factory()->create();
    scored(coachingAssignment(Organization::factory()->create(), 'Other'), ['2026-03-01' => 5]);
    $kept = coachingAssignment($org, 'Amit');
    $gone = coachingAssignment($org, 'Bina');
    scored($kept, ['2026-03-01' => 5]);
    scored($gone, ['2026-03-01' => 5]);
    ExternalCoach::query()->findOrFail($kept->external_coach_id)->delete();
    Member::query()->withoutGlobalScopes()->findOrFail($gone->member_id)->delete();

    expect(array_column(performanceCells($org), 'name'))->toBe(['Amit']);
});

test('without scores the report is empty', function (): void {
    expect(performanceTable(Organization::factory()->create())->rows)->toBe([]);
});

test('the page offers the coaches, the print names the filters and the Excel file downloads', function (): void {
    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);
    $assignment = coachingAssignment(Organization::findOrFail($user->organization_id));
    scored($assignment, ['2026-03-01' => 5], ['performance_level' => 'needs_attention']);

    $this->actingAs($user)
        ->get(route('reports.show', ['key' => 'external-performance']))
        ->assertInertia(fn ($page) => $page
            ->has('table.rows', 1)
            ->where('table.rows.0.cells.latest_level', 'Needs attention')
            ->where('externalCoaches', [['value' => (string) $assignment->external_coach_id, 'label' => 'Coach A']]));

    $this->get(route('reports.print', [
        'key' => 'external-performance',
        'external_coach_id' => $assignment->external_coach_id,
        'from_date' => '2026-03-01',
    ]))->assertInertia(fn ($page) => $page
        ->has('table.rows', 1)
        ->where('filterLines', ['External coach: Coach A', 'Date: 01/03/2026 – …']));

    $this->get(route('reports.export', ['key' => 'external-performance', 'format' => 'xlsx']))
        ->assertOk()
        ->assertDownload('external-performance-trend-'.now()->format('Y-m-d').'.xlsx');
});
