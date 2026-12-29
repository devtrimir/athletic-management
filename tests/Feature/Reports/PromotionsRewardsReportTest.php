<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\AchievementBenefit;
use App\Models\Coach;
use App\Models\CoachAssignment;
use App\Models\CoachPromotion;
use App\Models\CoachPromotionEvidence;
use App\Models\Event;
use App\Models\Member;
use App\Models\MemberPromotion;
use App\Models\Organization;
use App\Models\Participation;
use App\Models\PromotionEvidence;
use App\Models\Rank;
use App\Models\Sport;
use App\Models\Team;
use App\Models\Tournament;
use App\Models\TournamentTier;
use App\Services\Reports\PromotionsRewardsReport;
use App\Support\Reports\ReportTable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

function rewardedAthlete(Organization $org, string $name = 'Amit', string $pno = '111', string $rank = 'CONSTABLE'): Member
{
    Rank::query()->updateOrCreate(['code' => 'HEAD_CONSTABLE'], ['name' => 'Head Constable', 'short_name' => 'HC', 'rank_order' => 20, 'is_active' => true]);
    Rank::query()->updateOrCreate(['code' => 'CONSTABLE'], ['name' => 'Constable', 'short_name' => 'CT', 'rank_order' => 10, 'is_active' => true]);

    return Member::factory()->create(['organization_id' => $org->id, 'full_name' => $name, 'pno' => $pno, 'rank' => $rank]);
}

/** @param  array<string, mixed>  $details */
function promotionRecord(Member $member, array $details): MemberPromotion
{
    return MemberPromotion::factory()->create([
        'organization_id' => $member->organization_id,
        'member_id' => $member->id,
        'promotion_date' => null,
        'from_rank' => 'CONSTABLE',
        'to_rank' => 'CONSTABLE',
        'cash_reward_amount' => null,
        'cash_reward_date' => null,
        'cash_reward_reference' => null,
        'cash_reward_remarks' => null,
        'reason' => null,
        'remarks' => null,
        ...$details,
    ]);
}

function wonMedal(Member $member, string $eventName, string $medal = 'GOLD', ?int $tierId = null): Achievement
{
    $tournament = Tournament::factory()
        ->forOrganization(Organization::findOrFail($member->organization_id))
        ->create(['name' => 'National Games', 'date_from' => '2025-01-01', ...($tierId === null ? [] : ['tier_id' => $tierId])]);
    $participation = Participation::factory()
        ->forEvent(Event::factory()->forTournament($tournament)->create(['name' => $eventName]))
        ->create(['member_id' => $member->id]);

    return Achievement::factory()->forParticipation($participation)->create(['medal_type' => $medal]);
}

/** Links the record to the medals as the form does: to the participation and to the medal. */
function givenFor(MemberPromotion $record, Achievement ...$medals): MemberPromotion
{
    foreach ($medals as $medal) {
        foreach (['participation' => $medal->participation_id, 'achievement' => $medal->id] as $type => $id) {
            PromotionEvidence::query()->create([
                'organization_id' => $record->organization_id,
                'member_promotion_id' => $record->id,
                'evidencable_type' => $type,
                'evidencable_id' => $id,
            ]);
        }
    }

    return $record;
}

/** @param  array<string, mixed>  $details */
function medalBenefit(Member $member, array $details): Tournament
{
    $medal = wonMedal($member, 'Benefit event');

    // The factory would add a medal of another athlete.
    AchievementBenefit::query()->create([
        'organization_id' => $member->organization_id,
        'benefitable_type' => (new Achievement)->getMorphClass(),
        'benefitable_id' => $medal->id,
        ...$details,
    ]);

    return Tournament::withoutGlobalScopes()->findOrFail($medal->participation->event->tournament_id);
}

/**
 * Amit is promoted with a cash reward in one record, and has a cash award for a
 * medal. Bina has a cash reward, and a commendation without a date.
 *
 * @return array{org: Organization, amit: Member, bina: Member, tournament: Tournament}
 */
