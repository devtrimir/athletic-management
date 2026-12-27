<?php

declare(strict_types=1);

namespace App\Http\Requests\Teams;

use App\Models\TeamMember;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTeamMemberRequest extends FormRequest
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
        $teamMember = $this->route('teamMember');
        $hasLeft = $teamMember instanceof TeamMember && $teamMember->left_on !== null;

        return [
            'role' => ['required', 'string', Rule::in(['PLAYER', 'CAPTAIN', 'RESERVE'])],
            'joined_on' => ['nullable', 'date'],
            // Leaving and coming back also change the status of the player and the team,
            // so only "Remove" and "Add member" do that. Here the date is only corrected.
            'left_on' => $hasLeft ? ['required', 'date', 'after_or_equal:joined_on'] : ['prohibited'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'left_on.prohibited' => __('Use "Remove" to take a player out of the team.'),
            'left_on.after_or_equal' => __('Left on must be on or after joined on.'),
        ];
    }
}
