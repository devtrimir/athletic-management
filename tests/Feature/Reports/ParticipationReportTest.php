<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\Event;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Participation;
use App\Models\Sport;
use App\Models\Tournament;
use App\Services\Reports\MedalTallyReport;
use App\Services\Reports\ParticipationReport;
use App\Support\Reports\ReportTable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Collection;

uses(RefreshDatabase::class);

function participationEvent(Organization $org, string $tournamentName, ?string $date, Sport $sport, string $type = 'individual'): Event
{
    $tournament = Tournament::factory()->forOrganization($org)->create(['name' => $tournamentName, 'date_from' => $date]);

    return Event::factory()->forTournament($tournament)->create(['sport_id' => $sport->id, 'event_type' => $type]);
}

function participate(Member $member, Event $event, ?string $medal = null): Participation
{
    $participation = Participation::factory()->forEvent($event)->create(['member_id' => $member->id]);

    if ($medal !== null) {
        Achievement::factory()->forParticipation($participation)->create(['medal_type' => $medal]);
    }

    return $participation;
}

/**
 * Amit and Bina win a team gold in Kabaddi. Amit also plays Judo twice: once without a medal, once with a silver.
 *
 * @return array{org: Organization, amit: Member, bina: Member, judo: Sport, kabaddi: Sport, zonal: Event}
 */
function participationSetup(?Organization $org = null): array
{
    $org ??= Organization::factory()->create();
    $judo = Sport::factory()->create(['organization_id' => $org->id, 'name' => 'Judo']);
    $kabaddi = Sport::factory()->create(['organization_id' => $org->id, 'name' => 'Kabaddi']);
    $amit = Member::factory()->create(['organization_id' => $org->id, 'full_name' => 'Amit', 'pno' => '111']);
    $bina = Member::factory()->create(['organization_id' => $org->id, 'full_name' => 'Bina', 'pno' => '222']);

    $national = participationEvent($org, 'National Games', '2026-02-01', $kabaddi, 'team');
    $nationalJudo = Event::factory()->create(['tournament_id' => $national->tournament_id, 'sport_id' => $judo->id, 'event_type' => 'individual']);
    $zonal = participationEvent($org, 'Zonal Games', '2025-02-01', $judo);

    participate($bina, $national, 'GOLD');
    participate($amit, $national, 'GOLD');
    participate($amit, $nationalJudo);
    participate($amit, $zonal, 'SILVER');

    return compact('org', 'amit', 'bina', 'judo', 'kabaddi', 'zonal');
}

/** @return Collection<int, array<string, mixed>> */
function participationRows(Organization $org, array $filters = []): Collection
{
    return app(ParticipationReport::class)->run($org->id, $filters);
}

test('every participation is listed, also without a medal', function (): void {
    ['org' => $org] = participationSetup();

    $rows = participationRows($org)->map(fn (array $row): array => [
        $row['tournament']['name'], $row['tournament']['sport_name'], $row['member']['full_name'], $row['medal_type'],
    ]);

    expect($rows->all())->toBe([
        ['National Games', 'Judo', 'Amit', null],
        ['National Games', 'Kabaddi', 'Amit', 'GOLD'],
        ['National Games', 'Kabaddi', 'Bina', 'GOLD'],
        ['Zonal Games', 'Judo', 'Amit', 'SILVER'],
    ]);
});

test('by athlete, each player has the team medal and the medals have no total', function (): void {
    ['org' => $org] = participationSetup();

    [$amit, $bina, $total] = participationRows($org, ['group_by' => ParticipationReport::BY_ATHLETE])->all();

    expect($amit)->toMatchArray(['tournaments' => 2, 'participations' => 3, 'GOLD' => 1, 'SILVER' => 1, 'medals' => 2, 'without_medal' => 1])
        ->and($bina)->toMatchArray(['tournaments' => 1, 'participations' => 1, 'GOLD' => 1, 'medals' => 1, 'without_medal' => 0])
        ->and($total)->toMatchArray(['is_total' => true, 'tournaments' => 2, 'participations' => 4, 'without_medal' => 1])
        ->and($total)->not->toHaveKeys(['GOLD', 'medals']);
});

