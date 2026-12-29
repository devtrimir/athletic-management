<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\GenderLabel;
use App\Support\Members\Age;
use App\Support\Members\JoiningDate;
use App\Support\Members\PlayerCategory;
use App\Support\RankLabels;
use App\Support\Reports\ReportColumn;
use App\Support\Reports\TeamPlayers;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use stdClass;

/** The names behind one number of the Strength Report, such as the international athletes in Judo. */
class StrengthAthletesReport implements Report
{
    public function __construct(
        private readonly StrengthReport $strength,
        private readonly RankLabels $ranks,
    ) {}

    /** @return array<string, list<mixed>> The filters of the Strength Report, and the number that was opened. */
    public static function filterRules(): array
    {
        return [
            ...StrengthReport::filterRules(),
            // Left out for a number of the total row.
            'group' => ['nullable', 'string', 'max:255'],
            'count' => ['nullable', 'string', Rule::in(StrengthReport::countColumnKeys())],
        ];
    }

    /**
     * Replaces the number that was opened by the filters it stands for.
     *
     * @param  array<string, mixed>  $filters  With `group_by`.
     * @return array<string, mixed>
     */
    public static function withNumberAsFilters(array $filters): array
    {
        $number = StrengthReport::filtersOfNumber($filters['group_by'], $filters['group'] ?? null, $filters['count'] ?? StrengthReport::TOTAL);

        return Arr::except([...$filters, ...$number], 'count');
    }

    /**
     * The groups to filter by, when no other filter covers them.
     *
     * @param  array<string, mixed>  $filters
     * @return list<array{value: string, label: string}>
     */
    public function groupOptions(int $orgId, array $filters): array
    {
        $isCovered = isset(StrengthReport::GROUP_FILTERS[$filters['group_by']]) && $filters['group'] === null;

        return $isCovered ? [] : $this->strength->groupOptions($orgId, $filters['group_by']);
    }

    /**
     * @param  array<string, mixed>  $filters  Those of `withNumberAsFilters()`.
     * @return Collection<int, array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        $athletes = $this->strength->athletes($orgId, $filters);
        $ids = $athletes->pluck('id')->all();
        $details = $this->details($ids);
        $sports = $this->sports($ids);
        $teams = $this->teams($ids);

        return $athletes->map(fn (stdClass $athlete): array => $this->row(
            $athlete,
            $details[$athlete->id],
            $sports[$athlete->id] ?? [],
            $teams[$athlete->id] ?? [],
        ));
    }

    /**
     * @param  list<string>  $sports
     * @param  list<string>  $teams
     * @return array<string, mixed>
     */
    private function row(stdClass $athlete, stdClass $details, array $sports, array $teams): array
    {
        return [
            ...(array) $athlete,
            ...(array) $details,
            'age' => Age::years($athlete->dob),
            'service' => JoiningDate::yearsOfService($details->joining_date, today()->toDateString()),
            'medal_total' => array_sum($athlete->medal_counts) ?: null,
            'sports' => $sports,
            'teams' => $teams,
            // The group chose the athletes; the names are one plain list.
            'group' => null,
        ];
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        $service = __('Service');
        $sport = __('Sport');
        $person = __('Personal details');
        $medals = __('Medals');

        return [
            new ReportColumn('photo', __('Photo'), 'photo_path', hiddenByDefault: true, type: ReportColumn::PHOTO),
            // The page reads the name for the photo from the key `member`.
            new ReportColumn('member', __('Name'), 'name', required: true, type: ReportColumn::PROFILE, memberIdPath: 'id'),
            new ReportColumn('pno', __('PNO'), group: $service),
            new ReportColumn('member_code', __('Member code'), group: $service, hiddenByDefault: true),
            new ReportColumn('rank', __('Rank'), group: $service, format: $this->ranks->label(...)),
            new ReportColumn('posting', __('Posting'), group: $service),
            new ReportColumn('joining_date', __('Joining Date'), group: $service, hiddenByDefault: true, format: ReportColumn::dateText(...)),
            new ReportColumn('service', __('Years of service'), group: $service, hiddenByDefault: true),
            new ReportColumn('player_status', __('Status'), group: $service, hiddenByDefault: true, format: ReportColumn::codeName(...)),
            new ReportColumn('sport', $sport, 'sports', group: $sport),
            new ReportColumn('team', __('Team'), 'teams', group: $sport),
            new ReportColumn('player_level', __('Level'), group: $sport, format: ReportColumn::codeName(...)),
            new ReportColumn('player_category', __('Category'), group: $sport, format: PlayerCategory::label(...)),
            new ReportColumn('gold', __('GOLD'), 'medal_counts.GOLD', group: $medals),
            new ReportColumn('silver', __('SILVER'), 'medal_counts.SILVER', group: $medals),
            new ReportColumn('bronze', __('BRONZE'), 'medal_counts.BRONZE', group: $medals),
            new ReportColumn('medal_total', __('Total medals'), group: $medals, hiddenByDefault: true),
            new ReportColumn('gender', __('Gender'), group: $person, format: GenderLabel::for(...)),
            new ReportColumn('age', __('Age'), group: $person, hiddenByDefault: true),
            new ReportColumn('dob', __('Date of birth'), group: $person, hiddenByDefault: true, permission: 'members.view', format: ReportColumn::dateText(...)),
            new ReportColumn('father_name', __("Father's name"), group: $person, hiddenByDefault: true, permission: 'members.view'),
            new ReportColumn('mobile', __('Mobile'), group: $person, hiddenByDefault: true, permission: 'members.view'),
            new ReportColumn('home_district', __('Home district'), group: $person, hiddenByDefault: true),
        ];
    }

    /**
     * What the numbers of the Strength Report do not need.
     *
     * @param  array<int, int>  $ids
     * @return Collection<int, stdClass> By the id of the athlete.
     */
    private function details(array $ids): Collection
    {
        return DB::table('members as m')
            ->leftJoin('districts as hd', 'hd.id', '=', 'm.home_district_id')
            ->whereIn('m.id', $ids)
            ->select(['m.id', 'm.photo_path', 'm.member_code', 'm.joining_date', 'm.father_name', 'm.mobile'])
            ->selectRaw('COALESCE(hd.name, m.other_home_district) as home_district')
            ->get()
            ->keyBy('id');
    }

    /**
     * @param  array<int, int>  $ids
     * @return array<int, list<string>> The names of the sports by athlete.
     */
    private function sports(array $ids): array
    {
        return $this->namesByAthlete(DB::table('member_sport as ms')
            ->join('sports as s', 's.id', '=', 'ms.sport_id')
            ->whereIn('ms.member_id', $ids)
            ->get(['ms.member_id', 's.name']));
    }

    /**
     * @param  array<int, int>  $ids
     * @return array<int, list<string>> The names of the current teams by athlete.
     */
    private function teams(array $ids): array
    {
        return $this->namesByAthlete(TeamPlayers::ofActiveTeams()
            ->whereIn('tm.member_id', $ids)
            ->get(['tm.member_id', 't.name']));
    }

    /**
     * @param  Collection<int, stdClass>  $records  With `member_id` and `name`.
     * @return array<int, list<string>>
     */
    private function namesByAthlete(Collection $records): array
    {
        return $records
            ->groupBy('member_id')
            ->map(fn (Collection $names): array => $names->pluck('name')->unique()->sort()->values()->all())
            ->all();
    }
}
