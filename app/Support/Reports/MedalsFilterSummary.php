<?php

declare(strict_types=1);

namespace App\Support\Reports;

use App\Models\District;
use App\Models\Event;
use App\Models\ServiceStatus;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Tournament;
use App\Models\TournamentTier;
use App\Models\Unit;
use App\Support\GenderLabel;
use App\Support\RankLabels;

/** Names the filters of the medals report, which accept several values each. */
class MedalsFilterSummary
{
    public function __construct(private readonly RankLabels $ranks) {}

    /**
     * @param  array<string, mixed>  $filters  From `MedalsFilters::fromRequest()`.
     * @return list<string> Such as "Medal: Gold, Silver".
     */
    public function lines(int $orgId, array $filters): array
    {
        $statusNames = ServiceStatus::labels();
        $codes = fn (string $key): ?string => $this->join($filters[$key] ?? [], ReportColumn::codeName(...));
        $texts = fn (string $key): ?string => $this->join($filters[$key] ?? []);
        $inOrganisation = fn (string $model, string $key): ?string => $this->join(
            $model::query()->where('organization_id', $orgId)->findMany($filters[$key] ?? [])->pluck('name')->all(),
        );

        return FilterSummary::named([
            'Grouping' => ($filters['group_by'] ?? null) === 'team' ? __('Team events') : null,
            'Year' => $this->range($filters['year_from'] ?? null, $filters['year_to'] ?? null),
            'Session' => $inOrganisation(SportSession::class, 'session_ids'),
            'Tournament' => $inOrganisation(Tournament::class, 'tournament_ids'),
            'Event' => $this->join(Event::query()
                ->whereRelation('tournament', 'organization_id', $orgId)
                ->findMany($filters['event_ids'] ?? [])
                ->pluck('name')
                ->all()),
            'Sport' => $inOrganisation(Sport::class, 'sport_ids'),
            'Tier' => $this->join(TournamentTier::query()->findMany($filters['tier_ids'] ?? [])->pluck('label')->all()),
            'Posting' => $inOrganisation(Unit::class, 'unit_ids'),
            'District' => $this->join(District::query()->findMany($filters['district_ids'] ?? [])->pluck('name')->all()),
            'Medal' => $codes('medal_types'),
            'Athlete' => $filters['member_name'] ?? null,
            'PNO' => $filters['pno'] ?? null,
            'Gender' => $this->join($filters['genders'] ?? [], GenderLabel::for(...)),
            'Rank' => $this->join($filters['rank_codes'] ?? [], $this->ranks->label(...)),
            'Player category' => $codes('player_categories'),
            'Player level' => $codes('player_levels'),
            'Status' => $this->join($filters['statuses'] ?? [], fn (string $code): string => $statusNames[$code] ?? $code),
            'Tournament name' => $filters['tournament_name'] ?? null,
            'Venue' => $filters['venue'] ?? null,
            'Date' => ReportColumn::dateRangeText($filters['date_from'] ?? null, $filters['date_to'] ?? null),
            'Event name' => $filters['event_name'] ?? null,
            'Event type' => $this->join($filters['event_types'] ?? [], fn (string $type): string => __(ucfirst($type))),
            'Discipline' => $texts('disciplines'),
            'Weight category' => $texts('weight_categories'),
            'Event gender class' => $this->join($filters['event_gender_classes'] ?? [], GenderLabel::forEvent(...)),
            'Position' => $this->range($filters['position_from'] ?? null, $filters['position_to'] ?? null),
            'Remarks' => $this->remarks($filters['has_remarks'] ?? null),
            'Benefit' => $codes('benefit_types'),
            'Benefit date' => ReportColumn::dateRangeText($filters['benefit_date_from'] ?? null, $filters['benefit_date_to'] ?? null),
            'Order reference' => $filters['order_reference'] ?? null,
        ]);
    }

    /**
     * @param  array<int, string|null>  $values
     * @param  (callable(string): (string|null))|null  $name
     */
    private function join(array $values, ?callable $name = null): ?string
    {
        return implode(', ', array_filter($name === null ? $values : array_map($name, $values))) ?: null;
    }

    private function range(?int $from, ?int $to): ?string
    {
        if ($from === null && $to === null) {
            return null;
        }

        return $from === $to ? (string) $from : ($from ?? '…').' – '.($to ?? '…');
    }

    private function remarks(?bool $hasRemarks): ?string
    {
        return match ($hasRemarks) {
            true => __('With remarks'),
            false => __('Without remarks'),
            null => null,
        };
    }
}
