<?php

declare(strict_types=1);

use App\Models\Incharge;
use App\Models\InchargePromotion;
use App\Models\Rank;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia;

beforeEach(function (): void {
    Storage::fake('local');

    foreach (['CONSTABLE', 'HEAD_CONSTABLE', 'SUB_INSPECTOR'] as $order => $code) {
        Rank::create(['code' => $code, 'name' => $code, 'rank_order' => $order + 1, 'is_active' => true]);
    }
});

function inchargeOfRank(User $user, string $rank): Incharge
{
    return Incharge::factory()->create([
        'organization_id' => $user->organization_id,
        'rank' => $rank,
    ]);
}

test('a promotion is recorded with its document and sets the rank and promotion date', function (): void {
    $user = rcUser('incharges.view', 'incharges.update');
    $incharge = inchargeOfRank($user, 'CONSTABLE');

    $this->actingAs($user)
        ->post(route('incharges.promotions.store', $incharge), [
            'promotion_date' => '2026-05-01',
            'to_rank' => 'HEAD_CONSTABLE',
            'reason' => 'Order 5/2026',
            'document' => UploadedFile::fake()->create('order.pdf', 100, 'application/pdf'),
        ])
        ->assertRedirect(route('incharges.promotions', $incharge));

    $promotion = InchargePromotion::sole();

    expect($promotion->from_rank)->toBe('CONSTABLE')
        ->and($promotion->record_type)->toBe('promotion')
        ->and($promotion->recorded_by)->toBe($user->id)
        ->and($incharge->refresh()->rank)->toBe('HEAD_CONSTABLE')
        ->and($incharge->promotion_date->toDateString())->toBe('2026-05-01');
    Storage::disk('local')->assertExists($promotion->document_path);

    $this->actingAs($user)
        ->get(route('incharges.promotions', $incharge))
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('incharges/show')
            ->where('activeTab', 'promotions')
            ->has('ranks.0.rank_order')
            ->has('promotions', 1)
            ->where('promotions.0.to_rank', 'HEAD_CONSTABLE')
            ->where('promotions.0.document.original_name', 'order.pdf')
            ->where('promotions.0.recorded_by_name', $user->name)
        );

    $this->actingAs($user)->get(route('incharges.promotions.document', [$incharge, $promotion]))->assertDownload('order.pdf');
    $this->actingAs($user)->get(route('incharges.promotions.document.preview', [$incharge, $promotion]))->assertOk();
});

test('a cash reward keeps the rank and is named as a reward in the change log', function (): void {
    $user = rcUser('incharges.view', 'incharges.update');
    $incharge = inchargeOfRank($user, 'CONSTABLE');

    $this->actingAs($user)
        ->post(route('incharges.promotions.store', $incharge), [
            'cash_reward_amount' => '5000',
            'cash_reward_date' => '2026-06-01',
            'cash_reward_reference' => 'GO 1',
        ])
        ->assertSessionHasNoErrors();

    expect(InchargePromotion::sole()->record_type)->toBe('reward')
        ->and($incharge->refresh()->rank)->toBe('CONSTABLE')
        ->and($incharge->promotion_date)->toBeNull();

    $this->actingAs($user)
        ->get(route('incharges.changelog', $incharge))
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('auditLog', fn ($entries): bool => collect($entries)->pluck('subject')->contains('Reward'))
        );
});

test('a record that is not complete is refused', function (array $data, array $fields): void {
    $user = rcUser('incharges.view', 'incharges.update');
    $incharge = inchargeOfRank($user, 'HEAD_CONSTABLE');

    $this->actingAs($user)
        ->post(route('incharges.promotions.store', $incharge), $data)
        ->assertSessionHasErrors($fields);

    expect(InchargePromotion::count())->toBe(0);
})->with([
    'nothing filled in' => [[], ['to_rank']],
    'promotion without date' => [['to_rank' => 'SUB_INSPECTOR'], ['promotion_date']],
    'same rank' => [['to_rank' => 'HEAD_CONSTABLE', 'promotion_date' => '2026-05-01'], ['to_rank']],
    'lower rank' => [['to_rank' => 'CONSTABLE', 'promotion_date' => '2026-05-01'], ['to_rank']],
    'reward without date and reference' => [['cash_reward_amount' => 10], ['cash_reward_date', 'cash_reward_reference']],
    'promotion and reward in one' => [
        ['to_rank' => 'SUB_INSPECTOR', 'promotion_date' => '2026-05-01', 'cash_reward_amount' => 10, 'cash_reward_date' => '2026-05-01', 'cash_reward_reference' => 'GO 1'],
        ['to_rank'],
    ],
]);

