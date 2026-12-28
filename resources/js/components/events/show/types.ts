import type { EditableEvent } from '@/components/events/form/types';
import type { FilterOption } from '@/lib/filter-option';

/** The event on the event page. */
export type EventDetails = EditableEvent & {
    event_source: string;
    can_update_structure: boolean;
};

export type PlayerSportProfile = {
    sport_event: string | null;
    role: string | null;
    position: string | null;
};

export type ParticipationMember = {
    id: number;
    full_name: string;
    pno: string | null;
    photo_path: string | null;
    is_coach?: boolean;
    sport_profile: PlayerSportProfile | null;
};

export type EventRecord = {
    /** Null when this is the first record. */
    previous_record: string | null;
    previous_holder_member_id: number | null;
    previous_holder_name: string | null;
    new_record: string;
    remarks: string | null;
};

export type ParticipationRow = {
    id: number;
    position: number | null;
    media_files_count: number;
    team: { id: number; name: string } | null;
    member: ParticipationMember | null;
    achievement: {
        medal_type: string | null;
        position: number | null;
        remarks: string | null;
    } | null;
    event_record: EventRecord | null;
};

/** Someone on a team of this sport who can still be added to the event. */
export type ParticipantCandidate = {
    team_member_id: number;
    team_id: number;
    role: string;
    is_coach?: boolean;
    /** The member id, or the negative coach id of a coach who is no athlete yet. */
    id: number;
    full_name: string;
    pno: string | null;
    gender: string;
    player_category: string;
    player_level: string;
    current_status: string;
    sport_event: string | null;
};

export type CandidateTeam = {
    id: number;
    name: string;
    members: ParticipantCandidate[];
};

export type ParticipantFilterOptions = {
    levels: FilterOption[];
};
