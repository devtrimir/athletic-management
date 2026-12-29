import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import { STRENGTH, STRENGTH_ATHLETES } from './types';

type Filters = Record<string, string>;

/** The names behind one number, with the filters of the Strength Report. A number of the total row has no group. */
export function strengthAthletesUrl(
    filters: Filters,
    count: string,
    group?: string | null,
): string {
    return ReportController.show.url(STRENGTH_ATHLETES, {
        query: { ...filters, count, ...(group ? { group } : {}) },
    });
}

/** Back from the names to the numbers, with the same filters. */
export function strengthReportUrl(filters: Filters): string {
    return ReportController.show.url(STRENGTH, {
        query: { ...filters, count: undefined, group: undefined },
    });
}
