import { useState } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { EventLedger } from './event-ledger';
import { ledgerTotals, levelGroups, sessionTotals } from './ledger-totals';
import { PerformanceFilterFields } from './performance-filter-fields';
import {
    CURRENT_SESSION,
    filterLedger,
    NO_FILTERS,
} from './performance-filters';
import { PerformanceSummary } from './performance-summary';
import { SessionTotalsTable } from './session-totals-table';
import type { MemberPerformanceData } from './types';

const COMPACT_TABLE_CLASSES =
    '[&_th]:px-2 [&_th]:py-2 [&_th]:text-[11px] [&_td]:px-2 [&_td]:py-2 [&_td]:text-xs';

/** Also shown in the player ranking report, without filters and with compact tables. */
export function MemberPerformanceTab({
    performance,
    showFilters = true,
}: {
    performance?: MemberPerformanceData;
    showFilters?: boolean;
}) {
    const { t } = useTranslation();
    const [filters, setFilters] = useState(NO_FILTERS);

    if (performance === undefined) {
        return null;
    }

    const { summary, ledger } = performance;
    const rows = filterLedger(
        ledger,
        filters,
        summary.current_session?.id ?? null,
    );
    const totals = ledgerTotals(rows);
    const tableClassName = showFilters ? undefined : COMPACT_TABLE_CLASSES;

    return (
        <div className="space-y-6">
            {showFilters && (
                <PerformanceFilterFields
                    ledger={ledger}
                    filters={filters}
                    onChange={(changes) =>
                        setFilters((current) => ({ ...current, ...changes }))
                    }
                />
            )}

            <PerformanceSummary
                summary={summary}
                totals={totals}
                currentSessionPoints={
                    filters.session === CURRENT_SESSION
                        ? totals.points
                        : summary.current_session_points
                }
            />
            <SessionTotalsTable
                sessions={sessionTotals(rows)}
                tableClassName={tableClassName}
            />
            <EventLedger
                groups={levelGroups(rows, t)}
                tableClassName={tableClassName}
            />
        </div>
    );
}
