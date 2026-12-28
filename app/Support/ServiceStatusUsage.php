<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Support\Facades\DB;

/** Tells which statuses the records of athletes, coaches and team in-charges have. */
class ServiceStatusUsage
{
    /** Module => the column with the status its people have now. The module is the table. */
    private const CURRENT = [
        'members' => 'current_status',
        'coaches' => 'coach_status',
        'incharges' => 'status',
    ];

    /** Module => the table with the statuses its people had before. */
    private const HISTORY = [
        'members' => 'member_status_history',
        'coaches' => 'coach_status_histories',
        'incharges' => 'incharge_status_histories',
    ];

    /** @return array<string, array<string, int>> Code => module => number of people, without the archived ones. */
    public static function people(): array
    {
        $people = [];

        foreach (self::CURRENT as $module => $column) {
            $counts = DB::table($module)
                ->whereNull('deleted_at')
                ->whereNotNull($column)
                ->groupBy($column)
                ->selectRaw("{$column} as code, count(*) as people")
                ->pluck('people', 'code');

            foreach ($counts as $code => $count) {
                $people[$code][$module] = (int) $count;
            }
        }

        return $people;
    }

    /** @return array<string, list<string>> Code => the modules that have it, also in archived records and in the history. */
    public static function modulesByCode(): array
    {
        $modules = [];

        foreach (self::CURRENT as $module => $column) {
            $codes = DB::table($module)->whereNotNull($column)->distinct()->pluck($column)
                ->merge(DB::table(self::HISTORY[$module])->whereNotNull('status')->distinct()->pluck('status'))
                ->unique();

            foreach ($codes as $code) {
                $modules[$code][] = $module;
            }
        }

        return $modules;
    }
}
