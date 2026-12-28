<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/** The client calls this status "Dope positive". People who have it, or had it before, keep it under the new code. */
return new class extends Migration
{
    private const OLD = ['code' => 'DOPING_DISQUALIFIED', 'name' => 'डोपिंग के कारण अयोग्य', 'name_en' => 'Disqualified for doping'];

    private const NEW = ['code' => 'DOPE_POSITIVE', 'name' => 'डोप पॉजिटिव', 'name_en' => 'Dope positive'];

    /** Table => the column that holds the code of a status. */
    private const COLUMNS = [
        'members' => 'current_status',
        'member_status_history' => 'status',
        'coaches' => 'coach_status',
        'coach_status_histories' => 'status',
        'incharges' => 'status',
        'incharge_status_histories' => 'status',
    ];

    public function up(): void
    {
        $this->rename(self::OLD, self::NEW);
    }

    public function down(): void
    {
        $this->rename(self::NEW, self::OLD);
    }

    /**
     * @param  array{code: string, name: string, name_en: string}  $from
     * @param  array{code: string, name: string, name_en: string}  $to
     */
    private function rename(array $from, array $to): void
    {
        DB::table('service_statuses')->where('code', $from['code'])->update($to);

        foreach (self::COLUMNS as $table => $column) {
            DB::table($table)->where($column, $from['code'])->update([$column => $to['code']]);
        }
    }
};
