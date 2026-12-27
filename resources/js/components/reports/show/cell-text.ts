import type { ReportCells, ReportColumn } from './types';

/** The text of a cell. Money gets the Indian grouping, such as 1,50,000. */
export function cellText(
    { key, type }: Pick<ReportColumn, 'key' | 'type'>,
    cells: ReportCells,
): string | number | null {
    const value = cells[key];

    return type === 'amount' && value !== null
        ? Number(value).toLocaleString('en-IN')
        : value;
}
