export type NamedItem = { id: number; name: string };

export type EventType = 'individual' | 'team';

/** An official event from the sport master data. */
export type EventVariant = {
    id: number;
    sport_id: number;
    sport_name: string;
    label: string;
    name: string;
    discipline: string | null;
    weight_category: string | null;
    gender_class: string;
    gender_label: string | null;
    format: string | null;
    result_type: string | null;
    measurement_unit: string | null;
    measurement_symbol: string | null;
    min_participants: number | null;
    max_participants: number | null;
    substitute_allowed: boolean;
    substitute_limit: number | null;
    is_team_based: boolean;
    is_medal_event: boolean;
};

/** Choices of the form, sent by the server. */
export type EventFormOptions = {
    sports: NamedItem[];
    eventVariants: EventVariant[];
};

export type EditableEvent = {
    id: number;
    name: string;
    discipline: string | null;
    weight_category: string | null;
    gender_class: string;
    sport_event_variant_id: number | null;
    event_type: EventType;
    participants_required: number | null;
    provisional_reason: string | null;
    sport: NamedItem | null;
};

export type EventFormData = {
    event_mode: 'official' | 'provisional';
    sport_event_variant_id: string;
    /** Only for adding, where several official events can be chosen. */
    sport_event_variant_ids: string[];
    sport_id: string;
    name: string;
    event_type: EventType;
    participants_required: string;
    discipline: string;
    weight_category: string;
    gender_class: string;
    provisional_reason: string;
};
