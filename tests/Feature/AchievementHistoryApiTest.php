<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\Event;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Participation;
use App\Models\Permission;
use App\Models\Role;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Tournament;
use App\Models\TournamentTier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function ahApiUser(string ...$permissions): User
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
 * Seed one achievement for the given user's organisation.
 */
function ahApiSeed(User $user, string $medalType = 'GOLD'): void
{
    $org = Organization::withoutGlobalScopes()->find($user->organization_id);
    $tier = TournamentTier::firstOrCreate(
        ['code' => 'NATIONAL'],
        ['label_hi' => 'राष्ट्रीय', 'label_en' => 'National', 'weight' => 80],
    );
    $session = SportSession::factory()->create(['organization_id' => $org->id]);
    $sport = Sport::factory()->create(['organization_id' => $org->id]);
    $member = Member::factory()->create(['organization_id' => $org->id]);
    $tournament = Tournament::factory()->create([
        'organization_id' => $org->id,
        'session_id' => $session->id,
        'tier_id' => $tier->id,
        'sport_id' => $sport->id,
    ]);
    $event = Event::factory()->create(['tournament_id' => $tournament->id, 'sport_id' => $sport->id]);
    $participation = Participation::factory()->create([
        'member_id' => $member->id,
        'event_id' => $event->id,
        'session_id' => $session->id,
    ]);
    Achievement::factory()->create(['participation_id' => $participation->id, 'medal_type' => $medalType]);
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

test('unauthenticated request returns 401', function (): void {
    $this->getJson(route('v1.reports.achievement-history'))->assertUnauthorized();
});

test('user without reports.view gets 403', function (): void {
    $user = ahApiUser();

    $this->actingAs($user)
        ->getJson(route('v1.reports.achievement-history'))
        ->assertForbidden();
});

test('returns 200 with correct structure', function (): void {
    $user = ahApiUser('reports.view');
    ahApiSeed($user, 'GOLD');

    $response = $this->actingAs($user)
        ->getJson(route('v1.reports.achievement-history'))
        ->assertOk();

    expect($response->json('data'))->toHaveCount(1);
    expect($response->json('data.0'))->toHaveKeys(['member', 'tournament', 'event', 'medal_type', 'position']);
    expect($response->json('data.0.medal_type'))->toBe('GOLD');
    expect($response->json('filters'))->toHaveKeys(['session_ids', 'sport_ids', 'unit_ids', 'tier_ids', 'member_name', 'pno', 'tournament_ids', 'event_name']);
});

test('returns empty data when no achievements exist', function (): void {
    $user = ahApiUser('reports.view');

    $response = $this->actingAs($user)
        ->getJson(route('v1.reports.achievement-history'))
        ->assertOk();

    expect($response->json('data'))->toBeArray()->toBeEmpty();
});

test('achievements come in pages', function (): void {
    $user = ahApiUser('reports.view');
    ahApiSeed($user);
    $seeded = Participation::sole();
    $participations = Participation::factory()->count(10)->create([
        'member_id' => fn () => Member::factory()->create(['organization_id' => $user->organization_id])->id,
        'event_id' => $seeded->event_id,
        'session_id' => $seeded->session_id,
    ]);
    $participations->each(fn (Participation $participation) => Achievement::factory()->create(['participation_id' => $participation->id]));

    $first = $this->actingAs($user)
        ->getJson(route('v1.reports.achievement-history', ['per_page' => 10]))
        ->assertJsonCount(10, 'data')
        ->assertJsonPath('total', 11);
    $second = $this->actingAs($user)
        ->getJson(route('v1.reports.achievement-history', ['per_page' => 10, 'page' => 2]))
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('from', 11);

    expect($first->json('data.*.member.id'))->not->toContain($second->json('data.0.member.id'));

    $this->actingAs($user)
        ->get(route('reports.show', 'achievement-history'))
        ->assertInertia(fn ($page) => $page->has('table.rows', 11)->where('table.pagination.total', 11));

    // The numbers go on, and the links keep the filters.
    $this->actingAs($user)
        ->get(route('reports.show', ['key' => 'achievement-history', 'group_by' => 'date', 'per_page' => 10, 'page' => 2]))
        ->assertInertia(fn ($page) => $page
            ->has('table.rows', 1)
            ->where('table.rows.0.number', 11)
            ->where('table.pagination.links.1.url', fn (string $url): bool => str_contains($url, 'group_by=date')));

    // The print has every row.
    $this->actingAs($user)
        ->get(route('reports.print', 'achievement-history'))
        ->assertInertia(fn ($page) => $page->has('table.rows', 11)->where('table.pagination', null));
});
