<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\Members\Age;
use App\Support\Members\PlayerCategory;
use App\Support\RankLabels;
use App\Support\Reports\Athletes;
use App\Support\Reports\PlayerStatus;
use App\Support\Reports\Posting;
use App\Support\Reports\ReportColumn;
use App\Support\Reports\TeamPlayers;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;
use stdClass;

/**
 * Number of athletes per level, posting, sport, team, rank, home district or age group.
 * Those who left the service are not counted.
 * It replaces the hand-made sheets "SANKHYATMAK" and "PLAYERS LEVEL".
 *
 * @phpstan-type Conditions array<string, string>
 */
class StrengthReport implements Report
{
    public const BY_LEVEL = 'level';

    /** What the athletes can be grouped by, with the heading of the first column. */
    public const GROUPS = [
        self::BY_LEVEL => 'Level',
        'posting' => 'Posting',
        'sport' => 'Sport',
        'team' => 'Team',
        'rank' => 'Rank',
        'home_district' => 'Home district',
        'age_group' => 'Age group',
    ];

    /** The filter that keeps the athletes of one group. The other groups have none. */
    public const GROUP_FILTERS = [
        self::BY_LEVEL => 'player_level',
        'posting' => 'posting',
        'sport' => 'sport_id',
        'rank' => 'rank',
    ];

    /** Group of the athletes without a posting, sport, team and so on. */
    public const NO_GROUP = 'none';

    /** The levels of an athlete, highest first. */
    public const LEVELS = ['INTERNATIONAL', 'NATIONAL', 'AIPSC', 'STATE', 'ZONAL', 'OTHER'];

    private const LEVELS_SHOWN_FIRST = ['INTERNATIONAL', 'NATIONAL'];

    private const MEDALS = ['GOLD', 'SILVER', 'BRONZE'];

    private const ANY_MEDAL = 'ANY';

    private const NO_MEDAL = 'NONE';

    /** Who is counted by medals, with the untranslated name. An athlete with gold and silver is in both. */
    public const MEDAL_WINNERS = [
        self::ANY_MEDAL => 'Medal winners',
        'GOLD' => 'Gold winners',
        'SILVER' => 'Silver winners',
        'BRONZE' => 'Bronze winners',
        self::NO_MEDAL => 'No medal',
    ];

    /** The number that counts every athlete of a group. */
    public const TOTAL = 'total';

    public function __construct(
        private readonly RankLabels $ranks,
        private readonly MedalsByMemberReport $medals,
    ) {}

    /** @return list<array{value: string, label: string}> */
    public static function medalOptions(): array
    {
        $options = [];

        foreach (self::MEDAL_WINNERS as $value => $label) {
            $options[] = ['value' => $value, 'label' => __($label)];
        }

        return $options;
    }

    /** @return array<string, list<mixed>> The filters of this report, besides the sport, the name and the player status. */
    public static function filterRules(): array
    {
        return [
            'group_by' => ['nullable', 'string', Rule::in(array_keys(self::GROUPS))],
            'posting' => ['nullable', 'string', Posting::RULE],
            'player_level' => ['nullable', 'string', Rule::in(self::LEVELS)],
            'player_category' => ['nullable', 'string', Rule::in([PlayerCategory::SPORTS_QUOTA, PlayerCategory::GD])],
            'gender' => ['nullable', 'string', Rule::in(['M', 'F', 'O'])],
            'rank' => ['nullable', 'string', 'max:100'],
            'medal' => ['nullable', 'string', Rule::in(array_keys(self::MEDAL_WINNERS))],
        ];
    }

