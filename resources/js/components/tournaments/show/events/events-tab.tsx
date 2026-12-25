import { useState } from 'react';
import { DeleteEventDialog } from '@/components/events/delete-event-dialog';
import { AddEventDialog } from '@/components/events/form/add-event-dialog';
import { EditEventDialog } from '@/components/events/form/edit-event-dialog';
import type { EventFormOptions } from '@/components/events/form/types';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import type { EventFilters, EventRow, Tournament } from '../types';
import { useEventFilters } from '../use-event-filters';
import { EventFilterBar } from './event-filter-bar';
import { EventsTable } from './events-table';
import { EventsToolbar } from './events-toolbar';

export function TournamentEventsTab({
    tournament,
    events,
    filters,
    options,
    ranks,
}: {
    tournament: Tournament;
    events: EventRow[];
    filters: EventFilters;
    options: EventFormOptions;
    ranks: RankOption[];
}) {
    const { t } = useTranslation();
    const [addOpen, setAddOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState<EventRow | null>(null);
    const [deletingEvent, setDeletingEvent] = useState<EventRow | null>(null);
    const filterState = useEventFilters(tournament.id, filters);
    const { hasFilters } = filterState;
    const addedVariantIds = events
        .map((event) => event.sport_event_variant_id)
        .filter((id) => id !== null);

    return (
        <>
            <section className="overflow-hidden rounded-xl border bg-card">
                <EventsToolbar
                    tournamentId={tournament.id}
                    withFilters={filterState.withFilters}
                    onAdd={() => setAddOpen(true)}
                />
                <EventFilterBar state={filterState} sports={options.sports} />
                <div className="px-4 py-3 text-xs text-muted-foreground">
                    {events.length} {t('events shown')}
                    {hasFilters && ` · ${t('filtered')}`}
                </div>
                <EventsTable
                    tournamentId={tournament.id}
                    events={events}
                    ranks={ranks}
                    filterState={filterState}
                    onEdit={setEditingEvent}
                    onDelete={setDeletingEvent}
                />
            </section>

            <AddEventDialog
                open={addOpen}
                onOpenChange={setAddOpen}
                tournament={tournament}
                options={options}
                addedVariantIds={addedVariantIds}
            />
            {editingEvent && (
                <EditEventDialog
                    key={editingEvent.id}
                    open
                    onOpenChange={() => setEditingEvent(null)}
                    tournamentId={tournament.id}
                    event={editingEvent}
                    options={options}
                />
            )}
            <DeleteEventDialog
                tournamentId={tournament.id}
                eventId={deletingEvent?.id ?? null}
                onClose={() => setDeletingEvent(null)}
            />
        </>
    );
}
