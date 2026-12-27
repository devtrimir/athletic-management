<?php

declare(strict_types=1);

namespace App\Rules;

use App\Models\Achievement;
use App\Models\Member;
use App\Models\Participation;
use Illuminate\Validation\Validator;

/**
 * Checks that the chosen events belong to the athlete.
 */
class MemberPromotionEvidences
{
    public function __construct(private readonly Member $member) {}

    public function __invoke(Validator $validator): void
    {
        /** @var list<array{type: string, id: int|string}> $evidences */
        $evidences = $validator->getData()['evidences'] ?? [];

        if ($evidences === [] || $validator->errors()->isNotEmpty()) {
            return;
        }

        $allowedIds = [
            'achievement' => Achievement::forMember($this->member)->pluck('id'),
            'participation' => Participation::forMember($this->member)->pluck('id'),
        ];

        // A form with a file sends the ids as text, so they are compared as numbers.
        $isAllowed = collect($evidences)->every(
            fn (array $evidence): bool => $allowedIds[$evidence['type']]->containsStrict((int) $evidence['id']),
        );

        if (! $isAllowed) {
            $validator->errors()->add('evidences', __('Invalid promotion evidence.'));
        }
    }
}
