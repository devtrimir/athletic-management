<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Exports\MedalsReportWorkbookExport;
use App\Support\Reports\FilterSummary;
use App\Support\Reports\MedalsFilterSummary;
use App\Support\Reports\ReportColumn;
use App\Support\Reports\ReportSheet;
use App\Support\Reports\ReportTable;

/** The medals report for the print, the PDF and the Excel file. It has two sections: the tally and the details. */
class MedalsReportOutput
{
    /** The name of each section. */
    public const SECTIONS = ['tally' => 'Medal Tally', 'detail' => 'Medal Details'];

    public function __construct(
        private readonly MedalTallyReport $tally,
        private readonly MedalsDetailReport $detail,
        private readonly MedalsFilterSummary $filterSummary,
    ) {}

    /** @return array<string, list<array<string, mixed>>> The columns of each section, for the page. */
    public function pageColumns(): array
    {
        return array_map(
            fn (Report $report): array => array_map(fn (ReportColumn $column): array => $column->forPage(), $report->columns([])),
            ['tally' => $this->tally, 'detail' => $this->detail],
        );
    }

    /** @param  array<string, mixed>  $filters */
    public function table(string $section, int $orgId, array $filters): ReportTable
    {
        return ReportTable::build($section === 'tally' ? $this->tally : $this->detail, $orgId, $filters);
    }

    /**
     * The chosen columns of one section, or its default ones when none of them was chosen.
     *
     * @param  list<string>  $keys  Can also name columns of the other section.
     * @return list<ReportColumn>
     */
    public function chosenColumns(ReportTable $table, array $keys): array
    {
        return $table->chosenColumns(array_values(array_intersect($keys, array_column($table->columns, 'key'))));
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return list<string>
     */
    public function filterLines(int $orgId, array $filters): array
    {
        return $this->filterSummary->lines($orgId, $filters);
    }

    /**
     * The Excel file, with one sheet per section.
     *
     * @param  array<string, mixed>  $filters
     * @param  list<string>  $sections
     * @param  list<string>  $columnKeys
     */
    public function workbook(int $orgId, array $filters, array $sections, array $columnKeys): MedalsReportWorkbookExport
    {
        $infoLines = [...$this->filterLines($orgId, $filters), __('Printed').': '.FilterSummary::printedAt()];
        $sheets = [];

        foreach ($sections as $section) {
            $table = $this->table($section, $orgId, $filters);
            $sheets[] = ReportSheet::make($table, $this->chosenColumns($table, $columnKeys), __(self::SECTIONS[$section]), $infoLines);
        }

        return new MedalsReportWorkbookExport($sheets);
    }
}
