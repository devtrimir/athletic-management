import { usePage } from '@inertiajs/react';
import { index as tournamentsIndex } from '@/actions/App/Http/Controllers/TournamentController';
import { events as tournamentEvents } from '@/actions/App/Http/Controllers/TournamentProfileTabController';
import { useTournamentListParams } from '@/components/tournaments/show/use-event-filters';

/** Ways back from the event, with the filters the user came with. */
export function useTournamentLinks(tournamentId: number) {
    const { url } = usePage();
    const listParams = useTournamentListParams();
    const allParams = Object.fromEntries(
        new URLSearchParams(url.split('?')[1] ?? ''),
    );

    return {
        listUrl: tournamentsIndex.url({ query: listParams }),
        eventsUrl: tournamentEvents.url(tournamentId, { query: allParams }),
    };
}
