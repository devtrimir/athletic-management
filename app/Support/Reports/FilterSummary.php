<?php

declare(strict_types=1);

namespace App\Support\Reports;

use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\Tournament;
use App\Models\TournamentTier;
use App\Models\Unit;
use App\Services\Reports\MissingDetailsReport;
use App\Support\Members\Age;

/** Names the filters of a report, so a printed page says what it contains. */
class FilterSummary
{
    /** The tabs that no column names, so the print has to say which one it shows. */
    private const LISTS = [
        'joined' => 'Joined',
        'left' => 'Left',
        'athletes' => 'Athletes',
        'coaches' => 'Coaches',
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
            'Session' => self::nameInOrganisation(SportSession::class, $orgId, $filters['session_id'] ?? null),
            'Sport' => self::nameInOrganisation(Sport::class, $orgId, $filters['sport_id'] ?? null),
            'Tournament' => self::nameInOrganisation(Tournament::class, $orgId, $filters['tournament_id'] ?? null),
            'Event name' => $filters['event_name'] ?? null,
            'Tier' => TournamentTier::query()->find($filters['tier_id'] ?? null)?->label,
            'Team' => self::nameInOrganisation(Team::class, $orgId, $filters['team_id'] ?? null),
            'Unit' => self::nameInOrganisation(Unit::class, $orgId, $filters['unit_id'] ?? null),
            'Age group' => isset($filters['age_group']) ? Age::groups()[$filters['age_group']] : null,
            'Posting' => isset($filters['posting']) ? Posting::name($orgId, $filters['posting']) : null,
            'Problem' => isset($filters['detail']) ? MissingDetailsReport::details($filters['group_by'])[$filters['detail']] : null,
            'Status' => isset($filters['status']) ? __($filters['status']) : null,
            'Member name' => $filters['member_name'] ?? null,
            'PNO' => $filters['pno'] ?? null,
            'Date' => ReportColumn::dateRangeText($filters['from_date'] ?? null, $filters['to_date'] ?? null),
        ];

        return self::named($values);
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

    /** @param  class-string<SportSession|Sport|Team|Tournament|Unit>  $model */
    private static function nameInOrganisation(string $model, int $orgId, ?int $id): ?string
    {
        return $id === null ? null : $model::query()->where('organization_id', $orgId)->find($id)?->name;
    }
}
