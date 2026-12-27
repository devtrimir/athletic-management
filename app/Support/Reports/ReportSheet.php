<?php

declare(strict_types=1);

namespace App\Support\Reports;

use App\Exports\ReportExport;
use App\Support\Organisation;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;

/**
 * The Excel sheet of a report: the organisation, the name of the report and
 * its filters, then the table with a heading per section and a total.
 */
class ReportSheet
{
    private const BOLD = ['font' => ['bold' => true]];

    /** Fixed, because the headings of the sections start in this column and would make it as wide as they are. */
    private const SERIAL_COLUMN_WIDTH = 8;

    /**
     * @param  list<ReportColumn>  $columns
     * @param  list<string>  $infoLines
     */
    public static function make(ReportTable $table, array $columns, string $title, array $infoLines): ReportExport
    {
        $headerRows = [[Organisation::name()], [$title], [implode('  |  ', $infoLines)]];
        // The headings of the columns come below the header rows.
        $firstRow = count($headerRows) + 2;
        $rowStyles = [2 => self::BOLD];
        $rows = [];
        $section = null;

        foreach ($table->rows as $row) {
            if ($row['section'] !== $section) {
                $section = $row['section'];
                // Not merged: the text runs on over the empty cells, and thousands of merged rows take minutes to save.
                $rowStyles[$firstRow + count($rows)] = self::BOLD;
                $rows[] = [$section];
            }

            $rows[] = [$row['number'], ...self::values($columns, $row['cells'])];
        }

        if ($table->totals !== null) {
            $rowStyles[$firstRow + count($rows)] = self::BOLD;
            $rows[] = ['', ...self::values($columns, $table->totals)];
        }

        $lastColumn = Coordinate::stringFromColumnIndex(count($columns) + 1);

        return new ReportExport(
            collect($rows),
            [__('S. No.'), ...array_column($columns, 'label')],
            $title,
            $headerRows,
            array_map(fn (int $row): string => "A{$row}:{$lastColumn}{$row}", range(1, count($headerRows))),
            columnWidths: ['A' => self::SERIAL_COLUMN_WIDTH],
            rowStyles: $rowStyles,
        );
    }

    /**
     * @param  list<ReportColumn>  $columns
     * @param  array<string, string|int|float|null>  $cells
     * @return list<string|int|float|null>
     */
    private static function values(array $columns, array $cells): array
    {
        return array_map(fn (ReportColumn $column): string|int|float|null => $cells[$column->key], $columns);
    }
}
