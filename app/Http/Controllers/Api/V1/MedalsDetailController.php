<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReportFilterRequest;
use App\Services\Reports\MedalsDetailReport;
use Illuminate\Http\JsonResponse;

class MedalsDetailController extends Controller
{
    /** High enough for every medal of one tournament, which the dialogs of the report load at once. */
    private const int MAX_PER_PAGE = 1000;

    public function __construct(private readonly MedalsDetailReport $report) {}

    public function __invoke(ReportFilterRequest $request): JsonResponse
    {
        $orgId = (int) $request->user()->organization_id;
        $filters = $request->filters();
        $perPage = min($request->integer('per_page', 25), self::MAX_PER_PAGE);

        $paginator = $this->report->paginate($orgId, $filters, $perPage);
        $medalCounts = $this->report->countByType($orgId, $filters);

        $data = $paginator->toArray();
        $data['medal_counts'] = $medalCounts;
        $data['medal_total'] = array_sum($medalCounts);

        return response()->json($data);
    }
}
