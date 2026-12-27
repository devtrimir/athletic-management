<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\AchievementBenefit;
use App\Models\Event;
use App\Models\Member;
use App\Models\MemberPromotion;
use App\Models\Organization;
use App\Models\Participation;
use App\Models\Rank;
use App\Models\Tournament;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

function memberPromotionUser(): User
{
    return rcUser('members.view', 'members.manageBenefits', 'media.upload');
}

function promotionFixtures(Member $member): array
{
    $tournament = Tournament::factory()->forOrganization($member->organization)->create();
    $event = Event::factory()->forTournament($tournament)->create();
    $participation = Participation::factory()->for($member)->forEvent($event)->create();
    $achievement = Achievement::factory()->forParticipation($participation)->create();

    return [$participation, $achievement];
}

function promotionRanks(Organization $organization): array
{
    $fromRank = Rank::create([
        'code' => 'CONSTABLE',
        'name' => 'कांस्टेबल',
        'short_name' => 'CT',
        'rank_order' => 1,
        'cadre_type' => null,
        'is_gazetted' => false,
        'aliases' => ['Constable'],
        'is_active' => true,
    ]);

    $toRank = Rank::create([
        'code' => 'HEAD_CONSTABLE',
        'name' => 'हेड कांस्टेबल',
        'short_name' => 'HC',
        'rank_order' => 2,
        'cadre_type' => null,
        'is_gazetted' => false,
        'aliases' => ['Head Constable'],
        'is_active' => true,
    ]);

    return [$fromRank, $toRank];
}

test('member show exposes promotions tab data', function () {
    $user = memberPromotionUser();
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    promotionRanks($member->organization);
    [$participation, $achievement] = promotionFixtures($member);

    $promotion = MemberPromotion::create([
        'organization_id' => $member->organization_id,
        'member_id' => $member->id,
        'promotion_date' => now()->toDateString(),
        'from_rank' => 'Constable',
        'to_rank' => 'Head Constable',
        'reason' => 'Outstanding tournament performance across multiple events.',
        'remarks' => 'Reviewed by committee.',
        'recorded_by' => $user->id,
    ]);

    $promotion->evidences()->createMany([
        [
            'organization_id' => $member->organization_id,
            'evidencable_type' => 'participation',
            'evidencable_id' => $participation->id,
        ],
        [
            'organization_id' => $member->organization_id,
            'evidencable_type' => 'achievement',
            'evidencable_id' => $achievement->id,
        ],
    ]);

    $this->actingAs($user)
        ->get(route('members.promotions', $member))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('members/show'));
});

test('member preview promotion rows include event evidence details', function () {
    $user = memberPromotionUser();
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    promotionRanks($member->organization);

    $tournament = Tournament::factory()
        ->forOrganization($member->organization)
        ->create([
            'name' => 'Police Athletics Championship',
            'date_from' => '2026-01-10',
            'venue' => 'Lucknow',
        ]);
    $event = Event::factory()
        ->forTournament($tournament)
        ->create([
            'name' => '100m Sprint',
            'gender_class' => 'OPEN',
        ]);
    $participation = Participation::factory()
        ->for($member)
        ->forEvent($event)
        ->create(['position' => 1]);
    $achievement = Achievement::factory()
        ->forParticipation($participation)
        ->create([
            'medal_type' => 'GOLD',
            'position' => 1,
        ]);
    AchievementBenefit::create([
        'organization_id' => $member->organization_id,
        'benefitable_type' => 'achievement',
        'benefitable_id' => $achievement->id,
        'benefit_type' => 'PROMOTION',
        'promoted_from_rank' => 'CONSTABLE',
        'promoted_to_rank' => 'HEAD_CONSTABLE',
        'benefit_date' => '2026-02-01',
        'order_reference' => 'PROMO-100',
    ]);

    $promotion = MemberPromotion::create([
        'organization_id' => $member->organization_id,
        'member_id' => $member->id,
        'promotion_date' => '2026-02-01',
        'from_rank' => 'CONSTABLE',
        'to_rank' => 'HEAD_CONSTABLE',
        'reason' => 'Promotion after championship result.',
        'recorded_by' => $user->id,
    ]);
    $promotion->evidences()->create([
        'organization_id' => $member->organization_id,
        'evidencable_type' => 'achievement',
        'evidencable_id' => $achievement->id,
    ]);

    $version = file_exists(public_path('build/manifest.json')) ? hash_file('xxh128', public_path('build/manifest.json')) : null;

    $response = $this->actingAs($user)
        ->getJson(route('members.preview', $member), [
            'X-Inertia' => 'true',
            'X-Inertia-Partial-Component' => 'members/print-preview',
            'X-Inertia-Partial-Data' => 'promotions',
            'X-Inertia-Version' => $version,
        ])
        ->assertOk();

    $promotionRow = $response->json('props.promotions.0');
    $evidence = $promotionRow['evidences'][0];

    expect($promotionRow['to_rank'])->toBe('HEAD_CONSTABLE')
        ->and($evidence['type'])->toBe('achievement')
        ->and($evidence['tournament']['name'])->toBe('Police Athletics Championship')
        ->and($evidence['event']['name'])->toBe('100m Sprint')
        ->and($evidence['achievement']['medal_type'])->toBe('GOLD')
        ->and($evidence['achievement']['benefits'][0]['order_reference'])->toBe('PROMO-100');
});

