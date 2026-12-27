<?php

declare(strict_types=1);

use App\Exports\ReportExport;
use App\Models\AuditLog;
use App\Models\ExternalCoach;
use App\Models\ExternalCoachingAssignment;
use App\Models\ExternalTrainingAttendance;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Sport;
use App\Models\TrainingVenue;
use Illuminate\Support\Facades\Storage;
use Maatwebsite\Excel\Facades\Excel;

function reviewAttendanceFixture(array $attendanceOverrides = []): array
{
    $user = rcUser(
        'external-training-attendances.view',
        'external-training-attendances.review',
        'external-training-attendances.accept',
        'external-training-attendances.reject',
        'external-training-attendances.correct',
        'external-training-attendances.manual-review',
        'external-training-attendances.lock',
    );
    $member = Member::factory()->create(['organization_id' => $user->organization_id, 'current_status' => 'ACTIVE']);
    $coach = ExternalCoach::factory()->create(['organization_id' => $user->organization_id, 'status' => 'active']);
    $venue = TrainingVenue::factory()->create([
        'organization_id' => $user->organization_id,
        'latitude' => 26.8467000,
        'longitude' => 80.9462000,
        'allowed_radius_meters' => 200,
    ]);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id, 'is_active' => true]);
    $assignment = ExternalCoachingAssignment::factory()->create([
        'organization_id' => $user->organization_id,
        'member_id' => $member->id,
        'external_coach_id' => $coach->id,
        'training_venue_id' => $venue->id,
        'sport_id' => $sport->id,
        'status' => 'active',
    ]);
    $attendance = ExternalTrainingAttendance::factory()->create([
        'organization_id' => $user->organization_id,
        'external_coaching_assignment_id' => $assignment->id,
        'member_id' => $member->id,
        'external_coach_id' => $coach->id,
        'training_venue_id' => $venue->id,
        'attendance_date' => today(),
        'geo_status' => 'outside_radius',
        'flag_reason' => 'Submission was outside the approved radius.',
        'submitted_photo_path' => 'external-training-attendance/review-proof.jpg',
        'submitted_photo_original_name' => 'review-proof.jpg',
        'submitted_photo_mime_type' => 'image/jpeg',
        ...$attendanceOverrides,
    ]);

    if ($attendance->submitted_photo_path !== null) {
        Storage::disk('local')->put($attendance->submitted_photo_path, 'proof');
    }

    return compact('user', 'member', 'coach', 'venue', 'sport', 'assignment', 'attendance');
}

test('external training attendance review index requires permission', function (): void {
    $user = rcUser();

    $this->actingAs($user)
        ->get(route('external-training-attendances.index'))
        ->assertForbidden();
});

