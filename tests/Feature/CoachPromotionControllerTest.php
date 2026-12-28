<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\Coach;
use App\Models\CoachAssignment;
use App\Models\CoachPromotion;
use App\Models\Event;
use App\Models\Member;
use App\Models\Participation;
use App\Models\Rank;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\TeamMember;
use App\Models\Tournament;
use App\Models\TournamentTier;
use App\Models\User;
use App\Services\AuditLogBuilder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function promotionRank(string $code, int $order): Rank
{
    return Rank::create([
        'code' => $code,
        'name' => str($code)->replace('_', ' ')->title()->toString(),
        'short_name' => $code,
        'rank_order' => $order,
        'is_gazetted' => false,
        'is_active' => true,
    ]);
}

/**
 * @return array{session: SportSession, tournament: Tournament, team: Team, achievement: Achievement}
 */
function promotionEvidence(User $user): array
{
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id]);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $team = Team::factory()->create([
        'organization_id' => $user->organization_id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
    ]);
    $tier = TournamentTier::firstOrCreate(
        ['code' => 'NATIONAL'],
        ['label_hi' => 'राष्ट्रीय', 'label_en' => 'National', 'weight' => 80],
    );
    $tournament = Tournament::factory()->create([
        'organization_id' => $user->organization_id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
        'tier_id' => $tier->id,
    ]);
    $event = Event::factory()->forTournament($tournament)->create();
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);

    TeamMember::factory()->create([
        'team_id' => $team->id,
        'member_id' => $member->id,
        'session_id' => $session->id,
    ]);

    $participation = Participation::factory()->forEvent($event)->create([
        'member_id' => $member->id,
        'team_id' => $team->id,
        'session_id' => $session->id,
    ]);

    $achievement = Achievement::factory()->forParticipation($participation)->create([
        'medal_type' => 'GOLD',
    ]);

    return compact('session', 'tournament', 'team', 'achievement');
}

// ---------------------------------------------------------------------------
// Permissions
// ---------------------------------------------------------------------------

test('store requires managePromotions or update permission', function (): void {
    $user = rcUser('coaches.view');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $evidence = promotionEvidence($user);

    CoachAssignment::factory()->create([
        'coach_id' => $coach->id,
        'team_id' => $evidence['team']->id,
        'session_id' => $evidence['session']->id,
        'role' => 'HEAD',
        'is_current' => true,
    ]);

    $this->actingAs($user)
        ->post(route('coaches.promotions.store', $coach), [
            'to_rank' => 'CONSTABLE',
            'promotion_date' => '2026-09-05',
            'evidences' => [
                [
                    'session_id' => $evidence['session']->id,
                    'tournament_id' => $evidence['tournament']->id,
                    'team_id' => $evidence['team']->id,
                ],
            ],
        ])
        ->assertStatus(403);
});

// ---------------------------------------------------------------------------
// Store validation
// ---------------------------------------------------------------------------

test('store rejects a promotion without promotion date and to rank', function (): void {
    $user = rcUser('coaches.view', 'coaches.managePromotions');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->from(route('coaches.promotions', $coach))
        ->post(route('coaches.promotions.store', $coach), [
            'from_rank' => 'CONSTABLE',
            'reason' => 'Test reason',
        ])
        ->assertRedirect(route('coaches.promotions', $coach))
        ->assertSessionHasErrors(['promotion_date', 'to_rank']);
});

test('store rejects a reward without cash reward amount', function (): void {
    $user = rcUser('coaches.view', 'coaches.managePromotions');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->from(route('coaches.promotions', $coach))
        ->post(route('coaches.promotions.store', $coach), [
            'cash_reward_date' => '2026-09-05',
            'cash_reward_reference' => 'REF-001',
        ])
        ->assertRedirect(route('coaches.promotions', $coach))
        ->assertSessionHasErrors(['cash_reward_amount']);
});

