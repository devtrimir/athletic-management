<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Services\Performance\PlayerPointsService;
use App\Support\Reports\ReportColumn;
use Illuminate\Support\Collection;

class PlayerPerformanceReport implements Report
{
    public function __construct(
        private readonly PlayerPointsService $playerPoints,
    ) {}

    /**
     * @param  array{
     *     session_id?: int|null,
     *     sport_id?: int|null,
     *     unit_id?: int|null,
     *     tier_id?: int|null,
     *     member_name?: string|null,
     *     pno?: string|null,
     *     from_date?: string|null,
     *     to_date?: string|null,
     *     limit?: int|null,
     * }  $filters
     * @return Collection<int, array{
     *     rank: int,
     *     member: array{id: int|null, member_code: string|null, pno: string|null, full_name: string|null, full_name: string|null},
     *     unit: array{id: int, name: string, name: string}|null,
     *     participation_count: int,
     *     achievement_count: int,
     *     award_count: int,
     *     GOLD: int,
     *     SILVER: int,
     *     BRONZE: int,
     *     MERIT: int,
     *     total_points: int
     * }>
     */
    public function run(int $orgId, array $filters, ?int $limit = null): Collection
    {
        $limit ??= $filters['limit'] ?? 50;

        /** @var Collection<int, array<string, mixed>> $members */
        $members = $this->playerPoints->run($orgId, $filters)['by_member'];

        return $members
            ->take($limit)
            ->values()
            ->map(fn (array $row, int $index): array => [
                'rank' => $index + 1,
                'member' => $row['member'],
                'unit' => $row['member']['unit'],
                'participation_count' => (int) $row['participation_count'],
                'achievement_count' => (int) $row['achievement_count'],
                'award_count' => (int) $row['award_count'],
                'GOLD' => (int) $row['medals']['GOLD'],
                'SILVER' => (int) $row['medals']['SILVER'],
                'BRONZE' => (int) $row['medals']['BRONZE'],
                'MERIT' => (int) $row['medals']['MERIT'],
                'total_points' => (int) $row['points'],
            ]);
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        return [
            new ReportColumn('rank', __('Position')),
            new ReportColumn('pno', __('PNO'), 'member.pno'),
            new ReportColumn('member', __('Name'), 'member.full_name', required: true, type: ReportColumn::PROFILE),
            new ReportColumn('unit', __('Unit'), 'unit.name'),
            new ReportColumn('participation_count', __('Participations')),
            new ReportColumn('achievement_count', __('Achievements')),
            new ReportColumn('award_count', __('Awards')),
            ...ReportColumn::medals(),
            new ReportColumn('total_points', __('Points')),
        ];
    }
}
