<?php

namespace Database\Factories;

use App\Models\ServiceStatus;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ServiceStatus>
 */
class ServiceStatusFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'code' => strtoupper(fake()->unique()->lexify('STATUS_????')),
            'name' => fake()->words(2, true),
            'name_en' => fake()->words(2, true),
            'modules' => ServiceStatus::MODULES,
            'has_left' => false,
            'is_active' => true,
            'sort_order' => fake()->numberBetween(20, 100),
        ];
    }
}
