import { SERIAL_COLUMN } from '@/components/data-table/table-columns';
import type {
    ColumnChoice,
    ListingColumns,
} from '@/components/data-table/table-columns';
import type { ReportColumn } from './types';

/** The columns of a report for the "Columns" button. The server names them. */
export function reportColumnChoice(
    reportKey: string,
    columns: ReportColumn[],
): ColumnChoice {
    const choice: ListingColumns = { sno: SERIAL_COLUMN };

    columns.forEach(
        ({ key, label, group, required, hiddenByDefault }, index) => {
            choice[key] = {
                label,
                group: group ?? undefined,
                required,
                hiddenByDefault,
                // The name of a row stays in view when it comes first.
                pinned: required && index === 0 ? 'left' : undefined,
            };
        },
    );

    return { name: `report-${reportKey}`, columns: choice };
}
