<?php

declare(strict_types=1);

namespace App\Support\Members;

use App\Models\ExternalCoachingAssignment;
use App\Models\Member;
use App\Models\TeamMember;
use App\Services\Reports\MedalsByMemberReport;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;

/**
 * Short facts from the records linked to athletes, for the athletes list.
 * The full history stays on the profile. Every method loads one page of
 * athletes at once, so the number of queries does not grow with the rows.
 */
class MemberLinkedRecords
{
    public function __construct(private readonly MedalsByMemberReport $medalsByMember) {}

    /**
     * @param  EloquentCollection<int, Member>  $members
     * @return array<int, array{team: array{name: string, role: string|null}|null, coaches: array<int, mixed>, external_coaches: array<int, mixed>, medals: array<mixed>}>
     */
    public function forMembers(EloquentCollection $members, int $organizationId): array
    {
        $memberIds = $members->modelKeys();
        $memberships = $this->currentMemberships($memberIds);
        $externalCoaches = $this->externalCoaches($memberIds);
        $medals = $this->medals($memberIds, $organizationId);

        $records = [];

        foreach ($memberIds as $memberId) {
            $membership = $memberships->get($memberId);

            $records[$memberId] = [
                'team' => $membership ? ['name' => $membership->team->name, 'role' => $membership->role] : null,
                'coaches' => $membership ? $this->coachNames($membership) : [],
                'external_coaches' => $externalCoaches[$memberId] ?? [],
                'medals' => $medals[$memberId] ?? [],
            ];
        }

        return $records;
    }

    /**
     * The same rule as the active roster: not left, and the team is active.
     *
     * @param  list<int>  $memberIds
     * @return Collection<int, TeamMember>
     */
    private function currentMemberships(array $memberIds): Collection
    {
        return TeamMember::query()
            ->whereIn('member_id', $memberIds)
            ->whereNull('left_on')
            ->whereHas('team', fn (Builder $query): Builder => $query->where('is_active', true))
            ->with([
                'team:id,name',
                'team.coachAssignments' => fn (Relation $query): Relation => $query->where('is_current', true),
                'team.coachAssignments.coach:id,full_name,display_name',
            ])
            ->orderBy('id')
            ->get()
            ->keyBy('member_id');
    }

    /**
     * Coaches of the team in the session the athlete plays in.
     *
     * @return array<int, string>
     */
    private function coachNames(TeamMember $membership): array
    {
        return $membership->team->coachAssignments
            ->where('session_id', $membership->session_id)
            ->pluck('coach.display_name')
            ->filter()
            ->unique()
            ->values()
            ->all();
    }

    /**
     * @param  list<int>  $memberIds
     * @return array<int|string, array<int, mixed>>
     */
    private function externalCoaches(array $memberIds): array
    {
        return ExternalCoachingAssignment::query()
            ->whereIn('member_id', $memberIds)
            ->currentlyActive()
            ->with('externalCoach:id,name')
            ->get()
            ->groupBy('member_id')
            ->map(fn (Collection $assignments): array => $assignments
                ->pluck('externalCoach.name')
                ->filter()
                ->unique()
                ->values()
                ->all())
            ->all();
    }

    /**
     * Counted by the medals report, so the list and the report always agree.
     *
     * @param  list<int>  $memberIds
     * @return array<int, array<mixed>>
     */
    private function medals(array $memberIds, int $organizationId): array
    {
        // Without ids the report would count the medals of everyone.
        if ($memberIds === []) {
            return [];
        }

        return $this->medalsByMember
            ->run($organizationId, ['member_ids' => $memberIds])
            ->mapWithKeys(fn (array $row): array => [
                $row['member']['id'] => array_filter(Arr::only($row, MedalsByMemberReport::MEDAL_TYPES)),
            ])
            ->all();
    }
}
