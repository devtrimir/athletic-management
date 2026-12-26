<?php

declare(strict_types=1);

use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('the first page load knows the table columns saved in the cookie', function (): void {
    $user = User::factory()->create(['organization_id' => Organization::factory()]);
    $saved = '{"members":["photo","mobile"]}';

    $this->actingAs($user)
        ->withUnencryptedCookie('table_columns', $saved)
        ->get('/dashboard')
        ->assertInertia(fn ($page) => $page->where('tableColumns', $saved));
});

test('there are no saved table columns without the cookie', function (): void {
    $user = User::factory()->create(['organization_id' => Organization::factory()]);

    $this->actingAs($user)
        ->get('/dashboard')
        ->assertInertia(fn ($page) => $page->where('tableColumns', null));
});
