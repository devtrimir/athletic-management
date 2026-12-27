<?php

declare(strict_types=1);

use App\Support\Reports\MedalsFilters;
use App\Support\Reports\PersonFilters;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

uses(TestCase::class);

// The other tests use SQLite, where "like" ignores capital letters anyway. These
// only build the PostgreSQL query, so no PostgreSQL server is needed.
test('report searches ignore capital letters on PostgreSQL', function (): void {
    $query = PersonFilters::apply(
        DB::connection('pgsql')->table('members as m'),
        ['member_name' => 'asha', 'pno' => 'ab12'],
        'm',
        'member_sport',
        'member_id',
    );

    expect($query->toSql())->toContain('"m"."full_name_normalized"::text ilike')->not->toMatch('/[^i]like /');
});

test('medal report searches ignore capital letters on PostgreSQL', function (): void {
    $query = MedalsFilters::apply(DB::connection('pgsql')->table('achievements as a'), [
        'member_name' => 'asha',
        'tournament_name' => 'police',
        'event_name' => 'dash',
    ]);

    expect($query->toSql())->toContain('ilike')->not->toMatch('/[^i]like /');
});