test('view only user can list attendance but cannot access review details', function (): void {
    Storage::fake('local');
    $fixture = reviewAttendanceFixture();
    $viewer = rcUser('external-training-attendances.view');

    $fixture['attendance']->update(['organization_id' => $viewer->organization_id]);

    $this->actingAs($viewer)
        ->get(route('external-training-attendances.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('external-training-attendances/index')
            ->where('canReviewAttendanceDetails', false));

    $this->actingAs($viewer)
        ->get(route('external-training-attendances.show', $fixture['attendance']))
        ->assertForbidden();
});

test('admin can filter external training attendances with one search box', function (): void {
    $fixture = reviewAttendanceFixture();
    reviewAttendanceFixture();

    $fixture['member']->update(['full_name' => 'Searchable Athlete', 'pno' => 'PNO-ATT-99']);

    $this->actingAs($fixture['user'])
        ->get(route('external-training-attendances.index', [
            'filter' => ['q' => 'PNO-ATT-99'],
        ]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('external-training-attendances/index')
            ->where('filters.q', 'PNO-ATT-99')
            ->where('attendances.total', 1)
            ->where('attendances.data.0.member.full_name', 'Searchable Athlete'));
});

test('the list opened from the page of an athlete has only their records and shows their name', function (): void {
    $fixture = reviewAttendanceFixture();
    $other = Member::factory()->create(['organization_id' => $fixture['user']->organization_id]);
    ExternalTrainingAttendance::factory()->create([
        'organization_id' => $fixture['user']->organization_id,
        'external_coaching_assignment_id' => $fixture['assignment']->id,
        'member_id' => $other->id,
        'external_coach_id' => $fixture['coach']->id,
        'training_venue_id' => $fixture['venue']->id,
    ]);

    $this->actingAs($fixture['user'])
        ->get(route('external-training-attendances.index', ['filter' => ['member_id' => $fixture['member']->id]]))
        ->assertInertia(fn ($page) => $page
            ->where('attendances.total', 1)
            ->where('filters.member_id', (string) $fixture['member']->id)
            ->where('filteredMember', ['id' => $fixture['member']->id, 'full_name' => $fixture['member']->full_name]));

    $this->get(route('external-training-attendances.index'))
        ->assertInertia(fn ($page) => $page->where('attendances.total', 2)->where('filteredMember', null));
});

test('the name of an athlete of another organization is not shown', function (): void {
    $fixture = reviewAttendanceFixture();
    $foreign = Member::factory()->create(['organization_id' => Organization::factory()->create()->id]);

    $this->actingAs($fixture['user'])
        ->get(route('external-training-attendances.index', ['filter' => ['member_id' => $foreign->id]]))
        ->assertInertia(fn ($page) => $page->where('attendances.total', 0)->where('filteredMember', null));
});

test('records keep the names of an archived athlete, coach and venue', function (): void {
    $fixture = reviewAttendanceFixture();
    $fixture['member']->delete();
    $fixture['coach']->delete();
    $fixture['venue']->delete();

    $this->actingAs($fixture['user'])
        ->get(route('external-training-attendances.index', ['filter' => ['member_id' => $fixture['member']->id]]))
        ->assertInertia(fn ($page) => $page
            ->where('filteredMember.full_name', $fixture['member']->full_name)
            ->where('attendances.data.0.member.id', $fixture['member']->id)
            ->where('attendances.data.0.external_coach.id', $fixture['coach']->id)
            ->where('attendances.data.0.training_venue.name', $fixture['venue']->name));

    $this->get(route('external-training-attendances.show', $fixture['attendance']))
        ->assertInertia(fn ($page) => $page
            ->where('attendance.member.full_name', $fixture['member']->full_name)
            ->where('attendance.external_coach.name', $fixture['coach']->name));
});

test('admin can change external training attendance rows per page', function (): void {
    $fixture = reviewAttendanceFixture();

    foreach (range(1, 14) as $index) {
        ExternalTrainingAttendance::factory()->create([
            'organization_id' => $fixture['user']->organization_id,
            'external_coaching_assignment_id' => $fixture['assignment']->id,
            'member_id' => $fixture['member']->id,
            'external_coach_id' => $fixture['coach']->id,
            'training_venue_id' => $fixture['venue']->id,
            'attendance_date' => today()->subDays($index),
            'coach_remarks' => "Extra attendance {$index}",
        ]);
    }

    $this->actingAs($fixture['user'])
        ->get(route('external-training-attendances.index', ['per_page' => 10]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('external-training-attendances/index')
            ->where('attendances.per_page', 10)
            ->has('attendances.data', 10));
});

test('admin can narrow external training attendances by coach and review queue', function (): void {
    $fixture = reviewAttendanceFixture([
        'geo_status' => 'outside_radius',
        'flag_reason' => 'Coach submitted from outside the approved venue.',
    ]);
    reviewAttendanceFixture(['geo_status' => 'valid', 'flag_reason' => null]);

    $this->actingAs($fixture['user'])
        ->get(route('external-training-attendances.index', [
            'filter' => [
                'external_coach_id' => (string) $fixture['coach']->id,
                'flagged_only' => '1',
            ],
        ]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('external-training-attendances/index')
            ->where('filters.external_coach_id', (string) $fixture['coach']->id)
            ->where('filters.flagged_only', '1')
            ->where('filters.low_accuracy_only', null)
            ->where('attendances.total', 1)
            ->where('attendances.data.0.external_coach.name', $fixture['coach']->name));
});

test('admin can narrow external training attendances by selected ids', function (): void {
    $fixture = reviewAttendanceFixture();
    reviewAttendanceFixture();

    $this->actingAs($fixture['user'])
        ->get(route('external-training-attendances.index', [
            'filter' => ['ids' => [(string) $fixture['attendance']->id]],
        ]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('external-training-attendances/index')
            ->where('filters.ids.0', $fixture['attendance']->id)
            ->where('attendances.total', 1)
            ->where('attendances.data.0.id', $fixture['attendance']->id));
});

test('admin can export filtered external training attendance records', function (): void {
    Storage::fake('local');
    $fixture = reviewAttendanceFixture(['attendance_date' => today()->subDay()]);
    reviewAttendanceFixture(['attendance_date' => today()->subMonth()]);

    $this->actingAs($fixture['user'])
        ->get(route('external-training-attendances.export', [
            'filter' => ['date_from' => today()->subWeek()->toDateString()],
            'columns' => ['date', 'member', 'attendance_status'],
        ]))
        ->assertOk()
        ->assertHeader('content-disposition', 'attachment; filename=external-training-attendances-'.now()->format('Y-m-d').'.xlsx');
});

test('exported values stay under their own heading in the order the columns were chosen', function (): void {
    Storage::fake('local');
    Excel::fake();
    $fixture = reviewAttendanceFixture();
    $fixture['user']->update(['locale' => 'en']);

    $this->actingAs($fixture['user'])
        ->get(route('external-training-attendances.export', [
            'columns' => ['record_id', 'venue', 'external_coach', 'coach_phone', 'member'],
        ]))
        ->assertOk();

    Excel::assertDownloaded(
        'external-training-attendances-'.now()->format('Y-m-d').'.xlsx',
        function (ReportExport $export) use ($fixture): bool {
            expect(array_combine($export->headings(), $export->collection()->first()))->toBe([
                'Record ID' => $fixture['attendance']->id,
                'Venue' => $fixture['venue']->name,
                'External Coach' => $fixture['coach']->name,
                'Coach Phone' => $fixture['coach']->phone,
                'Member' => $fixture['member']->full_name,
            ]);

            return true;
        },
    );
});

test('the excel file and the print show the statuses as readable texts', function (string $locale, array $expected): void {
    Storage::fake('local');
    Excel::fake();
    $fixture = reviewAttendanceFixture([
        'attendance_status' => 'not_marked',
        'corrected_attendance_status' => null,
        'geo_status' => 'outside_radius',
        'review_status' => 'pending',
        'flag_reason' => 'coach_not_submitted_attendance',
        'submitted_source' => 'auto_scheduler',
    ]);
    $fixture['user']->update(['locale' => $locale]);
    $columns = ['attendance_status', 'corrected_attendance_status', 'geo_status', 'review_status', 'flag_reason', 'submitted_source'];

    $this->actingAs($fixture['user'])
        ->get(route('external-training-attendances.export', ['columns' => $columns]))
        ->assertOk();

    Excel::assertDownloaded(
        'external-training-attendances-'.now()->format('Y-m-d').'.xlsx',
        fn (ReportExport $export): bool => $export->collection()->first() === $expected,
    );

    $this->get(route('external-training-attendances.print', ['columns' => $columns]))
        ->assertInertia(fn ($page) => $page->where('attendances.0', ['id' => $fixture['attendance']->id, ...array_combine($columns, $expected)]));
})->with([
    'English' => ['en', ['Not marked', null, 'Outside venue radius', 'Pending review', 'Coach did not submit attendance for the day', 'Auto scheduler']],
    'Hindi' => ['hi', ['चिन्हित नहीं', null, 'स्थल सीमा से बाहर', 'समीक्षा लंबित', 'कोच ने इस दिन की उपस्थिति जमा नहीं की।', 'स्वचालित प्रणाली']],
]);

test('admin can view attendance detail and private proof photo', function (): void {
    Storage::fake('local');
    $fixture = reviewAttendanceFixture();

    $this->actingAs($fixture['user'])
        ->get(route('external-training-attendances.show', $fixture['attendance']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('external-training-attendances/show')
            ->where('attendance.photo.preview_url', route('external-training-attendances.photo.preview', $fixture['attendance']))
            ->where('attendance.photo.download_url', route('external-training-attendances.photo', $fixture['attendance'])));

    $this->actingAs($fixture['user'])
        ->get(route('external-training-attendances.photo', $fixture['attendance']))
        ->assertDownload('review-proof.jpg');
});

test('attendance without proof photo does not expose photo links', function (): void {
    Storage::fake('local');
    $fixture = reviewAttendanceFixture([
        'attendance_status' => 'absent',
        'submitted_photo_path' => null,
        'submitted_photo_original_name' => null,
        'submitted_photo_mime_type' => null,
        'submitted_photo_size_bytes' => null,
    ]);

    $this->actingAs($fixture['user'])
        ->get(route('external-training-attendances.show', $fixture['attendance']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('attendance.photo', null));

    $this->actingAs($fixture['user'])
        ->get(route('external-training-attendances.photo', $fixture['attendance']))
        ->assertNotFound();
});

test('admin review actions store reviewer metadata and audit the update', function (): void {
    Storage::fake('local');
    $fixture = reviewAttendanceFixture();

    $this->actingAs($fixture['user'])
        ->patch(route('external-training-attendances.review', $fixture['attendance']), [
            'action' => 'accept',
            'review_remarks' => 'Accepted after coach confirmed the alternate gate location.',
        ])
        ->assertRedirect(route('external-training-attendances.show', $fixture['attendance']));

    $attendance = $fixture['attendance']->refresh();

    expect($attendance->review_status)->toBe('accepted')
        ->and($attendance->reviewed_by)->toBe($fixture['user']->id)
        ->and($attendance->reviewed_at)->not->toBeNull()
        ->and($attendance->review_remarks)->toBe('Accepted after coach confirmed the alternate gate location.');

    expect(AuditLog::query()
        ->where('entity', 'ExternalTrainingAttendance')
        ->where('entity_id', $attendance->id)
        ->where('action', 'updated')
        ->exists())->toBeTrue();
});

test('rejecting or accepting flagged attendance requires remarks', function (): void {
    Storage::fake('local');
    $fixture = reviewAttendanceFixture();

    $this->actingAs($fixture['user'])
        ->patch(route('external-training-attendances.review', $fixture['attendance']), [
            'action' => 'reject',
        ])
        ->assertSessionHasErrors(['review_remarks']);

    $this->actingAs($fixture['user'])
        ->patch(route('external-training-attendances.review', $fixture['attendance']), [
            'action' => 'accept',
        ])
        ->assertSessionHasErrors(['review_remarks']);
});

test('admin correction stores a separate status and locked attendance cannot be reviewed again', function (): void {
    Storage::fake('local');
    $fixture = reviewAttendanceFixture(['attendance_status' => 'present', 'geo_status' => 'valid']);

    $this->actingAs($fixture['user'])
        ->patch(route('external-training-attendances.review', $fixture['attendance']), [
            'action' => 'correct',
            'attendance_status' => 'late',
            'review_remarks' => 'Coach reported a delayed start.',
        ])
        ->assertRedirect(route('external-training-attendances.show', $fixture['attendance']));

    expect($fixture['attendance']->refresh()->attendance_status)->toBe('present')
        ->and($fixture['attendance']->corrected_attendance_status)->toBe('late')
        ->and($fixture['attendance']->review_status)->toBe('corrected');

    $audit = AuditLog::query()
        ->where('entity', 'ExternalTrainingAttendance')
        ->where('entity_id', $fixture['attendance']->id)
        ->where('action', 'updated')
        ->latest('id')
        ->firstOrFail();

    expect($audit->diff['new']['corrected_attendance_status'] ?? null)->toBe('late')
        ->and($audit->diff['new'])->not->toHaveKey('attendance_status');

    $fixture['attendance']->update(['review_status' => 'locked']);

    $this->actingAs($fixture['user'])
        ->patch(route('external-training-attendances.review', $fixture['attendance']), [
            'action' => 'accept',
        ])
        ->assertForbidden();
});

test('attendance correction requires explicit override permission', function (): void {
    Storage::fake('local');
    $fixture = reviewAttendanceFixture(['attendance_status' => 'present', 'geo_status' => 'valid']);
    $reviewer = rcUser(
        'external-training-attendances.view',
        'external-training-attendances.review',
        'external-training-attendances.accept',
        'external-training-attendances.reject',
        'external-training-attendances.manual-review',
    );

    $fixture['attendance']->update(['organization_id' => $reviewer->organization_id]);

    $this->actingAs($reviewer)
        ->patch(route('external-training-attendances.review', $fixture['attendance']), [
            'action' => 'correct',
            'attendance_status' => 'late',
            'review_remarks' => 'Trying to override without permission.',
        ])
        ->assertForbidden();

    $attendance = $fixture['attendance']->refresh();

    expect($attendance->attendance_status)->toBe('present')
        ->and($attendance->corrected_attendance_status)->toBeNull();
});

test('attendance route binding does not expose another organization records', function (): void {
    Storage::fake('local');
    $user = rcUser('external-training-attendances.view');
    $otherOrg = Organization::factory()->create();
    $otherMember = Member::factory()->create(['organization_id' => $otherOrg->id]);
    $otherCoach = ExternalCoach::factory()->create(['organization_id' => $otherOrg->id]);
    $otherVenue = TrainingVenue::factory()->create(['organization_id' => $otherOrg->id]);
    $otherSport = Sport::factory()->create(['organization_id' => $otherOrg->id]);
    $otherAssignment = ExternalCoachingAssignment::factory()->create([
        'organization_id' => $otherOrg->id,
        'member_id' => $otherMember->id,
        'external_coach_id' => $otherCoach->id,
        'training_venue_id' => $otherVenue->id,
        'sport_id' => $otherSport->id,
    ]);
    $attendance = ExternalTrainingAttendance::factory()->create([
        'organization_id' => $otherOrg->id,
        'external_coaching_assignment_id' => $otherAssignment->id,
        'member_id' => $otherMember->id,
        'external_coach_id' => $otherCoach->id,
        'training_venue_id' => $otherVenue->id,
    ]);

    $this->actingAs($user)
        ->get(route('external-training-attendances.show', $attendance))
        ->assertNotFound();
});

test('attendance review cannot mutate another organization record', function (): void {
    Storage::fake('local');
    $user = rcUser('external-training-attendances.view', 'external-training-attendances.review');
    $otherOrg = Organization::factory()->create();
    $otherMember = Member::factory()->create(['organization_id' => $otherOrg->id]);
    $otherCoach = ExternalCoach::factory()->create(['organization_id' => $otherOrg->id]);
    $otherVenue = TrainingVenue::factory()->create(['organization_id' => $otherOrg->id]);
    $otherSport = Sport::factory()->create(['organization_id' => $otherOrg->id]);
    $otherAssignment = ExternalCoachingAssignment::factory()->create([
        'organization_id' => $otherOrg->id,
        'member_id' => $otherMember->id,
        'external_coach_id' => $otherCoach->id,
        'training_venue_id' => $otherVenue->id,
        'sport_id' => $otherSport->id,
    ]);
    $attendance = ExternalTrainingAttendance::factory()->create([
        'organization_id' => $otherOrg->id,
        'external_coaching_assignment_id' => $otherAssignment->id,
        'member_id' => $otherMember->id,
        'external_coach_id' => $otherCoach->id,
        'training_venue_id' => $otherVenue->id,
        'review_status' => 'pending',
    ]);

    $this->actingAs($user)
        ->patch(route('external-training-attendances.review', $attendance), [
            'action' => 'lock',
        ])
        ->assertNotFound();

    expect($attendance->refresh()->review_status)->toBe('pending');
});

test('reviewer with base review permission sees standard review actions', function (): void {
    Storage::fake('local');
    $fixture = reviewAttendanceFixture();
    $reviewer = rcUser(
        'external-training-attendances.view',
        'external-training-attendances.review',
    );

    $fixture['attendance']->update(['organization_id' => $reviewer->organization_id]);

    $this->actingAs($reviewer)
        ->get(route('external-training-attendances.show', $fixture['attendance']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('external-training-attendances/show')
            ->where('reviewActions', ['accept', 'reject', 'manual_review']));

    $this->actingAs($reviewer)
        ->patch(route('external-training-attendances.review', $fixture['attendance']), [
            'action' => 'accept',
            'review_remarks' => 'Accepted by reviewer with base review permission.',
        ])
        ->assertRedirect(route('external-training-attendances.show', $fixture['attendance']));

    expect($fixture['attendance']->refresh()->review_status)->toBe('accepted');
});

test('reviewer with override permissions sees correct and lock actions', function (): void {
    Storage::fake('local');
    $fixture = reviewAttendanceFixture();

    $this->actingAs($fixture['user'])
        ->get(route('external-training-attendances.show', $fixture['attendance']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('external-training-attendances/show')
            ->where('reviewActions', ['accept', 'reject', 'correct', 'manual_review', 'lock']));
});

test('locked attendance has no review actions', function (): void {
    Storage::fake('local');
    $fixture = reviewAttendanceFixture(['review_status' => 'locked']);

    $this->actingAs($fixture['user'])
        ->get(route('external-training-attendances.show', $fixture['attendance']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('external-training-attendances/show')
            ->where('reviewActions', []));
});

test('example', function () {
    $response = $this->get('/');

    $response->assertStatus(200);
});

test('review page offers the next pending attendance and Save & next jumps to it', function (): void {
    Storage::fake('local');
    $fixture = reviewAttendanceFixture(['attendance_date' => today()->toDateString()]);
    $user = $fixture['user'];
    $current = $fixture['attendance'];
    $make = fn (string $date, string $status = 'pending') => ExternalTrainingAttendance::factory()->create([
        'organization_id' => $user->organization_id,
        'external_coaching_assignment_id' => $fixture['assignment']->id,
        'member_id' => $fixture['member']->id,
        'external_coach_id' => $fixture['coach']->id,
        'training_venue_id' => $fixture['venue']->id,
        'attendance_date' => $date,
        'review_status' => $status,
    ]);
    $older = $make(today()->subDays(2)->toDateString());
    $oldest = $make(today()->subDays(5)->toDateString());
    $make(today()->subDay()->toDateString(), 'accepted');

    // Next is the next pending record after this one in listing order (newest first).
    $this->actingAs($user)->get(route('external-training-attendances.show', $current))
        ->assertInertia(fn ($page) => $page
            ->where('queue.next_id', $older->id)
            ->where('queue.pending_count', 2));

    // From the last pending record it wraps around to the first one.
    $this->actingAs($user)->get(route('external-training-attendances.show', $oldest))
        ->assertInertia(fn ($page) => $page->where('queue.next_id', $current->id));

    $this->actingAs($user)
        ->patch(route('external-training-attendances.review', $current), ['action' => 'accept', 'review_remarks' => 'Verified.', 'next' => '1'])
        ->assertRedirect(route('external-training-attendances.show', $older));

    // Without "next" the user stays on the reviewed record.
    $this->actingAs($user)
        ->patch(route('external-training-attendances.review', $older), ['action' => 'accept', 'review_remarks' => 'Verified.'])
        ->assertRedirect(route('external-training-attendances.show', $older));

    // No pending records left after the last review: back to the list.
    $this->actingAs($user)
        ->patch(route('external-training-attendances.review', $oldest), ['action' => 'accept', 'review_remarks' => 'Verified.', 'next' => '1'])
        ->assertRedirect(route('external-training-attendances.index'));
});
