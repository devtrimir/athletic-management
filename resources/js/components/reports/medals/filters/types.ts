import type { RankOption } from '@/lib/ranks';

/** Filters that accept several values. */
export type ListFilterKey =
    | 'session_ids'
    | 'sport_ids'
    | 'tier_ids'
    | 'unit_ids'
    | 'district_ids'
    | 'rank_codes'
    | 'player_categories'
    | 'player_levels'
    | 'statuses'
    | 'tournament_ids'
    | 'event_types'
    | 'event_ids'
    | 'disciplines'
    | 'weight_categories'
    | 'event_gender_classes'
    | 'medal_types'
    | 'genders'
    | 'benefit_types';

/** Filters with a single value. */
export type TextFilterKey =
    | 'year_from'
    | 'year_to'
    | 'date_from'
    | 'date_to'
    | 'tournament_name'
    | 'venue'
    | 'position_from'
    | 'position_to'
    | 'event_name'
    | 'has_remarks'
    | 'benefit_date_from'
    | 'benefit_date_to'
    | 'order_reference';

export type MedalFilters = Record<ListFilterKey, string[]> &
    Record<TextFilterKey, string>;

export type YearRange = Pick<MedalFilters, 'year_from' | 'year_to'>;

export type TournamentOption = {
    id: number;
    name: string;
    date_from: string | null;
};

export type EventOption = {
    id: number;
    name: string;
    tournament_name?: string | null;
};

export type Tier = {
    id: number;
    code: string;
    label_hi: string;
    label_en: string;
};

type NamedItem = { id: number; name: string };

/** What the server sends to choose from. */
export type MedalFilterLists = {
    sessions: NamedItem[];
    sports: NamedItem[];
    tiers: Tier[];
    units: NamedItem[];
    districts: NamedItem[];
    ranks: RankOption[];
    venues: string[];
    disciplines: string[];
    weightCategories: string[];
};
