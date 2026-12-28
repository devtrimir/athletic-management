<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Event;
use App\Models\EventRecord;
use App\Models\Organization;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<EventRecord>
 */
class EventRecordFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'organization_id' => Organization::factory(),
            'event_id' => Event::factory(),
            'previous_record' => '46.25 s',
            'previous_holder_member_id' => null,
            'previous_holder_name' => fake()->name(),
            'new_record' => '46.15 s',
            'remarks' => null,
        ];
    }
}
