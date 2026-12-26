import type { PrintColumn } from '@/components/print/profile/print-table';

/** Numbers the rows of a printed table; every table of the in-charge record starts with it. */
export function serialColumn<Row>(): PrintColumn<Row> {
    return {
        label: 'S. No.',
        value: (_row, index) => index + 1,
        headClassName: 'w-14 p-2 text-center',
        cellClassName: 'p-2 text-center print:py-1',
    };
}
