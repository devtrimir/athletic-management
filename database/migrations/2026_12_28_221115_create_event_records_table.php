<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** PostgreSQL does not index foreign keys by itself, so each one that is searched by has an index here. */
    public function up(): void
    {
        Schema::create('event_records', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('organization_id')->index()->constrained()->cascadeOnDelete();
            $table->foreignId('event_id')->index()->constrained()->cascadeOnDelete();
            // Empty means that this is the first record of the event.
            $table->string('previous_record', 50)->nullable();
            $table->foreignId('previous_holder_member_id')->nullable()->index()->constrained('members')->nullOnDelete();
            $table->string('previous_holder_name')->nullable();
            $table->string('new_record', 50);
            $table->text('remarks')->nullable();
            $table->timestamps();
        });

        Schema::table('participations', function (Blueprint $table): void {
            $table->foreignId('event_record_id')->nullable()->index()->constrained()->nullOnDelete();
            $table->index('member_id');
        });

        Schema::table('achievements', function (Blueprint $table): void {
            $table->index('participation_id');
        });

        Schema::table('events', function (Blueprint $table): void {
            $table->index('tournament_id');
        });
    }

    public function down(): void
    {
        Schema::table('events', function (Blueprint $table): void {
            $table->dropIndex(['tournament_id']);
        });

        Schema::table('achievements', function (Blueprint $table): void {
            $table->dropIndex(['participation_id']);
        });

        Schema::table('participations', function (Blueprint $table): void {
            $table->dropIndex(['member_id']);
            $table->dropForeign(['event_record_id']);
            $table->dropIndex(['event_record_id']);
            $table->dropColumn('event_record_id');
        });

        Schema::dropIfExists('event_records');
    }
};
