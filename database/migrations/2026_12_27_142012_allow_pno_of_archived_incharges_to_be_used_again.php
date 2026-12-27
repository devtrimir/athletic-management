<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * The form allows the PNO of an archived team in-charge, but the index refused it with a
 * server error. Athletes and coaches already have an index that leaves archived records out.
 */
return new class extends Migration
{
    private const INDEX = 'incharges_organization_id_pno_unique';

    public function up(): void
    {
        // Some databases hold it as a constraint and others as a plain index.
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE incharges DROP CONSTRAINT IF EXISTS '.self::INDEX);
        }

        DB::statement('DROP INDEX IF EXISTS '.self::INDEX);
        DB::statement('CREATE UNIQUE INDEX '.self::INDEX.' ON incharges (organization_id, pno) WHERE deleted_at IS NULL');
    }

    public function down(): void
    {
        DB::statement('DROP INDEX IF EXISTS '.self::INDEX);

        Schema::table('incharges', fn (Blueprint $table) => $table->unique(['organization_id', 'pno'], self::INDEX));
    }
};
