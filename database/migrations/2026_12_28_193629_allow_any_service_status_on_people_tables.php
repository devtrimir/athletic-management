<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * The database allowed only a fixed list of statuses. They are managed in Settings now
 * (`service_statuses`), and the forms check them against that table.
 */
return new class extends Migration
{
    private const MEMBER_STATUSES = "'ACTIVE', 'INACTIVE', 'RESIGNED', 'DISMISSED', 'DECEASED', 'RETIRED', 'DOPING_DISQUALIFIED'";

    private const COACH_STATUSES = "'ACTIVE', 'INACTIVE', 'TRANSFERRED', 'RETIRED', 'RESIGNED', 'DISMISSED', 'DECEASED', 'SUSPENDED'";

    /** Table => its status column and the statuses that were allowed. */
    private const COLUMNS = [
        'members' => ['current_status', self::MEMBER_STATUSES],
        'member_status_history' => ['status', self::MEMBER_STATUSES],
        'coaches' => ['coach_status', self::COACH_STATUSES],
        'coach_status_histories' => ['status', self::COACH_STATUSES],
    ];

    public function up(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            foreach (self::COLUMNS as $table => [$column]) {
                DB::statement("ALTER TABLE {$table} DROP CONSTRAINT IF EXISTS {$table}_{$column}_check");
            }

            return;
        }

        $this->dropChecksOnSqlite();
    }

    /** NOT VALID keeps the records that already have a new status, and checks only later changes. */
    public function down(): void
    {
        if (DB::getDriverName() !== 'pgsql') {
            return;
        }

        foreach (self::COLUMNS as $table => [$column, $statuses]) {
            DB::statement("ALTER TABLE {$table} ADD CONSTRAINT {$table}_{$column}_check CHECK ({$column} IN ({$statuses})) NOT VALID");
        }
    }

    /**
     * SQLite, which only the tests use, has to build the tables again. That loses the
     * condition of the unique PNO, so its index is made again. The check of `coaches` is already gone.
     */
    private function dropChecksOnSqlite(): void
    {
        Schema::table('members', fn (Blueprint $table) => $table->string('current_status')->default('ACTIVE')->change());
        Schema::table('member_status_history', fn (Blueprint $table) => $table->string('status')->change());
        Schema::table('coach_status_histories', fn (Blueprint $table) => $table->string('status')->change());

        DB::statement('DROP INDEX IF EXISTS members_organization_id_pno_unique');
        DB::statement('CREATE UNIQUE INDEX members_organization_id_pno_unique ON members (organization_id, pno) WHERE deleted_at IS NULL');
    }
};
