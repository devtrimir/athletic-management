import type { PaginatedListing } from '@/components/listing-pagination';
import type { RankOption } from '@/lib/ranks';

type NamedItem = { id: number; name: string };

export type ListedTeamAssignment = {
    team:
        | (NamedItem & {
              location_type: 'unit' | 'district' | null;
              location_label: string | null;
              sport?: NamedItem | null;
              session?: NamedItem | null;
          })
        | null;
    assigned_at: string | null;
};

export type ListedIncharge = {
    id: number;
    full_name: string;
    full_name_en: string | null;
    photo_path: string | null;
    pno: string;
    rank: string | null;
    mobile: string | null;
    email: string | null;
    father_name: string | null;
    date_of_birth: string | null;
    blood_group: string | null;
    gender: string | null;
    /** Name of the picked or typed home district. */
    resolved_home_district: string | null;
    address: string | null;
    joining_date: string | null;
    initial_rank: string | null;
    promotion_date: string | null;
    status: string;
    unit: NamedItem | null;
    district: NamedItem | null;
    current_team_assignments: ListedTeamAssignment[];
};

export type PaginatedIncharges = PaginatedListing & { data: ListedIncharge[] };

export type InchargeFilters = {
    q?: string;
    rank?: string;
    sport_id?: string;
    session_id?: string;
    assignment?: string;
    status?: string;
};

/** Choices of the filters, sent by the server. */
export type InchargeFilterLists = {
    ranks?: RankOption[];
    /** Ranks held by at least one prabhari: a master code or free text. */
    usedRanks: string[];
    sports: NamedItem[];
    sessions: NamedItem[];
};

export type InchargesIndexProps = InchargeFilterLists & {
    incharges: PaginatedIncharges;
    filters: InchargeFilters;
    perPage: number;
};
