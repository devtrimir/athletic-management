<?php

declare(strict_types=1);

namespace App\Http\Requests;

/**
 * A photo uploaded straight to a member. It has no tournament to describe it, so a tag is required.
 */
class StoreMemberMediaRequest extends StoreMediaFileRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            ...parent::rules(),
            'tag' => ['required', 'string', 'max:50'],
        ];
    }
}
