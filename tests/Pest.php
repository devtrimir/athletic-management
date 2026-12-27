<?php

use App\Models\Achievement;
use App\Models\Competition;
use App\Models\Event;
use App\Models\ExternalCoach;
use App\Models\ExternalCoachingAssignment;
use App\Models\ExternalTrainingAttendance;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Participation;
use App\Models\ParticipationAward;
use App\Models\Permission;
use App\Models\Role;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\TeamMember;
use App\Models\Tournament;
use App\Models\TournamentTier;
use App\Models\TrainingVenue;
use App\Models\User;
use App\Support\Members\MemberImportSchema;
use Database\Seeders\PointSchemeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Tests\TestCase;

/*
|--------------------------------------------------------------------------
| Test Case
|--------------------------------------------------------------------------
|
| The closure you provide to your test functions is always bound to a specific PHPUnit test
| case class. By default, that class is "PHPUnit\Framework\TestCase". Of course, you may
| need to change it using the "pest()" function to bind different classes or traits.
|
*/

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->in('Feature');

/*
|--------------------------------------------------------------------------
| Expectations
|--------------------------------------------------------------------------
|
| When you're writing tests, you often need to check that values meet certain conditions. The
| "expect()" function gives you access to a set of "expectations" methods that you can use
| to assert different things. Of course, you may extend the Expectation API at any time.
|
*/

expect()->extend('toBeOne', function () {
    return $this->toBe(1);
});

/*
|--------------------------------------------------------------------------
| Functions
|--------------------------------------------------------------------------
|
| While Pest is very powerful out-of-box, you may have some testing code specific to your
| project that you don't want to repeat in every file. Here you can also expose helpers as
| global functions to help you to reduce the number of lines of code in your test files.
|
*/

/**
 * Create an org + user with the given permission codes (for report/controller tests).
 */
function rcUser(string ...$permissions): User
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

/**
 * Build a real member-import .xlsx upload from the given data rows (schema column order).
 *
 * @param  list<list<string|null>>  $rows
 * @param  list<string>|null  $header
 */
function memberImportUpload(array $rows, ?array $header = null): UploadedFile
{
    $spreadsheet = new Spreadsheet;
    $sheet = $spreadsheet->getActiveSheet();
    $sheet->setTitle('Members');
    $sheet->fromArray($header ?? MemberImportSchema::headings(), null, 'A1');

    $rowNumber = 2;
    foreach ($rows as $row) {
        $sheet->fromArray($row, null, "A{$rowNumber}");
        $rowNumber++;
    }

    $path = tempnam(sys_get_temp_dir(), 'member-import-').'.xlsx';
    (new Xlsx($spreadsheet))->save($path);

    return new UploadedFile($path, 'members.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', null, true);
}

/**
 * A member-import data row keyed by column key, returned in schema column order.
 *
 * @param  array<string, string|null>  $overrides
 * @return list<string|null>
 */
function memberImportRow(array $overrides = []): array
{
    // PNO is required; default to a unique one so multi-row fixtures import.
    static $pnoSequence = 210700000;

    $row = array_merge([
        'pno' => (string) ++$pnoSequence,
        'full_name' => 'टेस्ट खिलाड़ी',
        'gender' => 'M',
        'dob' => '10.05.1999',
        'player_category' => 'GD',
        'player_level' => 'ZONAL',
    ], $overrides);

    return array_map(
        static fn (array $column): ?string => $row[$column['key']] ?? null,
        MemberImportSchema::columns(),
    );
}

function teamWithOrg(Organization $org): Team
{
    return Team::factory()->forOrganization($org)->create();
}

function connectToActiveTeam(Member $member): Team
{
    $session = SportSession::factory()->create(['organization_id' => $member->organization_id]);
    $team = Team::factory()->create([
        'organization_id' => $member->organization_id,
        'session_id' => $session->id,
        'is_active' => true,
    ]);

    TeamMember::factory()->create([
        'team_id' => $team->id,
        'member_id' => $member->id,
        'session_id' => $session->id,
        'left_on' => null,
    ]);

    return $team;
}

/**
 * @return array{member: Member, participation: Participation, session: SportSession, sport: Sport, tier: TournamentTier, tournament: Tournament}
 */
function pprSeedParticipation(
    Organization $org,
    array $overrides = [],
): array {
    $member = $overrides['member']
        ?? Member::factory()->create([
            'organization_id' => $org->id,
            'current_unit_id' => $overrides['unit_id'] ?? null,
        ]);
    $session = $overrides['session']
        ?? SportSession::factory()->create(['organization_id' => $org->id]);
    $sport = $overrides['sport']
        ?? Sport::factory()->create(['organization_id' => $org->id]);
    $tier = $overrides['tier']
        ?? TournamentTier::firstOrCreate(
            ['code' => $overrides['tier_code'] ?? 'NATIONAL'],
            [
                'label_hi' => $overrides['tier_code'] ?? 'NATIONAL',
                'label_en' => $overrides['tier_code'] ?? 'NATIONAL',
                'weight' => 80,
            ],
        );

    // Classify under National Games so results score from the seeded Version 1 (national gold = 60).
    (new PointSchemeSeeder)->run();
    $competition = Competition::withoutGlobalScopes()->where('organization_id', $org->id)->where('name_en', 'National Games')->first();

    $tournament = Tournament::factory()->create([
        'organization_id' => $org->id,
        'session_id' => $session->id,
        'tier_id' => $tier->id,
        'sport_id' => $sport->id,
        'competition_id' => $competition->id,
        'date_from' => '2026-03-01',
    ]);
    $event = Event::factory()->create([
        'tournament_id' => $tournament->id,
        'sport_id' => $sport->id,
    ]);
    $participation = Participation::factory()->create([
        'member_id' => $member->id,
        'event_id' => $event->id,
        'session_id' => $session->id,
    ]);

    if (($overrides['with_achievement'] ?? true) === true) {
        Achievement::factory()->create([
            'participation_id' => $participation->id,
            'medal_type' => $overrides['medal_type'] ?? 'GOLD',
        ]);
    }

    if (($overrides['award_type'] ?? null) !== null) {
        ParticipationAward::factory()->forParticipation($participation)->create([
            'organization_id' => $org->id,
            'award_type' => $overrides['award_type'],
            'title' => $overrides['award_title'] ?? 'Best Player',
            'points_override' => $overrides['award_points_override'] ?? null,
        ]);
    }

    return compact('member', 'participation', 'session', 'sport', 'tier', 'tournament');
}