test('member promotion records evidence and appears in database', function () {
    $user = memberPromotionUser();
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    [$fromRank, $toRank] = promotionRanks($member->organization);
    $member->update(['rank' => $fromRank->code]);
    [$participation, $achievement] = promotionFixtures($member);

    $response = $this->actingAs($user)->post(route('members.promotions.store', $member), [
        'promotion_date' => now()->toDateString(),
        'from_rank' => $fromRank->code,
        'to_rank' => $toRank->code,
        'cash_reward_amount' => '5000.00',
        'cash_reward_date' => now()->toDateString(),
        'cash_reward_reference' => 'ORDER-42',
        'cash_reward_remarks' => 'Reward for tournament performance.',
        'reason' => 'Promoted after sustained tournament performance.',
        'remarks' => 'Multiple events reviewed.',
        'evidences' => [
            ['type' => 'participation', 'id' => $participation->id],
            ['type' => 'achievement', 'id' => $achievement->id],
        ],
    ]);

    $response->assertRedirect(route('members.promotions', $member));

    $promotion = MemberPromotion::query()->where('member_id', $member->id)->first();
    expect($promotion)->not->toBeNull();
    expect($promotion?->to_rank)->toBe($toRank->code);
    expect($promotion?->cash_reward_amount)->toBe('5000.00');
    expect($promotion?->cash_reward_reference)->toBe('ORDER-42');
    expect($member->refresh()->rank)->toBe($toRank->code);
    expect($member->refresh()->promotion_date?->toDateString())->toBe(now()->toDateString());
    expect($promotion?->evidences()->count())->toBe(2);
});

test('member promotion rejects legacy achievement evidence', function () {
    $user = memberPromotionUser();
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    [$fromRank, $toRank] = promotionRanks($member->organization);
    $member->update(['rank' => $fromRank->code]);

    $response = $this->actingAs($user)->post(route('members.promotions.store', $member), [
        'promotion_date' => now()->toDateString(),
        'from_rank' => $fromRank->code,
        'to_rank' => $toRank->code,
        'reason' => 'Legacy achievement evidence should not be accepted.',
        'evidences' => [
            ['type' => 'member_legacy_achievement', 'id' => 1],
        ],
    ]);

    $response->assertInvalid(['evidences.0.type']);
});

