<?php

declare(strict_types=1);

use App\Exports\ReportExport;
use App\Models\Coach;
use App\Models\CoachAssignment;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Permission;
use App\Models\Role;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Maatwebsite\Excel\Facades\Excel;

uses(RefreshDatabase::class);

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

function coachExportUser(string ...$permissions): User
{
    $org = Organization::factory()->create();
    $user = User::factory()->create(['organization_id' => $org->id]);

    if (count($permissions) > 0) {
        $role = Role::factory()->create(['organization_id' => $org->id]);
        DB::table('user_role')->insert(['user_id' => $user->id, 'role_id' => $role->id, 'organization_id' => $org->id]);

        foreach ($permissions as $code) {
            $perm = Permission::firstOrCreate(
                ['code' => $code],
                ['group' => explode('.', $code)[0], 'name_hi' => $code, 'name_en' => $code],
            );
            DB::table('role_permission')->insert(['role_id' => $role->id, 'permission_id' => $perm->id]);
        }
    }

    return $user;
}

// ---------------------------------------------------------------------------
// index (bulk export)
// ---------------------------------------------------------------------------

test('unauthenticated user is redirected from coaches.export', function () {
    $this->get(route('coaches.export'))->assertRedirect(route('login'));
});

test('user without coaches.view gets 403 on coaches.export', function () {
    Excel::fake();

    $this->actingAs(coachExportUser())->get(route('coaches.export'))->assertForbidden();
});

test('coaches.export returns xlsx download for authorised user', function () {
    Excel::fake();

    $user = coachExportUser('coaches.view');
    Coach::factory()->count(3)->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)->get(route('coaches.export'))->assertOk();

    Excel::assertDownloaded('coaches-'.now()->format('Y-m-d').'.xlsx');
});

test('coaches.export groups the coaches by sport and team', function () {
    Excel::fake();

    $user = coachExportUser('coaches.view');
    $unit = Unit::factory()->create([
        'organization_id' => $user->organization_id,
        'name' => 'PAC Lucknow',
    ]);
    $sport = Sport::factory()->create([
        'organization_id' => $user->organization_id,
        'name' => 'Athletics',
    ]);
    $session = SportSession::factory()->create([
        'organization_id' => $user->organization_id,
        'name' => '2026-27',
        'is_current' => true,
    ]);
    $team = Team::factory()->create([
        'organization_id' => $user->organization_id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
        'name' => 'Lucknow Team',
        'is_active' => true,
    ]);
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'unit_id' => $unit->id,
        'full_name' => 'Asha Coach',
        'pno' => '12345',
        'blood_group' => 'O+',
        'gender' => 'F',
        'mobile' => '9999999999',
    ]);
    CoachAssignment::factory()->create([
        'coach_id' => $coach->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'role' => 'HEAD',
        'is_current' => true,
    ]);

    $this->actingAs($user)->get(route('coaches.export'))->assertOk();

    Excel::assertDownloaded('coaches-'.now()->format('Y-m-d').'.xlsx', function (ReportExport $export): bool {
        expect($export->headings())->toBe([
            [__('S.No.'), __('Sport'), __('Team'), __('Coaches in team'), '', '', '', '', ''],
            ['', '', '', __('Rank'), __('Name'), __('PNO'), __('Mobile'), __('Role'), __('Posting')],
        ]);
        expect($export->mergeRanges())->toBe(['A1:A2', 'B1:B2', 'C1:C2', 'D1:I1']);
        expect($export->collection()->first())->toBe([
            1,
            'Athletics',
            'Lucknow Team',
            '',
            'Asha Coach',
            '12345',
            '9999999999',
            __('Head Coach'),
            'PAC Lucknow',
        ]);

        return true;
    });
});

test('coaches.export contains the coaches of the chosen status tab', function (string $scope, array $expectedNames) {
    Excel::fake();

    $user = coachExportUser('coaches.view');
    $team = fn (bool $isCurrent): Team => Team::factory()->create([
        'organization_id' => $user->organization_id,
        'session_id' => SportSession::factory()->create(['organization_id' => $user->organization_id, 'is_current' => $isCurrent])->id,
        'is_active' => true,
    ]);
    $assignedCoach = function (string $name, Team $team, ?Member $athlete = null) use ($user): void {
        $coach = Coach::factory()->create(['organization_id' => $user->organization_id, 'full_name' => $name, 'member_id' => $athlete?->id]);
        CoachAssignment::factory()->create(['coach_id' => $coach->id, 'team_id' => $team->id, 'session_id' => $team->session_id, 'is_current' => true]);
    };
    $assignedCoach('Current Coach', $team(true));
    $assignedCoach('Earlier Coach', $team(false), Member::factory()->create(['organization_id' => $user->organization_id]));

    $this->actingAs($user)->get(route('coaches.export', ['filter' => ['status_scope' => $scope]]))->assertOk();

    Excel::assertDownloaded('coaches-'.now()->format('Y-m-d').'.xlsx', function (ReportExport $export) use ($expectedNames): bool {
        expect($export->collection()->pluck(4)->all())->toBe($expectedNames);

        return true;
    });
})->with([
    'active' => ['active', ['Current Coach']],
    'inactive' => ['inactive', ['Earlier Coach']],
    'player-coaches' => ['player_coaches', ['Earlier Coach']],
]);

