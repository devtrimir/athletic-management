<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Incharge;
use App\Models\InchargePromotion;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<InchargePromotion>
 */
class InchargePromotionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            // Before the organisation, which is read from the in-charge.
            'incharge_id' => Incharge::factory(),
            'organization_id' => fn (array $attributes): int => Incharge::withoutGlobalScopes()->find($attributes['incharge_id'])->organization_id,
            'promotion_date' => fake()->date(),
            'from_rank' => 'CONSTABLE',
            'to_rank' => 'HEAD_CONSTABLE',
            'reason' => fake()->sentence(),
            'remarks' => fake()->optional()->sentence(),
        ];
    }
}
