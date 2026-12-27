<?php

declare(strict_types=1);

use App\Models\ExternalCoach;
use App\Models\ExternalCoachingAssignment;
use App\Models\ExternalTrainingAttendance;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Sport;
use App\Models\TrainingVenue;
use App\Services\Reports\ExternalAttendanceReport;
use App\Support\Reports\ReportTable;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

function coachingAssignment(Organization $org, string $athlete = 'Amit', string $coach = 'Coach A', string $venue = 'Venue A', string $sport = 'Judo'): ExternalCoachingAssignment
{
    $inOrg = ['organization_id' => $org->id];

    return ExternalCoachingAssignment::factory()->create([
        ...$inOrg,
        'member_id' => Member::query()->withoutGlobalScopes()->where([...$inOrg, 'full_name' => $athlete])->first()->id
            ?? Member::factory()->create([...$inOrg, 'full_name' => $athlete, 'pno' => "PNO-{$athlete}"])->id,
        'external_coach_id' => ExternalCoach::query()->where([...$inOrg, 'name' => $coach])->first()->id
            ?? ExternalCoach::factory()->create([...$inOrg, 'name' => $coach])->id,
        'training_venue_id' => TrainingVenue::query()->withoutGlobalScopes()->where([...$inOrg, 'name' => $venue])->first()->id
            ?? TrainingVenue::factory()->create([...$inOrg, 'name' => $venue])->id,
        'sport_id' => Sport::query()->withoutGlobalScopes()->where([...$inOrg, 'name' => $sport])->first()->id
            ?? Sport::factory()->create([...$inOrg, 'name' => $sport])->id,
    ]);
}

/** One record per status, on the days from 1 March 2026. */
function attended(ExternalCoachingAssignment $assignment, array $statuses, array $details = []): void
{
    foreach ($statuses as $index => $status) {
        ExternalTrainingAttendance::factory()->create([
            'organization_id' => $assignment->organization_id,
            'external_coaching_assignment_id' => $assignment->id,
            'member_id' => $assignment->member_id,
            'external_coach_id' => $assignment->external_coach_id,
            'training_venue_id' => $assignment->training_venue_id,
            'attendance_date' => sprintf('2026-03-%02d', $index + 1),
            'attendance_status' => $status,
            'review_status' => 'accepted',
            ...$details,
        ]);
    }
}

function attendanceTable(Organization $org, array $filters = []): ReportTable
{
    return ReportTable::build(app(ExternalAttendanceReport::class), $org->id, $filters);
}

/** @return list<string> */
function attendanceNames(ReportTable $table): array
{
    return array_column(array_column($table->rows, 'cells'), 'name');
}

test('late counts as attended, and an excused or unmarked day does not change the percentage', function (): void {
    $org = Organization::factory()->create();
    attended(coachingAssignment($org), ['present', 'present', 'late', 'absent', 'excused', 'not_marked']);

    expect(attendanceTable($org)->rows[0]['cells'])->toMatchArray([
        'name' => 'Amit', 'sports' => 'Judo', 'coaches' => 'Coach A', 'venues' => 'Venue A',
        'days' => 5, 'present' => 2, 'late' => 1, 'absent' => 1, 'excused' => 1, 'not_marked' => 1, 'percentage' => 75.0,
    ]);
});

test('a corrected status counts instead of the first one', function (): void {
    $org = Organization::factory()->create();
    attended(coachingAssignment($org), ['absent'], ['review_status' => 'corrected', 'corrected_attendance_status' => 'present']);

    expect(attendanceTable($org)->rows[0]['cells'])->toMatchArray(['present' => 1, 'absent' => 0, 'percentage' => 100.0]);
});

test('rejected and deleted records do not count, and those that wait for a review do', function (): void {
    $org = Organization::factory()->create();
    $assignment = coachingAssignment($org);
    attended($assignment, ['present'], ['review_status' => 'pending']);
    attended($assignment, ['absent'], ['review_status' => 'rejected', 'attendance_date' => '2026-03-10']);
    attended($assignment, ['absent'], ['deleted_at' => now(), 'attendance_date' => '2026-03-11']);

    expect(attendanceTable($org)->rows[0]['cells'])->toMatchArray(['days' => 1, 'pending' => 1, 'percentage' => 100.0]);
});

test('the lowest attendance comes first, and one without a percentage last', function (): void {
    $org = Organization::factory()->create();
    attended(coachingAssignment($org, 'Always'), ['present']);
    attended(coachingAssignment($org, 'Excused'), ['excused']);
    attended(coachingAssignment($org, 'Never'), ['absent']);

    $table = attendanceTable($org);

    expect(attendanceNames($table))->toBe(['Never', 'Always', 'Excused'])
        ->and($table->rows[2]['cells']['percentage'])->toBeNull();
});

