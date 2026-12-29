<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\Event;
use App\Models\EventRecord;
use App\Models\Member;
use App\Models\Participation;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\TeamMember;
use App\Models\Tournament;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Inertia\Testing\AssertableInertia;

uses(RefreshDatabase::class);

/** An event whose results have a gold medal, all from the same squad. */
function eventWithMedals(User $user, string $eventType, int $athletes = 1): Event
{
    $orgId = $user->organization_id;
    $session = SportSession::factory()->create(['organization_id' => $orgId]);
    $sport = Sport::factory()->create(['organization_id' => $orgId]);
    $tournament = Tournament::factory()->create(['organization_id' => $orgId, 'session_id' => $session->id]);
    $event = Event::factory()->create(['tournament_id' => $tournament->id, 'sport_id' => $sport->id, 'event_type' => $eventType]);
    $team = Team::factory()->create(['organization_id' => $orgId, 'sport_id' => $sport->id, 'session_id' => $session->id, 'is_active' => true]);

    foreach (Member::factory()->count($athletes)->create(['organization_id' => $orgId]) as $member) {
        $participation = Participation::factory()->forEvent($event)->create(['member_id' => $member->id, 'team_id' => $team->id]);
        Achievement::factory()->forParticipation($participation)->create(['medal_type' => 'GOLD', 'position' => 1]);
    }

    return $event;
}

function recordRoute(string $action, Participation $participation): string
{
    return route("tournaments.events.participants.record.{$action}", [
        $participation->event->tournament_id, $participation->event_id, $participation,
    ]);
}

/**
 * @param  array<string, mixed>  $changes
 * @return array<string, mixed>
 */
function recordInput(array $changes = []): array
{
    return [
        'is_first_record' => false,
        'previous_record' => '46.25 s',
        'previous_holder_member_id' => null,
        'previous_holder_name' => 'CRPF relay team',
        'new_record' => '46.15 s',
        'remarks' => null,
        ...$changes,
    ];
}

beforeEach(function (): void {
    $this->user = rcUser('tournaments.view', 'tournaments.update');
    $this->actingAs($this->user);
});

it('saves the record of one athlete in an individual event', function (): void {
    [$winner, $other] = eventWithMedals($this->user, 'individual', 2)->participations;

    $this->put(recordRoute('save', $winner), recordInput())->assertSessionHasNoErrors()->assertRedirect();

    $record = EventRecord::sole();

    expect($record->only(['event_id', 'previous_record', 'previous_holder_name', 'new_record']))->toBe([
        'event_id' => $winner->event_id,
        'previous_record' => '46.25 s',
        'previous_holder_name' => 'CRPF relay team',
        'new_record' => '46.15 s',
    ])
        ->and($winner->refresh()->event_record_id)->toBe($record->id)
        ->and($other->refresh()->event_record_id)->toBeNull();
});

it('saves the record of a team event once, only for those who took part', function (): void {
    $event = eventWithMedals($this->user, 'team', 4);
    $participation = $event->participations->first();
    $onlyInSquad = Member::factory()->create(['organization_id' => $this->user->organization_id]);
    TeamMember::factory()->create(['team_id' => $participation->team_id, 'member_id' => $onlyInSquad->id, 'session_id' => $participation->session_id]);
    $otherTeam = Participation::factory()->forEvent($event)->create();

    $this->put(recordRoute('save', $participation), recordInput())->assertSessionHasNoErrors();

    expect(EventRecord::sole()->participations()->pluck('id')->all())
        ->toEqualCanonicalizing($event->participations->pluck('id')->all())
        ->and($otherTeam->refresh()->event_record_id)->toBeNull();
});

it('changes the same record when it is saved again', function (): void {
    [$first, $second] = eventWithMedals($this->user, 'team', 2)->participations;

    $this->put(recordRoute('save', $first), recordInput());
    $this->put(recordRoute('save', $second), recordInput(['new_record' => '46.10 s']));

    expect(EventRecord::sole()->new_record)->toBe('46.10 s');
});

it('keeps the name of an old holder who is in the system', function (): void {
    $participation = eventWithMedals($this->user, 'individual')->participations->first();
    $holder = Member::factory()->create(['organization_id' => $this->user->organization_id]);

    $this->put(recordRoute('save', $participation), recordInput([
        'previous_holder_member_id' => $holder->id,
        'previous_holder_name' => 'ignored',
    ]));

    expect(EventRecord::sole())
        ->previous_holder_member_id->toBe($holder->id)
        ->previous_holder_name->toBe($holder->full_name);

    // The record can still be changed after its old holder was archived.
    $holder->delete();
    $this->put(recordRoute('save', $participation), recordInput(['previous_holder_member_id' => $holder->id]))->assertRedirect();
});

it('refuses an old holder of another organization', function (): void {
    $participation = eventWithMedals($this->user, 'individual')->participations->first();

    $this->put(recordRoute('save', $participation), recordInput(['previous_holder_member_id' => Member::factory()->create()->id]))
        ->assertSessionHasErrors('previous_holder_member_id');
});

