import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import { STRENGTH, STRENGTH_ATHLETES } from './types';

type Filters = Record<string, string>;

/**
 * The names behind one number, with the filters of the Strength Report. The
 * server turns the number into filters. A number of the total row has no group.
 */
export function strengthAthletesUrl(
    filters: Filters,
    count: string,
    group?: string | null,
): string {
    return ReportController.show.url(STRENGTH_ATHLETES, {
        query: { ...filters, count, ...(group ? { group } : {}) },
    });
}

/** The numbers without filters, in the given tab. */
export function strengthReportUrl(groupBy: string): string {
    return ReportController.show.url(STRENGTH, {
        query: { group_by: groupBy },
    });
}
