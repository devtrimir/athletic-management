import type { ReactNode } from 'react';
import { Table } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { centeredCellsClass, listingTableClass } from './table-primitives';
import { TableScrollButtons } from './table-scroll-buttons';
import { useTableScroll } from './use-table-scroll';

/**
 * The bordered, full-height table frame (sticky head, horizontal scroll). It is
 * as wide as the table and centered, up to the full width of the page.
 *
 * For wide tables it adds scroll helpers for mice without a horizontal wheel:
 * icon buttons (start / left / right / end), shown only while the pointer is
 * over the table and it actually overflows, and drag-to-pan. A press on plain
 * cell space that moves more than a few pixels is treated as a pan and the
 * click that follows is swallowed, so row clicks still work.
 */
export function ListingTable({ children }: { children: ReactNode }) {
    const { frameRef, edge, scrollTo } = useTableScroll();

    return (
        <div
            ref={frameRef}
            className="group/table relative mx-auto h-full min-h-0 w-fit max-w-full min-w-0 overflow-hidden rounded-xl border border-table-border bg-card [&>[data-slot=table-container]]:h-full [&>[data-slot=table-container]]:[scrollbar-gutter:stable]"
        >
            <Table className={cn(listingTableClass, centeredCellsClass)}>
                {children}
            </Table>

            {edge.overflow && (
                <TableScrollButtons edge={edge} onScroll={scrollTo} />
            )}
        </div>
    );
}
