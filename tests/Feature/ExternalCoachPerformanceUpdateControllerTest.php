<?php

declare(strict_types=1);

use App\Models\AuditLog;
use App\Models\ExternalCoach;
use App\Models\ExternalCoachingAssignment;
use App\Models\ExternalCoachPerformanceUpdate;
use App\Models\ExternalTrainingAttendance;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Scopes\BelongsToOrganization;
use App\Models\Sport;
use App\Models\TrainingVenue;

function performanceUpdateFixture(array $assignmentOverrides = []): array
{
    $organization = Organization::factory()->create();
    $member = Member::factory()->create(['organization_id' => $organization->id, 'current_status' => 'ACTIVE']);
    $coach = ExternalCoach::factory()->create(['organization_id' => $organization->id, 'status' => 'active']);
    $venue = TrainingVenue::factory()->create(['organization_id' => $organization->id]);
    $sport = Sport::factory()->create(['organization_id' => $organization->id, 'is_active' => true]);
    $assignment = ExternalCoachingAssignment::factory()->create([
        'organization_id' => $organization->id,
        'member_id' => $member->id,
        'external_coach_id' => $coach->id,
        'training_venue_id' => $venue->id,
        'sport_id' => $sport->id,
        'start_date' => today()->subWeek(),
        'end_date' => today()->addWeek(),
        'status' => 'active',
        ...$assignmentOverrides,
    ]);

    return compact('organization', 'member', 'coach', 'venue', 'sport', 'assignment');
}

function performanceUpdatePayload(ExternalCoachingAssignment $assignment, array $overrides = []): array
{
    return [
        'external_coaching_assignment_id' => $assignment->id,
        'update_date' => today()->toDateString(),
        'performance_level' => 'improving',
        'performance_score' => 8,
        'training_summary' => 'Improved sprint starts and completed endurance session.',
        'improvement_notes' => 'Better recovery between intervals.',
        'injury_or_fitness_notes' => null,
        'next_focus' => 'Explosive first 20 meters.',
        ...$overrides,
    ];
}

test('external coach can submit performance update for assigned active athlete', function (): void {
    $fixture = performanceUpdateFixture();

    $this->actingAs($fixture['coach'], 'external_coach')
        ->post(route('external-coach.performance.store'), performanceUpdatePayload($fixture['assignment']))
        ->assertRedirect(route('external-coach.performance.index'));

    $update = ExternalCoachPerformanceUpdate::withoutGlobalScope(BelongsToOrganization::class)->firstOrFail();

    expect($update->organization_id)->toBe($fixture['organization']->id)
        ->and($update->member_id)->toBe($fixture['member']->id)
        ->and($update->external_coach_id)->toBe($fixture['coach']->id)
        ->and($update->sport_id)->toBe($fixture['sport']->id)
        ->and($update->review_status)->toBe('pending');
});

