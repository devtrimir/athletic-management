import type { PerformanceReport } from '../report-fields';

export type UpdateDetails = PerformanceReport & {
    id: number;
    update_date: string;
    review_status: string;
    review_remarks: string | null;
    member: { full_name: string };
    external_coach: { name: string };
    sport: { name: string };
};
