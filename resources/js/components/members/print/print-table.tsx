import type { ComponentProps } from 'react';
import {
    PrintTable as ProfilePrintTable,
    PrintTableFrame as ProfilePrintTableFrame,
} from '@/components/print/profile/print-table';
import { usePrintText } from './use-print-text';

export {
    PrintCells,
    PrintEmptyText,
    visibleColumns,
} from '@/components/print/profile/print-table';
export type { PrintColumn } from '@/components/print/profile/print-table';

/** The shared print table, with the headings of the member record. */
export function PrintTable<Row extends { id: number | string }>(
    props: ComponentProps<typeof ProfilePrintTable<Row>>,
) {
    const { text } = usePrintText();

    return <ProfilePrintTable {...props} translateLabel={text} />;
}

export function PrintTableFrame<Row>(
    props: ComponentProps<typeof ProfilePrintTableFrame<Row>>,
) {
    const { text } = usePrintText();

    return <ProfilePrintTableFrame {...props} translateLabel={text} />;
}
