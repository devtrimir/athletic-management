<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Incharge;
use App\Support\MediaLibrary;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

/**
 * The photos of a team prabhari for the Media tab, filtered.
 *
 * GET /api/v1/incharges/{incharge}/media?filter[tag]=
 */
class InchargeMediaController extends Controller
{
    public function __invoke(Request $request, Incharge $incharge, MediaLibrary $library): JsonResponse
    {
        Gate::authorize('view', $incharge);

        $filters = $request->validate([
            'filter' => ['nullable', 'array:tag'],
            'filter.tag' => ['nullable', 'string'],
        ])['filter'] ?? [];

        return response()->json($library->forPerson($incharge, $filters));
    }
}
