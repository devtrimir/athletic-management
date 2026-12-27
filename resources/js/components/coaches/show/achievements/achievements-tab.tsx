import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useExpandedRows } from '@/hooks/use-expanded-rows';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import { AchievementFilterFields } from './achievement-filter-fields';
import { filterGroups, NO_FILTERS } from './achievement-filters';
import { AchievementSummary } from './achievement-summary';
import { CoachPlayingAchievementsSection } from './playing/playing-achievements-section';
import type { PlayingAchievementsData } from './playing/types';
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

/** Medals won by the coach's players, and in a tab of their own those the coach won as an athlete. */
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
        <Tabs
            defaultValue="coach"
            className="rounded-xl border bg-card px-4 pb-4"
        >
            <TabsList>
                <TabsTrigger value="coach">{t('As a coach')}</TabsTrigger>
                <TabsTrigger value="athlete">
                    {t('As an athlete')}
                    <Badge variant="secondary">
                        {playingAchievements?.summary.total ?? 0}
                    </Badge>
                </TabsTrigger>
            </TabsList>
            <TabsContent value="coach" className="mt-4 space-y-4">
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
                                ? t(
                                      'No coached player achievements recorded yet.',
                                  )
                                : t('No results')
                        }
                    />
                )}
            </TabsContent>
            <TabsContent value="athlete" className="mt-4">
                <CoachPlayingAchievementsSection
                    coach={coach}
                    data={playingAchievements}
                />
            </TabsContent>
        </Tabs>
    );
}