test('external coach performance page only lists their assigned athletes and updates', function (): void {
    $fixture = performanceUpdateFixture();
    $otherMember = Member::factory()->create([
        'organization_id' => $fixture['organization']->id,
        'full_name' => 'Other Performance Athlete',
        'current_status' => 'ACTIVE',
    ]);
    $otherCoach = ExternalCoach::factory()->create([
        'organization_id' => $fixture['organization']->id,
        'status' => 'active',
    ]);
    $otherAssignment = ExternalCoachingAssignment::factory()->create([
        'organization_id' => $fixture['organization']->id,
        'member_id' => $otherMember->id,
        'external_coach_id' => $otherCoach->id,
        'training_venue_id' => $fixture['venue']->id,
        'sport_id' => $fixture['sport']->id,
        'status' => 'active',
    ]);

    ExternalCoachPerformanceUpdate::factory()->create([
        'organization_id' => $fixture['organization']->id,
        'external_coaching_assignment_id' => $fixture['assignment']->id,
        'member_id' => $fixture['member']->id,
        'external_coach_id' => $fixture['coach']->id,
        'sport_id' => $fixture['sport']->id,
    ]);
    ExternalCoachPerformanceUpdate::factory()->create([
        'organization_id' => $fixture['organization']->id,
        'external_coaching_assignment_id' => $otherAssignment->id,
        'member_id' => $otherMember->id,
        'external_coach_id' => $otherCoach->id,
        'sport_id' => $fixture['sport']->id,
    ]);

    $this->actingAs($fixture['coach'], 'external_coach')
        ->get(route('external-coach.performance.index', ['assignment' => $fixture['assignment']->id]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('external-coach/performance/index')
            ->has('assignments', 1)
            ->has('updates', 1)
            ->where('selectedAssignmentId', (string) $fixture['assignment']->id)
            ->where('assignments.0.member.full_name', $fixture['member']->full_name)
            ->where('updates.0.member.full_name', $fixture['member']->full_name)
            ->missing('assignments.0.member.member_code')
            ->missing('updates.0.member.member_code')
            ->etc());

    $this->actingAs($fixture['coach'], 'external_coach')
        ->get(route('external-coach.performance.index', ['assignment' => $otherAssignment->id]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('selectedAssignmentId', null)
            ->etc());
});

test('the performance form leaves out athletes whose update was already sent today', function (): void {
    $fixture = performanceUpdateFixture();
    $waiting = ExternalCoachingAssignment::factory()->create([
        ...$fixture['assignment']->only(['organization_id', 'external_coach_id', 'training_venue_id', 'sport_id', 'start_date', 'end_date', 'status']),
        'member_id' => Member::factory()->create(['organization_id' => $fixture['organization']->id])->id,
    ]);

    foreach ([[$fixture['assignment'], today()], [$waiting, today()->subDay()]] as [$assignment, $date]) {
        ExternalCoachPerformanceUpdate::factory()->create([
            ...$assignment->only(['organization_id', 'member_id', 'external_coach_id', 'sport_id']),
            'external_coaching_assignment_id' => $assignment->id,
            'update_date' => $date,
        ]);
    }

    $this->actingAs($fixture['coach'], 'external_coach')
        ->get(route('external-coach.performance.index', ['assignment' => $fixture['assignment']->id]))
        ->assertInertia(fn ($page) => $page
            ->has('assignments', 1)
            ->where('assignments.0.id', $waiting->id)
            ->where('selectedAssignmentId', null)
            ->has('updates', 2)
            ->etc());
});

test('the coach sees the remarks, the later notes and the number of all updates', function (): void {
    $fixture = performanceUpdateFixture();
    $ids = [
        'organization_id' => $fixture['organization']->id,
        'external_coaching_assignment_id' => $fixture['assignment']->id,
        'member_id' => $fixture['member']->id,
        'external_coach_id' => $fixture['coach']->id,
        'sport_id' => $fixture['sport']->id,
    ];
    ExternalCoachPerformanceUpdate::factory()->count(50)
        ->sequence(fn ($sequence) => ['update_date' => today()->subDays($sequence->index + 1)])
        ->create($ids);
    ExternalCoachPerformanceUpdate::factory()->create([
        ...$ids,
        'update_date' => today(),
        'injury_or_fitness_notes' => 'Sore knee.',
        'next_focus' => 'Starts.',
        'review_status' => 'needs_correction',
        'review_remarks' => 'Add the distance.',
    ]);

    $this->actingAs($fixture['coach'], 'external_coach')
        ->get(route('external-coach.performance.index'))
        ->assertInertia(fn ($page) => $page
            ->has('updates', 50)
            ->where('updatesTotal', 51)
            ->where('updates.0.review_remarks', 'Add the distance.')
            ->etc());

    $this->actingAs($fixture['coach'], 'external_coach')
        ->get(route('external-coach.athletes.performance', $fixture['member']))
        ->assertInertia(fn ($page) => $page
            ->where('performanceUpdates.0.injury_or_fitness_notes', 'Sore knee.')
            ->where('performanceUpdates.0.next_focus', 'Starts.')
            ->etc());
});

test('external coach cannot submit performance for another coach assignment or invalid dates', function (): void {
    $fixture = performanceUpdateFixture();
    $otherCoach = ExternalCoach::factory()->create([
        'organization_id' => $fixture['organization']->id,
        'status' => 'active',
    ]);

    $this->actingAs($otherCoach, 'external_coach')
        ->post(route('external-coach.performance.store'), performanceUpdatePayload($fixture['assignment']))
        ->assertForbidden();

    $this->actingAs($fixture['coach'], 'external_coach')
        ->post(route('external-coach.performance.store'), performanceUpdatePayload($fixture['assignment'], [
            'update_date' => today()->addMonth()->toDateString(),
        ]))
        ->assertSessionHasErrors(['update_date']);
});

test('external coach performance updates can only be submitted for today', function (): void {
    $fixture = performanceUpdateFixture();

    $this->actingAs($fixture['coach'], 'external_coach')
        ->post(route('external-coach.performance.store'), performanceUpdatePayload($fixture['assignment'], [
            'update_date' => today()->subDay()->toDateString(),
        ]))
        ->assertSessionHasErrors(['update_date']);
});

test('admin can review performance update and review actions require remarks when needed', function (): void {
    $admin = rcUser('external-coach-performance-updates.view', 'external-coach-performance-updates.review');
    $member = Member::factory()->create(['organization_id' => $admin->organization_id]);
    $coach = ExternalCoach::factory()->create(['organization_id' => $admin->organization_id]);
    $venue = TrainingVenue::factory()->create(['organization_id' => $admin->organization_id]);
    $sport = Sport::factory()->create(['organization_id' => $admin->organization_id]);
    $assignment = ExternalCoachingAssignment::factory()->create([
        'organization_id' => $admin->organization_id,
        'member_id' => $member->id,
        'external_coach_id' => $coach->id,
        'training_venue_id' => $venue->id,
        'sport_id' => $sport->id,
    ]);
    $update = ExternalCoachPerformanceUpdate::factory()->create([
        'organization_id' => $admin->organization_id,
        'external_coaching_assignment_id' => $assignment->id,
        'member_id' => $member->id,
        'external_coach_id' => $coach->id,
        'sport_id' => $sport->id,
    ]);

    $this->actingAs($admin)
        ->patch(route('external-coach-performance-updates.review', $update), [
            'action' => 'reject',
        ])
        ->assertSessionHasErrors(['review_remarks']);

    $this->actingAs($admin)
        ->patch(route('external-coach-performance-updates.review', $update), [
            'action' => 'accept',
            'review_remarks' => 'Looks consistent with attendance logs.',
        ])
        ->assertRedirect(route('external-coach-performance-updates.show', $update));

    expect($update->refresh()->review_status)->toBe('accepted')
        ->and($update->reviewed_by)->toBe($admin->id)
        ->and($update->reviewed_at)->not->toBeNull();

    expect(AuditLog::query()
        ->where('entity', 'ExternalCoachPerformanceUpdate')
        ->where('entity_id', $update->id)
        ->where('action', 'updated')
        ->exists())->toBeTrue();

    $update->update(['review_status' => 'locked']);

    $this->actingAs($admin)
        ->patch(route('external-coach-performance-updates.review', $update), [
            'action' => 'accept',
        ])
        ->assertForbidden();
});

test('admin cannot review another organization performance update', function (): void {
    $admin = rcUser('external-coach-performance-updates.view', 'external-coach-performance-updates.review');
    $otherOrg = Organization::factory()->create();
    $member = Member::factory()->create(['organization_id' => $otherOrg->id]);
    $coach = ExternalCoach::factory()->create(['organization_id' => $otherOrg->id]);
    $venue = TrainingVenue::factory()->create(['organization_id' => $otherOrg->id]);
    $sport = Sport::factory()->create(['organization_id' => $otherOrg->id]);
    $assignment = ExternalCoachingAssignment::factory()->create([
        'organization_id' => $otherOrg->id,
        'member_id' => $member->id,
        'external_coach_id' => $coach->id,
        'training_venue_id' => $venue->id,
        'sport_id' => $sport->id,
    ]);
    $update = ExternalCoachPerformanceUpdate::factory()->create([
        'organization_id' => $otherOrg->id,
        'external_coaching_assignment_id' => $assignment->id,
        'member_id' => $member->id,
        'external_coach_id' => $coach->id,
        'sport_id' => $sport->id,
        'review_status' => 'pending',
    ]);

    $this->actingAs($admin)
        ->patch(route('external-coach-performance-updates.review', $update), [
            'action' => 'lock',
        ])
        ->assertNotFound();

    expect($update->refresh()->review_status)->toBe('pending');
});

test('updates keep the names of an archived athlete and coach', function (): void {
    $admin = rcUser('external-coach-performance-updates.view');
    $organization = ['organization_id' => $admin->organization_id];
    $member = Member::factory()->create($organization);
    $coach = ExternalCoach::factory()->create($organization);
    $venue = TrainingVenue::factory()->create($organization);
    $people = [
        ...$organization,
        'member_id' => $member->id,
        'external_coach_id' => $coach->id,
        'sport_id' => Sport::factory()->create($organization)->id,
    ];
    $assignment = ExternalCoachingAssignment::factory()->create([...$people, 'training_venue_id' => $venue->id]);
    $update = ExternalCoachPerformanceUpdate::factory()->create([...$people, 'external_coaching_assignment_id' => $assignment->id]);
    $member->delete();
    $coach->delete();

    $this->actingAs($admin)
        ->get(route('external-coach-performance-updates.index', ['filter' => ['member_query' => $member->full_name]]))
        ->assertInertia(fn ($page) => $page
            ->where('updates.data.0.member.full_name', $member->full_name)
            ->where('updates.data.0.external_coach.name', $coach->name));

    $this->get(route('external-coach-performance-updates.show', $update))
        ->assertInertia(fn ($page) => $page
            ->where('update.member.full_name', $member->full_name)
            ->where('update.external_coach.name', $coach->name));

    $this->get(route('external-coach-performance-updates.print'))
        ->assertInertia(fn ($page) => $page
            ->where('updates.0.member', $member->full_name)
            ->where('updates.0.external_coach', $coach->name));
});

test('member profile external coaching tab shows assignments attendance and performance updates', function (): void {
    $admin = rcUser('members.view', 'external-training-attendances.view', 'external-coach-performance-updates.view');
    $member = Member::factory()->create(['organization_id' => $admin->organization_id]);
    $coach = ExternalCoach::factory()->create(['organization_id' => $admin->organization_id]);
    $venue = TrainingVenue::factory()->create(['organization_id' => $admin->organization_id]);
    $sport = Sport::factory()->create(['organization_id' => $admin->organization_id]);
    $assignment = ExternalCoachingAssignment::factory()->create([
        'organization_id' => $admin->organization_id,
        'member_id' => $member->id,
        'external_coach_id' => $coach->id,
        'training_venue_id' => $venue->id,
        'sport_id' => $sport->id,
    ]);
    ExternalTrainingAttendance::factory()->create([
        'organization_id' => $admin->organization_id,
        'external_coaching_assignment_id' => $assignment->id,
        'member_id' => $member->id,
        'external_coach_id' => $coach->id,
        'training_venue_id' => $venue->id,
    ]);
    ExternalCoachPerformanceUpdate::factory()->create([
        'organization_id' => $admin->organization_id,
        'external_coaching_assignment_id' => $assignment->id,
        'member_id' => $member->id,
        'external_coach_id' => $coach->id,
        'sport_id' => $sport->id,
        'training_summary' => 'Improved match fitness.',
    ]);

    $this->actingAs($admin)
        ->get(route('members.external-coaching', $member))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('members/show')
            ->where('activeTab', 'external-coaching')
            ->where('externalCoaching.counts', ['attendance' => 1, 'performance' => 1, 'assignments' => 1])
            ->has('externalCoaching.days', 1));
});

test('example', function () {
    $response = $this->get('/');

    $response->assertStatus(200);
});
