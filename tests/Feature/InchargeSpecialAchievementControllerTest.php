<?php

declare(strict_types=1);

use App\Models\Incharge;
use App\Models\InchargeSpecialAchievement;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function (): void {
    Storage::fake('local');
});

test('incharge special achievements tab counts commendation discs', function (): void {
    $user = rcUser('incharges.view');
    $incharge = Incharge::factory()->create(['organization_id' => $user->organization_id]);

    foreach (['COMMENDATION_DISC', 'APPRECIATION_LETTER'] as $type) {
        $incharge->specialAchievements()->create([
            'organization_id' => $incharge->organization_id,
            'achievement_type' => $type,
            'title' => $type,
        ]);
    }

    $this->actingAs($user)
        ->get(route('incharges.special-achievements', $incharge))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('incharges/show')
            ->has('specialAchievements.records', 2)
            ->where('specialAchievements.summary.total', 2)
            ->where('specialAchievements.summary.commendation_discs', 1)
        );
});

test('incharge special achievement can be added, edited with a document and removed', function (): void {
    $user = rcUser('incharges.view', 'incharges.manageSpecialAchievements');
    $incharge = Incharge::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->post(route('incharges.special-achievements.store', $incharge), [
            'achievement_type' => 'COMMENDATION_DISC',
            'title' => 'Commendation Disc',
            'awarded_on' => '2026-02-01',
        ])
        ->assertRedirect(route('incharges.special-achievements', $incharge));

    $achievement = InchargeSpecialAchievement::query()->where('incharge_id', $incharge->id)->sole();

    // The edit dialog sends a POST with _method, because PHP cannot read files from a PATCH.
    $this->actingAs($user)
        ->post(route('incharges.special-achievements.update', [$incharge, $achievement]), [
            '_method' => 'PATCH',
            'achievement_type' => 'OTHER',
            'title' => 'Updated title',
            'awarded_on' => '2026-02-02',
            'order_document' => UploadedFile::fake()->create('order.pdf', 100, 'application/pdf'),
        ])
        ->assertRedirect(route('incharges.special-achievements', $incharge));

    $achievement->refresh();
    expect($achievement->title)->toBe('Updated title')
        ->and($achievement->order_document_original_name)->toBe('order.pdf');

    $this->actingAs($user)
        ->delete(route('incharges.special-achievements.destroy', [$incharge, $achievement]))
        ->assertRedirect(route('incharges.special-achievements', $incharge));

    $this->assertModelMissing($achievement);
});

test('incharge special achievement store requires manage permission', function (): void {
    $user = rcUser('incharges.view');
    $incharge = Incharge::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->post(route('incharges.special-achievements.store', $incharge), [
            'achievement_type' => 'COMMENDATION_DISC',
            'title' => 'Test',
        ])
        ->assertForbidden();
});
