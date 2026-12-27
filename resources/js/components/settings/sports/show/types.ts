/** A sport in the list of the "Change sport" box. */
export type SportSwitcherItem = {
    id: number;
    name: string;
    code: string | null;
};

export type SportVariant = {
    id: number;
    name: string;
    code: string;
    participation_format: string | null;
    gender_category: string | null;
    age_category: string | null;
    weight_category: string | null;
    measurement_unit: string | null;
    measurement_symbol: string | null;
    result_type: string | null;
    min_participants: number | null;
    max_participants: number | null;
    min_male_participants: number | null;
    max_male_participants: number | null;
    min_female_participants: number | null;
    max_female_participants: number | null;
    substitute_allowed: boolean;
    substitute_limit: number | null;
    is_team_based: boolean;
    is_medal_event: boolean;
    is_active: boolean;
};

export type SportEvent = {
    id: number;
    name: string;
    code: string;
    discipline_type: string | null;
    is_active: boolean;
    variants_count: number;
    variants: SportVariant[];
};

export type WeightCategory = {
    id: number;
    name: string;
    code: string;
    gender_category: string | null;
    min_weight: string | null;
    max_weight: string | null;
    is_active: boolean;
};

export type Sport = SportSwitcherItem & {
    category: string;
    description: string | null;
    is_active: boolean;
    sport_events_count: number;
    event_variants_count: number;
    weight_categories_count: number;
    events: SportEvent[];
    weight_categories: WeightCategory[];
};

/** An event of any sport, for the event search. */
export type EventDirectoryItem = {
    id: number;
    name: string;
    code: string | null;
    sport_id: number;
    sport_name: string | null;
    sport_code: string | null;
    team_variant_count: number;
    individual_variant_count: number;
};

export type SportShowProps = {
    sport: Sport;
    sports: SportSwitcherItem[];
    event_directory: EventDirectoryItem[];
};
