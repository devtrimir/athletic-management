import type { ReactNode } from 'react';
import { TableCell, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { useTableColumns } from './table-columns';
import { ListingHead } from './table-primitives';

/** The headings of a table whose columns the user can choose. */
export function ListingColumnHeads({
    selectAll,
}: {
    /** Checkbox for the heading of the `select` column. */
    selectAll?: ReactNode;
}) {
    const { t } = useTranslation();
    const { columns } = useTableColumns();

    return Object.entries(columns).map(([id, { label, headClass }]) => (
        <ListingHead key={id} column={id} className={headClass}>
            {id === 'select' ? selectAll : t(label)}
        </ListingHead>
    ));
}

/** Message across all columns, for a table without rows. */
export function EmptyRow({ children }: { children: ReactNode }) {
    const { shownIds } = useTableColumns();

    return (
        <TableRow>
            <TableCell
                colSpan={shownIds.length}
                className="py-12 text-center text-muted-foreground"
            >
                {children}
            </TableCell>
        </TableRow>
    );
}
