<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Coach;
use App\Support\MediaLibrary;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

/**
 * The photos of a coach for the Media tab, filtered.
 *
 * GET /api/v1/coaches/{coach}/media?filter[tag]=
 */
class CoachMediaController extends Controller
{
    public function __invoke(Request $request, Coach $coach, MediaLibrary $library): JsonResponse
    {
        Gate::authorize('view', $coach);

        $filters = $request->validate([
            'filter' => ['nullable', 'array:tag'],
            'filter.tag' => ['nullable', 'string'],
        ])['filter'] ?? [];

        return response()->json($library->forPerson($coach, $filters));
    }
}
