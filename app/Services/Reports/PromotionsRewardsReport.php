<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Models\Achievement;
use App\Support\RankLabels;
use App\Support\Reports\Athletes;
use App\Support\Reports\Posting;
use App\Support\Reports\ReportColumn;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;
use stdClass;

/**
 * Promotions and Rewards: what each athlete was given, or the numbers per rank.
 *
 * @phpstan-type Award array{id: int, name: string, pno: string|null, posting: string|null, type: string, date: string|null, rank: string|null, from_rank: string|null, amount: float|null, order_reference: string|null, remarks: string|null}
 */
class PromotionsRewardsReport implements Report
{
    /** Every promotion and reward, the newest first. */
    public const BY_DATE = 'date';

    public const BY_RANK = 'rank';

    private const PROMOTION = 'PROMOTION';

    private const CASH_AWARD = 'CASH_AWARD';

    /** The types of a medal benefit. NONE is left out: it records that nothing was given. */
    public const TYPES = [self::PROMOTION, 'OUT_OF_TURN_PROMOTION', self::CASH_AWARD, 'COMMENDATION', 'OTHER'];

    public function __construct(private readonly RankLabels $ranks) {}

    /** @return array<string, list<mixed>> The filters of this report, besides the sport. */
    public static function filterRules(): array
    {
        return [
            'group_by' => ['nullable', 'string', Rule::in([self::BY_DATE, self::BY_RANK])],
            'status' => ['nullable', 'string', Rule::in(self::TYPES)],
            'rank' => ['nullable', 'string', 'max:100'],
            'posting' => ['nullable', 'string', Posting::RULE],
            'member_name' => ['nullable', 'string', 'max:100'],
            'pno' => ['nullable', 'string', 'max:20'],
            'order_reference' => ['nullable', 'string', 'max:100'],
            // This format sorts like the date, so the rows can be compared as text.
            'from_date' => ['nullable', 'date_format:Y-m-d'],
            'to_date' => ['nullable', 'date_format:Y-m-d'],
        ];
    }

    /**
     * One row per promotion or reward, or one per rank, and a total.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        $isByRank = ($filters['group_by'] ?? null) === self::BY_RANK;
        $awards = $this->promotionRecords($orgId, $filters)
            ->concat($this->medalBenefits($orgId, $filters))
            ->filter(fn (array $award): bool => $this->matches($award, $filters))
            ->sortBy([
                fn (array $a, array $b): int => $b['date'] <=> $a['date'],
                fn (array $a, array $b): int => strcmp($a['name'], $b['name']),
            ])
            ->values();

        if ($awards->isEmpty()) {
            return collect();
        }

        return ($isByRank ? $this->rankRows($awards) : $awards)->concat([[
            ...$this->count($awards),
            'is_total' => true,
            'name' => __('Total'),
            'rank' => $isByRank ? __('Total') : null,
        ]]);
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        $amount = new ReportColumn('amount', __('Cash amount (₹)'), type: ReportColumn::AMOUNT);

        if (($filters['group_by'] ?? null) === self::BY_RANK) {
            return [
                new ReportColumn('rank', __('Rank'), required: true),
                new ReportColumn('athletes', __('Athletes')),
                ...array_map(fn (string $type): ReportColumn => new ReportColumn($type, __($type)), self::TYPES),
                $amount,
            ];
        }

        return [
            new ReportColumn('date', __('Date'), format: ReportColumn::dateText(...)),
            new ReportColumn('name', __('Name'), required: true, type: ReportColumn::PROFILE, memberIdPath: 'id'),
            new ReportColumn('pno', __('PNO')),
            new ReportColumn('posting', __('Posting'), hiddenByDefault: true),
            new ReportColumn('type', __('Type'), format: ReportColumn::codeName(...)),
            new ReportColumn('from_rank', __('Promoted from')),
            new ReportColumn('rank', __('Rank')),
            $amount,
            new ReportColumn('order_reference', __('Order number / Reason')),
            new ReportColumn('remarks', __('Remarks'), hiddenByDefault: true),
        ];
    }

    /**
     * The records of the promotions tab of an athlete. Those copied from the
     * athlete's coach profile are left out there too, as they belong to the coach.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, covariant Award>
     */
    private function promotionRecords(int $orgId, array $filters): Collection
    {
        return Athletes::query($orgId, $filters)
            ->join('member_promotions as p', 'p.member_id', '=', 'm.id')
            ->where('p.source', 'native')
            ->addSelect([
                'p.record_type', 'p.promotion_date', 'p.from_rank', 'p.to_rank', 'p.reason', 'p.remarks',
                'p.cash_reward_amount', 'p.cash_reward_date', 'p.cash_reward_reference', 'p.cash_reward_remarks',
            ])
            ->orderBy('p.id')
            ->get()
            ->flatMap($this->awardsOfRecord(...));
    }

