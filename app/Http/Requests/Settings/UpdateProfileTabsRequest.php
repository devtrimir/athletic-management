<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use App\Support\ProfileTabs;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProfileTabsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            // An empty list shows all tabs.
            'hidden_profile_tabs' => ['present', 'array'],
            'hidden_profile_tabs.*' => ['string', 'distinct', Rule::in(ProfileTabs::names())],
        ];
    }
}
