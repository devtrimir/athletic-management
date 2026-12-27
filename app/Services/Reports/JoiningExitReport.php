<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\Members\JoiningDate;
use App\Support\Members\PlayerCategory;
use App\Support\RankLabels;
use App\Support\Reports\Posting;
use App\Support\Reports\ReportColumn;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use stdClass;

/** Joining and Exit Log: the athletes who joined, or those who left and why. */
class JoiningExitReport implements Report
{
    public const JOINED = 'joined';

    public const LEFT = 'left';

    /** An inactive athlete has not left, and can be active again. */
    public const EXIT_STATUSES = ['RESIGNED', 'DISMISSED', 'RETIRED', 'DECEASED', 'DOPING_DISQUALIFIED'];

    public function __construct(private readonly RankLabels $ranks) {}

    /**
     * The newest date first; those who left without a recorded date come last.
     *
     * @param  array{group_by: string, status?: string|null, posting?: string|null, member_name?: string|null, pno?: string|null, from_date?: string|null, to_date?: string|null}  $filters
     * @return Collection<int, array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        $isExits = $filters['group_by'] === self::LEFT;
        $dateKey = $isExits ? 'effective_on' : 'joining_date';
        $dateColumn = $isExits ? 'h.effective_on' : 'm.joining_date';
        $query = $this->athletes($orgId, $filters)
            ->when($filters['from_date'] ?? null, fn (Builder $query, string $date): Builder => $query->where($dateColumn, '>=', $date))
            ->when($filters['to_date'] ?? null, fn (Builder $query, string $date): Builder => $query->where($dateColumn, '<=', $date));

        if ($isExits) {
            $this->onlyExits($query, $filters['status'] ?? null);
        } else {
            $query->whereNotNull('m.joining_date');
        }

        return $query->get()
            ->map(fn (stdClass $athlete): array => $this->row($athlete))
            ->sortBy([
                fn (array $a, array $b): int => $b[$dateKey] <=> $a[$dateKey],
                fn (array $a, array $b): int => strcmp($a['name'], $b['name']),
            ])
            ->values();
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        $isExits = $filters['group_by'] === self::LEFT;
        $status = new ReportColumn('status', __('Status'), hiddenByDefault: ! $isExits, format: ReportColumn::codeName(...));
        $columns = [
            new ReportColumn('name', __('Name'), required: true, type: ReportColumn::PROFILE, memberIdPath: 'id'),
            new ReportColumn('pno', __('PNO')),
            new ReportColumn('rank', __('Rank'), format: $this->ranks->label(...)),
            new ReportColumn('posting', __('Posting')),
            new ReportColumn('category', __('Category'), hiddenByDefault: $isExits, format: PlayerCategory::label(...)),
            new ReportColumn('joining_date', __('Joining Date'), format: ReportColumn::dateText(...)),
        ];

        if (! $isExits) {
            return [...$columns, $status];
        }

        return [
            ...$columns,
            $status,
            new ReportColumn('effective_on', __('Date of leaving'), format: ReportColumn::dateText(...)),
            new ReportColumn('service', __('Years of service')),
            new ReportColumn('reason', __('Reason')),
        ];
    }

    /** @param  array<string, mixed>  $filters */
    private function athletes(int $orgId, array $filters): Builder
    {
        $query = DB::table('members as m')
            ->leftJoin('units as u', 'u.id', '=', 'm.current_unit_id')
            ->leftJoin('districts as d', 'd.id', '=', 'm.posting_district_id')
            ->select([
                'm.id', 'm.full_name as name', 'm.pno', 'm.rank', 'm.player_category as category',
                'm.joining_date', 'm.current_status as status',
            ])
            ->selectRaw('COALESCE(u.name, d.name) as posting')
            ->where('m.organization_id', $orgId)
            ->whereNull('m.deleted_at')
            ->when($filters['member_name'] ?? null, fn (Builder $query, string $name): Builder => $query->where('m.full_name', 'like', "%{$name}%"))
            ->when($filters['pno'] ?? null, fn (Builder $query, string $pno): Builder => $query->where('m.pno', 'like', "%{$pno}%"));

        return Posting::apply($query, $filters['posting'] ?? null);
    }

    /**
     * Keeps the athletes who have left, with the last record of the status they
     * have now. Without such a record they stay in the list, without a date.
     */
    private function onlyExits(Builder $query, ?string $status): void
    {
        $query
            ->leftJoin('member_status_history as h', fn ($join) => $join->where('h.id', '=', fn (Builder $last): Builder => $last
                ->select('last.id')
                ->from('member_status_history as last')
                ->whereColumn('last.member_id', 'm.id')
                ->whereColumn('last.status', 'm.current_status')
                ->orderByDesc('last.effective_on')
                ->orderByDesc('last.id')
                ->limit(1)))
            ->addSelect(['h.effective_on', 'h.reason'])
            ->whereIn('m.current_status', $status === null ? self::EXIT_STATUSES : [$status]);
    }

    /** @return array<string, mixed> */
    private function row(stdClass $athlete): array
    {
        return [
            ...(array) $athlete,
            'service' => JoiningDate::yearsOfService($athlete->joining_date, $athlete->effective_on ?? null),
        ];
    }
}
