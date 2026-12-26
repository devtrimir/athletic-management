import { ListingTable } from '@/components/data-table/listing-layout';
import { listingHeadCellClass } from '@/components/data-table/table-primitives';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { CalendarRow } from './calendar-row';
import type { PaginatedCalendars } from './types';

const headClass = cn(listingHeadCellClass, 'bg-muted');

export function CalendarsTable({
    calendars,
}: {
    calendars: PaginatedCalendars;
}) {
    const { t } = useTranslation();

    return (
        <ListingTable minWidth={1000} centered>
            <colgroup>
                <col style={{ width: 56 }} />
                <col style={{ width: 64 }} />
                <col />
                <col style={{ width: '19%' }} />
                <col style={{ width: '19%' }} />
                <col style={{ width: '15%' }} />
                <col style={{ width: 130 }} />
                <col style={{ width: 64 }} />
            </colgroup>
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
                    <TableRow>
                        <TableCell
                            colSpan={8}
                            className="h-24 text-sm text-muted-foreground"
                        >
                            {t('No sports calendars found.')}
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
        </ListingTable>
    );
}

/** Two rows, because both months stand below one heading. */
function CalendarsTableHeader() {
    const { t } = useTranslation();

    return (
        <TableHeader className="sticky top-0 z-10">
            <TableRow className="hover:bg-transparent">
                <TableHead className={headClass} rowSpan={2}>
                    {t('S.No.')}
                </TableHead>
                <TableHead className={headClass} rowSpan={2}>
                    {t('Year')}
                </TableHead>
                <TableHead className={headClass} rowSpan={2}>
                    {t('Competition')}
                </TableHead>
                <TableHead className={headClass} colSpan={2}>
                    {t('Proposed month')}
                </TableHead>
                <TableHead className={headClass} rowSpan={2}>
                    {t('Proposed venue')}
                </TableHead>
                <TableHead className={headClass} rowSpan={2}>
                    {t('Report status')}
                </TableHead>
                <TableHead className={headClass} rowSpan={2}>
                    {t('Actions')}
                </TableHead>
            </TableRow>
            <TableRow className="hover:bg-transparent">
                <TableHead className={headClass}>
                    {t('Inter-unit / District competition month')}
                </TableHead>
                <TableHead className={headClass}>
                    {t('UP Police annual competition month')}
                </TableHead>
            </TableRow>
        </TableHeader>
    );
}
