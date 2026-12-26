import type { ReactNode } from 'react';
import { Table } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { listingTableClass } from './table-primitives';
import { TableScrollButtons } from './table-scroll-buttons';
import { useTableScroll } from './use-table-scroll';

/**
 * The bordered, full-height table frame (sticky head, horizontal scroll).
 *
 * For wide tables it adds scroll helpers for mice without a horizontal wheel:
 * icon buttons (start / left / right / end), shown only while the pointer is
 * over the table and it actually overflows, and drag-to-pan. A press on plain
 * cell space that moves more than a few pixels is treated as a pan and the
 * click that follows is swallowed, so row clicks still work.
 */
export function ListingTable({
    minWidth = 1000,
    className,
    centered = false,
    children,
}: {
    minWidth?: number;
    className?: string;
    /** Center every header and cell horizontally (cells are always vertically centered). */
    centered?: boolean;
    children: ReactNode;
}) {
    const { frameRef, edge, scrollTo } = useTableScroll();

    return (
        <div
            ref={frameRef}
            className="group/table relative h-full min-h-0 max-w-full min-w-0 overflow-hidden rounded-xl border border-table-border bg-card [&>[data-slot=table-container]]:h-full"
        >
            <Table
                className={cn(
                    listingTableClass,
                    centered &&
                        '[&_td]:text-center [&_td_.justify-end]:justify-center [&_th]:text-center [&_th_.justify-end]:justify-center',
                    className,
                )}
                style={{ minWidth }}
            >
                {children}
            </Table>

            {edge.overflow && (
                <TableScrollButtons edge={edge} onScroll={scrollTo} />
            )}
        </div>
    );
}