    /**
     * One row per group and a total. An athlete with two sports is in both
     * groups, but only once in the total.
     *
     * @param  array<string, mixed>  $filters  With `group_by`.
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

        foreach (self::countColumns() as $key => $column) {
            // On this tab each level is a row.
            if ($filters['group_by'] === self::BY_LEVEL && isset($column['where']['player_level'])) {
                continue;
            }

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
     * The athletes of the filters, by name.
     *
     * @param  array<string, mixed>  $filters  With `group_by`, and `group` for the athletes of one group.
     * @return Collection<int, stdClass>
     */
    public function athletes(int $orgId, array $filters): Collection
    {
        $group = $filters['group'] ?? null;

        return $this->entries($orgId, $filters)
            ->when($group !== null, fn (Collection $entries): Collection => $entries->where('group', $group))
            ->unique('id')
            ->sortBy('name')
            ->values();
    }

    /**
     * One number of the report as filters, so the list of its names shows them
     * and they can be changed. Only a group without a filter stays a `group`.
     *
     * @param  string|null  $group  Null for the total.
     * @param  string  $countColumn  One of `countColumnKeys()`.
     * @return array<string, string|int|null>
     */
    public static function filtersOfNumber(string $groupBy, ?string $group, string $countColumn): array
    {
        $filters = self::countColumns()[$countColumn]['where'];
        $groupFilter = self::GROUP_FILTERS[$groupBy] ?? null;

        if ($group === null || $group === self::NO_GROUP || $groupFilter === null) {
            return [...$filters, 'group' => $group];
        }

        return [...$filters, $groupFilter => $groupFilter === 'sport_id' ? (int) $group : $group, 'group' => null];
    }

    /** @return list<array{value: string, label: string}> The groups of a tab, in the order of the table. */
    public function groupOptions(int $orgId, string $groupBy): array
    {
        return $this->athletesByGroup($orgId, ['group_by' => $groupBy])
            ->groupBy('group')
            ->sort($this->compareGroups(...))
            ->map(fn (Collection $athletes): array => [
                'value' => $athletes->first()->group,
                'label' => $athletes->first()->group_name ?? __('Not set'),
            ])
            ->values()
            ->all();
    }

    /** @return list<string> */
    public static function countColumnKeys(): array
    {
        return array_keys(self::countColumns());
    }

    /**
     * The numbers of a row and what an athlete must have to be counted.
     *
     * @return array<string, array{label: string, group: string, where: Conditions, hidden?: bool}>
     */
    private static function countColumns(): array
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

        foreach (self::MEDAL_WINNERS as $medal => $label) {
            $columns['medal_'.strtolower($medal)] = [
                'label' => __($label),
                'group' => __('Medals'),
                'where' => ['medal' => $medal],
                'hidden' => $medal !== self::ANY_MEDAL,
            ];
        }