test('cash reward only record does not change member rank or promotion date', function () {
    $user = memberPromotionUser();
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    [$fromRank] = promotionRanks($member->organization);
    $member->update(['rank' => $fromRank->code, 'initial_rank' => 'HEAD_CONSTABLE', 'promotion_date' => null]);
    [$participation, $achievement] = promotionFixtures($member);

    $response = $this->actingAs($user)->post(route('members.promotions.store', $member), [
        'cash_reward_only' => true,
        'from_rank' => $fromRank->code,
        'to_rank' => $fromRank->code,
        'cash_reward_amount' => '5000.00',
        'cash_reward_date' => now()->toDateString(),
        'cash_reward_reference' => 'REWARD-42',
        'cash_reward_remarks' => 'Cash reward only.',
        'evidences' => [
            ['type' => 'participation', 'id' => $participation->id],
            ['type' => 'achievement', 'id' => $achievement->id],
        ],
    ]);

    $response->assertRedirect(route('members.promotions', $member));

    $promotion = MemberPromotion::query()->where('member_id', $member->id)->first();

    expect($promotion?->promotion_date)->toBeNull();
    expect($promotion?->from_rank)->toBe($fromRank->code);
    expect($promotion?->to_rank)->toBe($fromRank->code);
    expect($promotion?->cash_reward_amount)->toBe('5000.00');
    expect($promotion?->cash_reward_reference)->toBe('REWARD-42');
    expect($member->refresh()->rank)->toBe($fromRank->code);
    expect($member->promotion_date)->toBeNull();
    expect($promotion?->evidences()->count())->toBe(2);
});

test('removing a cash reward does not change the rank or promotion date', function () {
    $user = memberPromotionUser();
    $member = Member::factory()->create([
        'organization_id' => $user->organization_id,
        'initial_rank' => 'CONSTABLE',
        'rank' => 'HEAD_CONSTABLE',
        'promotion_date' => '2024-01-15',
    ]);
    $reward = MemberPromotion::factory()->create([
        'organization_id' => $user->organization_id,
        'member_id' => $member->id,
        'promotion_date' => null,
        'from_rank' => 'HEAD_CONSTABLE',
        'to_rank' => 'HEAD_CONSTABLE',
        'cash_reward_amount' => '5000.00',
    ]);

    $this->actingAs($user)
        ->delete(route('members.promotions.destroy', [$member, $reward]))
        ->assertRedirect(route('members.promotions', $member));

    expect($member->refresh()->rank)->toBe('HEAD_CONSTABLE')
        ->and($member->promotion_date?->toDateString())->toBe('2024-01-15');
});

test('member promotion created from coach page redirects back to coach', function () {
    $user = memberPromotionUser();
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    [, $toRank] = promotionRanks($member->organization);
    [$participation] = promotionFixtures($member);

    $this->from('/coaches/123')
        ->actingAs($user)
        ->post(route('members.promotions.store', $member), [
            'promotion_date' => now()->toDateString(),
            'to_rank' => $toRank->code,
            'reason' => 'Promoted from coach profile.',
            'evidences' => [
                ['type' => 'participation', 'id' => $participation->id],
            ],
        ])
        ->assertRedirect('/coaches/123');
});

test('member promotion requires promotion date and target rank', function () {
    $user = memberPromotionUser();
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    [$participation] = promotionFixtures($member);

    $response = $this->actingAs($user)->post(route('members.promotions.store', $member), [
        'evidences' => [
            ['type' => 'participation', 'id' => $participation->id],
        ],
    ]);

    $response->assertInvalid(['promotion_date', 'to_rank']);
});

test('cash reward requires amount, date, and reference', function () {
    $user = memberPromotionUser();
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    [$participation] = promotionFixtures($member);

    $response = $this->actingAs($user)->post(route('members.promotions.store', $member), [
        'cash_reward_only' => true,
        'evidences' => [
            ['type' => 'participation', 'id' => $participation->id],
        ],
    ]);

    $response->assertInvalid(['cash_reward_amount', 'cash_reward_date', 'cash_reward_reference']);
});

