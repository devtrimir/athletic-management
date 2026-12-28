<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const ALL = ['members', 'coaches', 'incharges'];

    private const STAFF = ['coaches', 'incharges'];

    /**
     * The statuses that were fixed lists in the code before this table, each for the
     * modules that had it. Added here so that existing records keep their status.
     *
     * @var list<array{code: string, name: string, name_en: string, modules: list<string>, has_left: bool}>
     */
    private const DEFAULT_STATUSES = [
        ['code' => 'ACTIVE', 'name' => 'सक्रिय', 'name_en' => 'Active', 'modules' => self::ALL, 'has_left' => false],
        ['code' => 'INACTIVE', 'name' => 'निष्क्रिय', 'name_en' => 'Inactive', 'modules' => self::ALL, 'has_left' => false],
        ['code' => 'TRANSFERRED', 'name' => 'स्थानांतरित', 'name_en' => 'Transferred', 'modules' => self::STAFF, 'has_left' => false],
        ['code' => 'SUSPENDED', 'name' => 'निलंबित', 'name_en' => 'Suspended', 'modules' => self::STAFF, 'has_left' => false],
        ['code' => 'RETIRED', 'name' => 'सेवानिवृत्त', 'name_en' => 'Retired', 'modules' => self::ALL, 'has_left' => true],
        ['code' => 'RESIGNED', 'name' => 'त्याग-पत्र', 'name_en' => 'Resigned', 'modules' => self::ALL, 'has_left' => true],
        ['code' => 'DISMISSED', 'name' => 'बर्खास्त', 'name_en' => 'Dismissed', 'modules' => self::ALL, 'has_left' => true],
        ['code' => 'DECEASED', 'name' => 'दिवंगत', 'name_en' => 'Deceased', 'modules' => self::ALL, 'has_left' => true],
        ['code' => 'DOPING_DISQUALIFIED', 'name' => 'डोपिंग के कारण अयोग्य', 'name_en' => 'Disqualified for doping', 'modules' => ['members'], 'has_left' => true],
    ];

    public function up(): void
    {
        Schema::create('service_statuses', function (Blueprint $table): void {
            $table->id();
            $table->string('code', 20)->unique()->comment('Stored in the records of people, so it never changes');
            $table->string('name');
            $table->string('name_en')->nullable();
            $table->json('modules')->comment('Where the status is offered: members, coaches, incharges');
            $table->boolean('has_left')->default(false)->comment('The person is no longer in service');
            $table->boolean('is_active')->default(true);
            $table->smallInteger('sort_order')->default(0);
            $table->timestamps();
        });

        $now = now();

        foreach (self::DEFAULT_STATUSES as $index => $status) {
            DB::table('service_statuses')->insert([
                ...$status,
                'modules' => json_encode($status['modules']),
                'sort_order' => $index + 1,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('service_statuses');
    }
};
