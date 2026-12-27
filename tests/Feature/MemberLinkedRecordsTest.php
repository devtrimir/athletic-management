<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\Coach;
use App\Models\CoachAssignment;
use App\Models\Event;
use App\Models\ExternalCoach;
use App\Models\ExternalCoachingAssignment;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Participation;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\TeamMember;
use App\Models\Tournament;
use App\Models\User;
use App\Support\Members\MemberLinkedRecords;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    $this->organization = Organization::factory()->create();
    $this->session = SportSession::factory()->create(['organization_id' => $this->organization->id]);
    $this->member = Member::factory()->create(['organization_id' => $this->organization->id]);
    $this->actingAs(User::factory()->create(['organization_id' => $this->organization->id]));

    $this->joinTeam = function (string $name, array $membership = [], bool $isActive = true): Team {
        $team = Team::factory()->create([
            'organization_id' => $this->organization->id,
            'session_id' => $this->session->id,
            'name' => $name,
            'is_active' => $isActive,
        ]);
        TeamMember::factory()->create([
            'team_id' => $team->id,
            'member_id' => $this->member->id,
            'session_id' => $this->session->id,
            'left_on' => null,
            ...$membership,
        ]);

        return $team;
    };

    $this->assignCoach = fn (Team $team, string $name, array $assignment = []): CoachAssignment => CoachAssignment::factory()->create([
        'team_id' => $team->id,
        'coach_id' => Coach::factory()->create([
            'organization_id' => $this->organization->id,
            'full_name' => $name,
            'display_name' => null,
        ])->id,
        'session_id' => $this->session->id,
        ...$assignment,
    ]);

    $this->trainWith = fn (string $name, array $assignment = []): ExternalCoachingAssignment => ExternalCoachingAssignment::factory()->create([
        'organization_id' => $this->organization->id,
        'member_id' => $this->member->id,
        'external_coach_id' => ExternalCoach::factory()->create([
            'organization_id' => $this->organization->id,
            'name' => $name,
        ])->id,
        'start_date' => today()->subMonth(),
        'end_date' => today()->addMonth(),
        ...$assignment,
    ]);

    $this->winMedal = function (string $medal): Tournament {
        $tournament = Tournament::factory()->create([
            'organization_id' => $this->organization->id,
            'session_id' => $this->session->id,
        ]);
        Achievement::factory()->create([
            'participation_id' => Participation::factory()->create([
                'event_id' => Event::factory()->create(['tournament_id' => $tournament->id])->id,
                'member_id' => $this->member->id,
                'session_id' => $this->session->id,
            ])->id,
            'medal_type' => $medal,
        ]);

        return $tournament;
    };

    $this->records = fn (): array => app(MemberLinkedRecords::class)
        ->forMembers(Member::all(), $this->organization->id)[$this->member->id];
});

test('an athlete without linked records gets empty values', function (): void {
    expect(($this->records)())->toBe([
        'team' => null,
        'coaches' => [],
        'external_coaches' => [],
        'medals' => [],
    ]);
});

test('shows the current team and its current coaches', function (): void {
    ($this->joinTeam)('Old team', ['left_on' => today()->subYear()]);
    ($this->joinTeam)('Closed team', isActive: false);
    $team = ($this->joinTeam)('Boxing team', ['role' => 'CAPTAIN']);
    $otherSession = SportSession::factory()->create(['organization_id' => $this->organization->id]);

    ($this->assignCoach)($team, 'Current Coach');
    ($this->assignCoach)($team, 'Removed Coach', ['is_current' => false]);
    ($this->assignCoach)($team, 'Deleted Coach')->coach->delete();
    ($this->assignCoach)($team, 'Coach Of Another Session', ['session_id' => $otherSession->id]);

    expect(($this->records)())
        ->team->toBe(['name' => 'Boxing team', 'role' => 'CAPTAIN'])
        ->coaches->toBe(['Current Coach']);
});

test('shows only the external coaches of today', function (): void {
    ($this->trainWith)('Active Coach');
    ($this->trainWith)('Finished Coach', ['status' => 'completed']);
    ($this->trainWith)('Expired Coach', ['end_date' => today()->subDay()]);
    ($this->trainWith)('Future Coach', ['start_date' => today()->addWeek()]);

    expect(($this->records)()['external_coaches'])->toBe(['Active Coach']);
});

test('counts the medals but not those of deleted tournaments', function (): void {
    ($this->winMedal)('GOLD');
    ($this->winMedal)('GOLD');
    ($this->winMedal)('BRONZE');
    ($this->winMedal)('SILVER')->delete();

    expect(($this->records)()['medals'])->toBe(['GOLD' => 2, 'BRONZE' => 1]);
});

test('more athletes do not need more queries', function (): void {
    $countQueries = function (): int {
        DB::flushQueryLog();
        ($this->records)();

        return count(DB::getQueryLog());
    };
    $fillMember = function (): void {
        ($this->assignCoach)(($this->joinTeam)('Team'), 'Coach');
        ($this->trainWith)('External');
        ($this->winMedal)('GOLD');
    };

    DB::enableQueryLog();
    $fillMember();
    $queriesForOne = $countQueries();

    $this->member = Member::factory()->create(['organization_id' => $this->organization->id]);
    $fillMember();

    expect($countQueries())->toBe($queriesForOne);
});

test('an empty list has no records', function (): void {
    ($this->winMedal)('GOLD');

    expect(app(MemberLinkedRecords::class)->forMembers(Member::query()->whereKey(0)->get(), $this->organization->id))->toBe([]);
});
