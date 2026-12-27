<?php

declare(strict_types=1);

dataset('listings', [
    'members' => ['members.index', 'members.view', 100],
    'coaches' => ['coaches.index', 'coaches.view', 100],
    'teams' => ['teams.index', 'teams.view', 25],
    'incharges' => ['incharges.index', 'incharges.view', 25],
    'external coaches' => ['external-coaches.index', 'external-coaches.view', 25],
    'training venues' => ['training-venues.index', 'training-venues.view', 25],
]);

test('listing uses a page size offered by the footer', function (string $route, string $permission): void {
    $this->actingAs(rcUser($permission))
        ->get(route($route, ['per_page' => 10]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('perPage', 10));
})->with('listings');

test('listing falls back to its default for any other page size', function (string $route, string $permission, int $default): void {
    $this->actingAs(rcUser($permission))
        ->get(route($route, ['per_page' => -5]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('perPage', $default));
})->with('listings');
