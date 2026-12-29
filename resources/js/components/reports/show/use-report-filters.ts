import { router } from '@inertiajs/react';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import {
    ACHIEVEMENT_HISTORY,
    EXTERNAL_ATTENDANCE,
    JOINING_EXIT_LOG,
    MISSING_DETAILS,
    PARTICIPATION,
    PROMOTIONS_REWARDS,
    SERVICE_STATUS,
    SPORTS_CALENDAR,
    STRENGTH,
    STRENGTH_ATHLETES,
} from './types';

/** The numbers and the names behind them have the same filters. */
const STRENGTH_FILTERS = [
    'group_by',
    'player_level',
    'player_category',
    'gender',
    'rank',
    'player_status',
    'sport_id',
    'posting',
    'member_name',
];

/** What the report is about: its tab, and the number whose names are listed. It cannot be cleared. */
const SUBJECT_KEYS = ['group_by', 'group', 'count'];

/** The filters each report applies. Any other filter would do nothing. */
const REPORT_FILTERS: Record<string, string[]> = {
    'medals-by-member': [
        'session_id',
        'sport_id',
        'team_id',
        'tier_id',
        'posting',
        'member_name',
    ],
    [ACHIEVEMENT_HISTORY]: [
        'group_by',
        'session_id',
        'tournament_id',
        'sport_id',
        'team_id',
        'tier_id',
        'posting',
        'member_name',
        'event_name',
    ],
    'merit-records': [
        'session_id',
        'tournament_id',
        'sport_id',
        'team_id',
        'tier_id',
        'status',
        'member_name',
        'event_name',
        'from_date',
        'to_date',
    ],
    [PARTICIPATION]: [
        'group_by',
        'session_id',
        'tournament_id',
        'sport_id',
        'team_id',
        'tier_id',
        'posting',
        'status',
        'member_name',
        'event_name',
        'from_date',
        'to_date',
    ],
    [PROMOTIONS_REWARDS]: [
        'group_by',
        'status',
        'role',
        'rank',
        'sport_id',
        'posting',
        'member_name',
        'order_reference',
        'from_date',
        'to_date',
    ],
    [EXTERNAL_ATTENDANCE]: [
        'group_by',
        'sport_id',
        'external_coach_id',
        'training_venue_id',
        'posting',
        'member_name',
        'from_date',
        'to_date',
    ],
    'external-performance': [
        'sport_id',
        'external_coach_id',
        'posting',
        'member_name',
        'from_date',
        'to_date',
    ],
    [SPORTS_CALENDAR]: ['group_by', 'year', 'status'],
    'team-roster': [
        'player_status',
        'session_id',
        'sport_id',
        'team_id',
        'posting',
        'member_name',
    ],
    'team-staffing': ['session_id', 'sport_id', 'posting', 'status'],
    'team-movements': [
        'session_id',
        'sport_id',
        'team_id',
        'status',
        'posting',
        'member_name',
        'from_date',
        'to_date',
    ],
    'age-service': [
        'player_status',
        'sport_id',
        'posting',
        'age_group',
        'member_name',
    ],
    [STRENGTH]: STRENGTH_FILTERS,
    [STRENGTH_ATHLETES]: [...STRENGTH_FILTERS, 'group', 'count'],
    [MISSING_DETAILS]: ['group_by', 'player_status', 'detail', 'member_name'],
    [SERVICE_STATUS]: [
        'group_by',
        'status',
        'sport_id',
        'posting',
        'member_name',
        'from_date',
        'to_date',
    ],
    [JOINING_EXIT_LOG]: [
        'group_by',
        'status',
        'posting',
        'member_name',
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

    const subject = filledFilters(SUBJECT_KEYS, values);

    function pageUrl(changes: Record<string, string | undefined>): string {
        return ReportController.show.url(reportKey, {
            query: filledFilters(keys, { ...values, ...changes }),
        });
    }

    function visit(url: string): void {
        router.get(
            url,
            {},
            { replace: true, preserveScroll: true, preserveState: true },
        );
    }

    return {
        values,
        hasFilter: (key: string) => keys.includes(key),
        hasFilters: Object.keys(values).some(
            (key) => !SUBJECT_KEYS.includes(key),
        ),
        apply: (changes: Record<string, string | undefined>) =>
            visit(pageUrl(changes)),
        clearAll: () =>
            visit(ReportController.show.url(reportKey, { query: subject })),
        pageUrl,
        printUrl: (columns: string[]) =>
            ReportController.print.url(reportKey, {
                query: { ...values, columns },
            }),
        exportUrl: (columns: string[]) =>
            ReportController.exportMethod.url(reportKey, {
                query: { format: 'xlsx', ...values, columns },
            }),
    };
}

export type ReportFilterState = ReturnType<typeof useReportFilters>;
