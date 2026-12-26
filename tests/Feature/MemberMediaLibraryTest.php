<?php

declare(strict_types=1);

use App\Http\Requests\DownloadMemberMediaRequest;
use App\Models\AuditLog;
use App\Models\Event;
use App\Models\MediaFile;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Participation;
use App\Models\Permission;
use App\Models\Role;
use App\Models\SportSession;
use App\Models\Tournament;
use App\Models\User;
use App\Services\MediaStorageService;
use App\Services\Members\MemberDeletionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    Storage::fake('local');
    Storage::fake('public');
});

function libraryUser(string ...$permissions): User
{
    $user = User::factory()->create(['organization_id' => Organization::factory()->create()->id]);
    $role = Role::factory()->create(['organization_id' => $user->organization_id]);
    DB::table('user_role')->insert(['user_id' => $user->id, 'role_id' => $role->id, 'organization_id' => $user->organization_id]);

    foreach ($permissions as $code) {
        $permission = Permission::firstOrCreate(['code' => $code], ['group' => 'test', 'name_hi' => $code, 'name_en' => $code]);
        DB::table('role_permission')->insert(['role_id' => $role->id, 'permission_id' => $permission->id]);
    }

    return $user;
}

function libraryMember(User $user): Member
{
    return Member::factory()->create(['organization_id' => $user->organization_id]);
}

function libraryParticipation(Member $member): Participation
{
    $tournament = Tournament::factory()->create(['organization_id' => $member->organization_id]);
    $event = Event::factory()->create(['tournament_id' => $tournament->id]);

    $session = SportSession::factory()->create(['organization_id' => $member->organization_id]);

    return Participation::factory()->create(['event_id' => $event->id, 'member_id' => $member->id, 'session_id' => $session->id]);
}

function libraryPhoto(Member $member, User $user, string $tag = 'Training camp', string $name = 'camp.jpg'): MediaFile
{
    return app(MediaStorageService::class)->store($member, $member, UploadedFile::fake()->image($name), $user, ['tag' => $tag]);
}

test('a photo uploaded to a member is stored privately under the member code with its tag', function (): void {
    $user = libraryUser('members.view', 'media.upload');
    $member = libraryMember($user);

    $this->actingAs($user)
        ->postJson(route('members.media.store', $member), ['file' => UploadedFile::fake()->image('camp.jpg'), 'tag' => 'Training camp'])
        ->assertCreated()
        ->assertJsonPath('tag', 'Training camp');

    $photo = MediaFile::sole();

    expect($photo->path)->toStartWith("members/{$member->member_code}/")
        ->and($photo->uploaded_by)->toBe($user->id);
    Storage::disk('local')->assertExists($photo->path);
    expect(Storage::disk('public')->allFiles())->toBeEmpty();
});

test('a photo uploaded to a member needs a tag', function (): void {
    $user = libraryUser('members.view', 'media.upload');

    $this->actingAs($user)
        ->postJson(route('members.media.store', libraryMember($user)), ['file' => UploadedFile::fake()->image('camp.jpg'), 'tag' => ' '])
        ->assertJsonValidationErrors('tag');

    $this->assertDatabaseCount('media_files', 0);
});

test('uploading to a member needs the upload permission', function (): void {
    $user = libraryUser('members.view');

    $this->actingAs($user)
        ->postJson(route('members.media.store', libraryMember($user)), ['file' => UploadedFile::fake()->image('camp.jpg'), 'tag' => 'Camp'])
        ->assertForbidden();
});

test('a participation photo is private and tagged with its event and tournament', function (): void {
    $user = libraryUser('members.view', 'media.upload');
    $member = libraryMember($user);
    $participation = libraryParticipation($member);

    $response = $this->actingAs($user)
        ->postJson(route('participations.media.store', $participation), ['file' => UploadedFile::fake()->image('final.jpg')])
        ->assertCreated();

    expect($response->json('tag'))->toBe($participation->event->name.' · '.$participation->event->tournament->name)
        ->and(MediaFile::sole()->path)->toStartWith("members/{$member->member_code}/");
    Storage::disk('local')->assertExists(MediaFile::sole()->path);
});