test('member promotion updates cash reward fields', function () {
    $user = memberPromotionUser();
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    [$fromRank, $toRank] = promotionRanks($member->organization);
    $member->update(['rank' => $fromRank->code]);
    [$participation, $achievement] = promotionFixtures($member);

    $promotion = MemberPromotion::create([
        'organization_id' => $member->organization_id,
        'member_id' => $member->id,
        'promotion_date' => now()->toDateString(),
        'from_rank' => $fromRank->code,
        'to_rank' => $toRank->code,
        'cash_reward_amount' => '1000.00',
        'cash_reward_date' => now()->toDateString(),
        'cash_reward_reference' => 'OLD-REF',
        'cash_reward_remarks' => 'Old remarks.',
        'recorded_by' => $user->id,
    ]);

    $promotion->evidences()->createMany([
        [
            'organization_id' => $member->organization_id,
            'evidencable_type' => 'participation',
            'evidencable_id' => $participation->id,
        ],
        [
            'organization_id' => $member->organization_id,
            'evidencable_type' => 'achievement',
            'evidencable_id' => $achievement->id,
        ],
    ]);

    $response = $this->actingAs($user)->patch(route('members.promotions.update', [$member, $promotion]), [
        'to_rank' => $toRank->code,
        'cash_reward_amount' => '7500.00',
        'cash_reward_date' => now()->addDay()->toDateString(),
        'cash_reward_reference' => 'NEW-REF',
        'cash_reward_remarks' => 'Updated reward.',
        'evidences' => [
            ['type' => 'participation', 'id' => $participation->id],
            ['type' => 'achievement', 'id' => $achievement->id],
        ],
    ]);

    $response->assertRedirect(route('members.promotions', $member));

    $promotion->refresh();

    expect($promotion->cash_reward_amount)->toBe('7500.00');
    expect($promotion->cash_reward_reference)->toBe('NEW-REF');
    expect($promotion->cash_reward_remarks)->toBe('Updated reward.');
});

test('cash reward validation explains when selected event has no achievement', function () {
    $user = memberPromotionUser();
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    $tournament = Tournament::factory()->forOrganization($member->organization)->create();
    $event = Event::factory()->forTournament($tournament)->create();
    $participation = Participation::factory()->for($member)->forEvent($event)->create();

    $response = $this->actingAs($user)->postJson(route('achievement-benefits.store'), [
        'benefitable_type' => 'participation',
        'benefitable_id' => $participation->id,
        'benefit_type' => 'CASH_AWARD',
        'cash_amount' => '5000.00',
    ]);

    $response->assertInvalid([
        'benefitable_type' => __('Cash reward can only be added for an event that has a recorded achievement.'),
    ]);
});

test('achievement benefit rejects legacy achievement source from coach page', function () {
    $user = memberPromotionUser();
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    [$participation] = promotionFixtures($member);

    $this
        ->actingAs($user)
        ->post(route('achievement-benefits.store'), [
            'benefitable_type' => 'member_legacy_achievement',
            'benefitable_id' => $participation->id,
            'benefit_type' => 'CASH_AWARD',
            'cash_amount' => '5000.00',
            'benefit_date' => '2026-02-01',
            'order_reference' => 'REWARD-100',
        ])
        ->assertInvalid(['benefitable_type']);
});

test('member promotion accepts an uploaded document and stores it privately', function () {
    Storage::fake('local');

    $user = memberPromotionUser();
    $viewer = memberPromotionUser();
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    [$fromRank, $toRank] = promotionRanks($member->organization);
    $member->update(['rank' => $fromRank->code]);
    [, $achievement] = promotionFixtures($member);
    $file = UploadedFile::fake()->create('promotion-order.pdf', 200, 'application/pdf');

    $this->actingAs($user)
        ->post(route('members.promotions.store', $member), [
            'promotion_date' => now()->toDateString(),
            'from_rank' => $fromRank->code,
            'to_rank' => $toRank->code,
            'document' => $file,
            'evidences' => [
                ['type' => 'achievement', 'id' => $achievement->id],
            ],
        ])
        ->assertRedirect(route('members.promotions', $member));

    $promotion = MemberPromotion::where('member_id', $member->id)->firstOrFail();

    expect($promotion->document_path)->not->toBeNull()
        ->and($promotion->document_original_name)->toBe('promotion-order.pdf')
        ->and($promotion->document_mime_type)->toBe('application/pdf');
    Storage::disk('local')->assertExists($promotion->document_path);

    $this->actingAs($user)
        ->get(route('members.promotions', $member))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('promotions.0.document.original_name', 'promotion-order.pdf')
            ->where('promotions.0.document.preview_url', route('members.promotions.document.preview', [$member, $promotion]))
            ->where('promotions.0.document.download_url', route('members.promotions.document', [$member, $promotion]))
        );

    expect(route('members.promotions.document', [$member, $promotion]))->not->toContain('/storage/');

    $this->actingAs($user)
        ->get(route('members.promotions.document.preview', [$member, $promotion]))
        ->assertOk()
        ->assertHeader('content-disposition', 'inline; filename=promotion-order.pdf');

    $this->actingAs($user)
        ->get(route('members.promotions.document', [$member, $promotion]))
        ->assertOk()
        ->assertDownload('promotion-order.pdf');

    $this->actingAs($viewer)
        ->get(route('members.promotions.document.preview', [$member, $promotion]))
        ->assertNotFound();

    $this->actingAs($viewer)
        ->get(route('members.promotions.document', [$member, $promotion]))
        ->assertNotFound();
});