test('store persists a promotion and falls back to coach current rank', function (): void {
    $user = rcUser('coaches.view', 'coaches.managePromotions');
    $fromRank = promotionRank('CONSTABLE', 10);
    $toRank = promotionRank('HEAD_CONSTABLE', 20);
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'rank_master_id' => $fromRank->id,
    ]);
    $evidence = promotionEvidence($user);

    CoachAssignment::factory()->create([
        'coach_id' => $coach->id,
        'team_id' => $evidence['team']->id,
        'session_id' => $evidence['session']->id,
        'role' => 'HEAD',
        'is_current' => true,
    ]);

    $this->actingAs($user)
        ->post(route('coaches.promotions.store', $coach), [
            'promotion_date' => '2026-09-05',
            'to_rank' => $toRank->code,
            'reason' => 'Medal tally promotion',
            'evidences' => [
                [
                    'session_id' => $evidence['session']->id,
                    'tournament_id' => $evidence['tournament']->id,
                    'team_id' => $evidence['team']->id,
                ],
            ],
        ])
        ->assertRedirect(route('coaches.promotions', $coach));

    $promotion = CoachPromotion::query()->where('coach_id', $coach->id)->firstOrFail();

    expect($promotion->from_rank)->toBe($fromRank->code)
        ->and($promotion->to_rank)->toBe($toRank->code)
        ->and($promotion->promotion_date->toDateString())->toBe('2026-09-05');
});

test('store persists a cash reward with evidence', function (): void {
    $user = rcUser('coaches.view', 'coaches.managePromotions');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $evidence = promotionEvidence($user);

    CoachAssignment::factory()->create([
        'coach_id' => $coach->id,
        'team_id' => $evidence['team']->id,
        'session_id' => $evidence['session']->id,
        'role' => 'HEAD',
        'is_current' => true,
    ]);

    $this->actingAs($user)
        ->post(route('coaches.promotions.store', $coach), [
            'cash_reward_amount' => '50000',
            'cash_reward_date' => '2026-09-05',
            'cash_reward_reference' => 'REF-001',
            'evidences' => [
                [
                    'session_id' => $evidence['session']->id,
                    'tournament_id' => $evidence['tournament']->id,
                    'team_id' => $evidence['team']->id,
                ],
            ],
        ])
        ->assertRedirect(route('coaches.promotions', $coach));

    $promotion = CoachPromotion::query()->where('coach_id', $coach->id)->firstOrFail();

    expect((float) $promotion->cash_reward_amount)->toBe(50000.0)
        ->and($promotion->evidences)->toHaveCount(1);
});

// ---------------------------------------------------------------------------
// Update validation
// ---------------------------------------------------------------------------

test('update rejects clearing required promotion fields', function (): void {
    $user = rcUser('coaches.view', 'coaches.managePromotions');
    $rank = promotionRank('CONSTABLE', 10);
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $promotion = CoachPromotion::factory()->create([
        'coach_id' => $coach->id,
        'organization_id' => $user->organization_id,
        'from_rank' => $rank->code,
        'to_rank' => $rank->code,
        'promotion_date' => '2026-09-01',
    ]);

    $this->actingAs($user)
        ->from(route('coaches.promotions', $coach))
        ->patch(route('coaches.promotions.update', [$coach, $promotion]), [
            'to_rank' => '',
            'promotion_date' => '',
        ])
        ->assertRedirect(route('coaches.promotions', $coach))
        ->assertSessionHasErrors(['promotion_date', 'to_rank']);
});

test('update rejects clearing required reward fields', function (): void {
    $user = rcUser('coaches.view', 'coaches.managePromotions');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $promotion = CoachPromotion::factory()->create([
        'coach_id' => $coach->id,
        'organization_id' => $user->organization_id,
        'cash_reward_amount' => '25000',
        'cash_reward_date' => '2026-09-01',
    ]);

    $this->actingAs($user)
        ->from(route('coaches.promotions', $coach))
        ->patch(route('coaches.promotions.update', [$coach, $promotion]), [
            'cash_reward_amount' => '',
        ])
        ->assertRedirect(route('coaches.promotions', $coach))
        ->assertSessionHasErrors(['cash_reward_amount']);
});

