import { Link } from '@inertiajs/react';
import { ArrowLeft, List, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { DeleteEventDialog } from '@/components/events/delete-event-dialog';
import { EditEventDialog } from '@/components/events/form/edit-event-dialog';
import type {
    EventFormOptions,
    NamedItem,
} from '@/components/events/form/types';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { genderClassLabel } from '@/lib/events';
import type { EventDetails } from './types';
import { useTournamentLinks } from './use-tournament-links';

export function EventHeader({
    tournament,
    event,
    options,
}: {
    tournament: NamedItem;
    event: EventDetails;
    options: EventFormOptions;
}) {
    const { t } = useTranslation();
    const { listUrl, eventsUrl } = useTournamentLinks(tournament.id);

    return (
        <div className="rounded-xl border bg-card p-4 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center gap-2 border-b pb-4">
                <Button variant="outline" size="sm" asChild>
                    <Link href={listUrl}>
                        <List className="mr-1.5 h-4 w-4" />
                        {t('All tournaments')}
                    </Link>
                </Button>
                <Button variant="ghost" size="sm" asChild>
                    <Link href={eventsUrl}>
                        <ArrowLeft className="mr-1.5 h-4 w-4" />
                        {t('Tournament events')}
                    </Link>
                </Button>
            </div>

            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">
                        {tournament.name}
                    </p>
                    <Heading variant="small" title={event.name} />
                    <EventBadges event={event} />
                </div>
                <EventActions
                    tournamentId={tournament.id}
                    event={event}
                    options={options}
                />
            </div>
        </div>
    );
}

function EventBadges({ event }: { event: EventDetails }) {
    const { t } = useTranslation();
    const isTeamEvent = event.event_type === 'team';
    const requiredLabel = isTeamEvent
        ? t('Players per team')
        : t('Participants');
    const details = [
        genderClassLabel(event.gender_class, t),
        event.discipline,
        isTeamEvent ? t('Team event') : t('Individual event'),
        event.weight_category,
        event.participants_required &&
            `${requiredLabel}: ${event.participants_required}`,
    ].filter(Boolean);

    return (
        <div className="flex flex-wrap gap-2">
            {event.sport && (
                <Badge variant="secondary">{event.sport.name}</Badge>
            )}
            {details.map((detail) => (
                <Badge key={detail} variant="outline">
                    {detail}
                </Badge>
            ))}
        </div>
    );
}

function EventActions({
    tournamentId,
    event,
    options,
}: {
    tournamentId: number;
    event: EventDetails;
    options: EventFormOptions;
}) {
    const { t } = useTranslation();
    const [editOpen, setEditOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);

    return (
        <div className="flex shrink-0 gap-2">
            <Button
                variant="outline"
                size="sm"
                disabled={!event.can_update_structure}
                title={
                    event.can_update_structure
                        ? t('Edit')
                        : t(
                              'Event cannot be edited after participants are added',
                          )
                }
                onClick={() => setEditOpen(true)}
            >
                <Pencil className="mr-1.5 h-4 w-4" />
                {t('Edit')}
            </Button>
            <Button
                variant="destructive"
                size="sm"
                onClick={() => setDeleteOpen(true)}
            >
                <Trash2 className="mr-1.5 h-4 w-4" />
                {t('Delete')}
            </Button>
            {editOpen && (
                <EditEventDialog
                    onClose={() => setEditOpen(false)}
                    tournamentId={tournamentId}
                    event={event}
                    options={options}
                />
            )}
            <DeleteEventDialog
                tournamentId={tournamentId}
                eventId={deleteOpen ? event.id : null}
                onClose={() => setDeleteOpen(false)}
            />
        </div>
    );
}