function promotionsRewardsSetup(?Organization $org = null): array
{
    $org ??= Organization::factory()->create();
    $amit = rewardedAthlete($org, 'Amit', '111', 'HEAD_CONSTABLE');
    $bina = rewardedAthlete($org, 'Bina', '222');

    promotionRecord($amit, [
        'promotion_date' => '2026-03-01',
        'to_rank' => 'HEAD_CONSTABLE',
        'reason' => 'PHQ Order 45',
        'cash_reward_amount' => 50000,
        'cash_reward_date' => '2026-04-01',
        'cash_reward_reference' => 'CASH-9',
    ]);
    $tournament = medalBenefit($amit, ['benefit_type' => 'CASH_AWARD', 'cash_amount' => 1000.50, 'benefit_date' => '2025-01-10', 'order_reference' => 'MED-1']);
    promotionRecord($bina, ['cash_reward_amount' => 2500, 'cash_reward_date' => '2026-02-01', 'cash_reward_reference' => 'CASH-3']);
    medalBenefit($bina, ['benefit_type' => 'COMMENDATION']);

    return compact('org', 'amit', 'bina', 'tournament');
}

/** @return Collection<int, array<string, mixed>> Without the total, by date unless the filters name a tab. */
function awardRows(Organization $org, array $filters = []): Collection
{
    $filters = ['group_by' => PromotionsRewardsReport::BY_DATE, ...$filters];

    return app(PromotionsRewardsReport::class)->run($org->id, $filters)->reject(fn (array $row): bool => $row['is_total'] ?? false);
}

/**
 * Coach Chetan had the team when two of its players won gold in Judo and one won silver.
 *
 * @param  array<string, mixed>  $details
 * @return array{coach: Coach, team: Team, medal: Achievement}
 */
function coachWithMedals(Organization $org, array $details = []): array
{
    rewardedAthlete($org, 'Player');
    $coach = Coach::factory()->create([
        'organization_id' => $org->id,
        'full_name' => 'Chetan',
        'pno' => '333',
        'rank_master_id' => Rank::query()->where('code', 'HEAD_CONSTABLE')->value('id'),
        ...$details,
    ]);
    $medal = coachedMedal(['organization' => $org, 'event_name' => 'Judo']);
    $participation = $medal->participation;
    $team = $participation->team;
    $sameEvent = ['organization' => $org, 'session' => $participation->session, 'sport' => $team->sport, 'team' => $team, 'tournament' => $participation->event->tournament, 'event' => $participation->event];
    coachedMedal($sameEvent);
    coachedMedal([...$sameEvent, 'medal_type' => 'SILVER']);
    CoachAssignment::factory()->create(['coach_id' => $coach->id, 'team_id' => $team->id, 'session_id' => $participation->session_id, 'assigned_at' => '2026-01-01']);

    return compact('coach', 'team', 'medal');
}

/** @param  array<string, mixed>  $details */
function coachRecord(Coach $coach, array $details): CoachPromotion
{
    return CoachPromotion::factory()->create([
        'coach_id' => $coach->id,
        'promotion_date' => null,
        'from_rank' => 'CONSTABLE',
        'to_rank' => null,
        'cash_reward_amount' => null,
        'cash_reward_date' => null,
        'cash_reward_reference' => null,
        'cash_reward_remarks' => null,
        'reason' => null,
        'remarks' => null,
        ...$details,
    ]);
}

/** Links the record to the event of the medal, or to all events of its tournament. */
function coachedFor(CoachPromotion $record, Achievement $medal, bool $isForAllEvents = false): CoachPromotion
{
    $participation = $medal->participation;

    CoachPromotionEvidence::factory()->create([
        'coach_promotion_id' => $record->id,
        'session_id' => $participation->session_id,
        'tournament_id' => $participation->event->tournament_id,
        'event_id' => $isForAllEvents ? null : $participation->event_id,
        'team_id' => $participation->team_id,
        'achievement_id' => null,
    ]);

    return $record;
}

function signedInOrganization(): Organization
{
    $user = rcUser('reports.view');
    test()->actingAs($user);

    return Organization::findOrFail($user->organization_id);
}

