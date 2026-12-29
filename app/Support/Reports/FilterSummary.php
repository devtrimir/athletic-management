<?php

declare(strict_types=1);

namespace App\Support\Reports;

use App\Models\District;
use App\Models\ExternalCoach;
use App\Models\Member;
use App\Models\ServiceStatus;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\Tournament;
use App\Models\TournamentTier;
use App\Models\TrainingVenue;
use App\Models\Unit;
use App\Services\Reports\MissingDetailsReport;
use App\Services\Reports\StrengthReport;
use App\Support\GenderLabel;
use App\Support\Members\Age;
use App\Support\Members\PlayerCategory;
use App\Support\RankLabels;
use Illuminate\Support\Collection;

/** Names the filters of a report, so a printed page says what it contains. */
class FilterSummary
{
    /** The tabs that no column names, so the print has to say which one it shows. */
    private const LISTS = [
        'joined' => 'Joined',
        'left' => 'Left',
        'athletes' => 'Athletes',
        'coaches' => 'Coaches',
        'incharges' => 'Team prabharis',
        'teams' => 'Teams',
    ];

    /**
     * @param  array<string, mixed>  $filters
     * @return list<string> Such as "Sport: Judo".
     */
    public static function lines(int $orgId, array $filters): array
    {
        $list = self::LISTS[$filters['group_by'] ?? ''] ?? null;
        $values = [
            'List' => $list === null ? null : __($list),
            'Year' => isset($filters['year']) ? (string) $filters['year'] : null,
            'Session' => self::namesInOrganisation(SportSession::class, $orgId, $filters, 'session_id'),
            'Sport' => self::namesInOrganisation(Sport::class, $orgId, $filters, 'sport_id'),
            'Tournament' => self::namesInOrganisation(Tournament::class, $orgId, $filters, 'tournament_id'),
            'Event name' => $filters['event_name'] ?? null,
            'Tier' => self::join(TournamentTier::query()->findMany(self::ids($filters, 'tier_id'))->pluck('label')),
            'Team' => self::namesInOrganisation(Team::class, $orgId, $filters, 'team_id'),
            'External coach' => self::namesInOrganisation(ExternalCoach::class, $orgId, $filters, 'external_coach_id'),
            'Training venue' => self::namesInOrganisation(TrainingVenue::class, $orgId, $filters, 'training_venue_id'),
            'District' => self::join(District::query()->findMany(self::ids($filters, 'district_id'))->pluck('name')),
            'Unit' => self::namesInOrganisation(Unit::class, $orgId, $filters, 'unit_id'),
            'Age group' => isset($filters['age_group']) ? Age::groups()[$filters['age_group']] : null,
            'Level' => isset($filters['player_level']) ? __($filters['player_level']) : null,
            'Category' => PlayerCategory::label($filters['player_category'] ?? null),
            'Medal' => isset($filters['medal']) ? __(StrengthReport::MEDAL_WINNERS[$filters['medal']]) : null,
            'Gender' => GenderLabel::for($filters['gender'] ?? null),
            'Posting' => isset($filters['posting']) ? Posting::name($orgId, $filters['posting']) : null,
            'Role' => isset($filters['role']) ? __(Awards::ROLES[$filters['role']]) : null,
            'Rank' => isset($filters['rank']) ? app(RankLabels::class)->label($filters['rank']) : null,
            'Problem' => isset($filters['detail']) ? MissingDetailsReport::details($filters['group_by'])[$filters['detail']] : null,
            'Status' => isset($filters['status']) ? ServiceStatus::labels()[$filters['status']] ?? __($filters['status']) : null,
            'Athletes' => isset($filters['player_status']) ? __($filters['player_status']) : null,
            'Members' => self::namesInOrganisation(Member::class, $orgId, $filters, 'member_id', 'full_name'),
            'Name or PNO' => $filters['member_name'] ?? null,
            'PNO' => $filters['pno'] ?? null,
            'Order reference' => $filters['order_reference'] ?? null,
            'Date' => ReportColumn::dateRangeText($filters['from_date'] ?? null, $filters['to_date'] ?? null),
            'Ranking' => ($filters['ranking_scope'] ?? null) === 'overall' ? __('Overall') : null,
            'Top' => isset($filters['limit']) ? (string) $filters['limit'] : null,
        ];

        return self::named([...$values, ...self::group($orgId, $filters)]);
    }

    /**
     * The group of the Strength Report whose names are listed, such as "Team: Judo A".
     *
     * @param  array<string, mixed>  $filters
     * @return array<string, string|null>
     */
    private static function group(int $orgId, array $filters): array
    {
        if (! isset($filters['group'])) {
            return [];
        }

        $groups = app(StrengthReport::class)->groupOptions($orgId, $filters['group_by']);
        $names = array_column($groups, 'label', 'value');

        return [StrengthReport::GROUPS[$filters['group_by']] => $names[$filters['group']] ?? null];
    }

    /** When the report was printed, in the time of India. */
    public static function printedAt(): string
    {
        return now()->timezone('Asia/Kolkata')->format('d M Y, h:i A').' IST';
    }

    /**
     * @param  array<string, string|null>  $values  Value by the untranslated name of the filter; empty ones are left out.
     * @return list<string>
     */
    public static function named(array $values): array
    {
        $lines = [];

        foreach (array_filter($values) as $label => $value) {
            $lines[] = __($label).': '.$value;
        }

        return $lines;
    }

    /**
     * @param  class-string<ExternalCoach|Member|SportSession|Sport|Team|Tournament|TrainingVenue|Unit>  $model
     * @param  array<string, mixed>  $filters
     */
    private static function namesInOrganisation(string $model, int $orgId, array $filters, string $key, string $nameColumn = 'name'): ?string
    {
        $ids = self::ids($filters, $key);

        return $ids === [] ? null : self::join(
            $model::query()->where('organization_id', $orgId)->findMany($ids)->pluck($nameColumn),
        );
    }

    /**
     * Some reports filter by one record, such as `sport_id`, and others by a list, such as `sport_ids`.
     *
     * @param  array<string, mixed>  $filters
     * @return list<int>
     */
    private static function ids(array $filters, string $key): array
    {
        return array_values(array_filter([$filters[$key] ?? null, ...($filters["{$key}s"] ?? [])]));
    }

    /** @param  Collection<int, string|null>  $names */
    private static function join(Collection $names): ?string
    {
        return $names->filter()->implode(', ') ?: null;
    }
}
