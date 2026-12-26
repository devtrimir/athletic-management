<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Models\Member;
use Illuminate\Foundation\Http\FormRequest;

class DownloadMemberMediaRequest extends FormRequest
{
    /** Keeps the URL short enough for web servers and the ZIP quick to build. */
    public const MAX_FILES = 100;

    public function authorize(): bool
    {
        $member = $this->route('member');

        return $member instanceof Member && $this->user()->can('view', $member);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'ids' => ['required', 'array', 'max:'.self::MAX_FILES],
            'ids.*' => ['integer'],
        ];
    }
}
