<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Concerns\HasReportFilters;
use App\Services\Reports\MedalsReportOutput;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

/** The Excel file of the open tab of the medals report. */
class MedalsExportController extends Controller
{
    use HasReportFilters;

    public function __invoke(Request $request, MedalsReportOutput $output): BinaryFileResponse
    {
        abort_unless($request->user()->can('reports.view'), 403);
        $request->validate($this->reportFilterRules());

        $section = $request->query('tab') === 'detail' ? 'detail' : 'tally';
        $workbook = $output->workbook(
            (int) $request->user()->organization_id,
            $this->resolvedFilters($request),
            [$section],
            $request->input('columns') ?? [],
        );

        return Excel::download($workbook, Str::slug(MedalsReportOutput::SECTIONS[$section]).'-'.now()->format('Y-m-d').'.xlsx');
    }
}
