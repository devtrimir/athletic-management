<?php

declare(strict_types=1);

namespace App\Actions\Participations;

use App\Models\Achievement;
use App\Models\Event;
use App\Models\Participation;

/**
 * Adds players to a team in a team event. A team has one result, so its medal, position and
 * record are the same for everyone who took part, including those who were added before.
 */
class SaveTeamResult
{
    /**
     * What is left empty is taken from the result that the team already has.
     *
     * @param  array<int, int>  $memberIds
     */
    public function __invoke(
        Event $event,
        int $teamId,
        int $sessionId,
        array $memberIds,
        ?string $medalType = null,
        ?int $position = null,
        ?string $remarks = null,
    ): void {
        $teamParticipations = $event->participations()->where('team_id', $teamId)->orderBy('id');
        $before = (clone $teamParticipations)->with('achievement')->get();
        $teamAchievement = $before->pluck('achievement')->filter()->first();

        $medalType = $medalType ?: $teamAchievement?->medal_type;
        $position ??= $before->pluck('position')->filter()->first();
        $remarks ??= $teamAchievement?->remarks;
        $recordId = $before->pluck('event_record_id')->filter()->first();

        foreach ($memberIds as $memberId) {
            Participation::updateOrCreate(
                ['event_id' => $event->id, 'member_id' => $memberId],
                ['session_id' => $sessionId, 'team_id' => $teamId, 'lineup_member_ids' => null],
            );
        }

        foreach ($teamParticipations->get() as $participation) {
            $participation->update(['position' => $position, 'event_record_id' => $recordId]);

            if ($medalType !== null) {
                Achievement::updateOrCreate(
                    ['participation_id' => $participation->id],
                    ['medal_type' => $medalType, 'position' => $position, 'remarks' => $remarks],
                );
            }
        }
    }
}
