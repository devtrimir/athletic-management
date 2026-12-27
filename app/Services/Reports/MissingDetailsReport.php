<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\Reports\ReportColumn;
use App\Support\Reports\TeamPlayers;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use stdClass;

/**
 * Active athletes, coaches and teams whose record is incomplete, or has a
 * joining date that cannot be right.
 */
class MissingDetailsReport implements Report
{
    /** The filter value for athletes with a wrong joining date. */
    public const WRONG_JOINING_DATE = 'wrong_joining_date';

    /** Whose records are checked, with the details that must be filled in. */
    private const DETAILS = [
        'athletes' => [
            'pno' => 'PNO',
            'photo' => 'Photo',
            'father_name' => "Father's name",
            'dob' => 'Date of birth',
            'joining_date' => 'Joining Date',
            'mobile' => 'Mobile',
            'rank' => 'Rank',
            'posting' => 'Posting',
            'home_district' => 'Home district',
            'blood_group' => 'Blood group',
            'sport' => 'Sport',
            'team' => 'Team',
        ],
        'coaches' => [
            'pno' => 'PNO',
            'photo' => 'Photo',
            'dob' => 'Date of birth',
            'mobile' => 'Mobile',
            'rank' => 'Rank',
            'posting' => 'Posting',
            'blood_group' => 'Blood group',
            'sport' => 'Sport',
            'team' => 'Team',
        ],
        'teams' => [
            'coach' => 'Coach',
            'in_charge' => 'In-charge',
            'players' => 'Players',
        ],
    ];

    /** Nobody joins before this age, so an earlier joining date is a typing mistake. */
    private const MINIMUM_JOINING_AGE = 18;

    private const EDIT_ROUTES = ['athletes' => 'members.edit', 'coaches' => 'coaches.edit', 'teams' => 'teams.edit'];

    private const EDIT_PERMISSIONS = ['athletes' => 'members.update', 'coaches' => 'coaches.update', 'teams' => 'teams.update'];

    /**
     * Records with a wrong date come first, the oldest date on top, as those
     * years are impossible. Then come the records with the most gaps.
     *
     * @param  array{group_by: string, detail?: string|null}  $filters
     * @return Collection<int, array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        $detail = $filters['detail'] ?? null;

        return collect($this->incompleteRecords($orgId, $filters['group_by']))
            ->filter(fn (array $record): bool => $detail === null || in_array($detail, $record['problems'], true))
            ->sortBy([
                fn (array $a, array $b): int => ($b['wrong'] !== null) <=> ($a['wrong'] !== null),
                fn (array $a, array $b): int => $a['wrong'] === null ? 0 : $a['joining_date'] <=> $b['joining_date'],
                fn (array $a, array $b): int => count($b['missing']) <=> count($a['missing']),
                fn (array $a, array $b): int => strnatcmp($a['name'], $b['name']),
            ])
            ->values();
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        $groupBy = $filters['group_by'];
        $isTeams = $groupBy === 'teams';
        $columns = [
            new ReportColumn(
                'name',
                $isTeams ? __('Team') : __('Name'),
                required: true,
                type: $groupBy === 'athletes' ? ReportColumn::PROFILE : null,
                memberIdPath: 'id',
            ),
            ...($isTeams
                ? [new ReportColumn('sport', __('Sport'))]
                : [
                    new ReportColumn('pno', __('PNO')),
                    new ReportColumn('posting', __('Posting')),
                    new ReportColumn('mobile', __('Mobile'), hiddenByDefault: true),
                ]),
        ];

        if ($groupBy === 'athletes') {
            $columns[] = new ReportColumn('wrong', __('Wrong date'), type: ReportColumn::WARNING);
        }

        $columns[] = new ReportColumn('missing', __('Missing details'));

        if (Gate::allows(self::EDIT_PERMISSIONS[$groupBy])) {
            $columns[] = new ReportColumn('edit', __('Edit'), type: ReportColumn::EDIT);
        }

        return $columns;
    }

    /** @return list<string> */
    public static function groups(): array
    {
        return array_keys(self::DETAILS);
    }

    /** @return array<string, string> The details to filter by, with their names. */
    public static function details(string $groupBy): array
    {
        $names = array_map(fn (string $label): string => __($label), self::DETAILS[$groupBy]);

        return $groupBy === 'athletes'
            ? [self::WRONG_JOINING_DATE => __('Wrong joining date'), ...$names]
            : $names;
    }

    /**
     * The details that are missing somewhere, with the number of records.
     *
     * @return list<array{value: string, label: string}>
     */
    public function options(int $orgId, string $groupBy): array
    {
        $counts = collect($this->incompleteRecords($orgId, $groupBy))->pluck('problems')->flatten()->countBy();
        $options = [];

        foreach (self::details($groupBy) as $detail => $name) {
            if ($counts->has($detail)) {
                $options[] = ['value' => $detail, 'label' => "{$name} ({$counts[$detail]})"];
            }
        }

        return $options;
    }

    /** @return list<array<string, mixed>> */
    private function incompleteRecords(int $orgId, string $groupBy): array
    {
        $records = $this->query($groupBy)
            ->where('r.organization_id', $orgId)
            ->whereNull('r.deleted_at')
            ->get();
        $incomplete = [];

        foreach ($records as $record) {
            $checked = $this->withProblems($record, $groupBy);

            if ($checked['problems'] !== []) {
                $incomplete[] = $checked;
            }
        }

        return $incomplete;
    }