test('a promotion and a reward in one record are two rows, each with its own date and order', function (): void {
    ['org' => $org] = promotionsRewardsSetup();

    $rows = awardRows($org)->map(fn (array $row): array => [
        $row['date'], $row['name'], $row['type'], $row['from_rank'], $row['rank'], $row['amount'], $row['order_reference'],
    ]);

    expect($rows->all())->toBe([
        ['2026-04-01', 'Amit', 'CASH_AWARD', null, 'Head Constable', 50000.0, 'CASH-9'],
        ['2026-03-01', 'Amit', 'PROMOTION', 'Constable', 'Head Constable', null, 'PHQ Order 45'],
        ['2026-02-01', 'Bina', 'CASH_AWARD', null, 'Constable', 2500.0, 'CASH-3'],
        ['2025-01-10', 'Amit', 'CASH_AWARD', null, 'Head Constable', 1000.5, 'MED-1'],
        [null, 'Bina', 'COMMENDATION', null, 'Constable', null, null],
    ]);
});

test('a promotion and a cash award for the same medal are one row', function (): void {
    $org = Organization::factory()->create();
    $amit = rewardedAthlete($org);
    $judo = wonMedal($amit, 'Judo');
    givenFor(promotionRecord($amit, ['promotion_date' => '2026-03-01', 'to_rank' => 'HEAD_CONSTABLE', 'reason' => 'PHQ 45']), $judo);
    givenFor(promotionRecord($amit, ['cash_reward_amount' => 5000, 'cash_reward_date' => '2026-01-01', 'cash_reward_reference' => 'CASH-1']), $judo);

    $table = ReportTable::build(app(PromotionsRewardsReport::class), $org->id, []);

    expect($table->rows)->toHaveCount(1)
        ->and($table->rows[0]['cells'])->toMatchArray([
            'name' => 'Amit',
            'medal' => __('GOLD'),
            'event' => 'Judo',
            'given' => __('PROMOTION').' + '.__('CASH_AWARD'),
            'from_rank' => 'Constable',
            'to_rank' => 'Head Constable',
            'promotion_date' => '01/03/2026',
            'promotion_order' => 'PHQ 45',
            'amount' => 5000.0,
            'cash_date' => '01/01/2026',
            'cash_order' => 'CASH-1',
        ]);
});

test('a promotion for several medals shares its cells, and a cash award for several medals is paid once', function (): void {
    $org = Organization::factory()->create();
    $amit = rewardedAthlete($org);
    [$judo, $karate, $wushu] = [wonMedal($amit, 'Judo'), wonMedal($amit, 'Karate'), wonMedal($amit, 'Wushu')];
    givenFor(promotionRecord($amit, ['promotion_date' => '2026-03-01', 'to_rank' => 'HEAD_CONSTABLE']), $judo, $karate, $wushu);
    givenFor(promotionRecord($amit, ['cash_reward_amount' => 5000, 'cash_reward_date' => '2026-01-01', 'cash_reward_reference' => 'CASH-1']), $judo, $karate);

    $table = ReportTable::build(app(PromotionsRewardsReport::class), $org->id, []);

    expect(array_column($table->rows, 'spans'))->sequence(
        fn ($spans) => $spans->toMatchArray(['name' => 3, 'medal' => 1, 'to_rank' => 3, 'amount' => 2]),
        fn ($spans) => $spans->toMatchArray(['name' => 0, 'medal' => 1, 'to_rank' => 0, 'amount' => 0]),
        fn ($spans) => $spans->toMatchArray(['name' => 0, 'medal' => 1, 'to_rank' => 0, 'amount' => 1]),
    )
        // An Excel file has no shared cells, so a second amount would be added up twice.
        ->and(array_column(array_column($table->rows, 'cells'), 'amount'))->toBe([5000.0, null, null])
        ->and($table->totals['amount'])->toBe(5000.0)
        ->and(awardRows($org))->toHaveCount(2);
});

