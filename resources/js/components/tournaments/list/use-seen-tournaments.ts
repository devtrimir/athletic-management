import { useEffect, useRef } from 'react';
import type { ListedTournament } from './types';

/**
 * Remembers the tournaments of every page that was opened, because the page
 * holds only the current ones while the selection can span several pages.
 */
export function useSeenTournaments(tournaments: ListedTournament[]) {
    const seen = useRef(new Map<number, ListedTournament>());

    useEffect(() => {
        tournaments.forEach((tournament) =>
            seen.current.set(tournament.id, tournament),
        );
    }, [tournaments]);

    /** The tournaments with these ids, latest first like the list. */
    return (ids: Set<number>): ListedTournament[] =>
        [...seen.current.values()]
            .filter(({ id }) => ids.has(id))
            .sort((left, right) =>
                (right.date_from ?? '').localeCompare(left.date_from ?? ''),
            );
}
