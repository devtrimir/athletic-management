import type { MedalQuery } from '../types';
import type { MedalFilters } from './types';

/** Value of a single choice that does not filter. */
export const ALL = 'all';

/** The order of the keys is also their order in the report addresses. */
export function emptyFilters(): MedalFilters {
    return {
        year_from: '',
        year_to: '',
        date_from: '',
        date_to: '',
        session_ids: [],
        sport_ids: [],
        tier_ids: [],
        unit_ids: [],
        district_ids: [],
        rank_codes: [],
        player_categories: [],
        player_levels: [],
        statuses: [],
        tournament_ids: [],
        tournament_name: '',
        venue: '',
        event_name: '',
        event_types: [],
        event_ids: [],
        disciplines: [],
        weight_categories: [],
        event_gender_classes: [],
        medal_types: [],
        genders: [],
        position_from: '',
        position_to: '',
        has_remarks: ALL,
        benefit_types: [],
        benefit_date_from: '',
        benefit_date_to: '',
        order_reference: '',
    };
}

export function isFilterSet(value: string | string[]): boolean {
    return value.length > 0 && value !== ALL;
}

/** A range as text; undefined without a start and an end. */
export function rangeLabel(from: string, to: string): string | undefined {
    if (from && to) {
        return from === to ? from : `${from} – ${to}`;
    }

    if (from) {
        return `≥ ${from}`;
    }

    return to ? `≤ ${to}` : undefined;
}

/** Filters and athlete search from the page address, so a report can be linked to. */
export function readReportQuery(pageUrl: string): {
    filters: MedalFilters;
    memberSearch: string;
} {
    // The page address has no host, but URL needs one.
    const { searchParams: params } = new URL(pageUrl, 'http://localhost');
    const filters: Record<string, string | string[]> = emptyFilters();

    for (const [key, emptyValue] of Object.entries(filters)) {
        filters[key] = Array.isArray(emptyValue)
            ? readList(params, key)
            : (params.get(key) ?? emptyValue);
    }

    const memberName = params.get('member_name') ?? '';

    return {
        filters: filters as MedalFilters,
        // Some old addresses contain a browser error message instead of a name.
        memberSearch: memberName.startsWith('Uncaught ') ? '' : memberName,
    };
}

/** Lists are written as `key[]`, `key[0]` by the server, or plain `key` in old addresses. */
function readList(params: URLSearchParams, key: string): string[] {
    return [...params]
        .filter(
            ([name, value]) => name.replace(/\[\d*\]$/, '') === key && value,
        )
        .map(([, value]) => value);
}

/** The filters that are set, followed by `extra`, as sent to the server. */
export function medalQuery(
    filters: MedalFilters,
    memberSearch: string,
    extra: Record<string, string | number> = {},
): MedalQuery {
    const query: MedalQuery = {};

    for (const [key, value] of Object.entries(filters)) {
        if (isFilterSet(value)) {
            query[key] = value;
        }
    }

    if (memberSearch) {
        query.member_name = memberSearch;
    }

    for (const [key, value] of Object.entries(extra)) {
        query[key] = String(value);
    }

    return query;
}

export function reportUrl(path: string, query: MedalQuery): string {
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(query)) {
        if (Array.isArray(value)) {
            value.forEach((item) => params.append(`${key}[]`, item));
        } else {
            params.set(key, value);
        }
    }

    const queryString = params.toString();

    return queryString ? `${path}?${queryString}` : path;
}
