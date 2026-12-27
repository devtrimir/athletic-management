<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\RankLabels;
use App\Support\Reports\MedalMemberScope;
use App\Support\Reports\MedalsFilters;
use App\Support\Reports\Posting;
use App\Support\Reports\ReportColumn;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class MedalsByMemberReport implements Report
{
    public const MEDAL_TYPES = ['GOLD', 'SILVER', 'BRONZE', 'MERIT'];

    public function __construct(private readonly RankLabels $ranks) {}

    /** @return array<string, list<mixed>> The filters of this report, besides session, sport, tier and team. */
    public static function filterRules(): array
    {
        return [
            'posting' => ['nullable', 'string', Posting::RULE],
            'member_name' => ['nullable', 'string', 'max:100'],
            'pno' => ['nullable', 'string', 'max:20'],
        ];
    }

    /**
     * Return per-member medal counts ordered by total descending, for all members unless limited.
     * The sports and teams are those of the medals, not all that the member plays in.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, array{member: array{id: int, member_code: string, full_name: string, pno: string|null, photo_path: string|null, rank: string|null, posting: string|null}, sports: list<string>, teams: list<string>, GOLD: int, SILVER: int, BRONZE: int, MERIT: int, total: int}>
     */
    public function run(int $orgId, array $filters, ?int $limit = null): Collection
    {
        $limit ??= $filters['limit'] ?? null;
        $filters = MedalsFilters::withLegacyKeys($filters);

        $query = DB::table('achievements as a')
            ->join('participations as p', 'p.id', '=', 'a.participation_id')
            ->leftJoin('members as m', 'm.id', '=', 'p.member_id')
            ->leftJoin('units as u', 'u.id', '=', 'm.current_unit_id')
            ->leftJoin('districts as d', 'd.id', '=', 'm.posting_district_id')
            ->leftJoin('teams as team', 'team.id', '=', 'p.team_id')
            ->join('events as e', 'e.id', '=', 'p.event_id')
            ->leftJoin('sports as s', 's.id', '=', 'e.sport_id')
            ->join('tournaments as t', 't.id', '=', 'e.tournament_id')
            ->select([
                'a.medal_type',
                'p.lineup_member_ids',
                'm.id',
                'm.member_code',
                'm.full_name',
                'm.pno',
                'm.photo_path',
                'm.rank',
                'm.gender',
                'm.player_category',
                'm.player_level',
                'm.current_status',
                'm.current_unit_id',
                'm.posting_district_id',
                's.name as sport',
                'team.name as team',
            ])
            ->selectRaw('COALESCE(u.name, d.name) as posting')
            ->where('t.organization_id', $orgId)
            ->whereNull('t.deleted_at')
            ->where(fn ($query) => $query->whereNull('p.member_id')->orWhereNull('m.deleted_at'));

        $rows = MedalsFilters::apply($query, MedalMemberScope::withoutMemberScopedFilters($filters))->get();
        $lineupMembers = MedalMemberScope::lineupMembers($rows);

        return $rows
            ->flatMap(fn (object $row): array => $this->memberMedalRows($row, $lineupMembers))
            ->filter(fn (array $row): bool => MedalMemberScope::memberMatchesFilters($row, $filters))
            ->groupBy('id')
            ->map(function (Collection $memberRows): array {
                $first = $memberRows->first();
                $counts = array_fill_keys(self::MEDAL_TYPES, 0);

                foreach ($memberRows as $memberRow) {
                    if (isset($counts[$memberRow['medal_type']])) {
                        $counts[$memberRow['medal_type']]++;
                    }
                }

                return [
                    'member' => [
                        'id' => $first['id'],
                        'member_code' => $first['member_code'],
                        'full_name' => $first['full_name'],
                        'pno' => $first['pno'],
                        'photo_path' => $first['photo_path'],
                        'rank' => $first['rank'],
                        'posting' => $first['posting'],
                    ],
                    'sports' => $this->names($memberRows, 'sport'),
                    'teams' => $this->names($memberRows, 'team'),
                    'GOLD' => $counts['GOLD'],
                    'SILVER' => $counts['SILVER'],
                    'BRONZE' => $counts['BRONZE'],
                    'MERIT' => $counts['MERIT'],
                    'total' => array_sum($counts),
                ];
            })
            ->sortBy([
                ['total', 'desc'],
                ['GOLD', 'desc'],
                ['SILVER', 'desc'],
                ['BRONZE', 'desc'],
                ['member.full_name', 'asc'],
            ])
            ->when($limit !== null, fn (Collection $members): Collection => $members->take($limit))
            ->values();
    }

    /** @return list<array<string, mixed>> The medal for its athlete, or for each player of an older team result. */
    private function memberMedalRows(object $row, Collection $lineupMembers): array
    {
        if ($row->id !== null) {
            return [(array) $row];
        }

        return collect(MedalMemberScope::lineupMemberIds($row->lineup_member_ids))
            ->map(fn (int $memberId): ?object => $lineupMembers->get($memberId))
            ->filter()
            ->map(fn (object $member): array => [...(array) $row, ...(array) $member])
            ->values()
            ->all();
    }

    /**
     * The names in the medals of one athlete, each one once.
     *
     * @param  Collection<int, array<string, mixed>>  $memberRows
     * @return list<string>
     */
    private function names(Collection $memberRows, string $key): array
    {
        return $memberRows->pluck($key)->filter()->unique()->sort()->values()->all();
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        return [
            new ReportColumn('photo', __('Photo'), 'member.photo_path', type: ReportColumn::PHOTO),
            new ReportColumn('member', __('Name'), 'member.full_name', required: true, type: ReportColumn::PROFILE),
            new ReportColumn('pno', __('PNO'), 'member.pno'),
            new ReportColumn('member_code', __('Member code'), 'member.member_code', hiddenByDefault: true),
            new ReportColumn('rank', __('Rank'), 'member.rank', format: $this->ranks->label(...)),
            new ReportColumn('posting', __('Posting'), 'member.posting'),
            new ReportColumn('sport', __('Sport'), 'sports'),
            new ReportColumn('team', __('Team'), 'teams'),
            ...ReportColumn::medals(),
            new ReportColumn('total', __('Total')),
        ];
    }
}
