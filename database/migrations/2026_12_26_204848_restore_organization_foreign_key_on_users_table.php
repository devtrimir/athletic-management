<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * The link to organizations was lost when the user migrations were merged into one file.
     * Databases created before that still have it.
     */
    public function up(): void
    {
        $linkedColumns = array_merge(...array_column(Schema::getForeignKeys('users'), 'columns'));

        if (in_array('organization_id', $linkedColumns, true)) {
            return;
        }

        Schema::table('users', function (Blueprint $table): void {
            $table->foreign('organization_id')->references('id')->on('organizations')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropForeign(['organization_id']);
        });
    }
};