test('a shared cell that goes on over the next page is shown on both pages', function (): void {
    $org = Organization::factory()->create();
    $amit = rewardedAthlete($org);
    $medals = [wonMedal($amit, 'Judo'), wonMedal($amit, 'Karate'), wonMedal($amit, 'Wushu')];
    givenFor(promotionRecord($amit, ['cash_reward_amount' => 5000, 'cash_reward_date' => '2026-01-01', 'cash_reward_reference' => 'CASH-1']), ...$medals);
    $table = ReportTable::build(app(PromotionsRewardsReport::class), $org->id, []);

    $rowsOfPage = function (int $page) use ($table): array {
        request()->merge(['page' => $page]);

        return $table->forPage(2)['rows'];
    };

    expect(array_column(array_column($rowsOfPage(1), 'spans'), 'amount'))->toBe([2, 0])
        ->and($rowsOfPage(2))->toHaveCount(1)
        ->and($rowsOfPage(2)[0]['spans'])->toMatchArray(['name' => 1, 'medal' => 1, 'amount' => 1])
        ->and($rowsOfPage(2)[0]['cells'])->toMatchArray(['name' => 'Amit', 'amount' => 5000.0])
        ->and($rowsOfPage(3))->toBe([]);
});

test('a second cash award for the same medal gets its own row', function (): void {
    $org = Organization::factory()->create();
    $bina = rewardedAthlete($org);
    $judo = wonMedal($bina, 'Judo');

    foreach ([1000, 2000] as $amount) {
        givenFor(promotionRecord($bina, ['cash_reward_amount' => $amount, 'cash_reward_date' => '2026-01-01', 'cash_reward_reference' => "R-{$amount}"]), $judo);
    }

    $table = ReportTable::build(app(PromotionsRewardsReport::class), $org->id, []);

    expect(array_column(array_column($table->rows, 'cells'), 'amount'))->toBe([1000.0, 2000.0])
        ->and($table->rows[0]['spans'])->toMatchArray(['medal' => 2, 'amount' => 1])
        ->and($table->totals['amount'])->toBe(3000.0);
});

test('a filter keeps everything that was given for the medal', function (array $filters, array $events): void {
    $org = Organization::factory()->create();
    $amit = rewardedAthlete($org);
    [$judo, $karate] = [wonMedal($amit, 'Judo'), wonMedal($amit, 'Karate')];
    givenFor(promotionRecord($amit, ['promotion_date' => '2026-03-01', 'to_rank' => 'HEAD_CONSTABLE']), $judo);
    givenFor(promotionRecord($amit, ['cash_reward_amount' => 5000, 'cash_reward_date' => '2026-01-01', 'cash_reward_reference' => 'CASH-1']), $judo);
    givenFor(promotionRecord($amit, ['cash_reward_amount' => 700, 'cash_reward_date' => '2026-01-02', 'cash_reward_reference' => 'CASH-2']), $karate);

    $rows = awardRows($org, ['group_by' => PromotionsRewardsReport::BY_MEDAL, ...$filters]);

    expect($rows->pluck('medal.event')->all())->toBe($events)
        ->and($rows->first()['amount'])->toBe(5000.0);
})->with([
    'nothing' => [[], ['Judo', 'Karate']],
    'promotions' => [['status' => 'PROMOTION'], ['Judo']],
    'promotion and cash' => [['status' => 'PROMOTION_AND_CASH'], ['Judo']],
    'the order of the promotion' => [['from_date' => '2026-03-01'], ['Judo']],
    'cash awards' => [['status' => 'CASH_AWARD'], ['Judo', 'Karate']],
]);

