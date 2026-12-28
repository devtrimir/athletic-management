<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\Event;
use App\Models\EventRecord;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Participation;
use App\Models\Sport;
use App\Models\Tournament;
use App\Services\Reports\MeritRecordsReport;
use App\Support\Reports\ReportTable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Collection;

uses(RefreshDatabase::class);

/**
 * @param  list<Member>  $players
 * @param  array<string, mixed>  $record
 */
function meritRecord(Event $event, array $players, string $medal, array $record): EventRecord
{
    $meritRecord = EventRecord::factory()->create([
        'organization_id' => $players[0]->organization_id,
        'event_id' => $event->id,
        ...$record,
    ]);

    foreach ($players as $player) {
        $participation = Participation::factory()->forEvent($event)->create(['member_id' => $player->id, 'event_record_id' => $meritRecord->id]);
        Achievement::factory()->forParticipation($participation)->create(['medal_type' => $medal]);
    }

    return $meritRecord;
}

/**
 * Amit and Bina break the relay record together in 2026. Amit sets the first record in the 100 m in 2025.
 *
 * @return array{org: Organization, amit: Member, bina: Member, relay: Event, sprint: Event}
 */
function meritRecordsSetup(?Organization $org = null): array
{
    $org ??= Organization::factory()->create();
    $athletics = Sport::factory()->create(['organization_id' => $org->id, 'name' => 'Athletics']);
    $event = fn (string $tournament, string $date, string $name, string $type): Event => Event::factory()
        ->forTournament(Tournament::factory()->forOrganization($org)->create(['name' => $tournament, 'date_from' => $date]))
        ->create(['sport_id' => $athletics->id, 'name' => $name, 'event_type' => $type]);

    $amit = Member::factory()->create(['organization_id' => $org->id, 'full_name' => 'Amit', 'pno' => '111']);
    $bina = Member::factory()->create(['organization_id' => $org->id, 'full_name' => 'Bina', 'pno' => '222']);
    $sprint = $event('Zonal Games', '2025-02-01', '100 m', 'individual');
    $relay = $event('National Games', '2026-02-01', 'Relay', 'team');

    meritRecord($relay, [$bina, $amit], 'GOLD', ['previous_record' => '46.25 s', 'previous_holder_name' => 'CRPF', 'new_record' => '46.15 s']);
    meritRecord($sprint, [$amit], 'SILVER', ['previous_record' => null, 'previous_holder_name' => null, 'new_record' => '10.90 s']);
    // A medal without a record is not in the report.
    Achievement::factory()->forParticipation(Participation::factory()->forEvent($sprint)->create(['member_id' => $bina->id]))->create();

    return compact('org', 'amit', 'bina', 'relay', 'sprint');
}

/** @return Collection<int, array<string, string|int|float|null>> */
function meritRecordCells(Organization $org, array $filters = []): Collection
{
    return collect(ReportTable::build(app(MeritRecordsReport::class), $org->id, $filters)->rows)->pluck('cells');
}

test('each record has one row with everyone who set it, the newest first', function (): void {
    app()->setLocale('en');
    ['org' => $org] = meritRecordsSetup();

    [$relay, $sprint] = meritRecordCells($org)->all();

    expect($relay)->toMatchArray([
        'member' => 'Amit, Bina', 'pno' => '111, 222', 'medal_type' => 'Gold', 'record_status' => 'Record broken',
        'previous_record' => '46.25 s', 'new_record' => '46.15 s', 'previous_holder' => 'CRPF', 'tournament' => 'National Games',
    ])->and($sprint)->toMatchArray([
        'member' => 'Amit', 'medal_type' => 'Silver', 'record_status' => 'First record',
        'previous_record' => null, 'new_record' => '10.90 s', 'previous_holder' => null,
    ]);
});

test('only the record of one athlete opens a profile', function (): void {
    ['org' => $org, 'amit' => $amit] = meritRecordsSetup();

    $rows = ReportTable::build(app(MeritRecordsReport::class), $org->id, [])->rows;

    expect(array_column($rows, 'member_id'))->toBe([null, $amit->id]);
});

test('the filters choose the records and keep the whole team', function (array $filters, array $players): void {
    ['org' => $org] = meritRecordsSetup();

    expect(meritRecordCells($org, $filters)->pluck('member')->all())->toBe($players);
})->with([
    'name of one player' => [['member_name' => 'Bina'], ['Amit, Bina']],
    'PNO in both records' => [['member_name' => '111'], ['Amit, Bina', 'Amit']],
    'broken records' => [['status' => MeritRecordsReport::BROKEN], ['Amit, Bina']],
    'first records' => [['status' => MeritRecordsReport::FIRST], ['Amit']],
    'event' => [['event_name' => '100'], ['Amit']],
    'from a date' => [['from_date' => '2026-01-01'], ['Amit, Bina']],
    'up to a date' => [['to_date' => '2025-12-31'], ['Amit']],
]);

test('deleted records and other organisations are left out', function (): void {
    ['org' => $org, 'bina' => $bina, 'sprint' => $sprint] = meritRecordsSetup();
    meritRecordsSetup();

    $bina->delete();
    Tournament::withoutGlobalScopes()->findOrFail($sprint->tournament_id)->delete();

    expect(meritRecordCells($org)->pluck('member')->all())->toBe(['Amit']);
});

test('the page and the print show the chosen records', function (): void {
    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);
    meritRecordsSetup(Organization::findOrFail($user->organization_id));

    $this->actingAs($user)
        ->get(route('reports.show', 'merit-records'))
        ->assertInertia(fn ($page) => $page
            ->has('table.rows', 2)
            ->where('statuses', MeritRecordsReport::STATUSES)
            ->has('tournaments', 2));

    $this->get(route('reports.print', ['key' => 'merit-records', 'status' => MeritRecordsReport::FIRST]))
        ->assertInertia(fn ($page) => $page
            ->has('table.rows', 1)
            ->where('filterLines', ['Status: First record']));

    $this->get(route('reports.export', ['key' => 'merit-records', 'format' => 'xlsx']))->assertOk();
});