test('photos are shown only to signed-in users of the organization who can view members', function (): void {
    $user = libraryUser('members.view');
    $photo = libraryPhoto(libraryMember($user), $user);

    $this->getJson(route('media.show', $photo))->assertUnauthorized();
    $this->actingAs(libraryUser('members.view'))->get(route('media.show', $photo))->assertNotFound();
    $this->actingAs(User::factory()->create(['organization_id' => $user->organization_id]))->get(route('media.show', $photo))->assertForbidden();
    $this->actingAs($user)->get(route('media.show', $photo))->assertOk()->assertHeader('content-type', 'image/jpeg');
});

test('a photo cannot be opened in its own browser tab', function (): void {
    $user = libraryUser('members.view');
    $photo = libraryPhoto(libraryMember($user), $user);

    $this->actingAs($user)->get(route('media.show', $photo), ['Sec-Fetch-Dest' => 'document'])->assertForbidden();
    $this->actingAs($user)->get(route('media.show', $photo), ['Sec-Fetch-Dest' => 'image'])->assertOk();
});

test('downloading a photo records who took it, and viewing does not', function (): void {
    $user = libraryUser('members.view');
    $photo = libraryPhoto(libraryMember($user), $user);

    $this->actingAs($user)->get(route('media.show', $photo));
    expect(AuditLog::where('action', 'downloaded')->count())->toBe(0);

    $this->actingAs($user)->get(route('media.download', $photo))->assertOk()->assertDownload('camp.jpg');

    $log = AuditLog::where('action', 'downloaded')->sole();
    expect($log->user_id)->toBe($user->id)
        ->and($log->entity_id)->toBe($photo->id)
        ->and($log->diff['tag'])->toBe('Training camp');
});

test('selected photos download as one zip, limited to the member, with one audit entry each', function (): void {
    $user = libraryUser('members.view');
    $member = libraryMember($user);
    $first = libraryPhoto($member, $user, name: 'same.jpg');
    $second = libraryPhoto($member, $user, name: 'same.jpg');
    $notSelected = libraryPhoto($member, $user);
    $otherMember = libraryPhoto(libraryMember($user), $user);

    $response = $this->actingAs($user)
        ->get(route('members.media.download', [$member, 'ids' => [$first->id, $second->id, $otherMember->id]]))
        ->assertOk();

    $zip = new ZipArchive;
    $zip->open($response->baseResponse->getFile()->getPathname());

    expect($zip->count())->toBe(2)
        ->and($zip->getFromName("{$first->id}-same.jpg"))->toBe(Storage::disk('local')->get($first->path))
        ->and(AuditLog::where('action', 'downloaded')->pluck('entity_id')->sort()->values()->all())->toBe([$first->id, $second->id])
        ->and($notSelected->fresh())->not->toBeNull();
});

test('a zip download rejects too many photos and photos of someone else', function (): void {
    $user = libraryUser('members.view');
    $member = libraryMember($user);
    $otherMember = libraryPhoto(libraryMember($user), $user);

    $this->actingAs($user)
        ->getJson(route('members.media.download', [$member, 'ids' => range(1, DownloadMemberMediaRequest::MAX_FILES + 1)]))
        ->assertJsonValidationErrors('ids');
    $this->actingAs($user)
        ->get(route('members.media.download', [$member, 'ids' => [$otherMember->id]]))
        ->assertNotFound();
});

