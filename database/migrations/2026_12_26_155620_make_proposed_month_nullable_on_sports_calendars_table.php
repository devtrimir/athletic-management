<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * An entry needs only one of its two months, so this one may be empty too.
     */
    public function up(): void
    {
        Schema::table('sports_calendars', function (Blueprint $table): void {
            $table->text('proposed_month')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::table('sports_calendars')->whereNull('proposed_month')->update(['proposed_month' => '']);

        Schema::table('sports_calendars', function (Blueprint $table): void {
            $table->text('proposed_month')->nullable(false)->change();
        });
    }
};