        $columns[self::TOTAL] = ['label' => __('Total'), 'group' => __('Total'), 'where' => []];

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
            self::countColumns(),
        );
    }

    /** @param  Conditions  $conditions */
    private function matches(stdClass $athlete, array $conditions): bool
    {
        foreach ($conditions as $field => $value) {
            // An athlete has one gender and one level, but can have several medals.
            if (! in_array($value, (array) $athlete->{$field}, true)) {
                return false;
            }
        }

        return true;
    }

    /**
     * One entry per athlete and group, with the medals of the athlete.
     *
     * @param  array<string, mixed>  $filters  With `group_by`.
     * @return Collection<int, stdClass>
     */
    private function entries(int $orgId, array $filters): Collection
    {
        $medalsByAthlete = $this->medals->run($orgId, [])->keyBy('member.id');

        return $this->athletesByGroup($orgId, $filters)
            ->each(fn (stdClass $athlete) => $this->addMedals($athlete, $medalsByAthlete[$athlete->id] ?? []))
            ->filter(fn (stdClass $athlete): bool => $this->passesFilters($athlete, $filters));
    }

    /** @param  array<string, mixed>  $counts  A row of the Medals by Member report; empty without a medal. */
    private function addMedals(stdClass $athlete, array $counts): void
    {
        $athlete->medal_counts = array_filter(Arr::only($counts, self::MEDALS));
        $athlete->medal = $athlete->medal_counts === []
            ? [self::NO_MEDAL]
            : [self::ANY_MEDAL, ...array_keys($athlete->medal_counts)];
    }

    /**
     * Those of the filters that every list of athletes has.
     *
     * @param  array<string, mixed>  $filters  With `group_by`.
     * @return Collection<int, stdClass>
     */
    private function athletesByGroup(int $orgId, array $filters): Collection
    {
        $groupBy = $filters['group_by'];
        $sportId = $filters['sport_id'] ?? null;

        $query = Athletes::query($orgId, $filters)
            ->addSelect(['m.gender', 'm.player_category', 'm.player_level', 'm.current_unit_id', 'm.posting_district_id', 'm.dob']);

        PlayerStatus::withoutLeavers(PlayerStatus::apply($query, $filters['player_status'] ?? null));
        $this->joinGroup($query, $groupBy, $sportId);

        return $query->get()->each(function (stdClass $athlete) use ($groupBy): void {
            $athlete->player_category = PlayerCategory::normalize($athlete->player_category);
            [$group, $name, $order] = $this->groupOf($athlete, $groupBy);
            $athlete->group = (string) ($group ?? self::NO_GROUP);
            $athlete->group_name = $name;
            $athlete->group_order = $order;
        });
    }

    /**
     * Checked here and not in the query, because categories and ranks are stored in several ways.
     *
     * @param  array<string, mixed>  $filters
     */
    private function passesFilters(stdClass $athlete, array $filters): bool
    {
        $conditions = array_filter(Arr::only($filters, ['player_level', 'player_category', 'gender', 'medal']));
        $rank = $filters['rank'] ?? null;

        return $this->matches($athlete, $conditions)
            && ($rank === null || $this->ranks->label($athlete->rank) === $this->ranks->label($rank));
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
                ->leftJoinSub(TeamPlayers::ofActiveTeams()->select(['tm.member_id', 't.id', 't.name']), 'team', 'team.member_id', '=', 'm.id')
                ->addSelect(['team.id as joined_id', 'team.name as joined_name']),
            'home_district' => $query
                ->leftJoin('districts as hd', 'hd.id', '=', 'm.home_district_id')
                ->addSelect(['hd.id as joined_id', 'hd.name as joined_name', 'm.other_home_district']),
            default => null,
        };
    }

    /** @return array{0: int|string|null, 1: string|null, 2: int} The id, name and position of the group. */
    private function groupOf(stdClass $athlete, string $groupBy): array
    {
        return match ($groupBy) {
            self::BY_LEVEL => $this->levelOf($athlete),
            // Units come before districts.
            'posting' => [
                Posting::id($athlete->current_unit_id, $athlete->posting_district_id),
                $athlete->posting,
                $athlete->current_unit_id === null ? 1 : 0,
            ],
            'rank' => [$athlete->rank ?: null, $this->ranks->label($athlete->rank ?: null), $this->ranks->order($athlete->rank)],
            // A district outside the list is stored as text only.
            'home_district' => [
                $athlete->joined_id ?? ($athlete->other_home_district ?: null),
                $athlete->joined_name ?? ($athlete->other_home_district ?: null),
                0,
            ],
            'age_group' => $this->ageGroupOf($athlete),
            default => [$athlete->joined_id, $athlete->joined_name, 0],
        };
    }

    /** @return array{0: string|null, 1: string|null, 2: int} The highest level comes first. */
    private function levelOf(stdClass $athlete): array
    {
        $level = $athlete->player_level ?: null;
        $position = array_search($level, self::LEVELS, true);

        return [$level, $level === null ? null : __($level), $position === false ? count(self::LEVELS) : $position];
    }

    /** @return array{0: int|null, 1: string|null, 2: int} */
    private function ageGroupOf(stdClass $athlete): array
    {
        $start = Age::group($athlete->dob);

        return [$start, $start === null ? null : Age::groups()[$start], (int) $start];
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
