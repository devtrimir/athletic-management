import type {
    EventFormOptions,
    NamedItem,
} from '@/components/events/form/types';
import type {
    CandidateTeam,
    EventDetails,
    ParticipantFilterOptions,
    ParticipationRow,
} from './types';

/** Data the server sends to the event page. */
export type EventShowProps = EventFormOptions & {
    tournament: NamedItem;
    event: EventDetails;
    participantFilterOptions: ParticipantFilterOptions;
    /** These two arrive after the page is on screen. */
    participations?: ParticipationRow[];
    participantCandidates?: CandidateTeam[];
};
