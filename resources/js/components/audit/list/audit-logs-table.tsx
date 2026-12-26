import { InfiniteScroll } from '@inertiajs/react';
import { useState } from 'react';
import {
    ListingColumnHeads,
    ListingColumnWidths,
} from '@/components/data-table/listing-columns';
import {
    ListingCell,
    centeredCellsClass,
    listingTableClass,
} from '@/components/data-table/table-primitives';
import { Table, TableBody, TableHeader, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { AuditLogRow } from './audit-log-row';
import { COLUMNS } from './table-columns';
import type { AuditLogEntry } from './types';

/**
 * Not `ListingTable`: the list loads more entries while scrolling, so the
 * frame around `InfiniteScroll` has to scroll instead of the table.
 */
export function AuditLogsTable({
    logs,
    onShowRequest,
}: {
    logs: AuditLogEntry[];
    onShowRequest: (requestId: string) => void;
}) {
    const { t } = useTranslation();
    const [expandedId, setExpandedId] = useState<number | null>(null);

    return (
        <div
            scroll-region=""
            style={{ height: '100%' }}
            className="h-full min-h-0 overflow-auto rounded-xl border bg-card [&_[data-slot=table-container]]:overflow-visible"
        >
            <InfiniteScroll
                data="logs"
                buffer={400}
                itemsElement="#audit-log-rows"
                preserveUrl
                loading={
                    <p className="py-3 text-center text-xs text-muted-foreground">
                        {t('Loading…')}
                    </p>
                }
            >
                <Table
                    className={`${listingTableClass} ${centeredCellsClass} min-w-[1100px]`}
                >
                    <colgroup>
                        <ListingColumnWidths columns={COLUMNS} />
                    </colgroup>
                    <TableHeader className="sticky top-0 z-20">
                        <TableRow className="hover:bg-transparent">
                            <ListingColumnHeads columns={COLUMNS} />
                        </TableRow>
                    </TableHeader>
                    <TableBody id="audit-log-rows">
                        {logs.length === 0 && (
                            <TableRow>
                                <ListingCell
                                    colSpan={COLUMNS.length}
                                    className="py-12 text-center text-muted-foreground"
                                >
                                    {t('No audit entries found.')}
                                </ListingCell>
                            </TableRow>
                        )}
                        {logs.map((log, index) => (
                            <AuditLogRow
                                key={log.id}
                                log={log}
                                serial={index + 1}
                                expanded={expandedId === log.id}
                                onToggle={() =>
                                    setExpandedId(
                                        expandedId === log.id ? null : log.id,
                                    )
                                }
                                onShowRequest={onShowRequest}
                            />
                        ))}
                    </TableBody>
                </Table>
            </InfiniteScroll>
        </div>
    );
}
