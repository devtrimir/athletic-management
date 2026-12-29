import type { LucideIcon } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { TableCell, TableHead } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { useTableColumn } from './table-columns';
import {
    columnAnimation,
    delayCellAnimation,
    scrollToNewColumn,
} from './use-column-transition';

/**
 * Base class for a dense listing table. It is as wide as its content needs, and
 * each column as wide as its longest cell, up to the maximum in the cell classes.
 */
export const listingTableClass =
    'mx-auto w-max border-separate border-spacing-0 text-xs';

/**
 * Centers the headings and cells of a table, except in columns with `align: 'left'`.
 * Cells across several columns are left out too: they hold messages and opened
 * details, which set their own alignment.
 */
export const centeredCellsClass =
    '[&>thead>tr>th:not([data-align=left])]:text-center [&>tbody>tr>td:not([colspan],[data-align=left])]:text-center [&>tbody>tr>td:not([colspan],[data-align=left])_.flex]:justify-center [&>tbody>tr>td>[data-slot=avatar]]:mx-auto';

export const listingHeadCellClass =
    'h-9 max-w-80 overflow-hidden border-r border-b border-table-border bg-card px-3.5 text-[11px] text-ellipsis whitespace-nowrap last:border-r-0 [&:has([role=checkbox])]:pr-3.5';

/** A cell hides what does not fit, so long text and badges wrap (Hindi labels are often longer). */
export const listingCellClass =
    'max-w-80 overflow-hidden border-r border-b border-table-border px-3.5 py-1.5 align-middle text-xs break-words last:border-r-0 [&:has([role=checkbox])]:pr-3.5 [&_[data-slot=badge]]:max-w-full [&_[data-slot=badge]]:whitespace-normal';

type ColumnProps = {
    /** Id of the column, in a table whose columns the user can choose. */
    column?: string;
};

/** Header of the serial number column every table starts with. */
export function SerialHead() {
    const { t } = useTranslation();

    return (
        <TableHead className={cn(listingHeadCellClass, 'w-11 text-center')}>
            {t('S.No.')}
        </TableHead>
    );
}

export function SerialCell({
    number,
    column = 'sno',
}: { number: number } & ColumnProps) {
    return (
        <ListingCell
            column={column}
            className="text-center text-muted-foreground tabular-nums"
        >
            {number}
        </ListingCell>
    );
}

/** Pinned cells need a solid background, so they repeat the row's hover and selected color. */
const stickyBodyBackgroundClass =
    'bg-card transition-colors group-hover/row:bg-table-hover group-data-[state=selected]/row:bg-table-hover';

/** A pinned column with a fixed width does not grow with its padding, so it gets less. */
const fixedWidthPaddingClass = 'px-1.5 [&:has([role=checkbox])]:pr-1.5';

/** Sticky columns pinned to the left edge while scrolling horizontally. */
export const stickyLeftHeadCellClass = 'sticky z-20 bg-card';
export const stickyLeftBodyCellClass = `sticky z-10 ${stickyBodyBackgroundClass}`;

/**
 * The colored line marks a pinned column while the others scroll under it. It is
 * a shadow because it then covers the line of the cell before it, instead of
 * making it a double line.
 */
const pinnedRightEdgeClass =
    'shadow-[-1px_0_0_0_color-mix(in_oklab,var(--primary)_55%,var(--card))]';

/** A sticky trailing column (e.g. row actions) pinned to the right edge. */
export const stickyRightHeadCellClass = `sticky right-0 z-20 bg-card ${pinnedRightEdgeClass}`;
export const stickyRightBodyCellClass = `sticky right-0 z-10 ${pinnedRightEdgeClass} ${stickyBodyBackgroundClass}`;

/** A heading in the shared listing style. */
export function ListingHead({
    column,
    className,
    style,
    ...props
}: ComponentProps<typeof TableHead> & ColumnProps) {
    const { isShown, phase, pinned, align, pinStyle } = useTableColumn(column);

    if (!isShown) {
        return null;
    }

    return (
        <TableHead
            ref={phase === 'entering' ? scrollToNewColumn : undefined}
            data-align={align}
            style={{ ...pinStyle, ...style }}
            className={cn(
                listingHeadCellClass,
                pinned === 'left' && stickyLeftHeadCellClass,
                pinStyle?.width !== undefined && fixedWidthPaddingClass,
                pinned === 'right' && stickyRightHeadCellClass,
                columnAnimation(phase),
                className,
            )}
            {...props}
        />
    );
}

/** A body cell in the shared listing style. */
export function ListingCell({
    column,
    className,
    style,
    ...props
}: ComponentProps<typeof TableCell> & ColumnProps) {
    const { isShown, phase, pinned, align, pinStyle } = useTableColumn(column);

    if (!isShown) {
        return null;
    }

    return (
        <TableCell
            ref={phase === 'entering' ? delayCellAnimation : undefined}
            data-align={align}
            style={{ ...pinStyle, ...style }}
            className={cn(
                listingCellClass,
                pinned === 'left' && stickyLeftBodyCellClass,
                pinStyle?.width !== undefined && fixedWidthPaddingClass,
                pinned === 'right' && stickyRightBodyCellClass,
                columnAnimation(phase),
                className,
            )}
            {...props}
        />
    );
}

export function SelectionHeaderCheckbox({
    checked,
    indeterminate,
    onCheckedChange,
    label,
}: {
    checked: boolean;
    indeterminate: boolean;
    onCheckedChange: (checked: boolean) => void;
    label: string;
}) {
    return (
        <Checkbox
            checked={checked}
            data-state={indeterminate ? 'indeterminate' : undefined}
            onCheckedChange={(value) => onCheckedChange(value === true)}
            aria-label={label}
        />
    );
}

export function SelectionRowCheckbox({
    checked,
    onCheckedChange,
    label,
}: {
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    label: string;
}) {
    return (
        <Checkbox
            checked={checked}
            onCheckedChange={(value) => onCheckedChange(value === true)}
            aria-label={label}
            onClick={(event) => event.stopPropagation()}
        />
    );
}

/** A small icon + text row, used for PNO / gender / blood group / posting style cells. */
export function IconText({
    icon: Icon,
    iconClassName,
    children,
}: {
    icon: LucideIcon;
    iconClassName: string;
    children: ReactNode;
}) {
    return (
        <span className="flex min-w-0 items-center gap-1">
            <Icon className={cn('size-3 shrink-0', iconClassName)} />
            <span className="min-w-0 break-words">{children}</span>
        </span>
    );
}

/** The value with its icon, or a dash when there is none. */
export function iconValue(
    icon: LucideIcon,
    iconClassName: string,
    value: string | null | undefined,
) {
    return value ? (
        <IconText icon={icon} iconClassName={iconClassName}>
            {value}
        </IconText>
    ) : (
        '-'
    );
}
