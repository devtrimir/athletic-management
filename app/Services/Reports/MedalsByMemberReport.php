<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\Reports\MedalMemberScope;
use App\Support\Reports\MedalsFilters;
use App\Support\Reports\ReportColumn;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class MedalsByMemberReport implements Report
{
    public const MEDAL_TYPES = ['GOLD', 'SILVER', 'BRONZE', 'MERIT'];

    /**
     * Return per-member medal counts ordered by total descending, for all members unless limited.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, array{member: array{id: int, member_code: string, full_name: string, pno: string|null, photo_path: string|null}, GOLD: int, SILVER: int, BRONZE: int, MERIT: int, total: int}>
     */
    public function run(int $orgId, array $filters, ?int $limit = null): Collection
    {
        $limit ??= $filters['limit'] ?? null;

        $query = DB::table('achievements as a')
            ->join('participations as p', 'p.id', '=', 'a.participation_id')
            ->leftJoin('members as m', 'm.id', '=', 'p.member_id')
            ->join('events as e', 'e.id', '=', 'p.event_id')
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
            ])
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
                    ],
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
            ])
            ->when($limit !== null, fn (Collection $members): Collection => $members->take($limit))
            ->values();
    }

    private function memberMedalRows(object $row, Collection $lineupMembers): array
    {
        if ($row->id !== null) {
            return [[
                'id' => $row->id,
                'member_code' => $row->member_code,
                'full_name' => $row->full_name,
                'pno' => $row->pno,
                'photo_path' => $row->photo_path,
                'rank' => $row->rank,
                'gender' => $row->gender,
                'player_category' => $row->player_category,
                'player_level' => $row->player_level,
                'current_status' => $row->current_status,
                'current_unit_id' => $row->current_unit_id,
                'posting_district_id' => $row->posting_district_id,
                'medal_type' => $row->medal_type,
            ]];
        }

        return collect(MedalMemberScope::lineupMemberIds($row->lineup_member_ids))
            ->map(fn (int $memberId): ?object => $lineupMembers->get($memberId))
            ->filter()
            ->map(fn (object $member): array => [
                'id' => $member->id,
                'member_code' => $member->member_code,
                'full_name' => $member->full_name,
                'pno' => $member->pno,
                'photo_path' => $member->photo_path,
                'rank' => $member->rank,
                'gender' => $member->gender,
                'player_category' => $member->player_category,
                'player_level' => $member->player_level,
                'current_status' => $member->current_status,
                'current_unit_id' => $member->current_unit_id,
                'posting_district_id' => $member->posting_district_id,
                'medal_type' => $row->medal_type,
            ])
            ->values()
            ->all();
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        return [
            new ReportColumn('photo', __('Photo'), 'member.photo_path', type: ReportColumn::PHOTO),
            new ReportColumn('member', __('Name'), 'member.full_name', required: true, type: ReportColumn::PROFILE),
            new ReportColumn('pno', __('PNO'), 'member.pno'),
            new ReportColumn('member_code', __('Member code'), 'member.member_code', hiddenByDefault: true),
            ...ReportColumn::medals(),
            new ReportColumn('total', __('Total')),
        ];
    }
}
