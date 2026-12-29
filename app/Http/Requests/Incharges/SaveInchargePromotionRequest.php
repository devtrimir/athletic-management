<?php

declare(strict_types=1);

namespace App\Http\Requests\Incharges;

use App\Models\Incharge;
use App\Models\InchargePromotion;
use App\Models\Rank;
use Closure;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Checks a new or changed promotion or cash reward. A record is one or the other, never both.
 */
class SaveInchargePromotionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->filled('to_rank') && ! $this->filled('from_rank')) {
            $this->merge(['from_rank' => $this->savedRank()]);
        }
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        return [
            'promotion_date' => ['nullable', 'required_with:to_rank', 'date'],
            'from_rank' => ['nullable', 'string', 'max:100'],
            'to_rank' => ['nullable', 'required_without:cash_reward_amount', 'prohibits:cash_reward_amount', 'string', 'max:100', $this->higherThanCurrentRank(...)],
            'cash_reward_amount' => ['nullable', 'numeric', 'min:0.01', 'max:9999999999.99'],
            'cash_reward_date' => ['nullable', 'required_with:cash_reward_amount', 'date'],
            'cash_reward_reference' => ['nullable', 'required_with:cash_reward_amount', 'string', 'max:100'],
            'cash_reward_remarks' => ['nullable', 'string'],
            'reason' => ['nullable', 'string'],
            'remarks' => ['nullable', 'string'],
            'document' => ['nullable', 'file', 'mimes:pdf,jpeg,jpg,png,webp', 'max:5120'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'promotion_date.required_with' => __('The promotion date is required.'),
            'to_rank.required_without' => __('Add a target rank or a cash reward amount.'),
            'cash_reward_date.required_with' => __('The cash reward date is required.'),
            'cash_reward_reference.required_with' => __('The cash reward reference is required.'),
        ];
    }

    /** Ranks missing from the rank list cannot be compared, so they are accepted. */
    private function higherThanCurrentRank(string $attribute, mixed $toRank, Closure $fail): void
    {
        $orders = Rank::query()
            ->whereIn('code', [$this->input('from_rank'), $toRank])
            ->pluck('rank_order', 'code');
        $fromOrder = $orders->get($this->input('from_rank'));
        $toOrder = $orders->get($toRank);

        if ($fromOrder !== null && $toOrder !== null && $toOrder <= $fromOrder) {
            $fail(__('The target rank must be higher than the current rank.'));
        }
    }

    private function savedRank(): ?string
    {
        /** @var Incharge $incharge */
        $incharge = $this->route('incharge');
        $promotion = $this->route('promotion');

        return $promotion instanceof InchargePromotion && $promotion->from_rank !== null
            ? $promotion->from_rank
            : $incharge->rank;
    }
}
