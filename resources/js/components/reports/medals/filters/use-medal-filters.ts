import { useCallback, useState } from 'react';
import { useDebouncedSearch } from '@/hooks/use-listing-filters';
import {
    emptyFilters,
    isFilterSet,
    medalQuery,
    readReportQuery,
} from './medal-query';
import type {
    EventOption,
    MedalFilters,
    TournamentOption,
    YearRange,
} from './types';

function yearRangeLabel({ year_from: from, year_to: to }: YearRange) {
    if (from && to) {
        return from === to ? from : `${from} – ${to}`;
    }

    if (from) {
        return `≥ ${from}`;
    }

    return to ? `≤ ${to}` : undefined;
}

/** Filters and athlete search of the medals report. They start from the page address. */
export function useMedalFilters() {
    const [initial] = useState(readReportQuery);
    const [filters, setFilters] = useState(initial.filters);
    const [memberSearch, setMemberSearch] = useState(initial.memberSearch);
    const [searchDraft, setSearchDraft] = useDebouncedSearch(
        memberSearch,
        setMemberSearch,
    );
    const [yearDraft, setYearDraft] = useState<YearRange>({
        year_from: initial.filters.year_from,
        year_to: initial.filters.year_to,
    });
    // The filters only hold ids; these keep the names to show.
    const [tournament, setTournament] = useState<TournamentOption | null>(null);
    const [event, setEvent] = useState<EventOption | null>(null);

    function update(changes: Partial<MedalFilters>): void {
        setFilters((current) => ({ ...current, ...changes }));
    }

    function setFilter<Key extends keyof MedalFilters>(
        key: Key,
        value: MedalFilters[Key],
    ): void {
        setFilters((current) => ({ ...current, [key]: value }));
    }

    function chooseEvent(option: EventOption | null): void {
        setEvent(option);
        update({ event_ids: option ? [String(option.id)] : [] });
    }

    /** The events to choose from depend on the tournament. */
    function chooseTournament(option: TournamentOption | null): void {
        setTournament(option);
        chooseEvent(null);
        update({ tournament_ids: option ? [String(option.id)] : [] });
    }

    /** The events to choose from depend on the sports. */
    function chooseSports(sportIds: string[]): void {
        chooseEvent(null);
        update({ sport_ids: sportIds });
    }

    /** The tournaments to choose from depend on the sessions. */
    function chooseSessions(sessionIds: string[]): void {
        chooseTournament(null);
        update({ session_ids: sessionIds });
    }

    /** The tournaments to choose from depend on the years. */
    function applyYears(years: YearRange): void {
        setYearDraft(years);
        chooseTournament(null);
        update({
            year_from: years.year_from.trim(),
            year_to: years.year_to.trim(),
        });
    }

    function clearAll(): void {
        setYearDraft({ year_from: '', year_to: '' });
        setTournament(null);
        setEvent(null);
        setFilters(emptyFilters());
        setSearchDraft('');
        setMemberSearch('');
    }

    const buildQuery = useCallback(
        (extra?: Record<string, string | number>) =>
            medalQuery(filters, memberSearch, extra),
        [filters, memberSearch],
    );

    return {
        filters,
        update,
        setFilter,
        memberSearch,
        searchDraft,
        setSearchDraft,
        yearDraft,
        setYearDraft,
        applyYears,
        yearLabel: yearRangeLabel(filters),
        chooseSessions,
        chooseSports,
        tournament,
        chooseTournament,
        event,
        chooseEvent,
        clearAll,
        hasFilters:
            Object.values(filters).some(isFilterSet) || memberSearch !== '',
        buildQuery,
    };
}

export type MedalFiltersState = ReturnType<typeof useMedalFilters>;
