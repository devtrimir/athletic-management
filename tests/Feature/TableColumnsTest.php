<?php

declare(strict_types=1);

use App\Models\Coach;
use App\Models\ExternalCoach;
use App\Models\ExternalCoachingAssignment;
use App\Models\ExternalTrainingAttendance;
use App\Models\Incharge;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\TeamInchargeAssignment;
use App\Models\Tournament;
use App\Models\TrainingVenue;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('the first page load knows the table columns saved in the cookie', function (): void {
    $user = User::factory()->create(['organization_id' => Organization::factory()]);
    $saved = '{"members":["photo","mobile"]}';

    $this->actingAs($user)
        ->withUnencryptedCookie('table_columns', $saved)
        ->get('/dashboard')
        ->assertInertia(fn ($page) => $page->where('tableColumns', $saved));
});

test('there are no saved table columns without the cookie', function (): void {
    $user = User::factory()->create(['organization_id' => Organization::factory()]);

    $this->actingAs($user)
        ->get('/dashboard')
        ->assertInertia(fn ($page) => $page->where('tableColumns', null));
});

/*
 * Columns that are hidden until the user adds them. Nobody would see at once
 * that the page no longer gets their values.
 */

test('the teams list sends the sport and session', function (): void {
    $user = rcUser('teams.view');
    $organization = ['organization_id' => $user->organization_id];
    $session = SportSession::factory()->create([...$organization, 'name' => '2026-27', 'is_current' => true]);
    Team::factory()->create([
        ...$organization,
        'session_id' => $session->id,
        'sport_id' => Sport::factory()->create([...$organization, 'name' => 'Judo'])->id,
        'is_active' => true,
    ]);

    $this->actingAs($user)
        ->get(route('teams.index'))
        ->assertInertia(fn ($page) => $page
            ->where('teams.data.0.sport.name', 'Judo')
            ->where('teams.data.0.session.name', '2026-27'));
});

test('the tournaments list sends the session and the number of teams', function (): void {
    $user = rcUser('tournaments.view');
    $organization = ['organization_id' => $user->organization_id];
    $session = SportSession::factory()->create([...$organization, 'name' => '2026-27', 'is_current' => true]);
    Tournament::factory()->create([...$organization, 'session_id' => $session->id]);

    $this->actingAs($user)
        ->get(route('tournaments.index'))
        ->assertInertia(fn ($page) => $page
            ->where('tournaments.data.0.session.name', '2026-27')
            ->where('tournaments.data.0.teams_count', 0));
});

test('the coaches list sends the contact and personal fields', function (): void {
    $user = rcUser('coaches.view');
    Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'coach_status' => 'RETIRED',
        'full_name_en' => 'Asha Devi',
        'email' => 'coach@example.com',
        'gender' => 'F',
        'blood_group' => 'B+',
    ]);

    $this->actingAs($user)
        ->get(route('coaches.index', ['filter' => ['status_scope' => 'inactive']]))
        ->assertInertia(fn ($page) => $page
            ->where('coaches.data.0.full_name_en', 'Asha Devi')
            ->where('coaches.data.0.email', 'coach@example.com')
            ->where('coaches.data.0.gender', 'F')
            ->where('coaches.data.0.blood_group', 'B+')
            ->where('coaches.data.0.coach_status', 'RETIRED'));
});

test('the team prabhari list sends the personal fields and the sport of the team', function (): void {
    $user = rcUser('incharges.view');
    $organization = ['organization_id' => $user->organization_id];
    $incharge = Incharge::factory()->create([
        ...$organization,
        'full_name_en' => 'Mohan Singh',
        'status' => 'ACTIVE',
        'mobile' => '9876543210',
        'email' => 'prabhari@example.com',
    ]);
    $team = Team::factory()->create([
        ...$organization,
        'sport_id' => Sport::factory()->create([...$organization, 'name' => 'Judo'])->id,
    ]);
    TeamInchargeAssignment::factory()->create(['team_id' => $team->id, 'incharge_id' => $incharge->id, 'is_current' => true]);

    $this->actingAs($user)
        ->get(route('incharges.index'))
        ->assertInertia(fn ($page) => $page
            ->where('incharges.data.0.full_name_en', 'Mohan Singh')
            ->where('incharges.data.0.status', 'ACTIVE')
            ->where('incharges.data.0.mobile', '9876543210')
            ->where('incharges.data.0.email', 'prabhari@example.com')
            ->where('incharges.data.0.current_team_assignments.0.team.sport.name', 'Judo'));
});

test('the external coaching lists send the fields of the columns a user can add', function (): void {
    $user = rcUser('external-coaching-assignments.view', 'external-training-attendances.view', 'training-venues.view');
    $organization = ['organization_id' => $user->organization_id];
    $member = Member::factory()->create($organization);
    $coach = ExternalCoach::factory()->create([...$organization, 'phone' => '9876543210']);
    $venue = TrainingVenue::factory()->create([...$organization, 'state' => 'Bihar', 'remarks' => 'Indoor hall']);
    $links = [...$organization, 'member_id' => $member->id, 'external_coach_id' => $coach->id, 'training_venue_id' => $venue->id];
    $assignment = ExternalCoachingAssignment::factory()->create([
        ...$links,
        'permission_reference_number' => 'REF-7',
        'remarks' => 'Mornings only',
    ]);
    ExternalTrainingAttendance::factory()->create([
        ...$links,
        'external_coaching_assignment_id' => $assignment->id,
        'flag_reason' => 'Outside the radius',
    ]);

    $this->actingAs($user)
        ->get(route('external-coaching-assignments.index'))
        ->assertInertia(fn ($page) => $page
            ->where('assignments.data.0.external_coach.phone', '9876543210')
            ->where('assignments.data.0.permission_reference_number', 'REF-7')
            ->where('assignments.data.0.remarks', 'Mornings only'));

    $this->get(route('external-training-attendances.index'))
        ->assertInertia(fn ($page) => $page->where('attendances.data.0.flag_reason', 'Outside the radius'));

    $this->get(route('training-venues.index'))
        ->assertInertia(fn ($page) => $page
            ->where('trainingVenues.data.0.state', 'Bihar')
            ->where('trainingVenues.data.0.remarks', 'Indoor hall'));
});
