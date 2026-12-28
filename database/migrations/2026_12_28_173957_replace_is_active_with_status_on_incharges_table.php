<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Team in-charges get the same statuses as coaches. The status replaces the active switch,
 * so that the two can never say different things.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('incharges', function (Blueprint $table): void {
            $table->string('status', 20)->default('ACTIVE');
            $table->index(['organization_id', 'status']);
        });

        DB::table('incharges')->where('is_active', false)->update(['status' => 'INACTIVE']);

        Schema::table('incharges', function (Blueprint $table): void {
            $table->dropIndex(['organization_id', 'is_active']);
            $table->dropColumn('is_active');
        });
    }

    public function down(): void
    {
        Schema::table('incharges', function (Blueprint $table): void {
            $table->boolean('is_active')->default(true);
            $table->index(['organization_id', 'is_active']);
        });

        DB::table('incharges')->where('status', '!=', 'ACTIVE')->update(['is_active' => false]);

        Schema::table('incharges', function (Blueprint $table): void {
            $table->dropIndex(['organization_id', 'status']);
            $table->dropColumn('status');
        });
    }
};
