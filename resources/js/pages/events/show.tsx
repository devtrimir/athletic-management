import { Head, setLayoutProps } from '@inertiajs/react';
import { EventHeader } from '@/components/events/show/event-header';
import type { EventShowProps } from '@/components/events/show/page-props';
import { ParticipantsSection } from '@/components/events/show/participants/participants-section';
import { useTournamentLinks } from '@/components/events/show/use-tournament-links';
import { useTranslation } from '@/hooks/use-translation';

export default function EventsShow({
    tournament,
    event,
    sports,
    eventVariants,
    ...participants
}: EventShowProps) {
    const { t } = useTranslation();
    const { listUrl, eventsUrl } = useTournamentLinks(tournament.id);

    setLayoutProps({
        breadcrumbs: [
            { title: t('Tournaments'), href: listUrl },
            { title: tournament.name, href: eventsUrl },
            { title: event.name },
        ],
    });

    return (
        <>
            <Head title={event.name} />
            <div className="space-y-6">
                <EventHeader
                    tournament={tournament}
                    event={event}
                    options={{ sports, eventVariants }}
                />
                <ParticipantsSection
                    tournamentId={tournament.id}
                    event={event}
                    {...participants}
                />
            </div>
        </>
    );
}