test('an award without a medal, or only for one of the tier Other, still has a row', function (): void {
    $org = Organization::factory()->create();
    $bina = rewardedAthlete($org);
    $other = TournamentTier::query()->firstOrCreate(['code' => 'OTHER'], ['label_hi' => 'अन्य', 'label_en' => 'Other', 'weight' => 0]);
    $reward = ['cash_reward_amount' => 100, 'cash_reward_date' => '2026-01-01', 'cash_reward_reference' => 'R'];
    promotionRecord($bina, $reward);
    givenFor(promotionRecord($bina, $reward), wonMedal($bina, 'Local cup', tierId: $other->id));

    $rows = awardRows($org, ['group_by' => PromotionsRewardsReport::BY_MEDAL]);

    expect($rows->pluck('medal')->all())->toBe([null, null])
        ->and($rows->pluck('amount')->all())->toBe([100.0, 100.0]);
});

test('by date, each row names the medals it was given for', function (): void {
    $org = Organization::factory()->create();
    $amit = rewardedAthlete($org);
    givenFor(promotionRecord($amit, ['promotion_date' => '2026-03-01', 'to_rank' => 'HEAD_CONSTABLE']), wonMedal($amit, 'Judo'));

    expect(awardRows($org)->pluck('given_for')->all())->toBe([__('GOLD').', Judo, National Games']);
});

test('by rank, the ranks are in their order with the numbers and the amount', function (): void {
    ['org' => $org] = promotionsRewardsSetup();

    [$constable, $headConstable, $total] = app(PromotionsRewardsReport::class)
        ->run($org->id, ['group_by' => PromotionsRewardsReport::BY_RANK])->all();

    expect($constable)->toMatchArray(['rank' => 'Constable', 'people' => 1, 'PROMOTION' => 0, 'CASH_AWARD' => 1, 'COMMENDATION' => 1, 'amount' => 2500.0])
        ->and($headConstable)->toMatchArray(['rank' => 'Head Constable', 'people' => 1, 'PROMOTION' => 1, 'CASH_AWARD' => 2, 'amount' => 51000.5])
        ->and($total)->toMatchArray(['is_total' => true, 'people' => 2, 'PROMOTION' => 1, 'CASH_AWARD' => 3, 'COMMENDATION' => 1, 'amount' => 53500.5]);
});

test('the filters limit the rows', function (array $filters, int $count): void {
    ['org' => $org] = promotionsRewardsSetup();

    expect(awardRows($org, $filters))->toHaveCount($count);
})->with([
    'type' => [['status' => 'CASH_AWARD'], 3],
    'rank' => [['rank' => 'CONSTABLE'], 2],
    'order number' => [['order_reference' => 'cash-'], 2],
    'from a date' => [['from_date' => '2026-03-01'], 2],
    'up to a date, without the undated' => [['to_date' => '2026-02-01'], 2],
    'name' => [['member_name' => 'Bina'], 2],
    'PNO' => [['pno' => '111'], 3],
]);

test('what is not a reward of an athlete is left out', function (): void {
    ['org' => $org, 'amit' => $amit, 'bina' => $bina, 'tournament' => $tournament] = promotionsRewardsSetup();
    promotionsRewardsSetup();

    // Nothing was given for this medal.
    medalBenefit($amit, ['benefit_type' => 'NONE']);
    // Copied from the coach profile of the same person.
    promotionRecord($amit, ['promotion_date' => '2026-05-01', 'to_rank' => 'HEAD_CONSTABLE'])->forceFill(['source' => 'synced'])->save();
    $tournament->delete();
    $bina->delete();

    expect(awardRows($org)->pluck('order_reference')->all())->toBe(['CASH-9', 'PHQ Order 45']);
});

test('without records every tab is empty', function (string $groupBy): void {
    $table = ReportTable::build(app(PromotionsRewardsReport::class), Organization::factory()->create()->id, ['group_by' => $groupBy]);

    expect($table->rows)->toBe([])->and($table->totals)->toBeNull();
})->with(['medal', 'date', 'rank']);

