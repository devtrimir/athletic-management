<?php

declare(strict_types=1);

namespace App\Support\Reports;

use App\Services\Reports\Report;

/**
 * A report with its values as text and numbers. The page, the print and the
 * Excel file are all made from it, so they always agree.
 *
 * @phpstan-type Cells array<string, string|int|float|null>
 * @phpstan-type Row array{id: int, number: int, section: string|null, member_id: int|null, group: string|null, cells: Cells}
 */
final readonly class ReportTable
{
    /**
     * @param  list<ReportColumn>  $columns
     * @param  list<Row>  $rows
     * @param  Cells|null  $totals
     */
    private function __construct(
        public array $columns,
        public array $rows,
        public ?array $totals,
    ) {}

    /** @param  array<string, mixed>  $filters */
    public static function build(Report $report, int $orgId, array $filters): self
    {
        $columns = array_values(array_filter(
            $report->columns($filters),
            fn (ReportColumn $column): bool => $column->isAllowed(),
        ));
        $rows = [];
        $totals = null;
        $section = null;
        $number = 0;

        foreach ($report->run($orgId, $filters) as $row) {
            if ($row['is_total'] ?? false) {
                $totals = self::cells($columns, $row);

                continue;
            }

            // Each section, such as a team, has its own numbers.
            $number = ($row['section'] ?? null) === $section ? $number + 1 : 1;
            $section = $row['section'] ?? null;

            $rows[] = [
                'id' => count($rows) + 1,
                'number' => $number,
                'section' => $section,
                'member_id' => self::memberId($columns, $row),
                'group' => $row['group'] ?? null,
                'cells' => self::cells($columns, $row),
            ];
        }

        return new self($columns, $rows, $totals);
    }

    /** @return array{columns: list<array<string, mixed>>, rows: list<Row>, totals: Cells|null} */
    public function forPage(): array
    {
        return [
            'columns' => array_map(fn (ReportColumn $column): array => [
                'key' => $column->key,
                'label' => $column->label,
                'group' => $column->group,
                'required' => $column->required,
                'hiddenByDefault' => $column->hiddenByDefault,
                'type' => $column->type,
            ], $this->columns),
            'rows' => $this->rows,
            'totals' => $this->totals,
        ];
    }

    /**
     * The chosen columns in the order of the table, or the default ones when
     * none was chosen, for the print and the Excel file.
     *
     * @param  list<string>  $keys
     * @return list<ReportColumn>
     */
    public function chosenColumns(array $keys): array
    {
        $isChosen = fn (ReportColumn $column): bool => $keys === []
            ? ! $column->hiddenByDefault
            : $column->required || in_array($column->key, $keys, true);

        return array_values(array_filter(
            $this->columns,
            fn (ReportColumn $column): bool => ! $column->isOnlyForPage() && $isChosen($column),
        ));
    }

    /**
     * @param  list<ReportColumn>  $columns
     * @param  array<string, mixed>  $row
     * @return Cells
     */
    private static function cells(array $columns, array $row): array
    {
        $cells = [];

        foreach ($columns as $column) {
            $cells[$column->key] = $column->value($row);
        }

        return $cells;
    }

    /**
     * @param  list<ReportColumn>  $columns
     * @param  array<string, mixed>  $row
     */
    private static function memberId(array $columns, array $row): ?int
    {
        foreach ($columns as $column) {
            if ($column->type === ReportColumn::PROFILE) {
                $id = data_get($row, $column->memberIdPath);

                return $id === null ? null : (int) $id;
            }
        }

        return null;
    }
}
