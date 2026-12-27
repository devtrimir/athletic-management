<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\AchievementBenefit;
use App\Models\Event;
use App\Models\Member;
use App\Models\MemberPromotion;
use App\Models\Organization;
use App\Models\Participation;
use App\Models\Rank;
use App\Models\Tournament;
use App\Services\Reports\PromotionsRewardsReport;
use App\Support\Reports\ReportTable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Collection;

uses(RefreshDatabase::class);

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

/** @param  array<string, mixed>  $details */
function medalBenefit(Member $member, array $details): Tournament
{
    $tournament = Tournament::factory()->forOrganization(Organization::findOrFail($member->organization_id))->create();
    $participation = Participation::factory()
        ->forEvent(Event::factory()->forTournament($tournament)->create())
        ->create(['member_id' => $member->id]);

    // The factory would add a medal of another athlete.
    AchievementBenefit::query()->create([
        'organization_id' => $member->organization_id,
        'benefitable_type' => (new Achievement)->getMorphClass(),
        'benefitable_id' => Achievement::factory()->forParticipation($participation)->create()->id,
        ...$details,
    ]);

    return $tournament;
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
    Rank::query()->updateOrCreate(['code' => 'HEAD_CONSTABLE'], ['name' => 'Head Constable', 'short_name' => 'HC', 'rank_order' => 20, 'is_active' => true]);
    Rank::query()->updateOrCreate(['code' => 'CONSTABLE'], ['name' => 'Constable', 'short_name' => 'CT', 'rank_order' => 10, 'is_active' => true]);
    $amit = Member::factory()->create(['organization_id' => $org->id, 'full_name' => 'Amit', 'pno' => '111', 'rank' => 'HEAD_CONSTABLE']);
    $bina = Member::factory()->create(['organization_id' => $org->id, 'full_name' => 'Bina', 'pno' => '222', 'rank' => 'CONSTABLE']);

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

/** @return Collection<int, array<string, mixed>> Without the total. */
function awardRows(Organization $org, array $filters = []): Collection
{
    return app(PromotionsRewardsReport::class)->run($org->id, $filters)->reject(fn (array $row): bool => $row['is_total'] ?? false);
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

test('by rank, the ranks are in their order with the numbers and the amount', function (): void {
    ['org' => $org] = promotionsRewardsSetup();

    [$constable, $headConstable, $total] = app(PromotionsRewardsReport::class)
        ->run($org->id, ['group_by' => PromotionsRewardsReport::BY_RANK])->all();

    expect($constable)->toMatchArray(['rank' => 'Constable', 'athletes' => 1, 'PROMOTION' => 0, 'CASH_AWARD' => 1, 'COMMENDATION' => 1, 'amount' => 2500.0])
        ->and($headConstable)->toMatchArray(['rank' => 'Head Constable', 'athletes' => 1, 'PROMOTION' => 1, 'CASH_AWARD' => 2, 'amount' => 51000.5])
        ->and($total)->toMatchArray(['is_total' => true, 'athletes' => 2, 'PROMOTION' => 1, 'CASH_AWARD' => 3, 'COMMENDATION' => 1, 'amount' => 53500.5]);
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

test('without records both tabs are empty', function (string $groupBy): void {
    $table = ReportTable::build(app(PromotionsRewardsReport::class), Organization::factory()->create()->id, ['group_by' => $groupBy]);

    expect($table->rows)->toBe([])->and($table->totals)->toBeNull();
})->with(['date', 'rank']);

test('the page shows the total, the print names the filters and the Excel file downloads', function (): void {
    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);
    promotionsRewardsSetup(Organization::findOrFail($user->organization_id));

    $this->actingAs($user)
        ->get(route('reports.show', ['key' => 'promotions-rewards', 'per_page' => 25]))
        ->assertInertia(fn ($page) => $page
            ->has('table.rows', 5)
            ->where('table.pagination.total', 5)
            ->where('table.totals.name', 'Total')
            ->where('table.totals.amount', 53500.5)
            ->where('statuses', PromotionsRewardsReport::TYPES));

    $this->get(route('reports.print', ['key' => 'promotions-rewards', 'rank' => 'CONSTABLE', 'order_reference' => 'CASH']))
        ->assertInertia(fn ($page) => $page
            ->has('table.rows', 1)
            ->where('filterLines', ['Rank: Constable', 'Order reference: CASH']));

    $this->get(route('reports.export', ['key' => 'promotions-rewards', 'format' => 'xlsx', 'group_by' => 'rank']))
        ->assertOk()
        ->assertDownload('promotions-and-rewards-'.now()->format('Y-m-d').'.xlsx');
});
