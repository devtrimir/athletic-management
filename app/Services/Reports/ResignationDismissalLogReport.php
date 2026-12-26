<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\RankLabels;
use App\Support\Reports\ReportColumn;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class ResignationDismissalLogReport implements Report
{
    private const STATUSES = ['RESIGNED', 'DISMISSED'];

    public function __construct(private readonly RankLabels $ranks) {}

    /**
     * Return resignation/dismissal log entries ordered by effective_on desc.
     *
     * @param  array{session_id?: int|null, sport_id?: int|null, unit_id?: int|null, tier_id?: int|null, member_name?: string|null, pno?: string|null, from_date?: string|null, to_date?: string|null, status?: string|null}  $filters
     * @return Collection<int, array{id: int, member_code: string, pno: string|null, full_name: string, rank: string|null, current_status: string, effective_on: string, reason: string|null, unit: array{id: int, name: string}|null}>
     */
    public function run(
        int $orgId,
        array $filters,
        ?string $fromDate = null,
        ?string $toDate = null,
        ?string $status = null,
    ): Collection {
        $fromDate ??= $filters['from_date'] ?? null;
        $toDate ??= $filters['to_date'] ?? null;
        $status ??= $filters['status'] ?? null;
        $unitId = $filters['unit_id'] ?? null;
        $memberName = trim((string) ($filters['member_name'] ?? ''));
        $pno = trim((string) ($filters['pno'] ?? ''));
        $statuses = $status !== null ? [$status] : self::STATUSES;

        $rows = DB::table('members as m')
            ->join('member_status_history as msh', 'msh.member_id', '=', 'm.id')
            ->leftJoin('units as u', 'u.id', '=', 'm.current_unit_id')
            ->select([
                'm.id',
                'm.member_code',
                'm.pno',
                'm.full_name',
                'm.rank',
                'm.current_status',
                'msh.effective_on',
                'msh.reason',
                'u.id as unit_id',
                'u.name as unit_name',
            ])
            ->where('m.organization_id', $orgId)
            ->whereNull('m.deleted_at')
            ->whereIn('msh.status', $statuses)
            ->whereIn('m.current_status', self::STATUSES)
            ->when($fromDate, fn ($q) => $q->where('msh.effective_on', '>=', $fromDate))
            ->when($toDate, fn ($q) => $q->where('msh.effective_on', '<=', $toDate))
            ->when($unitId, fn ($q) => $q->where('m.current_unit_id', $unitId))
            ->when($memberName !== '', fn ($q) => $q->where('m.full_name', 'like', '%'.$memberName.'%'))
            ->when($pno !== '', fn ($q) => $q->where('m.pno', 'like', '%'.$pno.'%'))
            ->orderByDesc('msh.effective_on')
            ->orderBy('m.full_name')
            ->get();

        return $rows->map(fn (object $row): array => [
            'id' => $row->id,
            'member_code' => $row->member_code,
            'pno' => $row->pno,
            'full_name' => $row->full_name,
            'rank' => $row->rank,
            'current_status' => $row->current_status,
            'effective_on' => substr((string) $row->effective_on, 0, 10),
            'reason' => $row->reason,
            'unit' => $row->unit_id !== null
                ? ['id' => $row->unit_id, 'name' => $row->unit_name]
                : null,
        ]);
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        return [
            new ReportColumn('pno', __('PNO')),
            new ReportColumn('full_name', __('Name'), required: true, type: ReportColumn::PROFILE, memberIdPath: 'id'),
            new ReportColumn('rank', __('Rank'), format: $this->ranks->label(...)),
            new ReportColumn('current_status', __('Status'), format: ReportColumn::codeName(...)),
            new ReportColumn('effective_on', __('Effective on'), format: ReportColumn::dateText(...)),
            new ReportColumn('reason', __('Reason')),
            new ReportColumn('unit', __('Unit'), 'unit.name'),
        ];
    }
}
