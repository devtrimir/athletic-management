<?php

declare(strict_types=1);

use App\Models\Coach;
use App\Models\CoachAssignment;
use App\Models\Incharge;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Rank;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\TeamInchargeAssignment;
use App\Models\TeamMember;
use App\Models\TeamMemberMovement;
use Illuminate\Support\Facades\DB;

test('team overview route returns a focused profile shell without heavy tab props', function (): void {
    $user = rcUser('teams.view');
    $organization = Organization::findOrFail($user->organization_id);
    $session = SportSession::factory()->create([
        'organization_id' => $organization->id,
        'is_current' => true,
    ]);
    $team = Team::factory()->forOrganization($organization)->create([
        'session_id' => $session->id,
    ]);

    TeamMember::factory()->create([
        'team_id' => $team->id,
        'session_id' => $session->id,
        'member_id' => Member::factory()->create(['organization_id' => $organization->id])->id,
    ]);

    $this->actingAs($user)
        ->get(route('teams.show', $team))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('teams/show')
            ->where('activeTab', 'overview')
            ->where('team.id', $team->id)
            ->where('selectedSessionId', $session->id)
            ->has('counts')
            ->has('members')
            ->has('removedMembers')
            ->missing('memberMovements')
            ->has('coaches')
            ->missing('inchargeHistory')
            ->missing('auditLog')
        );
});

test('team players tab returns player roster payload only', function (): void {
    $user = rcUser('teams.view');
    $organization = Organization::findOrFail($user->organization_id);
    $session = SportSession::factory()->create([
        'organization_id' => $organization->id,
        'is_current' => true,
    ]);
    $team = Team::factory()->forOrganization($organization)->create([
        'session_id' => $session->id,
    ]);
    $member = Member::factory()->create(['organization_id' => $organization->id]);

    TeamMember::factory()->create([
        'team_id' => $team->id,
        'session_id' => $session->id,
        'member_id' => $member->id,
    ]);
    TeamMemberMovement::create([
        'team_id' => $team->id,
        'session_id' => $session->id,
        'member_id' => $member->id,
        'action' => 'ADDED',
        'role' => 'PLAYER',
        'effective_on' => now()->toDateString(),
        'source' => 'manual',
        'created_by' => $user->id,
    ]);

    $this->actingAs($user)
        ->get(route('teams.players', $team))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('teams/show')
            ->where('activeTab', 'players')
            ->has('members', 1)
            ->has('removedMembers')
            ->has('memberMovements', 1)
            ->has('coaches')
            ->missing('inchargeHistory')
            ->missing('auditLog')
        );
});

test('team coaches tab returns coach assignment payload only', function (): void {
    $user = rcUser('teams.view');
    $organization = Organization::findOrFail($user->organization_id);
    $session = SportSession::factory()->create([
        'organization_id' => $organization->id,
        'is_current' => true,
    ]);
    $team = Team::factory()->forOrganization($organization)->create([
        'session_id' => $session->id,
    ]);
    $coach = Coach::factory()->create(['organization_id' => $organization->id]);

    CoachAssignment::factory()->create([
        'team_id' => $team->id,
        'coach_id' => $coach->id,
        'session_id' => $session->id,
        'assigned_at' => '2024-06-15',
    ]);
    CoachAssignment::factory()->create([
        'team_id' => $team->id,
        'coach_id' => Coach::factory()->create(['organization_id' => $organization->id])->id,
        'session_id' => $session->id,
        'is_current' => false,
        'removed_at' => now(),
    ]);

    $this->actingAs($user)
        ->get(route('teams.coaches', $team))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('teams/show')
            ->where('activeTab', 'coaches')
            ->has('coaches', 1)
            ->where('coaches.0.assigned_at', '2024-06-15')
            ->where('counts.coaches_count', 1)
            ->missing('members')
            ->missing('memberMovements')
            ->missing('inchargeHistory')
            ->missing('auditLog')
        );
});

test('team prabhari tab returns incharge history and selection payload only', function (): void {
    $user = rcUser('teams.view');
    $organization = Organization::findOrFail($user->organization_id);
    $team = Team::factory()->forOrganization($organization)->create();
    $incharge = Incharge::factory()->create(['organization_id' => $organization->id]);

    TeamInchargeAssignment::factory()->create([
        'team_id' => $team->id,
        'incharge_id' => $incharge->id,
        'full_name' => $incharge->full_name,
        'pno' => $incharge->pno,
    ]);

    $this->actingAs($user)
        ->get(route('teams.incharge', $team))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('teams/show')
            ->where('activeTab', 'incharge')
            ->has('inchargeHistory', 1)
            ->has('incharges', 1)
            ->missing('members')
            ->missing('coaches')
            ->missing('auditLog')
        );
});

