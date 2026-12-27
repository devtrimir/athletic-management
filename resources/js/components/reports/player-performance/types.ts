import type {
    LedgerRow,
    MemberPerformanceData,
} from '@/components/members/performance/types';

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