/**
 * A form with a file is sent as multipart, so the browser sends every number as text.
 *
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function promotionUpload(array $overrides = []): array
{
    return [
        'promotion_date' => '2026-09-01',
        'from_rank' => 'CONSTABLE',
        'to_rank' => 'HEAD_CONSTABLE',
        'document' => UploadedFile::fake()->create('order.pdf', 200, 'application/pdf'),
        ...$overrides,
    ];
}

/** @return array{User, Member, Achievement} */
function promotionUploadSetup(): array
{
    Storage::fake('local');

    $user = memberPromotionUser();
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    [$fromRank] = promotionRanks($member->organization);
    $member->update(['rank' => $fromRank->code]);
    [, $achievement] = promotionFixtures($member);

    return [$user, $member, $achievement];
}

test('member promotion with a document is saved when the browser sends ids as text', function () {
    [$user, $member, $achievement] = promotionUploadSetup();
    $evidences = [['type' => 'achievement', 'id' => (string) $achievement->id]];

    $this->actingAs($user)
        ->post(route('members.promotions.store', $member), promotionUpload(['evidences' => $evidences]))
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('members.promotions', $member));

    $promotion = MemberPromotion::where('member_id', $member->id)->sole();
    $firstPath = $promotion->document_path;

    $this->actingAs($user)
        ->patch(route('members.promotions.update', [$member, $promotion]), promotionUpload(['evidences' => $evidences]))
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('members.promotions', $member));

    expect($promotion->refresh()->evidences)->toHaveCount(1)
        ->and($promotion->document_path)->not->toBe($firstPath);
    Storage::disk('local')->assertMissing($firstPath);
    Storage::disk('local')->assertExists($promotion->document_path);
});

test('evidence of another athlete is refused on the form and nothing is saved', function () {
    [$user, $member] = promotionUploadSetup();
    $otherMember = Member::factory()->create(['organization_id' => $user->organization_id]);
    [, $otherAchievement] = promotionFixtures($otherMember);

    $this->actingAs($user)
        ->post(route('members.promotions.store', $member), promotionUpload([
            'evidences' => [['type' => 'achievement', 'id' => (string) $otherAchievement->id]],
        ]))
        ->assertInvalid(['evidences' => __('Invalid promotion evidence.')]);

    expect(MemberPromotion::count())->toBe(0)
        ->and(Storage::disk('local')->allFiles())->toBe([]);
});

test('an update with refused evidence keeps the saved evidence and document', function () {
    [$user, $member, $achievement] = promotionUploadSetup();
    $this->actingAs($user)->post(route('members.promotions.store', $member), promotionUpload([
        'evidences' => [['type' => 'achievement', 'id' => $achievement->id]],
    ]));
    $promotion = MemberPromotion::sole();

    $this->actingAs($user)
        ->patch(route('members.promotions.update', [$member, $promotion]), promotionUpload([
            'evidences' => [['type' => 'achievement', 'id' => '999999']],
        ]))
        ->assertInvalid(['evidences']);

    expect($promotion->refresh()->evidences)->toHaveCount(1);
    Storage::disk('local')->assertExists($promotion->document_path);
});

