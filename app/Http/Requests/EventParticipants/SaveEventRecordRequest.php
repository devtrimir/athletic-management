<?php

declare(strict_types=1);

namespace App\Http\Requests\EventParticipants;

use App\Models\Participation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class SaveEventRecordRequest extends FormRequest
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
        $orgId = (int) $this->user()->organization_id;

        return [
            'is_first_record' => ['required', 'boolean'],
            // A first record has nothing before it, so what was typed there is left out.
            'previous_record' => ['exclude_if:is_first_record,true', 'required', 'string', 'max:50'],
            'previous_holder_member_id' => ['exclude_if:is_first_record,true', 'nullable', 'integer', Rule::exists('members', 'id')->where('organization_id', $orgId)],
            'previous_holder_name' => ['exclude_if:is_first_record,true', 'nullable', 'string', 'max:255'],
            'new_record' => ['required', 'string', 'max:50'],
            'remarks' => ['nullable', 'string', 'max:500'],
        ];
    }

    /** @return array<int, callable> */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $participation = $this->route('participation');

                if ($participation instanceof Participation && $participation->achievement === null) {
                    $validator->errors()->add('new_record', __('Only a result with a medal can have a record.'));
                }
            },
        ];
    }
}
