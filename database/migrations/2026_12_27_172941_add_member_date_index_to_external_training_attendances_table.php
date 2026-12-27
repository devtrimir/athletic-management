<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** The page of an athlete reads the records of that athlete, the newest first. */
    public function up(): void
    {
        Schema::table('external_training_attendances', function (Blueprint $table): void {
            $table->index(['member_id', 'attendance_date'], 'eta_member_date_idx');
        });
    }

    public function down(): void
    {
        Schema::table('external_training_attendances', function (Blueprint $table): void {
            $table->dropIndex('eta_member_date_idx');
        });
    }
};
