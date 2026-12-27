import type { MedalType } from '@/lib/medals';
import type { ReportCells } from '../show/types';

export type MedalBenefit = {
    id: number;
    benefit_type: string;
    promoted_from_rank: string | null;
    promoted_to_rank: string | null;
    cash_amount: string | null;
    benefit_date: string | null;
    order_reference: string | null;
    remarks: string | null;
};

export type MedalRow = {
    id: number;
    /** The players of a team share one medal, so they have the same number. */
    number: number;
    /** The tier, as the heading of the rows. */
    section: string;
    /** The texts of the table by column key. */
    cells: ReportCells;
    medal_type: MedalType;
    position: number | null;
    remarks: string | null;
    member: {
        id: number;
        member_code: string;
        pno: string | null;
        full_name: string;
        rank: string | null;
        gender: string;
        /** Name of the unit or district. */
        posting: string | null;
    };
    tournament: {
        id: number;
        name: string;
        venue: string | null;
        date_from: string | null;
        date_to: string | null;
        tier_code: string | null;
        tier_label: string | null;
    };
    session_name: string | null;
    sport: { id: number; name: string };
    event: {
        id: number;
        name: string;
        event_type: string | null;
        discipline: string | null;
        weight_category: string | null;
        gender_class: string | null;
    };
    benefits: MedalBenefit[];
};

/** Query values of the medals report addresses; a list is sent as `key[]`. */
export type MedalQuery = Record<string, string | string[]>;
