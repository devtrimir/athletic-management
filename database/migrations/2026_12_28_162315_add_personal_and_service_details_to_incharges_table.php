<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Gives team in-charges the personal and service details that athletes and coaches have.
 * All are optional, as the in-charges saved before do not have them.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('incharges', function (Blueprint $table): void {
            $table->string('father_name')->nullable();
            $table->string('gender', 1)->nullable();
            $table->date('date_of_birth')->nullable();
            $table->string('blood_group', 3)->nullable();
            $table->text('address')->nullable();
            $table->foreignId('home_district_id')->nullable()->constrained('districts')->nullOnDelete();
            $table->string('other_home_district')->nullable();
            $table->foreignId('unit_id')->nullable()->constrained('units')->nullOnDelete();
            $table->foreignId('district_id')->nullable()->constrained('districts')->nullOnDelete();
            $table->date('joining_date')->nullable();
            $table->string('initial_rank', 100)->nullable();
            $table->date('promotion_date')->nullable();
        });

        $this->restorePnoIndexOnSqlite();
    }

    public function down(): void
    {
        Schema::table('incharges', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('home_district_id');
            $table->dropConstrainedForeignId('unit_id');
            $table->dropConstrainedForeignId('district_id');
            $table->dropColumn([
                'father_name',
                'gender',
                'date_of_birth',
                'blood_group',
                'address',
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
     * without its condition, so the PNO of an archived in-charge could not be used again.
     */
    private function restorePnoIndexOnSqlite(): void
    {
        if (DB::getDriverName() !== 'sqlite') {
            return;
        }

        DB::statement('DROP INDEX IF EXISTS incharges_organization_id_pno_unique');
        DB::statement('CREATE UNIQUE INDEX incharges_organization_id_pno_unique ON incharges (organization_id, pno) WHERE deleted_at IS NULL');
    }
};
