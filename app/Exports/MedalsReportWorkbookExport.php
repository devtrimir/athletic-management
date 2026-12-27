<?php

declare(strict_types=1);

namespace App\Exports;

use Maatwebsite\Excel\Concerns\WithMultipleSheets;

class MedalsReportWorkbookExport implements WithMultipleSheets
{
    /** @param array<int, ReportExport> $sheets */
    public function __construct(private readonly array $sheets) {}

    /** @return array<int, ReportExport> */
    public function sheets(): array
    {
        return $this->sheets;
    }
}
