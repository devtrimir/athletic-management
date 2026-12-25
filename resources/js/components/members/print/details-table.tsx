import { DetailsTable as ProfileDetailsTable } from '@/components/print/profile/details-table';
import type { DetailRow } from '@/components/print/profile/details-table';
import { usePrintText } from './use-print-text';

/** The shared details table, with the labels of the member record. */
export function DetailsTable({ rows }: { rows: DetailRow[] }) {
    const { text } = usePrintText();

    return <ProfileDetailsTable rows={rows} translateLabel={text} />;
}
