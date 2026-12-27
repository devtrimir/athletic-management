export type Competition = {
    id: number;
    game_level_id: number;
    name_en: string;
    name_hi: string;
    sort_order: number;
    is_active: boolean;
    tournaments_count: number;
};

export type GameLevel = {
    id: number;
    name_en: string;
    name_hi: string;
    sort_order: number;
    is_active: boolean;
    competitions: Competition[];
};

/** What the dialog edits. Without a record it adds a new one. */
export type EditorTarget =
    | { kind: 'level'; level: GameLevel | null }
    | { kind: 'competition'; levelId: number; competition: Competition | null };
