<?php

declare(strict_types=1);

namespace App\Rules;

use App\Models\Achievement;
use App\Models\Coach;
use App\Models\CoachAssignment;
use App\Models\CoachPromotionEvidence;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Validation\Validator;

/**
 * Checks that the chosen events were won by a team of the coach, and that no other
 * promotion (or cash reward) of the coach already uses them.
 */
class CoachPromotionEvidences
{
    public function __construct(
        private readonly Coach $coach,
        private readonly bool $isReward,
        private readonly ?int $promotionId = null,
    ) {}

    public function __invoke(Validator $validator): void
    {
        $evidences = $validator->getData()['evidences'] ?? [];

        if ($evidences === [] || $validator->errors()->isNotEmpty()) {
            return;
        }

        $availableKeys = $this->availableKeys();

        foreach ($evidences as $evidence) {
            if (! isset($availableKeys[self::key($evidence)]) || $this->isAlreadyUsed($evidence)) {
                $validator->errors()->add('evidences', __('Invalid or already rewarded coach reward evidence.'));

                return;
            }
        }
    }

    /** @return Builder<CoachPromotionEvidence> */
    private function evidenceOfOtherRecords(): Builder
    {
        return CoachPromotionEvidence::query()
            ->whereHas('coachPromotion', fn ($query) => $query
                ->where('coach_id', $this->coach->id)
                ->when($this->promotionId !== null, fn ($q) => $q->whereKeyNot($this->promotionId))
                ->whereNotNull($this->isReward ? 'cash_reward_amount' : 'to_rank'));
    }

    /** @param  array<string, mixed>  $evidence */
    private function isAlreadyUsed(array $evidence): bool
    {
        return $this->evidenceOfOtherRecords()
            ->where('session_id', $evidence['session_id'])
            ->where('tournament_id', $evidence['tournament_id'])
            ->when(
                isset($evidence['event_id']),
                fn ($q) => $q->where(fn ($sub) => $sub->where('event_id', $evidence['event_id'])->orWhereNull('event_id')),
                fn ($q) => $q->where('team_id', $evidence['team_id'] ?? null),
            )
            ->when(
                isset($evidence['team_id']),
                fn ($q) => $q->where('team_id', $evidence['team_id']),
            )
            ->exists();
    }

    /** @return array<string, true> */
    private function availableKeys(): array
    {
        $assignments = CoachAssignment::query()
            ->where('coach_id', $this->coach->id)
            ->whereHas('team', fn ($query) => $query->where('organization_id', $this->coach->organization_id))
            ->get(['team_id', 'session_id']);

        if ($assignments->isEmpty()) {
            return [];
        }

        $assignmentPairs = $assignments
            ->map(fn (CoachAssignment $assignment): string => $assignment->team_id.':'.$assignment->session_id)
            ->unique()
            ->values();

        $usedEvidenceKeys = [];
        $this->evidenceOfOtherRecords()
            ->get(['session_id', 'tournament_id', 'event_id', 'team_id'])
            ->each(function (CoachPromotionEvidence $evidence) use (&$usedEvidenceKeys): void {
                $usedEvidenceKeys[self::key([
                    'session_id' => $evidence->session_id,
                    'tournament_id' => $evidence->tournament_id,
                    'event_id' => $evidence->event_id,
                    'team_id' => $evidence->team_id,
                ])] = true;

                if ($evidence->event_id === null) {
                    $usedEvidenceKeys[self::key([
                        'session_id' => $evidence->session_id,
                        'tournament_id' => $evidence->tournament_id,
                        'team_id' => $evidence->team_id,
                    ])] = true;
                }
            });

        $achievements = Achievement::query()
            ->whereHas('participation', function ($query) use ($assignmentPairs): void {
                $query
                    ->whereHas('team', fn ($teamQuery) => $teamQuery->where('organization_id', $this->coach->organization_id))
                    ->where(function ($pairQuery) use ($assignmentPairs): void {
                        foreach ($assignmentPairs as $pair) {
                            [$teamId, $sessionId] = explode(':', $pair);

                            $pairQuery->orWhere(function ($query) use ($teamId, $sessionId): void {
                                $query
                                    ->where('team_id', (int) $teamId)
                                    ->where('session_id', (int) $sessionId);
                            });
                        }
                    });
            })
            ->with(['participation:id,session_id,team_id,event_id', 'participation.event:id,tournament_id'])
            ->get(['id', 'participation_id']);

        $available = [];

        foreach ($achievements as $achievement) {
            $eventKey = self::key([
                'session_id' => $achievement->participation->session_id,
                'tournament_id' => $achievement->participation->event->tournament_id,
                'event_id' => $achievement->participation->event_id,
                'team_id' => $achievement->participation->team_id,
            ]);

            $tournamentKey = self::key([
                'session_id' => $achievement->participation->session_id,
                'tournament_id' => $achievement->participation->event->tournament_id,
                'team_id' => $achievement->participation->team_id,
            ]);

            if (! isset($usedEvidenceKeys[$eventKey])) {
                $available[$eventKey] = true;
            }

            if (! isset($usedEvidenceKeys[$tournamentKey])) {
                $available[$tournamentKey] = true;
            }
        }

        return $available;
    }

    /** @param  array<string, mixed>  $evidence */
    public static function key(array $evidence): string
    {
        if (isset($evidence['event_id'])) {
            return $evidence['session_id'].':'.$evidence['tournament_id'].':'.$evidence['event_id'].':'.($evidence['team_id'] ?? 0);
        }

        return $evidence['session_id'].':'.$evidence['tournament_id'].':'.($evidence['team_id'] ?? 0);
    }
}
