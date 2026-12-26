export type PerformanceUpdate = {
    id: number;
    update_date: string;
    performance_level: string | null;
    performance_score: number | null;
    review_status: string;
    member: { full_name: string };
    sport: { name: string };
};
