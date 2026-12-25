import { Medal } from 'lucide-react';
import { Fragment } from 'react';
import { show as showEvent } from '@/actions/App/Http/Controllers/EventController';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import type { EventRow } from '../types';
import type { EventFiltersState } from '../use-event-filters';
import { groupEventsBySport, medalTotal, sumMedals } from './event-groups';
import type { SportGroup } from './event-groups';
import { EventTableRows } from './event-table-rows';
import { EventsTableHeader } from './events-table-header';

const COLUMN_COUNT = 15;

/** Events grouped by sport, with one line for each player. */
export function EventsTable({
    tournamentId,
    events,
    ranks,
    filterState: { hasFilters, withFilters },
    onEdit,
    onDelete,
}: {
    tournamentId: number;
    events: EventRow[];
    ranks: RankOption[];
    filterState: EventFiltersState;
    onEdit: (event: EventRow) => void;
    onDelete: (event: EventRow) => void;
}) {
    const { t } = useTranslation();
    const eventUrl = (event: EventRow) =>
        withFilters(
            showEvent.url({ tournament: tournamentId, event: event.id }),
        );

    return (
        <div className="overflow-x-auto">
            <Table className="min-w-[1140px] text-[11px] leading-tight">
                <EventsTableHeader />
                <TableBody>
                    {events.length === 0 && (
                        <TableRow>
                            <TableCell
                                colSpan={COLUMN_COUNT}
                                className="py-12 text-center text-muted-foreground"
                            >
                                {hasFilters
                                    ? t('No events match your filters.')
                                    : t('No events yet.')}
                            </TableCell>
                        </TableRow>
                    )}
                    {groupEventsBySport(events).map((group) => (
                        <Fragment key={group.key}>
                            <SportRow group={group} />
                            {group.events.map((event, index) => (
                                <EventTableRows
                                    key={event.id}
                                    event={event}
                                    serial={group.firstSerial + index}
                                    eventUrl={eventUrl(event)}
                                    ranks={ranks}
                                    onEdit={() => onEdit(event)}
                                    onDelete={() => onDelete(event)}
                                />
                            ))}
                        </Fragment>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}

function SportRow({ group: { sportName, events } }: { group: SportGroup }) {
    const { t } = useTranslation();
    const medals = sumMedals(events);

    return (
        <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableCell colSpan={COLUMN_COUNT} className="py-2.5 font-medium">
                <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                    <span className="text-sm font-semibold">
                        {sportName ?? t('Unknown sport')}
                        <span className="ml-2 text-sm font-semibold text-muted-foreground">
                            ({events.length} {t('events')})
                        </span>
                    </span>
                    <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                            <Medal className="h-3.5 w-3.5 text-amber-500" />
                            {medalTotal(medals)} {t('medals')}
                        </span>
                        <span>
                            {t('Gold')}: {medals.gold}
                        </span>
                        <span>
                            {t('Silver')}: {medals.silver}
                        </span>
                        <span>
                            {t('Bronze')}: {medals.bronze}
                        </span>
                        <span>
                            {t('Merit')}: {medals.merit}
                        </span>
                    </span>
                </div>
            </TableCell>
        </TableRow>
    );
}
