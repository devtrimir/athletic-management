<?php

declare(strict_types=1);

namespace App\Support\Reports;

use App\Models\Achievement;
use App\Models\Coach;
use App\Models\Participation;
use App\Support\Coaches\CoachedAchievements;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use stdClass;

/**
 * The events a coach was promoted or rewarded for, with the medals the team won there.
 *
 * @phpstan-import-type AwardMedal from Awards
 */
class CoachedMedals
{
    public function __construct(private readonly CoachedAchievements $coachedAchievements) {}

    /**
     * The events of each promotion or reward, by its id.
     *
     * @param  list<int>  $coachIds
     * @return array<int, list<AwardMedal>>
     */
    public function ofRecords(int $orgId, array $coachIds): array
    {
        $events = $this->events($orgId, $coachIds);
        $counts = $this->medalCounts($orgId, $events);

        return $events
            ->groupBy('record_id')
            ->map(fn (Collection $rows): array => $rows
                ->map(fn (stdClass $row): array => $this->medal($row, $counts[$row->id] ?? []))
                ->values()
                ->all())
            ->all();
    }

    /**
     * @param  list<int>  $coachIds
     * @return Collection<int, stdClass>
     */
    private function events(int $orgId, array $coachIds): Collection
    {
        return DB::table('coach_promotion_evidence as pe')
            ->join('coach_promotions as p', 'p.id', '=', 'pe.coach_promotion_id')
            ->join('tournaments as t', 't.id', '=', 'pe.tournament_id')
            ->leftJoin('events as e', 'e.id', '=', 'pe.event_id')
            ->leftJoin('teams as tm', 'tm.id', '=', 'pe.team_id')
            // A record can be for all events of a tournament, which only has the sport of the tournament.
            ->leftJoin('sports as s', fn (JoinClause $join) => $join->whereRaw('s.id = COALESCE(e.sport_id, t.sport_id)'))
            ->where('pe.organization_id', $orgId)
            ->whereIn('p.coach_id', $coachIds)
            ->orderBy('t.date_from')
            ->orderBy('pe.id')
            ->get([
                'pe.id', 'pe.coach_promotion_id as record_id', 'p.coach_id', 'pe.session_id', 'pe.tournament_id', 'pe.event_id', 'pe.team_id',
                'e.name as event_name', 's.name as sport_name', 't.name as tournament_name', 't.date_from as tournament_date', 'tm.name as team_name',
            ]);
    }

    /**
     * Counted by the rules of the coach profile, so the report and the profile always agree.
     *
     * @param  Collection<int, stdClass>  $events
     * @return array<int, array<string, int>> The number of medals by type, by the id of the event row.
     */
    private function medalCounts(int $orgId, Collection $events): array
    {
        $coaches = Coach::query()->where('organization_id', $orgId)->findMany($events->pluck('coach_id')->unique());
        $achievements = $this->coachedAchievements->ofCoaches($coaches);
        $counts = [];

        foreach ($events as $event) {
            $medals = collect($achievements[$event->coach_id] ?? [])
                ->filter(fn (Achievement $achievement): bool => $this->isOfEvent($achievement->participation, $event));

            $counts[$event->id] = $this->coachedAchievements->medalCounts($medals);
        }

        return $counts;
    }

    /** A record without an event is for all events of the team at the tournament. */
    private function isOfEvent(Participation $participation, stdClass $row): bool
    {
        return $participation->session_id === $row->session_id
            && $participation->team_id === $row->team_id
            && $participation->event->tournament_id === $row->tournament_id
            && ($row->event_id === null || $participation->event_id === $row->event_id);
    }

    /**
     * @param  array<string, int>  $counts
     * @return AwardMedal
     */
    private function medal(stdClass $row, array $counts): array
    {
        $won = array_filter($counts);
        $names = [];

        foreach ($won as $type => $count) {
            $names[] = __($type).($count > 1 ? " ×{$count}" : '');
        }

        return [
            'key' => "{$row->session_id}:{$row->tournament_id}:{$row->event_id}:{$row->team_id}",
            'event' => $row->event_name ?? __('All Events'),
            'sport' => $row->sport_name,
            'tournament' => $row->tournament_name,
            'team' => $row->team_name,
            'date' => $row->tournament_date,
            // The coloured badge has room for one medal.
            'medal_type' => array_sum($won) === 1 ? array_key_first($won) : null,
            'medal' => implode(', ', $names) ?: __('No medal'),
        ];
    }
}
