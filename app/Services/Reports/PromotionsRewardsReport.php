<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\RankLabels;
use App\Support\Reports\Awards;
use App\Support\Reports\AwardsByMedal;
use App\Support\Reports\Posting;
use App\Support\Reports\ReportColumn;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;

/**
 * Promotions and Rewards: what each medal brought the athlete or coach, every order, or the numbers per rank.
 *
 * @phpstan-import-type Award from Awards
 * @phpstan-import-type AwardMedal from Awards
 * @phpstan-import-type MedalAwards from AwardsByMedal
 */
class PromotionsRewardsReport implements Report
{
    /** One row per person and medal, with the promotion and the cash award next to each other. */
    public const BY_MEDAL = 'medal';

    /** One row per promotion or reward, the newest first. */
    public const BY_DATE = 'date';

    public const BY_RANK = 'rank';

    /** Medals that brought a promotion as well as a cash award. */
    private const PROMOTION_AND_CASH = 'PROMOTION_AND_CASH';

    public const STATUSES = [self::PROMOTION_AND_CASH, ...Awards::TYPES];

    public function __construct(
        private readonly Awards $awards,
        private readonly RankLabels $ranks,
    ) {}

    /** @return array<string, list<mixed>> The filters of this report, besides the sport. */
    public static function filterRules(): array
    {
        return [
            'group_by' => ['nullable', 'string', Rule::in([self::BY_MEDAL, self::BY_DATE, self::BY_RANK])],
            'status' => ['nullable', 'string', Rule::in(self::STATUSES)],
            'role' => ['nullable', 'string', Rule::in(array_keys(Awards::ROLES))],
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
     * The rows of the tab and a total.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, covariant array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        $groupBy = $filters['group_by'] ?? self::BY_MEDAL;
        $medals = $this->medals($orgId, $filters);

        if ($medals->isEmpty()) {
            return collect();
        }

        if ($groupBy === self::BY_MEDAL) {
            $rows = AwardsByMedal::rows($medals);

            return $rows->concat([['is_total' => true, 'name' => __('Total'), 'amount' => $this->sum($rows)]]);
        }

        $awards = $this->matchingAwards($medals, $filters);
        $rows = $groupBy === self::BY_RANK ? $this->rankRows($awards) : $this->dateRows($awards);

        return $rows->concat([[
            ...$this->count($awards),
            'is_total' => true,
            'name' => __('Total'),
            'rank' => $groupBy === self::BY_RANK ? __('Total') : null,
        ]]);
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        return match ($filters['group_by'] ?? self::BY_MEDAL) {
            self::BY_DATE => $this->dateColumns(),
            self::BY_RANK => $this->rankColumns(),
            default => $this->medalColumns(),
        };
    }

    /** @return list<ReportColumn> */
    private function medalColumns(): array
    {
        $person = __('People');
        $medal = __('Medal');
        $promotion = __('Promotion');
        $cash = __('CASH_AWARD');

        return [
            new ReportColumn('name', __('Name'), group: $person, required: true, type: ReportColumn::PROFILE, memberIdPath: 'id', sharedBy: 'person'),
            new ReportColumn('role', __('Role'), group: $person, sharedBy: 'person', format: self::roleName(...)),
            new ReportColumn('pno', __('PNO'), group: $person, sharedBy: 'person'),
            new ReportColumn('current_rank', __('Current rank'), group: $person, hiddenByDefault: true, sharedBy: 'person'),
            new ReportColumn('posting', __('Posting'), group: $person, hiddenByDefault: true, sharedBy: 'person'),
            new ReportColumn('medal', $medal, 'medal.medal', group: $medal, type: ReportColumn::MEDAL, sharedBy: 'medal'),
            new ReportColumn('sport', __('Sport'), 'medal.sport', group: $medal, hiddenByDefault: true, sharedBy: 'medal'),
            new ReportColumn('event', __('Event'), 'medal.event', group: $medal, sharedBy: 'medal'),
            new ReportColumn('tournament', __('Tournament'), 'medal.tournament', group: $medal, sharedBy: 'medal'),
            new ReportColumn('team', __('Team'), 'medal.team', group: $medal, hiddenByDefault: true, sharedBy: 'medal'),
            new ReportColumn('given', __('Given')),
            new ReportColumn('from_rank', __('Promoted from'), 'promotion.from_rank', group: $promotion, sharedBy: 'promotion'),
            new ReportColumn('to_rank', __('Promoted to'), 'promotion.rank', group: $promotion, sharedBy: 'promotion'),
            new ReportColumn('promotion_date', __('Promotion date'), 'promotion.date', group: $promotion, sharedBy: 'promotion', format: ReportColumn::dateText(...)),
            new ReportColumn('promotion_order', __('Order number / Reason'), 'promotion.order_reference', group: $promotion, sharedBy: 'promotion'),
            new ReportColumn('amount', __('Cash amount (₹)'), group: $cash, type: ReportColumn::AMOUNT, sharedBy: 'cash'),
            new ReportColumn('cash_date', __('Reward date'), 'cash.date', group: $cash, sharedBy: 'cash', format: ReportColumn::dateText(...)),
            new ReportColumn('cash_order', __('Order reference'), 'cash.order_reference', group: $cash, sharedBy: 'cash'),
        ];
    }

    /** @return list<ReportColumn> */
    private function dateColumns(): array
    {
        return [
            new ReportColumn('date', __('Date'), format: ReportColumn::dateText(...)),
            new ReportColumn('name', __('Name'), required: true, type: ReportColumn::PROFILE, memberIdPath: 'id'),
            new ReportColumn('role', __('Role'), format: self::roleName(...)),
            new ReportColumn('pno', __('PNO')),
            new ReportColumn('posting', __('Posting'), hiddenByDefault: true),
            new ReportColumn('type', __('Type'), format: ReportColumn::codeName(...)),
            new ReportColumn('given_for', __('Given for')),
            new ReportColumn('from_rank', __('Promoted from')),
            new ReportColumn('rank', __('Rank')),
            new ReportColumn('amount', __('Cash amount (₹)'), type: ReportColumn::AMOUNT),
            new ReportColumn('order_reference', __('Order number / Reason')),
            new ReportColumn('remarks', __('Remarks'), hiddenByDefault: true),
        ];
    }

    /** @return list<ReportColumn> */
    private function rankColumns(): array
    {
        return [
            new ReportColumn('rank', __('Rank'), required: true),
            new ReportColumn('people', __('People')),
            ...array_map(fn (string $type): ReportColumn => new ReportColumn($type, __($type)), Awards::TYPES),
            new ReportColumn('amount', __('Cash amount (₹)'), type: ReportColumn::AMOUNT),
        ];
    }

    /**
     * The medals with an award that matches the filters. They keep everything
     * that was given for them: a promotion does not hide the cash award.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, covariant MedalAwards>
     */
    private function medals(int $orgId, array $filters): Collection
    {
        $needsBoth = ($filters['status'] ?? null) === self::PROMOTION_AND_CASH;

        return AwardsByMedal::group($this->awards->get($orgId, $filters))
            ->filter(fn (array $medal): bool => ! $needsBoth || AwardsByMedal::hasBoth($medal))
            ->filter(fn (array $medal): bool => array_any(
                AwardsByMedal::awards($medal),
                fn (array $award): bool => $this->matches($award, $filters),
            ))
            ->values();
    }

    /**
     * The awards that match the filters, each once, also when it was given for several medals.
     *
     * @param  Collection<int, covariant MedalAwards>  $medals
     * @param  array<string, mixed>  $filters
     * @return Collection<int, covariant Award>
     */
    private function matchingAwards(Collection $medals, array $filters): Collection
    {
        return $medals
            ->flatMap(AwardsByMedal::awards(...))
            ->unique('key')
            ->filter(fn (array $award): bool => $this->matches($award, $filters))
            ->values();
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

        return (in_array($type, [null, self::PROMOTION_AND_CASH], true) || $award['type'] === $type)
            && ($rank === null || $award['rank'] === $this->ranks->label($rank))
            && ($order === null || mb_stripos((string) $award['order_reference'], $order) !== false)
            && ($from === null || $award['date'] >= $from)
            // Without a date it is not known to be inside the period.
            && ($to === null || ($award['date'] !== null && $award['date'] <= $to));
    }

    /**
     * @param  Collection<int, covariant Award>  $awards
     * @return Collection<int, covariant array<string, mixed>>
     */
    private function dateRows(Collection $awards): Collection
    {
        return $awards
            ->sortBy([
                fn (array $a, array $b): int => $b['date'] <=> $a['date'],
                fn (array $a, array $b): int => strcmp($a['name'], $b['name']),
            ])
            ->map(fn (array $award): array => [
                ...$award,
                'given_for' => implode('; ', array_map(
                    fn (array $medal): string => "{$medal['medal']}, {$medal['event']}, {$medal['tournament']}",
                    $award['medals'],
                )),
            ])
            ->values();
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
            'people' => $awards->unique('person')->count(),
            'amount' => $this->sum($awards),
        ];

        foreach (Awards::TYPES as $type) {
            $counts[$type] = $types->get($type, 0);
        }

        return $counts;
    }

    private static function roleName(string $role): string
    {
        return __(Awards::ROLES[$role]);
    }

    /** @param  Collection<int, covariant array<string, mixed>>  $rows */
    private function sum(Collection $rows): float
    {
        return round((float) $rows->sum('amount'), 2);
    }
}
