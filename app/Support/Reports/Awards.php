<?php

declare(strict_types=1);

namespace App\Support\Reports;

use App\Models\Achievement;
use App\Models\Participation;
use App\Support\RankLabels;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use stdClass;

/**
 * What the athletes were given: promotions, cash rewards and medal benefits,
 * each with the medals it was given for. Only a cash award has an amount.
 *
 * @phpstan-type AwardMedal array{event_id: int, event: string, sport: string|null, tournament: string, date: string|null, medal_type: string|null, medal: string}
 * @phpstan-type Award array{key: string, source: string, id: int, name: string, pno: string|null, posting: string|null, current_rank: string|null, type: string, date: string|null, rank: string|null, from_rank: string|null, amount: float|null, order_reference: string|null, remarks: string|null, medals: list<AwardMedal>}
 */
class Awards
{
    public const PROMOTION = 'PROMOTION';

    public const OUT_OF_TURN_PROMOTION = 'OUT_OF_TURN_PROMOTION';

    public const CASH_AWARD = 'CASH_AWARD';

    public const PROMOTIONS = [self::PROMOTION, self::OUT_OF_TURN_PROMOTION];

    /** The types of a medal benefit. NONE is left out: it records that nothing was given. */
    public const TYPES = [...self::PROMOTIONS, self::CASH_AWARD, 'COMMENDATION', 'OTHER'];

    public function __construct(private readonly RankLabels $ranks) {}

    /**
     * @param  array<string, mixed>  $filters  Those of Athletes::query().
     * @return Collection<int, covariant Award>
     */
    public function get(int $orgId, array $filters): Collection
    {
        return $this->fromRecords($orgId, $filters)->concat($this->fromBenefits($orgId, $filters));
    }

    /**
     * The records of the promotions tab of an athlete. Those copied from the
     * athlete's coach profile are left out there too, as they belong to the coach.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, covariant Award>
     */
    private function fromRecords(int $orgId, array $filters): Collection
    {
        $medals = $this->medalsOfRecords($orgId);

        return Athletes::query($orgId, $filters)
            ->join('member_promotions as p', 'p.member_id', '=', 'm.id')
            ->where('p.source', 'native')
            ->addSelect([
                'p.id as record_id', 'p.record_type', 'p.promotion_date', 'p.from_rank', 'p.to_rank', 'p.reason', 'p.remarks',
                'p.cash_reward_amount', 'p.cash_reward_date', 'p.cash_reward_reference', 'p.cash_reward_remarks',
            ])
            ->orderBy('p.id')
            ->get()
            ->flatMap(fn (stdClass $record): array => $this->awardsOfRecord($record, $medals[$record->record_id] ?? []));
    }

