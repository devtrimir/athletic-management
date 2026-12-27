export type CoachSport = {
    id: number;
    coach_sport_id: number | null;
    name: string;
    is_primary: boolean;
    level_master_id: number | null;
    sport_event: string | null;
    level: string | null;
    effective_from: string | null;
    effective_to: string | null;
    notes: string | null;
};

export type SportOption = {
    id: number;
    name: string;
    category?: string | null;
};

export type TierOption = {
    id: number;
    code: string;
    label_hi: string;
    label_en: string | null;
    weight: number;
};
