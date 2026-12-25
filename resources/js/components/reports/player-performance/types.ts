import type {
    LedgerRow,
    LedgerTotals,
    MedalCounts,
    MemberPerformanceData,
} from '@/components/members/performance/types';

export type NamedOption = { id: number; name: string };
export type TierOption = { id: number; label_hi: string };

export type RankingRow = MedalCounts & {
    rank: number | null;
    member: {
        id: number;
        full_name: string;
        pno: string | null;
        rank: string | null;
        district: NamedOption | null;
        unit: NamedOption | null;
    };
    participation_count: number;
    achievement_count: number;
    award_count: number;
    total_points: number;
};

export type RankingSection = {
    key: string;
    label: string;
    dimension: string;
    dimension_id: number | null;
    summary: LedgerTotals;
    rows: RankingRow[];
    subgroups?: RankingSection[];
};

export type RankingPage = {
    links: { url: string | null; label: string; active: boolean }[];
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
};

export type RankingData = {
    summary: LedgerTotals;
    groups: RankingSection[];
    pagination: RankingPage;
};

/** Which results the drill-down shows. */
export type DrilldownRequest = {
    title: string;
    dimension: string;
    dimensionId: number | null;
    metric: string;
    memberId?: number;
};

export type DrilldownRow = Pick<
    LedgerRow,
    'participation_id' | 'session' | 'awards' | 'scoring'
> & {
    member: { full_name: string | null };
    sport: { name: string | null };
    tournament: { name: string | null } | null;
    event: { name: string | null } | null;
    achievement: { medal_type: string | null } | null;
};

export type MemberPerformanceDetail = {
    member: {
        full_name: string;
        pno: string | null;
        rank: string | null;
    };
    performance: MemberPerformanceData;
};
