<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Member;
use App\Support\Members\MemberMediaLibrary;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

/**
 * The photos of a member for the Media tab, filtered.
 *
 * GET /api/v1/members/{member}/media?filter[tournament_id|sport_id|session_id|medal_type|tag]=
 */
class MemberMediaController extends Controller
{
    public function __invoke(Request $request, Member $member, MemberMediaLibrary $library): JsonResponse
    {
        Gate::authorize('view', $member);

        $filters = $request->validate([
            'filter' => ['nullable', 'array:tournament_id,sport_id,session_id,medal_type,tag'],
            'filter.*' => ['nullable', 'string'],
        ])['filter'] ?? [];

        return response()->json($library->forMember($member, $filters));
    }
}
