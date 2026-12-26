import type { ReactNode } from 'react';
import { EmptyRow } from '@/components/data-table/listing-columns';
import { ListingTable } from '@/components/data-table/listing-table';
import { useTableColumns } from '@/components/data-table/table-columns';
import { ListingHead } from '@/components/data-table/table-primitives';
import { TableBody, TableHeader, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { CalendarRow } from './calendar-row';
import type { PaginatedCalendars } from './types';

export function CalendarsTable({
    calendars,
}: {
    calendars: PaginatedCalendars;
}) {
    const { t } = useTranslation();

    return (
        <ListingTable>
            <CalendarsTableHeader />
            <TableBody>
                {calendars.data.map((calendar, index) => (
                    <CalendarRow
                        key={calendar.id}
                        calendar={calendar}
                        serial={(calendars.from ?? 1) + index}
                    />
                ))}
                {calendars.data.length === 0 && (
                    <EmptyRow>{t('No sports calendars found.')}</EmptyRow>
                )}
            </TableBody>
        </ListingTable>
    );
}

/** Two rows, because both months stand below one heading. */
function CalendarsTableHeader() {
    const { t } = useTranslation();
    const { shownIds } = useTableColumns();
    const monthCount = ['month', 'annual_month'].filter((id) =>
        shownIds.includes(id),
    ).length;

    return (
        <TableHeader className="sticky top-0 z-10">
            <TableRow className="hover:bg-transparent">
                <TallHead column="sno">{t('S.No.')}</TallHead>
                <TallHead column="year">{t('Year')}</TallHead>
                <TallHead column="competition">{t('Competition')}</TallHead>
                {monthCount > 0 && (
                    <ListingHead className="bg-muted" colSpan={monthCount}>
                        {t('Proposed month')}
                    </ListingHead>
                )}
                <TallHead column="venue">{t('Proposed venue')}</TallHead>
                <TallHead column="report">{t('Report status')}</TallHead>
                <TallHead column="actions">{t('Actions')}</TallHead>
            </TableRow>
            <TableRow className="hover:bg-transparent">
                <ListingHead column="month" className="bg-muted">
                    {t('Inter-unit / District competition month')}
                </ListingHead>
                <ListingHead column="annual_month" className="bg-muted">
                    {t('UP Police annual competition month')}
                </ListingHead>
            </TableRow>
        </TableHeader>
    );
}

/** A heading as tall as both rows. */
function TallHead({
    column,
    children,
}: {
    column: string;
    children: ReactNode;
}) {
    return (
        <ListingHead column={column} rowSpan={2} className="bg-muted">
            {children}
        </ListingHead>
    );
}
