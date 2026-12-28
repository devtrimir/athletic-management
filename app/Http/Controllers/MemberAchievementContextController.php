<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Participations\SaveTeamResult;
use App\Http\Requests\Members\StoreMemberAchievementFromContextRequest;
use App\Models\Achievement;
use App\Models\Event;
use App\Models\Member;
use App\Models\Participation;
use App\Models\Team;
use App\Services\Members\TournamentEventContextResolver;
use App\Services\Teams\TeamRosterService;
use App\Support\Participations\ParticipationTeamResolver;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class MemberAchievementContextController extends Controller
{
    public function __construct(
        private readonly TournamentEventContextResolver $resolver,
        private readonly ParticipationTeamResolver $participationTeamResolver,
        private readonly TeamRosterService $roster,
        private readonly SaveTeamResult $saveTeamResult,
    ) {}

    public function store(StoreMemberAchievementFromContextRequest $request, Member $member): RedirectResponse
    {
        Gate::authorize('manageBenefits', $member);

        $validated = $request->validated();
        $createContextIfMissing = (string) ($validated['reuse_mode'] ?? 'auto') === 'auto';
        $medalType = (string) ($validated['medal_type'] ?? '');
        $position = $validated['position'] ?? $validated['medal_position'] ?? null;
        $position = is_string($position) ? ((int) $position) : $position;

        if (in_array($medalType, ['GOLD', 'SILVER', 'BRONZE'], true)) {
            $position = ['GOLD' => 1, 'SILVER' => 2, 'BRONZE' => 3][$medalType];
        }

        $userId = (int) $request->user()->id;

        $storeResult = DB::transaction(function () use (
            $validated,
            $member,
            $createContextIfMissing,
            $position,
            $medalType,
            $userId
        ): array {
            $eventType = (string) ($validated['event_type'] ?? 'individual');
            $teamId = (int) ($validated['team_id'] ?? 0);
            $teamParticipation = $eventType === 'team';
            $createdContext = $this->resolver->resolveOrCreate($member, $validated, $createContextIfMissing);
            $event = $createdContext['event'];
            $sessionId = (int) (($validated['session_id'] ?? 0) ?: ($event->tournament->session_id ?? 0));

            if ($teamId > 0 && $sessionId <= 0) {
                $sessionId = (int) (Team::query()->whereKey($teamId)->value('session_id') ?? 0);

                if ($sessionId <= 0) {
                    throw ValidationException::withMessages([
                        'session_id' => __('Session is required to add member to selected team.'),
                    ]);
                }
            }

            if ($teamId <= 0) {
                $teamId = $this->resolveTeamForContext(
                    $member,
                    $event,
                    (bool) $validated['is_historical_session'],
                );

                if ($teamId <= 0 && ! $teamParticipation) {
                    $teamId = $this->participationTeamResolver->resolveTeamId(
                        (int) $member->id,
                        $sessionId,
                        (int) ($event->sport_id ?? 0),
                    ) ?? 0;
                }

                if ($teamParticipation && ! (bool) $validated['is_historical_session'] && $teamId <= 0) {
                    throw ValidationException::withMessages([
                        'team_id' => __('Team is required for team events in this session and sport. Please select a team manually.'),
                    ]);
                }
            }

            if (
                $teamParticipation
                && $teamId > 0
                && $sessionId <= 0
                && ! (bool) $validated['is_historical_session']
            ) {
                throw ValidationException::withMessages([
                    'session_id' => __('Session is required to assign team members for team events.'),
                ]);
            }

            $teamAutoResolved = (bool) (
                $validated['team_auto_resolved'] ?? false
            ) || ((int) ($validated['team_id'] ?? 0) === 0 && $teamId > 0);
            $team = $teamId > 0 ? Team::query()->find($teamId) : null;

            $remarks = $validated['remarks'] ?? null;

            if ($event->event_type === 'team' && $team !== null) {
                ($this->saveTeamResult)(
                    event: $event,
                    teamId: $team->id,
                    sessionId: $sessionId,
                    memberIds: [$member->id],
                    medalType: $medalType,
                    position: $position,
                    remarks: $remarks,
                );
            } else {
                $this->saveOwnResult($member, $event, $sessionId, $team, $medalType, $position, $remarks);
            }

            if ($team !== null) {
                $this->roster->ensurePlayer(
                    team: $team,
                    memberId: $member->id,
                    sessionId: $sessionId,
                    resultDate: $event->tournament->date_from?->toDateString(),
                    userId: $userId,
                );
            }

            return [
                'created_context' => $createdContext,
                'team' => $team,
                'team_auto_resolved' => $teamAutoResolved,
            ];
        });

        $isContextCreated = $storeResult['created_context']['tournament_created'] || $storeResult['created_context']['event_created'];
        $savedMessage = $isContextCreated
            ? __('Achievement context auto-created and recorded.')
            : __('Achievement saved.');

        $autoMappedMessage = '';
        if ($storeResult['team_auto_resolved'] && $storeResult['team'] !== null) {
            $autoMappedMessage = ' '.__(
                'Auto-mapped to active team :team.',
                ['team' => $storeResult['team']->name],
            );
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $savedMessage.$autoMappedMessage,
        ]);

        return to_route('members.events', $member);
    }

    /** The result of an athlete who did not take part with a team. Without a medal, an earlier medal is removed. */
    private function saveOwnResult(
        Member $member,
        Event $event,
        int $sessionId,
        ?Team $team,
        string $medalType,
        ?int $position,
        ?string $remarks,
    ): void {
        $participation = Participation::updateOrCreate(
            ['event_id' => $event->id, 'member_id' => $member->id],
            [
                'session_id' => $sessionId,
                'position' => $position,
                'team_id' => $team?->id,
                'lineup_member_ids' => null,
            ],
        );

        if ($medalType === '') {
            $participation->achievement?->delete();

            return;
        }

        Achievement::updateOrCreate(
            ['participation_id' => $participation->id],
            ['medal_type' => $medalType, 'position' => $position, 'remarks' => $remarks],
        );
    }

    private function resolveTeamForContext(Member $member, mixed $event, bool $isHistorical): int
    {
        $eventSportId = (int) ($event->sport_id);
        if ($eventSportId <= 0) {
            return 0;
        }

        $sessionId = (int) ($event->tournament->session_id);
        if ($sessionId <= 0) {
            return 0;
        }

        $query = Team::query()
            ->where('organization_id', (int) $member->organization_id)
            ->where('sport_id', $eventSportId)
            ->where('session_id', $sessionId);

        if (! $isHistorical) {
            $query->where('is_active', true);
        }

        $candidates = $query->pluck('id');

        if ($candidates->count() !== 1) {
            return 0;
        }

        return (int) $candidates->first();
    }
}