// ---------------------------------------------------------------------------
// Audit log subject
// ---------------------------------------------------------------------------

test('audit log labels promotion records as Promotion and reward records as Reward', function (): void {
    $user = rcUser('coaches.view', 'coaches.managePromotions');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);

    CoachPromotion::factory()->create([
        'coach_id' => $coach->id,
        'organization_id' => $user->organization_id,
        'from_rank' => 'CONSTABLE',
        'to_rank' => 'HEAD_CONSTABLE',
        'promotion_date' => '2026-09-01',
        'cash_reward_amount' => null,
        'cash_reward_date' => null,
        'cash_reward_reference' => null,
        'cash_reward_remarks' => null,
    ]);

    CoachPromotion::factory()->create([
        'coach_id' => $coach->id,
        'organization_id' => $user->organization_id,
        'promotion_date' => null,
        'from_rank' => null,
        'to_rank' => null,
        'reason' => null,
        'remarks' => null,
        'cash_reward_amount' => '10000',
        'cash_reward_date' => '2026-09-02',
    ]);

    $log = app(AuditLogBuilder::class)->forCoach($coach);
    $subjects = collect($log)->pluck('subject')->all();

    expect($subjects)->toContain('Promotion')
        ->and($subjects)->toContain('Reward');
});

test('updating one half of a promotion with a cash reward keeps the other half', function (): void {
    $user = rcUser('coaches.view', 'coaches.managePromotions');
    $from = promotionRank('CONSTABLE', 10);
    $to = promotionRank('HEAD_CONSTABLE', 20);
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $promotion = CoachPromotion::factory()->create([
        'coach_id' => $coach->id,
        'organization_id' => $user->organization_id,
        'from_rank' => $from->code,
        'to_rank' => $to->code,
        'promotion_date' => '2026-09-01',
        'cash_reward_amount' => '25000',
        'cash_reward_date' => '2026-09-01',
        'cash_reward_reference' => 'REF-001',
    ]);

    $this->actingAs($user)
        ->patch(route('coaches.promotions.update', [$coach, $promotion]), [
            'cash_reward_amount' => '30000',
            'cash_reward_date' => '2026-09-02',
            'cash_reward_reference' => 'REF-002',
            'cash_reward_remarks' => null,
        ])
        ->assertSessionHasNoErrors();

    $this->actingAs($user)
        ->patch(route('coaches.promotions.update', [$coach, $promotion]), [
            'promotion_date' => '2026-09-05',
            'from_rank' => $from->code,
            'to_rank' => $to->code,
            'reason' => 'National medal',
            'remarks' => null,
        ])
        ->assertSessionHasNoErrors();

    expect($promotion->refresh())
        ->to_rank->toBe($to->code)
        ->reason->toBe('National medal')
        ->cash_reward_reference->toBe('REF-002')
        ->and((float) $promotion->cash_reward_amount)->toBe(30000.0);
});

/**
 * A reward with a document, as a browser sends it: every number is text.
 *
 * @param  array{session: SportSession, tournament: Tournament, team: Team, achievement: Achievement}  $evidence
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function coachRewardUpload(array $evidence, array $overrides = []): array
{
    return [
        'cash_reward_amount' => '50000',
        'cash_reward_date' => '2026-09-05',
        'cash_reward_reference' => 'REF-001',
        'document' => UploadedFile::fake()->create('order.pdf', 200, 'application/pdf'),
        'evidences' => [[
            'session_id' => (string) $evidence['session']->id,
            'tournament_id' => (string) $evidence['tournament']->id,
            'team_id' => (string) $evidence['team']->id,
        ]],
        ...$overrides,
    ];
}

/** @return array{User, Coach, array<string, mixed>} */
function coachRewardSetup(): array
{
    Storage::fake('local');

    $user = rcUser('coaches.view', 'coaches.managePromotions');
    $coach = Coach::factory()->create(['organization_id' => $user->organization_id]);
    $evidence = promotionEvidence($user);

    CoachAssignment::factory()->create([
        'coach_id' => $coach->id,
        'team_id' => $evidence['team']->id,
        'session_id' => $evidence['session']->id,
        'role' => 'HEAD',
        'is_current' => true,
    ]);

    return [$user, $coach, $evidence];
}

