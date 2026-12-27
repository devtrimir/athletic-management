<?php

use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('sidebar layout renders the compact page header and locale switcher in the footer', function (): void {
    $organization = Organization::factory()->create();
    $user = User::factory()->create([
        'organization_id' => $organization->id,
        'locale' => 'en',
    ]);

    $response = $this->actingAs($user)->get('/dashboard');

    $response->assertOk();
    $response->assertInertia(
        fn ($page) => $page
            ->component('dashboard')
            ->where('locale', 'en')
            ->where('sidebarState', 'expanded'),
    );
});

test('sidebar opens in the size saved in the cookie', function (string $cookie, string $state): void {
    $user = User::factory()->create(['organization_id' => Organization::factory()]);

    $this->actingAs($user)
        ->withUnencryptedCookie('sidebar_state', $cookie)
        ->get('/dashboard')
        ->assertInertia(fn ($page) => $page->where('sidebarState', $state));
})->with([
    'full' => ['expanded', 'expanded'],
    'icon rail' => ['rail', 'rail'],
    'icon rail on the way to full' => ['rail-opening', 'rail-opening'],
    'hidden' => ['hidden', 'hidden'],
    'shown, saved before the icon rail' => ['true', 'expanded'],
    'hidden, saved before the icon rail' => ['false', 'hidden'],
    'unknown value' => ['x', 'expanded'],
]);

test('side menus of the sections open in the size saved in the cookie', function (string $cookie, bool $isRail): void {
    $user = User::factory()->create(['organization_id' => Organization::factory()]);

    $this->actingAs($user)
        ->withUnencryptedCookie('section_menu', $cookie)
        ->get('/settings/profile')
        ->assertInertia(fn ($page) => $page->where('isSectionMenuRail', $isRail));
})->with([
    'icons only' => ['rail', true],
    'full' => ['full', false],
    'unknown value' => ['x', false],
]);
