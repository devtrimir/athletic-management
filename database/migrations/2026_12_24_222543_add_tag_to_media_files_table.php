<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Photos uploaded straight to a member have no tournament, so the uploader names them with a tag.
     */
    public function up(): void
    {
        Schema::table('media_files', function (Blueprint $table): void {
            $table->string('tag', 50)->nullable()->after('caption');
        });
    }

    public function down(): void
    {
        Schema::table('media_files', function (Blueprint $table): void {
            $table->dropColumn('tag');
        });
    }
};
