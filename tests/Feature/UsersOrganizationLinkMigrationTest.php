<?php

declare(strict_types=1);

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;

uses(RefreshDatabase::class);

test('the migration leaves a users table alone that already has the link to organizations', function () {
    $migration = require database_path('migrations/2026_12_26_204848_restore_organization_foreign_key_on_users_table.php');

    $migration->up();

    $links = collect(Schema::getForeignKeys('users'))->where('columns', ['organization_id']);
    expect($links)->toHaveCount(1);
});
