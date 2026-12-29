<?php

namespace App\Console\Commands;

use App\Models\ServiceStatus;
use App\Support\ServiceStatusUsage;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

#[Signature('statuses:sync')]
#[Description('Add the statuses that people have but Settings does not, and show how many people have each status')]
class StatusesSync extends Command
{
    /**
     * Safe to run on every deploy. It never changes a person or an existing status, and a
     * status that was deleted in Settings does not come back, because nobody has it.
     */
    public function handle(): int
    {
        $missing = array_diff_key(ServiceStatusUsage::modulesByCode(), ServiceStatus::pluck('id', 'code')->all());

        foreach ($missing as $code => $modules) {
            $this->addStatus((string) $code, $modules);
        }

        if ($missing !== []) {
            $this->warn('Check the names of the added statuses in Settings, and whether these people left the service.');
        }

        $this->showPeople();

        return self::SUCCESS;
    }

    /** @param  list<string>  $modules */
    private function addStatus(string $code, array $modules): void
    {
        $name = Str::headline(Str::lower($code));

        ServiceStatus::create([
            'code' => $code,
            'name' => $name,
            'name_en' => $name,
            'modules' => $modules,
            'sort_order' => ServiceStatus::max('sort_order') + 1,
        ]);

        $this->info("Added the status {$code}.");
    }

    private function showPeople(): void
    {
        $people = ServiceStatusUsage::people();
        $rows = ServiceStatus::ordered()->get()->map(fn (ServiceStatus $status): array => [
            $status->code,
            $status->name,
            $status->is_active ? 'yes' : 'no',
            ...array_map(fn (string $module): int => $people[$status->code][$module] ?? 0, ServiceStatus::MODULES),
        ]);

        $this->table(['Code', 'Name', 'Offered', 'Athletes', 'Coaches', 'Team in-charges'], $rows->all());
    }
}
