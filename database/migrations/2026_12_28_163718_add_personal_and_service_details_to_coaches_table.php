<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Gives coaches the personal and service details that athletes and team in-charges have.
 * All are optional, as the coaches saved before do not have them.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('coaches', function (Blueprint $table): void {
            $table->string('father_name')->nullable();
            $table->foreignId('home_district_id')->nullable()->constrained('districts')->nullOnDelete();
            $table->string('other_home_district')->nullable();
            $table->date('joining_date')->nullable();
            $table->string('initial_rank', 100)->nullable();
            $table->date('promotion_date')->nullable();
        });

        $this->restorePnoIndexOnSqlite();
    }

    public function down(): void
    {
        Schema::table('coaches', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('home_district_id');
            $table->dropColumn([
                'father_name',
                'other_home_district',
                'joining_date',
                'initial_rank',
                'promotion_date',
            ]);
        });

        $this->restorePnoIndexOnSqlite();
    }

    /**
     * SQLite builds the table again for a foreign key, and Laravel then creates the PNO index
     * without its condition, so the PNO of an archived coach could not be used again.
     */
    private function restorePnoIndexOnSqlite(): void
    {
        if (DB::getDriverName() !== 'sqlite') {
            return;
        }

        DB::statement('DROP INDEX IF EXISTS coaches_organization_id_pno_unique');
        DB::statement('CREATE UNIQUE INDEX coaches_organization_id_pno_unique ON coaches (organization_id, pno) WHERE deleted_at IS NULL');
    }
};
