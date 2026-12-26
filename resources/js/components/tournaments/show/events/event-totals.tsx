import { Dumbbell, Medal, Trophy, Users } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import type { EventSummary } from '../types';

/** Totals of the whole tournament, shown next to the tabs. */
export function EventTotals({ summary }: { summary: EventSummary }) {
    const { t } = useTranslation();
    const { GOLD, SILVER, BRONZE, MERIT } = summary.medal_counts;
    const totals = [
        { label: t('Events'), value: summary.total_events, icon: Trophy },
        { label: t('Sports'), value: summary.sports.length, icon: Dumbbell },
        {
            label: t('Medals'),
            value: GOLD + SILVER + BRONZE + MERIT,
            icon: Medal,
        },
        {
            label: t('Individual medals'),
            value: summary.individual_medals,
            icon: Medal,
        },
        { label: t('Team medals'), value: summary.team_medals, icon: Medal },
        {
            label: t('Individual events'),
            value: summary.individual_events,
            icon: Users,
        },
        { label: t('Team events'), value: summary.team_events, icon: Users },
    ];

    return (
        <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
            {totals.map(({ label, value, icon: Icon }) => (
                <div
                    key={label}
                    className="flex items-center gap-1.5 rounded-lg border bg-card px-2 py-1 text-xs"
                >
                    <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-semibold tabular-nums">{value}</span>
                </div>
            ))}
        </div>
    );
}
