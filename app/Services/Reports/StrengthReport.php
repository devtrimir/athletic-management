<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\Members\PlayerCategory;
use App\Support\RankLabels;
use App\Support\Reports\Posting;
use App\Support\Reports\ReportColumn;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use stdClass;

/**
 * Number of active athletes per posting, sport, team, rank or home district.
 * It replaces the hand-made sheets "SANKHYATMAK" and "PLAYERS LEVEL".
 *
 * @phpstan-type Conditions array<string, string>
 */
class StrengthReport implements Report
{
    /** What the athletes can be grouped by, with the heading of the first column. */
    public const GROUPS = [
        'posting' => 'Posting',
        'sport' => 'Sport',
        'team' => 'Team',
        'rank' => 'Rank',
        'home_district' => 'Home district',
    ];

    /** Group of the athletes without a posting, sport, team and so on. */
    public const NO_GROUP = 'none';

    private const LEVELS = ['INTERNATIONAL', 'NATIONAL', 'AIPSC', 'STATE', 'ZONAL', 'OTHER'];

    private const LEVELS_SHOWN_FIRST = ['INTERNATIONAL', 'NATIONAL'];

    public function __construct(private readonly RankLabels $ranks) {}

    /**
     * One row per group and a total. An athlete with two sports is in both
     * groups, but only once in the total.
     *
     * @param  array{group_by: string, sport_id?: int|null, posting?: string|null}  $filters
     * @return Collection<int, array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        $entries = $this->entries($orgId, $filters);

        if ($entries->isEmpty()) {
            return collect();
        }

        $rows = $entries
            ->groupBy('group')
            ->sort($this->compareGroups(...))
            ->map($this->groupRow(...))
            ->values();

        return $rows->push([
            'is_total' => true,
            'name' => __('Total'),
            ...$this->count($entries),
        ]);
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        $columns = [new ReportColumn('name', __(self::GROUPS[$filters['group_by']]), required: true)];

        foreach ($this->countColumns() as $key => $column) {
            $columns[] = new ReportColumn(
                $key,
                $column['label'],
                group: $column['group'],
                hiddenByDefault: $column['hidden'] ?? false,
                type: ReportColumn::ATHLETES,
            );
        }

        return $columns;
    }

    /**
     * The athletes behind one number of the report.
     *
     * @param  array{group_by: string, sport_id?: int|null, posting?: string|null}  $filters
     * @param  string|null  $group  Null for the total.
     * @return list<array{id: int, pno: string|null, full_name: string, rank: string|null, posting: string|null}>
     */
    public function athletes(int $orgId, array $filters, ?string $group, string $countColumn): array
    {
        $conditions = $this->countColumns()[$countColumn]['where'];

        return $this->entries($orgId, $filters)
            ->when($group !== null, fn (Collection $entries): Collection => $entries->where('group', $group))
            ->filter(fn (stdClass $athlete): bool => $this->matches($athlete, $conditions))
            ->unique('id')
            ->sortBy('full_name')
            ->map(fn (stdClass $athlete): array => [
                'id' => $athlete->id,
                'pno' => $athlete->pno,
                'full_name' => $athlete->full_name,
                'rank' => $this->ranks->label($athlete->rank),
                'posting' => $athlete->unit_name ?? $athlete->district_name,
            ])
            ->values()
            ->all();
    }

    /** @return list<string> */
    public function countColumnKeys(): array
    {
        return array_keys($this->countColumns());
    }

    /**
     * The numbers of a row and what an athlete must have to be counted.
     *
     * @return array<string, array{label: string, group: string, where: Conditions, hidden?: bool}>
     */
    private function countColumns(): array
    {
        $women = ['gender' => 'F'];
        $men = ['gender' => 'M'];
        $columns = [];

        foreach ([PlayerCategory::SPORTS_QUOTA, PlayerCategory::GD] as $category) {
            $key = strtolower($category);
            $where = ['player_category' => $category];
            $name = __($category);
            $group = __('Category');

            $columns["{$key}_women"] = ['label' => $name.' – '.__('Women'), 'group' => $group, 'where' => $where + $women, 'hidden' => true];
            $columns["{$key}_men"] = ['label' => $name.' – '.__('Men'), 'group' => $group, 'where' => $where + $men, 'hidden' => true];
            $columns[$key] = ['label' => $name, 'group' => $group, 'where' => $where];
        }

        $columns['women'] = ['label' => __('Women'), 'group' => __('Gender'), 'where' => $women];
        $columns['men'] = ['label' => __('Men'), 'group' => __('Gender'), 'where' => $men];

        foreach (self::LEVELS as $level) {
            $key = 'level_'.strtolower($level);
            $where = ['player_level' => $level];
            $name = __($level);
            $group = __('Level');

            $columns["{$key}_women"] = ['label' => $name.' – '.__('Women'), 'group' => $group, 'where' => $where + $women, 'hidden' => true];
            $columns["{$key}_men"] = ['label' => $name.' – '.__('Men'), 'group' => $group, 'where' => $where + $men, 'hidden' => true];
            $columns[$key] = ['label' => $name, 'group' => $group, 'where' => $where, 'hidden' => ! in_array($level, self::LEVELS_SHOWN_FIRST, true)];
        }

        $columns['total'] = ['label' => __('Total'), 'group' => __('Total'), 'where' => []];

        return $columns;
    }

