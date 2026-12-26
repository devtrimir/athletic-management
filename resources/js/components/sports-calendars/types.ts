export type SportsCalendar = {
    id: number;
    year: number;
    competition_name: string;
    /** Month of the inter-unit or district competition. */
    proposed_month: string | null;
    /** Month of the UP Police annual competition. */
    proposed_month_annual: string | null;
    proposed_venue: string;
    report_arrived: boolean;
};
