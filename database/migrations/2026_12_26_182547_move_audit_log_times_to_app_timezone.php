<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /** Tables whose creation time shows in which time zone the matching audit entry was stored. */
    private const array TABLES = [
        'Member' => 'members',
        'Coach' => 'coaches',
        'Team' => 'teams',
        'Participation' => 'participations',
        'Achievement' => 'achievements',
    ];

    private const int UTC_OFFSET_MINUTES = 330;

    /**
     * The database used to fill in audit_logs.at in its own time zone, so a server in
     * UTC stored times that are 5:30 hours early. The app now sets the time itself, in
     * India time. This moves the older entries, and leaves a database alone that was
     * already in India time.
     */
    public function up(): void
    {
        $zones = $this->zonesOfCreatedEntries();
        $lastUtcId = array_key_last(array_filter($zones, fn (string $zone): bool => $zone === 'utc'));

        if ($lastUtcId === null) {
            return;
        }

        // Entries without proof, such as updates, belong to the side of the switch they are on.
        $firstLocalId = array_find_key(
            $zones,
            fn (string $zone, int $id): bool => $zone === 'local' && $id > $lastUtcId,
        );

        DB::table('audit_logs')
            ->when($firstLocalId !== null, fn ($query) => $query->where('id', '<', $firstLocalId))
            ->update(['at' => DB::raw($this->shiftedTime())]);
    }

    public function down(): void
    {
        // Which entries were moved is not recorded, so this cannot be undone.
    }

    /**
     * @return array<int, string> "utc" or "local" by entry id, in the order of the ids.
     */
    private function zonesOfCreatedEntries(): array
    {
        $zones = [];

        foreach (self::TABLES as $entity => $table) {
            $entries = DB::table('audit_logs as l')
                ->join("{$table} as r", 'r.id', '=', 'l.entity_id')
                ->where('l.entity', $entity)
                ->where('l.action', 'created')
                ->whereNotNull('r.created_at')
                ->select(['l.id', 'l.at', 'r.created_at'])
                ->cursor();

            foreach ($entries as $entry) {
                $minutesEarly = Carbon::parse($entry->at)->diffInMinutes(Carbon::parse($entry->created_at));

                // An entry is written within moments of its record; other gaps prove nothing.
                if (abs($minutesEarly - self::UTC_OFFSET_MINUTES) < 2) {
                    $zones[$entry->id] = 'utc';
                } elseif (abs($minutesEarly) < 2) {
                    $zones[$entry->id] = 'local';
                }
            }
        }

        ksort($zones);

        return $zones;
    }

    private function shiftedTime(): string
    {
        $minutes = self::UTC_OFFSET_MINUTES;

        return match (DB::getDriverName()) {
            'pgsql' => "at + interval '{$minutes} minutes'",
            'sqlite' => "datetime(at, '+{$minutes} minutes')",
            default => "DATE_ADD(at, INTERVAL {$minutes} MINUTE)",
        };
    }
};
