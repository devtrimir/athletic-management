import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import { TabSkeleton } from '@/components/shared/tab-skeleton';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { QuickAddAchievementDialog } from '../quick-add/quick-add-achievement-dialog';
import type { QuickAddOptions } from '../quick-add/types';
import type { Member } from '../types';
import { MedalBadge } from './achievement-badges';
import { AchievementFiltersDialog } from './achievement-filters-dialog';
import {
    buildPromotionLookup,
    countMedals,
    filterSessionGroups,
} from './achievement-groups';
import { AchievementPreviewDialog } from './achievement-preview-dialog';
import { AchievementTierTable } from './achievement-tier-table';
import { assignPromotionsOnce, groupByTier } from './tier-groups';
import type {
    AchievementPreviewTarget,
    AchievementsData,
    HighlightedAchievement,
    ParticipationGroup,
    PromotionRow,
} from './types';
import {
    activeFilterChips,
    useAchievementFilters,
} from './use-achievement-filters';

function highlightFromUrl(url: string): HighlightedAchievement {
    const params = new URLSearchParams(url.split('?')[1]?.split('#')[0] ?? '');
    const idParam = (key: string): number | null => {
        const value = Number(params.get(key));

        return Number.isFinite(value) && value > 0 ? value : null;
    };

    return {
        achievementId: idParam('highlight_achievement'),
        eventId: idParam('highlight_event'),
        participationId: idParam('highlight_participation'),
    };
}

function MedalSummary({ data }: { data: AchievementsData }) {
    const counts = countMedals(
        data.achievements.map((achievement) => ({
            tierCode: achievement.tournament.tier_code,
            medalType: achievement.medal_type,
        })),
    );

    return (
        <div className="flex flex-wrap gap-3">
            {(['GOLD', 'SILVER', 'BRONZE', 'MERIT'] as const).map((medal) => (
                <div
                    key={medal}
                    className="flex items-center gap-2 rounded-lg border bg-card px-4 py-3"
                >
                    <MedalBadge medalType={medal} />
                    <span className="text-xl font-bold">{counts[medal]}</span>
                </div>
            ))}
        </div>
    );
}

function AchievementsList({
    participations,
    promotions,
}: {
    participations: ParticipationGroup[];
    promotions: PromotionRow[];
}) {
    const { t } = useTranslation();
    const { url } = usePage();
    const filterState = useAchievementFilters();
    const [preview, setPreview] = useState<AchievementPreviewTarget | null>(
        null,
    );
    const { filters } = filterState;
    const chips = activeFilterChips(filters, t);
    const promotionLookup = buildPromotionLookup(promotions);
    const tierGroups = groupByTier(
        filterSessionGroups(participations, filters, promotionLookup, t),
        t,
    );
    const promotionsOnce = assignPromotionsOnce(tierGroups, promotionLookup);

    return (
        <>
            {tierGroups.length === 0 ? (
                <div className="rounded-xl border bg-card p-6">
                    <p className="text-sm text-muted-foreground">
                        {t('No events.')}
                    </p>
                </div>
            ) : (
                <div className="space-y-3 p-4">
                    <div className="sticky top-3 z-10 rounded-xl border bg-card/95 p-3 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-card/85">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex min-w-0 flex-1 flex-wrap gap-1.5 text-xs text-muted-foreground">
                                <span className="rounded-md border bg-white px-2 py-1">
                                    {t('Session')}:{' '}
                                    {filters.session === 'current'
                                        ? t('Current')
                                        : filters.session === 'all'
                                          ? t('All sessions')
                                          : filters.session}
                                </span>
                                {chips.map((chip) => (
                                    <span
                                        key={chip}
                                        className="rounded-md border bg-white px-2 py-1"
                                    >
                                        {chip}
                                    </span>
                                ))}
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 border-slate-200 bg-white shadow-sm"
                                    onClick={() => {
                                        filterState.openDialog();
                                    }}
                                >
                                    {t('Filters')}
                                    {chips.length > 0
                                        ? ` (${chips.length})`
                                        : ''}
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8"
                                    onClick={filterState.clearFilters}
                                >
                                    {t('Clear filters')}
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {tierGroups.map((group) => (
                            <AchievementTierTable
                                key={group.tier}
                                group={group}
                                promotionLookup={promotionLookup}
                                promotionsOnce={promotionsOnce}
                                highlight={highlightFromUrl(url)}
                                onPreview={setPreview}
                            />
                        ))}
                    </div>
                </div>
            )}

            <AchievementPreviewDialog
                target={preview}
                onClose={() => setPreview(null)}
            />
            <AchievementFiltersDialog
                state={filterState}
                participations={participations}
                chips={chips}
            />
        </>
    );
}

export function AchievementsTab({
    member,
    participations,
    achievementsData,
    promotions = [],
    canAddAchievement,
    quickAddOptions,
}: {
    member: Member;
    participations: ParticipationGroup[] | undefined;
    achievementsData: AchievementsData | undefined;
    promotions?: PromotionRow[];
    canAddAchievement: boolean;
    quickAddOptions: QuickAddOptions;
}) {
    const { t } = useTranslation();
    const [quickAddOpen, setQuickAddOpen] = useState(false);

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 className="text-base font-semibold">
                    {t('Member achievements')}
                </h3>
                <p className="text-sm text-muted-foreground">
                    {t(
                        'Competition achievements recorded through tournaments, events, medals, and benefits.',
                    )}
                </p>
                {canAddAchievement ? (
                    <Button
                        size="sm"
                        onClick={() => {
                            setQuickAddOpen(true);
                        }}
                    >
                        {t('Add achievement')}
                    </Button>
                ) : null}
            </div>
            {participations && achievementsData ? (
                <>
                    <MedalSummary data={achievementsData} />
                    <AchievementsList
                        participations={participations}
                        promotions={promotions}
                    />
                </>
            ) : (
                <TabSkeleton
                    className="space-y-2 p-4"
                    rowClassName="h-10 w-full"
                />
            )}

            <QuickAddAchievementDialog
                member={member}
                options={quickAddOptions}
                open={quickAddOpen}
                onOpenChange={setQuickAddOpen}
            />
        </div>
    );
}