    /** @return array<string, mixed> The record with what is wrong or missing in it. */
    private function withProblems(stdClass $record, string $groupBy): array
    {
        $names = self::details($groupBy);
        $missing = array_values(array_filter(
            array_keys(self::DETAILS[$groupBy]),
            fn (string $detail): bool => blank($record->{$detail}),
        ));
        $wrong = $groupBy === 'athletes' ? $this->wrongJoiningDate($record) : null;

        return [
            ...(array) $record,
            'wrong' => $wrong,
            'missing' => array_map(fn (string $detail): string => $names[$detail], $missing),
            'problems' => $wrong === null ? $missing : [self::WRONG_JOINING_DATE, ...$missing],
            'edit' => route(self::EDIT_ROUTES[$groupBy], $record->id, absolute: false),
        ];
    }

    /** Every query has one column per detail, which is empty when the detail is missing. */
    private function query(string $groupBy): Builder
    {
        return match ($groupBy) {
            'coaches' => $this->coaches(),
            'teams' => $this->teams(),
            default => $this->athletes(),
        };
    }

    private function athletes(): Builder
    {
        return DB::table('members as r')
            ->leftJoin('units as u', 'u.id', '=', 'r.current_unit_id')
            ->leftJoin('districts as d', 'd.id', '=', 'r.posting_district_id')
            ->leftJoin('districts as hd', 'hd.id', '=', 'r.home_district_id')
            ->select([
                'r.id', 'r.full_name as name', 'r.pno', 'r.photo_path as photo', 'r.father_name',
                'r.dob', 'r.joining_date', 'r.mobile', 'r.rank', 'r.blood_group',
            ])
            ->selectRaw('COALESCE(u.name, d.name) as posting')
            ->selectRaw('COALESCE(hd.name, r.other_home_district) as home_district')
            ->selectSub(DB::table('member_sport')->selectRaw('COUNT(*)')->whereColumn('member_id', 'r.id')->havingRaw('COUNT(*) > 0'), 'sport')
            ->selectSub(TeamPlayers::ofActiveTeams()->selectRaw('COUNT(*)')->whereColumn('tm.member_id', 'r.id')->havingRaw('COUNT(*) > 0'), 'team')
            ->where('r.current_status', 'ACTIVE');
    }

    private function coaches(): Builder
    {
        return DB::table('coaches as r')
            ->leftJoin('units as u', 'u.id', '=', 'r.unit_id')
            ->leftJoin('districts as d', 'd.id', '=', 'r.district_id')
            ->select([
                'r.id', 'r.full_name as name', 'r.pno', 'r.photo_path as photo',
                'r.date_of_birth as dob', 'r.mobile', 'r.rank_master_id as rank', 'r.blood_group',
            ])
            ->selectRaw('COALESCE(u.name, d.name) as posting')
            ->selectSub(DB::table('coach_sport')->selectRaw('COUNT(*)')->whereColumn('coach_id', 'r.id')->havingRaw('COUNT(*) > 0'), 'sport')
            ->selectSub(DB::table('coach_assignments')->selectRaw('COUNT(*)')->whereColumn('coach_id', 'r.id')->where('is_current', true)->havingRaw('COUNT(*) > 0'), 'team')
            ->where('r.coach_status', 'ACTIVE');
    }

    private function teams(): Builder
    {
        return DB::table('teams as r')
            ->join('sports as s', 's.id', '=', 'r.sport_id')
            ->join('sport_sessions as ss', 'ss.id', '=', 'r.session_id')
            ->leftJoin('team_incharge_assignments as ia', fn ($join) => $join
                ->on('ia.team_id', '=', 'r.id')
                ->where('ia.is_current', true)
                ->whereNull('ia.deleted_at'))
            ->select(['r.id', 'r.name', 's.name as sport'])
            ->selectRaw('COALESCE(ia.full_name, r.in_charge) as in_charge')
            ->selectSub(
                DB::table('coach_assignments as ca')
                    ->join('coaches as c', 'c.id', '=', 'ca.coach_id')
                    ->selectRaw('COUNT(*)')
                    ->whereColumn('ca.team_id', 'r.id')
                    ->where('ca.is_current', true)
                    ->whereNull('c.deleted_at')
                    ->havingRaw('COUNT(*) > 0'),
                'coach',
            )
            ->selectSub(TeamPlayers::current()->selectRaw('COUNT(*)')->whereColumn('tm.team_id', 'r.id')->havingRaw('COUNT(*) > 0'), 'players')
            ->where('r.is_active', true)
            ->where('ss.is_current', true);
    }

    /** Says what is wrong with the joining date, or null when it can be right. */
    private function wrongJoiningDate(stdClass $athlete): ?string
    {
        if ($athlete->joining_date === null) {
            return null;
        }

        $joined = Carbon::parse($athlete->joining_date);
        $parameters = ['date' => ReportColumn::dateText($athlete->joining_date)];

        // A year such as 0021 comes from a date typed as 09.06.21.
        if ($joined->year < 1950 || $joined->isFuture()) {
            return __('Joining date :date is not possible', $parameters);
        }

        if ($athlete->dob !== null && $joined->lt(Carbon::parse($athlete->dob)->addYears(self::MINIMUM_JOINING_AGE))) {
            return __('Joining date :date is before the age of :age', [...$parameters, 'age' => self::MINIMUM_JOINING_AGE]);
        }

        return null;
    }
}
