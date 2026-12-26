import { router } from '@inertiajs/react';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import { MEDALS_BY_MEMBER, RESIGNATION_LOG } from './types';

/** The filters each report applies. Any other filter would do nothing. */
const REPORT_FILTERS: Record<string, string[]> = {
    'medal-tally': ['session_id', 'sport_id', 'tier_id', 'unit_id'],
    [MEDALS_BY_MEMBER]: ['session_id', 'sport_id', 'tier_id', 'unit_id'],
    'team-roster': ['session_id', 'sport_id', 'unit_id'],
    'unit-headcount': ['unit_id'],
    'player-level-summary': ['unit_id'],
    'new-joiners': ['session_id', 'unit_id', 'from_date', 'to_date'],
    [RESIGNATION_LOG]: [
        'unit_id',
        'status',
        'member_name',
        'pno',
        'from_date',
        'to_date',
    ],
};

/** Keeps the given filters and drops the empty ones. */
function filledFilters(keys: string[], values: Record<string, unknown>) {
    const filled: Record<string, string> = {};

    for (const key of keys) {
        const text = String(values[key] ?? '').trim();

        if (text !== '') {
            filled[key] = text;
        }
    }

    return filled;
}

/** Filters of a report. They live in the page address, so each change visits the report again. */
export function useReportFilters(
    reportKey: string,
    filters: Record<string, unknown>,
) {
    const keys = REPORT_FILTERS[reportKey] ?? [];
    const values = filledFilters(keys, filters);

    function visit(params: Record<string, string>): void {
        router.get(ReportController.show.url(reportKey), params, {
            replace: true,
            preserveScroll: true,
            preserveState: true,
        });
    }

    return {
        values,
        hasFilter: (key: string) => keys.includes(key),
        hasFilters: Object.keys(values).length > 0,
        apply: (changes: Record<string, string | undefined>) =>
            visit(filledFilters(keys, { ...values, ...changes })),
        clearAll: () => visit({}),
        exportUrl: ReportController.exportMethod.url(reportKey, {
            query: { format: 'xlsx', ...values },
        }),
    };
}

export type ReportFilterState = ReturnType<typeof useReportFilters>;
