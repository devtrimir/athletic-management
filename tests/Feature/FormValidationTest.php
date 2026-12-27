<?php

declare(strict_types=1);

use App\Models\Incharge;
use App\Models\Sport;
use App\Models\Tournament;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Validator;

uses(RefreshDatabase::class);

/** @param  array<string, mixed>  $rules */
function firstValidationMessage(string $locale, mixed $value, array $rules, string $field = 'joining_date'): string
{
    app()->setLocale($locale);

    return Validator::make([$field => $value], $rules)->errors()->first();
}

test('a date with an impossible year is refused', function (string $date, bool $isValid) {
    expect(Validator::make(['joining_date' => $date], ['joining_date' => 'date'])->passes())->toBe($isValid);
})->with([
    ['0021-06-09', false],
    ['1899-12-31', false],
    ['2101-01-01', false],
    ['1900-01-01', true],
    ['2021-06-09', true],
    ['not a date', false],
]);

test('messages for the rows of a list name the field', function () {
    $rules = ['participants.*.medal_type' => 'required'];
    $rows = [['medal_type' => 'GOLD'], ['medal_type' => null]];

    expect(firstValidationMessage('en', $rows, $rules, 'participants'))->toBe('The medal type field is required.')
        ->and(firstValidationMessage('hi', $rows, $rules, 'participants'))->toBe('पदक प्रकार फ़ील्ड आवश्यक है।');
});

test('messages do not show ids or English words', function () {
    expect(firstValidationMessage('en', null, ['tier_master_id' => 'required'], 'tier_master_id'))
        ->toBe('The tier master field is required.')
        ->and(firstValidationMessage('hi', '2999-01-01', ['joining_date' => 'before_or_equal:today']))
        ->toBe('प्रवेश दिनांक फ़ील्ड आज से पहले या उसके बराबर की तिथि होनी चाहिए।')
        ->and(firstValidationMessage('en', '2026-05-01', ['joining_date' => 'after:2026-06-01']))
        ->toBe('The joining date field must be a date after 01/06/2026.');
});

test('every field of a form has a Hindi name', function () {
    $names = (require lang_path('hi/validation.php'))['attributes'];
    $missing = [];

    foreach (File::allFiles(app_path('Http/Requests')) as $file) {
        // The report filters are lists to choose from, not fields people type into.
        if (str_starts_with($file->getRelativePath(), 'Reports')) {
            continue;
        }

        preg_match_all("/^            '([a-z_0-9.*]+)' => \[/m", $file->getContents(), $matches);

        foreach ($matches[1] as $field) {
            $name = last(array_filter(explode('.', $field), fn (string $segment) => $segment !== '*'));

            if (! isset($names[$name])) {
                $missing[] = $file->getFilename().': '.$field;
            }
        }
    }

    expect($missing)->toBe([]);
});

test('the PNO of an archived team in-charge can be used again', function () {
    $user = rcUser('incharges.create', 'incharges.view');
    Incharge::factory()->create(['organization_id' => $user->organization_id, 'pno' => '123456789'])->delete();

    $incharge = Incharge::factory()->create(['organization_id' => $user->organization_id, 'pno' => '123456789']);

    expect($incharge->exists)->toBeTrue();
});

test('sports whose names give the same slug can both be saved', function () {
    $user = rcUser('reference_data.manage');
    $sport = ['category' => 'TEAM', 'is_active' => true, 'sort_order' => 1];

    foreach (['Kho Kho', 'Kho-Kho'] as $name) {
        $this->actingAs($user)
            ->post(route('sports.store'), [...$sport, 'name' => $name])
            ->assertSessionHasNoErrors()
            ->assertRedirect();
    }

    expect(Sport::orderBy('id')->pluck('slug')->all())->toBe(['kho-kho', 'kho-kho-2']);
});

test('text and numbers too long for the database are refused on the form', function () {
    $user = rcUser('tournaments.update', 'tournaments.view');
    $tournament = Tournament::factory()->create(['organization_id' => $user->organization_id]);

    $this->actingAs($user)
        ->patch(route('tournaments.update', $tournament), ['raw_date_text' => str_repeat('a', 256)])
        ->assertInvalid(['raw_date_text']);
});
