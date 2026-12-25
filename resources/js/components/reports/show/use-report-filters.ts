import { router } from '@inertiajs/react';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import { RESIGNATION_LOG } from './types';

const LIST_FILTERS = ['session_id', 'sport_id', 'tier_id', 'unit_id'];
const TEXT_FILTERS = ['member_name', 'pno'];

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
    const hasTextFilters = reportKey === RESIGNATION_LOG;
    const keys = hasTextFilters
        ? [...LIST_FILTERS, ...TEXT_FILTERS]
        : LIST_FILTERS;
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
        hasTextFilters,
        hasFilters: Object.keys(values).length > 0,
        setFilter: (key: string, value: string | undefined) =>
            visit(filledFilters(keys, { ...values, [key]: value })),
        clearAll: () => visit({}),
        exportUrl: ReportController.exportMethod.url(reportKey, {
            query: { format: 'xlsx', ...values },
        }),
    };
}

export type ReportFilterState = ReturnType<typeof useReportFilters>;
