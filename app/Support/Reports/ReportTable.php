<?php

declare(strict_types=1);

namespace App\Support\Reports;

use App\Services\Reports\Report;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Arr;

/**
 * A report with its values as text and numbers. The page, the print and the
 * Excel file are all made from it, so they always agree.
 *
 * @phpstan-type Cells array<string, string|int|float|null>
 * @phpstan-type Spans array<string, int>
 * @phpstan-type Row array{id: int, number: int, section: string|null, member_id: int|null, role: string|null, group: string|null, medal: string|null, spans: Spans, cells: Cells}
 */
final readonly class ReportTable
{
    /** A longer cell could cover a whole printed page without showing its text there. */
    private const MAX_SHARED_ROWS = 8;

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
        return self::fromRows($report, $filters, $report->run($orgId, $filters));
    }

    /**
     * @param  array<string, mixed>  $filters
     * @param  iterable<int, array<string, mixed>>  $records  Rows of the report, such as those of one page.
     */
    public static function fromRows(Report $report, array $filters, iterable $records): self
    {
        $columns = array_values(array_filter(
            $report->columns($filters),
            fn (ReportColumn $column): bool => $column->isAllowed(),
        ));
        $rows = [];
        $totals = null;
        $section = null;
        $number = 0;
        $shared = [];

        foreach ($records as $row) {
            if ($row['is_total'] ?? false) {
                $totals = self::cells($columns, $row);

                continue;
            }

            // Each section, such as a team, has its own numbers.
            $number = ($row['section'] ?? null) === $section ? $number + 1 : 1;
            $section = $row['section'] ?? null;

            $rows[] = [
                'id' => count($rows) + 1,
                // Rows that belong together, such as the players of a team with a medal, bring their own number.
                'number' => $row['number'] ?? $number,
                'section' => $section,
                'member_id' => self::memberId($columns, $row),
                // Whose id it is: of a COACH, an INCHARGE, or else an athlete.
                'role' => $row['role'] ?? null,
                'group' => $row['group'] ?? null,
                'medal' => $row['medal_type'] ?? null,
                'spans' => [],
                'cells' => self::cells($columns, $row),
            ];
            $shared[] = $row['shared'] ?? [];
        }

        return new self($columns, self::withSpans($rows, $columns, $shared), $totals);
    }

    /**
     * With `$perPage` only the rows of the open page, for a report that gets long.
     *
     * @return array{columns: list<array<string, mixed>>, rows: list<Row>, totals: Cells|null, pagination: array<string, mixed>|null}
     */
    public function forPage(?int $perPage = null): array
    {
        $page = $perPage === null ? null : $this->paginate($perPage);

        return [
            'columns' => array_map(fn (ReportColumn $column): array => $column->forPage(), $this->columns),
            'rows' => $page === null ? $this->rows : $page->items(),
            'totals' => $this->totals,
            'pagination' => $page === null ? null : Arr::except($page->toArray(), 'data'),
        ];
    }

    /**
     * The rows keep the numbers and headings they have in the whole report.
     *
     * @return LengthAwarePaginator<int, Row>
     */
    private function paginate(int $perPage): LengthAwarePaginator
    {
        $page = LengthAwarePaginator::resolveCurrentPage();

        return (new LengthAwarePaginator(
            $this->rowsOfPage(($page - 1) * $perPage, $perPage),
            count($this->rows),
            $perPage,
            $page,
            ['path' => LengthAwarePaginator::resolveCurrentPath()],
        ))->withQueryString();
    }

    /**
     * A shared cell that starts on an earlier page is shown again on this one,
     * with its value, and a cell that goes on after this page ends with it.
     *
     * @return list<Row>
     */
    private function rowsOfPage(int $offset, int $perPage): array
    {
        $rows = array_slice($this->rows, $offset, $perPage);

        foreach (array_keys($rows[0]['spans'] ?? []) as $columnKey) {
            $end = count($rows);

            for ($index = $end - 1; $index >= 0; $index--) {
                if ($rows[$index]['spans'][$columnKey] > 0 || $index === 0) {
                    $rows[$index]['spans'][$columnKey] = $end - $index;
                    $end = $index;
                }
            }

            $start = $offset;

            while ($this->rows[$start]['spans'][$columnKey] === 0) {
                $start--;
            }

            // The serial number has a span, but is not a cell.
            if (array_key_exists($columnKey, $rows[0]['cells'])) {
                $rows[0]['cells'][$columnKey] = $this->rows[$start]['cells'][$columnKey];
            }
        }

        return $rows;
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
     * Adds how many rows a cell covers, by column. It is 0 when a cell above covers the row.
     *
     * @param  list<Row>  $rows
     * @param  list<ReportColumn>  $columns
     * @param  list<array<string, string|int>>  $shared  The `shared` values of each row; `entry` is the one of the serial number.
     * @return list<Row>
     */
    private static function withSpans(array $rows, array $columns, array $shared): array
    {
        $sharedBy = array_filter(array_column($columns, 'sharedBy', 'key'));

        if ($sharedBy !== []) {
            $sharedBy['sno'] = 'entry';
        }

        foreach ($sharedBy as $columnKey => $name) {
            $first = 0;

            foreach (array_column($shared, $name) as $index => $value) {
                if ($value !== $shared[$first][$name] || $index - $first >= self::MAX_SHARED_ROWS) {
                    $first = $index;
                }

                $rows[$index]['spans'][$columnKey] = 0;
                $rows[$first]['spans'][$columnKey] = $index - $first + 1;
            }
        }

        return $rows;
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
