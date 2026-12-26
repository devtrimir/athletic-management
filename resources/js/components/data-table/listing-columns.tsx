import { TableHead } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import {
    listingHeadCellClass,
    pinnedStyle,
    stickyLeftHeadCellClass,
    stickyRightHeadCellClass,
} from './table-primitives';

export type ListingColumn = {
    label: string;
    /** In px, or a share like '13%'. A column without a width takes the remaining space. */
    width?: number | string;
    /** For columns pinned to the left edge only: total width (px) of the columns before it. */
    left?: number;
    headClass?: string;
};

/** The `<col>` elements of the columns, for use inside a `<colgroup>`. */
export function ListingColumnWidths({ columns }: { columns: ListingColumn[] }) {
    return columns.map(({ label, width }) => (
        <col key={label} style={{ width }} />
    ));
}

export function ListingColumnHeads({ columns }: { columns: ListingColumn[] }) {
    const { t } = useTranslation();

    return columns.map(({ label, width, left, headClass }) => (
        <TableHead
            key={label}
            style={left === undefined ? undefined : pinnedStyle(left, width)}
            className={cn(
                listingHeadCellClass,
                left !== undefined && stickyLeftHeadCellClass,
                headClass,
            )}
        >
            {t(label)}
        </TableHead>
    ));
}

/** Heading of the buttons column, which is pinned to the right edge. */
export function ActionsHead() {
    const { t } = useTranslation();

    return (
        <TableHead
            className={cn(
                listingHeadCellClass,
                stickyRightHeadCellClass,
                'text-right',
            )}
        >
            {t('Actions')}
        </TableHead>
    );
}
