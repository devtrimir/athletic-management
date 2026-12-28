import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import { EventRecordDialog } from '@/components/events/show/record/event-record-dialog';
import { MedalBadge } from '@/components/shared/medal-badge';
import { TabSkeleton } from '@/components/shared/tab-skeleton';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { QuickAddAchievementDialog } from '../quick-add/quick-add-achievement-dialog';
import type { QuickAddOptions } from '../quick-add/types';
import type { Member } from '../types';
import { AchievementFilterBar } from './achievement-filter-bar';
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
    ParticipationEntry,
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
                    <MedalBadge medal={medal} />
                    <span className="text-xl font-bold">{counts[medal]}</span>
                </div>
            ))}
        </div>
    );
}

function AchievementsList({
    member,
    participations,
    promotions,
    canEditRecords,
}: {
    member: Member;
    participations: ParticipationGroup[];
    promotions: PromotionRow[];
    canEditRecords: boolean;
}) {
    const { t } = useTranslation();
    const { url } = usePage();
    const filterState = useAchievementFilters();
    const [preview, setPreview] = useState<AchievementPreviewTarget | null>(
        null,
    );
    const [recordOf, setRecordOf] = useState<ParticipationEntry | null>(null);
    const { filters } = filterState;
    const chips = activeFilterChips(filters, t);
    const promotionLookup = buildPromotionLookup(promotions);
    const tierGroups = groupByTier(
        filterSessionGroups(participations, filters, promotionLookup, t),
        t,
    );
    const promotionsOnce = assignPromotionsOnce(tierGroups, promotionLookup);

    if (participations.length === 0) {
        return (
            <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                {t('No events.')}
            </p>
        );
    }

    return (
        <>
            <div className="space-y-3 p-4">
                <AchievementFilterBar state={filterState} chips={chips} />

                {tierGroups.length === 0 && (
                    <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                        {t('No achievements match your filters.')}
                    </p>
                )}
                <div className="space-y-4">
                    {tierGroups.map((group) => (
                        <AchievementTierTable
                            key={group.tier}
                            group={group}
                            promotionLookup={promotionLookup}
                            promotionsOnce={promotionsOnce}
                            highlight={highlightFromUrl(url)}
                            onPreview={setPreview}
                            onRecord={canEditRecords ? setRecordOf : undefined}
                        />
                    ))}
                </div>
            </div>

            <AchievementPreviewDialog
                target={preview}
                onClose={() => setPreview(null)}
            />
            {recordOf && (
                <EventRecordDialog
                    participation={recordOf}
                    athleteName={member.full_name}
                    tournamentId={recordOf.tournament.id}
                    event={recordOf.event}
                    onClose={() => setRecordOf(null)}
                />
            )}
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
    canEditRecords,
    quickAddOptions,
}: {
    member: Member;
    participations: ParticipationGroup[] | undefined;
    achievementsData: AchievementsData | undefined;
    promotions?: PromotionRow[];
    canAddAchievement: boolean;
    canEditRecords: boolean;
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
                        member={member}
                        participations={participations}
                        promotions={promotions}
                        canEditRecords={canEditRecords}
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