test('by coach and by venue the days of all their athletes are added up', function (string $groupBy, array $first, array $second): void {
    $org = Organization::factory()->create();
    attended(coachingAssignment($org, 'Amit', 'Coach A', 'Venue A'), ['absent', 'present']);
    attended(coachingAssignment($org, 'Bina', 'Coach A', 'Venue B'), ['present', 'present']);
    attended(coachingAssignment($org, 'Amit', 'Coach B', 'Venue B', 'Karate'), ['present']);

    $table = attendanceTable($org, ['group_by' => $groupBy]);

    expect($table->rows)->toHaveCount(2)
        ->and($table->rows[0]['cells'])->toMatchArray($first)
        ->and($table->rows[1]['cells'])->toMatchArray($second)
        // Amit has two coaches, but is one athlete.
        ->and($table->totals)->toMatchArray(['name' => __('Total'), 'athletes' => 2, 'days' => 5, 'present' => 4, 'absent' => 1, 'percentage' => 80.0]);
})->with([
    'coach' => ['coach',
        ['name' => 'Coach A', 'venues' => 'Venue A, Venue B', 'sports' => 'Judo', 'athletes' => 2, 'days' => 4, 'percentage' => 75.0],
        ['name' => 'Coach B', 'venues' => 'Venue B', 'sports' => 'Karate', 'athletes' => 1, 'days' => 1, 'percentage' => 100.0]],
    'venue' => ['venue',
        ['name' => 'Venue A', 'coaches' => 'Coach A', 'sports' => 'Judo', 'athletes' => 1, 'days' => 2, 'percentage' => 50.0],
        ['name' => 'Venue B', 'coaches' => 'Coach A, Coach B', 'sports' => 'Judo, Karate', 'athletes' => 2, 'days' => 3, 'percentage' => 100.0]],
]);

test('the filters limit the records', function (): void {
    $org = Organization::factory()->create();
    attended(coachingAssignment($org, 'Amit', 'Coach A', 'Venue A'), ['present', 'present', 'present']);
    $karate = coachingAssignment($org, 'Bina', 'Coach B', 'Venue B', 'Karate');
    attended($karate, ['present', 'present']);
    $days = fn (array $filters): int => attendanceTable($org, $filters)->totals['days'];

    expect($days(['sport_id' => $karate->sport_id]))->toBe(2)
        ->and($days(['external_coach_id' => $karate->external_coach_id]))->toBe(2)
        ->and($days(['training_venue_id' => $karate->training_venue_id]))->toBe(2)
        ->and($days(['member_name' => 'Amit']))->toBe(3)
        ->and($days(['pno' => 'PNO-Bina']))->toBe(2)
        // The first and the last day are included.
        ->and($days(['from_date' => '2026-03-02']))->toBe(3)
        ->and($days(['to_date' => '2026-03-02']))->toBe(4);
});

test('a deleted coach stays, a deleted athlete and another organisation are left out', function (): void {
    $org = Organization::factory()->create();
    attended(coachingAssignment(Organization::factory()->create(), 'Other'), ['present']);
    $kept = coachingAssignment($org, 'Amit');
    $gone = coachingAssignment($org, 'Bina');
    attended($kept, ['present']);
    attended($gone, ['present']);
    ExternalCoach::query()->findOrFail($kept->external_coach_id)->delete();
    Member::query()->withoutGlobalScopes()->findOrFail($gone->member_id)->delete();

    expect(attendanceNames(attendanceTable($org)))->toBe(['Amit']);
});

test('without records every tab is empty', function (string $groupBy): void {
    $table = attendanceTable(Organization::factory()->create(), ['group_by' => $groupBy]);

    expect($table->rows)->toBe([])->and($table->totals)->toBeNull();
})->with(['athlete', 'coach', 'venue']);

test('the page offers the coaches and venues, the print names the filters and the Excel file downloads', function (): void {
    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);
    $org = Organization::findOrFail($user->organization_id);
    $assignment = coachingAssignment($org);
    attended($assignment, ['present']);
    coachingAssignment(Organization::factory()->create(), 'Other', 'Other coach', 'Other venue');

    $this->actingAs($user)
        ->get(route('reports.show', ['key' => 'external-attendance']))
        ->assertInertia(fn ($page) => $page
            ->where('filters.group_by', 'athlete')
            ->has('table.rows', 1)
            ->where('externalCoaches', [['value' => (string) $assignment->external_coach_id, 'label' => 'Coach A']])
            ->where('trainingVenues', [['value' => (string) $assignment->training_venue_id, 'label' => 'Venue A']]));

    $this->get(route('reports.print', [
        'key' => 'external-attendance',
        'external_coach_id' => $assignment->external_coach_id,
        'training_venue_id' => $assignment->training_venue_id,
        'from_date' => '2026-03-01',
        'to_date' => '2026-03-31',
    ]))->assertInertia(fn ($page) => $page
        ->has('table.rows', 1)
        ->where('filterLines', ['External coach: Coach A', 'Training venue: Venue A', 'Date: 01/03/2026 – 31/03/2026']));

    $this->get(route('reports.export', ['key' => 'external-attendance', 'format' => 'xlsx', 'group_by' => 'venue']))
        ->assertOk()
        ->assertDownload('external-attendance-summary-'.now()->format('Y-m-d').'.xlsx');
});
