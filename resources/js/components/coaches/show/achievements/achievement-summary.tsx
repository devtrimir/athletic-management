import { Medal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { MEDAL_TYPES } from '@/lib/medals';
import { MedalBadge } from './table-parts';
import type { CoachAchievementsData } from './types';

/** Heading, totals and medal counts above the list. */
export function AchievementSummary({
    summary,
}: {
    summary: CoachAchievementsData['summary'] | undefined;
}) {
    const { t } = useTranslation();

    return (
        <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h3 className="text-sm font-semibold">
                        {t('Coached player achievements')}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                        {t(
                            'Medals earned by players from teams coached by this coach in the matching session.',
                        )}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Badge variant="outline">
                        {summary?.total_events ?? 0} {t('events')}
                    </Badge>
                    <Badge variant="outline">
                        {summary?.medal_winning_players ?? 0} {t('players')}
                    </Badge>
                </div>
            </div>
            <div className="flex flex-wrap gap-3">
                {MEDAL_TYPES.map((medal) => (
                    <div
                        key={medal}
                        className="flex items-center gap-2 rounded-lg border bg-background px-3 py-2"
                    >
                        <MedalBadge medal={medal} className="gap-1.5">
                            <Medal className="h-3.5 w-3.5" />
                            {t(medal)}
                        </MedalBadge>
                        <span className="text-lg font-semibold">
                            {summary?.[medal] ?? 0}
                        </span>
                    </div>
                ))}
            </div>
        </>
    );
}