    /**
     * A record can hold a promotion and a cash reward, each with its own date and order.
     *
     * @return list<Award>
     */
    private function awardsOfRecord(stdClass $record): array
    {
        $awards = [];

        if ($record->record_type !== 'reward') {
            $awards[] = $this->award($record, self::PROMOTION, [
                'date' => $record->promotion_date,
                'rank' => $record->to_rank,
                'from_rank' => $record->from_rank,
                // The form asks for the order number and the reason in one field.
                'order_reference' => $record->reason,
                'remarks' => $record->remarks,
            ]);
        }

        if ($record->record_type !== 'promotion') {
            $awards[] = $this->award($record, self::CASH_AWARD, [
                'date' => $record->cash_reward_date,
                'rank' => $record->to_rank,
                'amount' => $record->cash_reward_amount,
                'order_reference' => $record->cash_reward_reference,
                'remarks' => $record->cash_reward_remarks,
            ]);
        }

        return $awards;
    }

    /**
     * What was given for one medal.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, covariant Award>
     */
    private function medalBenefits(int $orgId, array $filters): Collection
    {
        return Athletes::query($orgId, $filters)
            ->join('participations as p', 'p.member_id', '=', 'm.id')
            ->join('events as e', 'e.id', '=', 'p.event_id')
            ->join('tournaments as t', 't.id', '=', 'e.tournament_id')
            ->join('achievements as a', 'a.participation_id', '=', 'p.id')
            ->join('achievement_benefits as b', 'b.benefitable_id', '=', 'a.id')
            ->where('b.benefitable_type', (new Achievement)->getMorphClass())
            ->whereIn('b.benefit_type', self::TYPES)
            ->whereNull('t.deleted_at')
            ->addSelect([
                'b.benefit_type', 'b.benefit_date', 'b.promoted_from_rank', 'b.promoted_to_rank',
                'b.cash_amount', 'b.order_reference', 'b.remarks',
            ])
            ->orderBy('b.id')
            ->get()
            ->map(fn (stdClass $benefit): array => $this->award($benefit, $benefit->benefit_type, [
                'date' => $benefit->benefit_date,
                'rank' => $benefit->promoted_to_rank,
                'from_rank' => $benefit->promoted_from_rank,
                'amount' => $benefit->cash_amount,
                'order_reference' => $benefit->order_reference,
                'remarks' => $benefit->remarks,
            ]));
    }

    /**
     * @param  stdClass  $athlete  A record of Athletes::query().
     * @param  array{date: string|null, rank: string|null, from_rank?: string|null, amount?: string|float|null, order_reference: string|null, remarks: string|null}  $details
     * @return Award
     */
    private function award(stdClass $athlete, string $type, array $details): array
    {
        $amount = $details['amount'] ?? null;

        return [
            'id' => $athlete->id,
            'name' => $athlete->name,
            'pno' => $athlete->pno,
            'posting' => $athlete->posting,
            'type' => $type,
            'date' => $details['date'] === null ? null : substr($details['date'], 0, 10),
            // Without a rank in the record, the one the athlete has now is the best known.
            'rank' => $this->ranks->label($details['rank'] ?: $athlete->rank),
            'from_rank' => $this->ranks->label($details['from_rank'] ?? null),
            'amount' => $amount === null ? null : (float) $amount,
            'order_reference' => $details['order_reference'],
            'remarks' => $details['remarks'],
        ];
    }

    /**
     * @param  Award  $award
     * @param  array<string, mixed>  $filters
     */
    private function matches(array $award, array $filters): bool
    {
        $type = $filters['status'] ?? null;
        $rank = $filters['rank'] ?? null;
        $order = $filters['order_reference'] ?? null;
        $from = $filters['from_date'] ?? null;
        $to = $filters['to_date'] ?? null;

        return ($type === null || $award['type'] === $type)
            && ($rank === null || $award['rank'] === $this->ranks->label($rank))
            && ($order === null || mb_stripos((string) $award['order_reference'], $order) !== false)
            && ($from === null || $award['date'] >= $from)
            // Without a date it is not known to be inside the period.
            && ($to === null || ($award['date'] !== null && $award['date'] <= $to));
    }

    /**
     * The numbers per rank, in the order of ranks.
     *
     * @param  Collection<int, covariant Award>  $awards
     * @return Collection<int, covariant array<string, mixed>>
     */
    private function rankRows(Collection $awards): Collection
    {
        return $awards
            ->groupBy(fn (array $award): string => (string) $award['rank'])
            ->map(fn (Collection $group, string $rank): array => ['rank' => $rank, ...$this->count($group)])
            ->sortBy(fn (array $row): int => $this->ranks->order($row['rank']))
            ->values();
    }

    /**
     * @param  Collection<int, covariant Award>  $awards
     * @return array<string, int|float>
     */
    private function count(Collection $awards): array
    {
        $types = $awards->countBy('type');
        $counts = [
            'athletes' => $awards->unique('id')->count(),
            'amount' => round((float) $awards->sum('amount'), 2),
        ];

        foreach (self::TYPES as $type) {
            $counts[$type] = $types->get($type, 0);
        }

        return $counts;
    }
}
