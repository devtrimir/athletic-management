<?php

use App\Models\Coach;
use App\Models\CoachStatusHistory;
use App\Models\Member;
use App\Models\ServiceStatus;
use App\Models\User;

beforeEach(function (): void {
    $this->user = rcUser('reference_data.manage');
});

/** @return array<string, mixed> */
function statusPayload(array $changes = []): array
{
    return [
        'code' => 'ON_LEAVE',
        'name' => 'अवकाश पर',
        'name_en' => 'On leave',
        'modules' => ['members'],
        'has_left' => false,
        'sort_order' => 10,
        'is_active' => true,
        ...$changes,
    ];
}

test('the list shows how many people have each status, without the archived ones', function (): void {
    Member::factory()->count(2)->create(['current_status' => 'RETIRED']);
    Coach::factory()->create(['coach_status' => 'SUSPENDED'])->delete();

    $this->actingAs($this->user)
        ->get(route('service-statuses.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('settings/service-statuses/index')
            ->has('statuses', 9)
            ->where('statuses.0.code', 'ACTIVE')
            ->where('statuses.0.is_protected', true)
            ->where('statuses.3.code', 'SUSPENDED')
            ->where('statuses.3.people', [])
            ->where('statuses.3.is_used', true)
            ->where('statuses.4.code', 'RETIRED')
            ->where('statuses.4.people', ['members' => 2]));
});

test('a status can be added, and its code is saved in capitals', function (): void {
    $this->actingAs($this->user)
        ->post(route('service-statuses.store'), statusPayload(['code' => ' on_leave ']))
        ->assertRedirect(route('service-statuses.index'));

    expect(ServiceStatus::codes('members'))->toContain('ON_LEAVE')
        ->and(ServiceStatus::codes('coaches'))->not->toContain('ON_LEAVE');
});

test('a wrong status is refused', function (array $changes, string $field): void {
    $this->actingAs($this->user)
        ->post(route('service-statuses.store'), statusPayload($changes))
        ->assertSessionHasErrors($field);
})->with([
    'code in use' => [['code' => 'retired'], 'code'],
    'code with a space' => [['code' => 'ON LEAVE'], 'code'],
    'code too long for the records' => [['code' => str_repeat('A', 21)], 'code'],
    'no module' => [['modules' => []], 'modules'],
    'unknown module' => [['modules' => ['teams']], 'modules.0'],
    'no name' => [['name' => ''], 'name'],
]);

test('the code of a status cannot change', function (): void {
    $status = ServiceStatus::firstWhere('code', 'TRANSFERRED');

    $this->actingAs($this->user)
        ->put(route('service-statuses.update', $status), statusPayload(['name' => 'तबादला', 'is_active' => false]))
        ->assertRedirect(route('service-statuses.index'));

    expect($status->refresh())
        ->code->toBe('TRANSFERRED')
        ->name->toBe('तबादला')
        ->modules->toBe(['members'])
        ->is_active->toBeFalse();
});

test('active and inactive can only be renamed and moved', function (string $code): void {
    $status = ServiceStatus::firstWhere('code', $code);

    $this->actingAs($this->user)
        ->put(route('service-statuses.update', $status), statusPayload(['has_left' => true, 'is_active' => false]));

    expect($status->refresh())
        ->name->toBe('अवकाश पर')
        ->sort_order->toBe(10)
        ->modules->toBe(ServiceStatus::MODULES)
        ->has_left->toBeFalse()
        ->is_active->toBeTrue();

    $this->delete(route('service-statuses.destroy', $status));

    $this->assertModelExists($status);
})->with(ServiceStatus::PROTECTED_CODES);

test('an unused status can be deleted', function (): void {
    $status = ServiceStatus::firstWhere('code', 'SUSPENDED');

    $this->actingAs($this->user)
        ->delete(route('service-statuses.destroy', $status))
        ->assertRedirect(route('service-statuses.index'));

    $this->assertModelMissing($status);
});

test('a status that is only in a history cannot be deleted', function (): void {
    CoachStatusHistory::factory()->create(['status' => 'SUSPENDED']);
    $status = ServiceStatus::firstWhere('code', 'SUSPENDED');

    $this->actingAs($this->user)->delete(route('service-statuses.destroy', $status));

    $this->assertModelExists($status);
});

test('a user without the permission has no access', function (): void {
    $status = ServiceStatus::first();
    $this->actingAs(User::factory()->create(['organization_id' => $this->user->organization_id]));

    $this->get(route('service-statuses.index'))->assertForbidden();
    $this->get(route('service-statuses.create'))->assertForbidden();
    $this->get(route('service-statuses.edit', $status))->assertForbidden();
    $this->post(route('service-statuses.store'), statusPayload())->assertForbidden();
    $this->put(route('service-statuses.update', $status), statusPayload())->assertForbidden();
    $this->delete(route('service-statuses.destroy', $status))->assertForbidden();
});

test('the edit page opens', function (): void {
    $this->actingAs($this->user)
        ->get(route('service-statuses.edit', ServiceStatus::firstWhere('code', 'RETIRED')))
        ->assertInertia(fn ($page) => $page->component('settings/service-statuses/edit')->where('status.code', 'RETIRED'));
});
