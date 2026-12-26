<?php

declare(strict_types=1);

use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Lang;

/** @return array<int, string> */
function placeholdersOf(string $text): array
{
    preg_match_all('/:[a-z]\w*/', $text, $matches);

    return collect($matches[0])->unique()->sort()->values()->all();
}

it('keeps the placeholders of every text in Hindi', function () {
    $texts = Lang::getLoader()->load('hi', '*', '*');

    $withOtherPlaceholders = collect($texts)
        ->filter(fn (string $hindi, string $text) => placeholdersOf($hindi) !== placeholdersOf($text));

    expect($withOtherPlaceholders->all())->toBe([]);
});

it('labels the page links in Hindi', function () {
    app()->setLocale('hi');

    $links = (new LengthAwarePaginator([], 30, 10))->linkCollection();

    expect($links->first()['label'])->toContain('पिछला')
        ->and($links->last()['label'])->toContain('अगला');
});

it('keeps every text in only one file per language', function (string $locale) {
    $repeatedTexts = collect(File::glob(lang_path("areas/*/{$locale}.json")))
        ->flatMap(fn (string $path) => array_keys(File::json($path, JSON_THROW_ON_ERROR)))
        ->duplicates();

    expect($repeatedTexts->all())->toBe([]);
})->with(['hi', 'en']);

it('keeps every text file at 350 lines or fewer', function () {
    $tooLongFiles = collect(File::glob(lang_path('areas/*/*.json')))
        ->filter(fn (string $path) => count(file($path)) > 350);

    expect($tooLongFiles->all())->toBe([]);
});