test('a coach reward with a document can be added and changed', function (): void {
    [$user, $coach, $evidence] = coachRewardSetup();

    $this->actingAs($user)
        ->post(route('coaches.promotions.store', $coach), coachRewardUpload($evidence))
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('coaches.promotions', $coach));

    $promotion = CoachPromotion::sole();
    $firstPath = $promotion->document_path;

    $this->actingAs($user)
        ->patch(route('coaches.promotions.update', [$coach, $promotion]), coachRewardUpload($evidence))
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('coaches.promotions', $coach));

    expect($promotion->refresh()->evidences)->toHaveCount(1);
    Storage::disk('local')->assertMissing($firstPath);
    Storage::disk('local')->assertExists($promotion->document_path);
});

test('an event that is already rewarded is refused on the coach form and nothing is saved', function (): void {
    [$user, $coach, $evidence] = coachRewardSetup();
    $this->actingAs($user)->post(route('coaches.promotions.store', $coach), coachRewardUpload($evidence));

    $this->actingAs($user)
        ->post(route('coaches.promotions.store', $coach), coachRewardUpload($evidence))
        ->assertInvalid(['evidences' => __('Invalid or already rewarded coach reward evidence.')]);

    expect(CoachPromotion::count())->toBe(1)
        ->and(Storage::disk('local')->allFiles())->toHaveCount(1);
});

test('a coach reward refuses a wrong document', function (UploadedFile $file): void {
    [$user, $coach, $evidence] = coachRewardSetup();

    $this->actingAs($user)
        ->post(route('coaches.promotions.store', $coach), coachRewardUpload($evidence, ['document' => $file]))
        ->assertInvalid(['document']);

    expect(CoachPromotion::count())->toBe(0);
})->with([
    'too large' => fn () => UploadedFile::fake()->create('order.pdf', 5121, 'application/pdf'),
    'wrong type' => fn () => UploadedFile::fake()->create('order.exe', 10, 'application/x-msdownload'),
]);

test('a promotion sets the rank and promotion date of a coach, and removing it goes back to the initial rank', function (): void {
    $user = rcUser('coaches.view', 'coaches.managePromotions');
    $initialRank = promotionRank('CONSTABLE', 10);
    $newRank = promotionRank('HEAD_CONSTABLE', 20);
    $coach = Coach::factory()->create([
        'organization_id' => $user->organization_id,
        'rank_master_id' => $initialRank->id,
        'initial_rank' => 'CONSTABLE',
    ]);
    $evidence = promotionEvidence($user);
    CoachAssignment::factory()->create([
        'coach_id' => $coach->id,
        'team_id' => $evidence['team']->id,
        'session_id' => $evidence['session']->id,
        'is_current' => true,
    ]);

    $this->actingAs($user)
        ->post(route('coaches.promotions.store', $coach), [
            'promotion_date' => '2026-09-05',
            'to_rank' => 'HEAD_CONSTABLE',
            'evidences' => [
                [
                    'session_id' => $evidence['session']->id,
                    'tournament_id' => $evidence['tournament']->id,
                    'team_id' => $evidence['team']->id,
                ],
            ],
        ])
        ->assertSessionHasNoErrors();

    expect($coach->refresh()->rank_master_id)->toBe($newRank->id)
        ->and($coach->promotion_date->toDateString())->toBe('2026-09-05');

    $this->actingAs($user)
        ->delete(route('coaches.promotions.destroy', [$coach, $coach->promotions()->firstOrFail()]))
        ->assertRedirect();

    expect($coach->refresh()->rank_master_id)->toBe($initialRank->id)
        ->and($coach->promotion_date)->toBeNull();
});
