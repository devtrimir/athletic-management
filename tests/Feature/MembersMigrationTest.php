<?php

declare(strict_types=1);

use App\Models\Member;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

test('members table is created by migration', function () {
    expect(Schema::hasTable('members'))->toBeTrue();
});

test('members table has all required columns', function () {
    $columns = [
        'id', 'organization_id',
        'member_code', 'pno',
        'full_name', 'full_name', 'full_name_normalized',
        'father_name', 'rank',
        'gender', 'dob', 'joining_date', 'mobile',
        'home_district_id', 'current_unit_id',
        'player_category', 'player_level', 'current_status',
        'source_refs',
        'deleted_at', 'created_at', 'updated_at',
    ];

    foreach ($columns as $column) {
        expect(Schema::hasColumn('members', $column))
            ->toBeTrue("Missing column: {$column}");
    }
});

test('members current_status holds any status that is added in Settings', function () {
    $member = Member::factory()->create();

    DB::table('members')->where('id', $member->id)->update(['current_status' => 'ON_LEAVE']);

    expect($member->refresh()->current_status)->toBe('ON_LEAVE');
});
