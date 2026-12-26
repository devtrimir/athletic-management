<?php

use App\Models\AuditLog;
use App\Models\ExternalCoach;
use App\Models\Member;
use App\Services\AuditLogBuilder;
use App\Services\AuditLogger;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('audit rows capture actor, request context and a shared request id', function () {
    $user = rcUser('external-coaches.view', 'external-coaches.create');
    $this->actingAs($user)
        ->withHeaders(['User-Agent' => 'AuditTest/1.0'])
        ->post(route('external-coaches.store'), [
            'name' => 'Audited Coach',
            'email' => 'audited@example.test',
            'password' => 'password',
            'status' => 'active',
        ])
        ->assertSessionHasNoErrors();

    $logs = AuditLog::query()->where('entity', 'ExternalCoach')->get();

    expect($logs->pluck('action')->all())->toContain('created')
        ->and($logs->every(fn (AuditLog $log) => $log->actor_type === 'user' && $log->actor_id === $user->id && $log->user_id === $user->id))->toBeTrue()
        ->and($logs->every(fn (AuditLog $log) => $log->source === 'web' && $log->http_method === 'POST' && $log->user_agent === 'AuditTest/1.0' && $log->ip_address !== null))->toBeTrue()
        ->and($logs->pluck('request_id')->unique()->count())->toBe(1);
});

test('sync changes are logged only when something was attached or detached', function () {
    $coach = ExternalCoach::factory()->create();
    $logger = app(AuditLogger::class);

    $logger->logSync($coach, 'sports', ['attached' => [], 'detached' => [], 'updated' => []]);
    expect(AuditLog::query()->where('action', 'relation_synced')->count())->toBe(0);

    $logger->logSync($coach, 'sports', ['attached' => [3], 'detached' => [5], 'updated' => []]);
    expect(AuditLog::query()->where('action', 'relation_synced')->first()->diff)
        ->toBe(['relation' => 'sports', 'attached' => [3], 'detached' => [5]]);
});

test('actions outside a user session are attributed to the external coach or the system', function () {
    $coach = ExternalCoach::factory()->create();
    $this->actingAs($coach, 'external_coach');

    app(AuditLogger::class)->log('custom', $coach);
    expect(AuditLog::query()->latest('id')->first())
        ->actor_type->toBe('external_coach')
        ->actor_id->toBe($coach->id)
        ->user_id->toBeNull();

    auth()->guard('external_coach')->logout();
    app(AuditLogger::class)->log('custom', $coach);

    expect(AuditLog::query()->latest('id')->first())
        ->actor_type->toBe('system')
        ->source->toBe('console');
});

test('soft delete, restore and force delete are distinguished', function () {
    $coach = ExternalCoach::factory()->create();

    $coach->delete();
    $coach->restore();
    $coach->forceDelete();

    expect(AuditLog::query()->where('entity', 'ExternalCoach')->where('entity_id', $coach->id)->pluck('action')->all())
        ->toContain('deleted', 'restored', 'force_deleted');
});

test('audit log viewer requires permission, filters and is organization scoped', function () {
    $viewer = rcUser('audit-logs.view');
    $other = rcUser('external-coaches.view');

    AuditLog::create(['organization_id' => $viewer->organization_id, 'entity' => 'Member', 'entity_id' => 7, 'action' => 'created']);
    AuditLog::create(['organization_id' => $viewer->organization_id, 'entity' => 'Sport', 'entity_id' => 8, 'action' => 'updated']);
    AuditLog::create(['organization_id' => $other->organization_id, 'entity' => 'Member', 'entity_id' => 9, 'action' => 'created']);

    $this->actingAs($other)->get(route('audit-logs.index'))->assertForbidden();

    $this->actingAs($viewer)
        ->get(route('audit-logs.index', ['entity' => 'Member']))
        ->assertInertia(fn (Assert $page) => $page
            ->component('audit-logs/index')
            ->has('logs.data', 1)
            ->where('logs.data.0.entity_id', 7)
            ->where('entities', fn ($entities) => collect($entities)->contains('Member') && collect($entities)->contains('Sport')));
});

test('audit log viewer loads entries in pages of 50 for infinite scroll', function () {
    $viewer = rcUser('audit-logs.view');
    AuditLog::query()->delete();

    foreach (range(1, 60) as $i) {
        AuditLog::create(['organization_id' => $viewer->organization_id, 'entity' => 'Member', 'entity_id' => $i, 'action' => 'created']);
    }

    $this->actingAs($viewer)->get(route('audit-logs.index'))
        ->assertInertia(fn (Assert $page) => $page->has('logs.data', 50)->where('logs.total', 60));

    $this->actingAs($viewer)->get(route('audit-logs.index', ['page' => 2]))
        ->assertInertia(fn (Assert $page) => $page->has('logs.data', 10));
});

test('an entry has the time of the app on both log pages', function () {
    $this->travelTo('2026-12-26 02:00:00');
    $user = rcUser('audit-logs.view');
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);

    $log = AuditLog::query()->where('entity', 'Member')->where('entity_id', $member->id)->firstOrFail();
    $entry = collect(app(AuditLogBuilder::class)->forMember($member))->firstWhere('id', $log->id);

    expect($log->getRawOriginal('at'))->toBe('2026-12-26 02:00:00')
        ->and($entry['displayAt'])->toBe('26 Dec 2026, 02:00 AM')
        ->and($entry['date'])->toBe('2026-12-26');

    // The page gets the same moment in UTC and shows it in the time zone of the user.
    $this->actingAs($user)
        ->get(route('audit-logs.index', ['entity' => 'Member']))
        ->assertInertia(fn (Assert $page) => $page->where('logs.data.0.at', '2026-12-25T20:30:00.000000Z')->etc());
});

/** Stores the time of the entry for a new member, and of an update right after it, as a server in the given time zone did. */
function auditEntriesStoredIn(string $timezone, string $time): array
{
    test()->travelTo($time);
    $member = Member::factory()->create();
    $created = AuditLog::query()->where('entity', 'Member')->where('entity_id', $member->id)->firstOrFail();
    $updated = AuditLog::create(['organization_id' => $member->organization_id, 'entity' => 'Member', 'entity_id' => $member->id, 'action' => 'updated']);
    $ids = [$created->id, $updated->id];
    DB::table('audit_logs')->whereIn('id', $ids)->update(['at' => now($timezone)->toDateTimeString()]);

    return $ids;
}

function moveAuditLogTimes(): void
{
    (require database_path('migrations/2026_12_26_182547_move_audit_log_times_to_app_timezone.php'))->up();
}

test('the migration moves only the entries that were stored in UTC', function () {
    $utc = auditEntriesStoredIn('UTC', '2026-09-16 13:00:00');
    $local = auditEntriesStoredIn('Asia/Kolkata', '2026-09-17 04:00:00');
    $times = fn (array $ids) => DB::table('audit_logs')->whereIn('id', $ids)->pluck('at')->unique()->values()->all();

    expect($times($utc))->toBe(['2026-09-16 07:30:00']);

    moveAuditLogTimes();
    // Running it again must not move anything twice.
    moveAuditLogTimes();

    expect($times($utc))->toBe(['2026-09-16 13:00:00'])
        ->and($times($local))->toBe(['2026-09-17 04:00:00']);
});

test('the migration moves every entry when the server was always in UTC', function () {
    $ids = auditEntriesStoredIn('UTC', '2026-09-16 13:00:00');

    moveAuditLogTimes();

    expect(DB::table('audit_logs')->whereIn('id', $ids)->pluck('at')->unique()->values()->all())->toBe(['2026-09-16 13:00:00']);
});
