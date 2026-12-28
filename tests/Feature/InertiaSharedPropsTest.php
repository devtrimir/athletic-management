<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\Organization;
use App\Models\ServiceStatus;
use App\Models\User;

beforeEach(function (): void {
    $this->org = Organization::factory()->create();
    $this->user = User::factory()->create([
        'organization_id' => $this->org->id,
        'email_verified_at' => now(),
    ]);
});

it('includes translations key in shared inertia props', function (): void {
    $this->actingAs($this->user)
        ->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page->has('translations'));
});

it('translations is an array of strings when lang file has content', function (): void {
    $this->actingAs($this->user)
        ->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page->where('translations', fn ($value) => $value->isNotEmpty()));
});

it('includes flash key in shared inertia props with null toast by default', function (): void {
    $this->actingAs($this->user)
        ->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page
            ->has('flash')
            ->where('flash.toast', null)
        );
});

it('flash toast is populated from session when present', function (): void {
    $toastData = ['type' => 'success', 'message' => 'Saved!'];

    $this->actingAs($this->user)
        ->withSession(['flash.toast' => $toastData])
        ->get(route('dashboard'))
        ->assertInertia(fn ($page) => $page
            ->where('flash.toast', $toastData)
        );
});

it('sends the translations again only for another language', function (string $loadedLocale, bool $isSent): void {
    $this->user->update(['locale' => 'hi']);
    app()->setLocale($loadedLocale);
    $names = collect(ServiceStatus::labels())->mapWithKeys(fn (string $name, string $code): array => ["service_status.{$code}" => $name])->all();

    $response = $this->actingAs($this->user)
        ->withHeaders([
            'X-Inertia' => 'true',
            'X-Inertia-Version' => app(HandleInertiaRequests::class)->version(request()),
            'X-Inertia-Except-Once-Props' => "translations-{$loadedLocale}-".md5(serialize($names)),
        ])
        ->get(route('dashboard'))
        ->assertOk()
        ->assertJsonPath('props.locale', 'hi');

    expect(array_key_exists('translations', $response->json('props')))->toBe($isSent);
})->with([
    'same language' => ['hi', false],
    'other language' => ['en', true],
]);
