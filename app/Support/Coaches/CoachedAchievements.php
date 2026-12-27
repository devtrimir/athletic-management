<?php

declare(strict_types=1);

namespace App\Support\Coaches;

use App\Models\Achievement;
use App\Models\Coach;
use App\Models\CoachAssignment;
use App\Models\Participation;
use App\Models\TeamMember;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Support\Collection;

/** The medals that players won while a coach was assigned to their team. */
class CoachedAchievements
{
    /**
     * Loaded for all coaches together, so a report does not need queries for each one.
     *
     * @param  EloquentCollection<int, Coach>  $coaches
     * @param  list<string>  $relations  With at least the tier of the tournament.
     * @return array<int, EloquentCollection<int, Achievement>> By the id of the coach, the newest first.
     */
    public function ofCoaches(EloquentCollection $coaches, array $relations = ['participation.event.tournament.tier']): array
    {
        $assignments = $this->assignments($coaches);
        $assignmentsByCoach = $assignments->groupBy('coach_id');
        $membershipKeys = $this->membershipKeys($assignments);
        $achievementsByPair = $this->achievements($coaches->modelKeys(), $relations)
            ->groupBy(fn (Achievement $achievement): string => $this->pairKey($achievement->participation));
        $ownAthleteIds = Coach::ownAthleteIds($coaches->modelKeys());
        $result = [];

        foreach ($coaches as $coach) {
            $result[$coach->id] = $this->ofCoach(
                $assignmentsByCoach->get($coach->id, new EloquentCollection)->groupBy($this->pairKey(...)),
                $achievementsByPair,
                $membershipKeys,
                $ownAthleteIds[$coach->id] ?? [],
            );
        }

        return $result;
    }

    /**
     * Medals of tournaments in the tier "Other" are listed, but do not count.
     *
     * @param  Collection<int, Achievement>  $achievements
     * @return Collection<int, Achievement>
     */
    public function countable(Collection $achievements): Collection
    {
        return $achievements->filter(
            fn (Achievement $achievement): bool => ($achievement->participation->event->tournament->tier?->code ?? 'OTHER') !== 'OTHER'
        );
    }

    /**
     * The medal of a team counts once, not once for each player.
     *
     * @param  Collection<int, Achievement>  $achievements
     * @return array{GOLD: int, SILVER: int, BRONZE: int, MERIT: int}
     */
    public function medalCounts(Collection $achievements): array
    {
        $counts = ['GOLD' => 0, 'SILVER' => 0, 'BRONZE' => 0, 'MERIT' => 0];

        $medals = $this->countable($achievements)->unique(function (Achievement $achievement): string {
            $participation = $achievement->participation;

            return $participation->event->event_type === 'team'
                ? $participation->event_id.':'.$this->pairKey($participation).':'.$achievement->medal_type
                : (string) $achievement->id;
        });

        foreach ($medals as $achievement) {
            if (array_key_exists($achievement->medal_type, $counts)) {
                $counts[$achievement->medal_type]++;
            }
        }

        return $counts;
    }

    /**
     * @param  Collection<string, EloquentCollection<int, CoachAssignment>>  $assignmentsByPair  Those of the coach.
     * @param  Collection<string, EloquentCollection<int, Achievement>>  $achievementsByPair  Those of all coaches.
     * @param  Collection<string, int>  $membershipKeys
     * @param  list<int>  $ownAthleteIds
     * @return EloquentCollection<int, Achievement>
     */
    private function ofCoach(Collection $assignmentsByPair, Collection $achievementsByPair, Collection $membershipKeys, array $ownAthleteIds): EloquentCollection
    {
        $achievements = new EloquentCollection;

        foreach ($assignmentsByPair as $pair => $assignments) {
            foreach ($achievementsByPair->get($pair, []) as $achievement) {
                $memberId = $achievement->participation->member_id;
                $isPlayer = $memberId === null
                    || in_array($memberId, $ownAthleteIds, true)
                    || $membershipKeys->has("{$memberId}:{$pair}");

                if ($isPlayer && $assignments->contains(fn (CoachAssignment $assignment): bool => $this->fallsWithin($achievement, $assignment))) {
                    $achievements->push($achievement);
                }
            }
        }

        return $this->withoutOwnMedals($achievements->sortByDesc('id')->values(), $ownAthleteIds);
    }

