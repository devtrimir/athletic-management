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
    pno: string;
    rank: string | null;
    mobile: string | null;
    email: string | null;
    current_team_assignments: ListedTeamAssignment[];
};

export type PaginatedIncharges = PaginatedListing & { data: ListedIncharge[] };

export type InchargeFilters = {
    q?: string;
    rank?: string;
    sport_id?: string;
    session_id?: string;
    assignment?: string;
    is_active?: string;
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
