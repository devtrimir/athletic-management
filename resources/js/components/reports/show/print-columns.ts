import type { PrintColumn } from '@/components/print/columns-print';
import type { ReportColumn, ReportRow } from './types';

/** Photos and edit buttons are not printed. The columns that were not on the page can still be ticked. */
export function reportPrintColumns(
    columns: ReportColumn[],
    chosenKeys: string[],
): PrintColumn<ReportRow>[] {
    return columns
        .filter(({ type }) => type !== 'photo' && type !== 'edit')
        .map(({ key, label, type }) => ({
            key,
            label,
            optional: !chosenKeys.includes(key),
            // Numbers need less room than names.
            weight: type === 'athletes' ? 1 : 2,
            cell: ({ cells }) => cells[key] ?? '-',
        }));
}
