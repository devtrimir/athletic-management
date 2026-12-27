<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReportFilterRequest;
use App\Models\Rank;
use App\Models\User;
use App\Services\Reports\AchievementHistoryReport;
use Illuminate\Http\JsonResponse;

class AchievementHistoryController extends Controller
{
    public function __construct(private readonly AchievementHistoryReport $report) {}

    public function __invoke(ReportFilterRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $filters = $request->filters();
        $achievements = $this->report->paginate($user->organization_id, $filters, $this->perPage($request));

        return response()->json([
            ...$achievements->toArray(),
            'filters' => $filters,
            'ranks' => Rank::active()->ordered()->get([
                'code', 'name', 'short_name', 'rank_order',
            ]),
        ]);
    }
}
