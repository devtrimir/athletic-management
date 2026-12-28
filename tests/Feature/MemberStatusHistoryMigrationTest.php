<?php

declare(strict_types=1);

use App\Models\MemberStatusHistory;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

test('member_status_history table is created by migration', function () {
    expect(Schema::hasTable('member_status_history'))->toBeTrue();
});

test('member_status_history table has all required columns', function () {
    $columns = ['id', 'member_id', 'status', 'effective_on', 'reason', 'recorded_by', 'created_at', 'updated_at'];

    foreach ($columns as $column) {
        expect(Schema::hasColumn('member_status_history', $column))
            ->toBeTrue("Missing column: {$column}");
    }
});

test('member_status_history status holds any status that is added in Settings', function () {
    $history = MemberStatusHistory::factory()->create();

    DB::table('member_status_history')->where('id', $history->id)->update(['status' => 'ON_LEAVE']);

    expect($history->refresh()->status)->toBe('ON_LEAVE');
});