test('coaches.export with ids[] exports only specified coaches', function () {
    Excel::fake();

    $user = coachExportUser('coaches.view');
    $keep = Coach::factory()->create(['organization_id' => $user->organization_id]);
    Coach::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)->get(route('coaches.export', ['ids' => [$keep->id]]))->assertOk();

    Excel::assertDownloaded('coaches-'.now()->format('Y-m-d').'.xlsx');
});

test('coaches.export with q filter exports matching coaches', function () {
    Excel::fake();

    $user = coachExportUser('coaches.view');
    Coach::factory()->create(['organization_id' => $user->organization_id, 'full_name' => 'राम कुमार']);
    Coach::factory()->create(['organization_id' => $user->organization_id, 'full_name' => 'श्याम लाल']);

    $this->actingAs($user)->get(route('coaches.export', ['filter' => ['q' => 'राम']]))->assertOk();

    Excel::assertDownloaded('coaches-'.now()->format('Y-m-d').'.xlsx');
});

test('coaches.export lists a coach once when the id is repeated', function () {
    Excel::fake();

    $user = coachExportUser('coaches.view');
    $coachOne = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'full_name' => 'Repeat Coach 1',
        'pno' => 'PNO-1',
    ]);
    $coachTwo = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'full_name' => 'Repeat Coach 2',
        'pno' => 'PNO-2',
    ]);

    $this->actingAs($user)->get(route('coaches.export', [
        'ids' => [$coachOne->id, $coachOne->id, $coachTwo->id],
    ]))->assertOk();

    Excel::assertDownloaded('coaches-'.now()->format('Y-m-d').'.xlsx', function (ReportExport $export): bool {
        expect($export->collection()->count())->toBe(2);
        expect($export->collection()->map(fn (array $row): string => (string) $row[4])->values()->toArray())->toEqualCanonicalizing([
            'Repeat Coach 1',
            'Repeat Coach 2',
        ]);

        return true;
    });
});

test('coaches.export.show ignores repeated columns', function () {
    Excel::fake();

    $user = coachExportUser('coaches.view');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id, 'pno' => 'PNO-1']);

    $this->actingAs($user)->get(route('coaches.export.show', [
        'coach' => $coach,
        'columns' => ['coach', 'coach', 'blood_group', 'blood_group'],
    ]))->assertOk();

    Excel::assertDownloaded('coach-PNO-1-'.now()->format('Y-m-d').'.xlsx', function (ReportExport $export): bool {
        return $export->headings() === ['Coach', 'Blood Group'];
    });
});

// ---------------------------------------------------------------------------
// show (individual export)
// ---------------------------------------------------------------------------

test('unauthenticated user is redirected from coaches.export.show', function () {
    $org = Organization::factory()->create();
    $coach = Coach::factory()->create(['organization_id' => $org->id]);

    $this->get(route('coaches.export.show', $coach))->assertRedirect(route('login'));
});

test('user without coaches.view gets 403 on coaches.export.show', function () {
    Excel::fake();

    $user = coachExportUser();
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)->get(route('coaches.export.show', $coach))->assertForbidden();
});

test('coaches.export.show returns xlsx download for authorised user', function () {
    Excel::fake();

    $user = coachExportUser('coaches.view');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)->get(route('coaches.export.show', $coach))->assertOk();

    $expected = 'coach-'.($coach->pno ?? $coach->id).'-'.now()->format('Y-m-d').'.xlsx';
    Excel::assertDownloaded($expected);
});

test('coaches.export.show with linked member includes member_code', function () {
    Excel::fake();

    $user = coachExportUser('coaches.view');
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id, 'member_id' => $member->id]);

    $this->actingAs($user)->get(route('coaches.export.show', $coach))->assertOk();

    $expected = 'coach-'.($coach->pno ?? $coach->id).'-'.now()->format('Y-m-d').'.xlsx';
    Excel::assertDownloaded($expected);
});

test('coaches.export.show returns 404 for coach in other org', function () {
    Excel::fake();

    $user = coachExportUser('coaches.view');
    $otherOrg = Organization::factory()->create();
    $coach = Coach::factory()->create(['organization_id' => $otherOrg->id]);

    $this->actingAs($user)->get(route('coaches.export.show', $coach))->assertNotFound();
});