    /**
     * A record can hold a promotion and a cash reward, each with its own date and order.
     *
     * @param  list<AwardMedal>  $medals
     * @return list<Award>
     */
    private function awardsOfRecord(stdClass $record, array $medals): array
    {
        $source = "record:{$record->record_id}";
        $awards = [];

        if ($record->record_type !== 'reward') {
            $awards[] = $this->award($record, $source, self::PROMOTION, $medals, [
                'date' => $record->promotion_date,
                'rank' => $record->to_rank,
                'from_rank' => $record->from_rank,
                // The form asks for the order number and the reason in one field.
                'order_reference' => $record->reason,
                'remarks' => $record->remarks,
            ]);
        }

        if ($record->record_type !== 'promotion') {
            $awards[] = $this->award($record, $source, self::CASH_AWARD, $medals, [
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
     * What was recorded on the medal itself.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, covariant Award>
     */
    private function fromBenefits(int $orgId, array $filters): Collection
    {
        $query = Athletes::query($orgId, $filters)
            ->join('participations as p', 'p.member_id', '=', 'm.id')
            ->join('achievements as a', 'a.participation_id', '=', 'p.id')
            ->join('achievement_benefits as b', 'b.benefitable_id', '=', 'a.id')
            ->where('b.benefitable_type', (new Achievement)->getMorphClass())
            ->whereIn('b.benefit_type', self::TYPES)
            ->addSelect([
                'b.id as benefit_id', 'b.benefit_type', 'b.benefit_date', 'b.promoted_from_rank', 'b.promoted_to_rank',
                'b.cash_amount', 'b.order_reference', 'b.remarks',
            ]);

        return $this->withEvent($query)
            ->whereNull('t.deleted_at')
            ->orderBy('b.id')
            ->get()
            ->flatMap($this->awardsOfBenefit(...));
    }

    /**
     * A promotion or a commendation can come with cash, which is then an award of its own.
     *
     * @return list<Award>
     */
    private function awardsOfBenefit(stdClass $benefit): array
    {
        $types = $benefit->cash_amount === null
            ? [$benefit->benefit_type]
            : array_values(array_unique([$benefit->benefit_type, self::CASH_AWARD]));

        return array_map(fn (string $type): array => $this->award($benefit, "benefit:{$benefit->benefit_id}", $type, [$this->medal($benefit)], [
            'date' => $benefit->benefit_date,
            'rank' => $benefit->promoted_to_rank,
            'from_rank' => in_array($type, self::PROMOTIONS, true) ? $benefit->promoted_from_rank : null,
            'amount' => $type === self::CASH_AWARD ? $benefit->cash_amount : null,
            'order_reference' => $benefit->order_reference,
            'remarks' => $benefit->remarks,
        ]), $types);
    }

    /**
     * The evidence of each record, by its id. As on the profile, the participation
     * and the medal of one event are one, and the tier "Other" does not count.
     *
     * @return array<int, list<AwardMedal>>
     */
    private function medalsOfRecords(int $orgId): array
    {
        $isParticipation = fn (Builder $query): Builder => $query->whereIn('pe.evidencable_type', ['participation', Participation::class]);

        $query = DB::table('promotion_evidences as pe')
            ->leftJoin('achievements as cited', fn ($join) => $join
                ->on('cited.id', '=', 'pe.evidencable_id')
                ->whereIn('pe.evidencable_type', ['achievement', Achievement::class]))
            ->join('participations as p', fn ($join) => $join
                ->on('p.id', '=', 'cited.participation_id')
                ->orWhere(fn ($query) => $isParticipation($query)->whereColumn('p.id', 'pe.evidencable_id')))
            ->leftJoin('achievements as a', 'a.participation_id', '=', 'p.id')
            ->select(['pe.member_promotion_id as record_id'])
            ->where('pe.organization_id', $orgId);

        return $this->withEvent($query)
            ->where(fn (Builder $query): Builder => $query->whereNull('tt.code')->orWhere('tt.code', '<>', 'OTHER'))
            ->orderBy('t.date_from')
            ->orderBy('e.id')
            ->get()
            ->unique(fn (stdClass $row): string => "{$row->record_id}:{$row->event_id}")
            ->groupBy('record_id')
            ->map(fn (Collection $rows): array => $rows->map($this->medal(...))->values()->all())
            ->all();
    }

    /** Adds the event of the participation (`p`) and its medal (`a`), as medal() reads them. */
    private function withEvent(Builder $query): Builder
    {
        return $query
            ->join('events as e', 'e.id', '=', 'p.event_id')
            ->join('tournaments as t', 't.id', '=', 'e.tournament_id')
            ->leftJoin('tournament_tiers as tt', 'tt.id', '=', 't.tier_id')
            ->leftJoin('sports as s', 's.id', '=', 'e.sport_id')
            ->addSelect([
                'a.medal_type', 'e.id as event_id', 'e.name as event_name', 's.name as sport_name',
                't.name as tournament_name', 't.date_from as tournament_date',
            ]);
    }

    /** @return AwardMedal */
    private function medal(stdClass $row): array
    {
        return [
            'event_id' => (int) $row->event_id,
            'event' => $row->event_name,
            'sport' => $row->sport_name,
            'tournament' => $row->tournament_name,
            'date' => $row->tournament_date,
            'medal_type' => $row->medal_type,
            // The app also accepts a participation without a medal as the reason.
            'medal' => $row->medal_type === null ? __('Participation only') : __($row->medal_type),
        ];
    }

    /**
     * @param  stdClass  $athlete  A record of Athletes::query().
     * @param  string  $source  The record or benefit that holds the award.
     * @param  list<AwardMedal>  $medals
     * @param  array{date: string|null, rank: string|null, from_rank?: string|null, amount?: string|float|null, order_reference: string|null, remarks: string|null}  $details
     * @return Award
     */
    private function award(stdClass $athlete, string $source, string $type, array $medals, array $details): array
    {
        $amount = $details['amount'] ?? null;

        return [
            'key' => "{$source}:{$type}",
            'source' => $source,
            'id' => $athlete->id,
            'name' => $athlete->name,
            'pno' => $athlete->pno,
            'posting' => $athlete->posting,
            'current_rank' => $this->ranks->label($athlete->rank),
            'type' => $type,
            'date' => $details['date'] === null ? null : substr($details['date'], 0, 10),
            // Without a rank in the record, the one the athlete has now is the best known.
            'rank' => $this->ranks->label($details['rank'] ?: $athlete->rank),
            'from_rank' => $this->ranks->label($details['from_rank'] ?? null),
            'amount' => $amount === null ? null : (float) $amount,
            'order_reference' => $details['order_reference'],
            'remarks' => $details['remarks'],
            'medals' => $medals,
        ];
    }
}
