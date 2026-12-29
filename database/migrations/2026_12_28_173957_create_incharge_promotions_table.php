<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('incharge_promotions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('incharge_id')->constrained('incharges')->cascadeOnDelete();
            $table->string('record_type', 20);
            $table->date('promotion_date')->nullable();
            $table->string('from_rank', 100)->nullable();
            $table->string('to_rank', 100)->nullable();
            $table->decimal('cash_reward_amount', 12, 2)->nullable();
            $table->date('cash_reward_date')->nullable();
            $table->string('cash_reward_reference', 100)->nullable();
            $table->text('cash_reward_remarks')->nullable();
            $table->text('reason')->nullable();
            $table->text('remarks')->nullable();
            $table->string('document_path')->nullable();
            $table->string('document_original_name')->nullable();
            $table->string('document_mime_type')->nullable();
            $table->unsignedBigInteger('document_size_bytes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['incharge_id', 'promotion_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('incharge_promotions');
    }
};
