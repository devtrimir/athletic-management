export type MedalCounts = {
    GOLD: number;
    SILVER: number;
    BRONZE: number;
    MERIT: number;
};

export type LedgerTotals = {
    points: number;
    participation_count: number;
    achievement_count: number;
    award_count: number;
    medals: MedalCounts;
};

export type LedgerRow = {
    participation_id: number;
    session: { id: number | null; name: string | null };
    sport: { id: number; name: string } | null;
    tournament: {
        id: number;
        name: string;
        date_from: string | null;
        has_game_level: boolean;
        tier: {
            id: number;
            code: string;
            label_hi: string;
            label_en: string;
            weight: number;
        } | null;
    } | null;
    event: { id: number; name: string } | null;
    achievement: {
        id: number;
        medal_type: string;
        position: number | null;
        remarks: string | null;
    } | null;
    awards: Array<{
        id: number;
        award_type: string;
        title: string;
    }>;
    scoring: {
        total_points: number;
        result: string | null;
        game_level: string | null;
        version: number | null;
    };
};

export type SessionTotals = LedgerTotals & {
    session: LedgerRow['session'];
};

export type LevelGroup<Row = LedgerRow> = {
    key: string;
    label: string;
    points: number;
    rows: Row[];
};

export type MemberPerformanceData = {
    summary: Omit<LedgerTotals, 'points'> & {
        overall_points: number;
        current_session_points: number;
        overall_rank: number | null;
        current_session_rank: number | null;
        current_session: { id: number; name: string } | null;
    };
    sessions: Array<LedgerTotals & { session: { id: number; name: string } }>;
    ledger: LedgerRow[];
};

export type PerformanceFilters = {
    session: string;
    sport: string;
    tier: string;
    medal: string;
    award: string;
    view: string;
    dateFrom: string;
    dateTo: string;
};

export type FilterOption = { id: string; name: string };
