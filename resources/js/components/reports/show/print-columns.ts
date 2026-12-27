import type { PrintColumn } from '@/components/print/columns-print';
import { cellText } from './cell-text';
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
            weight: columnWeight(label, type),
            cell: ({ cells }) => cellText({ key, type }, cells) ?? '-',
        }));
}

/** Numbers need less room than names, but a word of the heading cannot wrap. */
function columnWeight(label: string, type: ReportColumn['type']): number {
    if (type !== 'athletes' && type !== 'results') {
        return 2;
    }

    const longestWord = Math.max(
        ...label.split(' ').map((word) => word.length),
    );

    return Math.max(1, longestWord / 7);
}
