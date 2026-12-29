import {
    Table,
    TableBody,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { eventBadgeClass } from './achievement-badges';
import { countMedals, promotionsFor } from './achievement-groups';
import type { PromotionLookup } from './achievement-groups';
import { AchievementTableRow } from './achievement-table-row';
import type {
    AchievementPreviewTarget,
    AchievementTierGroup,
    HighlightedAchievement,
    ParticipationEntry,
    PromotionRow,
} from './types';

function isHighlighted(
    participation: ParticipationEntry,
    highlight: HighlightedAchievement,
): boolean {
    const { achievementId, participationId, eventId } = highlight;

    return (
        (achievementId !== null &&
            participation.achievement?.id === achievementId) ||
        (participationId !== null && participation.id === participationId) ||
        (eventId !== null && participation.event.id === eventId)
    );
}

export function AchievementTierTable({
    group,
    promotionLookup,
    promotionsOnce,
    highlight,
    onPreview,
    onRecord,
}: {
    group: AchievementTierGroup;
    promotionLookup: PromotionLookup;
    promotionsOnce: Map<number, PromotionRow[]>;
    highlight: HighlightedAchievement;
    onPreview: (target: AchievementPreviewTarget) => void;
    onRecord?: (participation: ParticipationEntry) => void;
}) {
    const { t } = useTranslation();
    const { tier, rows } = group;
    const medalCounts = countMedals(
        rows.map(({ participation }) => ({
            tierCode: participation.tournament.tier_code,
            medalType: participation.achievement?.medal_type,
        })),
    );

    return (
        <div className="overflow-hidden rounded-xl border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/40 px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                    <span className={eventBadgeClass('tier')}>{tier}</span>
                    <span className="text-xs text-muted-foreground">
                        {rows.length} {t('records')}
                    </span>
                </div>
                <span className="flex flex-wrap gap-1.5">
                    {(['GOLD', 'SILVER', 'BRONZE', 'MERIT'] as const).map(
                        (medal) =>
                            medalCounts[medal] > 0 ? (
                                <span
                                    key={medal}
                                    className={eventBadgeClass('medal')}
                                >
                                    {t(medal)}: {medalCounts[medal]}
                                </span>
                            ) : null,
                    )}
                </span>
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t('S.No.')}</TableHead>
                        <TableHead>{t('Tournament')}</TableHead>
                        <TableHead>{t('Session')}</TableHead>
                        <TableHead>{t('Venue')}</TableHead>
                        <TableHead>{t('Event / discipline')}</TableHead>
                        <TableHead>{t('Date')}</TableHead>
                        <TableHead>{t('Gender')}</TableHead>
                        <TableHead className="text-center">
                            {t('Medal')}
                        </TableHead>
                        <TableHead className="min-w-44 text-center">
                            {t('Merit record')}
                        </TableHead>
                        <TableHead>{t('Reward')}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rows.map(({ session, participation }, index) => (
                        <AchievementTableRow
                            key={participation.id}
                            serial={index + 1}
                            session={session}
                            participation={participation}
                            promotions={promotionsFor(
                                participation,
                                promotionLookup,
                            )}
                            paidPromotions={
                                promotionsOnce.get(participation.id) ?? []
                            }
                            highlighted={isHighlighted(
                                participation,
                                highlight,
                            )}
                            onPreview={onPreview}
                            onRecord={onRecord}
                        />
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