test('the library groups tagged and tournament photos, and filters keep every option', function (): void {
    $user = libraryUser('members.view');
    $member = libraryMember($user);
    $this->actingAs($user);
    $participation = libraryParticipation($member);
    MediaFile::factory()->forParticipation($participation)->count(2)->create(['uploaded_by' => $user->id]);
    libraryPhoto($member, $user, 'Camp');
    libraryPhoto($member, $user, 'Award');
    $url = route('v1.members.media.index', $member);

    $all = $this->getJson($url)->assertOk();
    expect($all->json('total'))->toBe(4)
        ->and($all->json('data.0.events.0.count'))->toBe(2)
        ->and($all->json('data.0.tournament.tier.name'))->toBe($participation->event->tournament->tier->label)
        ->and($all->json('tagged.*.count'))->toBe([1, 1])
        ->and($all->json('options.tags'))->toBe(['Award', 'Camp'])
        ->and($all->json('options.sessions.0.id'))->toBe($participation->session_id);

    $byTag = $this->getJson("{$url}?filter[tag]=Camp");
    expect($byTag->json('total'))->toBe(1)
        ->and($byTag->json('data'))->toBe([])
        ->and($byTag->json('options.tags'))->toBe(['Award', 'Camp']);

    expect($this->getJson("{$url}?filter[sport_id]={$participation->event->sport_id}")->json('total'))->toBe(2)
        ->and($this->getJson("{$url}?filter[session_id]={$participation->session_id}")->json('tagged'))->toBe([])
        ->and($this->getJson("{$url}?filter[medal_type]=GOLD")->json('total'))->toBe(0);
});

test('photos stay visible after their tournament is deleted', function (): void {
    $user = libraryUser('members.view');
    $member = libraryMember($user);
    $this->actingAs($user);
    $participation = libraryParticipation($member);
    MediaFile::factory()->forParticipation($participation)->create(['uploaded_by' => $user->id]);
    $participation->event->tournament->delete();

    $library = $this->getJson(route('v1.members.media.index', $member))->assertOk();

    expect($library->json('data.0.tournament'))->toBeNull()
        ->and($library->json('data.0.events.0.count'))->toBe(1)
        ->and($library->json('options.tournaments'))->toBe([]);
});

test('the member change log shows uploads, downloads and deletions of photos', function (): void {
    $user = libraryUser('members.view', 'media.delete');
    $member = libraryMember($user);
    libraryPhoto(libraryMember($user), $user, name: 'someone-else.jpg');
    $this->actingAs($user);
    $photo = libraryPhoto($member, $user);

    $this->get(route('media.download', $photo));
    $this->deleteJson(route('media.destroy', $photo))->assertNoContent();

    $photoEntries = collect($this->getJson(route('members.audit-log.index', $member))->json('data'))->where('subject', 'Photo');

    expect($photoEntries->pluck('action')->sort()->values()->all())->toBe(['created', 'deleted', 'downloaded'])
        ->and($photoEntries->pluck('by')->unique()->all())->toBe([$user->name])
        ->and($photoEntries->firstWhere('action', 'downloaded')['changes'])->toBe([
            ['field' => 'File name', 'old' => null, 'new' => 'camp.jpg'],
            ['field' => 'Tag', 'old' => null, 'new' => 'Training camp'],
        ]);
    Storage::disk('local')->assertMissing($photo->path);
});

test('permanently deleting a member removes their photos', function (): void {
    $user = libraryUser('members.view');
    $member = libraryMember($user);
    $photo = libraryPhoto($member, $user);

    $this->actingAs($user);
    app(MemberDeletionService::class)->forceDelete($member, $user);

    expect(MediaFile::withoutGlobalScopes()->count())->toBe(0);
    Storage::disk('local')->assertMissing($photo->path);
});

test('old public photos move to private storage, and a dry run changes nothing', function (): void {
    $user = libraryUser('members.view');
    $member = libraryMember($user);
    $photo = MediaFile::factory()
        ->forParticipation(libraryParticipation($member))
        ->create(['uploaded_by' => $user->id, 'disk' => 'public', 'path' => 'org_1/old.jpg']);
    Storage::disk('public')->put('org_1/old.jpg', 'photo');

    $this->artisan('media:move-to-private --dry-run')->assertSuccessful();
    expect($photo->refresh()->disk)->toBe('public');

    $this->artisan('media:move-to-private')->assertSuccessful();
    expect($photo->refresh()->disk)->toBe('local')
        ->and($photo->path)->toStartWith("members/{$member->member_code}/")
        ->and(Storage::disk('local')->get($photo->path))->toBe('photo');
    Storage::disk('public')->assertMissing('org_1/old.jpg');
});