test('by sport, a team medal counts once', function (): void {
    ['org' => $org] = participationSetup();

    [$judo, $kabaddi, $total] = participationRows($org, ['group_by' => ParticipationReport::BY_SPORT])->all();

    expect($kabaddi['tournament']['sport_name'])->toBe('Kabaddi')
        ->and($kabaddi)->toMatchArray(['athletes' => 2, 'tournaments' => 1, 'participations' => 2, 'GOLD' => 1, 'medals' => 1])
        ->and($judo)->toMatchArray(['athletes' => 1, 'tournaments' => 2, 'participations' => 2, 'SILVER' => 1, 'medals' => 1, 'without_medal' => 1])
        ->and($total)->toMatchArray(['athletes' => 2, 'tournaments' => 2, 'participations' => 4, 'medals' => 2]);
});

test('by tournament, the newest is first and one without a date is last', function (): void {
    ['org' => $org, 'amit' => $amit, 'judo' => $judo] = participationSetup();
    participate($amit, participationEvent($org, 'Undated Games', null, $judo));

    $rows = participationRows($org, ['group_by' => ParticipationReport::BY_TOURNAMENT]);

    expect($rows->pluck('tournament.name')->all())->toBe(['National Games', 'Zonal Games', 'Undated Games', __('Total')])
        ->and($rows[0])->toMatchArray(['athletes' => 2, 'participations' => 3, 'medals' => 1, 'without_medal' => 1]);
});

test('the total of the medals agrees with the medal tally', function (): void {
    ['org' => $org] = participationSetup();

    $total = participationRows($org, ['group_by' => ParticipationReport::BY_TOURNAMENT])->last();
    $tally = app(MedalTallyReport::class)->run($org->id, [])->last();

    foreach (['GOLD', 'SILVER', 'BRONZE', 'MERIT'] as $medal) {
        expect($total[$medal])->toBe($tally[$medal]);
    }

    expect($total['medals'])->toBe($tally['total']);
});

test('the filters limit the participations', function (array $filters, int $count): void {
    ['org' => $org] = participationSetup();

    expect(participationRows($org, $filters))->toHaveCount($count);
})->with([
    'with a medal' => [['status' => ParticipationReport::WITH_MEDAL], 3],
    'without a medal' => [['status' => ParticipationReport::WITHOUT_MEDAL], 1],
    'from a date' => [['from_date' => '2026-01-01'], 3],
    'up to a date' => [['to_date' => '2025-02-01'], 1],
    'name' => [['member_name' => 'Bina'], 1],
    'PNO' => [['pno' => '111'], 3],
]);

test('the ids of a tournament and a sport limit the participations', function (): void {
    ['org' => $org, 'zonal' => $zonal, 'kabaddi' => $kabaddi] = participationSetup();

    expect(participationRows($org, ['tournament_id' => $zonal->tournament_id]))->toHaveCount(1)
        ->and(participationRows($org, ['sport_id' => $kabaddi->id]))->toHaveCount(2);
});

test('deleted records and other organisations are left out', function (): void {
    ['org' => $org, 'bina' => $bina, 'zonal' => $zonal] = participationSetup();
    participationSetup();

    $bina->delete();
    Tournament::withoutGlobalScopes()->findOrFail($zonal->tournament_id)->delete();

    expect(participationRows($org))->toHaveCount(2);
});

test('without participations every tab is empty', function (string $groupBy): void {
    $filters = ['group_by' => $groupBy];
    $table = ReportTable::build(app(ParticipationReport::class), Organization::factory()->create()->id, $filters);

    expect($table->rows)->toBe([])->and($table->totals)->toBeNull();
})->with(['date', 'athlete', 'sport', 'tournament']);

test('the page has pages with the total, and the print has every row', function (): void {
    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);
    participationSetup(Organization::findOrFail($user->organization_id));
    $query = ['key' => 'participation', 'group_by' => 'sport'];

    $this->actingAs($user)
        ->get(route('reports.show', $query))
        ->assertInertia(fn ($page) => $page
            ->has('table.rows', 2)
            ->where('table.pagination.total', 2)
            ->where('table.totals.sport', 'Total')
            ->where('table.totals.participations', 4)
            ->where('statuses', ParticipationReport::STATUSES));

    $this->get(route('reports.print', [...$query, 'status' => 'WITH_MEDAL']))
        ->assertInertia(fn ($page) => $page
            ->has('table.rows', 2)
            ->where('filterLines', ['Status: With a medal']));
});
