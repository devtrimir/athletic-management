<?php

declare(strict_types=1);

use Illuminate\Pagination\LengthAwarePaginator;

/** @return array<int, string> */
function placeholdersOf(string $text): array
{
    preg_match_all('/:[a-z]\w*/', $text, $matches);

    return collect($matches[0])->unique()->sort()->values()->all();
}

it('keeps the placeholders of every text in Hindi', function () {
    $texts = json_decode(file_get_contents(lang_path('hi.json')), true, flags: JSON_THROW_ON_ERROR);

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
