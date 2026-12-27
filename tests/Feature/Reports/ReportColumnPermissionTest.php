<?php

declare(strict_types=1);

use App\Exports\ReportExport;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Maatwebsite\Excel\Facades\Excel;

uses(RefreshDatabase::class);

/** @return list<string> */
function shownColumns(TestResponse $response): array
{
    return array_column($response->inertiaProps('table')['columns'], 'key');
}

test('personal details need the permission to see that person', function (array $report, string $column, string $permission): void {
    $this->actingAs(rcUser('reports.view'));
    expect(shownColumns($this->get(route('reports.show', $report))))->not->toContain($column)
        ->and(shownColumns($this->get(route('reports.print', [...$report, 'columns' => [$column]]))))->not->toContain($column);

    $this->actingAs(rcUser('reports.view', $permission));
    expect(shownColumns($this->get(route('reports.show', $report))))->toContain($column);
})->with([
    [['key' => 'team-roster'], 'mobile', 'members.view'],
    [['key' => 'missing-details', 'group_by' => 'athletes'], 'mobile', 'members.view'],
    [['key' => 'missing-details', 'group_by' => 'coaches'], 'mobile', 'coaches.view'],
    [['key' => 'age-service'], 'dob', 'members.view'],
    [['key' => 'team-staffing'], 'coach_mobile', 'coaches.view'],
    [['key' => 'team-staffing'], 'in_charge_mobile', 'incharges.view'],
]);

test('the excel file has the phone number only with the permission', function (bool $isAllowed, string ...$permissions): void {
    Excel::fake();

    $this->actingAs(rcUser('reports.view', ...$permissions))
        ->get(route('reports.export', ['key' => 'team-roster', 'format' => 'xlsx', 'columns' => ['name', 'mobile']]))
        ->assertOk();

    Excel::assertDownloaded(
        'team-roster-'.now()->format('Y-m-d').'.xlsx',
        fn (ReportExport $export): bool => in_array(__('Mobile'), $export->headings()[3], true) === $isAllowed,
    );
})->with([[false], [true, 'members.view']]);
