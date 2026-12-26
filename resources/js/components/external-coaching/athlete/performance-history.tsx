import { TrendingUp } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { HistoryPanel } from './history-panel';
import { AttentionAndLastStats, MonthFilter, MonthStat } from './month-filter';
import { updateNeedsAttention } from './needs-attention';
import { PerformanceRecord } from './performance-record';
import type { AthletePerformanceUpdate, MonthFilters } from './types';
import { useSelectedMonth } from './use-selected-month';

export function PerformanceHistory({
    updates: allUpdates,
    filters,
}: {
    /** Newest first. */
    updates: AthletePerformanceUpdate[];
    filters: MonthFilters;
}) {
    const { t } = useTranslation();
    const [month, selectMonth] = useSelectedMonth(filters.month);
    const updates = allUpdates.filter(({ update_date }) =>
        update_date.startsWith(month),
    );

    return (
        <section className="grid min-w-0 gap-3">
            <MonthFilter
                months={filters.months}
                selected={month}
                onSelect={selectMonth}
            >
                <MonthStat label={t('Updates')} value={updates.length} />
                <MonthStat
                    label={t('Avg score')}
                    value={averageScore(updates)}
                />
                <AttentionAndLastStats
                    attention={updates.filter(updateNeedsAttention).length}
                    lastDate={updates[0]?.update_date}
                />
            </MonthFilter>

            <HistoryPanel
                title={t('Performance updates')}
                description={t('Recent training progress recorded by you.')}
                emptyIcon={TrendingUp}
                emptyTitle={t('No performance updates')}
            >
                {updates.map((update) => (
                    <PerformanceRecord key={update.id} update={update} />
                ))}
            </HistoryPanel>
        </section>
    );
}

/** Updates without a score do not count. */
function averageScore(updates: AthletePerformanceUpdate[]): string {
    const scores = updates
        .map((update) => update.performance_score)
        .filter((score) => score !== null);

    if (scores.length === 0) {
        return '-';
    }

    const total = scores.reduce((sum, score) => sum + score, 0);

    return (total / scores.length).toFixed(1);
}
