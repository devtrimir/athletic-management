<?php

declare(strict_types=1);

use App\Exports\ReportExport;
use App\Models\Member;
use App\Models\MemberStatusHistory;
use App\Models\Unit;
use App\Services\Reports\MedalsByMemberReport;
use App\Support\RankLabels;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Maatwebsite\Excel\Facades\Excel;

uses(RefreshDatabase::class);

// ---------------------------------------------------------------------------
// Auth / authorisation
// ---------------------------------------------------------------------------

test('unauthenticated user cannot access export endpoint', function (): void {
    $this->get(route('reports.export', ['key' => 'medals-by-member', 'format' => 'xlsx']))
        ->assertRedirectToRoute('login');
});

test('user without reports.view gets 403 on export', function (): void {
    $user = rcUser();

    $this->actingAs($user)
        ->get(route('reports.export', ['key' => 'medals-by-member', 'format' => 'xlsx']))
        ->assertForbidden();
});

test('unknown key returns 404 on export', function (): void {
    $user = rcUser('reports.view');

    $this->actingAs($user)
        ->get(route('reports.export', ['key' => 'no-such-report', 'format' => 'xlsx']))
        ->assertNotFound();
});

// ---------------------------------------------------------------------------
// Format validation
// ---------------------------------------------------------------------------

test('missing format returns 422', function (): void {
    $user = rcUser('reports.view');

    $this->actingAs($user)
        ->getJson(route('reports.export', ['key' => 'medals-by-member']))
        ->assertUnprocessable();
});

test('invalid format returns 422', function (): void {
    $user = rcUser('reports.view');

    $this->actingAs($user)
        ->getJson(route('reports.export', ['key' => 'medals-by-member', 'format' => 'csv']))
        ->assertUnprocessable();
});

// ---------------------------------------------------------------------------
// XLSX download
// ---------------------------------------------------------------------------

test('valid xlsx export streams file inline for small dataset', function (): void {
    $user = rcUser('reports.view');

    $response = $this->actingAs($user)
        ->get(route('reports.export', ['key' => 'medals-by-member', 'format' => 'xlsx']));

    $response->assertOk();
    expect($response->headers->get('Content-Type'))
        ->toContain('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    expect($response->headers->get('Content-Disposition'))
        ->toContain('medals-by-member-'.now()->format('Y-m-d').'.xlsx');
});

test('a large report is downloaded like a small one', function (): void {
    $report = Mockery::mock(MedalsByMemberReport::class, [app(RankLabels::class)])->makePartial();
    $this->instance(MedalsByMemberReport::class, $report);
    $report->shouldReceive('run')
        ->andReturn(collect(range(1, 501))->map(fn (int $number): array => ['member' => ['full_name' => "Athlete {$number}"], 'GOLD' => 1]));

    $this->actingAs(rcUser('reports.view'))
        ->get(route('reports.export', ['key' => 'medals-by-member', 'format' => 'xlsx']))
        ->assertOk()
        ->assertDownload('medals-by-member-'.now()->format('Y-m-d').'.xlsx');
});

test('exit log export honours applied filters', function (): void {
    Excel::fake();

    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);
    $unit = Unit::factory()->create(['organization_id' => $user->organization_id]);

    $matchingMember = Member::factory()->create([
        'organization_id' => $user->organization_id,
        'current_status' => 'RESIGNED',
        'current_unit_id' => $unit->id,
        'full_name' => 'Amit Kumar',
        'pno' => 'PNO-1001',
    ]);
    MemberStatusHistory::factory()->create([
        'member_id' => $matchingMember->id,
        'status' => 'RESIGNED',
        'effective_on' => '2024-01-10',
    ]);

    $filteredOutByName = Member::factory()->create([
        'organization_id' => $user->organization_id,
        'current_status' => 'RESIGNED',
        'current_unit_id' => $unit->id,
        'full_name' => 'Rahul Singh',
        'pno' => 'PNO-2002',
    ]);
    MemberStatusHistory::factory()->create([
        'member_id' => $filteredOutByName->id,
        'status' => 'RESIGNED',
        'effective_on' => '2024-01-10',
    ]);

    $filteredOutByUnit = Member::factory()->create([
        'organization_id' => $user->organization_id,
        'current_status' => 'RESIGNED',
        'full_name' => 'Amit Kumar',
        'pno' => 'PNO-3003',
    ]);
    MemberStatusHistory::factory()->create([
        'member_id' => $filteredOutByUnit->id,
        'status' => 'RESIGNED',
        'effective_on' => '2024-01-10',
    ]);

    $this->actingAs($user)
        ->get(route('reports.export', [
            'key' => 'joining-exit-log',
            'group_by' => 'left',
            'format' => 'xlsx',
            'posting' => "unit:{$unit->id}",
            'member_name' => 'Amit',
            'pno' => '1001',
        ]))
        ->assertOk();

    Excel::assertDownloaded('joining-and-exit-log-'.now()->format('Y-m-d').'.xlsx', function (ReportExport $export): bool {
        $rows = $export->collection()->values()->all();
        $headings = $export->headings();

        return $export->title() === 'Joining and Exit Log'
            && count($rows) === 1
            && $headings[1] === ['Joining and Exit Log']
            && str_contains($headings[2][0], 'Member name: Amit  |  PNO: 1001')
            && $headings[3] === ['S. No.', 'Name', 'PNO', 'Rank', 'Posting', 'Joining Date', 'Status', 'Date of leaving', 'Years of service', 'Reason']
            && $rows[0][0] === 1
            && $rows[0][1] === 'Amit Kumar'
            && $rows[0][2] === 'PNO-1001'
            && $rows[0][6] === 'Resigned'
            && $rows[0][7] === '10/01/2024'
            && $export->mergeRanges() === ['A1:J1', 'A2:J2', 'A3:J3'];
    });
});

test('the excel file has only the chosen columns, and always the name', function (): void {
    Excel::fake();

    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);
    $member = Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'RESIGNED']);
    MemberStatusHistory::factory()->create(['member_id' => $member->id, 'status' => 'RESIGNED', 'effective_on' => '2024-01-10']);

    $this->actingAs($user)
        ->get(route('reports.export', [
            'key' => 'joining-exit-log',
            'group_by' => 'left',
            'format' => 'xlsx',
            'columns' => ['status', 'no-such-column'],
        ]))
        ->assertOk();

    Excel::assertDownloaded(
        'joining-and-exit-log-'.now()->format('Y-m-d').'.xlsx',
        fn (ReportExport $export): bool => $export->headings()[3] === ['S. No.', 'Name', 'Status']
            && $export->collection()->all() === [[1, $member->full_name, 'Resigned']],
    );
});