test('the page shows the total, the print names the filters and the Excel file downloads', function (): void {
    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);
    promotionsRewardsSetup(Organization::findOrFail($user->organization_id));

    $this->actingAs($user)
        ->get(route('reports.show', ['key' => 'promotions-rewards']))
        ->assertInertia(fn ($page) => $page
            ->where('filters.group_by', 'medal')
            ->where('table.pagination.total', 4)
            ->has('table.rows', 4)
            ->where('table.totals.amount', 53500.5));

    $this->get(route('reports.show', ['key' => 'promotions-rewards', 'group_by' => 'date', 'per_page' => 25]))
        ->assertInertia(fn ($page) => $page
            ->has('table.rows', 5)
            ->where('table.pagination.total', 5)
            ->where('table.totals.name', 'Total')
            ->where('table.totals.amount', 53500.5)
            ->where('statuses', PromotionsRewardsReport::STATUSES));

    $this->get(route('reports.print', ['key' => 'promotions-rewards', 'rank' => 'CONSTABLE', 'order_reference' => 'CASH']))
        ->assertInertia(fn ($page) => $page
            ->has('table.rows', 1)
            ->where('filterLines', ['Rank: Constable', 'Order reference: CASH']));

    $this->get(route('reports.export', ['key' => 'promotions-rewards', 'format' => 'xlsx', 'group_by' => 'rank']))
        ->assertOk()
        ->assertDownload('promotions-and-rewards-'.now()->format('Y-m-d').'.xlsx');
});

test('a promotion and a cash reward of a coach for the same event are one row, with the medals of the team', function (): void {
    $org = signedInOrganization();
    ['coach' => $coach, 'team' => $team, 'medal' => $medal] = coachWithMedals($org);
    coachedFor(coachRecord($coach, ['promotion_date' => '2026-03-01', 'to_rank' => 'HEAD_CONSTABLE', 'reason' => 'PHQ 77']), $medal);
    coachedFor(coachRecord($coach, ['cash_reward_amount' => 20000, 'cash_reward_date' => '2026-03-02', 'cash_reward_reference' => 'CASH-7']), $medal);

    $table = ReportTable::build(app(PromotionsRewardsReport::class), $org->id, []);

    expect($table->rows)->toHaveCount(1)
        ->and($table->rows[0])->toMatchArray(['member_id' => $coach->id, 'role' => 'COACH'])
        ->and($table->rows[0]['cells'])->toMatchArray([
            'name' => 'Chetan',
            'role' => __('Coach'),
            'current_rank' => 'Head Constable',
            'medal' => __('GOLD').' ×2, '.__('SILVER'),
            'event' => 'Judo',
            'team' => $team->name,
            'given' => __('PROMOTION').' + '.__('CASH_AWARD'),
            'from_rank' => 'Constable',
            'to_rank' => 'Head Constable',
            'promotion_order' => 'PHQ 77',
            'amount' => 20000.0,
            'cash_order' => 'CASH-7',
        ]);

    // The reward was given before the coach had the present rank.
    expect(awardRows($org, ['status' => 'CASH_AWARD'])->pluck('rank')->all())->toBe(['Constable']);
});

test('a reward of a coach for all events of a tournament has the medals of all of them', function (): void {
    $org = signedInOrganization();
    ['coach' => $coach, 'medal' => $medal] = coachWithMedals($org);
    coachedFor(coachRecord($coach, ['cash_reward_amount' => 100, 'cash_reward_date' => '2026-03-02']), $medal, isForAllEvents: true);

    $medal = awardRows($org, ['group_by' => PromotionsRewardsReport::BY_MEDAL])->sole()['medal'];

    expect($medal['event'])->toBe(__('All Events'))->and($medal['medal'])->toBe(__('GOLD').' ×2, '.__('SILVER'));
});

test('more coaches do not need more queries', function (): void {
    $org = signedInOrganization();
    $addCoach = function () use ($org): void {
        $medal = coachedMedal(['organization' => $org]);
        $coach = Coach::factory()->create(['organization_id' => $org->id]);
        CoachAssignment::factory()->create(['coach_id' => $coach->id, 'team_id' => $medal->participation->team_id, 'session_id' => $medal->participation->session_id]);
        coachedFor(coachRecord($coach, ['cash_reward_amount' => 100, 'cash_reward_date' => '2026-03-02']), $medal);
    };
    $countQueries = function () use ($org): int {
        // Each count stands for a new request, which reads the ranks again.
        app()->forgetScopedInstances();
        DB::flushQueryLog();
        DB::enableQueryLog();
        expect(awardRows($org))->not->toBeEmpty();
        DB::disableQueryLog();

        return count(DB::getQueryLog());
    };

    $addCoach();
    $withOneCoach = $countQueries();
    $addCoach();
    $addCoach();

    expect(awardRows($org))->toHaveCount(3)
        ->and($countQueries())->toBe($withOneCoach);
});

