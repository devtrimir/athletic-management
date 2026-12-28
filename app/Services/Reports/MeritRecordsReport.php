<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\Reports\Participations;
use App\Support\Reports\ReportColumn;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;
use stdClass;

/** Merit Records: the records set with a medal, one row each, also when a whole team set it. */
class MeritRecordsReport implements Report
{
    public const BROKEN = 'RECORD_BROKEN';

    public const FIRST = 'FIRST_RECORD';

    public const STATUSES = [self::BROKEN, self::FIRST];

    public function __construct(private readonly Participations $participations) {}

    /** @return array<string, list<mixed>> The filters of this report, besides session, sport, tier, team and tournament. */
    public static function filterRules(): array
    {
        return [
            'status' => ['nullable', 'string', Rule::in(self::STATUSES)],
            'event_name' => ['nullable', 'string', 'max:100'],
            'from_date' => ['nullable', 'date'],
            'to_date' => ['nullable', 'date'],
        ];
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return Collection<int, array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        // The filters choose the records. A search for one player still shows the whole team.
        $chosenRecords = $this->participations
            ->query($orgId, [
                ...$filters,
                'date_from' => $filters['from_date'] ?? null,
                'date_to' => $filters['to_date'] ?? null,
            ])
            ->select('p.event_record_id')
            ->whereNotNull('p.event_record_id');

        $status = $filters['status'] ?? null;
        $players = $this->participations->query($orgId, [])
            ->join('event_records as r', 'r.id', '=', 'p.event_record_id')
            ->addSelect([
                'r.id as record_id',
                'r.previous_record',
                'r.previous_holder_name',
                'r.new_record',
                'r.remarks as record_remarks',
            ])
            ->whereIn('r.id', $chosenRecords)
            ->when($status === self::BROKEN, fn (Builder $query): Builder => $query->whereNotNull('r.previous_record'))
            ->when($status === self::FIRST, fn (Builder $query): Builder => $query->whereNull('r.previous_record'));

        return Participations::newestFirst($players)
            ->orderByDesc('r.id')
            ->orderBy('m.full_name')
            ->orderBy('p.id')
            ->get()
            ->groupBy('record_id')
            ->map($this->recordRow(...))
            ->values();
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        $record = __('Merit record');
        $event = __('Event');

        return [
            new ReportColumn('member', __('Players'), 'member.full_name', required: true, type: ReportColumn::PROFILE),
            new ReportColumn('pno', __('PNO'), 'member.pno'),
            new ReportColumn('team', __('Team')),
            new ReportColumn('medal_type', __('Medal'), type: ReportColumn::MEDAL, format: ReportColumn::codeName(...)),
            new ReportColumn('record_status', $record, group: $record, format: ReportColumn::codeName(...)),
            new ReportColumn('previous_record', __('Old record'), group: $record),
            new ReportColumn('new_record', __('New record'), group: $record),
            new ReportColumn('previous_holder', __('Old record holder'), group: $record),
            new ReportColumn('sport', __('Sport'), 'tournament.sport_name', group: $event),
            new ReportColumn('event', $event, 'event.name', group: $event),
            new ReportColumn('discipline', __('Discipline'), 'event.discipline', group: $event, hiddenByDefault: true),
            ...$this->participations->tournamentColumns(),
            new ReportColumn('remarks', __('Remarks'), hiddenByDefault: true),
        ];
    }

    /**
     * @param  Collection<int, stdClass>  $players  Everyone who set the record together.
     * @return array<string, mixed>
     */
    private function recordRow(Collection $players): array
    {
        $first = $players->firstOrFail();

        return [
            ...$this->participations->row($first),
            'member' => [
                // The names of a team lead to no single profile.
                'id' => $players->count() === 1 ? $first->member_id : null,
                'full_name' => $players->pluck('full_name')->all(),
                'pno' => $players->pluck('pno')->all(),
            ],
            'record_status' => $first->previous_record === null ? self::FIRST : self::BROKEN,
            'previous_record' => $first->previous_record,
            'new_record' => $first->new_record,
            'previous_holder' => $first->previous_holder_name,
            'remarks' => $first->record_remarks,
        ];
    }
}