it('saves a first record without the old one', function (): void {
    $participation = eventWithMedals($this->user, 'individual')->participations->first();

    $this->put(recordRoute('save', $participation), recordInput());
    $this->put(recordRoute('save', $participation), recordInput(['is_first_record' => true]))->assertSessionHasNoErrors();

    expect(EventRecord::sole())
        ->previous_record->toBeNull()
        ->previous_holder_name->toBeNull()
        ->new_record->toBe('46.15 s');
});

it('needs the old record unless it is the first one', function (): void {
    $participation = eventWithMedals($this->user, 'individual')->participations->first();

    $this->put(recordRoute('save', $participation), recordInput(['previous_record' => '']))
        ->assertSessionHasErrors('previous_record');
});

it('refuses a record without a medal', function (): void {
    $participation = eventWithMedals($this->user, 'individual')->participations->first();
    $participation->achievement->delete();

    $this->put(recordRoute('save', $participation), recordInput())->assertSessionHasErrors('new_record');

    expect(EventRecord::count())->toBe(0);
});

it('needs the permission to update tournaments', function (): void {
    $participation = eventWithMedals($this->user, 'individual')->participations->first();
    $viewer = rcUser('tournaments.view');
    $viewer->update(['organization_id' => $this->user->organization_id]);

    $this->actingAs($viewer)->put(recordRoute('save', $participation), recordInput())->assertForbidden();
    $this->actingAs($viewer)->delete(recordRoute('destroy', $participation))->assertForbidden();
});

it('removes the record from everyone and keeps the medals', function (): void {
    $event = eventWithMedals($this->user, 'team', 2);
    $participation = $event->participations->first();
    $this->put(recordRoute('save', $participation), recordInput());

    $this->delete(recordRoute('destroy', $participation))->assertRedirect();

    expect(EventRecord::count())->toBe(0)
        ->and($event->participations()->whereNotNull('event_record_id')->count())->toBe(0)
        ->and(Achievement::count())->toBe(2);
});

it('keeps the medal and position while there is a record', function (): void {
    $participation = eventWithMedals($this->user, 'team', 2)->participations->first();
    $participation->update(['position' => 1]);
    $this->put(recordRoute('save', $participation), recordInput());

    $this->patch(route('tournaments.events.participants.update', [$participation->event->tournament_id, $participation->event_id, $participation]), ['medal_type' => '', 'position' => null])
        ->assertSessionHasErrors('medal_type');

    expect(Achievement::count())->toBe(2)
        ->and($participation->refresh()->position)->toBe(1);
});

it('lets a player leave a record, but not the last one', function (): void {
    [$first, $last] = eventWithMedals($this->user, 'team', 2)->participations;
    $this->put(recordRoute('save', $first), recordInput());
    $remove = fn (Participation $participation) => $this->delete(route('tournaments.events.participants.destroy', [$participation->event->tournament_id, $participation->event_id, $participation]));

    $remove($first);
    $remove($last);

    expect(Participation::pluck('id')->all())->toBe([$last->id])
        ->and(EventRecord::count())->toBe(1);
});

it('gives the record to a player who is added to the team later', function (): void {
    $event = eventWithMedals($this->user, 'team', 2);
    $participation = $event->participations->first();
    $this->put(recordRoute('save', $participation), recordInput());
    $added = Member::factory()->create(['organization_id' => $this->user->organization_id]);
    TeamMember::factory()->create(['team_id' => $participation->team_id, 'member_id' => $added->id, 'session_id' => $participation->session_id, 'left_on' => null]);

    $this->post(route('tournaments.events.participants.store', [$event->tournament_id, $event]), [
        'participants' => [['team_id' => $participation->team_id, 'player_ids' => [$added->id]]],
    ])->assertSessionHasNoErrors();

    expect(Participation::where('member_id', $added->id)->sole()->event_record_id)->toBe(EventRecord::sole()->id);
});

it('sends the record to the event page', function (): void {
    $participation = eventWithMedals($this->user, 'individual')->participations->first();
    $this->put(recordRoute('save', $participation), recordInput());

    $this->get(route('tournaments.events.show', [$participation->event->tournament_id, $participation->event_id]))
        ->assertInertia(fn (AssertableInertia $page) => $page->loadDeferredProps(fn (AssertableInertia $reload) => $reload
            ->where('participations.0.event_record.new_record', '46.15 s')
            ->where('participations.0.event_record.previous_record', '46.25 s')));
});

it('sends the record to the achievements tab of everyone who set it', function (): void {
    $this->actingAs($this->user = rcUser('tournaments.update', 'members.view'));
    $participations = eventWithMedals($this->user, 'team', 2)->participations;
    $this->put(recordRoute('save', $participations->first()), recordInput());

    foreach ($participations as $participation) {
        $this->get(route('members.events', $participation->member_id))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('participations.0.participations.0.event_record.new_record', '46.15 s')
                ->where('participations.0.participations.0.event_record.previous_holder_name', 'CRPF relay team'));
    }
});

it('has an index on every column that records are searched by', function (string $table, string $column): void {
    expect(Schema::hasIndex($table, [$column]))->toBeTrue();
})->with([
    ['event_records', 'organization_id'],
    ['event_records', 'event_id'],
    ['event_records', 'previous_holder_member_id'],
    ['participations', 'event_record_id'],
    ['participations', 'member_id'],
    ['achievements', 'participation_id'],
    ['events', 'tournament_id'],
]);