test('the role filter separates athletes and coaches with the same id', function (?string $role, array $names): void {
    $org = signedInOrganization();
    $amit = rewardedAthlete($org);
    $coach = Coach::factory()->create(['id' => $amit->id, 'organization_id' => $org->id, 'full_name' => 'Amit']);
    $reward = ['cash_reward_amount' => 100, 'cash_reward_date' => '2026-01-01'];
    promotionRecord($amit, $reward);
    coachRecord($coach, $reward);

    $table = ReportTable::build(app(PromotionsRewardsReport::class), $org->id, ['role' => $role]);

    expect(array_column($table->rows, 'role'))->toBe($names)
        ->and(array_column(array_column($table->rows, 'spans'), 'name'))->each->toBe(1);
})->with([
    'both' => [null, ['ATHLETE', 'COACH']],
    'athletes' => ['ATHLETE', ['ATHLETE']],
    'coaches' => ['COACH', ['COACH']],
]);

test('someone who is an athlete and a coach has each award once and counts as one person', function (): void {
    $org = signedInOrganization();
    $amit = rewardedAthlete($org);
    $coach = Coach::factory()->withMember($amit)->create(['organization_id' => $org->id]);
    coachRecord($coach, ['promotion_date' => '2026-03-01', 'to_rank' => 'HEAD_CONSTABLE']);
    // The copies on the other profile.
    promotionRecord($amit, ['promotion_date' => '2026-03-01', 'to_rank' => 'HEAD_CONSTABLE'])->forceFill(['source' => 'synced'])->save();
    promotionRecord($amit, ['promotion_date' => '2026-02-01', 'to_rank' => 'HEAD_CONSTABLE']);
    coachRecord($coach, ['promotion_date' => '2026-02-01', 'to_rank' => 'HEAD_CONSTABLE'])->forceFill(['source' => 'synced'])->save();

    expect(awardRows($org, ['group_by' => PromotionsRewardsReport::BY_RANK])->sole())
        ->toMatchArray(['people' => 1, 'PROMOTION' => 2]);
});

test('the filters work for coaches, and those deleted or of another organisation are left out', function (): void {
    $org = signedInOrganization();
    $sport = Sport::factory()->create(['organization_id' => $org->id]);
    ['coach' => $coach] = coachWithMedals($org);
    $coach->sports()->attach($sport->id);
    $reward = ['cash_reward_amount' => 100, 'cash_reward_date' => '2026-01-01'];
    coachRecord($coach, $reward);
    coachRecord(Coach::factory()->create(['organization_id' => $org->id, 'full_name' => 'Dev', 'pno' => '444']), $reward);
    $deleted = Coach::factory()->create(['organization_id' => $org->id, 'full_name' => 'Chetan']);
    coachRecord($deleted, $reward);
    $deleted->delete();

    expect(awardRows($org))->toHaveCount(2)
        ->and(awardRows($org, ['sport_id' => $sport->id])->pluck('name')->all())->toBe(['Chetan'])
        ->and(awardRows($org, ['member_name' => 'Chetan'])->pluck('pno')->all())->toBe(['333'])
        ->and(awardRows($org, ['pno' => '444'])->pluck('name')->all())->toBe(['Dev'])
        ->and(awardRows(Organization::factory()->create()))->toBeEmpty();

    $this->get(route('reports.print', ['key' => 'promotions-rewards', 'role' => 'COACH']))
        ->assertInertia(fn ($page) => $page->has('table.rows', 2)->where('filterLines', [__('Role').': '.__('Coach')]));
});