    /**
     * @param  EloquentCollection<int, Coach>  $coaches
     * @return EloquentCollection<int, CoachAssignment> Those to teams of the coach's own organisation.
     */
    private function assignments(EloquentCollection $coaches): EloquentCollection
    {
        $organizationIds = $coaches->pluck('organization_id', 'id');

        return CoachAssignment::query()
            ->whereIn('coach_id', $coaches->modelKeys())
            ->with('team:id,organization_id,name')
            ->get()
            ->filter(fn (CoachAssignment $assignment): bool => $assignment->team?->organization_id === $organizationIds[$assignment->coach_id])
            ->values();
    }

    /**
     * @param  EloquentCollection<int, CoachAssignment>  $assignments
     * @return Collection<string, int> With the key "member:team:session".
     */
    private function membershipKeys(EloquentCollection $assignments): Collection
    {
        return TeamMember::query()
            ->whereIn('team_id', $assignments->pluck('team_id')->unique())
            ->whereIn('session_id', $assignments->pluck('session_id')->unique())
            ->get(['team_id', 'member_id', 'session_id'])
            ->map(fn (TeamMember $membership): string => "{$membership->member_id}:{$this->pairKey($membership)}")
            ->flip();
    }

    /**
     * All medals of the teams and sessions the coaches are assigned to.
     *
     * @param  list<int>  $coachIds
     * @param  list<string>  $relations
     * @return EloquentCollection<int, Achievement>
     */
    private function achievements(array $coachIds, array $relations): EloquentCollection
    {
        return Achievement::query()
            ->inExistingTournament()
            ->whereHas('participation', fn ($participation) => $participation
                ->whereExists(CoachAssignment::query()
                    ->whereIn('coach_id', $coachIds)
                    ->whereColumn('coach_assignments.team_id', 'participations.team_id')
                    ->whereColumn('coach_assignments.session_id', 'participations.session_id')))
            ->with($relations)
            ->get();
    }

    private function pairKey(Participation|CoachAssignment|TeamMember $record): string
    {
        return "{$record->team_id}:{$record->session_id}";
    }

    private function fallsWithin(Achievement $achievement, CoachAssignment $assignment): bool
    {
        $tournamentDate = $achievement->participation->event->tournament->date_from;

        if ($tournamentDate === null) {
            return true;
        }

        if ($assignment->assigned_at !== null && $tournamentDate->lt($assignment->assigned_at->toDateString())) {
            return false;
        }

        if ($assignment->removed_at !== null && $tournamentDate->gt($assignment->removed_at->toDateString())) {
            return false;
        }

        return true;
    }

    /**
     * A medal the coach wins is won as an athlete, not by coaching. It only belongs to the
     * coaching medals as part of a team event that other players of the team won too.
     *
     * @param  EloquentCollection<int, Achievement>  $achievements
     * @param  list<int>  $ownAthleteIds
     * @return EloquentCollection<int, Achievement>
     */
    private function withoutOwnMedals(EloquentCollection $achievements, array $ownAthleteIds): EloquentCollection
    {
        [$ownMedals, $playerMedals] = $achievements->partition(
            fn (Achievement $achievement): bool => in_array($achievement->participation->member_id, $ownAthleteIds, true)
        );

        $entryKey = fn (Achievement $achievement): string => $achievement->participation->event_id.':'.$achievement->participation->team_id;
        $playerEntries = $playerMedals->map($entryKey)->flip();

        $soloMedalIds = $ownMedals
            ->reject(fn (Achievement $achievement): bool => $achievement->participation->event->event_type === 'team'
                && $playerEntries->has($entryKey($achievement)))
            ->modelKeys();

        return $achievements->except($soloMedalIds)->values();
    }
}
