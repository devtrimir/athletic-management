<?php

declare(strict_types=1);

namespace App\Http\Requests\Incharges;

use App\Models\Incharge;
use App\Rules\UniquePnoAcrossPeople;

class UpdateInchargeRequest extends StoreInchargeRequest
{
    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        /** @var Incharge $incharge */
        $incharge = $this->route('incharge');
        $orgId = (int) $this->user()->organization_id;

        return [
            ...parent::rules(),
            'pno' => [
                'required',
                'string',
                'max:20',
                new UniquePnoAcrossPeople($orgId, 'incharges', (int) $incharge->id),
            ],
        ];
    }
}