/** A medal of a player in a team, which counts for the coach of that team. */
function coachedMedal(array $overrides = []): Achievement
{
    $organization = $overrides['organization'] ?? Organization::factory()->create();
    $session = $overrides['session'] ?? SportSession::factory()->create(['organization_id' => $organization->id]);
    $sport = $overrides['sport'] ?? Sport::factory()->create(['organization_id' => $organization->id]);
    $team = $overrides['team'] ?? Team::factory()->create([
        'organization_id' => $organization->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
    ]);
    $member = $overrides['member'] ?? Member::factory()->create([
        'organization_id' => $organization->id,
        'full_name' => $overrides['member_name'] ?? 'Medal Player',
    ]);
    $tier = $overrides['tier'] ?? TournamentTier::firstOrCreate(
        ['code' => $overrides['tier_code'] ?? 'NATIONAL'],
        ['label_hi' => 'राष्ट्रीय', 'label_en' => 'National', 'weight' => 80],
    );
    $tournament = $overrides['tournament'] ?? Tournament::factory()->create([
        'organization_id' => $organization->id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
        'tier_id' => $tier->id,
        'name' => $overrides['tournament_name'] ?? 'National Police Games',
        'date_from' => $overrides['date_from'] ?? '2026-02-10',
    ]);
    $event = $overrides['event'] ?? Event::factory()->forTournament($tournament)->create([
        'name' => $overrides['event_name'] ?? '100m Sprint',
        'gender_class' => $overrides['gender_class'] ?? 'M',
    ]);

    if (($overrides['create_membership'] ?? true) === true) {
        TeamMember::factory()->create([
            'team_id' => $team->id,
            'member_id' => $member->id,
            'session_id' => $session->id,
        ]);
    }

    $participation = Participation::factory()->forEvent($event)->create([
        'member_id' => $member->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
        'position' => $overrides['participation_position'] ?? 1,
    ]);

    return Achievement::factory()->forParticipation($participation)->create([
        'medal_type' => $overrides['medal_type'] ?? 'GOLD',
        'position' => $overrides['position'] ?? 1,
        'remarks' => $overrides['remarks'] ?? null,
    ]);
}

/** Finds or adds the athlete, coach, venue and sport by name, and connects them. */
function coachingAssignment(Organization $org, string $athlete = 'Amit', string $coach = 'Coach A', string $venue = 'Venue A', string $sport = 'Judo'): ExternalCoachingAssignment
{
    $inOrg = ['organization_id' => $org->id];

    return ExternalCoachingAssignment::factory()->create([
        ...$inOrg,
        'member_id' => Member::query()->withoutGlobalScopes()->where([...$inOrg, 'full_name' => $athlete])->first()->id
            ?? Member::factory()->create([...$inOrg, 'full_name' => $athlete, 'pno' => "PNO-{$athlete}"])->id,
        'external_coach_id' => ExternalCoach::query()->where([...$inOrg, 'name' => $coach])->first()->id
            ?? ExternalCoach::factory()->create([...$inOrg, 'name' => $coach])->id,
        'training_venue_id' => TrainingVenue::query()->withoutGlobalScopes()->where([...$inOrg, 'name' => $venue])->first()->id
            ?? TrainingVenue::factory()->create([...$inOrg, 'name' => $venue])->id,
        'sport_id' => Sport::query()->withoutGlobalScopes()->where([...$inOrg, 'name' => $sport])->first()->id
            ?? Sport::factory()->create([...$inOrg, 'name' => $sport])->id,
    ]);
}

/** One record per status, on the days from the first day. */
function attended(ExternalCoachingAssignment $assignment, array $statuses, array $details = [], string $firstDay = '2026-03-01'): void
{
    foreach ($statuses as $index => $status) {
        ExternalTrainingAttendance::factory()->create([
            'organization_id' => $assignment->organization_id,
            'external_coaching_assignment_id' => $assignment->id,
            'member_id' => $assignment->member_id,
            'external_coach_id' => $assignment->external_coach_id,
            'training_venue_id' => $assignment->training_venue_id,
            'attendance_date' => Carbon::parse($firstDay)->addDays($index)->toDateString(),
            'attendance_status' => $status,
            'review_status' => 'accepted',
            ...$details,
        ]);
    }
}
