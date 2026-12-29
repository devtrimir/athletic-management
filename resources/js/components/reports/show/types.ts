import type { PaginatedListing } from '@/components/listing-pagination';
import type { FilterOption } from '@/lib/filter-option';
import type { MedalType } from '@/lib/medals';
import type { NamedOption, TierOption } from '../filter-options';

export type ReportMeta = {
    key: string;
    name: string;
};

/** The values of a row by column key, already as text in the language of the user. */
export type ReportCells = Record<string, string | number | null>;

export type ReportColumn = {
    key: string;
    label: string;
    /** Heading in the column picker. */
    group: string | null;
    required: boolean;
    hiddenByDefault: boolean;
    /** A value that is more than text: a link, a photo, a mistake, or a number whose athletes or results can be opened. */
    type:
        | 'profile'
        | 'photo'
        | 'athletes'
        | 'results'
        | 'edit'
        | 'warning'
        | 'medal'
        | 'amount'
        | null;
    /** Neighbouring rows can have one cell together, such as the event of a team. */
    shared: boolean;
};

export type ReportRow = {
    id: number;
    /** Starts again at 1 in each section. */
    number: number;
    /** Heading above the rows that belong together, such as a team. */
    section: string | null;
    /** The person the `profile` column opens. */
    member_id: number | null;
    /** COACH or INCHARGE; any other person is an athlete. */
    role: string | null;
    /** Id of the group an `athletes` or `results` column counts. */
    group: string | null;
    /** Code of the medal, for its colour. */
    medal: MedalType | null;
    /** How many rows a shared cell covers, by column. It is 0 when a cell above covers this row. */
    spans: Record<string, number>;
    cells: ReportCells;
};

export type ReportTableData = {
    columns: ReportColumn[];
    rows: ReportRow[];
    totals: ReportCells | null;
    /** Set when `rows` are only one page of the report. */
    pagination: (PaginatedListing & { per_page: number }) | null;
};

export type ReportFilterLists = {
    sessions: NamedOption[];
    sports: NamedOption[];
    tiers: TierOption[];
    postings: FilterOption[];
    teams: FilterOption[];
    tournaments: FilterOption[];
    /** The details that are missing somewhere, with the number of records. */
    details: FilterOption[];
    externalCoaches: FilterOption[];
    trainingVenues: FilterOption[];
    years: FilterOption[];
    ageGroups: FilterOption[];
    ranks: { code: string; name: string }[];
    /** Codes such as RETIRED, or WITHOUT_COACH for a team. */
    statuses: string[];
    /** Active and inactive, for a report about athletes that can show either. */
    playerStatuses: string[];
    /** The levels of an athlete, highest first. */
    levels: string[];
    /** Who is counted by medals: all winners, those of one medal, or athletes without one. */
    medalWinners: FilterOption[];
    /** The groups of the tab whose names are listed, such as teams, when no other filter covers them. */
    groups: FilterOption[];
};

export const STRENGTH = 'strength';
/** The names behind a number of the Strength Report. */
export const STRENGTH_ATHLETES = 'strength-athletes';
export const ACHIEVEMENT_HISTORY = 'achievement-history';
export const JOINING_EXIT_LOG = 'joining-exit-log';
export const SERVICE_STATUS = 'service-status';
export const MISSING_DETAILS = 'missing-details';
export const PARTICIPATION = 'participation';
export const PROMOTIONS_REWARDS = 'promotions-rewards';
export const EXTERNAL_ATTENDANCE = 'external-attendance';
export const SPORTS_CALENDAR = 'sports-calendar';
