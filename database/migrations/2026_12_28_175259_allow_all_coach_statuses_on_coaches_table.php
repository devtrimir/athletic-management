<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The statuses transferred, resigned, dismissed, deceased and suspended were added for MySQL only,
 * so PostgreSQL still refused them. SQLite does not check the column.
 */
return new class extends Migration
{
    public function up(): void
    {
        $this->allowStatuses("'ACTIVE', 'INACTIVE', 'TRANSFERRED', 'RETIRED', 'RESIGNED', 'DISMISSED', 'DECEASED', 'SUSPENDED'");
    }

    /** Coaches with a status that is no longer allowed become inactive; the status history keeps the real one. */
    public function down(): void
    {
        if (DB::getDriverName() !== 'pgsql') {
            return;
        }

        DB::table('coaches')
            ->whereNotIn('coach_status', ['ACTIVE', 'INACTIVE', 'RETIRED'])
            ->update(['coach_status' => 'INACTIVE']);

        $this->allowStatuses("'ACTIVE', 'INACTIVE', 'RETIRED'");
    }

    private function allowStatuses(string $statuses): void
    {
        if (DB::getDriverName() !== 'pgsql') {
            return;
        }

        DB::statement('ALTER TABLE coaches DROP CONSTRAINT IF EXISTS coaches_coach_status_check');
        DB::statement("ALTER TABLE coaches ADD CONSTRAINT coaches_coach_status_check CHECK (coach_status IN ({$statuses}))");
    }
};