test('the prabhari pages show the name of the rank, and read the ranks only once for all teams', function (): void {
    Rank::query()->updateOrCreate(
        ['code' => 'INSPECTOR'],
        ['name' => 'निरीक्षक', 'short_name' => 'Insp', 'rank_order' => 40, 'is_active' => true],
    );
    $user = rcUser('teams.view');
    $organization = Organization::findOrFail($user->organization_id);
    $session = SportSession::factory()->create(['organization_id' => $organization->id, 'is_current' => true]);
    $incharge = Incharge::factory()->create(['organization_id' => $organization->id, 'rank' => 'INSPECTOR']);
    $teams = Team::factory()->count(2)->forOrganization($organization)->create(['session_id' => $session->id]);

    foreach ($teams as $team) {
        TeamInchargeAssignment::factory()->create([
            'team_id' => $team->id,
            'incharge_id' => $incharge->id,
            'rank' => 'INSPECTOR',
        ]);
    }

    $this->actingAs($user)
        ->get(route('teams.incharge', $teams->first()))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('team.current_incharge_rank', 'निरीक्षक')
            ->where('team.current_incharge_assignment.rank', 'निरीक्षक')
            ->where('inchargeHistory.0.rank', 'निरीक्षक')
            ->where('incharges.0.id', $incharge->id)
            ->where('incharges.0.rank', 'निरीक्षक')
        );

    app()->forgetScopedInstances();
    $rankQueries = 0;
    DB::listen(function ($query) use (&$rankQueries): void {
        // Only the lookup of the names; the page reads its list of ranks in another order.
        $rankQueries += str_starts_with($query->sql, 'select "code", "name", "short_name", "rank_order" from "ranks"')
            && ! str_contains($query->sql, 'order by') ? 1 : 0;
    });

    $this->get(route('teams.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('teams.data', 2)
            ->where('teams.data.0.current_incharge_assignment.rank', 'निरीक्षक')
            ->where('teams.data.1.current_incharge_assignment.rank', 'निरीक्षक')
        );

    expect($rankQueries)->toBe(1);
});

test('team changelog tab returns audit payload only', function (): void {
    $user = rcUser('teams.view');
    $organization = Organization::findOrFail($user->organization_id);
    $team = Team::factory()->forOrganization($organization)->create();

    $this->actingAs($user)
        ->get(route('teams.changelog', $team))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('teams/show')
            ->where('activeTab', 'changelog')
            ->has('auditLog')
            ->missing('members')
            ->missing('coaches')
            ->missing('inchargeHistory')
        );
});

test('team profile tab routes require team view permission', function (): void {
    $user = rcUser();
    $team = Team::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->get(route('teams.players', $team))
        ->assertForbidden();
});

test('team profile tab routes do not expose another organization team', function (): void {
    $user = rcUser('teams.view');
    $otherOrganization = Organization::factory()->create();
    $team = Team::factory()->create(['organization_id' => $otherOrganization->id]);

    $this->actingAs($user)
        ->get(route('teams.players', $team))
        ->assertNotFound();
});

test('team players tab properly loads soft-deleted members in removed roster with is_deleted flag', function (): void {
    $user = rcUser('teams.view');
    $organization = Organization::findOrFail($user->organization_id);
    $session = SportSession::factory()->create([
        'organization_id' => $organization->id,
        'is_current' => true,
    ]);
    $team = Team::factory()->forOrganization($organization)->create([
        'session_id' => $session->id,
    ]);
    $member = Member::factory()->create([
        'organization_id' => $organization->id,
        'full_name' => 'Archived Player',
        'pno' => 'PNO99999',
    ]);

    $teamMember = TeamMember::factory()->create([
        'team_id' => $team->id,
        'session_id' => $session->id,
        'member_id' => $member->id,
        'left_on' => now()->toDateString(),
    ]);

    // Soft delete the member
    $member->delete();

    $this->actingAs($user)
        ->get(route('teams.players', ['team' => $team, 'filter' => ['session_id' => $session->id]]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('teams/show')
            ->where('activeTab', 'players')
            ->where('removedMembers.0.id', $teamMember->id)
            ->where('removedMembers.0.member.full_name', 'Archived Player')
            ->where('removedMembers.0.member.pno', 'PNO99999')
            ->where('removedMembers.0.member.is_deleted', true)
        );
});

test('team players tab loads soft-deleted members in memberMovements with is_deleted flag and accurate action', function (): void {
    $user = rcUser('teams.view');
    $organization = Organization::findOrFail($user->organization_id);
    $session = SportSession::factory()->create([
        'organization_id' => $organization->id,
        'is_current' => true,
    ]);
    $team = Team::factory()->forOrganization($organization)->create([
        'session_id' => $session->id,
    ]);
    $member = Member::factory()->create([
        'organization_id' => $organization->id,
        'full_name' => 'Archived Player',
        'pno' => 'PNO99999',
    ]);

    TeamMemberMovement::create([
        'team_id' => $team->id,
        'session_id' => $session->id,
        'member_id' => $member->id,
        'action' => 'REMOVED',
        'role' => 'PLAYER',
        'effective_on' => now()->toDateString(),
        'source' => 'member_deletion',
        'created_by' => $user->id,
    ]);

    $member->delete();

    $this->actingAs($user)
        ->get(route('teams.players', ['team' => $team, 'filter' => ['session_id' => $session->id]]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('teams/show')
            ->where('activeTab', 'players')
            ->where('memberMovements.0.action', 'REMOVED')
            ->where('memberMovements.0.member.full_name', 'Archived Player')
            ->where('memberMovements.0.member.is_deleted', true)
        );
});
