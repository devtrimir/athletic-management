import type { EventFormOptions } from '@/components/events/form/types';
import type { RankOption } from '@/lib/ranks';
import type { EventFilters, EventRow, EventSummary, Tournament } from './types';

export type TournamentShowTab = 'overview' | 'events';

/** Data the server sends to the tournament page. Only the events tab gets the events and filters. */
export type TournamentShowProps = EventFormOptions & {
    tournament: Tournament;
    eventSummary: EventSummary;
    activeTab: TournamentShowTab;
    ranks: RankOption[];
    events?: EventRow[];
    eventFilters?: EventFilters;
};
