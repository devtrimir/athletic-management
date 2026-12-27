<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\RankLabels;
use App\Support\Reports\Athletes;
use App\Support\Reports\Posting;
use App\Support\Reports\ReportColumn;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;
use stdClass;

/** Team Movements: the athletes who joined, left or changed a team. */
class TeamMovementsReport implements Report
{
    public const JOINED = 'JOINED_TEAM';

    public const LEFT = 'LEFT_TEAM';

    public const CHANGED = 'CHANGED_TEAM';

    public const STATUSES = [self::JOINED, self::LEFT, self::CHANGED];

    public function __construct(private readonly RankLabels $ranks) {}

    /** @return array<string, list<mixed>> The filters of this report, besides session, sport and team. */
    public static function filterRules(): array
    {
        return [
            'status' => ['nullable', 'string', Rule::in(self::STATUSES)],
            'posting' => ['nullable', 'string', Posting::RULE],
            'member_name' => ['nullable', 'string', 'max:100'],
            'pno' => ['nullable', 'string', 'max:20'],
            // This format sorts like the date, so the rows can be compared as text.
            'from_date' => ['nullable', 'date_format:Y-m-d'],
            'to_date' => ['nullable', 'date_format:Y-m-d'],
        ];
    }

    /**
     * The newest movement first. The team, status and date are filtered last,
     * because a change of team is only visible in all movements of an athlete.
     *
     * @param  array{session_id?: int|null, sport_id?: int|null, team_id?: int|null, status?: string|null, posting?: string|null, member_name?: string|null, pno?: string|null, from_date?: string|null, to_date?: string|null}  $filters
     * @return Collection<int, array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        return $this->movements($orgId, $filters)
            ->groupBy(fn (stdClass $movement): string => "{$movement->id}-{$movement->sport_id}-{$movement->session_id}")
            ->flatMap($this->rowsOfAthlete(...))
            ->filter(fn (array $row): bool => $this->matches($row, $filters))
            ->sortBy([
                fn (array $a, array $b): int => $b['effective_on'] <=> $a['effective_on'],
                fn (array $a, array $b): int => strcmp($a['name'], $b['name']),
            ])
            ->values();
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        return [
            new ReportColumn('effective_on', __('Date'), format: ReportColumn::dateText(...)),
            new ReportColumn('name', __('Name'), required: true, type: ReportColumn::PROFILE, memberIdPath: 'id'),
            new ReportColumn('pno', __('PNO')),
            new ReportColumn('rank', __('Rank'), format: $this->ranks->label(...)),
            new ReportColumn('posting', __('Posting'), hiddenByDefault: true),
            new ReportColumn('status', __('Movement'), format: ReportColumn::codeName(...)),
            new ReportColumn('from_team', __('From team')),
            new ReportColumn('to_team', __('To team')),
            new ReportColumn('role', __('Role'), format: ReportColumn::codeName(...)),
            new ReportColumn('sport', __('Sport')),
            new ReportColumn('session', __('Session')),
            new ReportColumn('reason', __('Reason')),
        ];
    }

    /**
     * Every joining and leaving, the oldest first. A roster that is carried
     * forward to a new session is not a movement.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, stdClass>
     */
    private function movements(int $orgId, array $filters): Collection
    {
        // The sport is the one of the team, not one the athlete can play.
        return Athletes::query($orgId, [...$filters, 'sport_id' => null])
            ->join('team_member_movements as mv', 'mv.member_id', '=', 'm.id')
            ->join('teams as t', 't.id', '=', 'mv.team_id')
            ->join('sports as s', 's.id', '=', 't.sport_id')
            ->join('sport_sessions as ss', 'ss.id', '=', 'mv.session_id')
            ->addSelect([
                'mv.action', 'mv.role', 'mv.effective_on', 'mv.reason', 'mv.team_id', 'mv.session_id',
                't.name as team', 't.sport_id', 's.name as sport', 'ss.name as session',
            ])
            ->whereIn('mv.action', ['ADDED', 'REMOVED'])
            ->whereNull('t.deleted_at')
            ->when($filters['session_id'] ?? null, fn ($query, int $id) => $query->where('mv.session_id', $id))
            ->when($filters['sport_id'] ?? null, fn ($query, int $id) => $query->where('t.sport_id', $id))
            ->orderBy('mv.effective_on')
            ->orderBy('mv.id')
            ->get();
    }

    /**
     * Who leaves a team and then joins another one has changed the team, which
     * is one row instead of two.
     *
     * @param  Collection<int, stdClass>  $movements  Of one athlete in one sport and session, the oldest first.
     * @return list<array<string, mixed>>
     */
    private function rowsOfAthlete(Collection $movements): array
    {
        $rows = [];
        $previous = null;

        foreach ($movements as $movement) {
            if ($movement->action === 'REMOVED') {
                $rows[] = $this->row($movement, self::LEFT, from: $movement, to: null);
            } elseif ($previous?->action === 'REMOVED' && $previous->team_id !== $movement->team_id) {
                array_pop($rows);
                $rows[] = $this->row($movement, self::CHANGED, from: $previous, to: $movement);
            } else {
                $rows[] = $this->row($movement, self::JOINED, from: null, to: $movement);
            }

            $previous = $movement;
        }

        return $rows;
    }

    /** @return array<string, mixed> */
    private function row(stdClass $movement, string $status, ?stdClass $from, ?stdClass $to): array
    {
        return [
            ...(array) $movement,
            'status' => $status,
            'from_team' => $from?->team,
            'to_team' => $to?->team,
            'team_ids' => [$from?->team_id, $to?->team_id],
            // Only leaving has a reason. For a joining the app stores its own notes there.
            'reason' => $from?->reason,
        ];
    }

    /**
     * @param  array<string, mixed>  $row
     * @param  array<string, mixed>  $filters
     */
    private function matches(array $row, array $filters): bool
    {
        $teamId = $filters['team_id'] ?? null;
        $status = $filters['status'] ?? null;
        $from = $filters['from_date'] ?? null;
        $to = $filters['to_date'] ?? null;

        return ($teamId === null || in_array($teamId, $row['team_ids'], true))
            && ($status === null || $row['status'] === $status)
            && ($from === null || $row['effective_on'] >= $from)
            && ($to === null || $row['effective_on'] <= $to);
    }
}
