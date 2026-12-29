<?php

declare(strict_types=1);

use App\Models\AuditLog;
use App\Models\Coach;
use App\Models\Incharge;
use App\Models\MediaFile;
use App\Models\User;
use App\Services\AuditLogBuilder;
use App\Services\MediaStorageService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(fn () => Storage::fake('local'));

/** The photos of both work the same, under their own permissions. */
dataset('people with photos', [
    'coach' => [Coach::class, 'coaches'],
    'team prabhari' => [Incharge::class, 'incharges'],
]);

function photoOf(Coach|Incharge $person, User $user, string $tag = 'Training camp', string $name = 'camp.jpg'): MediaFile
{
    return app(MediaStorageService::class)->store($person, $person, UploadedFile::fake()->image($name), $user, ['tag' => $tag]);
}

test('a photo can be uploaded and is then in the media tab', function (string $model, string $module): void {
    $user = rcUser("{$module}.view", "{$module}.update");
    $person = $model::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->postJson(route("{$module}.media.store", $person), ['file' => UploadedFile::fake()->image('camp.jpg'), 'tag' => 'Training camp'])
        ->assertCreated()
        ->assertJsonPath('tag', 'Training camp');

    $photo = MediaFile::sole();
    expect($photo->path)->toStartWith("{$module}/{$person->id}/");
    Storage::disk('local')->assertExists($photo->path);

    $this->get(route("{$module}.media", $person))
        ->assertInertia(fn ($page) => $page
            ->where('activeTab', 'media')
            ->where('media.total', 1)
            ->where('media.tagged.0.tag', 'Training camp')
            ->where('mediaPermissions', ['upload' => true, 'delete' => true]));
})->with('people with photos');

test('a photo needs a tag', function (string $model, string $module): void {
    $user = rcUser("{$module}.view", "{$module}.update");
    $person = $model::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->postJson(route("{$module}.media.store", $person), ['file' => UploadedFile::fake()->image('camp.jpg')])
        ->assertJsonValidationErrors('tag');
})->with('people with photos');

test('users who may only view cannot upload or delete photos', function (string $model, string $module): void {
    $user = rcUser("{$module}.view");
    $person = $model::factory()->create(['organization_id' => $user->organization_id]);
    $photo = photoOf($person, $user);

    $this->actingAs($user)
        ->postJson(route("{$module}.media.store", $person), ['file' => UploadedFile::fake()->image('camp.jpg'), 'tag' => 'Camp'])
        ->assertForbidden();
    $this->deleteJson(route('media.destroy', $photo))->assertForbidden();
    $this->get(route("{$module}.media", $person))
        ->assertInertia(fn ($page) => $page->where('mediaPermissions', ['upload' => false, 'delete' => false]));

    expect($photo->fresh())->not->toBeNull();
})->with('people with photos');

test('photos need the permission to view the person, not the one to view members', function (string $model, string $module): void {
    $viewer = rcUser("{$module}.view");
    $person = $model::factory()->create(['organization_id' => $viewer->organization_id]);
    $photo = photoOf($person, $viewer);
    $memberViewer = rcUser('members.view', 'media.upload', 'media.delete');
    $memberViewer->update(['organization_id' => $viewer->organization_id]);

    foreach (['media.show', 'media.thumbnail', 'media.download'] as $route) {
        $this->actingAs($viewer)->get(route($route, $photo))->assertOk();
        $this->actingAs(rcUser("{$module}.view"))->get(route($route, $photo))->assertNotFound();
        $this->actingAs($memberViewer->fresh())->get(route($route, $photo))->assertForbidden();
    }

    $this->getJson(route("v1.{$module}.media.index", $person))->assertForbidden();
    $this->get(route("{$module}.media.download", [$person, 'ids' => [$photo->id]]))->assertForbidden();
    $this->postJson(route("{$module}.media.store", $person), ['file' => UploadedFile::fake()->image('camp.jpg'), 'tag' => 'Camp'])->assertForbidden();
})->with('people with photos');

test('the list shows only photos of the person and can be filtered by tag', function (string $model, string $module): void {
    $user = rcUser("{$module}.view");
    $person = $model::factory()->create(['organization_id' => $user->organization_id]);
    photoOf($person, $user, 'Camp');
    photoOf($person, $user, 'Award');
    // The other kind of person, with the same ID.
    $otherModel = $model === Coach::class ? Incharge::class : Coach::class;
    photoOf($otherModel::factory()->create(['id' => $person->id, 'organization_id' => $user->organization_id]), $user, 'Other');
    $url = route("v1.{$module}.media.index", $person);

    $this->actingAs($user);

    expect($this->getJson($url)->json('options.tags'))->toBe(['Award', 'Camp'])
        ->and($this->getJson("{$url}?filter[tag]=Camp")->json('total'))->toBe(1);
})->with('people with photos');

test('selected photos download as one zip without photos of someone else', function (string $model, string $module): void {
    $user = rcUser("{$module}.view");
    [$person, $other] = $model::factory()->count(2)->create(['organization_id' => $user->organization_id]);
    $photo = photoOf($person, $user);
    $otherPhoto = photoOf($other, $user);

    $response = $this->actingAs($user)
        ->get(route("{$module}.media.download", [$person, 'ids' => [$photo->id, $otherPhoto->id]]))
        ->assertOk();

    $zip = new ZipArchive;
    $zip->open($response->baseResponse->getFile()->getPathname());

    expect($zip->count())->toBe(1)
        ->and(AuditLog::where('action', 'downloaded')->pluck('entity_id')->all())->toBe([$photo->id]);
})->with('people with photos');

test('the change log shows uploads, downloads and deletions of photos', function (string $model, string $module): void {
    $user = rcUser("{$module}.view", "{$module}.update");
    $this->actingAs($user);
    [$person, $other] = $model::factory()->count(2)->create(['organization_id' => $user->organization_id]);
    photoOf($other, $user);
    $photo = photoOf($person, $user);

    $this->get(route('media.download', $photo))->assertOk();
    $this->deleteJson(route('media.destroy', $photo))->assertNoContent();

    $changeLog = app(AuditLogBuilder::class);
    $entries = collect($person instanceof Coach ? $changeLog->forCoach($person) : $changeLog->forIncharge($person))->where('subject', 'Photo');

    expect($entries->pluck('action')->sort()->values()->all())->toBe(['created', 'deleted', 'downloaded'])
        ->and($entries->firstWhere('action', 'created')['changes'])->toBe([
            ['field' => 'File name', 'old' => null, 'new' => 'camp.jpg'],
            ['field' => 'Tag', 'old' => null, 'new' => 'Training camp'],
        ]);
    Storage::disk('local')->assertMissing($photo->path);
})->with('people with photos');
