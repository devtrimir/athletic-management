<?php

use App\Models\Coach;
use App\Models\ExternalCoach;
use App\Models\Incharge;
use App\Models\Member;
use App\Models\Team;
use App\Models\User;
use App\Support\ProfileTabs;
use Illuminate\Support\Facades\Route;

/** @param list<string> $tabs */
function hideTabs(User $user, array $tabs): void
{
    $user->organization->update(['hidden_profile_tabs' => $tabs]);
}

test('every tab that can be hidden has a page, and so has its overview', function (): void {
    foreach (ProfileTabs::names() as $name) {
        expect(Route::has($name))->toBeTrue($name)
            ->and(Route::has(str($name)->before('.').'.show'))->toBeTrue($name);
    }
});

test('all tabs are shown until the admin hides one', function (): void {
    $user = rcUser('reference_data.manage');

    $this->actingAs($user)
        ->get(route('profile-tabs.edit'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('settings/profile-tabs/edit')
            ->where('modules', ProfileTabs::MODULES)
            ->where('hiddenProfileTabs', []));
});

test('the admin can hide tabs and show them again', function (): void {
    $user = rcUser('reference_data.manage');

    $this->actingAs($user)
        ->patch(route('profile-tabs.update'), ['hidden_profile_tabs' => ['incharges.media', 'coaches.sports']])
        ->assertRedirect(route('profile-tabs.edit'));

    $this->get(route('profile-tabs.edit'))
        ->assertInertia(fn ($page) => $page->where('hiddenProfileTabs', ['coaches.sports', 'incharges.media']));

    $this->patch(route('profile-tabs.update'), ['hidden_profile_tabs' => []])->assertSessionHasNoErrors();

    $this->get(route('profile-tabs.edit'))
        ->assertInertia(fn ($page) => $page->where('hiddenProfileTabs', []));
});

test('a tab that must stay or does not exist cannot be hidden', function (string $tab): void {
    $this->actingAs(rcUser('reference_data.manage'))
        ->patch(route('profile-tabs.update'), ['hidden_profile_tabs' => [$tab]])
        ->assertSessionHasErrors('hidden_profile_tabs.0');
})->with(['incharges.show', 'teams.players', 'settings.users']);

test('only those who manage the reference data can choose the tabs', function (): void {
    $user = rcUser('members.view');

    $this->actingAs($user)->get(route('profile-tabs.edit'))->assertForbidden();
    $this->actingAs($user)
        ->patch(route('profile-tabs.update'), ['hidden_profile_tabs' => ['members.media']])
        ->assertForbidden();

    expect($user->organization->fresh()->hidden_profile_tabs)->toBeNull();
});

test('the address of a hidden tab opens the overview', function (string $permission, string $tab, Closure $record): void {
    $user = rcUser($permission);
    $model = $record($user->organization_id);
    $overview = str($tab)->before('.').'.show';

    $this->actingAs($user)->get(route($tab, $model))->assertOk();

    hideTabs($user, [$tab]);

    $this->get(route($tab, [$model, 'from' => 'list']))
        ->assertRedirect(route($overview, [$model, 'from' => 'list']));
    $this->get(route($overview, $model))->assertOk();
})->with([
    'athlete' => ['members.view', 'members.media', fn (int $org) => Member::factory()->create(['organization_id' => $org])],
    'coach' => ['coaches.view', 'coaches.media', fn (int $org) => Coach::factory()->create(['organization_id' => $org])],
    'prabhari' => ['incharges.view', 'incharges.achievements', fn (int $org) => Incharge::factory()->create(['organization_id' => $org])],
    'external coach' => ['external-coaches.view', 'external-coaches.documents', fn (int $org) => ExternalCoach::factory()->create(['organization_id' => $org])],
    'team' => ['teams.view', 'teams.changelog', fn (int $org) => Team::factory()->create(['organization_id' => $org])],
]);

test('a hidden tab of one module is still open in the others', function (): void {
    $user = rcUser('incharges.view', 'coaches.view');
    hideTabs($user, ['coaches.achievements']);

    $this->actingAs($user)
        ->get(route('incharges.achievements', Incharge::factory()->create(['organization_id' => $user->organization_id])))
        ->assertOk();
});

test('the message of a saved form is still shown when it returns to a hidden tab', function (): void {
    $user = rcUser('incharges.view', 'incharges.update');
    $incharge = Incharge::factory()->create(['organization_id' => $user->organization_id]);
    $achievement = $incharge->achievements()->create(['organization_id' => $user->organization_id, 'title' => 'Gold medal']);
    hideTabs($user, ['incharges.achievements']);

    $this->actingAs($user)
        ->delete(route('incharges.achievements.destroy', [$incharge, $achievement]))
        ->assertRedirect(route('incharges.achievements', $incharge));
    $this->get(route('incharges.achievements', $incharge))->assertRedirect(route('incharges.show', $incharge));

    $this->get(route('incharges.show', $incharge))->assertInertia(fn ($page) => $page->hasFlash('toast.type', 'success'));
});
