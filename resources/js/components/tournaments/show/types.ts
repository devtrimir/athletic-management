import type { EditableEvent } from '@/components/events/form/types';
import type { MedalType } from '@/lib/medals';

type NamedItem = { id: number; name: string };

export type Tournament = {
    id: number;
    name: string;
    venue: string | null;
    date_from: string | null;
    date_to: string | null;
    raw_date_text: string | null;
    created_at: string | null;
    events_count: number;
    participants_count: number;
    teams_count: number;
    medals_count: number;
    session: NamedItem | null;
    tier: { id: number; code: string; label: string } | null;
    game_level?: {
        id: number;
        name: string | null;
        version: number | null;
    } | null;
    sport: NamedItem | null;
};

export type SportSummary = NamedItem & {
    events_count: number;
    participants_count: number;
};

/** Totals over all events of the tournament, whatever the filters are. */
export type EventSummary = {
    sports: SportSummary[];
    team_events: number;
    individual_events: number;
    team_medals: number;
    individual_medals: number;
    medal_counts: Record<MedalType, number>;
    total_events: number;
};

export type EventMedals = {
    gold: number;
    silver: number;
    bronze: number;
    merit: number;
};

export type EventPlayer = {
    id: number;
    full_name: string;
    pno: string | null;
    rank?: string | null;
    sport_profile?: { sport_event: string | null } | null;
    medals_by_type?: EventMedals;
};

export type EventRow = EditableEvent & {
    event_source: 'manual' | 'official' | 'provisional';
    participations_count: number;
    /** False once the event has participants. */
    can_update_structure: boolean;
    medals_count: number;
    medals_by_type: EventMedals;
    participant_previews: {
        players: EventPlayer[];
        more_players: EventPlayer[];
        total_players: number;
    };
};

export type EventFilters = {
    q?: string | null;
    sport_id?: string | null;
    gender?: string | null;
    participation_status?: string | null;
    event_type?: string | null;
};
