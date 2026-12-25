import { useState } from 'react';
import { CoachPlayingAchievementsSection } from '@/components/coaches/playing-achievements-section';
import type { PlayingAchievementsData } from '@/components/coaches/playing-achievements-section';
import { useExpandedRows } from '@/hooks/use-expanded-rows';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import { AchievementFilterFields } from './achievement-filter-fields';
import { filterGroups, NO_FILTERS } from './achievement-filters';
import { AchievementSummary } from './achievement-summary';
import { groupByTournament } from './tournament-groups';
import { TournamentTable } from './tournament-table';
import type { CoachAchievementsData } from './types';

function EmptyMessage({ message }: { message: string }) {
    return (
        <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            {message}
        </div>
    );
}

/** Medals won by the coach's players, then the coach's own from playing days. */
export function CoachAchievementsTab({
    coach,
    achievements,
    playingAchievements,
    ranks,
}: {
    coach: { id: number };
    achievements?: CoachAchievementsData;
    playingAchievements?: PlayingAchievementsData;
    ranks: RankOption[];
}) {
    const { t } = useTranslation();
    const [filters, setFilters] = useState(NO_FILTERS);
    const expandedRows = useExpandedRows();
    const groups = achievements?.groups ?? [];
    const tournaments = groupByTournament(filterGroups(groups, filters));

    return (
        <div className="space-y-4 rounded-xl border bg-card p-4">
            <AchievementSummary summary={achievements?.summary} />
            <AchievementFilterFields
                filters={filters}
                onChange={setFilters}
                groups={groups}
            />
            {tournaments.length > 0 ? (
                <TournamentTable
                    tournaments={tournaments}
                    ranks={ranks}
                    expandedRows={expandedRows}
                />
            ) : (
                <EmptyMessage
                    message={
                        groups.length === 0
                            ? t('No coached player achievements recorded yet.')
                            : t('No results')
                    }
                />
            )}
            <CoachPlayingAchievementsSection
                coach={coach}
                data={playingAchievements}
            />
        </div>
    );
}
