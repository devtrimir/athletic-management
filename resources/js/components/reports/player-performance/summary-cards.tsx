import type { LedgerTotals } from '@/components/members/performance/types';
import { useTranslation } from '@/hooks/use-translation';

export function SummaryCards({ summary }: { summary: LedgerTotals }) {
    const { t } = useTranslation();
    const cards = [
        { label: t('Points'), value: summary.points },
        { label: t('Participations'), value: summary.participation_count },
        { label: t('Achievements'), value: summary.achievement_count },
        { label: t('Awards'), value: summary.award_count },
    ];

    return (
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(({ label, value }) => (
                <div
                    key={label}
                    className="flex items-baseline justify-between rounded-xl border bg-card px-3 py-2"
                >
                    <span className="text-xs text-muted-foreground">
                        {label}
                    </span>
                    <span className="text-lg font-semibold tabular-nums">
                        {value}
                    </span>
                </div>
            ))}
        </div>
    );
}
