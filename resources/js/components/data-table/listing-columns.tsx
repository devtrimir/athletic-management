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
    /** In px. Only for pinned columns; the others size themselves to their content. */
    width?: number;
    /** For columns pinned to the left edge only: total width (px) of the columns before it. */
    left?: number;
    headClass?: string;
};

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
            className={cn(listingHeadCellClass, stickyRightHeadCellClass)}
        >
            {t('Actions')}
        </TableHead>
    );
}