    /**
     * @param  Collection<int, stdClass>  $athletes
     * @return array<string, mixed>
     */
    private function groupRow(Collection $athletes): array
    {
        $first = $athletes->first();

        return [
            'group' => $first->group,
            'name' => $first->group_name ?? __('Not set'),
            ...$this->count($athletes),
        ];
    }

    /**
     * @param  Collection<int, stdClass>  $athletes
     * @return array<string, int>
     */
    private function count(Collection $athletes): array
    {
        $athletes = $athletes->unique('id');

        return array_map(
            fn (array $column): int => $athletes
                ->filter(fn (stdClass $athlete): bool => $this->matches($athlete, $column['where']))
                ->count(),
            $this->countColumns(),
        );
    }

    /** @param  Conditions  $conditions */
    private function matches(stdClass $athlete, array $conditions): bool
    {
        foreach ($conditions as $field => $value) {
            if ($athlete->{$field} !== $value) {
                return false;
            }
        }

        return true;
    }

    /**
     * One entry per athlete and group.
     *
     * @param  array{group_by: string, sport_id?: int|null, posting?: string|null}  $filters
     * @return Collection<int, stdClass>
     */
    private function entries(int $orgId, array $filters): Collection
    {
        $groupBy = $filters['group_by'];
        $sportId = $filters['sport_id'] ?? null;

        $query = DB::table('members as m')
            ->leftJoin('units as u', 'u.id', '=', 'm.current_unit_id')
            ->leftJoin('districts as d', 'd.id', '=', 'm.posting_district_id')
            ->select([
                'm.id', 'm.pno', 'm.full_name', 'm.rank', 'm.gender', 'm.player_category', 'm.player_level',
                'm.current_unit_id', 'u.name as unit_name',
                'm.posting_district_id', 'd.name as district_name',
            ])
            ->where('m.organization_id', $orgId)
            ->whereNull('m.deleted_at')
            ->where('m.current_status', 'ACTIVE')
            ->when($sportId, fn (Builder $query): Builder => $query->whereExists(
                fn (Builder $query): Builder => $query
                    ->selectRaw('1')
                    ->from('member_sport')
                    ->whereColumn('member_sport.member_id', 'm.id')
                    ->where('member_sport.sport_id', $sportId)
            ));

        Posting::apply($query, $filters['posting'] ?? null);
        $this->joinGroup($query, $groupBy, $sportId);

        return $query->get()->each(function (stdClass $athlete) use ($groupBy): void {
            $athlete->player_category = PlayerCategory::normalize($athlete->player_category);
            [$group, $name, $order] = $this->groupOf($athlete, $groupBy);
            $athlete->group = (string) ($group ?? self::NO_GROUP);
            $athlete->group_name = $name;
            $athlete->group_order = $order;
        });
    }

    /** Adds the table of a grouping that is not on the athlete. */
    private function joinGroup(Builder $query, string $groupBy, ?int $sportId): void
    {
        match ($groupBy) {
            'sport' => $query
                ->leftJoin('member_sport as ms', 'ms.member_id', '=', 'm.id')
                ->leftJoin('sports as s', 's.id', '=', 'ms.sport_id')
                // With a sport chosen, the other sports of these athletes are left out.
                ->when($sportId, fn (Builder $query): Builder => $query->where('ms.sport_id', $sportId))
                ->addSelect(['s.id as joined_id', 's.name as joined_name']),
            'team' => $query
                ->leftJoinSub($this->currentTeams(), 'team', 'team.member_id', '=', 'm.id')
                ->addSelect(['team.id as joined_id', 'team.name as joined_name']),
            'home_district' => $query
                ->leftJoin('districts as hd', 'hd.id', '=', 'm.home_district_id')
                ->addSelect(['hd.id as joined_id', 'hd.name as joined_name', 'm.other_home_district']),
            default => null,
        };
    }

    private function currentTeams(): Builder
    {
        return DB::table('team_members as tm')
            ->join('teams as t', 't.id', '=', 'tm.team_id')
            ->whereNull('tm.left_on')
            ->whereNull('t.deleted_at')
            ->where('t.is_active', true)
            ->select(['tm.member_id', 't.id', 't.name']);
    }

    /** @return array{0: int|string|null, 1: string|null, 2: int} The id, name and position of the group. */
    private function groupOf(stdClass $athlete, string $groupBy): array
    {
        return match ($groupBy) {
            // Units come before districts.
            'posting' => [
                Posting::id($athlete->current_unit_id, $athlete->posting_district_id),
                $athlete->unit_name ?? $athlete->district_name,
                $athlete->current_unit_id === null ? 1 : 0,
            ],
            'rank' => [$athlete->rank ?: null, $this->ranks->label($athlete->rank ?: null), $this->ranks->order($athlete->rank)],
            // A district outside the list is stored as text only.
            'home_district' => [
                $athlete->joined_id ?? ($athlete->other_home_district ?: null),
                $athlete->joined_name ?? ($athlete->other_home_district ?: null),
                0,
            ],
            default => [$athlete->joined_id, $athlete->joined_name, 0],
        };
    }

    /**
     * The athletes without a group come last. Groups at the same position are sorted by name.
     *
     * @param  Collection<int, stdClass>  $first
     * @param  Collection<int, stdClass>  $second
     */
    private function compareGroups(Collection $first, Collection $second): int
    {
        $a = $first->first();
        $b = $second->first();

        return [$a->group === self::NO_GROUP, $a->group_order] <=> [$b->group === self::NO_GROUP, $b->group_order]
            ?: strnatcmp((string) $a->group_name, (string) $b->group_name);
    }
}