test('changing a promotion updates the rank and replaces the document', function (): void {
    $user = rcUser('incharges.view', 'incharges.update');
    $incharge = inchargeOfRank($user, 'HEAD_CONSTABLE');
    Storage::disk('local')->put('incharge-promotions/old.pdf', 'old');
    $promotion = InchargePromotion::factory()->for($incharge)->create([
        'document_path' => 'incharge-promotions/old.pdf',
        'document_original_name' => 'old.pdf',
    ]);

    $this->actingAs($user)
        ->patch(route('incharges.promotions.update', [$incharge, $promotion]), [
            'promotion_date' => '2026-07-01',
            'to_rank' => 'SUB_INSPECTOR',
            'document' => UploadedFile::fake()->create('new.pdf', 100, 'application/pdf'),
        ])
        ->assertSessionHasNoErrors();

    expect($promotion->refresh()->from_rank)->toBe('CONSTABLE')
        ->and($promotion->document_original_name)->toBe('new.pdf')
        ->and($incharge->refresh()->rank)->toBe('SUB_INSPECTOR')
        ->and($incharge->promotion_date->toDateString())->toBe('2026-07-01');
    Storage::disk('local')->assertMissing('incharge-promotions/old.pdf');
});

test('removing promotions goes back to the promotion before, then to the rank before', function (): void {
    $user = rcUser('incharges.view', 'incharges.update');
    $incharge = inchargeOfRank($user, 'SUB_INSPECTOR');
    $first = InchargePromotion::factory()->for($incharge)->create(['promotion_date' => '2024-01-01']);
    Storage::disk('local')->put('incharge-promotions/order.pdf', 'order');
    $second = InchargePromotion::factory()->for($incharge)->create([
        'promotion_date' => '2026-01-01',
        'from_rank' => 'HEAD_CONSTABLE',
        'to_rank' => 'SUB_INSPECTOR',
        'document_path' => 'incharge-promotions/order.pdf',
    ]);

    $this->actingAs($user)
        ->delete(route('incharges.promotions.destroy', [$incharge, $second]))
        ->assertRedirect(route('incharges.promotions', $incharge));

    expect($incharge->refresh()->rank)->toBe('HEAD_CONSTABLE')
        ->and($incharge->promotion_date->toDateString())->toBe('2024-01-01');
    Storage::disk('local')->assertMissing('incharge-promotions/order.pdf');

    $this->actingAs($user)->delete(route('incharges.promotions.destroy', [$incharge, $first]));

    expect($incharge->refresh()->rank)->toBe('CONSTABLE')
        ->and($incharge->promotion_date)->toBeNull();
});

test('promotions need the update permission and belong to the prabhari in the address', function (): void {
    $viewer = rcUser('incharges.view');
    $incharge = inchargeOfRank($viewer, 'CONSTABLE');
    $promotion = InchargePromotion::factory()->for($incharge)->create();

    $this->actingAs($viewer)->post(route('incharges.promotions.store', $incharge), [
        'to_rank' => 'SUB_INSPECTOR',
        'promotion_date' => '2026-05-01',
    ])->assertForbidden();
    $this->actingAs($viewer)->delete(route('incharges.promotions.destroy', [$incharge, $promotion]))->assertForbidden();

    $user = rcUser('incharges.view', 'incharges.update');
    $otherIncharge = inchargeOfRank($user, 'CONSTABLE');

    $this->actingAs($user)->delete(route('incharges.promotions.destroy', [$otherIncharge, $promotion]))->assertNotFound();
    $this->actingAs($user)->get(route('incharges.promotions.document', [$otherIncharge, $promotion]))->assertNotFound();
    expect(InchargePromotion::withoutGlobalScopes()->count())->toBe(1);
});
