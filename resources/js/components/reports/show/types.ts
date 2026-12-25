import type { NamedOption } from '../filter-options';

export type ReportMeta = {
    key: string;
    name?: string;
    name_en?: string;
    name_hi?: string;
};

/** Every report has its own columns, so a row is only known by its keys. */
export type ReportRow = Record<string, unknown>;

export type ReportFilterLists = {
    sessions: NamedOption[];
    sports: NamedOption[];
    tiers: { id: number; label: string }[];
    units: NamedOption[];
};

export const MEDALS_BY_MEMBER = 'medals-by-member';
export const RESIGNATION_LOG = 'resignation-dismissal-log';
