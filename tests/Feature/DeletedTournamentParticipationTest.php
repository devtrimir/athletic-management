<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\Coach;
use App\Models\CoachAssignment;
use App\Models\Event;
use App\Models\Member;
use App\Models\Participation;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\TeamMember;
use App\Models\Tournament;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

/**
 * Gives a member and their coach one gold medal in a tournament that still exists
 * and one in a tournament that was deleted afterwards.
 */
beforeEach(function (): void {
    $this->user = rcUser('members.view', 'coaches.view');
    $organizationId = $this->user->organization_id;

    $sport = Sport::factory()->create(['organization_id' => $organizationId]);
    $this->member = Member::factory()->create(['organization_id' => $organizationId]);
    $this->coach = Coach::factory()->create([
        'organization_id' => $organizationId,
        'member_id' => $this->member->id,
    ]);

    $this->winMedalIn = function (Tournament $tournament) use ($organizationId, $sport): Participation {
        $team = Team::factory()->create([
            'organization_id' => $organizationId,
            'session_id' => $tournament->session_id,
            'sport_id' => $sport->id,
        ]);
        $teamSession = ['team_id' => $team->id, 'session_id' => $tournament->session_id];
        TeamMember::factory()->create([...$teamSession, 'member_id' => $this->member->id]);
        CoachAssignment::factory()->head()->create([
            ...$teamSession,
            'coach_id' => $this->coach->id,
            'assigned_at' => null,
        ]);

        $event = Event::factory()->forTournament($tournament)->create(['sport_id' => $sport->id]);
        $participation = Participation::factory()->forEvent($event)->create([
            'member_id' => $this->member->id,
            'team_id' => $team->id,
        ]);
        Achievement::factory()->forParticipation($participation)->create(['medal_type' => 'GOLD']);

        return $participation;
    };

    $session = SportSession::factory()->create(['organization_id' => $organizationId]);
    [$this->keptTournament, $deletedTournament] = Tournament::factory()->count(2)->create([
        'organization_id' => $organizationId,
        'session_id' => $session->id,
    ]);
    $this->keptParticipation = ($this->winMedalIn)($this->keptTournament);
    ($this->winMedalIn)($deletedTournament);
    $deletedTournament->delete();

    $this->actingAs($this->user);
});

test('member tabs leave out participations and medals of a deleted tournament', function (string $routeName): void {
    $this->get(route($routeName, $this->member))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('participations', 1)
            ->has('participations.0.participations', 1)
            ->where('participations.0.participations.0.id', $this->keptParticipation->id)
            ->has('achievementsData.achievements', 1)
            ->where('achievementsData.achievements.0.tournament.id', $this->keptTournament->id)
            ->where('achievementsData.summary.GOLD', 1)
            ->etc()
        );
})->with(['members.events', 'members.promotions']);

test('member print preview leaves out medals of a deleted tournament', function (): void {
    $this->get(route('members.preview', $this->member))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('achievements', 1)
            ->where('achievements.0.tournament.id', $this->keptTournament->id)
            ->etc()
        );
});

test('member achievements api leaves out medals of a deleted tournament', function (): void {
    $this->getJson(route('v1.members.achievements.index', $this->member))
        ->assertOk()
        ->assertJsonCount(1, 'data.achievements')
        ->assertJsonPath('data.achievements.0.tournament.id', $this->keptTournament->id)
        ->assertJsonPath('data.summary.GOLD', 1);
});

test('member participations api leaves out participations of a deleted tournament', function (): void {
    $this->getJson(route('v1.members.participations.index', $this->member))
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.participations.0.id', $this->keptParticipation->id);
});

test('coach achievements tab leaves out medals of a deleted tournament', function (): void {
    // A player of each team won too, because the coach's own medals are no coaching medals
    $player = Member::factory()->create(['organization_id' => $this->user->organization_id]);
    foreach (Participation::all() as $participation) {
        $teamSession = $participation->only(['team_id', 'session_id']);
        TeamMember::factory()->create([...$teamSession, 'member_id' => $player->id]);
        $playerParticipation = Participation::factory()->create([
            ...$teamSession,
            'event_id' => $participation->event_id,
            'member_id' => $player->id,
        ]);
        Achievement::factory()->forParticipation($playerParticipation)->create(['medal_type' => 'GOLD']);
    }

    $this->get(route('coaches.achievements', $this->coach))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('coachAchievements.groups', 1)
            ->where('coachAchievements.groups.0.tournament.id', $this->keptTournament->id)
            ->has('playingAchievements.records', 1)
            ->where('playingAchievements.records.0.tournament.id', $this->keptTournament->id)
            ->etc()
        );
});

test('coach preview api leaves out medals of a deleted tournament', function (): void {
    $this->getJson(route('v1.coaches.preview', $this->coach))
        ->assertOk()
        ->assertJsonCount(1, 'playing_achievements')
        ->assertJsonPath('playing_achievements.0.tournament_name', $this->keptTournament->name);
});