test('the same evidence sent twice is saved once', function () {
    [$user, $member, $achievement] = promotionUploadSetup();
    $evidence = ['type' => 'achievement', 'id' => (string) $achievement->id];

    $this->actingAs($user)
        ->post(route('members.promotions.store', $member), promotionUpload(['evidences' => [$evidence, $evidence]]))
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    expect(MemberPromotion::sole()->evidences)->toHaveCount(1);
});

test('member promotion refuses a wrong document with a Hindi message', function (UploadedFile $file) {
    [$user, $member, $achievement] = promotionUploadSetup();
    $user->update(['locale' => 'hi']);

    $this->actingAs($user)
        ->post(route('members.promotions.store', $member), promotionUpload([
            'document' => $file,
            'evidences' => [['type' => 'achievement', 'id' => (string) $achievement->id]],
        ]))
        ->assertInvalid(['document' => 'दस्तावेज़']);

    expect(MemberPromotion::count())->toBe(0);
})->with([
    'too large' => fn () => UploadedFile::fake()->create('order.pdf', 5121, 'application/pdf'),
    'wrong type' => fn () => UploadedFile::fake()->create('order.exe', 10, 'application/x-msdownload'),
]);

test('a failed save leaves no document behind', function () {
    [$user, $member, $achievement] = promotionUploadSetup();
    MemberPromotion::created(fn () => throw new RuntimeException('Database is gone'));

    $this->actingAs($user)
        ->post(route('members.promotions.store', $member), promotionUpload([
            'evidences' => [['type' => 'achievement', 'id' => (string) $achievement->id]],
        ]))
        ->assertServerError();

    expect(MemberPromotion::count())->toBe(0)
        ->and(Storage::disk('local')->allFiles())->toBe([]);
});

test('editing one half of a promotion with a reward keeps the other half', function (array $sent, array $changed) {
    $user = memberPromotionUser();
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    promotionRanks($member->organization);
    $saved = [
        'promotion_date' => '2026-01-10',
        'from_rank' => 'CONSTABLE',
        'to_rank' => 'HEAD_CONSTABLE',
        'reason' => 'Gold medal',
        'cash_reward_amount' => '1000.00',
        'cash_reward_date' => '2026-01-20',
        'cash_reward_reference' => 'OLD-REF',
    ];
    $promotion = MemberPromotion::factory()->create([
        'organization_id' => $user->organization_id,
        'member_id' => $member->id,
        ...$saved,
    ]);

    // The dialog leaves out the fields of the half that is not shown.
    $this->actingAs($user)
        ->patch(route('members.promotions.update', [$member, $promotion]), [...$sent, 'cash_reward_only' => false])
        ->assertSessionHasNoErrors();

    $promotion->refresh();

    expect([
        ...$promotion->only(['from_rank', 'to_rank', 'reason', 'cash_reward_amount', 'cash_reward_reference']),
        'promotion_date' => $promotion->promotion_date?->toDateString(),
        'cash_reward_date' => $promotion->cash_reward_date?->toDateString(),
    ])->toEqual([...$saved, ...$changed])
        ->and($promotion->record_type)->toBe('promotion_reward');
})->with([
    'reward' => [
        ['cash_reward_amount' => '7500', 'cash_reward_date' => '2026-02-20', 'cash_reward_reference' => 'NEW-REF', 'cash_reward_remarks' => null],
        ['cash_reward_amount' => '7500.00', 'cash_reward_date' => '2026-02-20', 'cash_reward_reference' => 'NEW-REF'],
    ],
    'promotion' => [
        ['promotion_date' => '2026-02-10', 'from_rank' => 'CONSTABLE', 'to_rank' => 'HEAD_CONSTABLE', 'reason' => 'Changed', 'remarks' => null],
        ['promotion_date' => '2026-02-10', 'reason' => 'Changed'],
    ],
]);
