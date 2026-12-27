<?php

declare(strict_types=1);

use App\Models\Organization;
use App\Models\SportsCalendar;
use App\Services\Reports\SportsCalendarReport;
use App\Support\Reports\ReportTable;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

function planned(Organization $org, int $year, string $competition, bool $arrived = false): SportsCalendar
{
    return SportsCalendar::query()->create([
        'organization_id' => $org->id,
        'year' => $year,
        'competition_name' => $competition,
        'proposed_month' => 'First week of March',
        'proposed_month_annual' => null,
        'proposed_venue' => 'Lucknow',
        'report_arrived' => $arrived,
    ]);
}

function calendarTable(Organization $org, array $filters = []): ReportTable
{
    return ReportTable::build(app(SportsCalendarReport::class), $org->id, $filters);
}

/** @return list<string> */
function competitionNames(ReportTable $table): array
{
    return array_column(array_column($table->rows, 'cells'), 'competition_name');
}

test('the competitions are listed by year, the newest first, in the order they were added', function (): void {
    $org = Organization::factory()->create();
    planned($org, 2025, 'Old');
    planned($org, 2026, 'Wrestling', arrived: true);
    planned($org, 2026, 'Archery');

    $table = calendarTable($org);

    expect(competitionNames($table))->toBe(['Wrestling', 'Archery', 'Old'])
        ->and(array_column($table->rows, 'section'))->toBe(['2026', '2026', '2025'])
        ->and(array_column($table->rows, 'number'))->toBe([1, 2, 1])
        ->and($table->rows[0]['cells'])->toMatchArray([
            'proposed_month' => 'First week of March', 'proposed_month_annual' => null,
            'proposed_venue' => 'Lucknow', 'status' => __('REPORT_ARRIVED'),
        ])
        ->and($table->rows[1]['cells']['status'])->toBe(__('REPORT_NOT_ARRIVED'));
});

test('by year the competitions and their reports are counted', function (): void {
    $org = Organization::factory()->create();
    planned($org, 2025, 'A', arrived: true);
    planned($org, 2026, 'A', arrived: true);
    planned($org, 2026, 'B');
    planned($org, 2026, 'C');

    $table = calendarTable($org, ['group_by' => 'year']);

    expect(array_column($table->rows, 'cells'))->toBe([
        ['year' => 2026, 'planned' => 3, 'arrived' => 1, 'not_arrived' => 2, 'percentage' => 33.3],
        ['year' => 2025, 'planned' => 1, 'arrived' => 1, 'not_arrived' => 0, 'percentage' => 100.0],
    ])->and($table->totals)->toBe(['year' => __('Total'), 'planned' => 4, 'arrived' => 2, 'not_arrived' => 2, 'percentage' => 50.0]);
});

test('the filters limit the competitions', function (): void {
    $org = Organization::factory()->create();
    planned($org, 2025, 'Old');
    planned($org, 2026, 'Arrived', arrived: true);
    planned($org, 2026, 'Missing');

    expect(competitionNames(calendarTable($org, ['year' => 2025])))->toBe(['Old'])
        ->and(competitionNames(calendarTable($org, ['status' => 'REPORT_ARRIVED'])))->toBe(['Arrived'])
        ->and(competitionNames(calendarTable($org, ['status' => 'REPORT_NOT_ARRIVED', 'year' => 2026])))->toBe(['Missing']);
});

test('deleted entries and those of another organisation are left out', function (): void {
    $org = Organization::factory()->create();
    planned($org, 2026, 'Kept');
    planned($org, 2024, 'Deleted')->delete();
    planned(Organization::factory()->create(), 2023, 'Other');

    expect(competitionNames(calendarTable($org)))->toBe(['Kept'])
        ->and(SportsCalendarReport::yearOptions($org->id))->toBe([['value' => '2026', 'label' => '2026']]);
});

test('without entries both tabs are empty', function (string $groupBy): void {
    $table = calendarTable(Organization::factory()->create(), ['group_by' => $groupBy]);

    expect($table->rows)->toBe([])->and($table->totals)->toBeNull();
})->with(['competition', 'year']);

test('the page, the print and the Excel file work, and the numbers of a year ignore the status', function (): void {
    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);
    $org = Organization::findOrFail($user->organization_id);
    planned($org, 2026, 'Arrived', arrived: true);
    planned($org, 2026, 'Missing');
    $filters = ['key' => 'sports-calendar', 'year' => 2026, 'status' => 'REPORT_NOT_ARRIVED'];

    $this->actingAs($user)
        ->get(route('reports.show', $filters))
        ->assertInertia(fn ($page) => $page
            ->where('filters.group_by', 'competition')
            ->where('years', [['value' => '2026', 'label' => '2026']])
            ->where('statuses', ['REPORT_ARRIVED', 'REPORT_NOT_ARRIVED'])
            ->has('table.rows', 1)
            ->where('table.rows.0.cells.status', 'Report not arrived'));

    $this->get(route('reports.show', [...$filters, 'group_by' => 'year']))
        ->assertInertia(fn ($page) => $page->where('statuses', [])->where('table.rows.0.cells.planned', 2));

    $this->get(route('reports.print', $filters))
        ->assertInertia(fn ($page) => $page->where('filterLines', ['Year: 2026', 'Status: Report not arrived']));

    $this->get(route('reports.export', [...$filters, 'format' => 'xlsx']))
        ->assertOk()
        ->assertDownload('sports-calendar-status-'.now()->format('Y-m-d').'.xlsx');
});
