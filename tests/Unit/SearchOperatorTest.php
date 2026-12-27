<?php

declare(strict_types=1);

use Symfony\Component\Finder\Finder;

/**
 * The tests run on SQLite, where LIKE ignores capital letters. On PostgreSQL it
 * does not, so a search with it passes here and finds nothing in the app.
 */
test('searches use whereLike, which ignores capital letters on every database', function (): void {
    $files = Finder::create()->files()->in(dirname(__DIR__, 2).'/app')->name('*.php')
        ->contains('/[wW]here\([^;]*?,\s*[\'"]like[\'"]/i');

    expect(array_keys(iterator_to_array($files)))->toBe([]);
});
