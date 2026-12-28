<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Models\ServiceStatus;
use App\Support\RankLabels;
use App\Support\Reports\Athletes;
use App\Support\Reports\Awards;
use App\Support\Reports\Coaches;
use App\Support\Reports\Incharges;
use App\Support\Reports\LastStatusChange;
use App\Support\Reports\Posting;
use App\Support\Reports\ReportColumn;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;
use stdClass;

/** Status Report: the athletes, coaches or team in-charges with their status, since when and why. */
class ServiceStatusReport implements Report
{
    /** Tab => the module of its statuses. */
    private const MODULES = ['athletes' => 'members', 'coaches' => 'coaches', 'incharges' => 'incharges'];

    /** Tab => whose profile the name opens. */
    private const ROLES = ['athletes' => Awards::ATHLETE, 'coaches' => Awards::COACH, 'incharges' => 'INCHARGE'];

    public function __construct(private readonly RankLabels $ranks) {}

    /** @return array<string, list<mixed>> The filters of this report, besides sport and name. */
    public static function filterRules(): array
    {
        return [
            'group_by' => ['nullable', 'string', Rule::in(array_keys(self::MODULES))],
            'status' => ['nullable', 'string', Rule::exists('service_statuses', 'code')],
            'posting' => ['nullable', 'string', Posting::RULE],
            'from_date' => ['nullable', 'date_format:Y-m-d'],
            'to_date' => ['nullable', 'date_format:Y-m-d'],
        ];
    }

    /**
     * Opens the first tab when none is given, and drops a status that was chosen
     * on another tab and does not exist on this one.
     *
     * @param  array<string, mixed>  $filters
     * @return array<string, mixed>
     */
    public static function withDefaults(array $filters): array
    {
        $groupBy = $filters['group_by'] ?? 'athletes';
        $status = $filters['status'] ?? null;

        return [
            ...$filters,
            'group_by' => $groupBy,
            'status' => in_array($status, self::statuses($groupBy), true) ? $status : null,
        ];
    }

    /** @return list<string> */
    public static function statuses(string $groupBy): array
    {
        return ServiceStatus::codes(self::MODULES[$groupBy]);
    }

    /**
     * The newest change first; those whose status was never changed come last.
     *
     * @param  array{group_by: string, status?: string|null, sport_id?: int|null, posting?: string|null, member_name?: string|null, from_date?: string|null, to_date?: string|null}  $filters
     * @return Collection<int, array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        $groupBy = $filters['group_by'];

        return $this->people($orgId, $filters)
            ->when($filters['from_date'] ?? null, fn (Builder $query, string $date): Builder => $query->where('h.effective_on', '>=', $date))
            ->when($filters['to_date'] ?? null, fn (Builder $query, string $date): Builder => $query->where('h.effective_on', '<=', $date))
            ->orderByRaw('h.effective_on IS NULL')
            ->orderByDesc('h.effective_on')
            ->orderBy('name')
            ->get()
            ->map(fn (stdClass $person): array => [...(array) $person, 'role' => self::ROLES[$groupBy]]);
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        $names = ServiceStatus::labels();

        return [
            new ReportColumn('name', __('Name'), required: true, type: ReportColumn::PROFILE, memberIdPath: 'id'),
            new ReportColumn('pno', __('PNO')),
            new ReportColumn('rank', __('Rank'), format: $this->ranks->label(...)),
            new ReportColumn('posting', __('Posting')),
            new ReportColumn('status', __('Status'), format: fn (string $code): string => $names[$code] ?? $code),
            new ReportColumn('effective_on', __('Status since'), format: ReportColumn::dateText(...)),
            new ReportColumn('reason', __('Reason')),
        ];
    }

    /** @param  array<string, mixed>  $filters */
    private function people(int $orgId, array $filters): Builder
    {
        [$query, $people, $statusColumn, $history, $personKey] = match ($filters['group_by']) {
            'coaches' => [Coaches::query($orgId, $filters), 'c', 'coach_status', 'coach_status_histories', 'coach_id'],
            'incharges' => [Incharges::query($orgId, $filters), 'i', 'status', 'incharge_status_histories', 'incharge_id'],
            default => [Athletes::query($orgId, $filters), 'm', 'current_status', 'member_status_history', 'member_id'],
        };

        $query
            ->addSelect("{$people}.{$statusColumn} as status")
            ->when($filters['status'] ?? null, fn (Builder $query, string $status): Builder => $query->where("{$people}.{$statusColumn}", $status));

        return LastStatusChange::join($query, $history, $personKey, $people, $statusColumn);
    }
}
