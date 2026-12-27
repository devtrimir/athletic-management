<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\Reports\ReportColumn;
use Illuminate\Support\Collection;

/** A report that is shown as a table on the page, in the print and in the Excel file. */
interface Report
{
    /**
     * The records of the report. A row with `is_total` is the total of the others.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, covariant array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection;

    /**
     * The columns in the order of the table.
     *
     * @param  array<string, mixed>  $filters
     * @return list<ReportColumn>
     */
    public function columns(array $filters): array;
}
