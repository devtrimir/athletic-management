<?php

declare(strict_types=1);

namespace App\Http\Requests;

/**
 * A photo uploaded straight to a person. It has no tournament to describe it, so a tag is required.
 */
class StoreTaggedMediaRequest extends StoreMediaFileRequest
{
    /** Who may upload depends on the person, so the controllers check it. */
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
            ...parent::rules(),
            'tag' => ['required', 'string', 'max:50'],
        ];
    }
}