test('a small thumbnail is made on upload and shown to users who can view the photo', function (): void {
    $user = libraryUser('members.view');
    $member = libraryMember($user);
    $photo = app(MediaStorageService::class)->store($member, $member, UploadedFile::fake()->image('big.jpg', 2000, 1000), $user, ['tag' => 'Camp']);
    $thumbnails = Storage::disk('local')->allFiles("members/{$member->member_code}/thumbnails");

    expect($thumbnails)->toHaveCount(1)
        ->and(array_slice(getimagesize(Storage::disk('local')->path($thumbnails[0])), 0, 2))->toBe([640, 320]);

    $this->getJson(route('media.thumbnail', $photo))->assertUnauthorized();
    $this->actingAs(libraryUser('members.view'))->get(route('media.thumbnail', $photo))->assertNotFound();
    $this->actingAs($user)->get(route('media.thumbnail', $photo), ['Sec-Fetch-Dest' => 'document'])->assertForbidden();
    $this->actingAs($user)->get(route('media.thumbnail', $photo))->assertOk()->assertHeader('content-type', 'image/webp');
});

test('a photo without a thumbnail gets one on first view, and deleting the photo removes both', function (): void {
    $user = libraryUser('members.view');
    $photo = libraryPhoto(libraryMember($user), $user);
    $folder = dirname($photo->path).'/thumbnails';
    Storage::disk('local')->deleteDirectory($folder);

    $this->actingAs($user)->get(route('media.thumbnail', $photo))->assertOk();
    expect(Storage::disk('local')->allFiles($folder))->toHaveCount(1);

    app(MediaStorageService::class)->delete($photo);
    expect(Storage::disk('local')->allFiles())->toBeEmpty();
});

test('a photo that cannot be scaled down is shown as it is', function (): void {
    $user = libraryUser('members.view');
    $photo = libraryPhoto(libraryMember($user), $user);
    Storage::disk('local')->deleteDirectory(dirname($photo->path).'/thumbnails');
    Storage::disk('local')->put($photo->path, 'not an image');

    $response = $this->actingAs($user)->get(route('media.thumbnail', $photo))->assertOk();

    expect($response->streamedContent())->toBe('not an image');
});

test('the thumbnail of a sideways phone photo is upright', function (): void {
    $user = libraryUser('members.view');
    $member = libraryMember($user);
    $photo = UploadedFile::fake()->image('phone.jpg', 1000, 500);
    $jpeg = file_get_contents($photo->getPathname());
    // One EXIF entry: orientation 6, "turn a quarter clockwise".
    $exif = "Exif\0\0II*\0".pack('V', 8).pack('v', 1).pack('vvVvv', 0x0112, 3, 1, 6, 0).pack('V', 0);
    $sideways = substr($jpeg, 0, 2)."\xFF\xE1".pack('n', strlen($exif) + 2).$exif.substr($jpeg, 2);

    app(MediaStorageService::class)->store($member, $member, UploadedFile::fake()->createWithContent('phone.jpg', $sideways), $user, ['tag' => 'Camp']);
    $thumbnail = Storage::disk('local')->allFiles("members/{$member->member_code}/thumbnails")[0];

    expect(array_slice(getimagesize(Storage::disk('local')->path($thumbnail)), 0, 2))->toBe([320, 640]);
});

test('changing the photo on the edit page returns to the edit page', function (): void {
    $user = libraryUser('members.view', 'members.update');
    $member = Member::factory()->create(['organization_id' => $user->organization_id]);
    $editPage = route('members.edit', $member);

    $this->actingAs($user)
        ->from($editPage)
        ->post(route('members.photo.store', $member), ['photo' => UploadedFile::fake()->image('member.jpg')])
        ->assertRedirect($editPage);

    $this->actingAs($user)
        ->from($editPage)
        ->delete(route('members.photo.destroy', $member))
        ->assertRedirect($editPage);
});
