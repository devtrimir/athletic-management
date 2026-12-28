<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Incharge;
use App\Models\InchargeStatusHistory;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<InchargeStatusHistory>
 */
class InchargeStatusHistoryFactory extends Factory
{
    protected $model = InchargeStatusHistory::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'incharge_id' => Incharge::factory(),
            'status' => fake()->randomElement(['ACTIVE', 'INACTIVE']),
            'effective_on' => fake()->date(),
            'reason' => fake()->optional()->sentence(),
            'recorded_by' => User::factory(),
        ];
    }
}
