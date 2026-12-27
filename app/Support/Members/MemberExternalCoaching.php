<?php

declare(strict_types=1);

namespace App\Support\Members;

use App\Models\ExternalCoachingAssignment;
use App\Models\ExternalCoachPerformanceUpdate;
use App\Models\ExternalTrainingAttendance;
use App\Models\Member;
use App\Support\Reports\ExternalCoachingRecords;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Gate;

/**
 * The external coaching of one athlete, for the profile page and its print.
 *
 * @phpstan-import-type Filters from MemberExternalAttendance
 */
class MemberExternalCoaching
{
    private const int UPDATES_PER_PAGE = 25;

    public function __construct(private readonly MemberExternalAttendance $attendance) {}

    /**
     * The numbers of all records, and the rows of the open view only.
     * Attendance and performance have permissions of their own, as in their lists;
     * a view the user may not see has no count and cannot be opened.
     *
     * @param  array{view?: string|null, training?: int|string|null, year?: int|string|null, month?: string|null}  $choices
     * @return array<string, mixed>
     */
    public function forMember(Member $member, array $choices = []): array
    {
        $trainings = $this->trainings($member);
        $years = $this->years($trainings);
        $filters = [
            'training' => $trainings->firstWhere('id', (int) ($choices['training'] ?? 0))?->id,
            'year' => collect($years)->first(fn (int $year): bool => $year === (int) ($choices['year'] ?? 0)),
        ];

        $months = Gate::allows('viewAny', ExternalTrainingAttendance::class) ? $this->attendance->months($member, $filters) : null;
        $updates = Gate::allows('viewAny', ExternalCoachPerformanceUpdate::class) ? $this->updates($member, $filters) : null;
        $shownTrainings = $this->filteredTrainings($trainings, $filters);

        $counts = array_filter([
            'attendance' => $months?->sum(fn (array $month): int => $month['days'] + $month['not_marked'] + $month['rejected']),
            'performance' => $updates?->count(),
            'assignments' => $shownTrainings->count(),
        ], is_int(...));
        $view = isset($counts[$choices['view'] ?? '']) ? $choices['view'] : array_key_first($counts);

        return [
            'view' => $view,
            'counts' => $counts,
            'filters' => $filters,
            'trainings' => $trainings->map($this->trainingRow(...))->all(),
            'years' => $years,
            'summary' => $months === null ? null : $this->attendance->summary($months),
            ...match ($view) {
                'attendance' => $this->attendanceView($member, $filters, $months, $choices['month'] ?? null),
                'performance' => ['updates' => $this->updatePage($updates)],
                'assignments' => ['assignments' => $shownTrainings->map($this->trainingRow(...))->all()],
            },
        ];
    }

    /** @return list<array<string, mixed>> */
    public function assignments(Member $member): array
    {
        return $this->trainings($member)->map($this->trainingRow(...))->all();
    }

    /**
     * Without a month, or with one that has no records, the latest month is open.
     *
     * @param  Filters  $filters
     * @param  Collection<int, array<string, mixed>>  $months
     * @return array{months: list<array<string, mixed>>, month: string|null, days: list<array<string, mixed>>}
     */
    private function attendanceView(Member $member, array $filters, Collection $months, ?string $requested): array
    {
        $month = $months->firstWhere('month', $requested)['month'] ?? $months->first()['month'] ?? null;

        return [
            'months' => $months->all(),
            'month' => $month,
            'days' => $month === null ? [] : $this->attendance->days($member, $filters, $month),
        ];
    }

    /** @return Collection<int, ExternalCoachingAssignment> The newest first. */
    private function trainings(Member $member): Collection
    {
        return ExternalCoachingAssignment::query()
            ->with(['externalCoach:id,name', 'trainingVenue:id,name', 'sport:id,name'])
            ->where('member_id', $member->id)
            ->latest('start_date')
            ->get()
            ->toBase();
    }

    /**
     * Those that run today come first.
     *
     * @param  Collection<int, ExternalCoachingAssignment>  $trainings
     * @param  Filters  $filters
     * @return Collection<int, ExternalCoachingAssignment>
     */
    private function filteredTrainings(Collection $trainings, array $filters): Collection
    {
        ['training' => $id, 'year' => $year] = $filters;

        return $trainings
            ->when($id !== null, fn (Collection $all): Collection => $all->where('id', $id))
            ->when($year !== null, fn (Collection $all): Collection => $all->filter(
                fn (ExternalCoachingAssignment $training): bool => $training->start_date->year <= $year && $training->end_date->year >= $year,
            ))
            ->sortByDesc(fn (ExternalCoachingAssignment $training): bool => $training->isCurrentlyActive())
            ->values();
    }

    /**
     * @param  Collection<int, ExternalCoachingAssignment>  $trainings
     * @return list<int> Every year with a training, the newest first.
     */
    private function years(Collection $trainings): array
    {
        return $trainings
            ->flatMap(fn (ExternalCoachingAssignment $training): array => range($training->start_date->year, $training->end_date->year))
            ->unique()
            ->sortDesc()
            ->values()
            ->all();
    }

    /** @return array<string, mixed> */
    private function trainingRow(ExternalCoachingAssignment $training): array
    {
        return [
            'id' => $training->id,
            'start_date' => $training->start_date->toDateString(),
            'end_date' => $training->end_date->toDateString(),
            'status' => $training->status,
            'external_coach' => $training->externalCoach?->only(['id', 'name']),
            'training_venue' => $training->trainingVenue?->only(['id', 'name']),
            'sport' => $training->sport?->only(['id', 'name']),
        ];
    }

    /**
     * @param  Filters  $filters
     * @return Builder<ExternalCoachPerformanceUpdate>
     */
    private function updates(Member $member, array $filters): Builder
    {
        return ExternalCoachPerformanceUpdate::query()
            ->where('member_id', $member->id)
            ->tap(fn ($query) => ExternalCoachingRecords::limit($query, 'update_date', $filters));
    }

    /**
     * @param  Builder<ExternalCoachPerformanceUpdate>  $updates
     * @return LengthAwarePaginator<int, array<string, mixed>>
     */
    private function updatePage(Builder $updates): LengthAwarePaginator
    {
        return $updates
            ->with(['externalCoach:id,name', 'sport:id,name'])
            ->latest('update_date')
            ->latest('id')
            ->paginate(self::UPDATES_PER_PAGE)
            ->withQueryString()
            ->through(fn (ExternalCoachPerformanceUpdate $update): array => [
                'id' => $update->id,
                'update_date' => $update->update_date?->toDateString(),
                'performance_level' => $update->performance_level,
                'performance_score' => $update->performance_score,
                'training_summary' => $update->training_summary,
                'review_status' => $update->review_status,
                'external_coach' => $update->externalCoach?->only('name'),
                'sport' => $update->sport?->only('name'),
            ]);
    }
}
