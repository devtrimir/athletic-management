import type { LucideIcon } from 'lucide-react';
import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { TableCell, TableHead } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

/** Base class for a dense, fixed-layout listing table. Compose with a `min-w-[...]`. */
export const listingTableClass =
    'w-full table-fixed border-separate border-spacing-0 text-xs';

/**
 * Centers the headings and cells of a table. Cells across several columns are
 * left out: they hold messages and opened details, which set their own alignment.
 */
export const centeredCellsClass =
    '[&>thead>tr>th]:text-center [&>tbody>tr>td:not([colspan])]:text-center [&>tbody>tr>td:not([colspan])_.flex]:justify-center [&>tbody>tr>td>[data-slot=avatar]]:mx-auto';

export const listingHeadCellClass =
    'h-7 overflow-hidden border-r border-b border-table-border bg-card px-1.5 text-[11px] text-ellipsis whitespace-nowrap last:border-r-0';

/** A cell hides what does not fit, so long text and badges wrap (Hindi labels are often longer). */
export const listingCellClass =
    'overflow-hidden border-r border-b border-table-border px-1.5 py-0.5 align-middle text-xs break-words last:border-r-0 [&_[data-slot=badge]]:max-w-full [&_[data-slot=badge]]:whitespace-normal';

/** A body cell in the shared listing style. */
export function ListingCell({
    className,
    ...props
}: ComponentProps<typeof TableCell>) {
    return <TableCell className={cn(listingCellClass, className)} {...props} />;
}

/** Header of the serial number column every table starts with. */
export function SerialHead() {
    const { t } = useTranslation();

    return (
        <TableHead className={cn(listingHeadCellClass, 'w-11 text-center')}>
            {t('S.No.')}
        </TableHead>
    );
}

export function SerialCell({ number }: { number: number }) {
    return (
        <ListingCell className="text-center text-muted-foreground tabular-nums">
            {number}
        </ListingCell>
    );
}

/** Pinned cells need a solid background, so they repeat the row's hover and selected color. */
const stickyBodyBackgroundClass =
    'bg-card transition-colors group-hover/row:bg-table-hover group-data-[state=selected]/row:bg-table-hover';

/** Sticky columns pinned to the left edge while scrolling horizontally. */
export const stickyLeftHeadCellClass = 'sticky z-20 bg-card';
export const stickyLeftBodyCellClass = `sticky z-10 ${stickyBodyBackgroundClass}`;

/**
 * A table that sizes itself to its content (`table-auto`) may make a column wider
 * than the offsets assume, and the rows would show through the gap. So the
 * width of a pinned cell is fixed, not only its offset.
 */
export function pinnedStyle(
    left: number,
    width?: number | string,
): CSSProperties {
    return { left, width, minWidth: width, maxWidth: width };
}

/** A body cell pinned to the left edge. `left` is the total width (px) of the columns before it. */
export function StickyLeftCell({
    left,
    width,
    className,
    ...props
}: Omit<ComponentProps<typeof TableCell>, 'width'> & {
    left: number;
    /** Only needed in a table that sizes itself to its content. */
    width?: number;
}) {
    return (
        <ListingCell
            style={pinnedStyle(left, width)}
            className={cn(stickyLeftBodyCellClass, className)}
            {...props}
        />
    );
}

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
