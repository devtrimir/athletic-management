<?php

declare(strict_types=1);

use App\Models\SportsCalendar;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/**
 * The fields as the form sends them: a report that was not chosen is an empty text.
 *
 * @param  array<string, mixed>  $changes
 * @return array<string, mixed>
 */
function sportsCalendarFields(array $changes = []): array
{
    return [
        'year' => '2026',
        'competition_name' => 'State athletics meet',
        'proposed_month' => 'January',
        'proposed_month_annual' => 'March',
        'proposed_venue' => 'Lucknow',
        'report_arrived' => '0',
        'report_pdf' => '',
        ...$changes,
    ];
}

test('an entry can be added without a report', function (): void {
    $this->actingAs(rcUser('sports-calendars.create'))
        ->post(route('sports-calendars.store'), sportsCalendarFields())
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('sports-calendars.index'));

    $this->assertDatabaseHas('sports_calendars', [
        'competition_name' => 'State athletics meet',
        'report_arrived' => false,
        'report_pdf_path' => null,
    ]);
});

test('an entry can be added with a report', function (): void {
    Storage::fake('local');

    $this->actingAs(rcUser('sports-calendars.create'))
        ->post(route('sports-calendars.store'), sportsCalendarFields([
            'report_arrived' => '1',
            'report_pdf' => UploadedFile::fake()->create('report.pdf', 10, 'application/pdf'),
        ]))
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('sports-calendars.index'));

    Storage::disk('local')->assertExists(SportsCalendar::withoutGlobalScopes()->sole()->report_pdf_path);
});

test('a report that has arrived needs its file', function (): void {
    $this->actingAs(rcUser('sports-calendars.create'))
        ->post(route('sports-calendars.store'), sportsCalendarFields(['report_arrived' => '1']))
        ->assertSessionHasErrors('report_pdf');
});

test('an entry can be added with only one of the two months', function (string $emptyMonth): void {
    $this->actingAs(rcUser('sports-calendars.create'))
        ->post(route('sports-calendars.store'), sportsCalendarFields([$emptyMonth => '']))
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('sports-calendars.index'));

    $this->assertDatabaseHas('sports_calendars', [$emptyMonth => null]);
})->with(['proposed_month', 'proposed_month_annual']);

test('an entry can be changed to have only the annual month', function (): void {
    $user = rcUser('sports-calendars.update');
    $calendar = SportsCalendar::create([
        'organization_id' => $user->organization_id,
        'year' => 2026,
        'competition_name' => 'State athletics meet',
        'proposed_month' => 'January',
        'proposed_venue' => 'Lucknow',
    ]);

    $this->actingAs($user)
        ->put(route('sports-calendars.update', $calendar), sportsCalendarFields(['proposed_month' => '']))
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('sports-calendars.edit', $calendar));

    expect($calendar->fresh())
        ->proposed_month->toBeNull()
        ->proposed_month_annual->toBe('March');
});

test('an entry needs at least one month', function (): void {
    $this->actingAs(rcUser('sports-calendars.create'))
        ->post(route('sports-calendars.store'), sportsCalendarFields([
            'proposed_month' => '',
            'proposed_month_annual' => '',
        ]))
        ->assertSessionHasErrors(['proposed_month', 'proposed_month_annual']);
});

test('a competition can be in the calendar of a year only once', function (): void {
    $user = rcUser('sports-calendars.create', 'sports-calendars.update');
    $this->actingAs($user)->post(route('sports-calendars.store'), sportsCalendarFields())->assertSessionHasNoErrors();
    $this->actingAs($user)->post(route('sports-calendars.store'), sportsCalendarFields(['year' => '2027']))->assertSessionHasNoErrors();

    $this->actingAs($user)
        ->post(route('sports-calendars.store'), sportsCalendarFields())
        ->assertSessionHasErrors('competition_name');

    [$first, $second] = SportsCalendar::query()->orderBy('year')->get();

    $this->actingAs($user)
        ->put(route('sports-calendars.update', $first), sportsCalendarFields(['proposed_venue' => 'Kanpur']))
        ->assertSessionHasNoErrors();
    $this->actingAs($user)
        ->put(route('sports-calendars.update', $second), sportsCalendarFields(['year' => '2026']))
        ->assertSessionHasErrors('competition_name');
});

test('two organisations can have the same competition in one year', function (): void {
    foreach ([1, 2] as $organisation) {
        $this->actingAs(rcUser('sports-calendars.create'))
            ->post(route('sports-calendars.store'), sportsCalendarFields())
            ->assertSessionHasNoErrors();
    }
});
